/* JANG KAREDO PT노트 서비스 워커 (2026-12-19 장동욱 "인터넷 끊겨도 마지막으로 본 노트가 열리게")
   - 화면(HTML)·data.js 등 버전 없는 파일: 인터넷 먼저(no-cache로 새로 확인) → 4초 넘게 걸리거나 끊기면 폰에 저장해 둔 것.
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
  e.waitUntil(net.then(function (res) { if (okToKeep(req, res, nav)) return put(req, res); }).catch(function () {}));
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

function cacheFirst(e) {
  var req = e.request;
  return caches.open(CACHE).then(function (cache) {
    return cache.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (!okToKeep(req, res, false)) return res;
        return put(req, res).then(function () { return dropOldVersions(req); }).then(function () { return res; });
      });
    });
  });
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
  e.respondWith(networkFirst(e, nav).catch(function () { return fetch(req); }));
});
