  /* ---- 첫날 vs 오늘 · 성장 기록 카드 (2026-11-12 장동욱 "재등록 아이디어 1번 — 회원이 얼마나 변했는지 숫자로")
     #growth. 처음 무게 = data.js start_weights + 창고 pub:m:<주소>:growth {w:{종목:kg}, note, at} (선생님 폰에서 넣음, 루틴 저장할 때 새 종목은 그때 무게로 자동 기록)
     지금 무게 = 지금 루틴(폰에서 고친 것 포함) 종목별 가장 무거운 세트. 인바디 = 첫 기록 vs 최근 기록. */
  var GR_LS = "ptnote:" + SLUG + ":growth", GR = null;
  try { GR = JSON.parse(localStorage.getItem(GR_LS) || "null"); } catch (e) {}
  /* ---- 운동 기록 (2026-11-14 장동욱 "운동 탭에서 한 종목 끝날 때마다 체크 → 기록 탭에 저장, 첫날 vs 오늘도 기록에 연동")
     창고 저장소 mw:<주소>:log = { d: {"YYYY-MM-DD": [[종목, 가장 무거운 kg, 세트 수], …]}, f: {종목: 처음 ✓한 kg}, at }
     회원 폰도 쓸 수 있는 칸(mw:)이라 창고 재배포 필요 없음. 4천 자 넘으면 오래된 날부터 지움. 무게는 루틴에 적힌 무게 그대로(고치기 X) */
  var LG_LS = "ptnote:" + SLUG + ":log", LG = null, LG_PEND = false, LG_T = 0;
  try { LG = JSON.parse(localStorage.getItem(LG_LS) || "null"); LG_PEND = !!(LG && LG.pend); } catch (e) {}
  function lgObj() { if (!LG || typeof LG !== "object") LG = { d: {}, f: {}, at: 0 }; LG.d = LG.d || {}; LG.f = LG.f || {}; return LG; }
  /* 체크 칸 날짜 (2026-11-14 "오늘 하는 날만 체크 칸, 선생님은 전날·오늘 상관없이"):
     회원 = 오늘 요일(순환은 오늘 차례 DAY, 로테이션 날은 고를 수 있는 요일)만 → 오늘 날짜 / 선생님 = 이번 주 그 요일 날짜(앞으로 올 요일은 X, 순환은 오늘 날짜)
     요일 카드의 ✓는 '이번 주 그 날짜' 기록이라 새 주(월요일)가 되면 저절로 비어 있음. 기록은 기록 탭에 그대로 남음 */
  function chkDate(sel) {
    if (DEMO) return null;
    var now = new Date(), today = ymd(now), tk = todayKey(), coach = COACH_MODE;
    if (ROT) return coach || sel === tk ? today : null;
    var td = dayByKey(tk);
    if (sel === tk || (td && td.pick && td.pick.indexOf(sel) >= 0)) return today;
    if (!coach) return null;
    var off = ((DAY_KEYS.indexOf(sel) + 6) % 7) - ((now.getDay() + 6) % 7);
    if (off > 0) return null;
    return ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + off));
  }
  function lgDone(name, k) { var t = LG && LG.d && LG.d[k || ymd(new Date())]; return !!t && t.some(function (x) { return x[0] === name; }); }
  function lgPush() {
    clearTimeout(LG_T);
    LG_T = setTimeout(function () {
      if (!ATT_API) return;
      var v = {}; for (var k in LG) if (k !== "pend") v[k] = LG[k];
      rtPost({ a: "kv_set", k: "mw:" + SLUG + ":log", v: v }).then(function (j) {
        if (j && j.ok) { LG_PEND = false; delete LG.pend; try { localStorage.setItem(LG_LS, JSON.stringify(LG)); } catch (e) {} }
      }).catch(function () {});
    }, 900);
  }
  function lgSave() {
    var o = lgObj(); o.at = Date.now(); o.pend = 1; LG_PEND = true;
    var ds = Object.keys(o.d).sort();
    while (ds.length > 1 && JSON.stringify({ d: o.d, f: o.f, at: o.at }).length > 3800) delete o.d[ds.shift()];
    try { localStorage.setItem(LG_LS, JSON.stringify(o)); } catch (e) {}
    lgPush();
  }
  function lgToggle(it, k) {
    k = k || ymd(new Date());
    var o = lgObj(), t = o.d[k] = o.d[k] || [];
    var i = -1; t.forEach(function (x, j) { if (x[0] === it.name) i = j; });
    var kg = 0; rxOf(it).forEach(function (s) { if (s[1] != null && +s[1] > kg) kg = +s[1]; });
    if (i >= 0) { t.splice(i, 1); if (!t.length) delete o.d[k]; }
    else { t.push([it.name, kg || null, rxOf(it).length]); if (kg > 0 && !(o.f[it.name] > 0)) o.f[it.name] = kg; }
    lgSave();
    if (i < 0 && k === ymd(new Date())) { pumpCheer("check"); try { petWorkout(); } catch (e) {} }
    return i < 0;
  }
  function lgServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":log"] || null;
    if (LG_PEND && LG && (!v || (LG.at || 0) >= (v.at || 0))) { lgPush(); return; }   /* 폰에서 체크한 게 아직 안 올라갔으면 다시 보냄 */
    if (!v || (LG && JSON.stringify(v) === JSON.stringify({ d: LG.d, f: LG.f, at: LG.at }))) return;
    if (LG && (LG.at || 0) > (v.at || 0)) { lgPush(); return; }
    LG = v; LG_PEND = false;
    try { localStorage.setItem(LG_LS, JSON.stringify(v)); } catch (e) {}
    if (/^#(log|routine|muscle)/.test(location.hash)) rerender();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".exchk[data-chk]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var d = dayByKey(view.getAttribute("data-day")), it = d && d.items && d.items[+b.getAttribute("data-chk")];
    if (!it) return;
    var dk = b.getAttribute("data-date") || ymd(new Date());
    var on = lgToggle(it, dk), card = b.closest(".ex");
    if (card) card.classList.toggle("done", on);
    b.setAttribute("aria-pressed", String(on));
    if (on) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); try { navigator.vibrate && navigator.vibrate(18); } catch (x) {} }
    var kg = 0; (it.sets || []).forEach(function (s) { if (s[1] != null && +s[1] > kg) kg = +s[1]; });
    var dl = dk === ymd(new Date()) ? "" : lgMd(dk) + " ", auto = on && attAuto(dk);
    attToast(on ? "✓ " + dl + it.name + (kg ? " " + kg + "kg" : "") + (auto ? " · 출석 도장도 같이 찍었어요" : " · 기록에 저장했어요") : dl + it.name + " 체크를 풀었어요");
  }, true);
  /* 종목 ✓하면 자동 출석 (2026-11-14 장동욱 "개인운동 나와도 출석을 안 하네") — 그날 출석이 없으면 같이 찍음. ✓를 풀어도 출석은 그대로 */
  function attAuto(dk) {
    if (DEMO) return false;
    var a = attLoad().slice(); if (attHas(a, dk)) return false;
    var now = new Date(), tm = dk === ymd(now) ? pad2(now.getHours()) + ":" + pad2(now.getMinutes()) : "운동기록";
    a.push(dk); attTimes[dk] = tm; attSave(a);
    if (dk === ymd(now)) pumpCheer("att");
    try { localStorage.setItem(ATT_KEY_T(), JSON.stringify(attTimes)); } catch (e) {}
    if (!ATT_API) return true;
    var go = function () { return attCall("&a=check&d=" + dk + "&t=" + encodeURIComponent(tm) + "&n=" + encodeURIComponent(M._real || M.name)); };
    go().catch(function () { return new Promise(function (ok) { setTimeout(ok, 2500); }).then(go); })
      .then(function () { attRefresh(); badgeCheck(); rkRefresh(); })
      .catch(function () { attToast("출석은 인터넷이 연결되면 다시 찍어 주세요"); });
    return true;
  }
  /* ---- 이번 달 출석 순위 (2026-11-14 "회원끼리 출석 순위") — 선생님 페이지가 열릴 때 창고 pub:all:rank = {ym, at, list:[{s:주소, n:가린 이름, c:횟수}]} 저장
     회원 노트는 그걸 받아서 내 횟수만 지금 폰 기록으로 바꿔 순위를 다시 셈. 이름은 가운데 글자 O */
  var RK_LS = "ptnote:rank", RK = null;
  try { RK = JSON.parse(localStorage.getItem(RK_LS) || "null"); } catch (e) {}
  /* 이달의 출석왕 (2026-11-19 "한 달 동안 1등인 사람이 받는 배지"): 선생님 페이지가 끝난 달마다 1등(동점이면 모두)을 pub:all:rankwin = {at, w:{"YYYY-MM":[주소]}} 로 올림 → 배지 king */
  var RKW_LS = "ptnote:rankwin", RKW = null;
  try { RKW = JSON.parse(localStorage.getItem(RKW_LS) || "null"); } catch (e) {}
  function rkWins() { var w = (RKW && RKW.w) || {}; return Object.keys(w).filter(function (m) { return Array.isArray(w[m]) && w[m].indexOf(SLUG) >= 0; }).sort(); }
  function rkServer(kv) {
    var wv = kv && kv["pub:all:rankwin"];
    if (wv && wv.w && typeof wv.w === "object") { RKW = wv; try { localStorage.setItem(RKW_LS, JSON.stringify(wv)); } catch (e) {} }
    var v = kv && kv["pub:all:rank"] || null;
    if (!v || JSON.stringify(v) === JSON.stringify(RK)) return;
    RK = v; try { localStorage.setItem(RK_LS, JSON.stringify(v)); } catch (e) {}
    rkRefresh();
  }
  function rkRefresh() { var hr = document.getElementById("rkHome"); if (hr) hr.outerHTML = rankHome(); var r = document.getElementById("rank"); if (r) { r.outerHTML = rankSection(r.getAttribute("data-num")); setupFold(view.getAttribute("data-tab") || "goal"); } }
  function rkMask(n) {
    return String(n || "").split("·").map(function (p) { p = p.trim(); return p.length <= 1 ? p : p.length === 2 ? p.charAt(0) + "O" : p.charAt(0) + new Array(p.length - 1).join("O") + p.charAt(p.length - 1); }).join(" · ");
  }
  function rkCalc() {   /* 이번 달 순위표 {L, my, mine} — 나 탭 순위 칸·홈 순위 칸이 같이 씀 */
    var ym = ymd(new Date()).slice(0, 7), mine = attLoad().filter(function (k) { return k.slice(0, 7) === ym; }).length;
    var L = (RK && RK.ym === ym && Array.isArray(RK.list) ? RK.list : []).filter(function (x) { return x.s !== SLUG; }).map(function (x) { return { n: x.n, c: +x.c || 0 }; });
    L.push({ n: rkMask(M._real || M.name), c: mine, me: 1 });
    L = L.filter(function (x) { return x.c > 0 || x.me; }).sort(function (a, b) { return b.c - a.c || (b.me ? 1 : 0) - (a.me ? 1 : 0); });
    var rank = 0, prev = -1, my = 0;
    L.forEach(function (x, i) { if (x.c !== prev) { rank = i + 1; prev = x.c; } x.r = rank; if (x.me) my = rank; });
    return { L: L, my: my, mine: mine };
  }
  function rankHome() {   /* 홈 출석 순위 칸 (2026-11-18 "홈에도 작게 사각으로, 선생님 공지 칸 크기에 맞게") → 나 탭 순위 칸으로 */
    var R = rkCalc(), now = new Date(), solo = R.L.length < 2;
    var cup = '<span class="hi-ic bellc" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/></svg></span>';
    /* 미니 가로 막대 (2026-11-18 "누군지 써줘야 라이벌 의식"): 위 3명 + 나, 가린 이름·막대·횟수, 내 줄만 색 */
    var L = R.L.filter(function (x, i) { return i < 3 || x.me; }).slice(0, 4), mx = Math.max(1, R.L[0].c);
    var bars = L.map(function (x) { return '<span class="' + (x.me ? 'me' : '') + '"><b>' + (x.me ? '나' : esc(String(x.n).split('·')[0].trim())) + '</b><i><u style="width:' + Math.max(6, Math.round(x.c / mx * 100)) + '%"></u></i><em>' + x.c + '</em></span>'; }).join("");
    var no = R.mine && !solo ? '<b class="rkh-no">' + R.my + '<i>등</i></b>' : '<i class="hi-go">›</i>';
    return '<a class="hw col hi rkh" id="rkHome" href="#goal-rank" aria-label="' + (now.getMonth() + 1) + '월 출석 순위' + (R.mine ? ' ' + R.my + '등, ' + R.mine + '회' : '') + '"><span class="hi-top">' + cup + no + '</span><small>' + (now.getMonth() + 1) + '월 출석 순위 · ' + R.mine + '회</small><span class="rkh-ch" aria-hidden="true">' + bars + '</span></a>';
  }
  var RK_VIEW = 0;   /* 0 밤하늘 · 1 순위표 (2026-12-07 개편 4단계 — 출석 순위 시안 B "밤하늘") */
  function rkSky(R, mon) {   /* 2026-12-11 "밤하늘 생동감": 별이 하나씩 떠오름 · 별자리 선 · 2·3등 은·동빛 반짝임 · 1등 빛살 회전 · 먼지 별 천천히 흐름 · 오로라 물결 · 별똥별 3개 · 내 별 떠오름+맴도는 작은 별 · 1등까지 점선 흐름 · 겨울(12~2월) 눈 */
    var L = R.L, mine = R.mine, my = R.my, max = Math.max(1, L[0].c), top = L[0], meTop = my === 1 && mine > 0, s = "", P = [];
    var TX = 220, TY = 66, MX = meTop ? 163 : 138, MY = meTop ? 80 : 98, n = 0;
    function f(v) { return (+v).toFixed(1).replace(/\.0$/, ""); }
    function glint(x, y, r, col, cls, dl) { return '<path class="' + cls + '" style="animation-delay:-' + dl + 's" d="M' + f(x) + ' ' + f(y - r) + 'l' + f(r * .16) + ' ' + f(r * .84) + ' ' + f(r * .84) + ' ' + f(r * .16) + '-' + f(r * .84) + ' ' + f(r * .16) + '-' + f(r * .16) + ' ' + f(r * .84) + '-' + f(r * .16) + '-' + f(r * .84) + '-' + f(r * .84) + '-' + f(r * .16) + ' ' + f(r * .84) + '-' + f(r * .16) + 'z" fill="' + col + '"/>'; }
    L.forEach(function (x, i) {
      if (x.me || (!meTop && i === 0)) return;
      var x0 = 14 + ((n * .618034 + .11) % 1) * 298, y0 = 18 + ((n * .754877 + .37) % 1) * 132, q = x.c / max; n++;
      [[TX, TY], [MX, MY], [300, 24]].forEach(function (c) { if (Math.abs(x0 - c[0]) < 46 && Math.abs(y0 - c[1]) < 34) y0 = c[1] + (y0 < c[1] ? -38 : 40); });
      y0 = Math.max(10, Math.min(160, y0));
      var r0 = 2.5 + 4 * q, col = x.c && x.r === 2 ? "#E6EEFF" : x.c && x.r === 3 ? "#FFD2A8" : ["#fff", "#FFF1DC", "#E4ECFF"][n % 3];
      P.push([x0, y0]);
      s += '<g class="sk-in" style="animation-delay:' + (.15 + n * .07).toFixed(2) + 's">' +
        '<circle cx="' + f(x0) + '" cy="' + f(y0) + '" r="' + f(r0 * 3) + '" fill="url(#skGw)" opacity="' + (.35 + .4 * q).toFixed(2) + '"/>' +
        '<circle class="sk-s" style="animation-duration:' + (3 + (n * .37 % 1) * 3).toFixed(1) + 's;animation-delay:-' + (n * .7 % 4).toFixed(1) + 's" cx="' + f(x0) + '" cy="' + f(y0) + '" r="' + f(r0) + '" fill="' + col + '" opacity="' + (.6 + .35 * q).toFixed(2) + '"/>' +
        (q >= .6 && x.c ? glint(x0, y0, r0 * 2.6, col, "sk-gl", (n * 1.3 % 6).toFixed(1)) : "") + '</g>';
    });
    /* 별자리 선: 회원 별마다 가장 가까운 별과 잇기(같은 선 두 번 X, 너무 먼 건 X) */
    var cn = "", seen = {};
    P.forEach(function (p, i) {
      var bj = -1, bd = 1e9; P.forEach(function (o, j) { if (i === j) return; var d = (p[0] - o[0]) * (p[0] - o[0]) + (p[1] - o[1]) * (p[1] - o[1]); if (d < bd) { bd = d; bj = j; } });
      var k = Math.min(i, bj) + "-" + Math.max(i, bj); if (bj < 0 || seen[k] || bd > 95 * 95) return; seen[k] = 1;
      cn += '<path class="sk-cn" d="M' + f(p[0]) + ' ' + f(p[1]) + ' ' + f(P[bj][0]) + ' ' + f(P[bj][1]) + '"/>';
    });
    var ray = "";
    if (!meTop && top && !top.me && top.c) {
      for (var k = 0; k < 8; k++) { var an = k * Math.PI / 4, r1 = 11, r2 = k % 2 ? 19 : 25; ray += '<path d="M' + f(TX + Math.cos(an) * r1) + ' ' + f(TY + Math.sin(an) * r1) + 'L' + f(TX + Math.cos(an) * r2) + ' ' + f(TY + Math.sin(an) * r2) + '"/>'; }
      s += (mine ? '<path d="M' + MX + ' ' + MY + ' ' + TX + ' ' + TY + '" class="sk-ln sk-fl" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>' : '') +
        '<g class="sk-in" style="animation-delay:.05s"><circle class="sk-tg" cx="' + TX + '" cy="' + TY + '" r="26" fill="url(#skGd)"/><g class="sk-ray" stroke="#FFE9A6" stroke-width="1.2" stroke-linecap="round" opacity=".55">' + ray + '</g><path class="sk-top" d="M' + TX + ' ' + (TY - 17) + 'l3 14 14 3-14 3-3 14-3-14-14-3 14-3z" fill="#FFE9A6" opacity=".9"/><circle cx="' + TX + '" cy="' + TY + '" r="7" fill="#FFF6D6"/></g><text x="' + TX + '" y="' + (TY - 22) + '" text-anchor="middle" font-size="11" fill="#FFF3C4">1등 · ' + top.c + '회</text>';
    }
    var bg = '<defs><radialGradient id="skGw"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="skGd"><stop offset="0" stop-color="#FFD76A" stop-opacity=".5"/><stop offset="1" stop-color="#FFD76A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="skMw"><stop offset="0" stop-color="#C9B8FF" stop-opacity=".2"/><stop offset=".6" stop-color="#8FA8FF" stop-opacity=".07"/><stop offset="1" stop-color="#8FA8FF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="skMn"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".35"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="skAu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sk-au0"/><stop offset=".6" class="sk-au1"/><stop offset="1" class="sk-au2"/></linearGradient><linearGradient id="skFx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".18" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="skFd"><rect width="326" height="170" fill="url(#skFx)"/></mask>' +
      '<linearGradient id="skSh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>' +
      '<ellipse class="sk-mw" cx="163" cy="85" rx="200" ry="44" fill="url(#skMw)" transform="rotate(-18 163 85)"/>' +
      '<g mask="url(#skFd)"><g class="sk-aur"><path fill="url(#skAu)" d="M0 148q40.75-12 81.5 0t81.5 0 81.5 0 81.5 0 81.5 0 81.5 0 81.5 0 81.5 0V170H0z"/></g></g>';
    var dust = "";
    for (var d = 0; d < 46; d++) { var dx = ((d * .381966 + .23) % 1) * 326, dy = ((d * .569840 + .41) % 1) * 170, dr = .45 + ((d * .7548) % 1) * .75;
      dust += '<circle' + (d % 3 === 0 ? ' class="sk-d" style="animation-delay:-' + (d * .37 % 5).toFixed(1) + 's"' : '') + ' cx="' + dx.toFixed(0) + '" cy="' + dy.toFixed(0) + '" r="' + dr.toFixed(2) + '" fill="#fff" opacity="' + (.25 + ((d * .618) % 1) * .4).toFixed(2) + '"/>'; }
    bg += '<g class="sk-far">' + dust + '<g transform="translate(326 0)">' + dust + '</g></g>';
    bg += '<circle class="sk-mg" cx="302" cy="24" r="22" fill="url(#skMn)"/><path d="M306 16a10 10 0 1 0 4 15 8 8 0 0 1-4-15z" fill="#FFF3C4" opacity=".85"/>' +
      '<g class="sk-shoot s1"><path d="M0 0h46" stroke="url(#skSh)" stroke-width="1.6" stroke-linecap="round" transform="rotate(158)"/></g>' +
      '<g class="sk-shoot s2"><path d="M0 0h34" stroke="url(#skSh)" stroke-width="1.2" stroke-linecap="round" transform="rotate(150)"/></g>' +
      '<g class="sk-shoot s3"><path d="M0 0h28" stroke="url(#skSh)" stroke-width="1" stroke-linecap="round" transform="rotate(166)"/></g>';
    s = bg + cn + s;
    var mr = mine ? (5 + 3 * mine / max) : 4;
    s += '<g class="sk-rise"><circle class="sk-halo" cx="' + MX + '" cy="' + MY + '" r="' + (mr + 10).toFixed(1) + '"/>' +
      (mine ? '<circle class="sk-me" cx="' + MX + '" cy="' + MY + '" r="' + mr.toFixed(1) + '"/>' + glint(MX, MY, mr * 2.2, "#fff", "sk-gl sk-mgl", "0") +
        '<g class="sk-orb" style="transform-origin:' + MX + 'px ' + MY + 'px"><circle cx="' + MX + '" cy="' + f(MY - mr - 9) + '" r="1.6" fill="#fff"/></g>' : '<circle class="sk-me0" cx="' + MX + '" cy="' + MY + '" r="4" fill="none" stroke-width="1.5" stroke-dasharray="2 3"/>') +
      '<text x="' + MX + '" y="' + (MY + mr + 24).toFixed(0) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">' + (meTop ? '나 · 1등 · ' + mine + '회' : mine ? '나 · ' + mine + '회' : '나 · 아직 0회') + '</text></g>';
    if (mon === 12 || mon === 1 || mon === 2) { for (var w = 0; w < 14; w++) s += '<circle class="sk-sn" style="animation-duration:' + (9 + (w * .53 % 1) * 7).toFixed(1) + 's;animation-delay:-' + (w * 1.37 % 14).toFixed(1) + 's" cx="' + (8 + ((w * .618034 + .05) % 1) * 310).toFixed(0) + '" cy="-4" r="' + (.8 + (w * .41 % 1) * 1.1).toFixed(1) + '" fill="#fff"/>'; }
    var big = !mine ? "도장을 찍으면 내 별이 떠요" : meTop ? "지금 내가 1등 별이에요" : "1등 별까지 " + (top.c - mine) + "회";
    return '<div class="sky sky2"><p class="sky-t">' + (L.length > 1 ? '이번 달 ' + L.length + '명이 같이 운동하고 있어요' : '다른 회원님 별은 곧 보여요') + '</p>' +
      '<svg role="img" aria-label="회원 한 명이 별 하나, 출석이 많을수록 큰 별. 내 별은 빨갛게 빛나요" viewBox="0 0 326 170">' + s + '</svg>' +
      '<div class="sky-b"><b>' + big + '</b>' + (mine && L.length > 1 ? '<span>지금 ' + my + '등</span>' : '') + '</div>' +
      '<p class="sky-s">출석 도장을 찍을 때마다 내 별이 조금씩 커져요</p></div>';
  }
  function rankSection(num) {
    var now = new Date(), R = rkCalc(), L = R.L, max = Math.max(1, L[0].c);
    var show = L.filter(function (x, i) { return i < 5 || x.me; });
    var h = '<section id="rank" class="g4" data-num="' + num + '">' + head("", (now.getMonth() + 1) + "월의 밤하늘", "출석 순위", '<button type="button" class="more rkv-b" data-rkv>' + (RK_VIEW ? '밤하늘로 보기' : '순위표로 보기') + '</button>') +
      '<div data-rkp="0"' + (RK_VIEW ? ' hidden' : '') + '>' + rkSky(R, now.getMonth() + 1) + '</div><div class="panel rklist" data-rkp="1"' + (RK_VIEW ? '' : ' hidden') + '>';
    h += show.map(function (x) {
      return '<div class="rk' + (x.me ? ' me' : '') + (x.r <= 3 && x.c ? ' r' + x.r : '') + '"><span class="no">' + (x.r <= 3 && x.c ? ["", "🥇", "🥈", "🥉"][x.r] : x.r) + '</span>' +
        '<span class="nm"><b>' + esc(x.n) + (x.me ? ' <i>나</i>' : '') + '</b><span class="rk-bar"><i style="width:' + Math.round(x.c / max * 100) + '%"></i></span></span><span class="cnt">' + x.c + '회</span></div>';
    }).join("");
    if (L.length < 2) h += '<p class="rk-note">다른 회원님 순위는 곧 보여요</p>';
    else h += '<p class="rk-note">PT 노트 출석 도장 · 운동 ✓ 기준 · 이름은 가려서 보여요</p>';
    return h + '</div></section>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-rkv]"); if (!b) return;
    RK_VIEW = RK_VIEW ? 0 : 1; b.textContent = RK_VIEW ? "밤하늘로 보기" : "순위표로 보기";
    var sec = b.closest("#rank"); if (!sec) return;
    Array.prototype.forEach.call(sec.querySelectorAll("[data-rkp]"), function (x) { x.hidden = String(RK_VIEW) !== x.getAttribute("data-rkp"); });
  });
  function lgMd(k) { var p = k.split("-"), dt = new Date(+p[0], +p[1] - 1, +p[2]); return (+p[1]) + ". " + (+p[2]) + " (" + "일월화수목금토"[dt.getDay()] + ")"; }
  function renderLog() {
    var L = (LG && LG.d) || {}, now = new Date(), today = ymd(now), T = L[today] || [], att = attLoad();
    var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7), wn = 0, wk = "";
    for (var i = 0; i < 7; i++) {
      var dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i), k = ymd(dt), on = !!(L[k] && L[k].length) || att.indexOf(k) >= 0;
      if (on) wn++;
      wk += '<span class="' + (on ? 'on' : '') + (k === today ? ' now' : '') + '"><i>' + (on ? '✓' : '') + '</i><small>' + "월화수목금토일"[i] + '</small></span>';
    }
    var ym = today.slice(0, 7), mo = 0; Object.keys(L).forEach(function (k) { if (k.slice(0, 7) === ym) mo += L[k].length; });
    /* 2026-12-07 기록 탭 리메이크("너무 난잡해 보이고 복잡해서 안 볼 듯"): 어두운 히어로·KEY POINT·번호 제목·세 칸 전환(.lg-seg)·인바디 표·눈바디 줄을 한 화면에 쌓던 것을
       큰 제목 → 이번 주 한 칸 → 오늘 운동(지난 기록은 접어 둠) → 내 변화 보기(줄 메뉴)로. 근육 지도·눈바디는 한 장씩(#muscle·#eyebody = renderLogSub), 무게 변화 #growth · 인바디 #body · 리포트 #report */
    var G = grData(), L0 = G.lifts[0], mm = now.getMonth() + 1;
    var h = '<div class="w2-top"><h1>기록</h1><span>' + esc(M.name) + ' 회원님 · 운동 탭에서 ✓하면 여기 쌓여요</span></div>' +
      '<div class="panel l5-wk"><div class="a3-row"><div><b>' + wn + '<i>일</i></b><small>이번 주 운동</small></div><div><b>' + mo + '<i>종목</i></b><small>이번 달 완료</small></div><div><b>' + G.att + '<i>회</i></b><small>누적 출석</small></div></div>' +
      '<div class="lgweek l5">' + wk + '</div></div>';
    var rows = T.map(function (x) {
      return '<li><span class="lg-ck" aria-hidden="true">✓</span><b>' + esc(x[0]) + '</b><small>' + (x[2] || "") + '세트</small><em>' + (x[1] ? x[1] + 'kg' : '맨몸') + '</em></li>';
    }).join("");
    var past = Object.keys(L).filter(function (k) { return k < today && L[k].length; }).sort().reverse().slice(0, 5).map(function (k) {
      var a = L[k], top = a.slice().sort(function (x, y) { return (y[1] || 0) - (x[1] || 0); })[0];
      return '<li><span>' + lgMd(k) + '</span><b>' + a.length + '종목</b><em>' + esc(top[0]) + (top[1] ? ' ' + top[1] + 'kg' : '') + '</em></li>';
    }).join("");
    h += '<section class="g4 l5-td">' + head("", "오늘 운동", T.length ? T.length + "종목 완료" : "") + '<div class="panel">' +
      (T.length ? '<ul class="lg-today">' + rows + '</ul>' : '<div class="lg-empty"><p>아직 오늘 ✓한 종목이 없어요</p><a class="btn fill" href="#routine-' + todayKey() + '">오늘 운동하러 가기 →</a></div>') +
      (past ? '<details class="l5-past"><summary>지난 기록 보기</summary><div class="lg-past"><ul>' + past + '</ul></div></details>' : '') + '</div></section>';
    var mrow = function (href, ic, t, d) {
      return '<a href="' + href + '"><span class="l5-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ic + '</svg></span>' +
        '<span class="l5-t"><b>' + t + '</b><small>' + d + '</small></span><i aria-hidden="true">›</i></a>';
    };
    h += '<section class="g4">' + head("", "내 변화 보기", "") + '<div class="panel l5-m">' +
      mrow("#growth", '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>', "무게 변화", L0 ? esc(L0.name) + " +" + grKg(L0.up) + "kg 늘었어요" : "처음 무게와 지금 무게를 비교해요") +
      mrow("#muscle", '<circle cx="12" cy="5" r="2.5"/><path d="M6 10h12M12 10v6M9 21l3-5 3 5"/>', "근육 지도", mm + "월에 운동한 부위가 칠해져요") +
      (IB_ON ? mrow("#body", '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9a4 4 0 0 1 6 0l-2 2.5"/>', "인바디", "지난달과 이번 달을 비교해요") : '') +
      (EB_OK && EB_ON ? mrow("#eyebody", '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>', "눈바디", "달마다 같은 자세로 한 장") : '') +
      mrow("#report", '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', mm + "월 리포트", "한 달 운동을 한 장으로 정리해요") + '</div></section>';
    return h + remember();
  }
  function renderLogSub(k) {   /* 기록 탭에서 한 장씩 여는 화면: 근육 지도(#muscle) · 눈바디(#eyebody) */
    var eye = k === "eye";
    return '<a class="back" href="#log">← 기록</a><div class="w2-top"><h1>' + (eye ? '눈바디' : '근육 지도') + '</h1><span>' + (eye ? '달마다 같은 자세로 한 장' : '✓한 종목 · 출석한 날 부위가 칠해져요') + '</span></div>' +
      (eye ? '<section id="eyebody">' + ebPanel() + '</section>' : '<section id="muscle"><div class="panel mmap">' + muscleInner() + '</div></section>');
  }
  function grServer(kv) {
    var v = kv && kv["pub:m:" + SLUG + ":growth"] || null;
    if (JSON.stringify(v) === JSON.stringify(GR)) return;
    GR = v;
    try { if (v) localStorage.setItem(GR_LS, JSON.stringify(v)); else localStorage.removeItem(GR_LS); } catch (e) {}
    if (/^#growth/.test(location.hash)) rerender();
  }
  function grNowW() {   /* 지금 루틴: 종목 → 가장 무거운 kg */
    var o = {};
    ((M.routine && M.routine.days) || []).forEach(function (d) {
      (d.items || []).forEach(function (it) {
        (it.sets || []).forEach(function (st) { var kg = +st[1]; if (st[1] != null && kg > 0 && (!o[it.name] || kg > o[it.name])) o[it.name] = kg; });
      });
    });
    return o;
  }
  function grBase() { var o = {}, k, a = M.start_weights || {}, b = (GR && GR.w) || {}, f = (LG && LG.f) || {}; for (k in f) if (+f[k] > 0) o[k] = +f[k]; for (k in a) o[k] = +a[k]; for (k in b) if (b[k] != null && b[k] !== "") o[k] = +b[k]; return o; }
  function grData() {
    var now = new Date(), st = M.journey && M.journey.start ? jDate(M.journey.start) : null, a = attLoad().slice().sort();
    if (!st && a.length) { var p = a[0].split("-"); st = new Date(+p[0], +p[1] - 1, +p[2]); }
    var days = st ? Math.max(1, Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - st) / 86400000) + 1) : 0;
    var nw = grNowW(), bw = grBase(), lifts = [], top = [];
    Object.keys(nw).forEach(function (k) {
      if (bw[k] > 0 && nw[k] > bw[k]) lifts.push({ name: k, a: bw[k], b: nw[k], up: nw[k] - bw[k], pct: (nw[k] - bw[k]) / bw[k] });
      top.push({ name: k, b: nw[k] });
    });
    lifts.sort(function (x, y) { return y.pct - x.pct || y.up - x.up; });
    top.sort(function (x, y) { return y.b - x.b; });
    var ib = null;
    if (IB_ON && ibData && ibData.length > 1) { var r = ibData.slice().sort(function (x, y) { return x.d < y.d ? -1 : 1; }); ib = { a: r[0], b: r[r.length - 1] }; }
    return { st: st, days: days, att: a.length, forms: (M.forms || []).length, badges: badgeList().filter(function (b) { return b.on; }).length,
      lifts: lifts.slice(0, 4), top: top.slice(0, 4), ib: ib, ver: M.routine && M.routine.version, now: journeyNow() };
  }
  function grKg(n) { return (Math.round(n * 10) / 10) + ""; }
  /* 2026-12-13 개편 시안 적용 9단계 — 성장 기록 · 월간 리포트 공유 카드(시안 캔버스 Growth·Report, "시안대로 적용")
     검은 카드·영문 라벨(MY GROWTH) → 흰 카드 + 빨강 윗줄, 한글 제목, 회색 숫자 칸. 1080×1350 그림 크기는 그대로(인스타 4:5) */
  function r9Tile(lab, v, unit, key) { return '<div class="r9-tile' + (key ? ' key' : '') + '"><span>' + lab + '</span><p><b>' + v + '</b><small>' + unit + '</small></p></div>'; }
  function r9Head(right) { return '<div class="r9-top"><img src="' + BASE + 'logo-black.png" alt="' + esc(BRAND) + '"><span>' + right + '</span></div>'; }
  function r9Quote(lab, txt) { return '<div class="r9-quote"><small>' + lab + '</small><p>' + txt + '</p></div>'; }
  function r9Foot() { return '<div class="r9-foot">' + esc(BRN) + ' · 담당 ' + esc(TRN) + ' 트레이너</div>'; }
  function grCard(G) {
    var lifts;
    if (G.lifts.length) {
      lifts = '<div class="r9-sec"><h4>처음 무게에서 지금 무게로</h4>' + G.lifts.slice(0, 3).map(function (l) {
        return '<div class="r9-lift"><span>' + esc(l.name) + '</span><i>' + grKg(l.a) + ' →</i><b>' + grKg(l.b) + 'kg</b><u>+' + grKg(l.up) + '</u></div>';
      }).join("") + '</div>';
    } else {
      lifts = '<div class="r9-sec"><h4>지금 나의 무게</h4>' + (G.top.length ? G.top.slice(0, 3).map(function (l) {
        return '<div class="r9-lift"><span>' + esc(l.name) + '</span><b>' + grKg(l.b) + 'kg</b></div>';
      }).join("") : '<p class="r9-empty">루틴이 올라오면 여기에 무게가 쌓여요</p>') + '</div>';
    }
    var right = '<div class="r9-sec"><div class="r9-h"><h4>지금 나의 자리</h4><span>' +
      [G.now ? (G.now.month ? G.now.month + '개월차' : '시작') : '', G.now ? G.now.stage.no + '단계' : '', G.ver ? '루틴 ' + esc(G.ver) : ''].filter(Boolean).join(' · ') + '</span></div>';
    if (G.now) {
      right += '<div class="r9-stage">' + JST.map(function (s) { return '<i' + (s.no <= G.now.stage.no ? ' class="on"' : '') + '></i>'; }).join("") + '</div>' +
        '<div class="r9-stagel">' + JST.map(function (s) { return s.no === G.now.stage.no ? '<b>' + esc(s.short) + '</b>' : '<span>' + esc(s.short) + '</span>'; }).join("") + '</div>';
    }
    right += '</div>';
    if (G.ib) {
      right += '<div class="r9-sec"><div class="r9-h"><h4>인바디</h4><span>첫 기록과 비교</span></div><div class="r9-ibs">' + [["골격근량", "smm", 1], ["체지방량", "bfm", -1], ["체중", "w", 0]].map(function (r) {
        var dl = Math.round((G.ib.b[r[1]] - G.ib.a[r[1]]) * 10) / 10, cls = !r[2] || !dl ? "" : (dl > 0) === (r[2] > 0) ? " up" : " down";
        return '<div class="r9-ib"><span>' + r[0] + '</span><b>' + ibFmt(G.ib.b[r[1]]) + 'kg</b><em class="' + cls + '">' + (dl > 0 ? "▲ " : dl < 0 ? "▼ " : "") + ibFmt(Math.abs(dl)) + '</em></div>';
      }).join("") + '</div></div>';
    }
    var quote, qwho;
    if (GR && GR.note) { quote = esc(GR.note).replace(/\n/g, "<br>"); qwho = TRN + " 트레이너의 한마디"; }
    else {
      qwho = "지금까지 한 줄";
      quote = G.lifts.length ? esc(G.lifts[0].name) + " " + grKg(G.lifts[0].a) + "kg에서 " + grKg(G.lifts[0].b) + "kg까지 왔어요. 다음 목표도 같이 만들어 가요!" :
        G.days > 1 ? G.days + "일 동안 함께 걸어왔어요. 이 꾸준함이 몸을 바꿔요!" : "오늘이 첫날이에요. 여기서부터 같이 쌓아 가요!";
    }
    var d = new Date();
    return '<div class="rp r9 gr" id="rp">' + r9Head(d.getFullYear() + '. ' + pad2(d.getMonth() + 1) + '. ' + pad2(d.getDate())) +
      '<div class="r9-title"><span>' + esc(M.name) + ' 회원님의</span><h2>첫날과 오늘</h2>' +
      (G.st ? '<em>' + (G.st.getMonth() + 1) + '월 ' + G.st.getDate() + '일 시작 · 함께한 지 ' + G.days + '일</em>' : '') + '</div>' +
      '<div class="r9-tiles">' + r9Tile("함께한 날", G.days, "일", 1) + r9Tile("출석 도장", G.att, "회") + r9Tile("배운 자세", G.forms, "개") + r9Tile("받은 배지", G.badges, "개") + '</div>' +
      '<div class="r9-mid"><div class="r9-col">' + lifts + '</div><div class="r9-col">' + right + '</div></div>' +
      r9Quote(qwho, quote) + r9Foot() + '</div>';
  }
  function renderGrowth() {
    var G = grData(), coach = COACH_MODE && !DEMO;
    return '<div class="g5 r9p"><a class="back" href="#log">← 기록</a>' + g5Top("성장 기록", "처음 왔던 날과 비교해요 · 숫자는 자동으로 바뀌어요") +
      '<div class="rp-frame r9f" id="rpFrame">' + grCard(G) + '</div>' +
      '<div class="r9p-act"><button type="button" class="btn fill rp-save" id="rpSave"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>이미지로 저장 · 공유</button>' +
      (coach ? '<button type="button" class="btn gr-edit" id="grEdit">✎ 처음 무게 · 선생님 한마디 넣기</button>' +
        '<p class="rp-hint">선생님 보기에만 보여요. 첫날 무게를 넣으면 "처음 → 지금"으로 비교돼요.' + (G.lifts.length ? '' : ' 지금은 처음 무게가 없어서 "지금 나의 무게"로 나와요.') + '</p>' :
        '<p class="rp-hint">숫자는 출석 · 루틴 · 인바디로 자동으로 바뀌어요</p>') + '</div>' + remember() + '</div>';
  }
  function grSheet() {
    var nw = grNowW(), bw = grBase(), names = Object.keys(nw);
    var rows = names.length ? names.map(function (k, i) {
      return '<div class="gr-row"><span>' + esc(k) + '<small>지금 ' + grKg(nw[k]) + 'kg</small></span><input id="gw' + i + '" data-n="' + esc(k) + '" type="number" inputmode="decimal" step="0.5" min="0" placeholder="처음 kg" value="' + (bw[k] > 0 ? grKg(bw[k]) : '') + '"></div>';
    }).join("") : '<p class="rts-note">루틴에 무게가 있는 종목이 없어요.</p>';
    var body = '<p class="rts-note">회원님이 처음 왔을 때 무게(kg)를 넣어 주세요. 비운 종목은 비교에서 빠져요.</p>' +
      (names.length ? '<button type="button" class="rtb gr-fill" id="grFill">빈 칸은 지금 무게로 채우기</button>' : '') +
      '<div class="gr-rows">' + rows + '</div>' +
      '<label>선생님 한마디 <small>(비우면 자동 요약)</small><textarea id="grNote" rows="3" placeholder="처음엔 랫풀다운 20kg도 버거웠는데…">' + esc(GR && GR.note || "") + '</textarea></label>' +
      '<label id="grKeyWrap"' + (rtKey() ? ' hidden' : '') + '>선생님 열쇠 <small>처음 한 번만</small><input id="grKey" type="password" autocomplete="off"></label>';
    var sh = rtSheet("첫날 vs 오늘 · 처음 기록", body, function (sh) {
      var key = fv(sh, "grKey") || rtKey();
      if (!key) { sh.querySelector("#grKeyWrap").hidden = false; return "선생님 열쇠를 넣어 주세요"; }
      var w = {};
      Array.prototype.forEach.call(sh.querySelectorAll(".gr-rows input"), function (x) { var v = parseFloat(x.value); if (v > 0) w[x.getAttribute("data-n")] = v; });
      var old = (GR && GR.w) || {}, k;
      for (k in old) if (!(k in nw) && !(k in w)) w[k] = old[k];   /* 지금 루틴에 없는 옛 종목 기록은 그대로 둠 */
      var v = { w: w, note: fv(sh, "grNote"), at: ymd(new Date()) };
      var ok = sh.querySelector("[data-ok]"); ok.disabled = true; ok.textContent = "저장 중…"; sh.msg("");
      rtPost({ a: "kv_set", key: key, k: "pub:m:" + SLUG + ":growth", v: v }).then(function (j) {
        if (!j || !j.ok) { ok.disabled = false; ok.textContent = "저장"; sh.msg(j && j.error === "key" ? "선생님 열쇠가 맞지 않아요" : rtNetMsg()); if (j && j.error === "key") sh.querySelector("#grKeyWrap").hidden = false; return; }
        try { localStorage.setItem("ptkey", key); localStorage.setItem(GR_LS, JSON.stringify(v)); } catch (x) {}
        GR = v; sh.close(); rerender(); attToast("성장 기록에 바로 반영됐어요");
      }).catch(function () { ok.disabled = false; ok.textContent = "저장"; sh.msg(rtNetMsg()); });
      return true;
    }, "저장");
    var fb = sh.querySelector("#grFill");
    if (fb) fb.addEventListener("click", function () {
      Array.prototype.forEach.call(sh.querySelectorAll(".gr-rows input"), function (x) { if (!x.value) x.value = grKg(nw[x.getAttribute("data-n")]); });
    });
  }
  function grSeed(key) {   /* 선생님이 루틴을 저장할 때: 처음 기록이 없는 종목은 그때 무게를 처음 무게로 */
    var nw = grNowW(), bw = grBase(), w = {}, add = 0, k;
    for (k in (GR && GR.w) || {}) w[k] = GR.w[k];
    for (k in nw) if (!(bw[k] > 0)) { w[k] = nw[k]; add++; }
    if (!add) return;
    var v = { w: w, note: GR && GR.note || "", at: GR && GR.at || ymd(new Date()) };
    rtPost({ a: "kv_set", key: key, k: "pub:m:" + SLUG + ":growth", v: v }).then(function (j) {
      if (j && j.ok) { GR = v; try { localStorage.setItem(GR_LS, JSON.stringify(v)); } catch (x) {} }
    }).catch(function () {});
  }
  function setupGrowth() {
    setupReport();
    var e = document.getElementById("grEdit"); if (e) e.addEventListener("click", grSheet);
  }
  function grLink() {
    return '<a class="rp-home gr-link" href="#growth"><span class="rh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg></span>' +
      '<span class="rh-t"><small>MY GROWTH</small><b>첫날 vs 오늘 · 나의 성장 기록</b><em>처음 왔던 날과 지금을 숫자로 비교해요</em></span><span class="rh-go" aria-hidden="true">›</span></a>';
  }
  function reportHomeCard() {   /* 매달 1~7일: 지난달 리포트 도착 */
    var now = new Date();
    if (now.getDate() > 7) return "";
    var ym = ymAdd(ymOf(now), -1), st = startDate();
    if (!st || ymOf(st) > ym) return "";
    var R = reportData(ym);
    if (!R.done) return "";
    return '<a class="rp-home" href="#report-' + ym + '"><span class="rh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/></svg></span>' +
      '<span class="rh-t"><small>MONTHLY REPORT</small><b>' + R.mo + '월 리포트가 도착했어요</b><em>출석 ' + R.done + '회 · 출석률 ' + R.rate + '%' + (R.badges.length ? ' · 새 배지 ' + R.badges.length + '개' : '') + '</em></span>' +
      '<span class="rh-go" aria-hidden="true">›</span></a>';
  }

