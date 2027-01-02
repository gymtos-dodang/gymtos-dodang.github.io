/* 출석 밤하늘 대신 들어갈 시안 (2027-01-02, 개발용). 이름·횟수·날짜는 모두 지어낸 것. 저장소·창고는 가짜라 진짜 기록은 안 건드림.
   ?d=a 시상대 · b 이번 달 레이스 · c 바벨 · now 지금 밤하늘  &sex=F  &me=12(내 횟수)  &th=light|dark(한 대만)  &z=1.2 */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search), D = Q.get("d") || "a", SEX = Q.get("sex") === "F" ? "F" : "M", ME = +(Q.get("me") || 12), Z = +(Q.get("z") || 1.2), TH = Q.get("th"), ST = Q.get("st");
  document.body.style.setProperty("--z", Z);
  var NOW = new Date(2027, 0, 22, 20, 0, 0).getTime();
  function ymd(d) { var p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function mem(o) { var m = Object.assign(Object.create(null), o); return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = Object.create(null); }, key: function (i) { return Object.keys(m)[i] || null; }, get length() { return Object.keys(m).length; } }; }
  function get(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }); }
  var DAYS = {}, left = ME; for (var i = 0; i < 90; i++) { var d = new Date(NOW - i * 864e5), jan = d.getMonth() === 0; if (d.getDay() === 0 || (jan && (left <= 0 || (ME < 18 && d.getDay() === 3)))) continue; if (!jan && d.getDay() % 2 === 0) continue; if (jan) left--; DAYS[ymd(d)] = "19:30"; }
  var OT = [["김O수", 16], ["이O영", 14], ["박O준", 13], ["최O희", 11], ["정O우", 10], ["강O민", 10], ["윤O아", 9], ["조O현", 8], ["한O정", 7], ["오O석", 5], ["서O진", 4]];
  if (ST === "new") OT = [["김O수", 2], ["이O영", 1], ["박O준", 1]];
  var RANK = { ym: ymd(new Date(NOW)).slice(0, 7), at: NOW, list: OT.map(function (x, i) { return { s: "x" + i, n: x[0], c: x[1] }; }) };
  function calc() {
    var L = OT.map(function (x) { return { n: x[0], c: x[1] }; }); L.push({ n: "홍O동", c: ME, me: 1 });
    L.sort(function (a, b) { return b.c - a.c || (b.me ? 1 : 0) - (a.me ? 1 : 0); }); var r = 0, p = -1, my = 0;
    L.forEach(function (x, i) { if (x.c !== p) { r = i + 1; p = x.c; } x.r = r; if (x.me) my = r; }); return { L: L, my: my, mine: ME };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function up(R) { var b = null; R.L.forEach(function (x) { if (!x.me && x.c > R.mine) b = x; }); return b; }   /* 바로 앞 회원 */
  function hd(t, more) { return '<div class="head"><h2>' + t + '</h2>' + (more ? '<button type="button" class="more rkv-b">' + more + '</button>' : '') + '</div>'; }

  /* ---------- A 시상대 */
  function A(R) {
    var b = up(R), t = !R.mine ? "첫 도장을 찍으면 순위에 올라가요" : R.my === 1 ? "지금 1등이에요" : "지금 " + R.my + "등이에요", s = !R.mine ? "" : R.my === 1 ? "이번 달 " + R.mine + "번 왔어요" : b.c - R.mine + "번 더 오면 " + b.r + "등과 나란히 서요";
    var T = R.L.slice(0, 3), H = { 1: 104, 2: 78, 3: 60 };
    var col = function (x) { return x ? '<div class="p' + x.r + (x.me ? " me" : "") + '"><img src="/assets/i3d/medal.webp" alt="" width="56" height="56"><b>' + (x.me ? "나" : esc(x.n)) + '</b><span style="height:' + H[x.r] + 'px"><em>' + x.r + '<i>등</i></em><small>' + x.c + '회</small></span></div>' : '<div></div>'; };
    return hd("1월 출석 순위") + '<div class="v3-card pd"><h3>' + t + '</h3><p>' + s + '</p><div class="pd-s">' + col(T[1]) + col(T[0]) + col(T[2]) + '</div>' +
      '<ul>' + R.L.filter(function (x, i) { return i > 2 && (i < 5 || x.me); }).map(function (x) { return '<li' + (x.me ? ' class="me"' : '') + '><i>' + x.r + '</i><b>' + (x.me ? "나" : esc(x.n)) + '</b><em>' + x.c + '회</em></li>'; }).join("") + '</ul></div>';
  }
  var CA = '.pd{padding:22px 20px 12px!important}.pd h3,.rc h3,.bb h3{margin:0;color:var(--v-ink);font-size:20px;line-height:1.35;font-weight:700}.pd p,.rc p,.bb p{margin:2px 0 0;color:var(--v-sub);font-size:15px}' +
    '.pd-s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:end;margin-top:20px}.pd-s>div{display:flex;flex-direction:column;align-items:center}.pd-s b{margin:4px 0 8px;font-size:15px;font-weight:700;color:var(--v-ink)}' +
    '.pd-s span{width:100%;border-radius:18px 18px 10px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:var(--v-fill);color:var(--v-ink)}.pd-s em{font-style:normal;font-size:20px;font-weight:700;line-height:1.1}.pd-s em i{font-style:normal;font-size:14px;margin-left:1px}.pd-s small{font-size:14px;color:var(--v-sub)}' +
    '.pd-s .p1 span{background:linear-gradient(180deg,#FFD65C,#F5B93A);color:#3D2A00}.pd-s .p1 small{color:#5E4300}.pd-s .p2 img{filter:grayscale(1) brightness(1.25)}.pd-s .p3 img{filter:hue-rotate(-16deg) saturate(.8) brightness(.86)}.pd-s .me b{color:var(--v-red)}' +
    '.pd ul{list-style:none;margin:14px 0 0;padding:0}.pd li{display:flex;align-items:center;gap:12px;min-height:48px;font-size:16px;color:var(--v-ink)}.pd li i{width:24px;text-align:center;font-style:normal;color:var(--v-sub);font-weight:600}.pd li b{flex:1;font-weight:600}.pd li em{font-style:normal;font-weight:700}.pd li.me{margin:0 -10px 8px;padding:0 10px;border-radius:16px;background:var(--v-fill)}.pd li.me :is(b,em,i){color:var(--v-red);font-weight:700}';

  /* ---------- B 이번 달 레이스 */
  function B(R) {
    var mx = Math.max(R.L[0].c, 4), x0 = 20, x1 = 296, base = 128, s = "", P = [];
    /* 이름(성)은 지금 순위표에 나오는 5등까지와 나만, 나머지는 이름 없는 점 */
    R.L.slice().sort(function (a, b) { return (b.me ? 1 : 0) - (a.me ? 1 : 0); }).forEach(function (x) {
      var i = R.L.indexOf(x), nm = x.me || i < 5, rr = x.me ? 22 : nm ? 15 : 8, X = x0 + (x1 - x0) * x.c / mx, y = base - 9 - rr;
      for (var g = 0; g < 60 && P.some(function (q) { var a = q[0] - X, b = q[1] - y; return a * a + b * b < (q[2] + rr + 2.5) * (q[2] + rr + 2.5); }); g++) y -= 2;
      P.push([X, y, rr]);
      s += '<g class="' + (x.me ? "me" : x.r === 1 ? "one" : "") + '"><circle cx="' + X.toFixed(1) + '" cy="' + y + '" r="' + rr + '"/>' + (nm ? '<text x="' + X.toFixed(1) + '" y="' + (y + (x.me ? 6 : 5)) + '">' + (x.me ? "나" : esc(x.n.charAt(0))) + '</text>' : '') + '</g>';
      if (x.r === 1 && !x.me) s += '<image href="/assets/i3d/medal.webp" x="' + (X - 20) + '" y="' + (y - 57) + '" width="40" height="40"/>';
    });
    var mX = x0 + (x1 - x0) * R.mine / mx, t = R.my === 1 ? "맨 앞에서 달리고 있어요" : "1등까지 " + (R.L[0].c - R.mine) + "번 남았어요";
    s += '<text class="n me" x="' + mX.toFixed(1) + '" y="' + (base + 28) + '">' + R.mine + '회</text>' + (R.my > 1 ? '<text class="n" x="' + x1 + '" y="' + (base + 28) + '">' + R.L[0].c + '회</text>' : '');
    return hd("1월 출석 레이스", "순위표로 보기") + '<div class="v3-card rc"><h3>' + t + '</h3><p>' + R.L.length + '명 중 ' + R.my + '등으로 달리고 있어요</p><svg viewBox="0 0 318 162"><path class="t" d="M8 ' + base + 'H310"/><path class="g" d="M8 ' + base + 'H' + mX.toFixed(1) + '"/>' + s + '</svg></div>';
  }
  var CB = '.rc{padding:22px 16px 18px!important}.rc h3,.rc p{padding:0 4px}.rc svg{display:block;width:100%;height:auto;margin-top:14px;overflow:visible}.rc path{fill:none;stroke-width:10;stroke-linecap:round}.rc .t{stroke:var(--v-fill)}.rc .g{stroke:var(--v-red)}.rc circle{fill:var(--v-off);stroke:var(--v-card);stroke-width:2.5}.rc text{fill:var(--v-ink);font-size:13px;font-weight:600;text-anchor:middle}.rc .one circle{fill:#FFCF4D}.rc .one text{fill:#3D2A00}.rc .me circle{fill:var(--v-btn)}.rc g.me text{fill:#fff;font-size:16px;font-weight:700}.rc text.n{fill:var(--v-sub);font-size:13px;font-weight:500}.rc text.n.me{fill:var(--v-red);font-weight:700}.rc p.f{font-size:14px}';

  /* ---------- C 출석 바벨 : 1회 = 작은 원판, 5회마다 큰 원판으로 */
  function bell(n) {
    var big = Math.floor(n / 5), sm = n % 5, P = [], i; for (i = 0; i < big; i++) P.push(1); for (i = 0; i < sm; i++) P.push(0);
    var k = P.reduce(function (a, b) { return a + (b ? 17 : 11); }, 0), f = Math.min(1, 92 / Math.max(1, k)), cy = 76, W = 318, c = W / 2, in0 = 42;
    function disc(x, w, r, cls) { var e = r * .2; return '<g class="' + cls + '"><path class="s" d="M' + x + ' ' + (cy - r) + 'h' + w + 'a' + e + ' ' + r + ' 0 0 1 0 ' + 2 * r + 'h-' + w + 'a' + e + ' ' + r + ' 0 0 1 0 -' + 2 * r + 'z"/><ellipse class="f" cx="' + (x + w) + '" cy="' + cy + '" rx="' + e + '" ry="' + r + '"/><ellipse class="o" cx="' + (x + w) + '" cy="' + cy + '" rx="' + e * .74 + '" ry="' + r * .74 + '"/><ellipse class="h" cx="' + (x + w) + '" cy="' + cy + '" rx="' + e * .26 + '" ry="' + r * .2 + '"/></g>'; }
    var s = '', gap = 2;
    function side(d) { var o = '', A = P.map(function (b, j) { return { b: b, w: (b ? 15 : 9) * f, last: j === P.length - 1 }; }), x = d > 0 ? c + in0 + 8 : c - in0 - 8, L = [];
      A.forEach(function (p) { if (d > 0) { L.push([x, p]); x += p.w + gap * f; } else { x -= p.w; L.push([x, p]); x -= gap * f; } });
      if (d < 0) L.reverse(); L.forEach(function (q) { o += disc(+q[0].toFixed(1), +q[1].w.toFixed(1), q[1].b ? 60 : 38, (q[1].b ? "b" : "m") + (q[1].last ? " new" : "")); }); return o; }
    s = '<rect class="bar" x="10" y="' + (cy - 4.5) + '" width="298" height="9" rx="4.5"/>' + side(-1) + '<rect class="col" x="' + (c - in0 - 10) + '" y="' + (cy - 11) + '" width="10" height="22" rx="3"/><rect class="bar" x="' + (c - in0) + '" y="' + (cy - 3.5) + '" width="' + in0 * 2 + '" height="7"/>' + '<rect class="col" x="' + (c + in0 - 2) + '" y="' + (cy - 11) + '" width="8" height="22" rx="3"/>' + side(1);
    var end = c + in0 + 8 + k * f; s += '<rect class="bar" x="' + end.toFixed(1) + '" y="' + (cy - 4.5) + '" width="' + Math.max(6, 308 - end).toFixed(1) + '" height="9" rx="4.5"/>';
    return '<svg viewBox="0 0 318 152"><defs><linearGradient id="bbM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8F96A3"/><stop offset=".35" stop-color="#F3F5F8"/><stop offset="1" stop-color="#7C8390"/></linearGradient>' +
      '<linearGradient id="bbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="b0"/><stop offset=".22" class="b1"/><stop offset="1" class="b2"/></linearGradient><linearGradient id="bbK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="k0"/><stop offset=".22" class="k1"/><stop offset="1" class="k2"/></linearGradient>' +
      '<linearGradient id="bbF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="b1"/><stop offset="1" class="b3"/></linearGradient><linearGradient id="bbG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="k1"/><stop offset="1" class="k3"/></linearGradient></defs><ellipse class="sh" cx="159" cy="143" rx="120" ry="6"/>' + s + '</svg>';
  }
  function Cc(R) {
    var n = R.mine, to = 5 - n % 5, t = n ? "이번 달 " + n + "번 왔어요" : "첫 도장을 찍으면<br>원판이 걸려요";
    return hd("1월의 출석 바벨", "순위표로 보기") + '<div class="v3-card bb"><h3>' + t + '</h3><p>' + (n && n % 5 === 0 ? "방금 큰 원판이 하나 더 걸렸어요" : to + "번 더 오면 큰 원판이 하나 늘어요") + '</p>' + bell(n) +
      '<div class="bb-k"><span><i class="m"></i>출석 1번</span><span><i class="b"></i>출석 5번</span></div>' +
      '<div class="bb-r"><b>지금 ' + R.my + '등</b><span>' + (R.my === 1 ? R.L.length + "명 중 가장 무거워요" : "1등까지 " + (R.L[0].c - n) + "번") + '</span></div></div>';
  }
  var CC = '.bb{padding:22px 20px 8px!important}.bb svg{display:block;width:calc(100% + 16px);height:auto;margin:16px -8px 0;overflow:visible}.bb .bar{fill:url(#bbM)}.bb .col{fill:url(#bbM)}.bb .b .s{fill:url(#bbB)}.bb .m .s{fill:url(#bbK)}.bb .b .f{fill:url(#bbF)}.bb .m .f{fill:url(#bbG)}.bb .o{fill:none;stroke:#fff;stroke-opacity:.28;stroke-width:1.5}.bb .h{fill:#C9CED6}.bb .sh{fill:#000;opacity:.07}' +
    '.b0{stop-color:#FF8A8E}.b1{stop-color:#F4434C}.b2{stop-color:#B80F18}.b3{stop-color:#D51A24}.k0{stop-color:#7B808A}.k1{stop-color:#4B4F58}.k2{stop-color:#1F2126}.k3{stop-color:#33363D}html[data-sex=F] .b0{stop-color:#FF9DB8}html[data-sex=F] .b1{stop-color:#EE4C79}html[data-sex=F] .b2{stop-color:#A81746}html[data-sex=F] .b3{stop-color:#CC2A5B}html[data-theme=dark] .k0{stop-color:#A4A9B4}html[data-theme=dark] .k1{stop-color:#747985}html[data-theme=dark] .k2{stop-color:#3E414A}html[data-theme=dark] .k3{stop-color:#555963}' +
    '.bb-k{display:flex;justify-content:center;gap:20px;margin-top:10px;color:var(--v-sub);font-size:14px}.bb-k span{display:flex;align-items:center;gap:7px}.bb-k i{border-radius:3px;width:7px;height:13px;background:#4B4F58}.bb-k i.b{width:9px;height:19px;background:var(--v-btn)}html[data-theme=dark] .bb-k i.m{background:#747985}' +
    '.bb-r{display:flex;align-items:center;justify-content:space-between;min-height:52px;margin-top:14px;border-top:1px solid var(--v-fill);font-size:16px;color:var(--v-ink)}.bb-r span{color:var(--v-sub);font-size:15px}';

  async function phone(th) {
    var w = {}; new Function("window", await get("/coach-tqqnlh/members.js"))(w); var base = "/m/" + w.COACH_MEMBERS[0] + "/", html = await get(base + "index.html"), data = await get(base + "data.js");
    var nm = new Function("window", data + ";return window.MEMBER")({}).name, hide = function (x) { return x.split(nm).join("홍길동").split(nm.slice(1)).join("길동"); };
    html = hide(html).replace('<script src="data.js"></script>', "<script>" + hide(data).replace(/<\/script/g, "<\\/script") + ";MEMBER.sex='" + SEX + "';MEMBER.goal='체지방 줄이고 체력 키우기';MEMBER.forms=[];MEMBER.journey=Object.assign({},MEMBER.journey,{start:'2026-10-12'});document.documentElement.setAttribute('data-sex','" + SEX + "');</scr" + "ipt>").replace(/\.\.\/\.\.\/assets\//g, "/assets/");
    var box = document.createElement("div"); box.className = "p"; var f = document.createElement("iframe"); f.src = "perf/blank.html"; box.appendChild(f); document.body.appendChild(box);
    await new Promise(function (r) { f.onload = r; }); f.onload = null; var W = f.contentWindow, doc = W.document; doc.open(); W = f.contentWindow;
    W.history.replaceState(null, "", "/m/bench-000000/#goal-rank");
    var k = "ptnote:bench-000000:", ls = mem({ "ptnote:tour": "done", "ptnote:theme": th, "ptnote:rank": JSON.stringify(RANK) }); ls.setItem(k + "tour", "done"); ls.setItem(k + "instx", "1"); ls.setItem(k + "wn", "9999"); ls.setItem(k + "att", JSON.stringify(Object.keys(DAYS))); ls.setItem(k + "attT", JSON.stringify(DAYS));
    Object.defineProperty(W, "localStorage", { value: ls, configurable: true }); Object.defineProperty(W, "sessionStorage", { value: mem({}), configurable: true });
    var RD = W.Date, off = NOW - RD.now(), FD = class extends RD { constructor() { if (arguments.length) super(...arguments); else super(RD.now() + off); } static now() { return RD.now() + off; } }; W.Date = FD;
    var rf = W.fetch.bind(W); W.fetch = function (u, o) { var s = String(u && u.url || u); if (/script\.google\.com/.test(s)) return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ ok: true, days: DAYS, kv: { "pub:all:rank": RANK }, routine: null }); }, text: function () { return Promise.resolve("{}"); } }); return s.indexOf("http") !== 0 || s.indexOf(location.origin) === 0 ? rf(u, o) : Promise.reject(new Error("x")); };
    W.navigator.sendBeacon = function () { return true; }; try { Object.defineProperty(W.navigator, "serviceWorker", { value: { register: function () { return Promise.resolve(); }, addEventListener: function () {}, controller: null } }); } catch (e) {}
    W.__err = []; W.addEventListener("error", function (e) { if (e.message) W.__err.push(e.message); });
    doc.write(html); doc.close();
    for (var i = 0; i < 200 && !W.document.getElementById("rank"); i++) await sleep(50);
    await sleep(1500); var R = W.document, sec = R.getElementById("rank");
    R.querySelectorAll(".bgpop-wrap, .npop-wrap, .npop").forEach(function (x) { x.remove(); });
    if (D !== "now") { var css = R.createElement("style"); css.textContent = CA + CB + CC; R.head.appendChild(css); var n = sec.cloneNode(false); n.innerHTML = D === "a" ? A(calc()) : D === "b" ? B(calc()) : Cc(calc()); sec.replaceWith(n); sec = n; }
    var c2 = R.createElement('style'); c2.textContent = 'html{scrollbar-width:none}.v3-isl .pump-tip{display:none!important}'; R.head.appendChild(c2); await sleep(900); R.querySelectorAll('.bgpop-wrap').forEach(function (x) { x.remove(); }); W.scrollTo(0, sec.getBoundingClientRect().top + W.scrollY - +(Q.get("y") || 190)); await sleep(1200);
    return W.__err;
  }
  (async function () { var o = document.createElement("div"); o.id = "out"; try { var e = []; for (var t of TH ? [TH] : ["light", "dark"]) e = e.concat(await phone(t)); if (e.length) { o.textContent = "err " + e.join(" | ").slice(0, 300); document.body.appendChild(o); } document.title = "ok"; } catch (x) { o.textContent = String(x && x.stack || x); document.body.appendChild(o); } })();
})();
