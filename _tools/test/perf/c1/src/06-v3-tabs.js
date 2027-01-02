  /* ================= 새 디자인 v3 2단계 (2026-12-26 "ㄱㄱ") — 운동 중(쉬는 시간은 아일랜드) · 운동 탭 · 기록 · 식단 기록 · 나
     화면 꾸미기는 assets/v3.css "탭 화면"·"운동 중" 칸. 예전 class(.w2-hero .w2-list .w2c .w2b .w2-go .exchk .ml-add .attgauge #att #rank #badges)는 둘러보기·스와이프·새로 고침이 찾으니 그대로 둠 */
  var V3_TT = { routine: "운동", forms: "운동", diet: "식단", log: "기록", body: "기록", goal: "나", notice: "나" };
  function v3Title(tab) {   /* 위 막대 왼쪽: 홈은 로고, 다른 탭은 탭 이름 */
    if (!V3) return;
    var bi = document.querySelector(".bar-in"), t = V3_TT[tab] || "", el = bi && bi.querySelector(".v3-tt");
    document.documentElement.classList.toggle("v3-tab", !!t);
    if (!bi) return;
    if (!el) { el = document.createElement("b"); el.className = "v3-tt"; bi.insertBefore(el, bi.firstChild); }
    el.textContent = t;
  }
  function v3Num(n) { return Math.round(n).toLocaleString(); }

  /* ---- 쉬는 시간 아일랜드: 화면 위 검은 알약이 세트 수 → 쉬는 시간으로 늘어남. 운동 화면을 나가도 작은 알약으로 계속 재고, 누르면 돌아감 */
  var V3W = null, V3_RC = 2 * Math.PI * 30;
  function v3WOpen() { return document.querySelector(".w2ov.v3s:not(.off)"); }
  function v3Clock(ms) { var l = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(l / 60) + ":" + pad2(l % 60); }
  function v3Wis() {
    if (V3W) return V3W;
    var el = document.createElement("div"); el.className = "v3-wis"; document.body.appendChild(el);
    V3W = { el: el, mode: "", end: 0, tot: 60000, step: "", next: "", sel: null, hot: 0 };
    V3W.tm = setInterval(v3WTick, 250);
    el.addEventListener("click", function (e) {
      var W = V3W, b = e.target.closest("[data-v3r]"); if (!W) return;
      if (b) {
        if (b.getAttribute("data-v3r") === "0") { W.end = 0; v3WDraw(); }
        else { W.end += 30000; W.tot += 30000; W.mode = ""; v3WDraw(); }
        return;
      }
      if (v3WOpen()) { if (W.mode === "rest" || W.mode === "mini") { W.fold = W.mode === "rest"; v3WDraw(); } return; }   /* 쉬는 시간 알약을 누르면 작게 접힘·다시 누르면 펼침(나가기·순서 버튼을 가려서) */
      if (W.mode === "mini" || W.mode === "over") { var s = W.sel; if (W.mode === "over") W.end = 0; w2Session(s); }
    });
    return V3W;
  }
  function v3WDraw() {
    var W = V3W; if (!W) return;
    var open = !!v3WOpen(), rest = W.end > Date.now(), m = rest ? (open && !W.fold ? "rest" : "mini") : open ? "step" : W.mode === "over" ? "over" : "";
    if (!m) { clearInterval(W.tm); W.el.remove(); V3W = null; document.documentElement.classList.remove("v3-resting"); return; }
    document.documentElement.classList.add("v3-resting");
    if (m === W.mode && m !== "step") return;
    var ring = '<svg class="v3-ring" viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="30"/><circle class="p" cx="34" cy="34" r="30" stroke-dasharray="' + V3_RC.toFixed(1) + '" transform="rotate(-90 34 34)"/></svg>';
    W.mode = m; W.el.className = "v3-wis " + m;
    W.el.innerHTML = m === "rest" ? '<div class="v3-wr">' + ring + '<div><b data-v3c role="timer"></b><span>' + esc(W.next) + '</span></div></div><div class="v3-wb"><button type="button" data-v3r="30">30초 더</button><button type="button" class="on" data-v3r="0">바로 하기</button></div>' :
      m === "mini" ? '<button type="button" class="v3-wm" aria-label="' + (open ? '쉬는 시간 펼치기' : '운동으로 돌아가기') + '">' + ring + '<b data-v3c></b></button>' :
      m === "over" ? '<button type="button" class="v3-wm"><b>다음 세트 하러 가기</b></button>' : '<p class="v3-ws">' + esc(W.step) + '</p>';
    v3WPaint();
  }
  function v3WPaint() {
    var W = V3W; if (!W) return;
    var l = W.end - Date.now(), c = W.el.querySelector("[data-v3c]"), p = W.el.querySelector(".v3-ring .p");
    if (c) c.textContent = v3Clock(l);
    if (p) p.style.strokeDashoffset = (V3_RC * (1 - Math.max(0, Math.min(1, l / W.tot)))).toFixed(1);
    var s = Math.ceil(l / 1000); if (c && s > 0 && s <= 3 && s !== W.hot) { W.hot = s; mxRe(c, "mx-hot"); }
  }
  function v3WTick() {
    var W = V3W; if (!W) return;
    if ((W.mode === "rest" || W.mode === "mini") && W.end <= Date.now()) {
      var was = W.mode; W.end = 0; try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) {}
      if (was === "mini" && !v3WOpen()) { W.mode = "over"; W.el.className = "v3-wis over"; W.el.innerHTML = '<button type="button" class="v3-wm"><b>다음 세트 하러 가기</b></button>'; setTimeout(function () { if (V3W === W && W.mode === "over") { W.mode = ""; v3WDraw(); } }, 12000); return; }
    }
    if (W.mode !== "over") v3WDraw();
    v3WPaint();
  }

  /* ---- 운동 중: 한 화면에 세트 하나 */
  function v3Session(sel, start) {
    var d = dayByKey(sel), date = chkDate(sel);
    if (!d || !d.items || !d.items.length || !date) return;
    var its = d.items, S = w2State(date), i = start, vid = -1, ov;
    if (i == null) { i = 0; while (i < its.length && lgDone(its[i].name, date)) i++; }
    if (i >= its.length) { w2Done(sel); return; }
    w2Keep(S);
    function chk(it) { var a = S.c[it.name] = S.c[it.name] || []; while (a.length < it.sets.length) a.push(0); a.length = it.sets.length; return a; }
    function cur() { var c = chk(its[i]), j = 0; while (j < c.length && c[j]) j++; return j; }   /* 지금 세트(다 했으면 세트 수) */
    function after(k) { for (var n = 1; n < its.length; n++) { var x = (k + n) % its.length; if (!lgDone(its[x].name, date)) return x; } return -1; }
    function kgT(it, s) { return s[1] == null ? (isCardio(it.name) ? "유산소" : "맨몸") : s[1] + "kg"; }
    function html() {
      var it = its[i], f = itemForm(it), ss = rxOf(it), c = chk(it), j = cur(), all = j >= c.length, s = ss[Math.min(j, ss.length - 1)], last = w2Last(it.name, date), nx = after(i), vs = f && f.views && f.views.length ? f.views : [{ label: "", file: "form" }];
      var pic = !f ? '<div class="v3-pic ico">' + img(iconOf(it)) + '</div>' : vid < 0 ?
        '<div class="v3-pic"><img src="' + esc(f.dir) + 'poster.jpg" alt="' + esc(it.name) + ' 내 자세"><button type="button" class="v3-pv" data-v3v="0"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>내 영상 보기</button></div>' :
        '<div class="v3-pic on"><video poster="' + esc(f.dir) + 'poster.jpg" src="' + esc(f.dir) + esc(vs[vid].file) + '.mp4" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="metadata"></video>' +
          (vs.length > 1 ? '<button type="button" class="v3-pv l" data-v3v="' + (vid + 1) % vs.length + '">' + esc(vs[(vid + 1) % vs.length].label) + '</button>' : '') + '<button type="button" class="v3-pv" data-v3v="-1">영상 닫기</button></div>';
      var rOk = typeof s[0] === "number", kOk = s[1] != null, mn = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>', pl = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';
      var btn = function (k, l, ic, ok) { return ok && !all ? '<button type="button" data-v3e="' + k + '" aria-label="' + l + '">' + ic + '</button>' : '<i></i>'; };
      return '<div class="v3-stop"><button type="button" class="v3-sx" data-w2x aria-label="나가기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" class="v3-so" data-v3o>순서</button></div>' + pic +
        '<div class="v3-sn"><h2>' + esc(it.name) + '</h2><p>' + esc(it.tip || (f && f.key_point) || it.tag || "") + '</p><div class="v3-sg" aria-hidden="true">' + c.map(function (x, n) { return '<i class="' + (x ? 'ok' : n === j ? 'on' : '') + '"></i>'; }).join("") + '</div></div>' +
        '<div class="v3-sm"><small>' + (all ? c.length + '세트 모두 끝냈어요' : c.length + '세트 중 ' + (j + 1) + '세트' + (last && last[1] ? ', 지난번 ' + last[1] + 'kg' : '')) + '</small>' +
        '<div class="v3-kg">' + btn("k-", "무게 내리기", mn, kOk) + '<b' + (kOk ? '' : ' class="t"') + '>' + (kOk ? s[1] + '<span>kg</span>' : kgT(it, s)) + '</b>' + btn("k+", "무게 올리기", pl, kOk) + '</div>' +
        '<div class="v3-rp">' + btn("r-", "횟수 줄이기", mn, rOk) + '<b>' + (rOk ? s[0] + '회' : esc(s[0])) + '</b>' + btn("r+", "횟수 늘리기", pl, rOk) + '</div></div>' +
        '<button type="button" class="v3-sb" data-v3n>' + (!all ? (j + 1) + '세트 끝냈어요' : nx >= 0 ? '다음, ' + esc(its[nx].name) : '운동 마치기') + '</button>';
    }
    function sheet() {
      var it = its[i], ss = rxOf(it), c = chk(it);
      return '<div class="v3-shb" data-v3sx></div><div class="v3-sh" role="dialog" aria-label="운동 순서"><div class="v3-shs"><h3>' + esc(it.name) + '</h3>' +
        ss.map(function (s, n) { return '<button type="button" class="v3-srow' + (c[n] ? ' ok' : '') + '" data-v3t="' + n + '" aria-pressed="' + !!c[n] + '"><span>' + (n + 1) + '세트</span><b>' + kgT(it, s) + ', ' + (typeof s[0] === "string" ? esc(s[0]) : s[0] + '회') + '</b><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17l9-10"/></svg></i></button>'; }).join("") +
        '<div class="v3-s2"><button type="button" data-v3d>자세히 보기</button><button type="button" data-v3k>이 종목 건너뛰기</button></div>' +
        '<h3>' + esc(d.part) + ' 순서</h3>' + its.map(function (x, n) { var ok = lgDone(x.name, date); return '<button type="button" class="v3-srow' + (ok ? ' ok' : '') + (n === i ? ' now' : '') + '" data-v3g="' + n + '"><span>' + (n + 1) + '</span><b>' + esc(x.name) + '</b><em>' + (ok ? '끝' : n === i ? '하는 중' : x.sets.length + '세트') + '</em></button>'; }).join("") + '</div></div>';
    }
    function nextLine() { var j = cur(), it = its[i], ss = rxOf(it); if (j < ss.length) return "다음은 " + (j + 1) + "세트, " + kgT(it, ss[j]) + " " + (typeof ss[j][0] === "string" ? ss[j][0] : ss[j][0] + "회"); var n = after(i); return n >= 0 ? "다음은 " + its[n].name : "마지막 종목까지 끝냈어요"; }
    function isl() { var W = v3Wis(); W.sel = sel; W.step = (i + 1) + " / " + its.length + " 종목"; W.next = nextLine(); var t = W.el.querySelector(".v3-wr span"); if (t) t.textContent = W.next; v3WDraw(); }
    function draw(k) {
      var sh = ov.querySelector(".v3-sh"), y = sh ? sh.firstChild.scrollTop : 0;
      ov.innerHTML = html() + (sh ? sheet() : ''); if (sh) { ov.classList.add("shon"); ov.querySelector(".v3-shs").scrollTop = y; } else ov.classList.remove("shon");
      var v = ov.querySelector("video"); if (v) try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      if (k) { var el = ov.querySelector(k); if (el) mxRe(el, "v3-pop"); }
      isl();
    }
    function mark(j, on) {   /* 세트 ✓/풀기 — 마지막 세트까지 하면 기록·출석까지 저절로 */
      var it = its[i], c = chk(it); c[j] = on ? 1 : 0; w2Keep(S);
      var all = c.every(function (x) { return x; }), dn = lgDone(it.name, date), W = v3Wis();
      if (all && !dn) { lgToggle(it, date); attAuto(date); } else if (!all && dn) lgToggle(it, date);
      if (on) { if (all && after(i) < 0) W.end = 0; else { W.tot = (it.tag === "메인" ? 90 : 60) * 1000; W.end = Date.now() + W.tot; } W.mode = ""; W.hot = 0; W.fold = false; try { navigator.vibrate && navigator.vibrate(18); } catch (x) {} }
      else W.end = 0;
    }
    function shut(cb) { ov.classList.add("off"); if (V3W) { V3W.mode = ""; v3WDraw(); } w2Close(ov, cb); }
    function go(n) { vid = -1; i = n; ov.classList.remove("shon"); var sh = ov.querySelector(".v3-sh"); if (sh) sh.remove(); draw(".v3-sn"); }
    function fin() { if (V3W) V3W.end = 0; shut(function () { rerender(); w2Done(sel); }); }
    ov = w2Open("v3s", html()); isl();
    ov.addEventListener("click", function (e) {
      var t = e.target, b;
      if (t.closest("[data-w2x]")) { shut(rerender); return; }
      if (t.closest("[data-v3o]")) { ov.insertAdjacentHTML("beforeend", sheet()); void ov.offsetWidth; ov.classList.add("shon"); return; }
      if (t.closest("[data-v3sx]")) { ov.classList.remove("shon"); setTimeout(function () { if (!ov.classList.contains("shon")) Array.prototype.forEach.call(ov.querySelectorAll(".v3-sh, .v3-shb"), function (x) { x.remove(); }); }, 320); return; }
      if ((b = t.closest("[data-v3v]"))) { vid = +b.getAttribute("data-v3v"); draw(); return; }
      if ((b = t.closest("[data-v3e]"))) {
        var c = b.getAttribute("data-v3e"), it = its[i], j = cur(), up = c.charAt(1) === "+", ns = rxOf(it).map(function (s) { return [s[0], s[1]]; }), st = w2Step(it) || 1; if (!ns[j]) return;
        if (c.charAt(0) === "r") ns[j][0] = Math.max(1, Math.min(60, ns[j][0] + (up ? 1 : -1)));
        else ns[j][1] = Math.max(0, Math.min(Math.max(20, (it.sets[j][1] || 0) * 2 + 10), Math.round((ns[j][1] + (up ? st : -st)) * 10) / 10));
        rxSet(it, ns); draw(c.charAt(0) === "r" ? ".v3-rp b" : ".v3-kg b"); return;
      }
      if ((b = t.closest("[data-v3t]"))) { var n = +b.getAttribute("data-v3t"); mark(n, !chk(its[i])[n]); draw(); return; }
      if ((b = t.closest("[data-v3g]"))) { go(+b.getAttribute("data-v3g")); return; }
      if (t.closest("[data-v3d]")) { var at = i; shut(function () { w2Detail(its[at], at + 1, sel, function () { w2Session(sel, at); }); }); return; }
      if (t.closest("[data-v3k]")) { var sk = after(i); if (sk < 0) fin(); else go(sk); return; }
      if (t.closest("[data-v3n]")) {
        var k = cur();
        if (k < chk(its[i]).length) {
          mark(k, true); draw(".v3-sg");
          attToast((k + 1) + "세트 끝", "되돌리기", function () { if (ov.w2off) return; mark(k, false); draw(); }); return;
        }
        if (V3W) V3W.end = 0;
        var nx = after(i); if (nx < 0) fin(); else go(nx);
      }
    });
  }
  function v3Done(sel) {
    var d = dayByKey(sel), date = chkDate(sel); if (!d || !d.items || !date) return;
    var S = w2State(date), R = M.routine || {}, done = d.items.filter(function (it) { return lgDone(it.name, date); }), ns = 0, vol = 0, prs = [], fl = FL && FL.d && FL.d[date] || 0;
    done.forEach(function (it) {
      var ss = rxOf(it); ns += ss.length; ss.forEach(function (s) { if (typeof s[0] === "number" && +s[1] > 0) vol += s[0] * s[1]; });
      var kg = w2Top(ss), pv = w2Hist(it.name).filter(function (x) { return x[0] < date && x[1] > 0; }).map(function (x) { return x[1]; }), mx = pv.length ? Math.max.apply(null, pv) : 0;
      if (mx && kg > mx) prs.push([it.name, mx, kg]);
    });
    var min = Math.round((Date.now() - (S.t0 || 0)) / 60000), sm = date === ymd(new Date()) && min >= 3 && min <= 240, all = done.length >= d.items.length, solo = !/·/.test(M.name || "");
    var ov = w2Open("w2f v3f", '<div class="v3-fb"><span class="w2f-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></span><h2>' + esc(d.part) + (all ? ' 끝났어요' : ' ' + done.length + '종목 했어요') + '<br>수고했어요' + (solo ? ', ' + esc(tourName()) + '님' : '') + '</h2>' +
      '<p>' + done.length + '종목 ' + ns + '세트' + (sm ? ', ' + min + '분' : '') + (vol ? ' 동안<br>모두 ' + v3Num(vol) + 'kg를 들었어요' : ' 했어요') + '</p>' +
      prs.map(function (p) { return '<div class="v3-pr i3">' + v3I("medal") + '<b>' + esc(p[0]) + ' 최고 기록</b><span>' + p[1] + 'kg에서 ' + p[2] + 'kg</span></div>'; }).join("") +
      (d.cardio && R.cardio ? '<div class="v3-pr c"><b>마무리 유산소 ' + R.cardio.minutes + '분</b><span>' + esc(R.cardio.options || "") + '</span></div>' : '') + '</div>' +
      '<div class="v3-ff"><b>오늘 몸은 어땠어요?</b><div>' + [1, 2, 3].map(function (n) { return '<button type="button" data-w2fl="' + n + '" aria-pressed="' + (fl === n) + '">' + W2_FEEL[n] + '</button>'; }).join("") + '</div></div><button type="button" class="v3-sb" data-w2x>확인</button>');
    mxFinish(ov);
    ov.addEventListener("click", function (e) {
      if (e.target.closest("[data-w2x]")) { w2Close(ov, rerender); return; }
      var b = e.target.closest("[data-w2fl]"); if (!b) return;
      flSet(date, +b.getAttribute("data-w2fl"));
      Array.prototype.forEach.call(ov.querySelectorAll("[data-w2fl]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      attToast("선생님한테 전달했어요");
    });
  }

  /* ---- 운동 탭 그날 카드 */
  function v3List(d, sel, ckD, tk) {
    var its = d.items, R = M.routine, today = ymd(new Date()), nd = ckD ? its.filter(function (it) { return lgDone(it.name, ckD); }).length : 0, ns = 0;
    its.forEach(function (it) { ns += it.sets.length; });
    var all = !!ckD && nd >= its.length, card = d.cardio && R.cardio ? R.cardio.minutes : 0, nEd = its.filter(function (it) { return rxHit(it); }).length, fl = ckD && FL && FL.d && FL.d[ckD];
    var go = function (cls, t) { return '<button type="button" class="w2-go' + cls + '" data-w2go="' + (all ? 'done' : 'run') + '">' + t + '</button>'; }, gt = all ? '오늘 운동 요약 보기' : nd ? '이어서 하기' : '운동 시작';
    var h = '<div class="v3-card v3-day"><div class="w2-hero v3-dh"><div class="v3-dt"><div><h2>' + esc(d.part) + '</h2><p>' + (nd ? its.length + '종목 중 ' + nd + '종목 했어요' : its.length + '종목 ' + ns + '세트' + (card ? ', 유산소 ' + card + '분' : '')) + (d.mvFrom ? ', ' + DAY_KO[d.mvFrom] + '요일에서 옮김' : '') + '</p></div>' + w2TToggle() + '</div>' +
      (CLS_OK ? clsBtn(sel, "w2") + (ckD ? go(' cls-mv', '회원님 화면으로 ' + gt) : '') : ckD && !DEMO ? go('', gt) : '<p class="w2-hint">' + (DEMO ? '예시 화면이에요' : '운동 시작은 그날이 되면 열려요') + '</p>') + '</div>';
    if (COACH_MODE && (nEd || fl)) h += '<div class="w2-coach"><b>선생님만 보여요</b>' + (nEd ? '<span>회원님이 무게·횟수를 고친 종목 ' + nEd + '개</span>' : '') + (fl ? '<span>이날 몸 상태: ' + W2_FEEL[fl] + '</span>' : '') + '</div>';
    h += '<div class="w2-list">' + its.map(function (it, i) {
      var dn = !!ckD && lgDone(it.name, ckD), rx = w2Rx(it).split(" · "), ed = rxHit(it);
      return '<div class="w2c' + (dn ? ' done' : '') + '" data-w2i="' + i + '" role="button" tabindex="0" aria-label="' + esc(it.name) + ' 자세히 보기">' + w2Tile(it, i) +
        '<div class="w2b"><h3><span>' + esc(it.name) + '</span></h3><p class="w2rx">' + (it.tag ? '<i class="v3-tg' + (it.tag === "메인" ? ' m' : '') + '">' + esc(it.tag) + '</i> ' : '') + esc(rx[0] + (rx[1] ? ', ' + rx[1] : '')) + (ed ? ' <em>' + (COACH_MODE ? '회원이 고침' : '내가 고침') + '</em>' : '') + '</p></div><b class="v3-k">' + esc(rx[2] || "") + '</b>' +
        (ckD ? '<button type="button" class="exchk w2k" data-chk="' + i + '" data-date="' + ckD + '" aria-pressed="' + dn + '" aria-label="' + esc(it.name) + ' 끝, 기록에 저장"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></button>' : '') + '</div>';
    }).join("") + (card ? '<div class="w2c cardio"><span class="w2t ico">' + img("treadmill", "icn") + '</span><div class="w2b"><h3><span>마무리 유산소</span></h3><p class="w2rx">' + esc(R.cardio.options || "") + '</p></div><b class="v3-k">' + card + '분</b></div>' : '') + '</div></div>';
    var tips = [R.key_point, R.note].filter(Boolean);
    if (tips.length) h += '<div class="v3-card v3-tip"><b>기억할 것</b>' + tips.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join("") + '</div>';
    return h;
  }

  /* ---- 기록 탭 */
  var V3G = 0;
  function v3Lifts() {   /* 두 번 넘게 ✓한 종목(무게 있는 것), 많이 한 순 3개 */
    var c = {}, L = (LG && LG.d) || {};
    Object.keys(L).forEach(function (k) { L[k].forEach(function (x) { if (x[1] > 0) c[x[0]] = (c[x[0]] || 0) + 1; }); });
    return Object.keys(c).filter(function (n) { return c[n] > 1; }).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3);
  }
  function v3Grow() {
    var N = v3Lifts(); if (!N.length) return "";
    var n = N[Math.min(V3G, N.length - 1)], hs = w2Hist(n).filter(function (x) { return x[1] > 0; }).slice(-5), v = hs.map(function (x) { return x[1]; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), up = Math.round((v[v.length - 1] - v[0]) * 10) / 10;
    var P = v.map(function (y, i) { return [18 + i * (274 / Math.max(1, v.length - 1)), hi === lo ? 62 : 96 - (y - lo) / (hi - lo) * 62]; });
    return '<section class="v3-card v3-gr"><h2>' + esc(n) + (up > 0 ? ' ' + up + 'kg 늘었어요' : ' ' + v[v.length - 1] + 'kg') + '</h2><p>최근 ' + hs.length + '번, 제일 무거운 세트</p>' +
      '<svg viewBox="0 0 310 132" role="img" aria-label="' + esc(n) + ' ' + v.join(", ") + 'kg"><path d="M' + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") + '"/>' +
      P.map(function (p, i) { var e = i === P.length - 1; return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (e ? 7 : 4) + '"' + (e ? ' class="e"' : '') + '/>' + (e || !i ? '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] - 15).toFixed(1) + '"' + (e ? ' class="e"' : '') + '>' + v[i] + 'kg</text>' : '') + '<text x="' + p[0].toFixed(1) + '" y="126">' + hs[i][0].slice(5).split("-").map(Number).join("/") + '</text>'; }).join("") + '</svg>' +
      (N.length > 1 ? '<div class="v3-gb">' + N.map(function (x, i) { return '<button type="button" data-v3gr="' + i + '" aria-pressed="' + (x === n) + '">' + esc(x) + '</button>'; }).join("") + '</div>' : '') + '</section>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-v3gr]"); if (!b) return;
    V3G = +b.getAttribute("data-v3gr"); var s = b.closest(".v3-gr"); if (s) s.outerHTML = v3Grow();
  });
  /* 2027-01-02 장동욱 "ㅇㅇ ㄱㄱ"(다음 개선 1순위): 기록 → 무게 변화(#growth) 새 화면 — 한 문장 → 고른 종목 그래프 → 부위 칩 + 종목 목록(누르면 위 그래프가 바뀜) → 공유 그림(grCard 그대로, 접어 둠).
     처음 무게 = grBase(선생님이 넣은 것 · 첫 ✓), 최고 = ✓한 기록 중 제일 무거운 것(기록이 없으면 지금 루틴 무게). 저장하는 건 없음 */
  var V3L = "", V3P = "";
  function v3Lift() {
    var nw = grNowW(), bw = grBase(), L = (LG && LG.d) || {}, H = {}, out = [], k;
    Object.keys(L).sort().forEach(function (d) { L[d].forEach(function (x) { if (x[1] > 0) (H[x[0]] = H[x[0]] || []).push([d, +x[1]]); }); });
    for (k in nw) if (!H[k]) H[k] = [];
    for (k in H) {
      var hs = H[k], a = bw[k] > 0 ? bw[k] : hs.length ? hs[0][1] : 0, b = hs.length ? Math.max.apply(null, hs.map(function (x) { return x[1]; })) : nw[k], up = a > 0 ? Math.round((b - a) * 10) / 10 : 0;
      out.push({ n: k, h: hs, a: a, b: b, up: up, pct: up > 0 ? up / a : 0, on: nw[k] > 0, c: w2Cat(k) || "기타" });
    }
    return out.sort(function (x, y) { return y.up - x.up || y.pct - x.pct || y.h.length - x.h.length || y.b - x.b; });
  }
  function v3LiftG(l) {   /* 고른 종목 한 장: 점선 = 처음 무게, 마지막 점 = 가장 최근 */
    var hs = l.h.slice(-12), h = '<section class="v3-card v3-gr v3-lg" id="v3lg" data-n="' + esc(l.n) + '"><div class="v3-lh"><div><h2>' + esc(l.n) + '</h2><p>' + (l.up > 0 ? '처음 ' + grKg(l.a) + 'kg, 최고 ' + grKg(l.b) + 'kg' : hs.length ? '최고 ' + grKg(l.b) + 'kg' : '지금 루틴 ' + grKg(l.b) + 'kg') + '</p></div>' + (l.up > 0 ? '<b>+' + grKg(l.up) + 'kg</b>' : '') + '</div>';
    if (!hs.length) return h + '<p class="v3-ln0">운동을 끝내면 여기에 그래프가 그려져요</p></section>';
    var v = hs.map(function (x) { return x[1]; }), all = l.a > 0 ? v.concat([l.a]) : v, lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), Y = function (y) { return hi === lo ? 70 : 104 - (y - lo) / (hi - lo) * 70; }, md = function (d) { return d.slice(5).split("-").map(Number).join("/"); };
    var P = v.map(function (y, i) { return [v.length < 2 ? 155 : 20 + i * (270 / (v.length - 1)), Y(y)]; }), e = P.length - 1, by = Y(l.a), anc = function (x) { return x < 40 ? "start" : x > 270 ? "end" : "middle"; }, px = function (x) { return (x < 40 ? x - 8 : x > 270 ? x + 8 : x).toFixed(1); };
    return h + '<svg viewBox="0 0 310 148" role="img" aria-label="' + esc(l.n) + ' ' + v.map(grKg).join(", ") + 'kg">' + (l.a > 0 ? '<line x1="12" x2="298" y1="' + by.toFixed(1) + '" y2="' + by.toFixed(1) + '"/>' : '') +
      '<path d="M' + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") + '"/>' + P.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === e ? 7 : 4) + '"' + (i === e ? ' class="e"' : '') + '/>'; }).join("") +
      '<text class="e" style="text-anchor:' + anc(P[e][0]) + '" x="' + px(P[e][0]) + '" y="' + (P[e][1] - 15).toFixed(1) + '">' + grKg(v[e]) + 'kg</text>' +
      (e ? '<text style="text-anchor:start" x="12" y="142">' + md(hs[0][0]) + '</text>' : '') + '<text style="text-anchor:' + anc(P[e][0]) + '" x="' + px(P[e][0]) + '" y="142">' + md(hs[e][0]) + '</text></svg>' +
      '<p class="v3-lk">' + (l.a > 0 ? '<i aria-hidden="true"></i>점선은 처음 무게예요. ' : '') + '점은 그날 제일 무거운 세트예요.</p></section>';
  }
  function v3LiftL(A, cn) {
    var cs = FCATS.map(function (c) { return c[0]; }).concat(["기타"]).filter(function (c) { return A.some(function (l) { return l.c === c; }); });
    if (V3P && cs.indexOf(V3P) < 0) V3P = "";
    var chip = function (c, t, n) { return '<button type="button" role="tab" data-v3gp="' + c + '" aria-selected="' + (V3P === c) + '">' + t + ' <b>' + n + '</b></button>'; };
    var row = function (l) { return '<button type="button" class="v3-gl" data-v3gl="' + esc(l.n) + '" aria-pressed="' + (l.n === cn) + '"><span><b>' + esc(l.n) + '</b><small>' + (l.up > 0 ? '처음 ' + grKg(l.a) + 'kg' : l.h.length ? '기록 ' + l.h.length + '번' : '아직 기록 없음') + '</small></span><em>' + grKg(l.b) + 'kg' + (l.up > 0 ? '<u>+' + grKg(l.up) + '</u>' : '') + '</em></button>'; };
    var B = A.filter(function (l) { return !V3P || l.c === V3P; }), on = B.filter(function (l) { return l.on; }), off = B.filter(function (l) { return !l.on; });
    return '<section class="f3 v3-gls" id="v3gls"><div class="exh"><h3>종목별 무게</h3><small>' + (A[0].up > 0 ? '많이 늘어난' : '무거운') + ' 순서</small></div>' + (cs.length > 1 ? '<div class="fcat exfc" role="tablist">' + chip("", "전체", A.length) + cs.map(function (c) { return chip(c, c, A.filter(function (l) { return l.c === c; }).length); }).join("") + '</div>' : '') +
      (on.length ? '<div class="v3-card v3-glc">' + on.map(row).join("") + '</div>' : '') + (off.length ? '<h4>지금 루틴에 없는 종목</h4><div class="v3-card v3-glc">' + off.map(row).join("") + '</div>' : '') + '</section>';
  }
  function v3Growth() {
    var A = v3Lift(), t = A[0], coach = COACH_MODE && !DEMO, cur = A.filter(function (l) { return l.n === V3L; })[0] || t;
    var h = '<div class="g5 r9p v3-gw"><a class="back" href="#log">← 기록</a><div class="w2-top"><h1>' + (t && t.up > 0 ? esc(t.n) + ',<br>' + grKg(t.up) + 'kg 늘었어요' : '운동할 때마다<br>무게가 쌓여요') + '</h1><span>무게 변화</span></div>';
    if (!t) h += '<section class="v3-card v3-td">' + v3I("dumbbell", "e") + '<p>운동을 끝내면 종목마다 무게가 여기에 모여요</p>' + (M.routine ? '<a class="v3-go2" href="#routine-' + todayKey() + '">운동하러 가기</a>' : '') + '</section>';
    else h += v3LiftG(cur) + v3LiftL(A, cur.n);
    return h + '<details class="v3-card v3-shr"><summary><b>자랑할 이미지 만들기</b>' + v3Chev() + '</summary><div class="rp-frame r9f" id="rpFrame">' + grCard(grData()) + '</div><button type="button" class="v3-go rp-save" id="rpSave">이미지로 저장</button></details>' +
      (coach ? '<div class="r9p-act"><button type="button" class="btn gr-edit" id="grEdit">✎ 처음 무게 · 선생님 한마디 넣기</button><p class="rp-hint">선생님 보기에만 보여요. 첫날 무게를 넣으면 처음과 비교돼요.</p></div>' : '') + remember() + '</div>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-v3gl], [data-v3gp]"); if (!b) return;
    var A = v3Lift(), g = document.getElementById("v3lg"), ls = document.getElementById("v3gls"); if (!g || !ls) return;
    if (b.hasAttribute("data-v3gp")) { var x = (b.parentNode || {}).scrollLeft || 0; V3P = b.getAttribute("data-v3gp"); ls.outerHTML = v3LiftL(A, g.getAttribute("data-n")); var f = document.querySelector("#v3gls .fcat"); if (f) f.scrollLeft = x; return; }
    V3L = b.getAttribute("data-v3gl"); var l = A.filter(function (y) { return y.n === V3L; })[0]; if (!l) return;
    Array.prototype.forEach.call(ls.querySelectorAll("[data-v3gl]"), function (y) { y.setAttribute("aria-pressed", String(y === b)); });
    g.outerHTML = v3LiftG(l); g = document.getElementById("v3lg");
    if (g.getBoundingClientRect().top < 76) window.scrollTo({ top: Math.max(0, window.pageYOffset + g.getBoundingClientRect().top - 84), behavior: I3D_RM ? "auto" : "smooth" });
  });
  document.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("v3-shr") && e.target.open) rpFit(); }, true);
  function v3Line(href, t, s, ic) { return '<a class="v3-ln' + (ic ? ' i3' : '') + '" href="' + href + '">' + (ic ? v3I(ic) : '') + '<b>' + t + '</b><span>' + s + '</span>' + v3Chev() + '</a>'; }
  function v3Log() {
    var L = (LG && LG.d) || {}, now = new Date(), today = ymd(now), T = L[today] || [], att = attLoad(), dn = 0, sn = 0, B = [], mm = now.getMonth() + 1;
    for (var i = 0; i < 7; i++) {
      var k = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7 + i)), s = 0; (L[k] || []).forEach(function (x) { s += +x[2] || 0; });
      var on = s > 0 || att.indexOf(k) >= 0; if (on) dn++; sn += s; B.push([s, on, k === today]);
    }
    var mx = Math.max.apply(null, B.map(function (b) { return b[0]; }).concat([1])), G = grData();
    var h = '<h1 class="v3-hi">' + (dn ? '이번 주 ' + dn + '일' + (sn ? ',<br>' + sn + '세트 했어요' : '<br>나왔어요') : '이번 주 첫 운동을<br>기다리고 있어요') + '</h1>' +
      '<section class="v3-card v3-bars' + (sn ? '' : ' none') + '" aria-label="이번 주 운동"><div>' + B.map(function (b, i) { return '<span class="' + (b[1] ? 'on' : '') + (b[2] ? ' now' : '') + '"><em>' + (b[0] || '') + '</em><i style="height:' + (b[0] ? Math.round(18 + b[0] / mx * 82) : b[1] ? 18 : 6) + 'px"></i><small>' + "월화수목금토일"[i] + '</small></span>'; }).join("") + '</div></section>' + v3Grow();
    var past = Object.keys(L).filter(function (k) { return k < today && L[k].length; }).sort().reverse().slice(0, 7);
    var li = function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + (x[2] ? x[2] + '세트' : '') + '</span><em>' + (x[1] ? x[1] + 'kg' : '맨몸') + '</em></li>'; };
    h += '<section class="v3-card v3-td"><h2>오늘 운동</h2>' + (T.length ? '<ul>' + T.map(li).join("") + '</ul>' : '' + v3I("dumbbell", "e") + '<p>아직 오늘 한 종목이 없어요</p><a class="v3-go2" href="#routine-' + todayKey() + '">운동하러 가기</a>') +
      (past.length ? '<details><summary>지난 기록 보기</summary>' + past.map(function (k) { return '<h3>' + lgMd(k) + '</h3><ul>' + L[k].map(li).join("") + '</ul>'; }).join("") + '</details>' : '') + '</section>';
    var L0 = v3Lift()[0]; if (L0 && !(L0.up > 0)) L0 = null;
    return h + '<section class="v3-card v3-lns">' + v3Line("#growth", "무게 변화", L0 ? esc(L0.n) + ' +' + grKg(L0.up) + 'kg' : '처음과 비교', "chart") + v3Line("#muscle", "근육 지도", mm + "월", "musclemap") + (IB_ON ? v3Line("#body", "인바디", "지난달과 비교", "scale") : '') + v3Line("#report", mm + "월 리포트", "한 장으로 보기", "clipboard") + '</section>';
  }

  /* ---- 식단 기록 */
  function v3Meal(list, d, today, T, R) {
    var dt = new Date(d + "T00:00:00"), tdy = d === today, lk = R ? Math.round(R.P - T.p) : 0;
    var hi = !tdy ? (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일에<br>먹은 기록이에요' : !T.k ? '오늘 먹은 걸<br>사진으로 남겨 봐요' : !R ? '오늘 ' + v3Num(T.k) + 'kcal<br>먹었어요' : T.k > R.kcal * 1.08 ? '오늘은 목표보다<br>조금 더 먹었어요' : lk > 0 ? '단백질 ' + lk + 'g만 더<br>먹으면 돼요' : '오늘 단백질을<br>다 채웠어요';
    var mc = function (n, v, g, c) { return '<div class="' + c + '"><small>' + n + '</small><i><u style="width:' + (g ? Math.min(100, Math.round(v / g * 100)) : 0) + '%"></u></i><b>' + Math.round(v) + 'g' + (g ? '<span> / ' + g + '</span>' : '') + '</b></div>'; };
    return '<h1 class="v3-hi">' + hi + '</h1><div class="ml-date"><button type="button" data-ml="day:-1" aria-label="전날">‹</button><b>' + (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + "일월화수목금토".charAt(dt.getDay()) + '요일</b><button type="button" data-ml="day:1" aria-label="다음 날"' + (d >= today ? ' disabled' : '') + '>›</button></div>' +
      '<div class="v3-card v3-ml"><div class="v3-mk"><b>' + v3Num(T.k) + '<span>kcal</span></b>' + (R ? '<em>하루 ' + v3Num(R.kcal) + '</em>' : '') + '</div><div class="v3-mc">' + mc("순탄수", T.c, R && R.C, "c") + mc("단백질", T.p, R && R.P, "p") + mc("지방", T.f, R && R.F, "f") + '</div>' + (R ? '' : '<p>내 식단 짜기에서 내 몸을 넣으면 하루 목표와 비교해 줘요</p>') +
      '<button type="button" class="ml-add" data-ml="add">' + ML_CAM + '사진으로 기록하기</button></div>';
  }

  /* ---- 나 탭 위쪽 */
  function v3Me(now) {
    var t = new Date(); t.setHours(0, 0, 0, 0); var n = 0, bp = bpDday();
    if (now) { var st = jDate(now.start); st.setHours(0, 0, 0, 0); n = Math.round((t - st) / 86400000) + 1; }
    var say = !now ? '' : bp && bp.n > 0 ? '촬영까지 ' + bp.n + '일 남았어요' : now.stage.no === 1 ? '기초를 쌓는 중이에요' : now.stage.no === 2 ? '몸이 변하기 시작해요' : '혼자서도 잘할 수 있어요';
    var h = '<h1 class="v3-hi">' + (n > 0 ? 'PT ' + v3Num(n) + '일째,<br>' + say : now ? 'PT가 곧 시작돼요<br>같이 준비해요' : '나의 목표와<br>출석을 모아 봐요') + '</h1><section class="v3-card v3-jn i3">' + v3I("target", "j") + '<p>나의 목표</p><h2>' + esc(M.goal || "선생님과 함께 정해요") + '</h2>';
    if (now) {
      var N = Math.max(1, Math.round(JT)), a = Math.round(JST[1].from), b = Math.round(JST[2].from), cur = Math.min(N, Math.max(1, now.month));
      h += '<div class="v3-jb" style="grid-template-columns:repeat(' + N + ',minmax(0,1fr))" aria-hidden="true">';
      for (var i = 1; i <= N; i++) h += '<i class="' + (i < cur ? 'ok' : i === cur ? 'on' : '') + '"></i>';
      h += '</div><div class="v3-js">' + JST.map(function (s) { return '<span' + (s === now.stage ? ' class="on"' : '') + ' style="flex:' + Math.max(1, s === JST[0] ? a : s === JST[1] ? b - a : N - b) + '">' + esc(s.short) + (s === now.stage && now.month ? ', ' + now.month + '개월차' : '') + '</span>'; }).join("") + '</div>';
    }
    return h + '</section>';
  }
