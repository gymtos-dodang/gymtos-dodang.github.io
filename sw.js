/* JANG KAREDO PT노트 서비스 워커 (2026-12-19 장동욱 "인터넷 끊겨도 마지막으로 본 노트가 열리게")
   - 회원 노트 화면(/m/<주소>/)과 그 data.js (2026-12-24 "1,2 ㄱ" 열 때 기다림 줄이기): 폰 저장본을 바로 보여 주고, 뒤에서 새것을 받아 비교(noteCheck)
     → 달라졌으면 저장하고 화면에 {pt:"fresh"} 알림(13-router-tour-start.js freshInit이 조용히 다시 열거나 "보기" 알림). 저장본이 없으면 아래처럼 인터넷 먼저.
   - 선생님 페이지(/coach-…/)와 members.js도 2026-12-24부터 같은 방식(저장본 먼저 → 달라지면 fresh).
   - 그 밖의 버전 없는 파일(그림 등): 인터넷 먼저(no-cache로 새로 확인) → 4초 넘게 걸리거나 끊기면 폰에 저장해 둔 것.
     그래서 인터넷 될 때는 새로 올린 내용이 바로 보이고, 저장본은 끊겼을 때만 씀.
   - ?v= 붙은 assets(app.js·style.css 등): 버전이 바뀌면 주소가 바뀌니 폰 저장본 먼저(같은 파일 옛 버전은 지움).
   - 창고(script.google.com)·영상·다른 사이트는 건드리지 않음(구글 폰트만 저장).
   - 문제가 생기면: 이 파일 내용을 self.registration.unregister() 하는 코드로 바꿔 올리면 모든 폰에서 꺼짐. */
var CACHE = "ptnote-v1", TIMEOUT = 4000;

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("ptnote-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function okToKeep(req, res, nav) {
  if (!res) return false;
  if (res.type === "opaque") return true;   /* 구글 폰트 */
  if (res.ok) return true;
  /* 폰에서 만든 회원은 404.html로 열리는 게 정상 → 그것도 저장 */
  return nav && res.status === 404 && new URL(req.url).pathname.indexOf("/m/") === 0;
}
function put(req, res) {
  var c = res.clone();
  return caches.open(CACHE).then(function (cache) { return cache.put(req, c); }).catch(function () {});
}
function dropOldVersions(req) {   /* /assets/app.js?v=새것 저장할 때 ?v=옛것 지우기 */
  var u = new URL(req.url);
  return caches.open(CACHE).then(function (cache) {
    return cache.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { var ku = new URL(k.url); return ku.origin === u.origin && ku.pathname === u.pathname && ku.search !== u.search; }).map(function (k) { return cache.delete(k); }));
    });
  }).catch(function () {});
}

