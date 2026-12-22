Lantern.store = (function () {
  var mem = {};
  var persistent = false, fullAtStart = false;
  try {
    var t = "__lantern_test__";
    try { localStorage.setItem(t, "1"); localStorage.removeItem(t); persistent = true; }
    catch (e1) {
      // full, not blocked (1.16.0): the test write is refused, but what is
      // saved can still be read. Lantern used to start as if nothing had
      // ever been saved -- every document seemed gone. (A browser that
      // refuses every write and holds nothing stays in memory, as before.)
      if (localStorage.length > 0 && typeof localStorage.getItem === "function") { persistent = true; fullAtStart = true; }
    }
  } catch (e) { persistent = false; }

  // Full storage (1.16.0): when the browser refuses a save (its space for
  // this page is used up -- a few phone photos in Slides or Writer do it),
  // the value is kept in memory and read back first, set() returns false,
  // ok() is false, and a bar says so. It used to keep the old saved copy
  // without a word: apps said "saved", and the work was gone after closing.
  var full = fullAtStart, bar = null, warnedAt = 0;
  function warn() {
    if (typeof document === "undefined" || !document.body) return;
    if ((bar && document.body.contains(bar)) || Date.now() - warnedAt < 30000) return;
    warnedAt = Date.now();
    bar = document.createElement("div");
    bar.setAttribute("role", "alert");
    bar.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:10000;background:#7f1d1d;color:#fff;padding:10px 12px;border-radius:10px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 4px 20px rgba(0,0,0,.3)";
    bar.appendChild(document.createTextNode("Not saved: this browser\u2019s space for Lantern is full. Your last changes stay on screen until Lantern is closed. Make room (delete pictures or documents you do not need, or keep a copy with Backup), then change something again to save it. "));
    var x = document.createElement("button");
    x.textContent = "OK"; x.style.marginLeft = "6px";
    x.onclick = function () { if (bar.parentNode) bar.parentNode.removeChild(bar); };
    bar.appendChild(x);
    document.body.appendChild(bar);
  }
  function get(key, fallback) {
    try {
      var raw = key in mem ? mem[key] : persistent ? localStorage.getItem("lantern." + key) : null;
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function set(key, value) {
    var raw = JSON.stringify(value);
    if (persistent) {
      try { localStorage.setItem("lantern." + key, raw); delete mem[key]; full = false; return true; }
      catch (e) { mem[key] = raw; full = true; warn(); return false; }
    }
    mem[key] = raw;
    return true;
  }
  function remove(key) {
    if (persistent) { try { localStorage.removeItem("lantern." + key); } catch (e) {} }
    delete mem[key];
  }

  // collection(name): a map of documents {id: doc}, each doc carries
  // id/title/updated. One JSON blob per app keeps writes cheap and atomic.
  function collection(name) {
    return {
      all: function () {
        var map = get(name, {});
        var arr = [];
        for (var id in map) arr.push(map[id]);
        arr.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
        return arr;
      },
      get: function (id) { return get(name, {})[id] || null; },
      put: function (doc) {
        var map = get(name, {});
        doc.updated = Date.now();
        map[doc.id] = doc;
        set(name, map);
        return doc;
      },
      del: function (id) {
        var map = get(name, {});
        delete map[id];
        set(name, map);
      }
    };
  }
  // keys(): every stored key (for Backup's full export/erase).
  function keys() {
    var arr = [], i, k;
    if (persistent) {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (k && k.indexOf("lantern.") === 0) arr.push(k.slice(8));
      }
    }
    for (k in mem) if (arr.indexOf(k) < 0) arr.push(k);
    return arr;
  }
  return { get: get, set: set, remove: remove, keys: keys, collection: collection, persistent: persistent,
    ok: function () { return !full; } };
})();
