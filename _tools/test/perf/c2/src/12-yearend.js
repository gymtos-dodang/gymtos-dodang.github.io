  /* ===== 연말결산 (2026-12-22 장동욱 "시안 ㅇㅇ") — 인스타 스토리처럼 톡 넘기는 한 해 정리. 주소 #year, 홈 카드는 12/20~1/10에만(yrSeason).
     본문(.view) 밖 body에 덮는 창 .yr. 숫자는 전부 이 회원 것: 복습지(M.forms)·출석(attLoad)·배지(badgeList)·지금 루틴(M.routine). 없는 장은 저절로 빠짐.
     별명 = 쌤이 쓴 '잘한 점'을 6가지로 나눠 전체 회원 평균(YR_T 끝 숫자, 2026-12-22 계산)보다 유독 많은 것. 마지막 카드는 캔버스로 직접 그려 저장(1080×1920). */
  var YR_T = [
    [/양팔|양쪽|양손|똑같|수평|좌우|고르게|같은 높이/, "좌우 똑같이", "좌우가 똑같은", "양쪽 높이를 맞춰서 고르게 운동했어요", .071],
    [/천천히|일정|같은 속도|리듬/, "일정한 속도", "서두르지 않는", "반동으로 넘기지 않고 같은 속도로 했어요", .091],
    [/깊게|깊이|늘어|늘려|늘렸|늘였|충분|크게|넓게/, "깊고 크게", "깊이가 다른", "얕게 하지 않고 넓은 범위로 움직였어요", .123],
    [/끝까지|쭉|다 폈|다 펴|까지/, "끝까지 움직이기", "끝까지 가는", "대충 반만 하지 않고 끝까지 펴고 당겼어요", .298],
    [/고정|붙|흔들|반동|기대|떼지|버텼|버티/, "흔들림 없이", "흔들리지 않는", "몸을 단단히 고정하고 운동했어요", .306],
    [/곧게|꼿꼿|세우|세웠|세운|발끝|안으로|꺾|내린 채|턱을|손목|높게/, "반듯한 자세", "자세가 반듯한", "몸을 곧게 세우고 바른 자세를 지켰어요", .112]
  ];
  var YR_P = ["가슴", "등", "어깨", "팔", "하체", "엉덩이"];
  function yrYear() { var d = new Date(); return d.getMonth() === 11 && d.getDate() >= 20 ? d.getFullYear() : d.getFullYear() - 1; }
  function yrSeason() { var d = new Date(); return (d.getMonth() === 11 && d.getDate() >= 20) || (d.getMonth() === 0 && d.getDate() <= 10); }
  function yrFd(s) { var m = String(s || "").match(/\d+/g) || []; return [+m[0] || 0, +m[1] || 0, +m[2] || 0]; }
  function yrData() { return rMemo("yr", yrData0); }
  function yrData0() {
    var Y = yrYear(), F = (M.forms || []).filter(function (f) { return yrFd(f.date)[0] === Y && f.dir; }).slice();
    F.sort(function (a, b) { var x = yrFd(a.date), y = yrFd(b.date); return x[1] * 31 + x[2] - y[1] * 31 - y[2]; });
    var D = { y: Y, F: F, days: {}, part: {}, good: [], c: YR_T.map(function () { return 0; }), kg: 0 };
    YR_P.forEach(function (p) { D.part[p] = 0; });
    F.forEach(function (f) {
      D.days[f.date] = 1;
      YR_P.forEach(function (p) { if (String(f.part || "").indexOf(p) >= 0) D.part[p]++; });
      (f.good_points || []).forEach(function (g) {
        var t = g.title || "", k = -1; if (!t) return;
        for (var i = 0; i < YR_T.length; i++) if (YR_T[i][0].test(t)) { k = i; D.c[i]++; break; }
        D.good.push([t, k]);
      });
      if (f.compare && f.compare.length) D.cmp = f;
    });
    D.nd = Object.keys(D.days).length;
    D.max = Math.max.apply(null, YR_P.map(function (p) { return D.part[p]; }));
    D.top = D.max ? YR_P.filter(function (p) { return D.part[p] === D.max; }) : [];
    var s = D.c.reduce(function (a, b) { return a + b; }, 0), best = 0; D.w = 3;
    if (s) YR_T.forEach(function (t, i) { var r = s < 15 ? D.c[i] : (D.c[i] + 4 * t[4]) / (s + 4) / t[4];   /* 칭찬이 적으면 평균 비교 대신 제일 많은 것 */ if (D.c[i] && r > best) { best = r; D.w = i; } });
    D.att = attLoad().filter(function (k) { return k.slice(0, 4) === String(Y); }).sort();
    D.run = 0; if (D.att.length) { var mb = attHistory().monthBest; Object.keys(mb).forEach(function (m) { if (m.slice(0, 4) === String(Y)) D.run = Math.max(D.run, mb[m]); }); }
    D.bg = D.att.length ? badgeList().filter(function (b) { return b.on && String(b.on).slice(0, 4) === String(Y); }) : [];
    ((M.routine && M.routine.days) || []).forEach(function (d) { (d.items || []).forEach(function (it) { (it.sets || []).forEach(function (x) { if (typeof x[0] === "number" && typeof x[1] === "number") D.kg += x[0] * x[1]; }); }); });
    return D;
  }
  function yrReady() { var D = yrData(); return !DEMO && !TRY && (D.F.length > 0 || D.att.length >= 3); }
  function yrName() { return esc(M.name) + "님"; }
  function yrWho(D) { return YR_T[D.w][2] + (/·/.test(M.name || "") ? " 팀" : " 사람"); }
  function yrSum() {
    var D = yrData(), a = [];
    if (D.F.length) a.push("배운 자세 " + D.F.length + "개"); if (D.att.length) a.push("출석 " + D.att.length + "번");
    return a.join(" · ");
  }
  function yearHomeCard() {
    if (!yrSeason() || !yrReady()) return "";
    var D = yrData();
    var im = D.F.slice(-3).map(function (f) { return '<img src="' + esc(f.dir) + 'poster.jpg" alt="" loading="lazy">'; }).join("");
    return '<a class="yr-home" href="#year"><span class="yr-ht"><small>' + D.y + ' 연말결산</small><b>올해 운동 결산이<br>도착했어요</b><em>' + yrSum() + '</em></span><span class="yr-hp" aria-hidden="true">' + im + '</span></a>';
  }

  var YR = null;
  function yrFont() {
    if (yrFont.p) return yrFont.p;
    if (!window.FontFace || !document.fonts) return (yrFont.p = Promise.resolve());
    yrFont.p = Promise.all([["ko", "U+AC00-D7A3"], ["latin", "U+20-7E,U+B7,U+D7"]].map(function (x) {
      var f = new FontFace("JKBlack", "url(" + BASE + "fonts/black-han-sans-" + x[0] + ".woff2)", { unicodeRange: x[1] });
      document.fonts.add(f); return f.load();
    })).catch(function () {});
    return yrFont.p;
  }
  function yrClose() {
    if (!YR) return; var o = YR; YR = null;
    cancelAnimationFrame(o.raf); window.removeEventListener("resize", o.fit); document.removeEventListener("keydown", o.key);
    Array.prototype.forEach.call(o.el.querySelectorAll("video"), function (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
    o.el.remove(); document.documentElement.classList.remove("cmp-lock");
  }
  function yrVid(src, ps) { return '<video muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="metadata" poster="' + esc(ps) + '" data-src="' + esc(src) + '"></video>'; }
  function yrJosa(a) { var c = a.charCodeAt(a.length - 1) - 0xAC00; return a + (c % 28 ? "과" : "와"); }
  function yrCal(D) {   /* 달이 3개까지면 달력 점, 그보다 많으면 달마다 막대 */
    var on = {}, mo = {}, now = ymd(new Date()); D.att.forEach(function (k) { on[k] = 1; mo[k.slice(0, 7)] = (mo[k.slice(0, 7)] || 0) + 1; });
    var ms = [], m = D.att[0].slice(0, 7), end = now.slice(0, 4) === String(D.y) ? now.slice(0, 7) : D.y + "-12";
    while (m <= end && ms.length < 12) { ms.push(m); m = ymAdd(m, 1); }
    if (ms.length > 3) { var mx = Math.max.apply(null, ms.map(function (x) { return mo[x] || 0; })); return '<div class="yr-mb">' + ms.map(function (x) { return '<div><b>' + (mo[x] || 0) + '</b><i style="height:' + Math.round((mo[x] || 0) / mx * 100) + '%"></i><span>' + (+x.slice(5)) + '월</span></div>'; }).join("") + '</div>'; }
    var n = 0;
    return '<div class="yr-cal">' + ms.map(function (x) {
      var p = x.split("-"), f = new Date(+p[0], +p[1] - 1, 1), L = new Date(+p[0], +p[1], 0).getDate(), h = "";
      for (var i = 0; i < (f.getDay() + 6) % 7; i++) h += "<i></i>";
      for (var d = 1; d <= L; d++) { var k = x + "-" + pad2(d); h += on[k] ? '<i class="on" style="--n:' + (n++) + '">' + d + '</i>' : '<i class="d">' + d + '</i>'; }
      return '<div><b>' + (+p[1]) + '월</b><div class="yr-g">' + h + '</div></div>';
    }).join("") + '</div>';
  }
  function yrOpen() {
    if (YR) return;
    var D = yrData(), N = D.F.length;
    if (!yrReady()) { location.hash = "home"; return; }
    var S = [], last = D.F[N - 1], up = D.F.filter(function (f) { return !/하체|엉덩이/.test(f.part || ""); }).pop() || last,   /* 표지·저장 카드는 상체 운동 사진으로(숙이는 하체 동작은 자랑 사진으로 어색함) */
      ps = up && up.dir + "poster.jpg", cov = up ? yrVid(up.dir + "form.mp4", ps) : "";
    function add(k, sec, cls, h) { S.push({ k: k, t: sec, c: cls, h: h }); }
    add("cover", 6, "yr-red", cov + '<div class="yr-in"><div class="yr-num yr-up">' + D.y + '</div><h2 class="yr-up" style="--i:1">' + yrName() + '의<br>운동 결산</h2><p class="yr-up" style="--i:2">화면을 톡 누르면 넘어가고, 꾹 누르면 멈춰요</p></div>');
    if (N) {
      var cols = N >= 20 ? 5 : N >= 12 ? 4 : N >= 6 ? 3 : N >= 2 ? 2 : 1, rows = Math.ceil(N / cols);
      add("wall", 5 + Math.min(3, N * .1), "yr-dark", '<div class="yr-wall" style="--r:' + rows + '">' + D.F.map(function (f, i) { return '<img src="' + esc(f.dir) + 'poster.jpg" alt="" style="flex-basis:' + (100 / cols - .8) + '%;--n:' + i + '">'; }).join("") + '</div>' +
        '<div class="yr-in"><div class="yr-num">' + N + '<small>개</small></div><h2>영상으로 배운<br>자세가 쌓였어요</h2><p>' + (D.nd > 1 ? yrFd(D.F[0].date).slice(1).join("/") + '부터 ' + yrFd(last.date).slice(1).join("/") + '까지, 촬영한 날만 ' + D.nd + '일이에요' : yrFd(last.date).slice(1).join("/") + '에 찍은 영상이에요') + '</p></div>');
      if (D.max) add("mus", Math.max(6.5, 3.5 + N * .38), "yr-dark", '<h2 class="yr-up">' + (D.top.length > 2 ? '여러 부위를<br>골고루 배웠어요' : D.top.length > 1 ? yrJosa(D.top[0]) + ' ' + D.top[1] + ',<br>제일 많이 배웠어요' : D.top[0] + ' 운동을<br>제일 많이 배웠어요') + '</h2><div class="yr-map yr-up" style="--i:1"></div><p class="yr-now"></p><div class="yr-rank">' + YR_P.map(function (p) { return '<div data-p="' + p + '"><b>0</b><i></i><span>' + p + '</span></div>'; }).join("") + '</div>');
    }
    if (D.att.length) add("att", 8, "yr-paper", '<h2 class="yr-up">운동하러 온 날</h2><div class="yr-num yr-up" style="--i:1">' + D.att.length + '<small>번</small></div><p class="yr-up yr-b" style="--i:2">' + (D.run > 1 ? '가장 길게는 ' + D.run + '번 연속으로 나왔어요' : '한 번 한 번이 다 기록됐어요') + '</p>' + yrCal(D) +
      (D.bg.length ? '<div class="yr-bg yr-up" style="--i:4"><b>배지도 ' + D.bg.length + '개 받았어요</b><div>' + D.bg.slice(-4).map(bgIcon).join("") + '</div></div>' : '') + (D.y === 2026 ? '<p class="yr-sm">출석 기록을 시작한 11월 4일부터 센 숫자예요.</p>' : ''));
    if (D.cmp) {
      var c0 = D.cmp.compare[0], a = yrFd(c0.date), b = yrFd(D.cmp.date), dd = Math.round((new Date(b[0], b[1] - 1, b[2]) - new Date(a[0], a[1] - 1, a[2])) / 864e5);
      add("cmp", 9, "yr-dark", '<h2 class="yr-up">' + esc(D.cmp.exercise) + ',<br>' + dd + '일 사이</h2><div class="yr-duo yr-up" style="--i:1"><figure>' + yrVid(c0.dir + (c0.file || "form") + ".mp4", c0.dir + "poster.jpg") + '<figcaption>' + a[1] + "/" + a[2] + '</figcaption></figure><figure>' + yrVid(D.cmp.dir + (c0.view || "form") + ".mp4", D.cmp.dir + "poster.jpg") + '<figcaption>' + b[1] + "/" + b[2] + '</figcaption></figure></div>' +
        '<p class="yr-up yr-b" style="--i:2">이날 쌤이 짚어 준 잘한 점</p><p class="yr-up" style="--i:3">' + (D.cmp.good_points || []).map(function (g) { return esc(g.title); }).join("<br>") + '</p>');
    }
    if (D.good.length >= 3) {
      var G = D.good, li = G.map(function (g, i) { var x = G.length % 37 ? G[i * 37 % G.length] : g; return '<span' + (x[1] === D.w ? ' class="k"' : '') + '>' + esc(x[0]) + '</span>'; }).join(""), cm = Math.max.apply(null, D.c) || 1;
      while (li.split("<span").length < 16) li += li;
      add("talk", 9, "yr-red", '<h2 class="yr-up">쌤이 남긴<br>잘한 점 ' + G.length + '개</h2>' + (G.length >= 15 ? '<p class="yr-up" style="--i:1">다른 회원님보다 유독 많이 들은 칭찬은<br><b>\'' + YR_T[D.w][1] + '\'</b>예요</p>' : '') + '<div class="yr-say"><div>' + li + li + '</div></div><div class="yr-bars">' + YR_T.map(function (t, i) { return [t[1], D.c[i], i]; }).filter(function (x) { return x[1]; }).sort(function (x, y) { return y[1] - x[1]; }).filter(function (x, i, A) { return i < 3 || x[2] === D.w || (i === 3 && A.slice(0, 4).some(function (z) { return z[2] === D.w; })); }).slice(0, 4).map(function (x) { return '<div><i style="--w:' + x[1] / cm * 100 + '%"></i><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join("") + '</div>');
    }
    if (D.kg >= 1500) {
      var cars = D.kg / 1500, car = '<svg viewBox="0 0 120 52" aria-hidden="true"><path d="M6 38V28q0-5 6-6l16-3L42 7q3-3 8-3h26q5 0 8 3l13 12 12 3q6 2 6 8v8q0 3-4 3H10q-4 0-4-3z" fill="var(--c)"/><path d="M36 19 46 10q2-2 5-2h9v11zM65 8h11q3 0 5 2l9 9H65z" fill="#F4F1EC"/><g fill="#141416"><circle cx="30" cy="41" r="9"/><circle cx="92" cy="41" r="9"/></g><g fill="#F4F1EC"><circle cx="30" cy="41" r="3.6"/><circle cx="92" cy="41" r="3.6"/></g></svg>', cs = "";
      for (var i = 0; i < Math.min(15, Math.round(cars)); i++) cs += car.replace("<svg", '<svg style="--n:' + i + '"');
      add("load", 8, "yr-paper", '<h2 class="yr-up">지금 루틴대로<br>' + (ROT ? '한 바퀴를 돌면' : '한 주를 채우면') + '</h2><div class="yr-num yr-w yr-up" style="--i:1"></div><p class="yr-up yr-b" style="--i:2">승용차 ' + cars.toFixed(1) + '대 무게를 드는 셈이에요</p><div class="yr-cars">' + cs + '</div><p class="yr-sm">루틴에 적힌 무게×횟수를 모두 더한 값이에요. 덤벨은 적힌 한 손 무게로만 셌어요. 승용차는 1대 1.5톤 기준.</p>');
    }
    var dl = [];
    if (N) dl.push(["배운 자세", N, "개"]); if (D.att.length) dl.push(["출석", D.att.length, "번"]);
    if (D.bg.length) dl.push(["받은 배지", D.bg.length, "개"]); else if (D.top.length === 1 || D.top.length === 2) dl.push(["많이 배운 곳", D.top.join("·"), ""]);
    var who = D.good.length >= 3 ? [yrName() + '은 올해', yrWho(D), YR_T[D.w][3]] : [yrName() + '의 ' + D.y, "시작한 해", "운동을 시작한 것만으로 큰일을 해냈어요"];
    add("end", 1e9, "yr-red", '<div class="yr-card yr-up"><div class="yr-ph">' + (ps ? '<img class="p" src="' + esc(ps) + '" alt="">' : '') + '<img class="l" src="' + BASE + 'logo-white.png" alt="JANG KAREDO"></div><div class="yr-ci"><p class="yr-b">' + who[0] + '</p><h2>' + who[1] + '</h2><p>' + who[2] + '</p><dl>' + dl.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '<small>' + x[2] + '</small></dd></div>'; }).join("") + '</dl></div></div>' +
      '<div class="yr-act"><button type="button" class="yr-save">이미지로 저장 · 공유</button><button type="button" class="yr-re">다시 보기</button></div>');

    var el = document.createElement("div"); el.className = "yr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", D.y + " 연말결산"); el.setAttribute("data-s", M.sex === "F" ? "F" : "M");
    el.innerHTML = '<div class="yr-box"><div class="yr-pg">' + S.map(function () { return '<i><b></b></i>'; }).join("") + '</div><img class="yr-logo" src="' + BASE + 'logo-white.png" alt=""><button type="button" class="yr-x" aria-label="닫기">×</button>' +
      '<button type="button" class="yr-nv p" aria-label="이전 장"></button><button type="button" class="yr-nv n" aria-label="다음 장"></button>' + S.map(function (s) { return '<section class="yr-s ' + s.c + ' yr-' + s.k + '">' + s.h + '</section>'; }).join("") + '</div>';
    document.body.appendChild(el); document.documentElement.classList.add("cmp-lock");
    var box = el.firstChild, secs = el.querySelectorAll(".yr-s"), bars = el.querySelectorAll(".yr-pg b"), logo = el.querySelector(".yr-logo"), cur = 0, el0 = 0, t0 = 0, hold = false, step = -1, down = 0;
    var still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), O = YR = { el: el, raf: 0 };
    O.fit = function () { box.style.setProperty("--u", box.clientWidth / 100 + "px"); }; O.fit(); window.addEventListener("resize", O.fit);
    yrFont();
    /* 근육 지도 — 복습지 자극 부위(주·보조)를 앞에서부터 쌓아 칠함 */
    var keys = D.F.map(function (f) {
      var o = {}; muSplit(f.secondary_muscles).forEach(function (n) { muFind(n).forEach(function (q) { q[1].split(" ").forEach(function (k) { o[k] = .4; }); }); });
      (f.primary_muscles || []).forEach(function (m) { muFind(m.name).forEach(function (q) { q[1].split(" ").forEach(function (k) { o[k] = 1; }); }); }); return o;
    }), RGB = M.sex === "F" ? [214, 32, 79] : [225, 20, 30], full = Math.max(1.6, Math.min(6, N / 5)), map = el.querySelector(".yr-map");
    if (map) {
      var sx = M.sex === "F" ? "F" : "M", put = function (t) { MU_SVG[sx] = t; map.innerHTML = t; if (cur >= 0 && S[cur].k === "mus") paint(Math.max(0, step)); };
      if (MU_SVG[sx]) put(MU_SVG[sx]); else fetch(BASE + "mumap/map-" + sx + ".svg").then(function (r) { return r.text(); }).then(put).catch(function () {});
    }
    function paint(n) {
      var s = {}, G0 = [54, 53, 58], Z = [255, 217, 214];
      keys.slice(0, n).forEach(function (o) { for (var k in o) s[k] = (s[k] || 0) + o[k]; });
      Array.prototype.forEach.call(map.querySelectorAll(".m"), function (e) {
        var x = Math.min(1, (s[e.getAttribute("data-k")] || 0) / full), t = Math.min(1, x / .75), h = x > .75 ? (x - .75) * 1.4 : 0;
        e.style.fill = x ? "rgb(" + G0.map(function (c, i) { return Math.round((c + (RGB[i] - c) * (.25 + .75 * t)) * (1 - h) + Z[i] * h); }).join(",") + ")" : "";
      });
      Array.prototype.forEach.call(el.querySelectorAll(".yr-rank div"), function (d) {
        var p = d.getAttribute("data-p"), c = D.F.slice(0, n).filter(function (f) { return String(f.part || "").indexOf(p) >= 0; }).length;
        d.querySelector("b").textContent = c; d.querySelector("i").style.height = c / D.max * 62 + "px";
      });
      var f = D.F[n - 1]; el.querySelector(".yr-now").innerHTML = f ? '<small>' + yrFd(f.date).slice(1).join("/") + '</small>' + esc(f.exercise) : "";
    }
    function kg(v) { el.querySelector(".yr-w").innerHTML = Math.round(v).toLocaleString() + "<small>kg</small>"; }
    function play(v) { if (v.dataset.src && !v.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function go(i) {
      cur = Math.max(0, Math.min(S.length - 1, i)); el0 = 0; step = -1;
      Array.prototype.forEach.call(secs, function (s, j) {
        s.classList.toggle("on", j === cur);
        Array.prototype.forEach.call(s.querySelectorAll("video"), function (v) { if (j === cur) { try { v.currentTime = 0; } catch (e) {} play(v); } else v.pause(); });
      });
      var lt = S[cur].c === "yr-paper"; box.classList.toggle("lt", lt); logo.src = BASE + (lt ? "logo.png" : "logo-white.png"); logo.style.visibility = S[cur].k === "end" ? "hidden" : "";
      if (S[cur].k === "mus") { step = still ? N : 0; paint(step); }
      if (S[cur].k === "load") kg(still ? D.kg : 0);
      if (S[cur].k === "end") useMark("연말결산 끝까지");
    }
    function tick(now) {
      if (YR !== O) return;
      var dt = Math.min(.1, (now - t0) / 1000 || 0); t0 = now;
      if (!hold && !document.hidden) {
        el0 += dt;
        if (!still && S[cur].k === "mus") { var n = Math.min(N, Math.max(0, Math.floor((el0 - .8) / .38))); if (n !== step) paint(step = n); }
        if (!still && S[cur].k === "load" && el0 < 2) kg(D.kg * (1 - Math.pow(1 - Math.min(1, el0 / 1.6), 4)));
        if (!still && el0 > S[cur].t) go(cur + 1);
      }
      Array.prototype.forEach.call(bars, function (b, i) { b.style.width = (i < cur || (i === cur && i === S.length - 1) ? 1 : i > cur ? 0 : Math.min(1, el0 / S[cur].t)) * 100 + "%"; });
      O.raf = requestAnimationFrame(tick);
    }
    function setHold(h) {
      hold = h; el.classList.toggle("hold", h);
      Array.prototype.forEach.call(secs[cur].querySelectorAll("video"), function (v) { if (h) v.pause(); else play(v); });
    }
    Array.prototype.forEach.call(el.querySelectorAll(".yr-nv"), function (b) {
      var d = b.classList.contains("p") ? -1 : 1, up = function () { if (hold) setHold(false); };
      b.addEventListener("pointerdown", function () { down = Date.now(); setHold(true); });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { b.addEventListener(n, up); });
      b.addEventListener("click", function (e) { if (!e.detail || Date.now() - down < 350) go(cur + d); });
      b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    });
    O.key = function (e) { if (e.key === "ArrowRight") go(cur + 1); else if (e.key === "ArrowLeft") go(cur - 1); else if (e.key === "Escape") location.hash = "home"; };
    document.addEventListener("keydown", O.key);
    el.querySelector(".yr-x").addEventListener("click", function () { location.hash = "home"; });
    el.querySelector(".yr-re").addEventListener("click", function () { go(0); });
    el.querySelector(".yr-save").addEventListener("click", function () { yrSave(this, D, ps, who, dl); });
    go(0); O.go = go; O.raf = requestAnimationFrame(function (t) { t0 = t; tick(t); });
  }
  function yrImg(u) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
  function yrSave(b, D, ps, who, dl) {   /* 마지막 카드를 1080×1920 그림으로 (html2canvas는 색 겹치기를 못 해서 직접 그림) */
    if (b.disabled) return; b.disabled = true;
    var C = M.sex === "F" ? "#D6204F" : "#E1141E", DP = M.sex === "F" ? "#8A0F30" : "#8E0810", name = D.y + "-연말결산.png";
    Promise.all([ps ? yrImg(ps) : null, yrImg(BASE + "logo-white.png"), yrFont()]).then(function (r) {
      var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920;
      var x = cv.getContext("2d"), im = r[0], lg = r[1], bf = 'JKBlack, "Apple SD Gothic Neo", sans-serif', tf = '"Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      x.fillStyle = C; x.fillRect(0, 0, 1080, 1920);
      if (im) {
        var s = Math.max(1080 / im.width, 1180 / im.height), w = im.width * s, h = im.height * s;
        x.save(); x.beginPath(); x.rect(0, 0, 1080, 1180); x.clip(); x.drawImage(im, (1080 - w) / 2, (1180 - h) * .3, w, h);
        x.globalCompositeOperation = "saturation"; x.fillStyle = "#808080"; x.fillRect(0, 0, 1080, 1180);
        x.globalCompositeOperation = "multiply"; x.fillStyle = C; x.fillRect(0, 0, 1080, 1180); x.restore();
        var g = x.createLinearGradient(0, 700, 0, 1180); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, C); x.fillStyle = g; x.fillRect(0, 700, 1080, 481);
      }
      if (lg) x.drawImage(lg, 72, 250, 330, 330 * lg.height / lg.width);
      function fit(t, px, max, f) { do { x.font = px + "px " + f; px -= 4; } while (x.measureText(t).width > max && px > 30); }
      var un = function (t) { var d = document.createElement("i"); d.innerHTML = t; return d.textContent; };
      x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
      fit(String(D.y), 330, 940, bf); x.fillText(String(D.y), 64, 1130);
      x.font = "700 48px " + tf; x.fillText(un(who[0]), 72, 1240);
      fit(who[1], 128, 936, bf); x.fillText(who[1], 70, 1375);
      x.font = "500 38px " + tf; x.fillText(who[2], 72, 1445);
      x.fillStyle = DP; x.fillRect(72, 1500, 936, 6);
      dl.forEach(function (d, i) {
        var X = 72 + i * 936 / dl.length; x.fillStyle = "#fff"; x.font = "500 34px " + tf; x.fillText(d[0], X, 1565);
        fit(d[1] + d[2], 84, 936 / dl.length - 24, bf); x.fillText(d[1] + d[2], X, 1655);
      });
      return new Promise(function (ok) { cv.toBlob(function (bl) { ok([bl, cv]); }, "image/png"); });
    }).then(function (r) {
      b.disabled = false; var file = null, url = r[1].toDataURL("image/png");
      try { file = new File([r[0]], name, { type: "image/png" }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== "AbortError") yrShot(url, name); });
      else yrShot(url, name);
    }).catch(function () { b.disabled = false; attToast("그림을 못 만들었어요. 인터넷 연결을 확인해 주세요"); });
  }
  function yrShot(url, name) { rpShow(url, name); var s = document.querySelector(".rp-shot:last-of-type") || document.querySelector(".rp-shot"); if (s) { s.style.zIndex = 10050; var i = s.querySelector("img"); if (i) i.alt = "연말결산 그림"; } }