function networkFirst(e, nav) {
  var req = e.request;
  var fr;   /* 화면(navigate) 요청은 옵션을 붙여 다시 만들 수 없어서 주소로 새로 만듦(넘겨주기는 브라우저가 처리) */
  try { fr = nav ? new Request(req.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" }) : new Request(req, { cache: "no-cache" }); } catch (x) { fr = req; }
  var net = fetch(fr);
  /* 저장은 응답을 넘기기 전에 복사(clone)해 두고, 느려서 저장본을 먼저 보여 줬어도 받는 대로 저장 */
  var keep = net.then(function (res) { if (okToKeep(req, res, nav)) return put(req, res); }).catch(function () {});
  try { e.waitUntil(keep); } catch (x) {}
  var fromCache = function () {
    return caches.open(CACHE).then(function (cache) {
      return cache.match(req).then(function (r) { return r || cache.match(req, { ignoreSearch: true }); });
    });
  };
  return new Promise(function (resolve, reject) {
    var done = false;
    var t = setTimeout(function () {   /* 체육관 와이파이가 느리면 저장본 먼저 보여 주고, 받은 건 다음에 씀 */
      fromCache().then(function (r) { if (r && !done) { done = true; resolve(r); } });
    }, TIMEOUT);
    net.then(function (res) { clearTimeout(t); if (!done) { done = true; resolve(res); } }, function () {
      clearTimeout(t);
      fromCache().then(function (r) {
        if (done) return; done = true;
        if (r) resolve(r);
        else if (nav) resolve(new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PT노트</title><body style="font-family:system-ui;padding:40px 24px;text-align:center;color:#1E2330"><h2>인터넷에 연결되어 있지 않아요</h2><p>연결되면 다시 열어 주세요.</p></body>', { headers: { "Content-Type": "text/html; charset=utf-8" } }));
        else reject(new Error("offline"));
      });
    });
  });
}

/* 2026-12-24 저장본 화면이 옛 ?v=를 부를 때, 폰에 더 새 버전이 있으면 그걸 씀(서버도 어차피 새 파일을 줌).
   전엔 선생님 폰에서 회원 노트를 차례로 열 때마다 app.js·style.css를 옛 주소·새 주소로 번갈아 다시 받았음 */
function newerAsset(cache, req) {
  var u = new URL(req.url), v = +(u.searchParams.get("v") || 0); if (!v || u.origin !== self.location.origin) return Promise.resolve(null);
  return cache.keys().then(function (ks) {
    var best = null, bv = v;
    ks.forEach(function (k) { var ku = new URL(k.url), kv = +(ku.searchParams.get("v") || 0); if (ku.origin === u.origin && ku.pathname === u.pathname && kv > bv) { best = k; bv = kv; } });
    return best ? cache.match(best) : null;
  });
}
function cacheFirst(e) {
  var req = e.request;
  return caches.open(CACHE).then(function (cache) {
    return cache.match(req).then(function (hit) { return hit || newerAsset(cache, req); }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (!okToKeep(req, res, false)) return res;
        return put(req, res).then(function () { return dropOldVersions(req); }).then(function () { return res; });
      });
    });
  });
}

/* ---- 회원 노트: 저장본 먼저 + 뒤에서 확인 (2026-12-24) ---- */
function noteKey(u) { return u.origin + u.pathname; }   /* 카톡 등이 주소 뒤에 붙이는 ?…는 떼고 저장 */
function noteDataKey(key) { return key + (/\/coach-[a-z0-9]+\/$/.test(key) ? "members.js" : "data.js"); }
function noteCached(cache, key) { return cache.match(key).then(function (r) { return r || cache.match(key, { ignoreSearch: true }); }); }
function freshAssets(cache, html) {   /* 새 화면이 쓰는 ?v= 파일을 먼저 받아 둠 → 다시 열 때 하얗게 기다리지 않게. 하나라도 못 받으면 이번엔 안 바꿈 */
  var us = {}, re = /(?:src|href)="[^"]*?(\/?assets\/[\w.-]+\?v=\w+)"/g, m;
  while ((m = re.exec(html))) us[self.location.origin + "/" + m[1].replace(/^\//, "")] = 1;
  return Promise.all(Object.keys(us).map(function (x) {
    return cache.match(x).then(function (hit) {
      return hit || fetch(x).then(function (r) { if (!r.ok) throw new Error("asset"); return cache.put(x, r); });
    });
  })).then(function () { return Object.keys(us); });
}
function noteCheck(u, oldHtml, oldData) {   /* oldHtml·oldData = 지금 화면이 쓰는 저장본 글자(없으면 null) */
  var key = noteKey(u), dkey = noteDataKey(key), get = function (x) { return fetch(new Request(x, { cache: "no-cache", credentials: "same-origin" })); };
  return caches.open(CACHE).then(function (cache) {
    var h = get(key).then(function (r) {
      if (!r.ok && r.status !== 404) return false;
      var c = r.clone();
      return r.text().then(function (t) {
        if (t === oldHtml) return false;
        return freshAssets(cache, t).then(function (us) {
          return cache.put(key, c).then(function () { return Promise.all(us.map(function (x) { return dropOldVersions(new Request(x)); })); });
        }).then(function () { return oldHtml !== null; });
      });
    }).catch(function () { return false; });
    var d = get(dkey).then(function (r) {
      if (!r.ok) return false;
      var c = r.clone();
      return r.text().then(function (t) { return t === oldData ? false : cache.put(dkey, c).then(function () { return oldData !== null; }); });
    }).catch(function () { return false; });
    return Promise.all([h, d]);
  }).then(function (x) {
    if (!x[0] && !x[1]) return;
    return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
      cs.forEach(function (c) { if (new URL(c.url).pathname === u.pathname) c.postMessage({ pt: "fresh" }); });
    });
  });
}
function noteOpen(e, u) {
  var key = noteKey(u), txt = function (r) { return r ? r.clone().text() : Promise.resolve(null); };
  var got = caches.open(CACHE).then(function (cache) { return Promise.all([noteCached(cache, key), noteCached(cache, noteDataKey(key))]); });
  e.waitUntil(got.then(function (g) { return Promise.all([txt(g[0]), txt(g[1])]); }).then(function (t) { return noteCheck(u, t[0], t[1]); }).catch(function () {}));
  return got.then(function (g) { return g[0] ? g[0].clone() : networkFirst(e, true); });
}
function noteData(e, u) {   /* 화면이 부르는 data.js(<script>)만. 루틴 복사처럼 코드가 직접 받는 건 늘 새것 */
  return caches.open(CACHE).then(function (cache) { return noteCached(cache, noteKey(u)); }).then(function (r) { return r || networkFirst(e, false); });
}

