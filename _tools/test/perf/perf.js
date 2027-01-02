/* PT노트 속도 재기 (2027-01-02, 개발용) — 진짜 기록은 안 건드림: 저장소(localStorage)는 메모리 가짜, 창고(script.google.com)는 가짜 대답, 회원 이름은 가림.
   주소: ?t=m 회원 노트 / ?t=c 선생님 페이지 · &v=<폴더> 시험용 파일(이 폴더 아래) · &prof=1 함수별 시간 · &net=300 창고 대답 ms · &snap=0 저장본 없이 · &go=<화면> 한 곳만 · &sex=F */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search), T = Q.get("t") || "m", V = Q.get("v") || "", PROF = Q.get("prof") === "1", NET = +(Q.get("net") || 300), SEX = Q.get("sex") || "";
  var DARK = Q.get("dark") === "1", SHOT = Q.get("shot") || "";
  if (!/^[\w-]*$/.test(V)) V = "";
  var out = document.getElementById("out"), f = document.getElementById("f"), W, R = { ops: [] }, P = {};
  function log(x) { out.textContent = x; }
  function ymd(d) { var p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function calib() { var t = performance.now(), x = 0; for (var i = 0; i < 2e7; i++) x = (x * 31 + i) | 0; return Math.round(performance.now() - t) + (x === 1 ? 1 : 0); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function mem(init) {
    var m = Object.assign(Object.create(null), init);
    return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = Object.create(null); }, key: function (i) { return Object.keys(m)[i] || null; }, get length() { return Object.keys(m).length; }, _m: function () { return m; } };
  }
  function prep(w, ls) {   /* 앱보다 먼저: 가짜 저장소·가짜 창고 */
    Object.defineProperty(w, "localStorage", { value: ls, configurable: true });
    Object.defineProperty(w, "sessionStorage", { value: mem({}), configurable: true });
    var real = w.fetch.bind(w);
    w.fetch = function (u, o) {
      var s = String(u && u.url || u);
      if (/script\.google\.com/.test(s)) return sleep(NET).then(function () {
        var b = store(s, o && o.body); return { ok: true, status: 200, json: function () { return Promise.resolve(JSON.parse(JSON.stringify(b))); }, text: function () { return Promise.resolve(JSON.stringify(b)); } };
      });
      if (!/^(https?:)?\/\//.test(s) || s.indexOf(location.origin) === 0) return real(u, o);
      return Promise.reject(new Error("blocked"));
    };
    w.navigator.sendBeacon = function () { return true; };
    try { Object.defineProperty(w.navigator, "serviceWorker", { value: { register: function () { return Promise.resolve(); }, addEventListener: function () {}, controller: null }, configurable: true }); } catch (e) {}
    w.__err = []; w.addEventListener("error", function (e) { w.__err.push(String(e.message || e.target && (e.target.src || e.target.href)).slice(0, 160)); }, true);
    w.__lt = []; try { new w.PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { w.__lt.push([e.startTime, e.duration]); }); }).observe({ entryTypes: ["longtask"] }); } catch (e) {}
    if (Q.get("cmp")) { var sd = 7; w.Math.random = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; }
    w.__P = P; w.__mk = []; w.__MK = function (n) { w.__mk.push(n.slice(0, 2) + "@" + Math.round(w.performance.now() - w.__a0)); };
  }
  var DAYS = (function () { var o = {}, n = new Date(); for (var i = 0; i < 200; i++) { var d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - i); if (i && d.getDay() % 6) o[ymd(d)] = "19:30"; } return o; })();
  var ALL = [];
  function store(u, body) {
    if (body) { var b = {}; try { b = JSON.parse(body); } catch (e) {} return { ok: true, kv: {} }; }
    if (/[?&]a=all/.test(u)) { var a = {}; ALL.forEach(function (s, i) { var dd = {}; Object.keys(DAYS).forEach(function (k, j) { if ((j + i) % 3) dd[k] = DAYS[k]; }); a[s] = { days: dd, routine: null, kv: {}, st: { ml: {}, md: {}, eb: [], ib: [] } }; }); return { ok: true, all: a }; }
    if (/m=roster-list/.test(u)) return { ok: true, kv: { "pub:m:roster-list:members": ROS } };
    return { ok: true, days: DAYS, kv: { "x": 1 }, routine: null };
  }
  var ROS = []; for (var ri = 0; ri < 12; ri++) ROS.push({ slug: "bench" + ri, name: "가나" + "다라마바사아자차카타파하".charAt(ri), sex: ri % 2 ? "F" : "M", goal: "체력 향상", start: "2026-0" + (ri % 9 + 1) + "-15" });
  function paint(w) { return new Promise(function (r) { w.requestAnimationFrame(function () { if (Q.get("ff")) { w.document.body.offsetHeight; return r(w.performance.now()); } /* ff=1: 첫 그림(배치까지)만 */ var c = new MessageChannel(); c.port1.onmessage = function () { r(w.performance.now()); }; c.port2.postMessage(0); }); }); }
  function get(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u + " " + r.status); return r.text(); }); }
  function instr(src) {   /* 맨 위 함수마다 걸린 시간(안에서 부른 것 포함) */
    return src.replace(/^  (async )?function (\w+)\(([^)]*)\) \{/gm, function (m, a, n) {
      if (n === "instr") return m;
      return "  function " + n + "() { var _t = performance.now(), _p = window.__P; try { return " + n + "__.apply(this, arguments); } finally { var _e = _p[" + JSON.stringify(n) + "] || (_p[" + JSON.stringify(n) + "] = [0, 0]); _e[0] += performance.now() - _t; _e[1]++; } }\n" + m.replace("function " + n + "(", "function " + n + "__(");
    });
  }
  function snapP() { var o = {}; Object.keys(P).forEach(function (k) { o[k] = P[k].slice(); }); return o; }
  function diffP(a) { return Object.keys(P).map(function (k) { var z = a[k] || [0, 0]; return [k, P[k][0] - z[0], P[k][1] - z[1]]; }).filter(function (x) { return x[1] >= 2; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 14).map(function (x) { return x[0] + " " + x[1].toFixed(0) + "ms×" + x[2]; }).join(", "); }

  async function op(name, fn, o) {   /* 누른 순간 → 바뀐 화면이 그려질 때까지(resp), 그 뒤 1초 안의 긴 일(late) */
    o = o || {}; var w = W, p0 = PROF && snapP(), t0 = w.performance.now(), h0 = w.location.hash, hp = null, fp = null;   /* fp: 앱보다 먼저 줄 서서 첫 그림 순간만 잼(뒤에 이어 붙이는 몫은 빼고) */
    if (o.nav) w.addEventListener("hashchange", function c() { w.removeEventListener("hashchange", c, true); fp = paint(w); }, true); else fp = paint(w);
    if (o.nav) hp = new Promise(function (r) { var k = setTimeout(r, 1500); w.addEventListener("hashchange", function h() { w.removeEventListener("hashchange", h); clearTimeout(k); r(); }); });
    var ok = fn(); var sync = w.performance.now() - t0;
    if (ok === false) { R.ops.push([name, "없음"]); return; }
    if (hp) await hp; var js = w.performance.now() - t0;
    var t1 = await (fp || paint(w)), pr = PROF ? diffP(p0) : "";
    await sleep(QK ? Math.min(600, o.wait || 500) : o.wait || 1000);
    var late = w.__lt.filter(function (x) { return x[0] > t1 - 5; }), sum = 0, mx = 0; late.forEach(function (x) { sum += x[1]; mx = Math.max(mx, x[1]); });
    R.ops.push([name, Math.round(js), Math.round(t1 - t0), Math.round(mx), Math.round(sum), w.document.getElementsByTagName("*").length]);
    if (pr) R.ops.push(["   ↳ " + pr]);
    show();
  }
  function q(s) { return W.document.querySelector(s); }
  function clk(s, n) { return function () { var e = typeof s === "string" ? W.document.querySelectorAll(s)[n || 0] : s; if (!e) return false; e.click(); }; }
  function hash(h) { return function () { if (W.location.hash === h) return false; W.location.hash = h; }; }
  async function idle(name) {
    var w = W, n = 0, last = w.performance.now(), t0 = last, mx = 0; w.__lt.length = 0;
    await new Promise(function (r) { w.requestAnimationFrame(function k(t) { var x = w.performance.now(); mx = Math.max(mx, x - last); last = x; n++; if (x - t0 < 2000) w.requestAnimationFrame(k); else r(); }); });
    var an = w.document.getAnimations ? w.document.getAnimations() : [], run = an.filter(function (a) { return a.playState === "running"; }), by = {};
    run.forEach(function (a) { var k = a.animationName || "transition"; by[k] = (by[k] || 0) + 1; });
    var bf = 0, fl = 0; Array.prototype.forEach.call(w.document.querySelectorAll("body *"), function (e) { var c = w.getComputedStyle(e); if ((c.backdropFilter || c.webkitBackdropFilter || "none") !== "none") bf++; if (c.filter !== "none") fl++; });
    R.ops.push([name + " 가만히: 초당 " + Math.round(n / 2) + "장, 제일 긴 멈춤 " + Math.round(mx) + "ms, 움직임 " + run.length + "개 " + JSON.stringify(by) + ", 블러 " + bf + " 필터 " + fl]); show();
  }
  function show() {
    log("기계 " + R.cal + " · " + T + " v=" + (V || "live") + " net=" + NET + "\n열기: " + JSON.stringify(R.boot) + "\n[이름, 코드ms, 화면ms, 뒤 긴 일 최대, 뒤 긴 일 합, 칸 수]\n" + R.ops.map(function (x) { return x.length > 1 ? JSON.stringify(x) : x[0]; }).join("\n") + "\n오류: " + JSON.stringify(W && W.__err) + (R.end ? "\n== 끝 ==" : "\n…"));
  }
  async function open(kind) {
    var A = V ? location.origin + "/_tools/test/perf/" + V + "/" : location.origin + "/assets/", html, ls, path;
    if (kind === "m") {
      var ww = {}; new Function("window", await get("/coach-tqqnlh/members.js"))(ww);   /* 목록 첫 회원 노트의 루틴·복습지 모양만 빌림(이름은 가림) */
      var base = "/m/" + ww.COACH_MEMBERS[0] + "/"; html = await get(V && V_HAS.m ? "/_tools/test/perf/" + V + "/m.html" : base + "index.html"); path = "/m/bench-000000/" + (Q.get("h") || "#home");
      var data = await get(base + "data.js"), nm = new Function("window", data + ";return window.MEMBER")({}).name, hide = function (x) { return x.split(nm).join("홍길동").split(nm.slice(1) + "님").join("길동님").replace(/"media\//g, '"' + base + "media/"); };
      html = hide(html).replace('<script src="data.js"></script>', "<script>" + hide(data).replace(/<\/script/g, "<\\/script") + ";" + (SEX ? "window.MEMBER.sex='" + (SEX === "F" ? "F" : "M") + "';document.documentElement.setAttribute('data-sex',window.MEMBER.sex);" : "") + "</scr" + "ipt>");
      html = html.replace(/\.\.\/\.\.\/assets\//g, "/assets/");
      ls = mem({ "ptnote:tour": "done", "ptnote:bench-000000:tour": "done", "ptnote:bench-000000:instx": "1", "ptnote:bench-000000:wn": "9999", "ptnote:theme": DARK ? "dark" : "light" });
      R.M = new Function("window", data + ";return window.MEMBER")({});
      var d = {}, k = Object.keys(DAYS), rd = R.M.routine && R.M.routine.days || [];
      k.forEach(function (x, i) { var it = (rd[i % Math.max(1, rd.length)] || {}).items || []; if (it.length) d[x] = it.map(function (t) { var kg = 0; (t.sets || []).forEach(function (s) { if (+s[1] > kg) kg = +s[1]; }); return [t.name, Math.round(kg * (1 - i / 500)) || null, (t.sets || []).length]; }); });
      ls.setItem("ptnote:bench-000000:log", JSON.stringify({ d: d, f: {} })); ls.setItem("ptnote:bench-000000:att", JSON.stringify(k)); ls.setItem("ptnote:bench-000000:attT", JSON.stringify(DAYS));
    } else {
      html = await get(V ? "/_tools/test/perf/" + V + "/coach.html" : "/coach-tqqnlh/index.html"); path = "/coach-tqqnlh/";
      html = html.replace('<script src="members.js"></script>', '<script src="/coach-tqqnlh/members.js"></script>').replace(/url\(\.\.\/assets/g, "url(/assets");
      ls = R.ls || mem({ "ptnote:theme": DARK ? "dark" : "light" }); R.ls = ls;
    }
    if (kind === "m" && Q.get("co") === "1") CO = 1;
    if (V) html = html.replace(/\/assets\/(app\.js|style\.css|v3\.css|memo\.js|site\.js|exicons\.js)\?v=\w+/g, function (m, n) { return (V_HAS[n] ? A + n : "/assets/" + n) + "?v=" + V; });
    /* app.js는 글자로 받아 안에 넣어 돌림(시험용 파일도 그림·글꼴은 진짜 /assets/ 것을 쓰게) */
    html = html.replace(/<script src="([^"]*\/app\.js[^"]*)"><\/script>/, function () { return "<script>window.__a0=performance.now();window.__SRC();window.__a1=performance.now()</scr" + "ipt>"; });
    if (kind === "m") {
      var D = "/_tools/test/perf/" + V + "/", src;
      if (PROF) {
        var list = ["00-core", "01-pet", "02-journey-attend", "03-body-inbody-eyebody", "04-badge-musclemap-report", "05-growth-log-rank", "06-home-sticker-notice", "06-v3-home", "06-v3-tabs", "07-forms", "08-routine-wk2", "09-class-mode-wk2edit", "10-diet", "11-routine-edit", "12-usage", "12-yearend", "13-router-tour-start"];
        src = instr((await Promise.all(list.map(function (n) { return get((V && V_HAS.src ? D + "src/" : "/_src/app/") + n + ".js").then(function (t) { return n === "00-core" ? t : ";window.__MK('" + n + "');\n" + t; }); }))).join(""));
      } else src = await get(V && V_HAS["app.js"] ? D + "app.js" : "/assets/app.js");
      src = src.replace("document.currentScript", '({src:"' + location.origin + '/assets/app.js?v=' + (V || "live") + '"})');
      if (V && V_HAS["v3.css"]) src = src.replace('"v3.css"', '"../_tools/test/perf/' + V + '/v3.css"');
      if (Q.get("splash")) src = src.replace(/window\.self!==window\.top(\|\|\w+\?0:Math\.max\(0,300)/, "window!==window$1");   /* splash=1: 칸 안이어도 로고 화면이 걷히는 때를 잼 */
      R.src = src;
    }
    var nf = document.createElement("iframe"); nf.id = "f"; nf.src = "blank.html"; f.replaceWith(nf); f = nf;
    await new Promise(function (r) { nf.onload = r; }); nf.onload = null;
    W = nf.contentWindow; var doc = W.document; doc.open(); W = nf.contentWindow; W.history.replaceState(null, "", path); prep(W, ls);
    if (CO) { W.sessionStorage.setItem("ptcoach", "/coach-tqqnlh/"); ls.setItem("ptcoach", "/coach-tqqnlh/"); }
    W.__SRC = function () { var s = W.document.createElement("script"); s.textContent = R.src; W.document.head.appendChild(s); };
    if (Q.get("splash")) { var iv = setInterval(function () { if (W.document.body && W.document.body.classList.contains("ready")) { clearInterval(iv); R.ops.push(["로고 걷힘(열기 시작부터)", Math.round(W.performance.now())]); show(); } }, 2); }
    var t0 = W.performance.now(), b = {}; W.__t0 = t0; W.__lt.length = 0;
    doc.write(html); doc.close();
    var ready = kind === "m" ? function () { return W.__a1 && q("#view") && q("#view").firstElementChild; } : function () { return q(".mcard"); };
    while (!ready()) { if (W.performance.now() - t0 > 20000) break; await sleep(4); }
    await paint(W); b["첫 화면"] = Math.round(W.performance.now() - t0);
    if (kind === "m") { b["app.js 돌리기"] = Math.round(W.__a1 - W.__a0); b["app.js 시작"] = Math.round(W.__a0 - t0); if (PROF) { b["함수"] = diffP({}); b["파일"] = W.__mk.join(" "); } }
    await sleep(2500 + NET);
    if (kind === "m") { await sleep(700); Array.prototype.forEach.call(W.document.querySelectorAll(".bgpop-wrap, .npop-wrap, .npop"), function (x) { x.remove(); }); }
    var s = 0, m = 0; W.__lt.forEach(function (x) { s += x[1]; m = Math.max(m, x[1]); }); b["긴 일 합"] = Math.round(s); b["긴 일 최대"] = Math.round(m); b["긴 일"] = W.__lt.map(function (x) { return Math.round(x[0] - t0) + "+" + Math.round(x[1]); }).join(" ");
    var byt = 0, n = 0; W.performance.getEntriesByType("resource").forEach(function (e) { byt += e.transferSize || e.encodedBodySize || 0; n++; }); b["받은 파일"] = n + "개"; b["칸 수"] = W.document.getElementsByTagName("*").length;
    return b;
  }
  var V_HAS = {}, CO = 0, QK = Q.get("vs");
  async function member() {
    R.boot = await open("m"); show();
    if (Q.get("splash")) return;
    if (Q.get("h")) { await idle(Q.get("h")); return; }
    await idle("홈");
    var tabs = Array.prototype.map.call(W.document.querySelectorAll(".tabs a"), function (a) { return a.getAttribute("href"); });
    for (var r = 1; r <= 2; r++) for (var i = 1; i <= tabs.length; i++) { var h = tabs[i % tabs.length]; await op("탭 " + h + " " + r + "번째", clk('.tabs a[href="' + h + '"]'), { nav: 1 }); if (r === 1) await idle(h); }
    if (Q.get("tabs")) return;
    await op("홈 → 출석하기", clk("#attBtn")); await op("출석 빼기", clk("#attBtn"));
    await op("펌핑이 열기", clk(".pump-fab")); await op("펌핑이 닫기", clk(".pump-fab"));
    await op("운동 탭으로", clk('.tabs a[data-tab="routine"]'), { nav: 1 });
    await op("종목 열기", clk(".w2c[data-w2i]"), { wait: 1300 }); await op("종목 닫기", clk(".w2ov [data-w2x]"), { wait: 1300 });
    await op("종목 ✓", clk(".exchk"), { wait: 1500 }); await op("종목 ✓ 풀기", clk(".exchk"), { wait: 1500 });
    await op("운동 시작", clk('[data-w2go="run"]'), { wait: 1300 });
    await op("무게 +", clk('[data-v3e="k+"]')); await op("세트 끝냈어요 1", clk("[data-v3n]"), { wait: 1500 }); await op("세트 끝냈어요 2", clk("[data-v3n]"), { wait: 1500 });
    await op("순서 열기", clk("[data-v3o]")); await op("순서 닫기", clk("[data-v3sx]")); await op("나가기", clk(".w2ov [data-w2x]"), { wait: 1300 });
    var fm = R.M.forms && R.M.forms[0];
    var hs = ["#forms", fm ? "#form-" + fm.id : "#forms", "#log", "#growth", "#log", "#muscle", "#body", "#notice", "#diet-guide", "#goal-badges", "#routine-mon", "#routine-tue", "#home"];
    for (var j = 0; j < hs.length; j++) await op("화면 " + hs[j].replace(/form-.*/, "form-(첫 복습지)"), hash(hs[j]), { nav: 1, wait: 1200 });
  }
  async function coach() {
    var ms = await get("/coach-tqqnlh/members.js"); var ww = {}; new Function("window", ms)(ww); ALL = ww.COACH_MEMBERS.concat(ROS.map(function (r) { return r.slug; }));
    R.boot = { "처음": await open("c") }; show(); R.boot["다시 열기"] = await open("c"); show();
    await idle("통합노트 오늘");
    for (var r = 1; r <= 2; r++) for (var k of ["list", "rec", "more", "today"]) { await op("탭 " + k + " " + r, clk('.c6-nav [data-tab="' + k + '"]')); if (r === 1) await idle(k); }
    await op("회원 탭", clk('.c6-nav [data-tab="list"]')); await op("회원 정보 열기", clk(".mcard [data-info]")); await op("회원 정보 닫기", clk(".msh-bg"));
    await op("회원 찾기 글자", function () { var i = q("#q"); i.value = "가"; i.dispatchEvent(new W.Event("input", { bubbles: true })); }); await op("찾기 지우기", clk("#qclear"));
    await op("거르기 출석", clk(".fchips button", 1)); await op("거르기 전체", clk(".fchips button", 0)); await op("줄로 보기", clk("#vw")); await op("아이콘으로", clk("#vw"));
    await op("기록 탭", clk('.c6-nav [data-tab="rec"]')); await op("출석 순위", clk('[data-rec="rank"]')); await op("기능 사용", clk('[data-rec="use"]')); await op("식단 인바디", clk('[data-rec="rep"]'));
    await op("더보기", clk('.c6-nav [data-tab="more"]')); await op("전체 공지 창", clk('[data-sh="bn"]'));
  }
  /* &vs=live,c1&n=3: 번갈아 여러 번 재서 가운데 값만 나란히 [코드ms, 화면ms, 뒤 긴 일] */
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  async function setV(v) {
    V = v === "live" ? "" : v; V_HAS = {}; if (!V) return;
    var hv = await Promise.all(["app.js", "style.css", "v3.css", "src/00-core.js", "m.html"].map(function (n) { return fetch(V + "/" + n, { method: "HEAD" }).then(function (r) { return r.ok; }); })); V_HAS = { "app.js": hv[0], "style.css": hv[1], "v3.css": hv[2], src: hv[3], m: hv[4] };
  }
  /* &slow=4: 다른 일꾼(Worker)을 잔뜩 돌려 느린 폰처럼 만듦 */
  var WK = [];
  function slow(k) { var n = Math.round((navigator.hardwareConcurrency || 4) * (k - 1)); for (var i = 0; i < n; i++) WK.push(new Worker(URL.createObjectURL(new Blob(["var x=0;function b(){var t=Date.now();while(Date.now()-t<200)x=(x*31+1)|0;setTimeout(b,0)}b()"])))); return n; }
  /* &cmp=1: 두 판의 화면이 같은지 — 화면마다 모든 칸의 자리·크기·색·글자를 비교 */
  function shot() {
    W.document.getAnimations().forEach(function (a) { try { var it = a.effect.getTiming().iterations; if (it === Infinity) { a.pause(); a.currentTime = 0; } else a.finish(); } catch (e) {} });
    var o = [], y = W.scrollY; Array.prototype.forEach.call(W.document.querySelectorAll("body, body *"), function (e) {
      if (/^(SCRIPT|STYLE|DEFS|LINEARGRADIENT|STOP|ANIMATE)$/i.test(e.tagName) || e.closest(".pump-fab, .petwalk, .v3-isl, .atttoast")) return;
      var r = e.getBoundingClientRect(), c = W.getComputedStyle(e), t = ""; for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.data.trim();
      if (!r.width && !r.height && !t) return;
      o.push([e.tagName.toLowerCase() + "." + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className), [r.left, r.top + y, r.width, r.height].map(function (x) { return Math.round(x); }).join(","), [c.color, c.backgroundColor, c.opacity, c.filter, c.boxShadow, c.fontSize, c.fontWeight, c.fontFamily.slice(0, 20), c.visibility, c.borderRadius, c.fill].join("|").replace(/#ex[gh]\d+/g, ""), t.slice(0, 60)]);
    }); return o;
  }
  async function shots(v) {
    R = { ops: [], cal: "" }; await setV(v); var out = {};
    async function s(n, fn, w) { if (fn && fn() === false) { out[n] = []; return; } await sleep(w || 1300); out[n] = shot(); log(v + " " + n); }
    if (T === "c") {
      ALL = ALL.length ? ALL : await (async function () { var ww = {}; new Function("window", await get("/coach-tqqnlh/members.js"))(ww); return ww.COACH_MEMBERS.concat(ROS.map(function (r) { return r.slug; })); })(); R.ls = null;
      await open("c"); await s("오늘"); for (var k of ["list", "rec", "more"]) await s(k, clk('.c6-nav [data-tab="' + k + '"]')); await s("rank", function () { clk('.c6-nav [data-tab="rec"]')(); return clk('[data-rec="rank"]')(); });
      return out;
    }
    await open("m"); await sleep(800);
    await s("#home");
    for (var h of ["#routine", "#routine-mon", "#diet", "#diet-log", "#diet-guide", "#diet-supp", "#log", "#muscle", "#growth", "#report-2026-12", "#goal", "#notice", "#body", "#app", "#forms", "#form-" + R.M.forms[0].id, "#form-" + R.M.forms[5].id, "#goal-badges", "#goal-rank", "#home"]) await s(h + (out[h] ? " 다시" : ""), hash(h), 1500);
    await s("탭 forms", hash("#forms"), 1500); await s("사전 등", clk('.exfc[data-fs="dict"] button', 1)); await s("사전 찾기", function () { var i = q("#exq"); i.value = "프레스"; i.dispatchEvent(new W.Event("input", { bubbles: true })); });
    await s("탭 나", clk('.tabs a[href="#goal"]'), 1500); await s("탭 운동", clk('.tabs a[data-tab="routine"]'), 1500); await s("탭 나 다시", clk('.tabs a[href="#goal"]'), 1500); await s("탭 운동 다시", clk('.tabs a[data-tab="routine"]'), 1500);
    await s("종목", clk(".w2c[data-w2i]"), 1500); await s("닫기", clk(".w2ov [data-w2x]"), 1500); await s("✓", clk(".exchk"), 1500); await s("운동 시작", clk('[data-w2go="run"]'), 1500);
    return out;
  }
  async function cmp(VS) {
    var A = await shots(VS[0]), ea = W.__err, B = await shots(VS[1]), eb = W.__err, L = [], tot = 0;
    Object.keys(A).forEach(function (k) {
      var a = A[k], b = B[k] || [], bad = [], i; tot += a.length;
      for (i = 0; i < Math.max(a.length, b.length); i++) { var x = a[i], y = b[i]; if (!x || !y || x[0] !== y[0] || x[1] !== y[1] || x[2] !== y[2] || x[3] !== y[3]) bad.push((x ? x.join(" ") : "없음") + " ⟶ " + (y ? y.join(" ") : "없음")); }
      L.push(k + ": " + a.length + "/" + b.length + " 다름 " + bad.length + (bad.length ? " 예) " + bad[0].slice(0, 420) + (bad[1] ? " ;; " + bad[1].slice(0, 260) : "") : ""));
    });
    f.remove(); log("비교 " + VS.join(" ↔ ") + " " + T + " sex=" + SEX + " dark=" + DARK + " 칸 " + tot + "\n" + L.join("\n") + "\n오류 " + JSON.stringify([ea, eb]).slice(0, 600) + "\n== 끝 ==");
  }
  (async function () {
    var VS = (Q.get("vs") || "").split(",").filter(function (x) { return /^[\w-]+$/.test(x); }), N = Math.min(9, +(Q.get("n") || 1)), cal = calib() + "/" + calib() + "ms";
    try {
      var K = Math.min(6, +(Q.get("slow") || 1)); if (K > 1) { slow(K); await sleep(1500); cal += " → 느리게 " + calib() + "/" + calib() + "ms"; }
      R.cal = cal;
      if (Q.get("cmp") && VS.length === 2) { await cmp(VS); return; }
      if (!VS.length) { await setV(V || "live"); if (T === "c") await coach(); else await member(); }
      else {
        var RES = {}, names = [], errs = {};
        for (var r = 0; r < N; r++) for (var i = 0; i < VS.length; i++) {
          R = { ops: [], cal: cal }; await setV(VS[i]); if (T === "c") await coach(); else await member();
          var put = function (n, a) { if (names.indexOf(n) < 0) names.push(n); var o = RES[n] = RES[n] || {}; (o[VS[i]] = o[VS[i]] || []).push(a); };
          var B = T === "c" ? { "처음 열기": R.boot["처음"], "다시 열기": R.boot["다시 열기"] } : { "열기": R.boot };
          Object.keys(B).forEach(function (k) { put(k, [B[k]["app.js 돌리기"] || 0, B[k]["첫 화면"], B[k]["긴 일 합"]]); });
          var seen = {}; R.ops.forEach(function (x) { if (x.length < 5) return; var n = x[0]; seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += " (" + seen[n] + ")"; put(n, [x[1], x[2], x[4]]); });
          R.ops.forEach(function (x) { if (x.length === 1 && /가만히/.test(x[0])) { var k = x[0].split(":")[0], m = /초당 (\d+)장.*멈춤 (\d+)/.exec(x[0]); put(k + " [0, 초당 그림, 긴 멈춤]", [0, +m[1], +m[2]]); } });
          (W.__err || []).filter(function (e) { return !/media\/|\.jpg|\.mp4/.test(e); }).forEach(function (e) { errs[VS[i] + ": " + e] = 1; });
        }
        WK.forEach(function (w) { w.terminate(); }); f.remove();
        log("기계 " + cal + " · " + T + " net=" + NET + " n=" + N + " " + VS.join(" → ") + "\n" + names.map(function (n) { return n + ": " + VS.map(function (v) { var a = RES[n][v]; return a ? [0, 1, 2].map(function (j) { return med(a.map(function (x) { return x[j]; })); }).join("/") : "-"; }).join(" → "); }).join("\n") + "\n오류: " + JSON.stringify(Object.keys(errs)) + "\n== 끝 =="); return;
      }
    } catch (e) { R.ops.push(["멈춤: " + (e && e.stack || e)]); }
    R.end = 1; show(); if (Q.get("keep") !== "1") f.remove();
  })();
})();
