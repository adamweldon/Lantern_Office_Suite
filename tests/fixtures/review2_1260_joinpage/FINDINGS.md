# joinpage2: second review of JOIN_CODE, JOIN_PROMPT, SHARE_CARD and lantern-sw.js

Run: `python3 replay.py <repo>` in real headless Chromium 158 (Playwright), with a stand-in of my own that answers as b11435 does with a key (the public paths are /, /index.html, /manifest.webmanifest, /health and /v1/health; everything else gets 401). There were three servers: A (the page's own), B (the share address, `lantern-mac.local`) and C (an impostor, `evil-box.local`). `evil.test` maps to A's port, so the same server under another origin. The page to compare with is `base.html` (git show origin/lantern-1.24.59:site/index.html).

351 cases: 337 right, 6 WRONG, 8 safe misses or notes. The cases are in `inputs.json`, the results in `results.json`, and the last run's output in `run2.log`.

## WRONG (6, all from one cause)

**A one-shot header iterator is read twice. The hook loses every header of such a request.**

In JOIN_CODE's fetch hook, `h = new Headers(init.headers)` reads `init.headers` before the hook decides to pass the request through. When `init.headers` is an iterator or a generator (`new Map(...).entries()`, `function*`), that first read uses it up. The browser's own fetch is then called with the same, now empty, iterator, and the request goes out with none of its headers.

- R-open-device, R-open-thiscomputer, R-keyed-device, R-keyed-thiscomputer: **no code kept**. `fetch('x/a', {headers: new Map([['X-T','1'],['X-U','2']]).entries()})` and a generator of `['X-G','3']`. 1.24.59 sent `x-t: 1, x-u: 2` and `x-g: 3`. The candidate sends neither. This is a request changed with no code kept, so it is harmful under the brief's own definition.
- F-k-iterauth and F-k-iterx: **with a code kept**, a request that carries its own key through such an iterator (`Authorization: Bearer QRST6789` or `X-Api-Key`) goes out with no key and no headers at all.

Lantern's own source has no such call today (I searched `src/lantern.inner.html` for `fetch(` with `entries()`, `function*` or `Symbol.iterator`, and found nothing). So this is latent: it does nothing to Lantern as written, and it breaks any later code or extension that passes an iterator. The fix is to build the copy only when the hook will use it, or to call `pass()` with the headers already materialised.

## Safe misses and notes (not harmful)

- N54: `normalize("ABCD\u00a02345")` (a no-break space) is accepted. The spec says "spaces", so this is fair. Also tried and refused, which the spec leaves open: an en dash, an em dash, a zero-width space, a full-width A and a dotless i.
- E-*-len and E-*-name: the wrapped `fetch.length` is 2 where the browser's is 1, and `fetch.name` is `""` where the browser's is `"fetch"`. Nothing in Lantern reads either.
- E-code-reqinitreq: with a code kept, `fetch(url, someRequest)` (a Request object used as the init) rejects with TypeError "Illegal invocation" because `Object.create(init)` breaks the Request's getters. 1.24.59 also rejects there, with TypeError "Failed to fetch", so the outcome is the same and only the words differ.
- S-keyed-loading: while a keyed server is still loading it answers 503 before checking the key, so the card takes the open-server branch, as spec section 4 says. It then asks `<share address>v1/models` **without** the code. The code is not sent and nothing is shown. Still, "nothing asked of the address on a keyed server" does not hold while the model loads.
- D-JOIN_CODE: with JOIN_CODE cut out, the page loads with no error, the card says it could not confirm, and no bar appears. The `#join=<code>` stays in `location.href`, which is expected when nothing reads it.
- L-perf: `performance.getEntriesByType('navigation')[0].name` keeps the original URL with `#join=<code>`. That is the browser's own record and only the page's own scripts can read it. It is not sent anywhere.
- S-keyed-impostor: `127.0.0.1/?share=<another computer>#join=<right code>` shows that address with a QR code of it plus the code. The address itself is asked nothing. The spec allows this, and a link like that can only be made by someone who already has the code. A joined phone could still hand the teacher such a link, and other phones would then scan their way to the impostor. That residual risk is the lead's to weigh.
- S-dev-held-click: when a device already holds a working code, "Type a new join code" opens the bar with the "needed" words ("This shared computer asks for its join code..."). The spec has no words for that case.

## What held (337 right)

- **normalize and format:** 66 inputs: lower case, dashes, spaces, newline and CR from a paste, 0, O, 1, I, L and U, HTML, a whole link, too long and too short. `use()` of every refused input asks nothing.
- **The fetch hook with a code kept:** 24 same-origin forms carry exactly `Bearer ABCD2345` and keep their own headers, body and method. 20 cross-origin forms never carry the code:
  - another host on the same server, 127.0.0.1 against the device name, another port;
  - `//host`, `\\host` and `http:\\host` forms, leading whitespace, userinfo;
  - Request and URL objects, blob:, data:, localhost, [::1], no-cors, and an object with `toString`;
  - 302 and 307 redirects to another origin, which Chromium strips;
  - a `<base>` element.
  
  Requests that bring their own Authorization or X-Api-Key are left alone. None of these carried the code to another origin: XHR, sendBeacon, EventSource, an image, a form post, a WebSocket, a Worker, a srcdoc iframe, a prefetch, `import()`.
- **Error behaviour:** 21 behaviours match 1.24.59 with and without a code: bad URL, no arguments, a non-object init, abort before and during (with its reason), a used body, the three redirect modes, offline, CORS, unhandledrejection, streaming.
- **Requests with no code:** the requests themselves and the statuses each fetch form resolves to match 1.24.59 for an open and a keyed server, on a device and on this computer, apart from the iterator case above.
- **No leaks:** the code is not in location, the DOM outside the card, the title, history, sessionStorage, Lantern.store, the console, any URL or Referer, or the Backup file. Cache Storage after the worker was installed and then joined: 7 entries, with no code in any key, request header, response header or body, and it still opens offline.
- **The bar** has the exact words for needed and refused, on a device and on this computer, with role, label and one live region, and the input's attributes.
  - It is not shown for: an open server, an old code on an open server, a 404 server, places.txt alone, file:, or file:#join (which is removed and nothing kept).
  - Typing: ok, refused, bad and down give the right words. Enter, two Joins at once, and Not now all behave (the bar stays away after Not now until `open()`, which then focuses the input). The input stops at 12 characters. After ok the bar goes at 4 s, the AI is ready, and Chat answers with the code. When the server restarts with a new code, the bar shows refDev.
  - Chat's typing box stays free at 360x640, 360x560 and 320x568.
- **The card:** shown, with a QR code that matches address + `#join=` + code, only from a valid link with a 200 and an id.
  - Not shown for: a wrong code, a lower-case code, a code with a dash, an extra `&`, an empty data list, a code typed by hand, a second tab, or a code kept with no link.
  - The address is asked nothing. The label holds no code.
  - An open server gives the same text and requests as 1.24.59. Case 2 and case 3 are as the spec says. A device opened with share= and #join= gets no QR code and no code shown.
- **Each module dropped:** each of the three modules was cut out of a copy of the page in turn. Every copy loads with no error, and the others degrade plainly.

## Not tried

- The built-in WebGPU engine (there is no GPU here); file: pages stood in for it.
- A real llama-server, a real phone and its soft keyboard, and Safari or Firefox.
- Storage blocked.
- A screen reader itself: only the roles, labels and live regions were read.
