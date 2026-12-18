  /* ---------------- 루틴 */
  /* ---- 요일 옮기기 창 (A안) */
  var KEYS7 = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  function mvIdx(k) { return KEYS7.indexOf(k); }
  function mvDate(k) { var t = new Date(), off = mvIdx(k) - (t.getDay() + 6) % 7; return ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate() + off)); }
  function mvDid(k) { var dk = mvDate(k); return attLoad().indexOf(dk) >= 0 || !!(LG && LG.d && LG.d[dk] && LG.d[dk].length); }
  function mvMissed(k) {   /* 이번 주 지난 날 · 운동하는 날인데 출석도 ✓도 없고 아직 안 옮긴 날 */
    if (ROT || mvIdx(k) < 0 || mvIdx(k) >= mvIdx(todayKey())) return false;
    var d = dayByKey(k); return !!(d && !d.rest && !d.pick && !d.cardio_only && !mvMap()[k] && !mvDid(k));
  }
  function mvSave(m) {
    mvGet(); var clean = {}; for (var k in m) if (m[k]) clean[k] = m[k];
    MV = { w: wkMon(), m: clean, at: Date.now() };
    try { localStorage.setItem(MV_LS, JSON.stringify(MV)); } catch (e) {}
    if (ATT_API) rtPost({ a: "kv_set", k: "mw:" + SLUG + ":mv", v: MV }).catch(function () {});
    rerender();
  }
  function mvServer(kv) {
    mvGet(); var v = kv && kv["mw:" + SLUG + ":mv"] || null;
    if (!v || (MV && (MV.at || 0) >= (v.at || 0))) return;
    MV = v; try { localStorage.setItem(MV_LS, JSON.stringify(v)); } catch (e) {}
    if (/^#(routine|home)?$|^#routine/.test(location.hash || "#home")) rerender();
  }
  function mvName(k) { var d = dayByKeyRaw(k); return DAY_KO[k] + "요일 " + (d && !d.rest ? d.part : "휴식"); }
  /* 2026-11-16 장동욱 "요일 아이콘 꾹 눌러서 다음 날로 쉽게 옮기게, 옮기기가 안 되는 것 같아" — 오늘·앞으로 올 날도 꾹 → 하루 미루기 / 다음 날과 바꾸기 / 건너뛰기 */
  function mvEff(m, q) { var src = m[q] || q; if (src === "-") return "-"; var d = dayByKeyRaw(src); return (!d || d.rest || d.pick) ? "-" : src; }
  function mvClean(m) { for (var q in m) { var r = dayByKeyRaw(q); if (m[q] === q || (m[q] === "-" && (!r || r.rest))) delete m[q]; } return m; }
  function mvPush(m, k) {   /* k 운동을 다음 날로 — 뒤 운동도 첫 쉬는 날까지 한 칸씩. 일요일을 넘기면 넘친 운동 키를 돌려줌 */
    var carry = mvEff(m, k); m[k] = "-";
    for (var j = mvIdx(k) + 1; j < 7; j++) { var q = KEYS7[j], nx = mvEff(m, q); m[q] = carry; if (nx === "-") return null; carry = nx; }
    return carry;
  }
  function mvPart(src) { var d = dayByKeyRaw(src); return d ? d.part : ""; }
  function mvSheet(k) {   /* 2026-11-16 장동욱 "원하는 요일로 옮길 수 있게 자유도 높이자 — 월요일을 금요일로 등, 주마다 초기화, 간단한 안내말"
       운동 날 꾹 → 이번 주 남은 요일 칸 중 골라서 옮김(쉬는 날이면 그대로 들어가고, 운동 있는 날이면 서로 바꿈)
       쉬는 날(오늘·앞날) 꾹 → 이번 주 운동 중 하나를 그날로 가져옴. 옮긴 건 이번 주만, 월요일이면 원래 루틴 */
    if (ROT || RT_EDIT || DEMO || mvIdx(k) < 0) return;
    var T = todayKey(), it = mvIdx(T), ik = mvIdx(k), m = {}, cur = mvMap(), x;
    for (x in cur) m[x] = cur[x];
    var ek = mvEff(cur, k), raw = dayByKeyRaw(k), past = ik < it, who = k === T ? "오늘" : DAY_KO[k] + "요일";
    var grid = [], opts = [], title, sub, note;
    function dn(q) { return DAY_KO[q] + (q === T ? "(오늘)" : ""); }
    if (ek !== "-" && (!past || mvMissed(k))) {
      title = who + " " + mvPart(ek) + ", 어디로 옮길까요?";
      sub = "옮길 요일을 누르세요 · 쉬는 날이면 그대로 들어가고, 운동 있는 날이면 서로 바꿔요";
      KEYS7.forEach(function (q, iq) {
        if (iq < it || q === k) return;
        var eq = mvEff(cur, q), pk = (dayByKeyRaw(q) || {}).pick;
        grid.push({ d: dn(q), p: eq === "-" ? (pk ? "골라서 하는 날" : "쉬는 날") : mvPart(eq), act: eq === "-" ? "여기로" : (past ? "바꾸면 " + mvPart(eq) + " 건너뜀" : "서로 바꿈"), free: eq === "-",
          go: function () { m[q] = ek; m[k] = (eq === "-" || past) ? "-" : eq;
            return eq === "-" ? mvPart(ek) + " 운동을 " + DAY_KO[q] + "요일로 옮겼어요" : who + "과 " + DAY_KO[q] + "요일 운동을 바꿨어요"; } });
      });
      opts.push({ t: "이번 주는 건너뛰기", s: "다음 주 " + DAY_KO[k] + "요일에 다시 해요", go: function () { m[k] = "-"; return who + " " + mvPart(ek) + " 운동은 이번 주 건너뛰었어요"; } });
    } else if (ek === "-" && !past && !(raw && raw.pick && !cur[k])) {
      title = who + " 어떤 운동 할까요?"; sub = "이번 주 운동 중 하나를 " + (k === T ? "오늘" : DAY_KO[k] + "요일") + "로 가져와요";
      var list = KEYS7.filter(function (q) { return q !== k && mvEff(cur, q) !== "-"; });
      list.sort(function (a2, b2) { return (mvMissed(b2) ? 1 : 0) - (mvMissed(a2) ? 1 : 0); });
      list.forEach(function (q) {
        var eq = mvEff(cur, q), qp = mvIdx(q) < it, done = qp && mvDid(q), miss = mvMissed(q);
        grid.push({ d: dn(q), p: mvPart(eq), act: miss ? "못 한 날" : qp ? (done ? "한 번 더" : "지난 날") : "가져오기", free: miss,
          go: function () { m[k] = eq; if (!done) m[q] = "-"; return DAY_KO[q] + "요일 " + mvPart(eq) + " 운동을 " + (k === T ? "오늘" : DAY_KO[k] + "요일") + "로 가져왔어요"; } });
      });
      if (!grid.length) { attToast("이번 주에 가져올 운동이 없어요"); return; }
    } else if (Object.keys(cur).length) {
      title = "옮긴 운동 되돌리기"; sub = past ? "지난 날은 옮길 수 없어요 · 이번 주에 옮긴 걸 원래대로 돌릴 수 있어요" : "이번 주에 옮긴 요일을 원래 루틴으로 돌려요";
    } else { attToast(past ? "지난 날은 옮길 수 없어요" : "이 날은 옮길 운동이 없어요"); return; }
    if (Object.keys(cur).length) opts.push({ t: "이번 주 옮긴 것 모두 되돌리기", s: "원래 루틴으로 · 월요일이면 어차피 원래대로 돌아와요", go: function () { m = {}; return "원래 루틴으로 되돌렸어요"; } });
    var body = '<p class="rts-note">' + esc(sub) + '</p>' +
      (grid.length ? '<div class="mv-days">' + grid.map(function (g, i) {
        return '<button type="button" class="mv-day' + (g.free ? ' free' : '') + '" data-g="' + i + '"><b>' + esc(g.d) + '</b><span>' + esc(g.p) + '</span><small>' + esc(g.act) + '</small></button>';
      }).join("") + '</div>' : '') +
      (opts.length ? '<div class="mv-opts">' + opts.map(function (o, i) {
        return '<button type="button" class="mv-opt" data-i="' + i + '"><b>' + esc(o.t) + '</b><small>' + esc(o.s) + '</small></button>';
      }).join("") + '</div>' : '') + '<p class="rts-note">옮긴 건 이번 주에만 · 다음 주 월요일이면 원래 루틴으로 돌아와요</p>';
    var sh = rtSheet(title, body, function () {}, false);
    sh.addEventListener("click", function (e) {
      var g = e.target.closest(".mv-day"), b = e.target.closest(".mv-opt"); if (!g && !b) return;
      var msg = g ? grid[+g.getAttribute("data-g")].go() : opts[+b.getAttribute("data-i")].go();
      sh.close(); mvSave(mvClean(m)); attToast(msg);
    });
  }
  (function () {   /* 요일 칸 꾹 누르기 (0.55초) */
    var tm = 0, fired = 0, x0 = 0, y0 = 0, tile = null;
    function stop() { clearTimeout(tm); if (tile) tile.classList.remove("holding"); tile = null; }
    document.addEventListener("pointerdown", function (e) {
      var t = e.target.closest && e.target.closest(".wk-cmp a.day-tile");
      if (!t || ROT || RT_EDIT || DEMO) return;
      var k = (t.getAttribute("href") || "").replace("#routine-", "");
      x0 = e.clientX; y0 = e.clientY; tile = t; t.classList.add("holding");
      tm = setTimeout(function () { stop(); fired = Date.now(); try { navigator.vibrate && navigator.vibrate(15); } catch (x) {} mvSheet(k); }, 550);
    });
    document.addEventListener("pointermove", function (e) { if (tile && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); });
    ["pointerup", "pointercancel"].forEach(function (ev) { document.addEventListener(ev, function () { stop(); if (sup) { clearTimeout(supT); supT = setTimeout(function () { sup = false; }, 350); } }); });
    document.addEventListener("click", function (e) {
      if (Date.now() - fired < 900 && e.target.closest && e.target.closest(".wk-cmp a.day-tile")) { e.preventDefault(); e.stopPropagation(); }
      var g = e.target.closest && e.target.closest(".mv-go"); if (g) mvSheet(g.getAttribute("data-mvk"));
    }, true);
    document.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest(".wk-cmp a.day-tile")) e.preventDefault(); });
  })();
  function renderRoutine(sel) {
    var R = M.routine;
    if (!R) return wkSeg("routine") + (MEM_EDIT ? '<div class="rtbar mem"><div><b>내 루틴, 내가 만들 수 있어요</b><span>선생님이 열어 줬어요 · 요일마다 종목을 골라 보세요</span></div><button type="button" class="rtb fill" data-rt="create">✎ 내 루틴 만들기</button></div>' : CAN_EDIT ? rtPermBar() + '<div class="rtbar"><div><b>선생님만 보여요</b><span>여기서 바로 루틴을 만들 수 있어요</span></div><div class="rtbar-b"><button type="button" class="rtb" data-rt="createcopy">다른 회원 루틴 복사</button><button type="button" class="rtb fill" data-rt="create">✎ 새 루틴 만들기</button></div></div>' : '') +
      '<section>' + head("", "주간 루틴", "") + '<div class="panel empty"><h3>루틴이 아직 없어요</h3><p>선생님이 곧 올려드릴게요</p>' + clsBtn(todayKey(), "pe") + '</div></section>' + remember();
    var tk = todayKey(), ED = !!RT_EDIT;
    document.documentElement.classList.toggle("rt-editing", ED);   /* 고치는 중엔 펌핑이 버튼이 저장 버튼을 가려서 숨김 (2026-11-27) */
    sel = sel || tk;
    view.setAttribute("data-day", sel);
    var h = wkSeg("routine") + rtTopBar() + '<div class="hero"><div class="hero-main split"><div class="hero-l">' +
      '<div class="eyebrow">' + (ROT ? 'ROTATION ROUTINE <b>· 순환 루틴 ' : 'WEEKLY ROUTINE <b>· 주간 루틴 ') + esc(R.version) + '</b></div><h1>' + esc(R.title) + '</h1>' +
      '<div class="who"><strong>' + esc(M.name) + ' 회원님</strong><span>' + esc(R.updated) + ' 업데이트</span></div></div>' +
      '<div class="hero-r"><div class="eyebrow">이번 주 계획</div><ul class="dots small">' +
      R.plan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul></div></div>' +
      '<div class="keypoint"><small>KEY POINT</small><p>' + esc(R.key_point) + '</p></div></div>';
    var W2 = WK2 && !ED;   /* 2026-11-27 운동 탭 리메이크(시험 중) */
    if (WK2 && ED) h = wkSeg("routine") + '<div class="w2-top"><h1>루틴 고치기</h1><span>' + esc(R.title) + ' · ' + esc(R.version) + '</span></div>' + rtTopBar();
    if (W2) h = wkSeg("routine") + '<div class="w2-top"><h1>운동</h1><span>' + esc(R.title) + ' · ' + esc(R.version) + '</span></div>' + rtTopBar();

    /* 2026-11-14 장동욱 "1·2 항목 합치기, 종목은 스크롤 없이 한눈에": 일주일 줄을 그날 운동 칸 안 맨 위로, 종목 카드는 작게(.ex-list.cmp) */
    var d = dayByKey(sel);
    h += '<section id="day"' + (W2 ? ' class="w2"' : '') + '>' + (W2 && d && d.items && !d.rest && !d.cardio_only && !d.pick ? '' : head(W2 ? "" : "01", dayName(sel) + " " + (d ? d.part : "휴식"), sel === tk ? (ROT ? "오늘 할 차례" : "오늘") : (d && !d.rest ? d.en : ""),
      ED && d && !d.rest ? '<button type="button" class="rtb sm" data-rt="day">✎ 이날 정보</button>' : ''));
    h += '<div class="week wk-cmp" role="tablist">';
    if (ROT) {
      rotKeys().forEach(function (k) {
        var d = dayByKey(k);
        h += '<a class="day-tile' + (k === tk ? " today" : "") + (ED ? ' rtdk' : '') + '" data-dk="' + k + '" href="#routine-' + k + '" role="tab" aria-current="' + (k === sel) + '"><b class="rot"><small>DAY</small>' + k.slice(1) + '</b>' +
          img(dayIcon(d), "wk-ic", true) + '<span>' + esc(d.part) + '</span></a>';
      });
      if (rotKeys().length < 7) h += '<div class="day-tile rest"><b class="rot"><small>OFF</small>휴</b>' + img("rest", "wk-ic") + '<span>근무표 따라</span></div>';
    } else
    ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].forEach(function (k) {
      var d = dayByKey(k), mvs = mvMap()[k];
      var cls = "day-tile" + (!d || d.rest ? " rest" : "") + (k === tk ? " today" : "") + (!ED && mvMissed(k) ? " missed" : "");
      h += '<a class="' + cls + (ED ? ' rtdk' : '') + '" data-dk="' + k + '" href="#routine-' + k + '" role="tab" aria-current="' + (k === sel) + '"><b>' + DAY_KO[k] + '</b>' +
        img(dayIcon(d), "wk-ic", true) + '<span>' +
        esc(d ? d.part : "휴식") + '</span>' + (ED || !mvs ? '' : '<em class="mv-tag' + (mvs === "-" ? ' off' : '') + '">' + (mvs === "-" ? '옮김' : DAY_KO[mvs] + '에서') + '</em>') + '</a>';
    });
    h += '</div>';
    var mvh = "";
    if (!ROT && !ED && !DEMO) {
      var td0 = dayByKey(tk), anyMiss = ["mon", "tue", "wed", "thu", "fri", "sat"].some(mvMissed), anyMv = Object.keys(mvMap()).length;
      mvh = '<p class="mv-hint">' + (anyMiss ? '못 나온 날 칸을 <b>꾹</b> 누르면 이번 주 안에서 옮길 수 있어요' :
        (!td0 || td0.rest) ? '쉬는 날인데 나왔다면 <b>오늘 칸을 꾹</b> 눌러 운동을 골라요' : anyMv ? '이번 주에 옮긴 운동이 있어요 · 칸을 꾹 누르면 더 옮기거나 되돌려요' :
        '요일 칸을 <b>꾹</b> 누르면 원하는 요일로 옮길 수 있어요 · 매주 월요일 원래대로') + '</p>';
      if (!W2) h += mvh;   /* 2026-12-07 개편 2단계: 운동 탭에서는 종목 아래 카드로 */
    }
    if (!d || d.rest) {
      h += '<div class="rest-card"><b>' + (d && d.mvSkip ? '이번 주는 옮겼어요' : '쉬는 날') + '</b>' + (d && d.mvSkip ? '다른 날로 옮긴 운동이에요' : '푹 쉬고 잘 먹기! 근육은 쉬는 동안 자라요') +
        (!ED && !ROT && !DEMO && sel === tk ? '<button type="button" class="btn fill mv-go" data-mvk="' + tk + '">오늘 나왔어요 · 운동 고르기</button>' : '') + '</div>';
      if (ED && !ROT) h += '<button type="button" class="rtadd" data-rt="work">+ 이날 운동 넣기</button>';
      else if (!ED && sel === tk) h += clsBtn(sel, "pe");
    } else if (d.cardio_only) {
      if (!ED && sel === tk) h += clsBtn(sel, "pe");
      h += '<div class="ex-list"><div class="ex cardio"><div class="ex-top"><span class="ex-ic">' + img("treadmill") + '</span><div><h3>유산소만 ' + d.cardio_only + '분</h3>' +
        '<div class="tip">' + esc(R.cardio ? R.cardio.options : "") + '</div></div></div></div></div>' +
        '<p class="note">' + esc(d.note || "웨이트 없이 유산소만 하는 날이에요") + '</p>';
    } else if (d.pick) {
      h += '<p class="note" style="margin:0 0 12px">' + esc(d.note || "이번 주에 아쉬웠던 부위 하나를 골라 그 요일 루틴 그대로 해요") + '</p>' + pickList(d) +
        (d.cardio && R.cardio ? '<div class="ex-list" style="margin-top:12px"><div class="ex cardio"><div class="ex-top"><span class="ex-ic">' + img("treadmill") + '</span><div><h3>마무리 유산소 ' + R.cardio.minutes + '분</h3><div class="tip">' + esc(R.cardio.options) + '</div></div></div></div></div>' : '');
    } else if (W2) {
      h += w2List(d, sel, chkDate(sel), tk);
    } else if (WK2 && ED) {
      h += w2EditList(d, sel);
    } else {
      h += '<div class="flow1"><span><b>①</b> 스트레칭 10분</span><i>›</i><span><b>②</b> 웨이트 ' + d.items.length + '종목</span><i>›</i><span><b>③</b> 유산소 ' + (d.cardio && R.cardio ? R.cardio.minutes + '분' : '없음') + '</span></div>';
      var ckD = ED ? null : chkDate(sel);
      h += '<div class="ex-list cmp' + (ckD ? ' ck' : '') + '">' + d.items.map(function (it, i) {
        var main = it.tag === "메인";
        var sets = it.sets.map(function (s, j) {
          var reps = typeof s[0] === "string" ? esc(s[0]) : s[0] + '<i>회</i>';   /* "30초" 같은 글자도 됨 */
          var kg = s[1] == null ? (isCardio(it.name) ? '유산소' : '맨몸') : s[1] + 'kg';                              /* null = 맨몸 */
          return '<div class="set"><small>' + (j + 1) + '세트</small><b>' + reps + '</b><i>' + kg + '</i></div>';
        }).join("");
        var dn = !!ckD && lgDone(it.name, ckD);
        return '<div class="ex' + (main ? ' main' : '') + (it.tag === "워밍업" ? ' t-warm' : it.tag === "선행" ? ' t-pre' : '') + (dn ? ' done' : '') + (ED ? ' rtdr' : '') + '"' + (ED ? ' data-di="' + i + '"' : ' data-exi="' + i + '" role="button" tabindex="0" aria-label="' + esc(it.name) + ' 자세히 보기"') + '><div class="ex-top"><span class="ex-ic">' + img(iconOf(it)) + '<span class="ex-no">' + (i + 1) + '</span>' +
          (main ? '<span class="main-badge">메인</span>' : '') + '</span><div>' +
          '<h3>' + esc(it.name) + '</h3><div class="meta">' + esc(it.en) + ' ' + tagChip(it.tag) + '</div>' +
          '<div class="tip">' + esc(it.tip) + '</div><div class="sets">' + sets + '</div></div></div>' +
          (itemForm(it) ? '<a class="formlink" href="#form-' + esc(itemForm(it).id) + '">▶ 복습지</a>' : '') +
          (ED ? rtItemCtl(i, d.items.length) : !ckD ? '' : '<button type="button" class="exchk" data-chk="' + i + '" data-date="' + ckD + '" aria-pressed="' + dn + '" aria-label="' + esc(it.name) + ' 끝, 기록에 저장"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></button>') + '</div>';
      }).join("");
      if (ED) h += '<button type="button" class="rtadd" data-rt="add">+ 종목 추가</button>';
      if (d.cardio && R.cardio) {
        h += '<div class="ex cardio"><div class="ex-top"><span class="ex-ic">' + img("treadmill") + '</span><div><h3>마무리 유산소 ' + R.cardio.minutes + '분</h3>' +
          '<div class="tip">' + esc(R.cardio.options) + '</div></div></div></div>';
      }
      h += '</div>' + (R.note ? '<p class="note">' + esc(R.note) + '</p>' : '');
    }
    if (W2) h += mvh;
    h += '</section>';
    /* 근육 지도는 2026-11-14 기록 탭으로 옮김 */
    return h + remember();
  }

  /* ---- 종목 자세히 보기 (2026-11-14 장동욱 "종목을 누르면 더 정확하게 + 루틴이랑 복습지를 한번에 합쳐서 부드럽게")
     루틴 종목 카드를 누르면 아래에서 창이 올라옴: 큰 움직이는 아이콘·세트표·선생님 팁 + (연결된 복습지가 있으면) 영상·KEY POINT·O/X → "복습지 전체 보기" */
  function exSheet(it, no) {
    var f = itemForm(it), D = f ? f.dir : "";
    var sets = it.sets.map(function (s, j) {
      var reps = typeof s[0] === "string" ? esc(s[0]) : s[0] + '<small>회</small>';
      return '<div class="xs-set"><span>' + (j + 1) + '세트</span><b>' + reps + '</b><em>' + (s[1] == null ? (isCardio(it.name) ? '유산소' : '맨몸') : s[1] + '<small>kg</small>') + '</em></div>';
    }).join("");
    var h = '<div class="xs-grab" aria-hidden="true"></div><button type="button" class="xs-x" data-xclose aria-label="닫기">×</button>' +
      '<div class="xs-head"><span class="xs-ic' + (it.tag === "메인" ? ' main' : '') + '">' + img(iconOf(it)) + '</span><div>' +
      '<small>' + no + '번째 종목' + (it.tag ? ' · ' + esc(it.tag) : '') + '</small><h2>' + esc(it.name) + '</h2><div class="xs-en">' + esc(it.en || "") + '</div></div></div>' +
      '<div class="xs-sets' + (it.sets.length >= 5 ? ' many' : '') + '">' + sets + '</div>' +
      (it.tip ? '<div class="xs-tip"><b>선생님 팁</b>' + esc(it.tip) + '</div>' : '');
    if (f) {
      h += '<div class="xs-form"><div class="xs-fh"><b>자세 복습지</b><span>' + esc(f.date) + ' 수업</span></div>' +
        '<div class="xs-vid"><video poster="' + esc(D) + 'poster.jpg" src="' + esc(D) + 'form.mp4" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="metadata"></video></div>' +
        '<div class="xs-kp"><small>KEY POINT</small>' + esc(f.key_point) + '</div>' +
        '<div class="xs-ox"><div class="o"><b>이렇게</b><ul>' + f.do.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></div>' +
        '<div class="x"><b>이건 피하기</b><ul>' + f.dont.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></div></div>' +
        '<a class="xs-go" href="#form-' + esc(f.id) + '" data-xgo>자극 부위 · 동작 3단계까지 전체 보기 →</a></div>';
    }
    var bg = document.createElement("div");
    bg.className = "xsheet-bg";
    bg.innerHTML = '<div class="xsheet" role="dialog" aria-modal="true" aria-label="' + esc(it.name) + '">' + h + '</div>';
    document.body.appendChild(bg);
    document.documentElement.classList.add("rts-open");
    var sh = bg.firstChild;
    requestAnimationFrame(function () { bg.classList.add("on"); });
    var v = sh.querySelector("video"); if (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    function close(nav) {
      if (bg.classList.contains("off")) return;
      if (v) try { v.pause(); } catch (e) {}
      bg.classList.add("off"); bg.classList.remove("on");
      setTimeout(function () { bg.remove(); if (!document.querySelector(".rtsheet-bg, .xsheet-bg")) document.documentElement.classList.remove("rts-open"); }, nav ? 0 : 280);
    }
    bg.addEventListener("click", function (e) {
      if (e.target === bg || e.target.closest("[data-xclose]")) close();
      else if (e.target.closest("[data-xgo]")) close(true);
    });
    /* 위쪽(손잡이·제목)을 끌어내리면 닫힘 */
    var y0 = null, dy = 0;
    sh.addEventListener("touchstart", function (e) { if (sh.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
    sh.addEventListener("touchmove", function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { sh.style.transition = "none"; sh.style.transform = "translateY(" + dy + "px)"; } }, { passive: true });
    sh.addEventListener("touchend", function () { if (y0 == null) return; y0 = null; sh.style.transition = ""; sh.style.transform = ""; if (dy > 90) close(); });
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest(".ex-list.cmp .ex[data-exi]");
    if (!c || e.target.closest("a, button")) return;
    var d = dayByKey(view.getAttribute("data-day")), it = d && d.items && d.items[+c.getAttribute("data-exi")];
    if (it) exSheet(it, +c.getAttribute("data-exi") + 1);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".ex-list.cmp .ex[data-exi]")) { e.preventDefault(); e.target.click(); }
  });

  /* ===== 운동 탭 리메이크 WK2 (2026-11-27 장동욱 "운동 항목 대 리메이크 — 종목 중심 통합(C) + 오늘 운동 모드(A) + 가벼운 기록(B) + 영상 컷 타일(D), 무게·횟수는 회원도 수정")
     시험 중: assets/site.js wk2: true 또는 주소 ?wk2=1 일 때만 보임. 꺼져 있으면 예전 운동 탭 그대로.
     - 종목 카드(.w2c): 영상 컷 타일(복습지 poster.jpg, 없으면 번호) + 처방 한 줄 + 지난 기록. 누르면 종목 한 곳에 화면(w2Detail)
     - 회원 무게·횟수 수정: 창고 mw:<주소>:rx = { o: {"요일|종목": {b: 선생님 처방 표시, s: [[횟수, kg]…], at}}, at } — 선생님이 그 종목 처방을 바꾸면(b가 달라지면) 저절로 꺼짐. 종목·순서는 못 바꿈
     - 오늘 운동 모드(w2Session): 세트 ✓ + 쉬는 시간 → 종목 끝나면 예전 기록(lgToggle)에 그대로 저장 → 끝 화면(요약·최고 기록·몸 상태 mw:<주소>:feel = {d:{날짜:1 가벼움|2 딱 좋음|3 힘듦}, at}) */
  var WK2 = !!SITE.wk2 || /[?&]wk2=1/.test(location.search);
  try { if (/[?&]wk2=1/.test(location.search)) sessionStorage.setItem("ptnote:wk2", "1"); else if (/[?&]wk2=0/.test(location.search)) { sessionStorage.removeItem("ptnote:wk2"); WK2 = !!SITE.wk2; } else if (sessionStorage.getItem("ptnote:wk2")) WK2 = true; } catch (e) {}
  var RX_LS = "ptnote:" + SLUG + ":rx", RX = null, RX_PEND = false, RX_T = 0;
  try { RX = JSON.parse(localStorage.getItem(RX_LS) || "null"); RX_PEND = !!(RX && RX.pend); } catch (e) {}
  var FL_LS = "ptnote:" + SLUG + ":feel", FL = null;
  try { FL = JSON.parse(localStorage.getItem(FL_LS) || "null"); } catch (e) {}
  function rxKey(it) {
    var days = (M.routine && M.routine.days) || [];
    for (var i = 0; i < days.length; i++) if ((days[i].items || []).indexOf(it) >= 0) return (ROT ? "d" + (i + 1) : KO_KEY[days[i].day] || i) + "|" + it.name;
    return "|" + it.name;
  }
  function rxSig(sets) { return (sets || []).map(function (s) { return s[0] + "," + (s[1] == null ? "" : s[1]); }).join(";"); }
  function rxHit(it) {
    if (!it || !it.sets || !RX || !RX.o) return null;
    var o = RX.o[rxKey(it)];
    return o && o.b === rxSig(it.sets) && Array.isArray(o.s) && o.s.length === it.sets.length ? o : null;
  }
  function rxOf(it) { var o = rxHit(it); return o ? o.s : (it && it.sets) || []; }
  function rxPush() {
    clearTimeout(RX_T);
    RX_T = setTimeout(function () {
      if (!ATT_API || !RX) return;
      rtPost({ a: "kv_set", k: "mw:" + SLUG + ":rx", v: { o: RX.o, at: RX.at } }).then(function (j) {
        if (j && j.ok) { RX_PEND = false; delete RX.pend; try { localStorage.setItem(RX_LS, JSON.stringify(RX)); } catch (e) {} }
      }).catch(function () {});
    }, 700);
  }
  function rxSet(it, sets) {   /* sets = null 이면 선생님 처방으로 되돌림 */
    if (!RX || typeof RX !== "object") RX = { o: {}, at: 0 };
    RX.o = RX.o || {};
    /* 선생님이 처방을 바꿔서 더는 안 맞는 예전 수정은 같이 치움 */
    var live = {};
    ((M.routine && M.routine.days) || []).forEach(function (d) { (d.items || []).forEach(function (x) { if (rxHit(x)) live[rxKey(x)] = RX.o[rxKey(x)]; }); });
    RX.o = live;
    var k = rxKey(it);
    if (!sets || rxSig(sets) === rxSig(it.sets)) delete RX.o[k];
    else RX.o[k] = { b: rxSig(it.sets), s: sets, at: Date.now() };
    RX.at = Date.now(); RX.pend = 1; RX_PEND = true;
    try { localStorage.setItem(RX_LS, JSON.stringify(RX)); } catch (e) {}
    rxPush();
  }
  function rxServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":rx"] || null;
    if (RX_PEND && RX && (!v || (RX.at || 0) >= (v.at || 0))) { rxPush(); return; }
    if (!v || (RX && (RX.at || 0) >= (v.at || 0))) return;
    RX = v; RX_PEND = false;
    try { localStorage.setItem(RX_LS, JSON.stringify(v)); } catch (e) {}
    if (WK2 && /^#routine/.test(location.hash) && !document.querySelector(".w2ov")) rerender();
  }
  function flServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":feel"] || null;
    if (!v || (FL && (FL.at || 0) >= (v.at || 0))) return;
    FL = v; try { localStorage.setItem(FL_LS, JSON.stringify(v)); } catch (e) {}
  }
  var W2_FEEL = ["", "가벼웠어요", "딱 좋았어요", "힘들었어요"];
  function flSet(date, n) {
    if (!FL || typeof FL !== "object") FL = { d: {}, at: 0 };
    FL.d = FL.d || {}; FL.d[date] = n; FL.at = Date.now();
    var ds = Object.keys(FL.d).sort(); while (ds.length > 40) delete FL.d[ds.shift()];
    try { localStorage.setItem(FL_LS, JSON.stringify(FL)); } catch (e) {}
    if (ATT_API) rtPost({ a: "kv_set", k: "mw:" + SLUG + ":feel", v: FL }).catch(function () {});
  }
  function w2Hist(name) {
    var out = [];
    if (LG && LG.d) Object.keys(LG.d).sort().forEach(function (k) { LG.d[k].forEach(function (x) { if (x[0] === name) out.push([k, x[1], x[2]]); }); });
    return out;
  }
  function w2Last(name, before) { var h = w2Hist(name).filter(function (x) { return x[0] < before; }); return h.length ? h[h.length - 1] : null; }
  function w2Top(sets) { var kg = 0; (sets || []).forEach(function (s) { if (s[1] != null && +s[1] > kg) kg = +s[1]; }); return kg; }
  function w2Rx(it) {
    var s = rxOf(it), n = s.length; if (!n) return "";
    var r0 = s[0][0], r1 = s[n - 1][0], k0 = s[0][1], k1 = s[n - 1][1];
    var sameR = s.every(function (x) { return x[0] === r0; }), sameK = s.every(function (x) { return x[1] === k0; });
    var u = function (x) { return typeof x === "string" ? x : x + "회"; };
    var rs = sameR ? u(r0) : (typeof r0 === "string" ? r0 : r0) + "→" + u(r1);
    var ks = k0 == null && k1 == null ? (isCardio(it.name) ? "유산소" : "맨몸") : sameK ? k0 + "kg" : (k0 == null ? 0 : k0) + "→" + k1 + "kg";
    return n + "세트 · " + rs + " · " + ks;
  }
  /* 2026-11-28 장동욱 "루틴 종목 아이콘을 영상으로 볼지 아이콘으로 볼지 선택 토글 + 움직이는 아이콘 다 부활" — 종목 목록 제목줄 [영상|아이콘](.w2-tg),
     기기마다 저장 ptnote:<주소>:w2tile ("vid" 기본 · "ico"). 아이콘은 이제 멈춘 그림 말고 움직이는 SVG */
  var W2T_K = "ptnote:" + RT_SLUG + ":w2tile";
  function w2TMode() { try { return localStorage.getItem(W2T_K) === "ico" ? "ico" : "vid"; } catch (e) { return "vid"; } }
  function w2TToggle() { var m = w2TMode(); return '<span class="w2-tg" role="group" aria-label="종목 그림 보기">' + [["vid", "영상"], ["ico", "아이콘"]].map(function (x) { return '<button type="button" data-w2tile="' + x[0] + '" aria-pressed="' + (m === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</span>'; }
  function w2Tile(it, i) {
    var f = w2TMode() === "vid" ? itemForm(it) : null;
    return '<span class="w2t' + (f ? ' vid' : ' ico') + '"' + (f ? ' style="background-image:url(\'' + esc(f.dir) + 'poster.jpg\')"' : '') + '><b>' + (i + 1) + '</b>' +
      (f ? '<i aria-hidden="true"></i>' : img(iconOf(it), "icn")) + '</span>';
  }
  function w2List(d, sel, ckD, tk) {
    var its = d.items, R = M.routine, today = ymd(new Date());
    var nd = ckD ? its.filter(function (it) { return lgDone(it.name, ckD); }).length : 0, ns = 0, nxt = -1;
    its.forEach(function (it, i) { ns += it.sets.length; if (ckD && nxt < 0 && !lgDone(it.name, ckD)) nxt = i; });
    var all = !!ckD && nd >= its.length, card = d.cardio && R.cardio ? R.cardio.minutes : 0;
    var nEd = its.filter(function (it) { return rxHit(it); }).length, fl = ckD && FL && FL.d && FL.d[ckD];
    var h = '<div class="hero w2-hero"><div class="w2-ht"><div><small>' + (sel === tk ? (ROT ? '오늘 할 차례 · ' : '오늘 · ') : '') + esc(dayName(sel)) + (d.mvFrom ? ' · ' + DAY_KO[d.mvFrom] + '요일에서 옮김' : '') + '</small><h2>' + esc(d.part) + ' · ' + its.length + '종목</h2>' +
      '<p>' + ns + '세트' + (card ? ' · 유산소 ' + card + '분' : '') + '</p></div>' +
      (ckD ? '<div class="w2-hn"><b>' + nd + '<i> / ' + its.length + '</i></b><span>완료</span></div>' : '') + '</div>' +
      (ckD ? '<div class="w2-bar"><i style="width:' + Math.round(nd / its.length * 100) + '%"></i></div>' : '') +
      (CLS_OK ? clsBtn(sel, "w2") + (ckD ? '<button type="button" class="w2-go cls-mv" data-w2go="' + (all ? 'done' : 'run') + '"><i>회원님 화면</i>' + (all ? '오늘 운동 요약 보기' : nd ? '▶ 이어서 운동하기' : '▶ 운동 시작하기') + '</button>' : '') : ckD && !DEMO ? '<button type="button" class="w2-go" data-w2go="' + (all ? 'done' : 'run') + '">' + (all ? '오늘 운동 끝! · 요약 보기' : nd ? '▶ 이어서 운동하기' : '▶ 운동 시작') + '</button>' :
        '<p class="w2-hint">' + (DEMO ? '예시 화면이에요' : '운동 시작은 그날이 되면 열려요 · 종목을 눌러 미리 볼 수 있어요') + '</p>') + '</div>';
    if (R.key_point) h += '<div class="w2-kp"><small>KEY POINT</small><p>' + esc(R.key_point) + '</p></div>';
    if (COACH_MODE && (nEd || fl)) h += '<div class="w2-coach"><b>선생님만 보여요</b>' + (nEd ? '<span>회원님이 무게·횟수를 고친 종목 ' + nEd + '개 (카드에 표시)</span>' : '') + (fl ? '<span>이날 몸 상태: ' + W2_FEEL[fl] + '</span>' : '') + '</div>';
    h += '<div class="w2-lh"><b>' + (sel === tk ? '오늘 종목' : dayName(sel) + ' 종목') + '<small>누르면 자세히</small></b>' + w2TToggle() + '</div><div class="w2-list">';
    h += its.map(function (it, i) {
      var dn = !!ckD && lgDone(it.name, ckD), last = w2Last(it.name, ckD || today), ed = rxHit(it);
      return '<div class="w2c' + (dn ? ' done' : '') + (i === nxt && nd ? ' next' : '') + (it.tag === "메인" ? ' main' : '') + '" data-w2i="' + i + '" role="button" tabindex="0" aria-label="' + esc(it.name) + ' 자세히 보기">' + w2Tile(it, i) +
        '<div class="w2b"><h3><span>' + esc(it.name) + '</span>' + tagChip(it.tag) + '</h3><p class="w2rx">' + esc(w2Rx(it)) + (ed ? ' <em>' + (COACH_MODE ? '회원이 고침' : '내가 고침') + '</em>' : '') + '</p>' +
        '<p class="w2l">' + (last && last[1] ? '지난번 ' + lgMd(last[0]) + ' · ' + last[1] + 'kg' : esc(it.tip || "")) + '</p></div>' +
        (ckD ? '<button type="button" class="exchk w2k" data-chk="' + i + '" data-date="' + ckD + '" aria-pressed="' + dn + '" aria-label="' + esc(it.name) + ' 끝, 기록에 저장"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></button>' : '<span class="w2ar" aria-hidden="true">›</span>') + '</div>';
    }).join("");
    if (card) h += '<div class="w2c cardio"><span class="w2t ico">' + img("treadmill", "icn") + '</span><div class="w2b"><h3><span>마무리 유산소 ' + card + '분</span></h3><p class="w2l">' + esc(R.cardio.options || "") + '</p></div></div>';
    h += '</div>' + (R.note ? '<p class="note">' + esc(R.note) + '</p>' : '');
    return h;
  }
  function w2FormsLink() {
    var n = (M.forms || []).length, nNew = (M.forms || []).filter(function (f) { return formNew(f); }).length;
    return n ? '<a class="w2-forms" href="#forms"><b>자세 복습지 모음</b><span>' + (nNew ? '<i class="wk-new">NEW</i> ' : '') + n + '개 ›</span></a>' : '';
  }
  /* ---- 겹쳐 뜨는 화면 */
  function w2Open(cls, html) {
    var ov = document.createElement("div");
    ov.className = "w2ov " + cls; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = html; document.body.appendChild(ov);
    document.documentElement.classList.add("rts-open");
    ov.classList.add("intro"); void ov.offsetWidth;
    requestAnimationFrame(function () { ov.classList.add("on"); });
    setTimeout(function () { ov.classList.remove("intro"); }, 950);
    return ov;
  }
  function w2Close(ov, cb) {
    if (!ov || ov.w2off) return; ov.w2off = 1;
    if (ov.w2tm) clearInterval(ov.w2tm);
    Array.prototype.forEach.call(ov.querySelectorAll("video"), function (v) { try { v.pause(); } catch (e) {} });
    ov.classList.remove("on");
    setTimeout(function () { ov.remove(); if (!document.querySelector(".rtsheet-bg, .xsheet-bg, .w2ov")) document.documentElement.classList.remove("rts-open"); if (cb) cb(); }, 360);
  }
  window.addEventListener("hashchange", function () { Array.prototype.forEach.call(document.querySelectorAll(".w2ov"), function (o) { w2Close(o); }); });
  function w2Step(it) {
    var ks = it.sets.map(function (s) { return s[1]; }).filter(function (k) { return k != null; });
    if (!ks.length) return 0;
    if (ks.some(function (k) { return k % 1; })) return ks.every(function (k) { return (k * 2) % 5 === 0; }) ? 2.5 : .5;
    return ks.every(function (k) { return k % 5 === 0; }) ? 5 : ks.every(function (k) { return k % 2 === 0; }) ? 2 : 1;
  }
  function w2Video(f, vi) {
    var D = f.dir, vs = f.views && f.views.length ? f.views : [{ label: "", file: "form" }], v = vs[vi] || vs[0];
    return '<div class="w2-vid"><video poster="' + esc(D) + 'poster.jpg" src="' + esc(D) + esc(v.file) + '.mp4" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="metadata"></video>' +
      (vs.length > 1 ? '<div class="w2-ang">' + vs.map(function (x, j) { return '<button type="button" data-w2v="' + j + '" aria-pressed="' + (j === vi) + '">' + esc(x.label) + '</button>'; }).join("") + '</div>' : '') +
      '<a class="w2-full" href="#form-' + esc(f.id) + '">복습지 전체 보기</a></div>';
  }
  function w2Detail(it, no, sel, from) {
    var f = itemForm(it), vi = 0, ES = null, ckD = chkDate(sel), today = ymd(new Date());
    function sets() {
      var cur = rxOf(it), ed = rxHit(it), step = w2Step(it);
      if (ES) return '<div class="w2-edit">' + ES.map(function (s, j) {
        var rOk = typeof s[0] === "number", kOk = s[1] != null;
        return '<div class="w2-er"><span>' + (j + 1) + '세트</span>' +
          '<div class="w2-st">' + (rOk ? '<button type="button" data-w2e="r-' + j + '" aria-label="횟수 줄이기">−</button><b>' + s[0] + '<small>회</small></b><button type="button" data-w2e="r+' + j + '" aria-label="횟수 늘리기">+</button>' : '<b>' + esc(s[0]) + '</b>') + '</div>' +
          '<div class="w2-st">' + (kOk ? '<button type="button" data-w2e="k-' + j + '" aria-label="무게 줄이기">−</button><b>' + s[1] + '<small>kg</small></b><button type="button" data-w2e="k+' + j + '" aria-label="무게 늘리기">+</button>' : '<b>' + (isCardio(it.name) ? '유산소' : '맨몸') + '</b>') + '</div></div>';
      }).join("") + '<p class="w2-en">무게는 ' + (step || 1) + 'kg씩 바뀌어요 · 종목과 순서는 선생님이 정해요</p>' +
        '<div class="w2-eb"><button type="button" class="w2-b2" data-w2e="cancel">취소</button><button type="button" class="w2-b1" data-w2e="save">저장</button></div></div>';
      return '<div class="w2-sets' + (cur.length >= 5 ? ' many' : '') + (it.tag === "메인" ? ' main' : '') + '">' + cur.map(function (s, j) {
        return '<div><small>' + (j + 1) + '세트</small><b>' + (typeof s[0] === "string" ? esc(s[0]) : s[0] + '<i>회</i>') + '</b><em>' + (s[1] == null ? (isCardio(it.name) ? '유산소' : '맨몸') : s[1] + 'kg') + '</em></div>';
      }).join("") + '</div>' +
        (ed ? '<p class="w2-ed">' + (COACH_MODE ? '회원님이 고친 숫자예요' : '내가 고친 숫자예요') + ' · 선생님 처방 ' + esc(it.sets.map(function (s) { return s[0] + (typeof s[0] === "string" ? "" : "회") + (s[1] == null ? "" : " " + s[1] + "kg"); }).join(" / ")) + '</p>' : '') +
        (DEMO ? '' : '<div class="w2-eb">' + (ed ? '<button type="button" class="w2-b2" data-w2e="reset">선생님 처방으로 되돌리기</button>' : '') + '<button type="button" class="w2-b2" data-w2e="open">무게 · 횟수 고치기</button></div>');
    }
    function hist() {
      var hs = w2Hist(it.name).filter(function (x) { return x[1] > 0; }).slice(-6);
      if (!hs.length) return '<p class="w2-no">아직 기록이 없어요 · 운동을 끝내면 여기에 무게가 쌓여요</p>';
      var mx = Math.max.apply(null, hs.map(function (x) { return x[1]; })), f0 = LG && LG.f && LG.f[it.name], cur = hs[hs.length - 1][1];
      return '<div class="w2-chart">' + hs.map(function (x, j) {
        var p = x[0].split("-");
        return '<div' + (j === hs.length - 1 ? ' class="now"' : '') + '><b>' + x[1] + '</b><i style="height:' + Math.max(8, Math.round(x[1] / mx * 56)) + 'px"></i><small>' + (x[0] === today ? '오늘' : (+p[1]) + '/' + (+p[2])) + '</small></div>';
      }).join("") + '</div>' + (f0 > 0 && cur > f0 ? '<p class="w2-up">처음보다 +' + (Math.round((cur - f0) * 10) / 10) + 'kg</p>' : '');
    }
    function html() {
      var h = '<div class="w2-grab" aria-hidden="true"></div><div class="w2-dh"><button type="button" class="w2-x" data-w2x aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div><h2>' + esc(it.name) + ' ' + tagChip(it.tag) + '</h2><small>' + esc(dayName(sel)) + ' · ' + no + '번째 종목' + (it.en ? ' · ' + esc(it.en) : '') + '</small></div></div><div class="w2-body">';
      h += f ? w2Video(f, vi) : '<div class="w2-novid">' + img(iconOf(it)) + '<p>아직 내 자세 영상이 없어요<br><small>수업 때 찍으면 여기에 내 영상이 들어와요</small></p></div>';
      h += (it.swapFrom ? '<p class="exsw-note">오늘만 바꾼 종목 · 원래 ' + esc(it.swapFrom) + '</p>' : '') + exAltBtn(it.swapFrom || it.name, 1);   /* 2026-11-28 기구 사용 중이에요 */
      h += '<div class="w2-card"><div class="w2-ch"><b>' + (ckD === today ? '오늘 처방' : '처방') + '</b>' + (R0().note ? '<span>' + esc(R0().note) + '</span>' : '') + '</div>' + sets() +
        (it.tip || (f && f.key_point) ? '<div class="w2-tip"><b>선생님 한마디</b>' + esc(f && f.key_point ? f.key_point : it.tip) + '</div>' : '') + '</div>';
      if (f) h += '<div class="w2-card"><div class="w2-ch"><b>자극 부위</b></div><div class="w2-mu"><img src="' + esc(f.dir) + 'anatomy.png" alt="자극 부위 인체 그림" loading="lazy" onerror="this.remove()"><div>' +
        '<p><em class="p">주동근</em>' + esc((f.primary_muscles || []).map(function (m) { return m.name; }).join(" · ") || (f.targets || [])[0] || "") + '</p>' +
        (f.secondary_muscles ? '<p><em>협력근</em>' + esc(f.secondary_muscles) + '</p>' : '') + (f.feel_good ? '<p class="fg">' + esc(f.feel_good) + '</p>' : '') + '</div></div></div>';
      h += '<div class="w2-card"><div class="w2-ch"><b>내 기록</b><span>그날 가장 무거운 세트</span></div>' + hist() + '</div></div>';
      if (CLS_OK && !ES) h += '<div class="w2-foot"><div class="w2-eb">' + (ckD ? '<button type="button" class="w2-b2" data-w2run>회원님 화면으로 시작</button>' : '') + '<button type="button" class="w2-b1" data-cls="' + esc(sel) + '" data-cli="' + (no - 1) + '">수업 모드 · 이 종목부터</button></div></div>';
      else if (ckD && !DEMO && !ES) h += '<div class="w2-foot"><button type="button" class="w2-b1" data-w2run>' + (lgDone(it.name, ckD) ? '이 종목 다시 하기' : '이 종목 시작하기') + '</button></div>';
      return h;
    }
    function R0() { return M.routine || {}; }
    var ov = w2Open("w2d", html());
    function draw() { var y = (ov.querySelector(".w2-body") || {}).scrollTop || 0; ov.innerHTML = html(); var b = ov.querySelector(".w2-body"); if (b) b.scrollTop = y; play(); }
    function play() { var v = ov.querySelector("video"); if (v) try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    play();
    function shut() { w2Close(ov, function () { if (from) from(); else if (/^#routine/.test(location.hash)) rerender(); }); }
    var y0 = null, dy = 0;
    ov.addEventListener("touchstart", function (e) { y0 = e.target.closest(".w2-dh, .w2-grab") ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    ov.addEventListener("touchmove", function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { ov.style.transition = "none"; ov.style.translate = "0 " + dy + "px"; } }, { passive: true });
    ov.addEventListener("touchend", function () { if (y0 == null) return; y0 = null; ov.style.transition = ""; ov.style.translate = ""; if (dy > 90) shut(); });
    ov.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-w2x]")) { shut(); return; }
      var a = t.closest("[data-w2v]"); if (a) { vi = +a.getAttribute("data-w2v"); draw(); return; }
      if (t.closest("[data-w2run]")) { w2Close(ov, function () { w2Session(sel, no - 1); }); return; }
      var b = t.closest("[data-w2e]"); if (!b) return;
      var c = b.getAttribute("data-w2e");
      if (c === "open") ES = rxOf(it).map(function (s) { return [s[0], s[1]]; });
      else if (c === "cancel") ES = null;
      else if (c === "reset") { rxSet(it, null); attToast("선생님 처방으로 되돌렸어요"); }
      else if (c === "save") { rxSet(it, ES); ES = null; attToast(COACH_MODE ? "저장했어요" : "저장했어요 · 선생님도 볼 수 있어요"); }
      else if (ES) {
        var j = +c.slice(2), up = c.charAt(1) === "+", step = w2Step(it) || 1;
        if (c.charAt(0) === "r") ES[j][0] = Math.max(1, Math.min(60, ES[j][0] + (up ? 1 : -1)));
        else { var mxk = Math.max(20, (it.sets[j][1] || 0) * 2 + 10); ES[j][1] = Math.max(0, Math.min(mxk, Math.round((ES[j][1] + (up ? step : -step)) * 10) / 10)); }
      }
      draw();
    });
    return ov;
  }
  /* ---- 오늘 운동 모드 */
  var W2S_KEY = "ptnote:" + SLUG + ":w2s";
  function w2State(date) {
    var s = null; try { s = JSON.parse(localStorage.getItem(W2S_KEY) || "null"); } catch (e) {}
    if (!s || s.date !== date) s = { date: date, t0: Date.now(), c: {} };
    s.c = s.c || {}; return s;
  }
  function w2Keep(s) { try { localStorage.setItem(W2S_KEY, JSON.stringify(s)); } catch (e) {} }
  function w2Session(sel, start) {
    var d = dayByKey(sel), date = chkDate(sel);
    if (!d || !d.items || !d.items.length || !date) return;
    var its = d.items, S = w2State(date), i = start, vid = false, restEnd = 0, R = M.routine || {};
    if (i == null) { i = 0; while (i < its.length && lgDone(its[i].name, date)) i++; }
    if (i >= its.length) { w2Done(sel); return; }
    w2Keep(S);
    function chk(it) { var a = S.c[it.name] = S.c[it.name] || []; while (a.length < it.sets.length) a.push(0); return a; }
    function clock() { var l = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000)); return Math.floor(l / 60) + ":" + pad2(l % 60); }
    function html() {
      var it = its[i], f = itemForm(it), cur = rxOf(it), c = chk(it), last = w2Last(it.name, date), nx = its[i + 1];
      var nd = its.filter(function (x) { return lgDone(x.name, date); }).length, allSet = c.every(function (x) { return x; });
      var h = '<div class="w2s-top"><button type="button" data-w2x>나가기</button><b>' + esc(dayName(sel)) + ' ' + esc(d.part) + '</b><span>' + (i + 1) + ' / ' + its.length + ' 종목</span></div>' +
        '<div class="w2s-seg">' + its.map(function (x, j) { return '<i class="' + (lgDone(x.name, date) ? 'ok' : j === i ? 'on' : '') + '"></i>'; }).join("") + '</div><div class="w2-body">' +
        '<div class="w2s-nm"><h2>' + esc(it.name) + ' ' + tagChip(it.tag) + '</h2>' + (it.tip ? '<p>' + esc(it.tip) + '</p>' : '') + '</div>';
      if (f) h += vid ? w2Video(f, 0) : '<button type="button" class="w2s-vb" data-w2vid><span class="w2t vid" style="background-image:url(\'' + esc(f.dir) + 'poster.jpg\')"><i aria-hidden="true"></i></span><span><b>내 자세 영상 다시 보기</b><small>헷갈리면 세트 전에 10초만</small></span></button>';
      h += '<div class="w2s-sets">' + cur.map(function (s, j) {
        return '<div class="w2s-set' + (c[j] ? ' ok' : '') + '"><span>' + (j + 1) + '세트</span><div><b>' + (s[1] == null ? (isCardio(it.name) ? '유산소' : '맨몸') : s[1] + 'kg') + ' <i>× ' + (typeof s[0] === "string" ? esc(s[0]) : s[0] + '회') + '</i></b>' +
          (last && last[1] ? '<small>지난번 ' + lgMd(last[0]) + ' · ' + last[1] + 'kg</small>' : '') + '</div>' +
          '<button type="button" data-w2set="' + j + '" aria-pressed="' + !!c[j] + '" aria-label="' + (j + 1) + '세트 끝"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></button></div>';
      }).join("") + '</div><button type="button" class="w2s-fix" data-w2fix>무게나 횟수가 달랐나요? 숫자 고치기</button></div>' +
        '<div class="w2-foot dark"><div class="w2s-rest' + (restEnd > Date.now() ? ' on' : '') + '"><div class="w2s-clk" data-w2clk>' + (restEnd ? clock() : '0:00') + '</div><b data-w2rt>' + (restEnd > Date.now() ? '쉬는 시간' : restEnd ? '다음 세트 시작!' : '세트 끝나면 ✓ → 쉬는 시간') + '</b>' +
        (restEnd > Date.now() ? '<button type="button" data-w2r="30">+30초</button><button type="button" data-w2r="0">건너뛰기</button>' : '') + '</div><p>' + (nx ? '다음 종목 · ' + esc(nx.name) + ' ' + esc(w2Rx(nx).split(" · ").slice(1).join(" · ")) : d.cardio && R.cardio ? '마지막 종목이에요 · 끝나면 유산소 ' + R.cardio.minutes + '분' : '마지막 종목이에요') + '</p>' +
        '<div class="w2-eb"><button type="button" class="w2-b3" data-w2skip>건너뛰기</button><button type="button" class="w2-b1" data-w2next>' + (allSet ? (nx ? '다음 종목으로' : '운동 끝내기') : (nx ? '이 종목 끝내고 다음' : '이 종목 끝내고 마치기')) + '</button></div></div>';
      return h;
    }
    var ov = w2Open("w2s", html());
    function draw() { var y = (ov.querySelector(".w2-body") || {}).scrollTop || 0; ov.innerHTML = html(); var b = ov.querySelector(".w2-body"); if (b) b.scrollTop = y; var v = ov.querySelector("video"); if (v) try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    ov.w2tm = setInterval(function () {
      if (!restEnd) return;
      var el = ov.querySelector("[data-w2clk]"), rt = ov.querySelector("[data-w2rt]"), left = restEnd - Date.now();
      if (el) el.textContent = clock();
      if (left <= 0 && ov.querySelector(".w2s-rest.on")) {
        draw();
        try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) {}
      }
    }, 500);
    function next(log) {
      var it = its[i];
      if (log && !lgDone(it.name, date)) { lgToggle(it, date); attAuto(date); }
      restEnd = 0; vid = false; i++;
      while (i < its.length && lgDone(its[i].name, date)) i++;
      if (i >= its.length) { w2Close(ov, function () { rerender(); w2Done(sel); }); return; }
      draw();
    }
    ov.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-w2x]")) { w2Close(ov, rerender); return; }
      if (t.closest("[data-w2vid]")) { vid = true; draw(); return; }
      if (t.closest("[data-w2v]") || t.closest("a")) return;
      var b = t.closest("[data-w2set]");
      if (b) {
        var it = its[i], c = chk(it), j = +b.getAttribute("data-w2set"); c[j] = c[j] ? 0 : 1; w2Keep(S);
        if (c[j]) { restEnd = Date.now() + (it.tag === "메인" ? 90 : 60) * 1000; try { navigator.vibrate && navigator.vibrate(18); } catch (x) {} }
        draw(); return;
      }
      b = t.closest("[data-w2r]");
      if (b) { if (+b.getAttribute("data-w2r")) restEnd = Math.max(restEnd, Date.now()) + 30000; else restEnd = restEnd ? Date.now() - 1 : 0; draw(); return; }
      if (t.closest("[data-w2fix]")) { var at = i; w2Close(ov, function () { w2Detail(its[at], at + 1, sel, function () { w2Session(sel, at); }); }); return; }
      if (t.closest("[data-w2skip]")) { next(false); return; }
      if (t.closest("[data-w2next]")) next(true);
    });
  }
  function w2Done(sel) {
    var d = dayByKey(sel), date = chkDate(sel);
    if (!d || !d.items || !date) return;
    var S = w2State(date), R = M.routine || {}, done = d.items.filter(function (it) { return lgDone(it.name, date); }), ns = 0, prs = [];
    done.forEach(function (it) {
      ns += it.sets.length;
      var kg = w2Top(rxOf(it)), prev = w2Hist(it.name).filter(function (x) { return x[0] < date && x[1] > 0; }).map(function (x) { return x[1]; });
      if (kg > 0 && prev.length && kg > Math.max.apply(null, prev)) prs.push([it.name, Math.max.apply(null, prev), kg]);
    });
    var min = Math.round((Date.now() - (S.t0 || 0)) / 60000), showMin = date === ymd(new Date()) && min >= 3 && min <= 240, fl = FL && FL.d && FL.d[date] || 0;
    function html() {
      return '<div class="hero w2f-top"><span class="w2f-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></span><small>' + lgMd(date) + '</small><h2>' + esc(d.part) + (done.length >= d.items.length ? ' 끝!' : ' ' + done.length + '종목 했어요') + '</h2><p>' + (attHas(attLoad(), date) ? '출석 도장도 찍혀 있어요' : '기록에 저장했어요') + '</p></div><div class="w2-body">' +
        '<div class="w2f-st"><div><b>' + done.length + '</b><span>종목</span></div><div><b>' + ns + '</b><span>세트</span></div>' + (showMin ? '<div><b>' + min + '<i>분</i></b><span>운동 시간</span></div>' : d.cardio && R.cardio ? '<div><b>' + R.cardio.minutes + '<i>분</i></b><span>유산소 남음</span></div>' : '') + '</div>' +
        prs.map(function (p) { return '<div class="w2f-pr"><span>최고</span><div><b>' + esc(p[0]) + ' 최고 기록</b><p>' + p[1] + 'kg → ' + p[2] + 'kg</p></div></div>'; }).join("") +
        (d.cardio && R.cardio && showMin ? '<div class="w2f-cd"><b>마무리 유산소 ' + R.cardio.minutes + '분</b><span>' + esc(R.cardio.options || "") + '</span></div>' : '') +
        '<div class="w2-card"><div class="w2-ch"><b>오늘 한 운동</b></div>' + (done.length ? done.map(function (it) { var kg = w2Top(rxOf(it)); return '<div class="w2f-row"><span>' + esc(it.name) + '</span><b>' + it.sets.length + '세트' + (kg ? ' · ' + kg + 'kg' : '') + '</b></div>'; }).join("") : '<p class="w2-no">끝낸 종목이 아직 없어요</p>') + '</div>' +
        '<div class="w2-card"><div class="w2-ch"><b>오늘 몸 상태는 어땠어요?</b><span>선생님한테 전달돼요</span></div><div class="w2f-fl">' + [1, 2, 3].map(function (n) { return '<button type="button" data-w2fl="' + n + '" aria-pressed="' + (fl === n) + '">' + W2_FEEL[n] + '</button>'; }).join("") + '</div></div></div>' +
        '<div class="w2-foot"><button type="button" class="w2-b1" data-w2x>끝내기</button></div>';
    }
    var ov = w2Open("w2f", html());
    ov.addEventListener("click", function (e) {
      if (e.target.closest("[data-w2x]")) { w2Close(ov, rerender); return; }
      var b = e.target.closest("[data-w2fl]");
      if (b) { fl = +b.getAttribute("data-w2fl"); flSet(date, fl); ov.innerHTML = html(); attToast("선생님한테 전달했어요"); }
    });
  }
  document.addEventListener("click", function (e) {
    if (!WK2 || !e.target.closest) return;
    var tg = e.target.closest("[data-w2tile]");
    if (tg) { try { localStorage.setItem(W2T_K, tg.getAttribute("data-w2tile")); } catch (x) {} rerender(); return; }
    var k = e.target.closest(".exchk.w2k"); if (k) { setTimeout(function () { if (!document.querySelector(".w2ov")) rerender(); }, 450); return; }
    var sel = view.getAttribute("data-day"), g = e.target.closest("[data-w2go]");
    if (g) { if (g.getAttribute("data-w2go") === "done") w2Done(sel); else w2Session(sel); return; }
    var c = e.target.closest(".w2c[data-w2i]"); if (!c || e.target.closest("a, button")) return;
    var d = dayByKey(sel), it = d && d.items && d.items[+c.getAttribute("data-w2i")];
    if (it) w2Detail(it, +c.getAttribute("data-w2i") + 1, sel);
  }, true);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".w2c[data-w2i]")) { e.preventDefault(); e.target.click(); }
  });

  /* ---- 꾹 누르기 3곳 (2026-12-18 장동욱 "롱프레스도 만들어보자" → 세 군데 전부)
     ① 루틴 종목 카드(.w2c · 예전 .ex[data-exi]) 꾹 → 바꾸기·빼기 메뉴: 오늘만 바꾸기(exAlt)는 누구나 · 루틴에서 바꾸기·빼기는 고치기 권한(CAN_EDIT)이 있을 때만
        → 고치는 중(RT_EDIT)으로 들어가 바뀐 채로 보여 주고, 저장을 눌러야 루틴에 반영(바로 저장하지 않음)
     ② 종목 끝 ✓(.exchk) 꾹 → 세트 전부 완료(오늘 운동 모드 세트 칸도 다 ✓) + 기록 저장
     ③ 복습지 카드(a.card-link #form-) 꾹 → 그 자리에서 영상 미리보기 창(.lpv)
     요일 칸 꾹(mvSheet)과 같은 0.55초 · 10px 움직이면 취소 · 진동 · 뗀 뒤 클릭 막기. 고치는 중엔 끌기(rtDragDown)가 있어서 ①②는 안 걸림 */
  var LP_SEL = ".exchk[data-chk], .w2c[data-w2i], .ex[data-exi], a.card-link[href^='#form-']";
  function lpKind(t) { return t.matches(".exchk") ? "chk" : t.matches("a.card-link") ? "form" : "ex"; }
  function lpAllSets(b) {
    var sel = view.getAttribute("data-day"), d = dayByKey(sel), it = d && d.items && d.items[+b.getAttribute("data-chk")];
    if (!it) return;
    var dk = b.getAttribute("data-date") || ymd(new Date()), n = rxOf(it).length || (it.sets || []).length, was = lgDone(it.name, dk), auto = false;
    if (dk === ymd(new Date())) { var S = w2State(dk), a = S.c[it.name] = S.c[it.name] || []; for (var j = 0; j < n; j++) a[j] = 1; w2Keep(S); }
    if (!was) { lgToggle(it, dk); auto = attAuto(dk); }
    useMark("꾹: 세트 한 번에");
    var dl = dk === ymd(new Date()) ? "" : lgMd(dk) + " ";
    attToast(was ? dl + it.name + " 이미 끝낸 종목이에요 · " + n + "세트 모두 ✓" : "✓ " + dl + it.name + " " + n + "세트 모두 끝 · " + (auto ? "출석 도장도 같이 찍었어요" : "기록에 저장했어요"));
    rerender();
    var nb = view.querySelector('.exchk[data-chk="' + b.getAttribute("data-chk") + '"]');
    if (nb && !was) { nb.classList.add("pop", "lp-all"); setTimeout(function () { nb.classList.remove("lp-all"); }, 900); }
  }
  function lpEditStart(src, sel) {   /* 루틴 고치기 시작 — '✎ 고치기' 버튼과 같음 */
    if (RT_EDIT) return true;
    if (rtDraftGet()) { attToast("저장 안 한 고친 루틴이 있어요 · 위에서 '이어서 고치기'를 먼저 눌러 주세요"); return false; }
    useMark(MEM_EDIT ? "내 루틴 고치기" : "");
    RT_EDIT = { saved: clone(M.routine), dirty: 0, src: rtSrc() };
    if (src !== sel) location.hash = "#routine-" + src; else rerender();
    return true;
  }
  function lpExMenu(c) {
    var sel = view.getAttribute("data-day"), i = +(c.getAttribute("data-w2i") || c.getAttribute("data-exi")), d = dayByKey(sel), it = d && d.items && d.items[i];
    if (!it) return;
    var orig = it.swapFrom || it.name, src = d.mvFrom || sel, rd = dayByKeyRaw(src), ri = -1;
    if (rd && rd.items) { if (rd.items[i] && rd.items[i].name === orig) ri = i; else rd.items.forEach(function (x, j) { if (ri < 0 && x.name === orig) ri = j; }); }
    var canT = sel === todayKey() && !COACH_MODE && !DEMO && !isCardio(orig) && (exAlts(orig).length > 0 || !!it.swapFrom);
    var canE = CAN_EDIT && !DEMO && ri >= 0;
    var O = [];
    if (canT) O.push(["today", it.swapFrom ? "오늘만 바꾼 것 다시 고르기" : "오늘만 다른 종목으로", "원래 루틴은 그대로 · 비슷한 종목에서 골라요"]);
    if (canE) O.push(["swap", "루틴에서 다른 종목으로 바꾸기", "고른 뒤 아래 저장을 누르면 루틴이 바뀌어요"], ["del", "루틴에서 빼기", (it.swapFrom ? orig + " · " : "") + "저장 전엔 되돌릴 수 있어요"]);
    O.push(["see", "자세히 보기", "세트 · 무게 · 자세 영상"]);
    useMark("꾹: 종목 메뉴");
    var note = canE ? "" : '<p class="rts-note">' + (CAN_EDIT ? "이 종목은 여기서 바꿀 수 없어요" : "루틴에서 바꾸기·빼기는 선생님이 열어 주면 쓸 수 있어요") + '</p>';
    var sh = rtSheet(it.name, note + '<div class="mv-opts">' + O.map(function (o) { return '<button type="button" class="mv-opt' + (o[0] === "del" ? ' w2e-del' : '') + '" data-o="' + o[0] + '"><b>' + esc(o[1]) + '</b>' + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</button>'; }).join("") + '</div>', function () {}, false);
    sh.addEventListener("click", function (e) {
      var b = e.target.closest(".mv-opt"); if (!b) return;
      var a = b.getAttribute("data-o"); sh.close();
      if (a === "see") { if (WK2) w2Detail(it, i + 1, sel); else exSheet(it, i + 1); return; }
      if (a === "today") { exAlt(orig); return; }
      if (!lpEditStart(src, sel)) return;
      setTimeout(function () {
        var dd = dayByKey(src), x = dd && dd.items && dd.items[ri];
        if (!x || x.name !== orig) return;
        if (a === "swap") { w2ePick(src, ri); return; }
        W2E_UNDO = { dk: src, at: ri, it: x }; dd.items.splice(ri, 1); W2E_OPEN = -1; W2M_PEEK = -1; rtDirty();
        attToast(x.name + " 뺐어요 · 아래 저장을 눌러야 반영돼요", "되돌리기", function () { w2eUndo(src); });
      }, src !== sel ? 120 : 0);
    });
  }
  function lpFormPeek(a) {
    var f = findForm(decodeURIComponent((a.getAttribute("href") || "").slice(6)));
    if (!f || document.querySelector(".lpv-bg")) return;
    useMark("꾹: 복습지 미리보기");
    var D = f.dir, bg = document.createElement("div"), t0 = Date.now();
    bg.className = "lpv-bg";
    bg.innerHTML = '<div class="lpv" role="dialog" aria-modal="true" aria-label="' + esc(f.exercise) + ' 미리보기"><div class="lpv-v"><video poster="' + esc(D) + 'poster.jpg" src="' + esc(D) + 'form.mp4" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="auto"></video>' +
      '<img class="lpv-g" alt="" hidden></div><div class="lpv-b"><span class="tagc">' + esc(f.part) + '</span><b>' + esc(f.exercise) + '</b><small>' + esc(f.exercise_en || "") + (f.date ? ' · ' + esc(f.date) : '') + '</small></div>' +
      '<div class="lpv-f"><button type="button" data-lpx>닫기</button><a href="#form-' + esc(f.id) + '" data-lpgo>복습지 열기 ›</a></div></div>';
    document.body.appendChild(bg);
    document.documentElement.classList.add("rts-open");
    var v = bg.querySelector("video"), g = bg.querySelector(".lpv-g"), ok = false;
    function gif() { if (ok || !v) return; v.hidden = true; g.src = D + "form.avif"; g.hidden = false; }
    v.addEventListener("playing", function () { ok = true; });
    v.addEventListener("error", gif);
    setTimeout(gif, 4000);
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    requestAnimationFrame(function () { bg.classList.add("on"); });
    function close() { if (bg.lpOff) return; bg.lpOff = 1; try { v.pause(); } catch (e) {} bg.classList.remove("on"); setTimeout(function () { bg.remove(); if (!document.querySelector(".rtsheet-bg, .xsheet-bg, .w2ov")) document.documentElement.classList.remove("rts-open"); }, 220); }
    bg.addEventListener("click", function (e) {
      if (e.isTrusted && Date.now() - t0 < 400) { e.preventDefault(); e.stopPropagation(); return; }   /* 손 뗄 때 바로 닫히지 않게 */
      if (e.target.closest("[data-lpgo]")) { close(); return; }
      if (e.target === bg || e.target.closest("[data-lpx]")) close();
    });
    document.addEventListener("keydown", function esc1(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc1); } });
  }
  (function () {
    var tm = 0, el = null, kind = "", x0 = 0, y0 = 0, sup = false, supT = 0;
    function stop() { clearTimeout(tm); if (el) el.classList.remove("lp-hold"); el = null; }
    function fire() {
      var t = el, k = kind; stop(); if (!t) return;
      sup = true; clearTimeout(supT); supT = setTimeout(function () { sup = false; }, 4000);
      try { navigator.vibrate && navigator.vibrate(15); } catch (x) {}
      if (k === "chk") lpAllSets(t); else if (k === "form") lpFormPeek(t); else lpExMenu(t);
    }
    function pick(e) {
      var t = e.target.closest && e.target.closest(LP_SEL); if (!t || t.closest(".w2ov, .rtsheet-bg, .lpv-bg")) return null;
      var k = lpKind(t);
      if (k !== "form" && (RT_EDIT || DEMO || lpNotRt())) return null;
      if (k === "ex" && e.target.closest("a, button")) return null;
      return t;
    }
    function lpNotRt() { return !/^#routine/.test(location.hash || ""); }
    document.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      stop(); var t = pick(e); if (!t) return;
      el = t; kind = lpKind(t); x0 = e.clientX; y0 = e.clientY; t.classList.add("lp-hold");
      tm = setTimeout(fire, 550);
    });
    document.addEventListener("pointermove", function (e) { if (el && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); });
    ["pointerup", "pointercancel"].forEach(function (ev) { document.addEventListener(ev, stop); });
    window.addEventListener("scroll", stop, true);
    window.addEventListener("click", function (e) {   /* 꾹 누른 뒤 손 뗄 때 나가는 클릭 하나(✓ 풀림·자세히 창·복습지로 이동)를 막음 — document 잡기보다 먼저. ✓는 다시 그려져서 요소가 바뀌므로 '다음 클릭 한 번'으로 막음 */
      if (sup && e.isTrusted) { sup = false; e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    document.addEventListener("contextmenu", function (e) {
      var t = e.target.closest && e.target.closest(LP_SEL); if (!t) return;
      e.preventDefault();
      if (el && el === t) fire();   /* 안드로이드가 먼저 길게 누르기를 알려 주면 바로 */
    });
  })();
