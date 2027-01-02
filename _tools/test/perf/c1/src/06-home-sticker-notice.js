  /* ---------------- 홈 */
  function exMini(d) {
    return '<ul class="mini">' + d.items.map(function (it, i) {
      return '<li><span class="mini-ic' + (it.tag === "메인" ? " main" : "") + '">' + img(iconOf(it), "", true) + '<span class="n">' + (i + 1) + '</span></span>' + esc(it.name) +
        (it.tag ? ' ' + tagChip(it.tag) : '') + '</li>';
    }).join("") + '</ul>';
  }
  function todayHero(k, d) {   /* 홈 오늘 운동 큰 카드 (남 블랙 / 여 핑크레드) */
    var go = function (t) { return '<a class="th-go" href="#routine-' + k + '">' + t + '</a>'; };
    var top = function (eye, title, sub) { return '<div><div class="th-eye">' + eye + '</div><h2>' + title + '</h2>' + (sub ? '<p class="th-sub">' + sub + '</p>' : '') + '</div>'; };
    var label = ROT ? dayName(k) : DAY_KO[k] + "요일";
    if (!d) return '<div class="thero">' + top("오늘 운동", "루틴이 아직 없어요", "선생님이 곧 올려드릴게요") + clsBtn(k, "th") + '</div>';
    if (d.rest) return '<div class="thero">' + top("오늘 운동 · 쉬는 날", label + " 쉬는 날", "푹 쉬고 잘 먹는 것도 운동이에요") + clsBtn(k, "th") + '</div>';
    if (d.cardio_only) return '<div class="thero">' + top("오늘 운동 · 유산소", label + " 유산소만!", "유산소 " + d.cardio_only + "분" + (M.routine.cardio ? " · " + esc(M.routine.cardio.options) : "")) + go("오늘 운동 보기 →") + clsBtn(k, "th") + '</div>';
    if (d.pick) return '<div class="thero">' + top("오늘 운동", "오늘은 골라서 하는 날!", esc(d.note || "이번 주에 아쉬웠던 부위 하나를 골라 그 요일 루틴 그대로 해요")) + go("부위 고르러 가기 →") + clsBtn(k, "th") + '</div>';
    /* 2026-12-07 개편 시안(홈): 아이콘 타일 줄 → 종목 이름 알약 칩(메인 먼저 2개 + 외 N개) · 제목 "부위 · N종목" */
    var its = d.items || [], mi = mainItem(d), ord = its.slice();
    if (mi && ord.indexOf(mi) > 0) { ord.splice(ord.indexOf(mi), 1); ord.unshift(mi); }
    var chips = ord.slice(0, 2).map(function (it) { return '<a class="th-chip" href="#routine-' + k + '">' + esc(it.name) + '</a>'; }).join("") +
      (ord.length > 2 ? '<a class="th-chip" href="#routine-' + k + '">외 ' + (ord.length - 2) + '개</a>' : '');
    return '<div class="thero">' + top("오늘 운동 · " + label, esc(d.part) + " · " + its.length + "종목",
        d.cardio && M.routine.cardio ? "마무리 유산소 " + M.routine.cardio.minutes + "분" : "") +
      '<div class="th-chips">' + chips + '</div>' + go('운동 시작하기 <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>') + clsBtn(k, "th") +
      (ROT ? '<p class="th-hint">출석 도장 찍은 날을 세서 다음 순서를 알려줘요. 순서가 다르면 루틴 탭에서 그날 DAY를 눌러요</p>' : '') + '</div>';
  }
  /* ---------------- 플랜카드 스티커 (2026-12-03 장동욱 "플랜카드에 꾸밀 수 있게 작게 사진" — 시안 B)
     홈 오늘 운동 카드(.thero) 위에 작은 사진 스티커 최대 3개(모양 c 동그라미 · r 네모 · h 하트, 크기 0~2), 꾹 눌러 끌어서 위치 이동.
     저장: 이 폰 localStorage ptnote:<주소>:stk + 창고 kv mw:<주소>:stk = { a: [{p: base64(160px), s, z, x, y(%), r(기울기)}], at } — 재배포 X
     회원만 꾸밈(선생님 폰·데모는 보기만). 업데이트 소식 예시는 assets/stk/demo1~3.jpg(장동욱TR 사진, STK_DEMO) */
  var STK_LS = "ptnote:" + SLUG + ":stk", STK = null, STK_T = 0, STK_ED = false, STK_SEL = -1, STK_DEMO = null, STK_MAX = 3, STK_SZ = [46, 60, 76];
  try { STK = JSON.parse(localStorage.getItem(STK_LS) || "null"); } catch (e) {}
  function stkList() { if (STK_DEMO) return STK_DEMO; return STK && Array.isArray(STK.a) ? STK.a : []; }
  function stkCan() { return !COACH_MODE && !DEMO; }
  function stkOne(o, i) {
    var src = o.u || ("data:image/jpeg;base64," + o.p), z = STK_SZ[o.z || 0] || 60;
    return '<span class="stk stk-' + (o.s || "c") + (STK_ED && i === STK_SEL ? ' sel' : '') + '" data-i="' + i + '" style="left:' + (+o.x || 0) + '%;top:' + (+o.y || 0) + '%;width:' + z + 'px;height:' + z + 'px;--r:' + (+o.r || 0) + 'deg"><img src="' + esc(src) + '" alt="" draggable="false"></span>';
  }
  function stkLayer() {
    var L = stkList(), h = L.map(stkOne).join("");
    if (STK_ED) h += '<div class="stk-bar">' + (L.length < STK_MAX ? '<label class="stk-b"><input type="file" accept="image/*" class="stk-file" hidden>＋ 사진</label>' : '') +
      (STK_SEL >= 0 && L[STK_SEL] ? '<button type="button" class="stk-b" data-stk="shape">모양</button><button type="button" class="stk-b" data-stk="size">크기</button><button type="button" class="stk-b" data-stk="del">삭제</button>' : '') +
      '<button type="button" class="stk-b fin" data-stk="done">완료</button></div>' + (L.length ? '' : '<p class="stk-tip">사진을 올리면 스티커가 돼요 · 꾹 눌러 옮겨요</p>');
    return h;
  }
  function stkHtml() {
    var L = stkList();
    if (!L.length && !stkCan() && !STK_DEMO) return "";
    return '<div class="stk-layer">' + stkLayer() + '</div>' + (stkCan() || STK_DEMO ? '<button type="button" class="stk-edit" aria-label="플랜카드 꾸미기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7l8-8V6a3 3 0 0 0-3-3z"/><path d="M13 21v-5a3 3 0 0 1 3-3h5"/></svg>꾸미기</button>' : '');
  }
  function stkPaint() {
    var c = document.querySelector(".thero"); if (!c) return;
    var ly = c.querySelector(".stk-layer");
    if (!ly) { var t = document.createElement("div"); t.innerHTML = stkHtml(); while (t.firstChild) c.appendChild(t.firstChild); ly = c.querySelector(".stk-layer"); if (!ly) return; }
    ly.innerHTML = stkLayer();
    c.classList.toggle("stk-on", STK_ED);
  }
  /* 2026-12-05 고침: 창고는 회원이 쓰는 칸(mw:)을 한 칸 4천 자까지만 받아서, 사진 3장을 한 칸(1만1천 자)에 넣던 스티커가
     창고에 안 올라가고 회원 폰에만 남았음 → 선생님 폰에서 안 보임. 재배포 없이: 자리·모양은 mw:<주소>:stk(v:2),
     사진은 한 장씩 mw:<주소>:stk0~2 (각 3천9백 자 안, stkFit로 줄임). 예전 폰에 남은 큰 사진은 열 때 줄여서 다시 올림(sv) */
  var STK_PMAX = 3900;
  function stkFit(b64) {
    if (!b64 || b64.length <= STK_PMAX) return Promise.resolve(b64);
    return new Promise(function (res) {
      var im = new Image();
      im.onerror = function () { res(""); };
      im.onload = function () {
        var sz = [128, 112, 96], out = "";
        for (var a = 0; a < sz.length; a++) {
          var c = document.createElement("canvas"); c.width = c.height = sz[a];
          c.getContext("2d").drawImage(im, 0, 0, sz[a], sz[a]);
          for (var q = 0.8; q > 0.25; q -= 0.1) { out = c.toDataURL("image/jpeg", q).split(",")[1]; if (out.length <= STK_PMAX) return res(out); }
        }
        res("");
      };
      im.src = "data:image/jpeg;base64," + b64;
    });
  }
  function stkSave() {
    if (STK_DEMO || !stkCan()) return;
    var L = stkList().slice(0, STK_MAX);
    STK = { a: L, at: Date.now() };
    try { localStorage.setItem(STK_LS, JSON.stringify(STK)); } catch (e) {}
    if (TRY || !ATT_API) return;
    clearTimeout(STK_T); STK_T = setTimeout(function () {
      Promise.all(L.map(function (o) { return stkFit(o.p); })).then(function (ps) {
        var it = {}, meta = [];
        L.forEach(function (o, i) { if (ps[i]) o.p = ps[i]; meta.push({ s: o.s, z: o.z, x: o.x, y: o.y, r: o.r }); });
        for (var i = 0; i < STK_MAX; i++) it["mw:" + SLUG + ":stk" + i] = L[i] && L[i].p ? { p: L[i].p } : null;
        it["mw:" + SLUG + ":stk"] = { v: 2, a: meta, at: STK.at };
        return rtPost({ a: "kv_set", items: it });
      }).then(function (j) {
        if (!j || !j.ok) throw new Error("kv");
        STK.sv = 2; try { localStorage.setItem(STK_LS, JSON.stringify(STK)); } catch (e) {}
      }).catch(function () { attToast("스티커가 창고에 안 갔어요 · 인터넷 확인 후 다시 옮겨 주세요"); });
    }, 1200);
  }
  function stkServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":stk"];
    if (!v || typeof v !== "object" || !Array.isArray(v.a)) {
      if (!COACH_MODE && STK && STK.a && STK.a.length && STK.sv !== 2) stkSave();   /* 창고에 못 올라간 예전 스티커 다시 올리기 */
      return;
    }
    if (v.v === 2) v = { at: v.at, sv: 2, a: v.a.map(function (o, i) { var ph = kv["mw:" + SLUG + ":stk" + i]; return { p: ph && ph.p || "", s: o.s, z: o.z, x: o.x, y: o.y, r: o.r }; }).filter(function (o) { return o.p; }) };
    if (COACH_MODE || !STK || (v.at || 0) > (STK.at || 0)) {
      STK = v; if (!COACH_MODE) { try { localStorage.setItem(STK_LS, JSON.stringify(STK)); } catch (e) {} }
      if (!STK_ED) stkPaint();
    } else if (!COACH_MODE && STK.sv !== 2 && STK.a && STK.a.length) stkSave();
  }
  function stkThumb(b64) {   /* 정사각 160px · 1만1천 자 안으로 (창고 한 칸에 3개) */
    return new Promise(function (res) {
      var im = new Image();
      im.onerror = function () { res(""); };
      im.onload = function () {
        var w = Math.min(im.width, im.height), c = document.createElement("canvas"); c.width = c.height = 160;
        c.getContext("2d").drawImage(im, (im.width - w) / 2, (im.height - w) / 2, w, w, 0, 0, 160, 160);
        var q = 0.8, out = c.toDataURL("image/jpeg", q).split(",")[1];
        while (out.length > 11000 && q > 0.3) { q -= 0.1; out = c.toDataURL("image/jpeg", q).split(",")[1]; }
        res(out.length > 11000 ? "" : out);
      };
      im.src = "data:image/jpeg;base64," + b64;
    });
  }
  function stkSetEdit(on) { STK_ED = !!on; if (!on) STK_SEL = -1; else if (STK_DEMO) STK_SEL = 0; stkPaint(); if (!on) stkSave(); }
  (function stkBind() {
    var drag = null;
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest(".stk-edit")) { e.preventDefault(); stkSetEdit(!STK_ED); return; }
      var b = t.closest("[data-stk]");
      if (b && STK_ED) {
        e.preventDefault();
        var L = stkList(), o = L[STK_SEL], k = b.getAttribute("data-stk");
        if (k === "done") { stkSetEdit(false); return; }
        if (!o) return;
        if (k === "shape") o.s = { c: "r", r: "h", h: "c" }[o.s || "c"];
        if (k === "size") o.z = ((o.z || 0) + 1) % 3;
        if (k === "del") { L.splice(STK_SEL, 1); STK_SEL = -1; }
        stkPaint(); stkSave(); return;
      }
    });
    document.addEventListener("change", function (e) {
      if (!e.target.classList || !e.target.classList.contains("stk-file")) return;
      var f = e.target.files && e.target.files[0]; if (!f) return;
      ibShrink(f, 600).then(stkThumb).then(function (p) {
        if (!p) { attToast("이 사진은 못 열었어요 · 다른 사진으로 해 주세요"); return; }
        var L = stkList(); if (!STK || !Array.isArray(STK.a)) { STK = { a: [], at: 0 }; L = STK.a; }
        var n = L.length; if (n >= STK_MAX) return;
        L.push({ p: p, s: "c", z: 1, x: [72, 54, 78][n], y: [18, 30, 44][n], r: Math.round(Math.random() * 16 - 8) });
        STK_SEL = n; stkPaint(); stkSave();
      }).catch(function () { attToast("이 사진은 못 열었어요 · 다른 사진으로 해 주세요"); });
    });
    document.addEventListener("pointerdown", function (e) {
      var st = STK_ED && e.target.closest && e.target.closest(".thero .stk"); if (!st) return;
      e.preventDefault();
      var i = +st.getAttribute("data-i"), c = st.closest(".thero").getBoundingClientRect(), r = st.getBoundingClientRect();
      if (STK_SEL !== i) { STK_SEL = i; stkPaint(); st = document.querySelector('.thero .stk[data-i="' + i + '"]'); }
      drag = { i: i, el: st, c: c, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, mv: false };
      try { st.setPointerCapture(e.pointerId); } catch (x) {}
    });
    document.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var c = drag.c, o = stkList()[drag.i]; if (!o) return;
      var x = Math.max(0, Math.min(c.width - drag.w, e.clientX - c.left - drag.dx)), y = Math.max(0, Math.min(c.height - drag.h, e.clientY - c.top - drag.dy));
      o.x = Math.round(x / c.width * 1000) / 10; o.y = Math.round(y / c.height * 1000) / 10; drag.mv = true;
      drag.el.style.left = o.x + "%"; drag.el.style.top = o.y + "%";
    });
    function up() { if (drag && drag.mv) stkSave(); drag = null; }
    document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  })();
  /* 업데이트 소식 예시 (장동욱TR 사진) */
  function wnStkOn() {
    STK_DEMO = [{ u: BASE + "stk/demo1.jpg", s: "c", z: 1, x: 70, y: 17, r: -8 }, { u: BASE + "stk/demo2.jpg", s: "r", z: 0, x: 56, y: 40, r: 10 }, { u: BASE + "stk/demo3.jpg", s: "h", z: 0, x: 80, y: 46, r: 0 }];
    stkPaint();
  }
  function wnStkOff() { STK_ED = false; STK_SEL = -1; STK_DEMO = null; var c = document.querySelector(".thero"); if (c) { var a = c.querySelectorAll(".stk-layer,.stk-edit"); Array.prototype.forEach.call(a, function (x) { x.remove(); }); c.classList.remove("stk-on"); var t = document.createElement("div"); t.innerHTML = stkHtml(); while (t.firstChild) c.appendChild(t.firstChild); } }
  function wnStkEdOn() { return STK_ED; }
  /* 회원 메모 (2026-11-12): 선생님 보기에서만 홈 맨 위 — assets/memo.js(PTMemo), 창고 coach:memo:<주소>(선생님 열쇠로만 읽힘) */
  /* 2026-11-12 "메모칸 간소화 — 상단에 작은 아이콘으로": 홈 칸 대신 위 막대 종 왼쪽 📝 동그라미(메모 개수 배지, 고정 메모 있으면 금색) → 누르면 메모 창 */
  function cmemoDraw(list) {
    var b = document.getElementById("memoBtn"); if (!b) return;
    var n = (list || []).length, pin = (list || []).some(function (x) { return x.pin; });
    b.classList.toggle("pin", pin);
    b.querySelector("i").textContent = n ? (n > 9 ? "9+" : n) : "";
    b.querySelector("i").hidden = !n;
    b.setAttribute("aria-label", "선생님 메모" + (n ? " " + n + "개" : "") + " (회원님께는 안 보여요)");
    b.title = n ? window.PTMemo.line(list) : "선생님 메모 — 회원님께는 안 보여요";
  }
  function cmemoFill() {
    if (!(COACH_MODE && !DEMO)) return;
    var r = document.querySelector(".bar-r"); if (!r || document.getElementById("memoBtn")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "memob"; b.id = "memoBtn";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8.5 13h7M8.5 16.5h5"/></svg><i hidden></i>';
    r.insertBefore(b, r.firstChild);
    b.addEventListener("click", function () { if (window.PTMemo) window.PTMemo.open(SLUG, M.name, cmemoDraw); });
    function go() { window.PTMemo.load(SLUG).then(function (o) { cmemoDraw(o ? o[SLUG] : []); }); }
    if (window.PTMemo) return go();
    var sc = document.createElement("script"); sc.src = BASE + "memo.js"; sc.onload = go; document.head.appendChild(sc);
  }
  function reelsHome() {   /* 2026-11-23 "A로 가볼까" — 홈 하단 장동욱TR 인스타 릴스 가로 줄 + 팔로우 (목록은 site.js reels) */
    var S = window.SITE || {}, L = (S.reels || []).slice(0, 8);
    if (!L.length || !S.ig) return "";
    var prof = "https://www.instagram.com/" + S.ig + "/";
    var h = '<section class="reels"><div class="rl-head"><b>' + esc(S.trainer || "") + 'TR 운동 릴스</b><a class="rl-fol" href="' + prof + '" target="_blank" rel="noopener" aria-label="@' + esc(S.ig) + ' 인스타그램 팔로우">팔로우</a></div><div class="rl-row">';
    L.forEach(function (r) {
      h += '<a class="rl-it' + (r.c ? ' has-c' : '') + '" href="' + esc(r.u) + '" target="_blank" rel="noopener">' +
        (r.c ? '<img src="' + esc(r.c) + '" alt="" loading="lazy">' : '<span class="rl-tag">REEL</span><img class="rl-lg" src="/assets/logo.png" alt="">') +
        '<svg class="rl-pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>' +
        (r.c ? '' : '<span class="rl-t">' + esc(r.t) + '</span>') + '</a>';
    });
    return h + '</div></section>';
  }
  function renderHome() { if (V3) return v3Home();   /* 2026-12-07 개편 시안(홈): 인사 제목 → 오늘 운동 → 출석 3칸 → 새 소식 → 처음의 나·지금의 나 → 릴스 */
    var k = todayKey(), d = dayByKey(k), now = new Date(), jn = journeyNow();
    var say = !d ? "오늘도 반가워요" : d.rest ? "오늘은 쉬는 날" : d.cardio_only ? "오늘은 유산소" : d.pick ? "오늘은 골라서" : "오늘은 " + esc(d.part);
    var h = '<div class="hlead hl-bdg hl2">' + bgHomeChip() + '<p>' + (now.getMonth() + 1) + '월 ' + now.getDate() + '일 ' + DAY_KO[DAY_KEYS[now.getDay()]] + '요일' + (jn && jn.month ? ' · ' + jn.month + '개월차' : '') + '</p><h1>' + (/·/.test(M.name || "") ? '' : esc(tourName()) + '님, ') + say + '</h1></div>';   /* 그룹 노트는 이름이 길어 인사말만 */
    var th = todayHero(k, d); h += th.slice(0, -6) + stkHtml() + '</div>';   /* 2026-12-03 플랜카드 스티커 */
    h += clsHome();
    h += '<section class="att3">' + attCheckStrip() + homeWidgets() + '</section>';
    h += instHomeCard();
    h += yearHomeCard();   /* 2026-12-22 연말결산(12/20~1/10) */
    h += reportHomeCard();
    h += homeInfo();
    if (IB_ON) h += ibHomeStrip() || '<span class="ibstrip-slot"></span>';   /* 2026-11-19 인바디·식단 2칸 — 새 소식 바로 아래 */
    h += journeyHome();
    h += reelsHome();

    if (M.next_class) {
      h += '<div class="panel next"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="7" width="32" height="29" rx="6" fill="var(--primary)"/><rect x="4" y="7" width="32" height="9" rx="4" fill="var(--side)"/><rect x="11" y="3" width="4" height="9" rx="2" fill="var(--key)"/><rect x="25" y="3" width="4" height="9" rx="2" fill="var(--key)"/></svg>' +
        '<div><small style="font-size:12px;color:var(--faint);font-weight:700">다음 PT 수업</small><b>' + esc(M.next_class) + '</b></div></div>';
    }

    return h + remember();
  }

  /* ---------------- 공지 */
  function noticeCard(n) {
    return '<div class="panel notice" data-nkey="' + esc(nKey(n)) + '"><time>' + esc(n.date) + (n.all ? '<span class="nall">전체 공지</span>' : '') + (n.wn ? '<span class="nall nup">업데이트</span>' : '') + '</time><h3>' + esc(n.title) + '</h3><p' + (n.wn ? ' class="nup-p"' : '') + '>' + esc(n.body) + '</p>' +
      (n.wn ? '<a class="btn fill" href="#home" data-wn="' + esc(n.wn) + '">새 기능 둘러보기 →</a>' : '') +
      (n.link ? '<a class="btn" href="#' + esc(nLink(n)) + '">바로 보기</a>' : '') + '</div>';
  }
  function renderNotice() {   /* 2026-12-11 개편 시안 적용 7단계: 큰 제목 + 공지를 카드 한 장에 줄로(.g5-nt), 안 본 공지는 빨간 점 '새 글' */
    var nw = nUnseen().map(nKey);
    var h = '<div class="g5">' + meSeg("notice") + g5Top("선생님 공지", "새 소식이 위에 있어요") + '<section>';
    h += (M.notices && M.notices.length) ? '<div class="panel g5-nt">' + M.notices.map(function (n) {
      return '<div class="notice" data-nkey="' + esc(nKey(n)) + '"><time>' + esc(n.date) + (nw.indexOf(nKey(n)) >= 0 ? '<span class="g5-new">새 글</span>' : '') +
        (n.all ? '<span class="nall">전체 공지</span>' : '') + (n.wn ? '<span class="nall nup">업데이트</span>' : '') + '</time><h3>' + esc(n.title) + '</h3>' +
        (n.body ? '<p>' + esc(n.body) + '</p>' : '') +
        (n.wn ? '<a class="g5-go" href="#home" data-wn="' + esc(n.wn) + '">새 기능 둘러보기 ›</a>' : '') +
        (n.link ? '<a class="g5-go" href="#' + esc(nLink(n)) + '">바로 보기 ›</a>' : '') + '</div>';
    }).join("") + '</div>' : '<div class="panel empty"><h3>아직 공지가 없어요</h3></div>';
    return h + '</section>' + remember() + '</div>';
  }


  /* ---------------- 새 공지 팝업 (2026-11-05 장동욱 요청)
     안 본 새 공지가 있으면 페이지를 열 때 위에서 내려왔다가 몇 초 뒤 올라가며 사라짐. 누르면 공지 탭의 그 공지로 이동(반짝 표시).
     - 공지 하나당 팝업은 한 번만(npop). 공지 탭을 열기 전까지 아래 '공지' 탭에 빨간 점(nseen).
     - 날짜가 NOTICE_DAYS일 넘은 공지는 새 공지로 치지 않음. 기록은 회원 휴대폰(localStorage)에만. */
  var NSEEN_KEY = "ptnote:" + SLUG + ":nseen", NPOP_KEY = "ptnote:" + SLUG + ":npop";
  var NOTICE_DAYS = 14, NPOP_MS = 5500, pendingNotice = null;
  function nLink(n) { return String(n.link || "").replace(/^#+/, ""); }   /* 2026-12-12 "공지 바로가기 눌러도 복습지로 안 넘어감" — link를 "#form-…"로 적은 공지는 주소가 ##form-…이 돼서 못 갔음. 앞의 #은 떼고 씀 */
  function nKey(n) { return (n.date || "") + "|" + (n.title || ""); }
  function lsArr(k) { try { var a = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function lsAdd(k, add) {
    var a = lsArr(k);
    add.forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); });
    try { localStorage.setItem(k, JSON.stringify(a.slice(-80))); } catch (e) {}
  }
  function nDate(n) { var m = String(n.date || "").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function nUnseen() {
    var seen = lsArr(NSEEN_KEY), d0 = Date.now() - NOTICE_DAYS * 86400000;
    return (M.notices || []).filter(function (n) { var d = nDate(n); return (!d || d.getTime() >= d0) && seen.indexOf(nKey(n)) < 0; });
  }
  function nDot() {
    var a = document.querySelector('.bar .bell');
    if (a) a.classList.toggle("has-new", nUnseen().length > 0);
  }
  function nMarkSeen() { lsAdd(NSEEN_KEY, (M.notices || []).map(nKey)); lsAdd(NPOP_KEY, (M.notices || []).map(nKey)); nDot(); }
  function openNotice(key) {
    pendingNotice = key;
    if ((location.hash || "").replace(/^#/, "") === "notice") route(); else location.hash = "notice";
  }
  function showNoticePop() {
    if (TOUR_ON || WN_WANT || (TOUR_WANT && (!location.hash || location.hash === "#home"))) return;   /* 2026-11-22 "상단 팝업만 뜨고 튜토리얼로 안 넘어가" — 안 본 새 기능이 있으면 어느 화면이든 팝업 대신 튜토리얼(wnMaybe) */
    var popped = lsArr(NPOP_KEY);
    var wsn = COACH_MODE ? "" : wnSeen();
    var list = nUnseen().filter(function (n) { return popped.indexOf(nKey(n)) < 0 && !(n.wn && wsn && n.wn <= wsn); });   /* 이미 본 소식보다 예전 업데이트 공지는 다시 안 띄움 */
    if (!list.length) return;
    var n = list[0], extra = list.length - 1, d = nDate(n);
    if (n.wn && !COACH_MODE && !DEMO && !TRY && window.self === window.top && WN.some(function (w) { return w.id === n.wn; })) { lsAdd(NPOP_KEY, [nKey(n)]); wnStart(n.wn); return; }   /* 업데이트 공지는 팝업 말고 바로 튜토리얼 */
    lsAdd(NPOP_KEY, list.map(nKey));
    var box = document.createElement("div");
    box.className = "npop-wrap"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite");
    box.innerHTML = '<button type="button" class="npop" style="--dur:' + NPOP_MS + 'ms" aria-label="새 공지: ' + esc(n.title) + '. 누르면 공지로 이동">' +
      '<span class="nic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 10v4h3l6 4V6L7 10z" stroke-linejoin="round"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10" stroke-linecap="round"/></svg></span>' +
      '<span class="ntx"><small><i>NEW</i>선생님 공지' + (d ? ' · ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일' : '') + (extra ? ' · 외 ' + extra + '개' : '') + '</small>' +
      '<b>' + esc(n.title) + '</b>' + (n.body ? '<span class="nbody">' + esc(n.body) + '</span>' : '') + '</span>' +
      '<svg class="ngo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span class="nbar" aria-hidden="true"></span></button>';
    document.body.appendChild(box);
    var btn = box.firstChild, gone = false, sy = null, swiped = false, timer;
    function hide() {
      if (gone) return; gone = true; clearTimeout(timer);
      btn.classList.remove("in"); btn.classList.add("out");
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 500);
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { btn.classList.add("in"); }); });
    timer = setTimeout(hide, NPOP_MS + 450);
    btn.addEventListener("click", function () { if (swiped) return; hide(); if (n.wn && WN.some(function (w) { return w.id === n.wn; })) wnStart(n.wn); else openNotice(nKey(n)); });   /* 업데이트 공지 팝업(선생님 폰)은 누르면 바로 튜토리얼 */
    /* 위로 밀면 바로 닫힘 */
    btn.addEventListener("touchstart", function (e) { sy = e.touches[0].clientY; }, { passive: true });
    btn.addEventListener("touchmove", function (e) {
      if (sy != null && e.touches[0].clientY - sy < -24) { swiped = true; sy = null; hide(); }
    }, { passive: true });
  }

  /* ── 크리스마스 꾸미기 (2026-12-11 장동욱 "플랜카드 크리스마스에 맞게 꾸미고 눈 내리는 효과") ──
     12월 1일~25일에만 저절로 켜짐(26일부터 꺼짐), 미리보기는 주소에 ?xmas. 끄기: ⚙️ 설정 "크리스마스 꾸미기 끄기"(이 폰 ptnote:xmasoff).
     홈 오늘 운동 카드(.thero)에 전구 줄·트리·쌓인 눈(.xm-deco, 글자 뒤 z -1) + 카드 안에서만 눈 내리기(.xm-sn — 같은 날 "눈은 플랜카드만", 화면 전체 눈은 뺌). */
  var XM_OFF_K = "ptnote:xmasoff";
  function xmSeason() { var d = new Date(); return /[?&]xmas\b/.test(location.search) || (d.getMonth() === 11 && d.getDate() <= 25); }
  function xmOff() { try { return localStorage.getItem(XM_OFF_K) === "1"; } catch (e) { return false; } }
  function xmOn() { return xmSeason() && !xmOff(); }
  function xmDecoSvg() {
    var cols = ["#FF5A5F", "#FFD15C", "#5BD68A", "#6FB8FF", "#FF8AD1"], b = "", i, x, y;
    for (i = 0; i < 9; i++) { x = 14 + i * 41.5; y = 16 + Math.sin(i * 1.9) * 2 + (i % 2 ? 7 : 3);
      b += '<g class="xm-b" style="animation-delay:' + (i % 3 * 0.5) + 's"><rect x="' + (x - 2.2) + '" y="' + (y - 8.6) + '" width="4.4" height="3.6" rx="1" fill="#2B2B30"/><ellipse cx="' + x + '" cy="' + y + '" rx="5.2" ry="6.8" fill="' + cols[i % 5] + '"/><ellipse cx="' + (x - 1.3) + '" cy="' + (y - 1.8) + '" rx="1.3" ry="2" fill="#fff" opacity=".65"/></g>'; }
    return '<svg class="xm-lights" viewBox="0 0 360 34" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-4 4 Q 35 22 76 9 T 160 10 T 244 9 T 328 10 T 370 4" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>' + b + '</svg>' +
      '<svg class="xm-tree" viewBox="0 0 64 78" aria-hidden="true"><rect x="28" y="62" width="8" height="10" rx="1.5" fill="#8A5A2B"/><path d="M32 6 46 26H40L52 44H44L58 64H6L20 44H12L24 26H18Z" fill="#1FA863"/><path d="M32 6 39 16H25Z M18 26h28l-6 4H26Z M12 44h40l-8 4H22Z" fill="#fff" opacity=".9"/><circle cx="27" cy="36" r="2.6" fill="#FF5A5F"/><circle cx="38" cy="54" r="2.6" fill="#FFD15C"/><circle cx="22" cy="56" r="2.4" fill="#6FB8FF"/><circle cx="36" cy="22" r="2.2" fill="#FFD15C"/><path class="xm-star" d="M32 0l2 4.4 4.8.5-3.6 3.2 1 4.7L32 10.400l-4.200 2.400 1-4.700-3.600-3.200 4.800-.5Z" fill="#FFD15C"/></svg>' +
      '<svg class="xm-drift" viewBox="0 0 360 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26V14q28-12 62-3t70-2 74 4 68-5 86 6v12Z" fill="#fff" opacity=".3"/><path d="M0 26V20q40-9 88-2t92-3 90 4 90-3v10Z" fill="#fff" opacity=".42"/></svg>';
  }
  function xmDeco() {
    var on = xmOn();
    document.documentElement.classList.toggle("xmas", on);
    Array.prototype.forEach.call(document.querySelectorAll(".thero"), function (el) {
      var old = el.querySelector(":scope > .xm-deco");
      if (!on) { if (old) old.remove(); return; }
      if (old) return;
      var d = document.createElement("div"); d.className = "xm-deco"; d.setAttribute("aria-hidden", "true"); d.innerHTML = xmDecoSvg() + xmSnowHtml(); el.appendChild(d);
    });
  }
  function xmSnowHtml() {   /* 2026-12-11 "눈은 플랜카드만 내리게" — 화면 전체 눈(.xm-snow)은 뺌, 카드 안(.xm-deco .xm-sn)에서만 내림 */
    var h = "", i, sz, n = 14;
    for (i = 0; i < n; i++) { sz = 3 + (i * 7 % 4);
      h += '<i style="left:' + ((i * 37 + 6) % 96 + 2) + '%;animation-duration:' + (5 + (i * 5 % 6)) + 's;animation-delay:-' + (i * 1.3 % 9).toFixed(1) + 's"><b style="width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + (3 + i % 3) + 's;opacity:' + (0.6 + (i % 4) * 0.1).toFixed(2) + ';background:#fff"></b></i>'; }
    return '<div class="xm-sn">' + h + '</div>';
  }
  function xmSnow() { var old = document.querySelector("body > .xm-snow"); if (old) old.remove(); }
  function xmApply() { xmDeco(); xmSnow(); }
  (function () {
    if (!xmSeason()) return;
    var t = 0, v = document.getElementById("view");
    xmApply();
    if (v) new MutationObserver(function () { if (!t) t = requestAnimationFrame(function () { t = 0; xmDeco(); }); }).observe(v, { childList: true, subtree: true });
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-xmoff]"); if (!a) return;
      e.preventDefault();
      try { if (xmOff()) localStorage.removeItem(XM_OFF_K); else localStorage.setItem(XM_OFF_K, "1"); } catch (er) {}
      xmApply(); a.setAttribute("aria-checked", String(!xmOff()));
    });
  })();
