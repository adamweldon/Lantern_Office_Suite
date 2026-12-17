# joinpage: JOIN_CODE (j1) in real Chromium (HeadlessChrome 158, Playwright 1.63)

Ran: `env -u https_proxy -u HTTPS_PROXY python3 replay.py ../../repo` (the proxy variables must be unset: Chromium on
Linux otherwise sends an https:// request through the agent proxy). 300 cases (inputs.json, made by gen_inputs.py),
expected outcomes decided before running. Log: run2.log. Result: 7 wrong, 6 notes, 287 right.
The harness was checked against the 1.24.59 page (no JOIN_CODE): every case tried came out WRONG there.

## Harmful (the code where it must not be)

1. **L10: the code is kept in the offline worker's cache, on disk.** On the sharing computer (127.0.0.1, a secure
   context), an offline worker installed during an earlier, unshared run stays in control (spec section 8 says so).
   The start script opens `/?kit=1&share=http://<ip>:<port>/#join=<code>`. The worker's `page()` calls `keep(req, res)` and
   `cache.put(req)` with that navigation request. Its URL keeps the fragment, so the cache key is
   `http://127.0.0.1:<port>/?kit=1&share=http://192.168.1.20:<port>/#join=ABCD2345`.
   Second leak: JOIN_CODE's hook adds `Authorization` to `places.txt`. The worker caches that request, and the
   Request it stores keeps its headers, so the stored key carries `authorization=Bearer ABCD2345`. AI_DEVICE's `ai/` files
   fetched through the hook would be stored the same way.
   Low practical harm: the data stays in the same origin on the computer that shows the code, and the code changes at
   every start. But the code is persisted. The fix belongs in lantern-sw.js: strip the fragment and the query from the
   key, and never `put` a request that carries Authorization (re-make it without that header).
   Not tried: a phone. It has no worker on plain http.
2. **F086: a `<base>` element sends the code to another origin.** The hook resolves the URL against `location.href`
   (that is the spec's own wording). `fetch()` resolves it against `document.baseURI`. With
   `<base href="http://lantern-host.test:PB/">` in the page, `fetch('echo')` went to the other port with
   `Authorization: Bearer ABCD2345`, and the preflight asked for `authorization`. Nothing in Lantern adds a `<base>`
   today (grep), so this is latent. Fix: resolve against `document.baseURI`.

## Requests or results changed (edge forms; no Lantern caller uses them)

3. F097, a code kept: an init whose `body` is non-enumerable reaches the server with no body. The `for (k in init)`
   copy drops it.
4. F066, a code kept: `fetch()` with no arguments no longer throws a TypeError. It sends `GET /undefined` with the code.
5. F072, a code kept: `{headers: null}` is a TypeError in the browser. Through the hook it succeeds.
6. F095, a code kept: an init whose `headers` getter throws makes `window.fetch` throw synchronously. The browser's
   own fetch returns a rejected promise instead.
7. N16, NO code kept: when a fetch fails and the caller does not catch it, `window`'s `unhandledrejection` no longer
   fires. `watch()` attaches `.then(ok, function(){})` to the returned promise, which marks it handled. With no code
   kept, every request's arguments are still identical (N01 to N08: the saved fetch receives the same objects). Nothing in the main
   page listens for unhandledrejection.

## Safe misses / by spec / observed

- Y02: on a page already open, a `#join=` link opened in the same tab (or `location.hash = 'join=...'`) is a
  same-document navigation. The code is not taken (spec: script time only) and stays in the address bar. A hashchange
  listener would take it.
- H32 (by spec, a question for the lead): a link with a valid but wrong code replaces a working kept code with nobody
  acting. The state becomes `refused` and the good code is gone. Spec 2 says "replacing any kept before". A crafted
  link to the shared address can log a device out this way.
- H21 to H24: `#writer&join=`, `#JOIN=`, `#Join=` and `#xjoin=` are left in the address (spec: only `#join=` at the start).
  Nothing copied the code anywhere.
- Y04: `performance.getEntriesByType('navigation')[0].name` keeps the original URL with the code. The browser
  holds it and a page cannot clear it.
- T02: after `forget()` in one tab, a second tab keeps sending the code until it reloads (the spec is silent).
- F054 (no-cors drops Authorization in the browser) and F109 (XMLHttpRequest is not hooked): no Lantern caller uses either.

## Right (selected)

- All 61 address cases, including lowercase, dash, %-escapes, spaces, 5,000 characters, script text, two `join=`,
  `:~:text=`, a query kept, `/sub/index.html`, storage blocked, corrupt kept values and file: pages.
- Same-origin redirects keep the code. Cross-origin redirects (301, 302, 307 POST, to another port, another host
  name, or 127.0.0.1) never carried it: Chromium strips Authorization.
- Another origin got the code in none of these forms: userinfo, a trailing dot, uppercase, `//host`, a URL object, a
  Request, a Request with its own headers, `new Request(req, init)`.
- No code kept: every request of 9 page loads and a Chat question matched 1.24.59 and the page with the module
  dropped, header for header (places.txt and metrics included).
- Every 401/403/503/500 state case, `use()` (ok, bad, refused, down: slow at 6 s, dropped connection, redirect), two
  calls at once, `forget()`, the server restarting with a new code, and two tabs.
- Streaming stays streamed. AbortError and TimeoutError pass through.
- The module dropped: no page error, and Chat works.