function dynForms(e, u) {   /* 2026-12-24 폰에서 만든 회원: 복습지·공지 목록(m/dyn/forms.js?note)도 저장본 먼저. 달라지면 {pt:"dyn"} → 404.html이 그 회원 것이 바뀌었는지 보고 다시 엶(전체 회원이 같이 쓰는 파일이라) */
  var key = noteKey(u), got = caches.open(CACHE).then(function (cache) { return noteCached(cache, key); });
  e.waitUntil(got.then(function (r) { return r ? r.clone().text() : null; }).then(function (old) {
    if (old === null) return;
    return fetch(new Request(key, { cache: "no-cache", credentials: "same-origin" })).then(function (r) {
      if (!r.ok) return;
      var c = r.clone();
      return r.text().then(function (t) {
        return caches.open(CACHE).then(function (cache) { return cache.put(key, c); }).then(function () { return dropOldVersions(new Request(key)); }).then(function () {
          if (t === old) return;
          return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) { cs.forEach(function (x) { if (new URL(x.url).pathname.indexOf("/m/") === 0) x.postMessage({ pt: "dyn" }); }); });
        });
      });
    });
  }).catch(function () {}));
  return got.then(function (r) { return r || networkFirst(e, false); });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  var u = new URL(req.url);
  if (u.origin === "https://fonts.googleapis.com" || u.origin === "https://fonts.gstatic.com") { e.respondWith(cacheFirst(e).catch(function () { return fetch(req); })); return; }
  if (u.origin !== self.location.origin) return;                       /* 창고·인스타 등은 그대로 */
  if (/\.(mp4|mov|webm|m4v)$/i.test(u.pathname)) return;               /* 영상은 크니까 저장 안 함 */
  if (u.pathname.indexOf("/_tools/") === 0) return;                     /* 시험 페이지는 그대로 */
  var nav = req.mode === "navigate";
  if (!nav && u.pathname.indexOf("/assets/") === 0 && /[?&]v=/.test(u.search)) { e.respondWith(cacheFirst(e).catch(function () { return fetch(req); })); return; }
  if (nav && /^\/(m\/[a-z0-9-]+|coach-[a-z0-9]+)\/$/.test(u.pathname)) { e.respondWith(noteOpen(e, u).catch(function () { return fetch(req); })); return; }
  if (req.destination === "script" && /^\/(m\/[a-z0-9-]+\/data|coach-[a-z0-9]+\/members)\.js$/.test(u.pathname)) { e.respondWith(noteData(e, u).catch(function () { return fetch(req); })); return; }
  if (u.pathname === "/m/dyn/forms.js" && /[?&]note\b/.test(u.search)) { e.respondWith(dynForms(e, u).catch(function () { return fetch(req); })); return; }
  e.respondWith(networkFirst(e, nav).catch(function () { return fetch(req); }));
});
