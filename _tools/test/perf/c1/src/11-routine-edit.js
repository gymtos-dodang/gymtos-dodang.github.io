  /* ---------------- 루틴 고치기 (2026-11-10, 선생님 휴대폰에서만)
     선생님 보기(COACH_MODE)에서 루틴 탭 위 "✎ 루틴 고치기" → 종목·세트·팁·순서·부위 이름을 고치고
     "저장 · 바로 반영" → 출석 창고(POST routine_save, 선생님 열쇠 확인) → 회원님이 노트를 열면 바로 바뀜.
     열쇠는 선생님 페이지 주소 끝 #key=… 로 한 번 열면 그 휴대폰에 저장(localStorage ptkey). */
  var RT_EN = {"바이킹 프레스":"Viking Press","시티드 레그프레스 머신":"Seated Leg Press Machine","불가리안 스플릿 스쿼트":"Bulgarian Split Squat","케이블 프론트 레이즈":"Cable Front Raise","덤벨 프론트 레이즈":"Dumbbell Front Raise","바벨 숄더프레스":"Barbell Shoulder Press","고블릿 스쿼트":"Goblet Squat","이너타이":"Inner Thigh","굿모닝 아웃타이":"Good Morning Outer Thigh","아웃타이 머신":"Outer Thigh","레그프레스":"Leg Press","시티드 페이스풀":"Seated Face Pull","랫풀다운":"Lat Pulldown","뉴텍 시티드 로우 머신":"Seated Row","펙덱 플라이":"Pec Deck Fly","체스트 프레스 머신":"Chest Press","인클라인 덤벨 프레스":"Incline DB Press","케이블 푸쉬다운":"Cable Pushdown","플레이트 아웃타이":"Outer Thigh · Plate","힙쓰러스트 머신":"Hip Thrust","몬스터 글루트 머신":"Monster Glute","레그프레스 (발 높게)":"Leg Press · High","사이드 레터럴 레이즈 머신":"Standing Machine","숄더 프레스 머신":"Shoulder Press","사이드 레터럴 레이즈":"Lateral Raise","리버스 펙덱":"Reverse Pec Deck","케이블 리버스 플라이":"Cable Reverse Fly","케이블 시티드 로우":"Cable Seated Row","덤벨 컬":"Dumbbell Curl","오버헤드 익스텐션":"Overhead Ext.","벤치프레스":"Bench Press","체스트 프레스":"Chest Press","인클라인 프레스 머신":"Incline Machine Press","레그 익스텐션":"Leg Extension","스미스 스쿼트":"Smith Squat","바벨 스쿼트":"Barbell Back Squat","라잉 레그컬":"Lying Leg Curl","스트레이트 암 풀다운":"Straight Arm Pulldown","원암 덤벨 로우":"One Arm DB Row","케이블 풀오버":"Cable Pullover","덤벨 슈러그":"DB Shrug","스미스 인클라인 프레스":"Smith Incline Press","덤벨 RDL":"Dumbbell RDL","힙 익스텐션":"Hip Extension","케이블 힙 킥백":"Cable Kickback","플랫 덤벨프레스":"Flat DB Press","핵스쿼트":"Hack Squat","해머 컬":"Hammer Curl","해머스트렝스 로우로우":"Low Row","언더그립 시티드 로우":"Underhand Seated Row","덤벨 숄더 프레스":"DB Shoulder Press","사이드 레터럴 레이즈 (덤벨)":"Lateral Raise","언더그립 랫풀다운":"Underhand Pulldown","뉴텍 체스트 프레스 머신":"Lying Chest Press","시티드 로우":"Seated Row","숄더 프레스":"Shoulder Press","플랭크":"Plank","스미스 슈러그":"Smith Shrug","스미스 숄더 프레스":"Smith Shoulder Press","인클라인 덤벨 컬":"Incline DB Curl","덤벨 오버헤드 익스텐션":"DB Overhead Ext","스미스 벤치프레스":"Smith Bench Press","랙 밴드 푸쉬업":"Rack Band Push-up","어시스트 친업":"Assisted Chin-up","리버스 펙덱 플라이":"Reverse Pec Deck Fly","케이블 체스트 프레스":"Cable Chest Press","뉴텍 엠토처 시티드 로우":"Seated Row Machine","핵프레스":"Hack Press","스파이더 컬":"Spider Curl","클로즈그립 랫풀다운":"Close-grip Pulldown","티바로우 머신":"T-bar Row Machine","페이스풀":"Face Pull","스탠딩 페이스풀":"Standing Face Pull","와이드 풀다운":"Wide Pulldown","프론트 로우 머신":"Front Row Machine","프리처 컬 머신":"Preacher Curl Machine","비하인드 넥프레스":"Behind Neck Press"};
  var RT_PART_EN = {"하체":"Legs","등":"Back","가슴":"Chest","엉덩이":"Glute","어깨":"Shoulder","등 · 팔":"Back & Arms","가슴 · 팔":"Chest & Arms","로테이션":"Free Pick","휴식":"Rest","힙 A":"Glute A","가슴·어깨":"Chest · Shoulder","힙 B":"Glute B","힙 C":"Glute C","어깨·팔":"Shoulder · Arm","가슴·등":"Chest · Back","하체 B":"Legs B","등 A":"Back A","하체 A":"Legs A","등 B":"Back B","어깨 · 팔":"Shoulder & Arms","유산소":"Cardio","등·팔":"Back · Arms","팔":"Arm","가슴·삼두":"Chest · Triceps"};
  /* 2026-12-07 장동욱 "루틴 짜고 수정하는 걸 회원님들도 할 수 있게, 권한 주는 걸로 · 이해하기 쉽고 직관적이게"
     권한 = 창고 pub:m:<주소>:rtperm {on:1|0, at} (선생님 열쇠로만 씀 — 선생님 보기 운동 탭 띠의 켬/끔). 회원 폰엔 ptnote:<주소>:rtperm 으로 기억.
     권한이 켜진 회원(MEM_EDIT)은 같은 고치기 화면을 쉬운 버전으로 씀: 가져오기·처음으로·제목/계획·구분·자세히 고치기는 숨김, 저장은 열쇠 없이
     routine_save(창고가 rtperm을 확인, rec.by="m") → 선생님 띠에 "회원님이 직접 고친 루틴"으로 보임 */
  var RTP_LS = "ptnote:" + RT_SLUG + ":rtperm", RT_PERM = false;
  try { RT_PERM = localStorage.getItem(RTP_LS) === "1"; } catch (e) {}
  var MEM_EDIT = RT_PERM && !COACH_MODE && !DEMO && !TRY;
  var CAN_EDIT = (COACH_MODE && !DEMO) || MEM_EDIT;
  function rtpServer(kv) {
    /* 2026-12-15 회원님 루틴 고치기 오류: 창고가 잠깐 바빠 kv를 빈 채로 주면 "권한 꺼짐"으로 읽어 고치던 루틴을 버렸음 → 키가 있을 때만 바꿈 */
    if (!kv || !Object.keys(kv).length || !(("pub:m:" + SLUG + ":rtperm") in kv)) return;
    var v = kv["pub:m:" + SLUG + ":rtperm"], on = !!(v && v.on);
    if (on === RT_PERM) return;
    RT_PERM = on;
    try { if (on) localStorage.setItem(RTP_LS, "1"); else localStorage.removeItem(RTP_LS); } catch (e) {}
    if (!COACH_MODE) {
      if (DEMO || TRY) return;
      MEM_EDIT = CAN_EDIT = on;
      if (!on && RT_EDIT) { rtDraftSave(); M.routine = RT_EDIT.saved; RT_EDIT = null; attToast("선생님이 고치기를 껐어요 · 고치던 건 이 폰에 남겨 뒀어요"); }
      if (on) setupRtEdit();
    }
    if (!RT_EDIT && view.getAttribute("data-tab") !== "body") rerender();
  }
  function rtPermBar() {   /* 선생님 띠 아래: 회원님도 고치기 켬/끔 */
    if (!COACH_MODE || DEMO) return "";
    return '<div class="rtperm' + (RT_PERM ? ' on' : '') + '"><div><b>회원님도 루틴 고치기</b><span>' + (RT_PERM ? '켜짐 · 회원님이 직접 종목·세트를 바꿀 수 있어요' : '꺼짐 · 켜면 회원님 운동 탭에 "내 루틴 고치기"가 생겨요') + '</span></div>' +
      '<button type="button" class="rtsw" data-rt="perm" role="switch" aria-checked="' + RT_PERM + '" aria-label="회원님도 루틴 고치기"><i></i></button></div>';
  }
  function rtPermSet(on, key, sh) {
    return rtPost({ a: "kv_set", key: key, k: "pub:m:" + SLUG + ":rtperm", v: { on: on ? 1 : 0, at: Date.now() } }).then(function (j) {
      if (!j || !j.ok) { if (sh) rtErr(j, sh); else { if (j && j.error === "key") { try { localStorage.removeItem("ptkey"); } catch (x) {} } attToast(j && j.error === "key" ? "선생님 열쇠가 맞지 않아요 · 다시 눌러 주세요" : "저장이 안 됐어요 · 다시 눌러 주세요"); } return false; }
      try { localStorage.setItem("ptkey", key); if (on) localStorage.setItem(RTP_LS, "1"); else localStorage.removeItem(RTP_LS); } catch (x) {}
      RT_PERM = on; if (sh) sh.close(); rerender();
      attToast(on ? "켰어요 · 회원님이 노트를 열면 바로 고칠 수 있어요" : "껐어요 · 이제 선생님만 고칠 수 있어요");
      return true;
    }).catch(function () { if (sh) sh.msg(rtNetMsg()); else attToast(rtNetMsg()); return false; });
  }
  function rtPermToggle() {
    var on = !RT_PERM, key = rtKey();
    if (key) { rtPermSet(on, key); return; }
    rtSheet(on ? "회원님도 고칠 수 있게 켤까요?" : "회원님 고치기를 끌까요?", '<label id="sKeyWrap">선생님 열쇠 <small>처음 한 번만</small><input id="sKey" type="password" autocomplete="off"></label>', function (sh) {
      var k = fv(sh, "sKey"); if (!k) return "선생님 열쇠를 넣어 주세요";
      rtPermSet(on, k, sh); return true;
    }, on ? "켜기" : "끄기");
  }
  var RT_EDIT = null;   /* 고치는 중이면 { saved: 고치기 전 루틴, dirty: 고친 횟수 } */
  var RT_STALE = null;  /* data.js 루틴이 새로 올라와서 꺼진 '폰에서 고친 루틴' */
  /* 2026-12-16 장동욱 3번 "동시에 저장하면 한쪽이 사라져요": 창고에서 받은 루틴 번호(rev, 예전 기록은 at). 저장할 때 prev로 같이 보내면
     그사이 다른 곳(선생님·회원님)에서 먼저 저장했을 때 창고가 덮어쓰지 않고 error "stale"로 돌려줌(창고 버전 26~). null = 아직 못 받음(예전처럼 저장) */
  var RT_REV = null;
  function rtRevOf(rec) { return rec ? String(rec.rev || rec.at || "") : ""; }
  function rtSaveBody(b) { if (RT_REV !== null) b.prev = RT_REV; return b; }
  function rtStaleMsg(j) { if (!(j && j.error === "stale")) return ""; RT_REV = rtRevOf(j.routine); try { rtServer(j.routine || null); } catch (e) {} return "방금 다른 곳(선생님·회원님)에서 루틴을 먼저 저장했어요 · 지금 보시는 내용으로 덮어쓰려면 한 번 더 눌러 주세요"; }
  function rtKey() { try { return localStorage.getItem("ptkey") || ""; } catch (e) { return ""; } }
  function rtToday() { var d = new Date(); return d.getFullYear() + ". " + (d.getMonth() + 1) + ". " + d.getDate(); }
  function vSig2() { try { return JSON.stringify([LG && LG.d, MV, RT_REC && RT_REC.at]); } catch (e) { return ""; } }   /* 탭으로 돌아올 때: 운동 ✓·요일 옮기기·루틴이 바뀌었으면 떼어 둔 화면을 버리고 새로 그림 */
  function vSig() { try { return attLoad().join(",") + JSON.stringify(attTimes); } catch (e) { return ""; } }
  function rerender() { VCACHE = {}; var y = window.scrollY; route(); window.scrollTo(0, y); }
  function rtServer(rec) {   /* 창고에서 받은 '폰에서 고친 루틴' (null = 없음) */
    RT_REV = rtRevOf(rec);
    var ok = rec && rec.routine && rec.base === RT_BASE ? rec : null;
    RT_STALE = rec && !ok ? rec : null;
    try { if (ok) localStorage.setItem(RT_LS, JSON.stringify(ok)); else localStorage.removeItem(RT_LS); } catch (e) {}
    if (JSON.stringify(ok) === JSON.stringify(RT_REC)) return;
    if (RT_EDIT) { var draft = M.routine; rtUse(ok); RT_EDIT.saved = M.routine; M.routine = draft; return; }
    rtUse(ok);
    if (view.getAttribute("data-tab") !== "body") rerender(); else litApply("body");
  }
  function bnServer(list) {   /* 창고에서 받은 전체 공지 */
    list = Array.isArray(list) ? list : [];
    if (JSON.stringify(list) === JSON.stringify(BN)) return;
    BN = list;
    try { localStorage.setItem("ptnote:bn", JSON.stringify(list)); } catch (e) {}
    nBuild(); nDot();
    var tb = view.getAttribute("data-tab");
    if (tb === "notice" || tb === "home") rerender();
    if (!DEMO && !document.querySelector(".npop-wrap")) showNoticePop();
  }
  function rtAt(rec) {   /* "11/10 14:32" */
    var m = String(rec && rec.at || "").match(/\d{4}-(\d{2})-(\d{2}) (\d{2}:\d{2})/);
    return m ? (+m[1]) + "/" + (+m[2]) + " " + m[3] : "";
  }
  function rtDirty() { if (RT_EDIT) { RT_EDIT.dirty++; rtDraftSave(); } rerender(); }
  /* 2026-12-15 고치던 루틴 임시 저장 — 저장 누르기 전에 화면이 새로 열리거나(앱 전환·새로고침) 창고 응답으로 다시 그려져도 안 사라지게.
     ptnote:<주소>:rtdraft = { src: 고치기 시작한 루틴 표시, routine, dirty, at } — 그 사이 루틴이 바뀌었으면(src 다름) 버림 */
  var RTD_LS = "ptnote:" + RT_SLUG + ":rtdraft";
  function rtSrc() { return RT_BASE + "|" + (RT_REC && RT_REC.at || ""); }
  function rtDraftSave() { if (!RT_EDIT || !RT_EDIT.dirty) return; try { localStorage.setItem(RTD_LS, JSON.stringify({ src: RT_EDIT.src, routine: M.routine, dirty: RT_EDIT.dirty, at: Date.now() })); } catch (e) {} }
  function rtDraftClear() { try { localStorage.removeItem(RTD_LS); } catch (e) {} }
  function rtDraftGet() {
    var d = null; try { d = JSON.parse(localStorage.getItem(RTD_LS) || "null"); } catch (e) {}
    if (!d || !d.routine || !Array.isArray(d.routine.days) || d.src !== rtSrc() || Date.now() - (d.at || 0) > 14 * 864e5) { if (d) rtDraftClear(); return null; }
    return d;
  }
  function rtVerUp(v) { var m = String(v || "v0").match(/^(\D*)(\d+)(.*)$/); return m ? m[1] + (+m[2] + 1) + m[3] : "v2"; }
  function rtNewRoutine() {
    return { version: "v1", updated: rtToday(), title: "주간 루틴", plan: [], key_point: "", note: "",
      cardio: { minutes: 20, options: "경사 걷기 · 천국의 계단 · 사이클 중 택1" },
      days: ["월", "화", "수", "목", "금", "토", "일"].map(function (k) { return { day: k, part: "휴식", en: "Rest", rest: true, items: [] }; }) };
  }

  /* 루틴 탭 위 선생님 띠 */
  function rtTopBar() {
    if (!CAN_EDIT) return "";
    if (MEM_EDIT) {
      if (RT_EDIT) return '<div class="rtbar2 mem"><div class="rtb2-h"><b>✎ 내 루틴 고치는 중</b><span>다 고치면 아래 <em>저장</em>을 눌러요</span></div>' +
        '<ol class="rtm-how"><li><i>1</i><span><b>이름</b> 누르기<small>다른 종목으로</small></span></li><li><i>2</i><span><b>세트</b> 누르기<small>횟수 · 무게</small></span></li><li><i>3</i><span><b>← 밀기</b><small>바꾸기 · 빼기</small></span></li></ol></div>';
      var dr = rtDraftGet();
      if (dr) return '<div class="rtbar mem draft"><div><b>저장 안 한 고친 루틴이 있어요</b><span>이어서 고치고 아래 저장을 눌러야 바뀌어요</span></div>' +
        '<button type="button" class="rtb" data-rt="dropdraft" data-hold>꾹 눌러 버리기</button><button type="button" class="rtb fill" data-rt="start">✎ 이어서 고치기</button></div>';
      return '<div class="rtbar mem"><div><b>내 루틴, 내가 고칠 수 있어요</b><span>' + esc(RT_REC && RT_REC.by === "m" ? '내가 고친 루틴 · ' + rtAt(RT_REC) + ' 저장' : '선생님이 열어 줬어요 · 종목과 숫자를 바꿔 보세요') + '</span></div>' +
        '<button type="button" class="rtb fill" data-rt="start">✎ 내 루틴 고치기</button></div>';
    }
    if (RT_EDIT) {   /* 2026-11-17 "글자가 잘리고 간섭" → 두 줄: 위 한 줄 안내, 아래 아이콘 칸 */
      var tool = function (k, t) { return '<button type="button" class="rtt" data-rt="' + k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + RT_TIC[k] + '</svg><span>' + t + '</span></button>'; };
      return '<div class="rtbar2"><div class="rtb2-h"><b>✎ 고치는 중</b><span>카드를 꾹 눌러 끌면 순서·요일이 바뀌어요</span></div><div class="rtb2-t">' +
        tool("week", "요일 정리") + tool("info", "제목·계획") + tool("copy", "가져오기") + (RT_REC ? tool("reset", "처음으로") : '') + '</div></div>';
    }
    var st = RT_REC && RT_REC.by === "m" ? '회원님이 직접 고친 루틴 · ' + rtAt(RT_REC) + ' 저장' : RT_REC ? '폰에서 고친 루틴 · ' + rtAt(RT_REC) + ' 반영' : RT_STALE ? '새 루틴이 올라와서 예전에 폰에서 고친 것(' + rtAt(RT_STALE) + ')은 꺼졌어요' : '선생님 보기 · 고치면 회원님 노트에 바로 반영';
    return '<div class="rtbar"><div><b>선생님만 보여요</b><span>' + esc(st) + '</span></div>' +
      '<button type="button" class="rtb fill" data-rt="start">✎ 루틴 고치기</button></div>' + rtPermBar();
  }
  var RT_TIC = {"reset": "<path d=\"M4 12a8 8 0 1 0 2.4-5.7\"/><path d=\"M4 4v4.5h4.5\"/>", "week": "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15\" rx=\"2.5\"/><path d=\"M3.5 10h17M8 3v4M16 3v4\"/><path d=\"M8.5 15h7M13 13l2.5 2-2.5 2\"/>", "copy": "<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2.5\"/><path d=\"M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8\"/>", "info": "<path d=\"M5 6h14M5 11h14M5 16h9\"/>"};
  function rtSaveBar() {
    if (!RT_EDIT) return "";
    return '<div class="rtsave"><div class="rtsave-in"><span>' + (RT_EDIT.dirty ? '고친 곳 <b>' + RT_EDIT.dirty + '</b>' : '아직 안 고침') + '</span>' +
      '<button type="button" class="rtb" data-rt="cancel"' + (RT_EDIT.dirty ? ' data-hold>꾹 눌러 취소' : '>취소') + '</button>' +
      '<button type="button" class="rtb fill" data-rt="save"' + (RT_EDIT.dirty ? '' : ' disabled') + '>' + (MEM_EDIT ? '저장' : '저장 · 바로 반영') + '</button></div></div>';
  }
  function rtItemCtl(i, n) {
    return '<span class="rtgrip" aria-hidden="true"><i></i><i></i><i></i></span><div class="rtctl"><button type="button" data-rt="item" data-i="' + i + '">✎ 고치기</button>' +
      '<button type="button" data-rt="more" data-i="' + i + '" aria-label="복제·다른 날로 옮기기">⋯ 더보기</button>' +
      '<button type="button" class="del" data-rt="del" data-i="' + i + '">삭제</button></div>';
  }

  /* 아래에서 올라오는 고치기 창 */
  function rtSheet(title, body, onOk, okText) {
    var bg = document.createElement("div");
    bg.className = "rtsheet-bg";
    bg.innerHTML = '<div class="rtsheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="rts-h"><b>' + esc(title) + '</b>' +
      '<button type="button" class="rts-x" data-close aria-label="닫기">×</button></div><div class="rts-body">' + body + '</div>' +
      '<p class="rts-msg" role="status"></p><div class="rts-foot' + (okText === false ? ' one' : '') + '"><button type="button" class="rtb" data-close>취소</button>' +
      (okText === false ? '' : '<button type="button" class="rtb fill" data-ok>' + esc(okText || "완료") + '</button>') + '</div></div>';
    document.body.appendChild(bg);
    document.documentElement.classList.add("rts-open");
    var sh = bg.firstChild, t0 = Date.now();
    /* 2026-12-15 그림을 꾹 누르거나 두 번 누르면 손을 뗄 때 클릭이 방금 열린 창(종목 칸·바깥)에 떨어져 엉뚱한 종목이 골라지거나 창이 닫혔음 → 0.4초 동안은 무시 */
    bg.addEventListener("click", function (e) { if (e.isTrusted && Date.now() - t0 < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
    function close() { bg.remove(); if (!document.querySelector(".rtsheet-bg")) document.documentElement.classList.remove("rts-open"); }
    bg.addEventListener("click", function (e) {
      if (e.target === bg || e.target.closest("[data-close]")) close();
      else if (e.target.closest("[data-ok]")) {
        var msg = onOk(sh);
        if (msg === true) return;            /* 알아서 닫음(저장 중) */
        if (msg) { sh.querySelector(".rts-msg").textContent = msg; return; }
        close();
      }
    });
    sh.close = close;
    sh.msg = function (t) { sh.querySelector(".rts-msg").textContent = t; };
    return sh;
  }
  function fv(sh, id) { var el = sh.querySelector("#" + id); return el ? el.value.trim() : ""; }

  /* 종목 고치기 */
  function rtNames() {
    var o = {};
    Object.keys(ICON_BY_NAME).forEach(function (n) { o[n] = 1; });
    Object.keys(RT_EN).forEach(function (n) { o[n] = 1; });
    (M.routine.days || []).forEach(function (d) { (d.items || []).forEach(function (it) { if (it.name) o[it.name] = 1; }); });
    return Object.keys(o).sort(function (a, b) { return a.localeCompare(b, "ko"); });
  }

  /* 아이콘 눌러서 종목 고르기 (2026-11-11 "아이콘을 눌러서 추가하는 방식") — 도당점 종목 이름 그대로 */
  var RT_CAT = [
    ["가슴", ["벤치프레스", "플랫 덤벨프레스", "인클라인 덤벨 프레스", "스미스 벤치프레스", "스미스 인클라인 프레스", "인클라인 프레스 머신", "체스트 프레스 머신", "뉴텍 체스트 프레스 머신", "펙덱 플라이", "케이블 체스트 프레스", "랙 밴드 푸쉬업"]],
    ["등", ["랫풀다운", "와이드 풀다운", "클로즈그립 랫풀다운", "언더그립 랫풀다운", "어시스트 친업", "뉴텍 버티컬 풀다운", "뉴텍 시티드 로우 머신", "뉴텍 엠토처 시티드 로우", "케이블 시티드 로우", "언더그립 시티드 로우", "해머스트렝스 로우로우", "프론트 로우 머신", "티바로우 머신", "원암 덤벨 로우", "바벨 로우", "스미스 벤트오버 로우", "스트레이트 암 풀다운", "케이블 풀오버", "덤벨 슈러그", "스미스 슈러그"]],
    ["어깨", ["숄더 프레스 머신", "비하인드 넥프레스", "덤벨 숄더 프레스", "바벨 숄더프레스", "스미스 숄더 프레스", "바이킹 프레스", "사이드 레터럴 레이즈 머신", "사이드 레터럴 레이즈", "케이블 프론트 레이즈", "덤벨 프론트 레이즈", "시티드 레터럴 레이즈", "시티드 페이스풀", "스탠딩 페이스풀", "리버스 펙덱", "케이블 리버스 플라이"]],
    ["팔", ["덤벨 컬", "해머 컬", "인클라인 덤벨 컬", "스파이더 컬", "프리처 컬 머신", "케이블 푸쉬다운", "오버헤드 익스텐션", "덤벨 오버헤드 익스텐션"]],
    ["하체", ["레그 익스텐션", "이너타이", "아웃타이 머신", "플레이트 아웃타이", "레그프레스", "시티드 레그프레스 머신", "핵프레스", "핵스쿼트", "바벨 스쿼트", "스미스 스쿼트", "고블릿 스쿼트", "불가리안 스플릿 스쿼트", "라잉 레그컬", "덤벨 RDL"]],
    ["엉덩이", ["힙쓰러스트 머신", "몬스터 글루트 머신", "케이블 힙 킥백", "힙 익스텐션", "굿모닝 아웃타이", "백 익스텐션"]],
    ["복근", ["플랭크"]],
    ["유산소", RT_CARDIO]
  ];
  var RT_CAT_EN = { "러닝머신": "Treadmill", "경사 걷기": "Incline Walk", "사이클": "Cycle", "스텝밀": "Stair Climber", "천국의 계단": "Stairmaster", "마이마운틴": "My Mountain", "일립티컬": "Elliptical", "로잉머신": "Rowing Machine", "인터벌 러닝": "Interval Run", "스미스 벤트오버 로우": "Smith Bent-over Row", "바벨 로우": "Barbell Row", "뉴텍 버티컬 풀다운": "Vertical Pulldown", "시티드 레터럴 레이즈": "Seated Lateral Raise", "백 익스텐션": "Back Extension", "스미스 벤치프레스": "Smith Bench Press" };
  function rtEnOf(n) { return RT_EN[n] || RT_CAT_EN[n] || ""; }
  /* ---- 종목 사전 + 대체 종목 (2026-11-28 장동욱 "자세복습지 항목 리메이크 — 종목 사전 + 자세 복습지 + 그 종목을 다른 사람이 하고 있으면 비슷한 종목으로 대체 추천", 시안 보고 "이대로 가보자")
     EXD[이름] = "주동근|보조근(-=없음)|기구|한 줄 설명|성공 느낌|STOP 느낌|단계1;단계2;단계3|대체1,대체2,대체3"
     대체 종목은 Claude가 비슷한 순서로 골라 둠("그 종목을 못 할 것 같으면 최대한 비슷한 종목으로 너가 골라서"): 같은 근육 → 같은 움직임 방향 → 매장 기구 순.
     화면: #forms = 검색·부위 칩 + 내가 배운 종목(복습지 카드 가로 줄) + 종목 사전 목록 · #ex-<이름> = 사전 화면(배웠으면 내 복습지 카드)
           복습지·사전·종목 자세히 창의 "기구 사용 중이에요" → exAlt 창(대체 3개, 배운 종목 표시)
     "오늘 루틴에서 바꾸기" = 오늘만 이름을 바꿈 — 창고 mw:<주소>:tsw {d:날짜,k:요일,s:{원래:바꾼},at}, dayByKey가 그날 그 요일에만 적용(다음 날이면 저절로 원래대로).
     선생님 보기(PT통합노트에서 회원 노트를 열면)에도 같은 창고 값으로 바뀐 종목 + "오늘만 바꾼 종목 · 원래 OO"가 보임. 새 종목을 넣으면 EXD에 한 줄 추가 */
  var EXD = {
    "벤치프레스": "대흉근|전면 삼각근 · 삼두|바벨 · 벤치|누워서 바벨을 가슴 위로 밀어 가슴 전체를 키우는 기본 종목이에요.|가슴 가운데가 꽉 차요|어깨 앞이 찝히거나 손목이 꺾여요|날개뼈를 모으고 바를 어깨너비보다 조금 넓게 잡아요;명치 쪽으로 천천히 내려요 (2초 · 들이쉬며);가슴으로 밀어 올려요 (1초 · 후~)|스미스 벤치프레스,플랫 덤벨프레스,뉴텍 체스트 프레스 머신",
    "플랫 덤벨프레스": "대흉근|전면 삼각근 · 삼두|덤벨 · 벤치|덤벨 두 개로 미는 벤치프레스라 가슴을 더 깊게 늘릴 수 있어요.|가슴이 길게 늘었다 모여요|어깨가 앞으로 말려요|덤벨을 가슴 옆에 두고 날개뼈를 모아요;팔꿈치를 45도로 벌리며 내려요 (2초);가슴 위로 모으며 밀어요 (1초 · 후~)|벤치프레스,스미스 벤치프레스,뉴텍 체스트 프레스 머신",
    "인클라인 덤벨 프레스": "대흉근 윗부분|전면 삼각근 · 삼두|덤벨 · 경사 벤치|등받이를 세워 쇄골 아래 윗가슴을 채우는 종목이에요.|쇄골 아래가 꽉 차요|어깨 앞만 아파요|등받이 30~45도, 날개뼈를 모아요;윗가슴 옆으로 내려요 (2초);위로 모으며 밀어요 (1초 · 후~)|스미스 인클라인 프레스,인클라인 프레스 머신,플랫 덤벨프레스",
    "스미스 벤치프레스": "대흉근|전면 삼각근 · 삼두|스미스 머신|레일을 따라 움직여 균형 걱정 없이 가슴에 집중하는 벤치프레스예요.|가슴 가운데가 꽉 차요|어깨 앞이 찝혀요|바가 명치 위로 오게 벤치를 맞춰요;천천히 가슴까지 내려요 (2초);가슴으로 밀어 올려요 (1초 · 후~)|벤치프레스,뉴텍 체스트 프레스 머신,플랫 덤벨프레스",
    "스미스 인클라인 프레스": "대흉근 윗부분|전면 삼각근 · 삼두|스미스 · 경사 벤치|경사 벤치에서 스미스로 윗가슴을 미는 종목이에요.|쇄골 아래가 차요|어깨 앞만 아파요|바가 쇄골 아래로 오게 벤치를 맞춰요;윗가슴까지 내려요 (2초);밀어 올려요 (1초 · 후~)|인클라인 프레스 머신,인클라인 덤벨 프레스,스미스 벤치프레스",
    "인클라인 프레스 머신": "대흉근 윗부분|전면 삼각근 · 삼두|머신 · 등받이 45도|비스듬히 위로 미는 머신이라 윗가슴을 안전하게 채워요.|쇄골 아래가 차요|어깨가 들려요|손잡이가 가슴 위쪽 높이에 오게 의자를 맞춰요;가슴을 내밀고 위로 밀어요 (1초 · 후~);가슴이 늘 때까지 천천히 돌아와요 (2초)|스미스 인클라인 프레스,인클라인 덤벨 프레스,뉴텍 체스트 프레스 머신",
    "체스트 프레스 머신": "대흉근|전면 삼각근 · 삼두|머신|앉아서 앞으로 미는 머신이라 처음 가슴 운동에 좋아요.|가슴이 모이며 차요|어깨가 앞으로 나가요|손잡이가 가슴 가운데 높이로 오게 의자를 맞춰요;등을 붙이고 앞으로 밀어요 (1초 · 후~);가슴이 늘 때까지 돌아와요 (2초)|뉴텍 체스트 프레스 머신,스미스 벤치프레스,케이블 체스트 프레스",
    "뉴텍 체스트 프레스 머신": "대흉근|전면 삼각근 · 삼두|뉴텍 원판식|원판을 꽂아 앞으로 미는 머신이라 무거운 무게도 안정적으로 밀어요.|가슴이 모이며 차요|어깨가 앞으로 나가요|손잡이가 가슴 가운데 높이로 오게 의자를 맞춰요;등을 붙이고 앞으로 밀어요 (1초 · 후~);가슴이 늘 때까지 돌아와요 (2초)|체스트 프레스 머신,스미스 벤치프레스,플랫 덤벨프레스",
    "펙덱 플라이": "대흉근 안쪽|전면 삼각근|펙덱 머신|팔을 껴안듯 모아 가슴 안쪽을 조이는 종목이에요.|가슴 가운데가 쥐어짜져요|어깨 앞이 당겨요|팔꿈치를 살짝 굽히고 어깨 높이로 맞춰요;크게 안듯 모아요 (1초 · 후~);가슴이 늘 때까지 천천히 벌려요 (2초)|케이블 체스트 프레스,플랫 덤벨프레스,체스트 프레스 머신",
    "케이블 체스트 프레스": "대흉근|전면 삼각근 · 삼두|케이블 · 서서|서서 케이블을 앞으로 밀어 끝까지 가슴에 힘이 들어가요.|가슴이 끝까지 조여요|허리가 꺾여요|한 발 앞으로 내딛고 배에 힘을 줘요;앞으로 모으며 밀어요 (1초 · 후~);가슴이 늘 때까지 돌아와요 (2초)|체스트 프레스 머신,펙덱 플라이,뉴텍 체스트 프레스 머신",
    "랙 밴드 푸쉬업": "대흉근|삼두 · 코어|랙 · 밴드|밴드 도움을 받아 몸으로 하는 푸쉬업이에요.|가슴과 팔 뒤가 차요|허리가 처져요|손은 어깨너비보다 조금 넓게, 몸은 일자로;가슴까지 내려가요 (2초);밀어 올라와요 (1초 · 후~)|체스트 프레스 머신,케이블 체스트 프레스,스미스 벤치프레스",
    "랫풀다운": "광배근|대원근 · 이두|케이블 풀다운|위에서 바를 가슴 쪽으로 당겨 등을 넓히는 기본 종목이에요.|겨드랑이 아래 옆구리가 조여요|팔뚝만 아파요|무릎 패드에 다리를 고정하고 가슴을 들어요;팔꿈치를 옆구리로 끌어내려요 (1초 · 후~);천천히 팔을 펴 올려요 (2초)|와이드 풀다운,뉴텍 버티컬 풀다운,어시스트 친업",
    "와이드 풀다운": "광배근|대원근 · 이두|원판식 풀다운 머신|손잡이를 넓게 잡고 끌어내려 등 바깥쪽(날개)을 넓혀요.|겨드랑이 아래가 꽉 조여요|팔뚝만 아프거나 어깨 앞이 찝혀요|허벅지 패드에 고정하고 가슴을 살짝 들어요;팔꿈치를 옆구리로 꽂듯 내려요 (1초 · 후~);버티며 팔을 끝까지 펴 올려요 (2초)|랫풀다운,뉴텍 버티컬 풀다운,어시스트 친업",
    "클로즈그립 랫풀다운": "광배근 아래쪽|대원근 · 이두|케이블 · 좁은 손잡이|좁게 잡아 등 아래쪽까지 길게 당겨요.|등 아래쪽이 조여요|허리가 뒤로 꺾여요|좁은 손잡이를 잡고 가슴을 들어요;명치 쪽으로 당겨요 (1초 · 후~);길게 늘리며 올려요 (2초)|언더그립 랫풀다운,뉴텍 버티컬 풀다운,랫풀다운",
    "언더그립 랫풀다운": "광배근 아래쪽|이두 · 대원근|케이블 · 손바닥 내 쪽|손바닥이 나를 보게 잡아 등 아래와 팔 앞까지 같이 써요.|등 아래와 팔 앞이 차요|팔로만 당겨요|손바닥이 나를 보게 어깨너비로 잡아요;가슴 아래로 당겨요 (1초 · 후~);천천히 올려요 (2초)|클로즈그립 랫풀다운,어시스트 친업,뉴텍 버티컬 풀다운",
    "어시스트 친업": "광배근|이두 · 대원근|어시스트 머신|무릎 패드의 도움으로 턱걸이를 연습하는 종목이에요.|등이 몸을 끌어올려요|어깨가 귀로 올라가요|무릎을 패드에 대고 손잡이를 잡아요;가슴을 손잡이 쪽으로 올려요 (1초 · 후~);천천히 내려와 팔을 펴요 (2초)|랫풀다운,언더그립 랫풀다운,뉴텍 버티컬 풀다운",
    "뉴텍 버티컬 풀다운": "광배근|대원근 · 이두|뉴텍 원판식|수직으로 끌어내려 등 아래쪽까지 길게 써요.|등 아래쪽이 늘었다 조여요|허리가 뒤로 꺾여요|가슴을 들고 손잡이를 잡아요;팔꿈치를 갈비뼈 쪽으로 내려요 (1초 · 후~);천천히 올리며 등을 늘려요 (2초)|와이드 풀다운,랫풀다운,클로즈그립 랫풀다운",
    "뉴텍 시티드 로우 머신": "광배근 · 능형근|후면 삼각근 · 이두|뉴텍 원판식 · 가슴 패드|가슴을 패드에 대고 뒤로 당겨 등 두께를 만들어요.|날개뼈 사이가 모여요|허리를 뒤로 젖혀 당겨요|가슴을 패드에 붙여요;팔꿈치를 뒤로 보내 날개뼈를 모아요 (1초 · 후~);앞으로 늘려요 (2초)|프론트 로우 머신,케이블 시티드 로우,해머스트렝스 로우로우",
    "뉴텍 엠토처 시티드 로우": "광배근 · 능형근|이두|엠토처 원판식|가슴 패드 없이 발판에 발을 대고 앉아 당기는 로우예요.|등 가운데가 조여요|허리가 굽어요|발판에 발을 대고 가슴을 세워요;배꼽 쪽으로 당겨요 (1초 · 후~);등을 늘리며 돌아와요 (2초)|해머스트렝스 로우로우,케이블 시티드 로우,뉴텍 시티드 로우 머신",
    "케이블 시티드 로우": "광배근 · 능형근|이두|케이블|앉아서 케이블을 배꼽 쪽으로 당기는 등 두께 운동이에요.|등 가운데가 조여요|허리로 당겨요|무릎을 살짝 굽히고 가슴을 세워요;배꼽 쪽으로 당겨요 (1초 · 후~);어깨를 앞으로 늘려요 (2초)|뉴텍 엠토처 시티드 로우,언더그립 시티드 로우,해머스트렝스 로우로우",
    "언더그립 시티드 로우": "광배근 아래쪽|이두|케이블 · 일자바|손바닥이 위를 보게 잡아 등 아래쪽을 더 써요.|등 아래가 조여요|팔로만 당겨요|일자바를 손바닥 위로 잡아요;배꼽으로 당겨요 (1초 · 후~);늘리며 돌아와요 (2초)|케이블 시티드 로우,뉴텍 엠토처 시티드 로우,클로즈그립 랫풀다운",
    "해머스트렝스 로우로우": "광배근 · 승모근 중부|이두|원판식 로우 머신|발판에 발을 대고 양손을 옆구리 쪽으로 당기는 로우예요.|옆구리 뒤가 조여요|허리를 젖혀요|가슴을 세우고 손잡이를 잡아요;옆구리로 당겨요 (1초 · 후~);천천히 늘려요 (2초)|뉴텍 엠토처 시티드 로우,케이블 시티드 로우,뉴텍 시티드 로우 머신",
    "프론트 로우 머신": "광배근 · 능형근|후면 삼각근|Torque 원판식 · 가슴 패드|가슴을 패드에 대고 앞 높은 곳의 손잡이를 끌어당겨요.|날개뼈 사이가 모여요|어깨가 들려요|가슴을 패드에 붙여요;가슴 쪽으로 당겨요 (1초 · 후~);팔을 펴며 늘려요 (2초)|뉴텍 시티드 로우 머신,티바로우 머신,케이블 시티드 로우",
    "티바로우 머신": "광배근 · 승모근 중부|후면 삼각근 · 이두|티바 머신|가슴 패드에 기대 당겨 등 두께를 키워요.|등 가운데가 두껍게 차요|허리가 굽어요|가슴을 패드에 대요;배 쪽으로 당겨요 (1초 · 후~);천천히 내려요 (2초)|프론트 로우 머신,뉴텍 시티드 로우 머신,스미스 벤트오버 로우",
    "원암 덤벨 로우": "광배근|능형근 · 이두|덤벨 · 벤치|한 팔씩 당겨 좌우 균형을 맞춰요.|옆구리 뒤가 조여요|몸이 돌아가요|벤치에 손과 무릎을 대고 등은 일자로;골반 쪽으로 당겨요 (1초 · 후~);늘리며 내려요 (2초)|케이블 시티드 로우,해머스트렝스 로우로우,스미스 벤트오버 로우",
    "바벨 로우": "광배근 · 승모근 중부|척추기립근 · 이두|바벨|숙인 자세로 바벨을 배꼽 쪽으로 당겨 등 전체를 두껍게 해요.|날개뼈 사이와 등 옆이 조여요|허리가 아파요|무릎을 살짝 굽히고 상체를 숙여 등은 일자로;배꼽 쪽으로 당겨요 (1초 · 후~);천천히 내려요 (2초)|스미스 벤트오버 로우,티바로우 머신,원암 덤벨 로우",
    "스미스 벤트오버 로우": "광배근 · 승모근 중부|척추기립근 · 이두|스미스|숙인 자세로 바를 배 쪽으로 당겨요.|등 전체가 차요|허리가 아파요|무릎을 살짝 굽히고 상체를 숙여 등은 일자로;배꼽으로 당겨요 (1초 · 후~);천천히 내려요 (2초)|티바로우 머신,원암 덤벨 로우,케이블 시티드 로우",
    "스트레이트 암 풀다운": "광배근|대원근|케이블|팔을 편 채로 내려 광배근만 따로 써요.|겨드랑이 아래가 조여요|팔 뒤만 써요|팔을 거의 펴고 상체를 살짝 숙여요;허벅지 쪽으로 내려요 (1초 · 후~);머리 위로 늘려요 (2초)|케이블 풀오버,클로즈그립 랫풀다운,랫풀다운",
    "케이블 풀오버": "광배근|대원근 · 삼두 긴 쪽|케이블|머리 위에서 허벅지까지 크게 내려 광배근을 길게 써요.|겨드랑이 아래가 길게 늘었다 조여요|허리가 꺾여요|로프를 잡고 상체를 살짝 숙여요;크게 원을 그리며 내려요 (1초 · 후~);머리 위로 늘려요 (2초)|스트레이트 암 풀다운,클로즈그립 랫풀다운,랫풀다운",
    "덤벨 슈러그": "승모근 상부|-|덤벨|어깨를 귀 쪽으로 올려 목 옆 승모근을 키워요.|목 옆이 조여요|목을 돌리거나 앞으로 빼요|덤벨을 몸 옆에 들고 서요;어깨를 귀 쪽으로 올려요 (1초);천천히 내려요 (2초)|스미스 슈러그,티바로우 머신",
    "스미스 슈러그": "승모근 상부|-|스미스|레일을 따라 바를 들어 무겁게 슈러그해요.|목 옆이 조여요|팔로 당겨요|바를 허벅지 앞에 들고 서요;어깨를 귀 쪽으로 올려요 (1초);천천히 내려요 (2초)|덤벨 슈러그,티바로우 머신",
    "백 익스텐션": "햄스트링 · 대둔근|척추기립근|45도 백 익스텐션 벤치|골반을 접었다 펴며 허벅지 뒤와 엉덩이를 길러요.|허벅지 뒤와 엉덩이 아래가 차요|허리만 뻐근하거나 꺾여요|골반을 패드 끝에 걸치고 무게는 가슴에 안아요;등을 편 채 상체를 숙여 내려가요 (2초);엉덩이를 조이며 몸이 일자까지 올라와요 (1초 · 후~)|힙 익스텐션,덤벨 RDL,힙쓰러스트 머신",
    "숄더 프레스 머신": "전면 · 측면 삼각근|삼두|머신|앉아서 위로 밀어 어깨를 둥글게 만들어요.|어깨 앞과 옆이 차요|허리가 뜨거나 목이 움츠러들어요|손잡이가 어깨 높이로 오게 의자를 맞춰요;머리 위로 밀어요 (1초 · 후~);귀 높이까지 내려요 (2초)|덤벨 숄더 프레스,스미스 숄더 프레스,바벨 숄더프레스",
    "비하인드 넥프레스": "측면 · 전면 삼각근|삼두|바벨 · 스미스|머리 뒤에서 밀어 어깨 옆을 써요. 어깨가 유연할 때만 해요.|어깨 옆이 차요|어깨 뒤가 찌릿해요|바를 넓게 잡고 등을 세워요;귀 뒤까지 천천히 내려요 (2초);위로 밀어요 (1초 · 후~)|스미스 숄더 프레스,숄더 프레스 머신,덤벨 숄더 프레스",
    "덤벨 숄더 프레스": "전면 · 측면 삼각근|삼두|덤벨 · 벤치|덤벨을 머리 위로 밀어 어깨를 키워요.|어깨가 둥글게 차요|허리가 꺾여요|등받이를 세우고 덤벨을 귀 옆에 둬요;위로 모으며 밀어요 (1초 · 후~);귀 높이까지 내려요 (2초)|숄더 프레스 머신,바벨 숄더프레스,스미스 숄더 프레스",
    "바이킹 프레스": "전면 · 측면 삼각근|삼두 · 상부 승모근|바이킹 프레스 머신 · 서서|서서 어깨 앞 손잡이를 머리 위로 밀어 어깨 전체를 키워요.|어깨 앞과 옆이 꽉 차요|허리가 뒤로 꺾여요|손잡이를 턱 높이에 잡고 배에 힘;머리 위로 곧게 밀어요 (1초 · 후~);턱 높이까지 버티며 내려요 (2초)|숄더 프레스 머신,바벨 숄더프레스,덤벨 숄더 프레스",
    "바벨 숄더프레스": "전면 삼각근|측면 삼각근 · 삼두|바벨 · 벤치|벤치에 앉아 바벨을 머리 위로 미는 종목이에요.|어깨 앞이 차요|허리가 꺾여요|바를 쇄골 앞에 두고 등을 세워요;머리 위로 밀어요 (1초 · 후~);쇄골까지 내려요 (2초)|스미스 숄더 프레스,덤벨 숄더 프레스,숄더 프레스 머신",
    "스미스 숄더 프레스": "전면 · 측면 삼각근|삼두|스미스 · 벤치|레일을 따라 위로 밀어 균형 걱정 없이 어깨에 집중해요.|어깨 앞과 옆이 차요|허리가 꺾여요|바가 턱 앞에 오게 벤치를 맞춰요;머리 위로 밀어요 (1초 · 후~);턱 높이까지 내려요 (2초)|바벨 숄더프레스,숄더 프레스 머신,덤벨 숄더 프레스",
    "사이드 레터럴 레이즈 머신": "측면 삼각근|승모근 상부|스탠딩 머신|서서 긴 손잡이를 옆으로 들어 어깨 옆을 넓혀요.|어깨 옆이 타요|목 옆(승모근)만 올라가요|패드에 몸을 붙이고 서요;팔꿈치로 옆으로 들어요 (1초 · 후~);천천히 내려요 (2초)|시티드 레터럴 레이즈,사이드 레터럴 레이즈,숄더 프레스 머신",
    "사이드 레터럴 레이즈": "측면 삼각근|승모근 상부|덤벨|덤벨을 옆으로 들어 어깨를 넓혀요.|어깨 옆이 타요|목 옆만 올라가요|덤벨을 몸 옆에, 상체를 살짝 숙여요;팔꿈치로 어깨 높이까지 들어요 (1초 · 후~);천천히 내려요 (2초)|사이드 레터럴 레이즈 머신,시티드 레터럴 레이즈,숄더 프레스 머신",
    "시티드 레터럴 레이즈": "측면 삼각근|승모근 상부|덤벨 · 벤치|앉아서 반동 없이 옆으로 들어 어깨 옆만 써요.|어깨 옆이 타요|몸을 흔들어요|벤치에 앉아 덤벨을 옆에 둬요;어깨 높이까지 들어요 (1초 · 후~);천천히 내려요 (2초)|사이드 레터럴 레이즈 머신,사이드 레터럴 레이즈,숄더 프레스 머신",
    "덤벨 프론트 레이즈": "전면 삼각근|측면 삼각근 · 윗가슴|덤벨 1개|덤벨 하나를 두 손으로 잡고 앞으로 들어 어깨 앞을 따로 써요.|어깨 앞이 차요|허리 반동으로 들어요|팔은 거의 편 채로 잡아요;어깨~눈높이까지 들어요 (1초 · 후~);천천히 내려요 (2초)|케이블 프론트 레이즈,덤벨 숄더 프레스,사이드 레터럴 레이즈 머신",
    "케이블 프론트 레이즈": "전면 삼각근|윗가슴|케이블|앞으로 들어 어깨 앞을 따로 써요.|어깨 앞이 차요|허리 반동으로 들어요|케이블을 다리 사이로 잡아요;눈높이까지 들어요 (1초 · 후~);천천히 내려요 (2초)|덤벨 숄더 프레스,바벨 숄더프레스,숄더 프레스 머신",
    "시티드 페이스풀": "후면 삼각근|능형근 · 회전근|케이블 · 앉아서|얼굴 쪽으로 당겨 어깨 뒤를 키우고 굽은 자세를 잡아요.|어깨 뒤가 조여요|팔로만 당겨요|로프를 잡고 가슴을 세워요;얼굴 쪽으로 벌리며 당겨요 (1초 · 후~);천천히 펴요 (2초)|스탠딩 페이스풀,리버스 펙덱,프론트 로우 머신",
    "스탠딩 페이스풀": "후면 삼각근|능형근 · 회전근|케이블 · 서서|서서 얼굴 쪽으로 당겨 어깨 뒤와 자세를 잡아요.|어깨 뒤가 조여요|허리로 당겨요|로프를 눈높이에 맞춰요;얼굴 쪽으로 벌리며 당겨요 (1초 · 후~);천천히 펴요 (2초)|시티드 페이스풀,리버스 펙덱,프론트 로우 머신",
    "리버스 펙덱": "후면 삼각근|능형근|펙덱 머신|펙덱에 반대로 앉아 팔을 뒤로 벌려 어깨 뒤를 써요.|어깨 뒤가 타요|목 옆만 써요|가슴을 패드에 대고 손잡이는 어깨 높이로;팔을 옆으로 벌려요 (1초 · 후~);천천히 모아요 (2초)|시티드 페이스풀,스탠딩 페이스풀,프론트 로우 머신",
    "케이블 리버스 플라이": "후면 삼각근|능형근 · 승모근 중부|케이블 · 서서|어깨 높이 케이블을 엇갈려 잡고 옆으로 벌려 어깨 뒤를 써요.|어깨 뒤가 조여요|목·승모만 써요|케이블은 어깨 높이, 엇갈려 잡고 가슴 펴기;팔을 옆으로 활짝 벌려요 (1초 · 후~);천천히 앞으로 모아요 (2초)|리버스 펙덱,스탠딩 페이스풀,시티드 페이스풀",
    "덤벨 컬": "이두|전완근|덤벨|덤벨을 들어 올려 팔 앞을 키워요.|팔 앞이 차요|어깨가 앞으로 나와요|팔꿈치를 옆구리에 고정해요;들어 올려요 (1초 · 후~);천천히 내려요 (2초)|해머 컬,프리처 컬 머신,인클라인 덤벨 컬",
    "해머 컬": "이두 · 상완근|전완근|덤벨|엄지가 위를 보게 잡아 팔 앞과 팔뚝을 같이 써요.|팔 앞 바깥쪽이 차요|몸을 흔들어요|손바닥이 서로 마주 보게 잡아요;들어 올려요 (1초 · 후~);천천히 내려요 (2초)|덤벨 컬,프리처 컬 머신,스파이더 컬",
    "인클라인 덤벨 컬": "이두(길게)|전완근|덤벨 · 경사 벤치|팔을 뒤로 늘인 채 컬해서 이두를 길게 써요.|팔 앞이 길게 늘었다 조여요|어깨가 앞으로 나와요|등받이 45~60도, 팔을 늘어뜨려요;들어 올려요 (1초 · 후~);끝까지 늘려 내려요 (2초)|덤벨 컬,스파이더 컬,프리처 컬 머신",
    "스파이더 컬": "이두(짧게)|전완근|덤벨 · 경사 벤치|엎드려 팔을 늘어뜨리고 컬해 이두 끝까지 조여요.|팔 앞이 꽉 조여요|반동으로 들어요|벤치에 가슴을 대고 엎드려요;끝까지 말아 올려요 (1초 · 후~);천천히 내려요 (2초)|프리처 컬 머신,덤벨 컬,인클라인 덤벨 컬",
    "프리처 컬 머신": "이두|전완근|머신|팔을 패드에 고정해 반동 없이 이두를 써요.|팔 앞이 차요|팔꿈치가 패드에서 들려요|겨드랑이를 패드에 붙여요;말아 올려요 (1초 · 후~);끝까지 펴요 (2초)|스파이더 컬,덤벨 컬,해머 컬",
    "케이블 푸쉬다운": "삼두|-|케이블|케이블을 아래로 밀어 팔 뒤를 써요.|팔 뒤가 차요|팔꿈치가 벌어지거나 움직여요|팔꿈치를 옆구리에 고정해요;아래로 쭉 펴요 (1초 · 후~);명치까지 올려요 (2초)|오버헤드 익스텐션,덤벨 오버헤드 익스텐션",
    "오버헤드 익스텐션": "삼두(길게)|-|케이블|머리 위로 펴서 삼두 긴 쪽까지 늘려요.|팔 뒤가 길게 늘었다 조여요|팔꿈치가 벌어져요|등을 돌려 서서 로프를 머리 뒤로;앞으로 쭉 펴요 (1초 · 후~);머리 뒤로 늘려요 (2초)|덤벨 오버헤드 익스텐션,케이블 푸쉬다운",
    "덤벨 오버헤드 익스텐션": "삼두(길게)|-|덤벨|덤벨 하나를 머리 위로 들고 펴서 팔 뒤를 늘려요.|팔 뒤가 길게 늘었다 조여요|허리가 꺾여요|덤벨을 두 손으로 머리 위에 들어요;머리 뒤로 내려요 (2초);위로 쭉 펴요 (1초 · 후~)|오버헤드 익스텐션,케이블 푸쉬다운",
    "레그 익스텐션": "대퇴사두|-|머신|무릎을 펴서 허벅지 앞만 따로 써요.|허벅지 앞이 타요|무릎이 찌릿해요|무릎이 기계 축에 오게 맞춰요;끝까지 펴고 1초 버텨요 (후~);천천히 내려요 (2초)|핵프레스,레그프레스,핵스쿼트",
    "이너타이": "내전근|-|이너타이 머신|다리를 모아 허벅지 안쪽을 써요.|허벅지 안쪽이 조여요|허리가 떠요|패드를 무릎 안쪽에 대요;다리를 모아요 (1초 · 후~);천천히 벌려요 (2초)|고블릿 스쿼트,레그프레스",
    "굿모닝 아웃타이": "중둔근 · 대둔근|대퇴근막장근 · 척추기립근|아웃타이 머신|아웃타이 머신에서 인사하듯 상체를 숙이며 벌려 엉덩이 옆과 뒤를 같이 써요.|엉덩이 옆과 뒤가 같이 뻐근해요|허리가 뻐근하거나 허벅지 바깥만 아파요|등을 펴고 앉아 무릎 바깥에 패드를 대요;엉덩이를 뒤로 빼며 숙이고 벌려요 (2초 · 후~);천천히 세우며 모아요 (3초)|아웃타이 머신,플레이트 아웃타이,몬스터 글루트 머신",
    "아웃타이 머신": "중둔근|대둔근|아웃타이 머신|다리를 바깥으로 밀어 엉덩이 옆을 써요.|엉덩이 옆이 타요|허벅지 바깥만 써요|상체를 살짝 숙이고 앉아요;바깥으로 밀어요 (1초 · 후~);천천히 모아요 (2초)|플레이트 아웃타이,케이블 힙 킥백,몬스터 글루트 머신",
    "플레이트 아웃타이": "중둔근|대둔근|원판식 아웃타이(부티빌더)|반쯤 앉아 손잡이를 잡고 무릎 바깥 패드를 밀어 엉덩이 옆을 써요.|엉덩이 옆이 타요|허벅지 바깥만 써요|패드에 반쯤 앉아 손잡이를 잡아요;무릎으로 바깥 패드를 밀어요 (1초 · 후~);천천히 모아요 (2초)|아웃타이 머신,케이블 힙 킥백,몬스터 글루트 머신", "불가리안 스플릿 스쿼트": "대둔근 · 햄스트링|대퇴사두 · 중둔근|벤치·맨몸/덤벨|뒷발을 벤치에 올리고 한 다리로 앉았다 일어나요. 엉덩이를 뒤로 빼고 상체를 살짝 숙이면 엉덩이·햄스트링, 상체를 세우면 앞허벅지에 더 들어가요.|엉덩이 아래와 뒷허벅지가 타요|앞무릎이 안으로 모이거나 허리가 꺾여요|뒷발 등을 벤치에, 앞발은 한 걸음 앞에;엉덩이를 뒤로 빼며 내려가요 (2초);앞발 뒤꿈치로 밀고 올라와요 (1초 · 후~)|고블릿 스쿼트,핵프레스,레그프레스",
    "레그프레스": "대퇴사두 · 대둔근|햄스트링|원판식|기대 앉아 발판을 밀어 하체 전체를 써요.|허벅지와 엉덩이가 차요|허리가 패드에서 떨어져요|발을 어깨너비로 발판 가운데에 둬요;무릎을 가슴 쪽으로 내려요 (2초);발 전체로 밀어요 (1초 · 후~)|핵프레스,핵스쿼트,스미스 스쿼트",
    "시티드 레그프레스 머신": "대퇴사두 · 대둔근|햄스트링 · 내전근|머신(무게 스택)|세운 발판에 발을 대고 뒤로 기대 앉아, 무릎을 접었다 밀어 하체 전체를 써요. 좌석이 레일 따라 움직여요.|허벅지 앞과 엉덩이가 차요|엉덩이·허리가 등받이에서 떨어지거나 무릎 안쪽이 찌릿해요|등·엉덩이를 등받이에 붙이고 발은 어깨너비로 발판 가운데;무릎을 가슴 쪽으로 천천히 접어요 (2초);발바닥 전체로 밀어 다리를 펴요 (1초 · 후~)|레그프레스,핵스쿼트,핵프레스",
    "핵프레스": "대퇴사두|대둔근|엠토처 원판식|비스듬한 레일에 기대 발판을 밀어 허벅지 앞을 집중해서 키워요.|허벅지 앞이 타요|무릎 안쪽이 찌릿해요|발을 어깨너비로 발판 가운데에 둬요;깊게 내려가요 (2초);발 전체로 밀어 올려요 (1초 · 후~)|핵스쿼트,레그프레스,스미스 스쿼트",
    "핵스쿼트": "대퇴사두|대둔근|핵스쿼트 머신|어깨 패드에 기대 앉았다 일어나 허벅지 앞을 써요.|허벅지 앞이 차요|무릎이 안으로 모여요|어깨를 패드에 대고 발은 어깨너비로;깊게 앉아요 (2초);밀고 일어나요 (1초 · 후~)|핵프레스,레그프레스,스미스 스쿼트",
    "바벨 스쿼트": "대퇴사두 · 대둔근|내전근 · 코어|바벨 · 파워랙|바벨을 등에 메고 앉았다 일어나는 하체 기본 종목이에요.|허벅지와 엉덩이가 꽉 차요|허리가 굽거나 무릎이 안으로 모여요|바를 등 위(승모근)에, 발은 어깨너비로;엉덩이를 뒤로 빼며 깊게 앉아요 (2초);발바닥 전체로 밀고 일어나요 (1초 · 후~)|스미스 스쿼트,핵스쿼트,레그프레스",
    "스미스 스쿼트": "대퇴사두 · 대둔근|코어|스미스|레일을 따라 균형 걱정 없이 스쿼트해요.|허벅지와 엉덩이가 차요|허리가 굽어요|바를 등 위에, 발은 살짝 앞으로;엉덩이를 뒤로 빼며 앉아요 (2초);밀고 일어나요 (1초 · 후~)|핵스쿼트,레그프레스,고블릿 스쿼트",
    "고블릿 스쿼트": "대퇴사두 · 대둔근|코어|덤벨|덤벨을 가슴에 안고 앉아 하체와 자세를 같이 익혀요.|허벅지와 엉덩이가 차요|무릎이 안으로 모여요|덤벨을 가슴에, 발은 어깨너비로;팔꿈치가 무릎 사이로 오게 앉아요 (2초);밀고 일어나요 (1초 · 후~)|스미스 스쿼트,레그프레스,핵프레스",
    "라잉 레그컬": "햄스트링|종아리|머신|엎드려 다리를 접어 허벅지 뒤를 써요.|허벅지 뒤가 조여요|엉덩이가 들려요|무릎을 패드 끝에 맞추고 엎드려요;발목을 엉덩이 쪽으로 접어요 (1초 · 후~);천천히 펴요 (2초)|덤벨 RDL,백 익스텐션",
    "덤벨 RDL": "햄스트링 · 대둔근|척추기립근|덤벨|엉덩이를 뒤로 빼며 숙여 허벅지 뒤를 길게 늘려요.|허벅지 뒤가 길게 늘어나요|허리가 굽어요|덤벨을 허벅지 앞에, 무릎은 살짝;엉덩이를 뒤로 빼며 숙여요 (2초);엉덩이를 밀며 일어나요 (1초 · 후~)|라잉 레그컬,백 익스텐션,힙 익스텐션",
    "힙쓰러스트 머신": "대둔근|햄스트링|머신|등을 기대고 골반을 밀어 올려 엉덩이를 키워요.|엉덩이가 꽉 조여요|허리가 꺾여요|등을 패드에, 벨트는 골반 위에;골반을 밀어 올리고 1초 조여요 (후~);천천히 내려요 (2초)|몬스터 글루트 머신,힙 익스텐션,케이블 힙 킥백",
    "몬스터 글루트 머신": "대둔근|중둔근 · 햄스트링|원판식|벨트를 차고 앉아 레버를 밀어 엉덩이를 써요.|엉덩이 아래가 조여요|허리가 떠요|벨트를 차고 등을 붙여요;레버를 밀어요 (1초 · 후~);천천히 돌아와요 (2초)|힙쓰러스트 머신,힙 익스텐션,케이블 힙 킥백",
    "케이블 힙 킥백": "대둔근|중둔근|케이블|한 다리씩 뒤로 차서 엉덩이를 조여요.|엉덩이가 조여요|허리로 차요|발목에 스트랩, 상체를 살짝 숙여요;뒤로 차며 조여요 (1초 · 후~);천천히 돌아와요 (2초)|힙 익스텐션,힙쓰러스트 머신,아웃타이 머신",
    "힙 익스텐션": "대둔근|햄스트링|머신|다리를 뒤로 밀어 엉덩이를 써요.|엉덩이가 조여요|허리가 꺾여요|패드에 몸을 붙여요;다리를 뒤로 밀어요 (1초 · 후~);천천히 돌아와요 (2초)|케이블 힙 킥백,힙쓰러스트 머신,몬스터 글루트 머신",
    "플랭크": "복근|코어 전체|맨몸|팔꿈치로 버티며 몸통 힘을 길러요.|배가 단단해요|허리가 아파요|팔꿈치는 어깨 아래, 몸은 일자로;배에 힘을 주고 버텨요;숨은 천천히 계속 쉬어요|백 익스텐션"
  };
  /* 복습지·루틴에 다른 이름으로 적힌 것 → EXD 이름 */
  var EXD_ALIAS = { "바벨로우": "바벨 로우", "벤트오버 바벨 로우": "바벨 로우", "바이킹프레스": "바이킹 프레스", "불가리안 스쿼트": "불가리안 스플릿 스쿼트", "리버스 펙덱 플라이": "리버스 펙덱", "힙쓰러스트": "힙쓰러스트 머신", "로우로우": "해머스트렝스 로우로우", "해머 로우로우": "해머스트렝스 로우로우", "레그 프레스": "레그프레스",
    "스미스 인클라인": "스미스 인클라인 프레스", "펙덱": "펙덱 플라이", "체스트프레스": "체스트 프레스 머신", "뉴텍 인클라인 프레스 머신": "인클라인 프레스 머신", "엠토처 시티드 로우": "뉴텍 엠토처 시티드 로우",
    "뉴텍 엠토처 시티드로우": "뉴텍 엠토처 시티드 로우", "뉴텍 체스트 프레스": "뉴텍 체스트 프레스 머신", "시티드 로우 머신": "뉴텍 시티드 로우 머신", "페이스풀": "스탠딩 페이스풀", "레터럴 머신": "사이드 레터럴 레이즈 머신",
    "고블렛 스쿼트": "고블릿 스쿼트", "레그컬": "라잉 레그컬", "케이블 푸시다운": "케이블 푸쉬다운", "와이드 랫풀다운": "와이드 풀다운", "버티컬 풀다운": "뉴텍 버티컬 풀다운", "백익스텐션": "백 익스텐션", "45도 백 익스텐션": "백 익스텐션" };
  var EXD_CAT = {}; RT_CAT.forEach(function (c) { c[1].forEach(function (n) { EXD_CAT[n] = c[0]; }); });
  var EXD_N = {}; Object.keys(EXD).forEach(function (n) { EXD_N[fnorm(n)] = n; }); Object.keys(EXD_ALIAS).forEach(function (n) { EXD_N[fnorm(n)] = EXD_ALIAS[n]; });
  function exKey(n) {
    n = String(n || "").replace(/\s*\(.*\)\s*$/, "");
    if (EXD[n]) return n;
    var k = EXD_N[fnorm(n)]; if (k) return k;
    var f = itemForm({ name: n });
    if (f) { var nm = [f.exercise].concat(f.also || []); for (var i = 0; i < nm.length; i++) if (EXD_N[fnorm(nm[i])]) return EXD_N[fnorm(nm[i])]; }
    return "";
  }
  function exGet(n) {
    var k = exKey(n); if (!k) return null;
    var p = EXD[k].split("|");
    return { n: k, main: p[0], sub: p[1] === "-" ? "" : p[1], gear: p[2], what: p[3], ok: p[4], stop: p[5], steps: p[6].split(";"), alts: p[7] ? p[7].split(",") : [], cat: EXD_CAT[k] || "", en: rtEnOf(k) };
  }
  function exFormOf(n) {   /* 이 종목 복습지(배운 종목) — 이름·also·별명이 같으면 */
    var f = itemForm({ name: n }); if (f) return f;
    var k = exKey(n); if (!k) return null;
    var ix = formIx();
    if (!ix.x) { ix.x = Object.create(null); ix.F.forEach(function (x) { var q = exKey(x.exercise); if (q && !ix.x[q]) ix.x[q] = x; }); }
    return ix.x[k] || null;
  }
  function exAlts(n) {
    var e = exGet(n), out = e ? e.alts.slice() : [];
    if (!out.length && !isCardio(n)) {   /* 사전에 없는 종목(복습지만 있는 새 종목) → 같은 부위에서 배운 종목 먼저 */
      var c = w2Cat(n), cand = [];
      RT_CAT.forEach(function (x) { if (x[0] === c) cand = x[1].slice(); });
      cand = cand.filter(function (y) { return fnorm(y) !== fnorm(n) && w2Same(n, y); });
      cand.sort(function (a, b) { return (exFormOf(a) ? 0 : 1) - (exFormOf(b) ? 0 : 1); });
      out = cand;
    }
    return out.slice(0, 3);
  }
  function exHref(n) { return "#ex-" + encodeURIComponent(exKey(n) || n); }
  var EX_SWAP_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/></svg>';
  function exAltBtn(n, dict, k) {
    if (isCardio(n) || !exAlts(n).length) return "";
    var e = dict && exGet(n);
    return '<div class="exbar">' + (e ? '<a class="exbar-d" href="' + exHref(n) + '">운동 사전</a>' : '') +
      '<button type="button" class="exbar-a" data-exalt="' + esc(n) + '"' + (k ? ' data-exk="' + esc(k) + '"' : '') + '>' + EX_SWAP_IC + '<span><b>기구 사용 중이에요</b><small>비슷한 종목으로 대신하기</small></span><i aria-hidden="true">›</i></button></div>';
  }
  function exRowIc(a) {   /* 운동 사전 아이콘은 그 줄이 보일 때 그림(2027-01-02 최적화 — 75개를 한꺼번에 그려 느렸음). setupForms apply가 부름 */
    var c = a.querySelector(".exr-c[data-ic]"); if (!c) return;
    c.insertAdjacentHTML("afterbegin", img(c.getAttribute("data-ic"), "icn exr-i")); c.removeAttribute("data-ic");
  }
  function exRow(n) {
    var e = exGet(n), f = exFormOf(n);
    return '<a class="exr' + (f ? ' on' : '') + '" data-cat="' + esc(e.cat) + '" data-q="' + esc(fnorm(n + " " + e.en + " " + e.main + " " + e.gear + " " + e.cat)) + '" href="' + exHref(n) + '">' +
      '<span class="exr-c" data-ic="' + esc(iconOf({ name: n })) + '">' + (f ? '<i class="exr-tag">복습지</i>' : '') + '</span><b>' + esc(n) + '</b><small>' + esc(e.main) + '</small></a>';   /* 2026-11-28 "너무 길다" → 3칸 격자 */
  }
  function renderEx(n) {   /* 2026-12-11 개편 시안 적용 7단계: 큰 제목 + 근육 칩 · 성공/멈춤은 ✓·X 줄 · 동작은 번호 줄 */
    var e = exGet(n), f = exFormOf(e.n);
    var h = '<div class="g5"><a class="back" href="#forms">← 자세 복습지</a>' + g5Top(e.n, '운동 사전' + (e.cat ? ' · ' + e.cat : '')) +
      '<div class="g5-chips g5-exc"><span class="on">주동근 · ' + esc(e.main) + '</span>' + (e.sub ? '<span>보조 · ' + esc(e.sub) + '</span>' : '') + '<span>' + esc(e.gear) + '</span></div>';
    h += f ? '<a class="exmine" href="#form-' + esc(f.id) + '"><span class="thumb"><img src="' + esc(f.dir) + 'poster.jpg" alt="" loading="lazy"></span><span><b>내 복습지 보기</b><small>' + esc(f.date) + ' 수업 영상 · 잘한 점 · O/X</small></span><i aria-hidden="true">›</i></a>'
      : '<div class="exnot">아직 수업에서 배우지 않은 종목이에요. ' + esc(SITE.trainer || "선생님") + ' 선생님과 배우면 <b>내 영상으로 된 복습지</b>가 여기에 생겨요.</div>';
    h += exAltBtn(e.n);
    h += '<section>' + head("", "이런 운동이에요", "") + '<div class="panel g5-list"><p class="g5-what">' + esc(e.what) + '</p>' +
      g5Row(G5OK, "", e.ok, "이 느낌이면 성공") + g5Row(G5NO, "", e.stop, "이 느낌이면 멈춰요") + '</div></section>';
    h += '<section>' + head("", "동작 3단계", "처음엔 가벼운 무게로 감부터") + '<ol class="panel g5-num">' + e.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol></section>';
    return h + remember() + '</div>';
  }

  /* 오늘만 바꾸기 */
  var TSW_LS = "ptnote:" + SLUG + ":tsw", TSW = null;
  try { TSW = JSON.parse(localStorage.getItem(TSW_LS) || "null"); } catch (e) {}
  function tswMap(k) { return TSW && TSW.d === ymd(new Date()) && TSW.k === k && TSW.s || null; }
  function tswSet(k, from, to) {
    var t = ymd(new Date());
    if (!TSW || TSW.d !== t || TSW.k !== k) TSW = { d: t, k: k, s: {} };
    if (!to || to === from) delete TSW.s[from]; else TSW.s[from] = to;
    TSW.at = Date.now();
    try { localStorage.setItem(TSW_LS, JSON.stringify(TSW)); } catch (e) {}
    if (ATT_API && !DEMO && !COACH_MODE) kvPut("mw:" + SLUG + ":tsw", TSW);
  }
  /* 2026-12-15 회원님이 루틴을 직접 고쳐 저장하면 '오늘만 바꾸기'는 끔 — 고친 루틴 위에 예전 바꾸기가 겹쳐 "종목이 안 바뀐" 것처럼 보였음 */
  function tswClear() {
    if (!TSW || TSW.d !== ymd(new Date()) || !TSW.s || !Object.keys(TSW.s).length) return;
    TSW = { d: TSW.d, k: TSW.k, s: {}, at: Date.now() };
    try { localStorage.setItem(TSW_LS, JSON.stringify(TSW)); } catch (e) {}
    if (ATT_API && !DEMO && !COACH_MODE) kvPut("mw:" + SLUG + ":tsw", TSW);
  }
  function tswServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":tsw"];
    if (!v || typeof v !== "object" || !v.s || typeof v.s !== "object") return;
    if (!TSW || (v.at || 0) > (TSW.at || 0)) { TSW = v; try { localStorage.setItem(TSW_LS, JSON.stringify(v)); } catch (e) {} }
  }
  var EX_LV = ["가장 비슷", "비슷", "대신 가능"], EX_TIP = ["평소 무게 그대로 시작해도 괜찮아요", "처음엔 평소 무게의 80%로 시작해요", "느낌이 조금 달라요 · 평소의 70%로 자세 먼저"];
  /* 2026-12-19 용준님 "오늘 루틴만 바꿀 수 있어요 → 다른 날도" — 루틴 고치기가 켜진 회원님(MEM_EDIT)은 다른 요일 종목도 '기구 사용 중이에요'·종목 자세히에서 바로 바꿈.
     다른 요일은 '오늘만'이 아니라 그 요일 루틴을 고치는 것 → 고치기 화면으로 넘어가 바꿔 두고, 저장은 회원님이(되돌리기 알림 있음). 오늘은 예전처럼 오늘만 바꾸기 */
  function rtEditAt(k) {   /* 고치기 화면을 그 요일로 열기 (옮긴 날이면 원래 요일) */
    var d0 = dayByKey(k), rk = (d0 && d0.mvFrom) || k;
    if (!RT_EDIT) {
      var dr = rtDraftGet();
      RT_EDIT = { saved: clone(M.routine), dirty: 0, src: rtSrc() };
      if (dr) { M.routine = clone(dr.routine); RT_EDIT.dirty = dr.dirty || 1; }
      useMark("내 루틴 고치기");
    }
    if (location.hash !== "#routine-" + rk) { LINKAT = Date.now(); location.hash = "#routine-" + rk; }
    return rk;
  }
  function rtSwapOn(k, from, to) {
    var rk = rtEditAt(k), d = dayByKey(rk), i = -1;
    (d && d.items || []).forEach(function (x, j) { if (i < 0 && x.name === from) i = j; });
    if (i < 0) { rerender(); attToast(dayName(rk) + " 루틴에서 " + from + "을(를) 못 찾았어요 · 직접 골라 주세요"); return; }
    var it = d.items[i], o = w2DoneMap()[to] || {}, out = { name: to, en: rtEnOf(to), tip: "", sets: clone(it.sets) };
    if (it.tag) out.tag = it.tag;
    if (isCardio(to) !== isCardio(it.name)) out.sets = w2NewItem({ name: to }).sets;
    else if ((o.kg || clsPrevSets(to)) && !isCardio(to)) out.sets = clsFill(out.sets, to, o.kg);
    d.items[i] = out; W2E_OPEN = -1; W2E_UNDO = { dk: rk, at: i, it: it, now: out, swap: 1 };
    rtDirty();
    attToast(dayName(rk) + " · " + from + " → " + to + " · 아래 저장을 눌러야 루틴이 바뀌어요", "되돌리기", function () { w2eUndo(rk); });
  }
  function exAlt(n, vk) {
    var tk = todayKey(), dk = vk && vk !== tk && dayByKey(vk) ? vk : tk, other = dk !== tk, d = dayByKey(dk), cur = null, k0 = exKey(n), fn = fnorm(n);
    ((d && !d.rest && d.items) || []).forEach(function (it) {
      if (cur) return;
      if (fnorm(it.name) === fn || (it.swapFrom && fnorm(it.swapFrom) === fn) || (k0 && (exKey(it.name) === k0 || exKey(it.swapFrom) === k0))) cur = it;
    });
    var orig = cur ? (cur.swapFrom || cur.name) : n, base = cur && cur.swapFrom ? cur.swapFrom : n;
    var can = !!cur && !DEMO && !COACH_MODE && (!other || MEM_EDIT), alts = exAlts(base).filter(function (a) { return !cur || fnorm(a) !== fnorm(cur.name); });
    if (cur && cur.swapFrom) alts.unshift(cur.swapFrom);
    var hasD = {}; if (other) ((d && d.items) || []).forEach(function (x) { hasD[x.name] = 1; });   /* 다른 요일: 그날에 벌써 있는 종목으로는 못 바꿈(같은 종목 두 개 막기) */
    function card(a, i) {
      var e = exGet(a), f = exFormOf(a), back = cur && cur.swapFrom === a;
      return '<div class="exa"><div class="exa-h"><b>' + esc(a) + '</b><i class="lv' + (back ? ' bk' : i === 0 ? ' l0' : i === 1 ? ' l1' : '') + '">' + (back ? '원래 종목' : EX_LV[Math.min(i, 2)]) + '</i></div>' +
        '<div class="exa-c">' + (e ? '<span>' + esc(e.main) + '</span><span>' + esc(e.gear) + '</span>' : '') + (f ? '<span class="lr">배운 종목</span>' : '') + '</div>' +
        (back ? '' : '<p>' + EX_TIP[Math.min(i, 2)] + '</p>') +
        '<div class="exa-b"><a href="' + (f ? '#form-' + esc(f.id) : exHref(a)) + '">' + (f ? '내 복습지 보기' : '자세 보기') + '</a>' +
        (can && !back && hasD[a] ? '<button type="button" disabled>이날에 벌써 있어요</button>' : can ? '<button type="button" data-exsw="' + esc(a) + '">' + (back ? '원래대로 되돌리기' : other ? dayName(dk) + ' 루틴에서 바꾸기' : '오늘 루틴에서 바꾸기') + '</button>' : '') + '</div></div>';
    }
    var i0 = cur && cur.swapFrom ? -1 : 0;
    var html = '<div class="w2-grab" aria-hidden="true"></div><div class="w2-dh"><button type="button" class="w2-x" data-w2x aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div><h2>' + esc(cur ? cur.name : n) + ' 대신</h2><small>같은 근육 · 우리 매장 기구 · 비슷한 순서로 골랐어요</small></div></div>' +
      '<div class="w2-body">' + alts.map(function (a, i) { return card(a, i + i0); }).join("") +
      '<p class="exa-note">' + (can && other ? dayName(dk) + ' 루틴이 바뀌어요 · 고치기 화면에서 확인하고 저장을 눌러 주세요' : can ? '오늘만 바뀌고 원래 루틴은 그대로예요 · 바꾼 종목은 선생님도 볼 수 있어요' : cur && other && !COACH_MODE ? '다른 요일 종목은 선생님이 루틴 고치기를 열어 주면 바꿀 수 있어요' : cur ? '선생님 보기에서는 바꿀 수 없어요' : '오늘 루틴에 없는 종목이라 자세만 볼 수 있어요') + '</p></div>';
    var ov = w2Open("w2d exalt", html);
    ov.addEventListener("click", function (e) {
      if (e.target.closest("[data-w2x]")) { w2Close(ov); return; }
      var b = e.target.closest("[data-exsw]"); if (!b) return;
      var to = b.getAttribute("data-exsw");
      if (other) { Array.prototype.forEach.call(document.querySelectorAll(".w2ov"), function (o) { w2Close(o); }); setTimeout(function () { rtSwapOn(dk, orig, to); }, 380); return; }
      tswSet(tk, orig, to === orig ? null : to);
      Array.prototype.forEach.call(document.querySelectorAll(".w2ov"), function (o) { w2Close(o); });
      attToast(to === orig ? "원래 종목으로 되돌렸어요" : "오늘만 " + orig + " → " + to);
      setTimeout(rerender, 380);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-exalt]");
    if (b) { e.preventDefault(); exAlt(b.getAttribute("data-exalt"), b.getAttribute("data-exk")); }
  });
  function rtMine() {   /* 이 회원님 루틴에 이미 있는 종목 (이름별 첫 번째) */
    var seen = {}, out = [];
    ((M.routine && M.routine.days) || []).forEach(function (d) { (d.items || []).forEach(function (it) { if (it.name && !seen[it.name]) { seen[it.name] = 1; out.push(it); } }); });
    return out;
  }
  function rtPicker(title, onPick, allowFree, rec, opt) {
    var mine = rtMine(), mineBy = {};
    mine.forEach(function (it) { mineBy[it.name] = it; });
    /* 2026-12-15 opt = { cur: 지금 종목, has: {이날에 있는 종목: 1}, block: 이날에 있는 종목은 못 고름(회원님) } — 같은 종목을 골라 "안 바뀌는" 일 막기 */
    opt = opt || {}; var has = opt.has || {};
    function mark(n) { return n === opt.cur ? ' is-cur' : has[n] ? ' is-has' : ''; }
    function badge(n) { return n === opt.cur ? '<i class="rtp-b">지금 종목</i>' : has[n] ? '<i class="rtp-b">이날에 있음</i>' : ''; }
    function tile(n) {
      return '<button type="button" class="rtp-t' + mark(n) + '" data-n="' + esc(n) + '"><span class="rtp-ic">' + img(iconOf({ name: n }), "", true) + '</span><span class="rtp-n">' + esc(n) + '</span>' + badge(n) + '</button>';
    }
    var chips = [["", "전체"]].concat(mine.length ? [["mine", MEM_EDIT ? "내 루틴" : "이 회원님"]] : []).concat(RT_CAT.map(function (c) { return [c[0], c[0]]; }));
    var body = '<input class="rtp-q" type="search" placeholder="이름으로 찾기 (예: 로우, 레터럴)" aria-label="종목 이름으로 찾기">' +
      '<div class="rts-chips rtp-f">' + chips.map(function (c, i) { return '<button type="button" data-g="' + c[0] + '" aria-pressed="' + (i === 0) + '">' + c[1] + '</button>'; }).join("") + '</div>' +
      '<div class="rtp-list">' +
      (rec && rec.length ? '<div class="rtp-sec" data-g="rec"><h4>추천 · ' + (MEM_EDIT ? '내가' : '회원님이') + ' 했던 종목 (오래 안 한 것부터)</h4><div class="rtp-grid">' + rec.map(function (r) {
        return '<button type="button" class="rtp-t" data-n="' + esc(r.n) + '"><span class="rtp-ic">' + img(iconOf({ name: r.n }), "", true) + '</span><span class="rtp-n">' + esc(r.n) + '<small class="w2e-s">' + esc(r.s) + '</small></span></button>'; }).join("") + '</div></div>' : '') +
      (mine.length ? '<div class="rtp-sec" data-g="mine"><h4>' + (MEM_EDIT ? '내' : '이 회원님') + ' 루틴에 있는 종목</h4><div class="rtp-grid">' + mine.map(function (it) { return tile(it.name); }).join("") + '</div></div>' : '') +
      RT_CAT.map(function (c) { return '<div class="rtp-sec" data-g="' + c[0] + '"><h4>' + c[0] + '</h4><div class="rtp-grid">' + c[1].map(tile).join("") + '</div></div>'; }).join("") +
      '<p class="rtp-none" hidden>찾는 종목이 없어요. 아래 "직접 입력"으로 넣어 주세요</p></div>' +
      (allowFree ? '<button type="button" class="rtadd rtp-free">✎ 목록에 없는 종목 직접 입력</button>' : '');
    var sh = rtSheet(title, body, null, false);
    sh.classList.add("rtp");
    var q = sh.querySelector(".rtp-q"), g = "";
    function filt() {
      var k = fnorm(q.value), any = false;
      Array.prototype.forEach.call(sh.querySelectorAll(".rtp-sec"), function (sec) {
        var gs = sec.getAttribute("data-g"), vis = 0;
        var secOn = k ? gs !== "mine" && gs !== "rec" : (!g || g === gs);
        Array.prototype.forEach.call(sec.querySelectorAll(".rtp-t"), function (t) {
          var on = secOn && (!k || fnorm(t.getAttribute("data-n")).indexOf(k) >= 0);
          t.hidden = !on; if (on) vis++;
        });
        sec.hidden = !vis; if (vis) any = true;
      });
      sh.querySelector(".rtp-none").hidden = any;
    }
    q.addEventListener("input", function () {   /* 찾을 땐 전체에서 */
      if (q.value && g) { g = ""; Array.prototype.forEach.call(sh.querySelectorAll(".rtp-f button"), function (o, j) { o.setAttribute("aria-pressed", String(!j)); }); }
      filt();
    });
    sh.querySelector(".rtp-f").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      g = b.getAttribute("data-g"); q.value = "";
      Array.prototype.forEach.call(this.children, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      filt(); sh.querySelector(".rtp-list").scrollTop = 0;
    });
    sh.querySelector(".rtp-list").addEventListener("click", function (e) {
      var t = e.target.closest(".rtp-t"); if (!t) return;
      var n = t.getAttribute("data-n"), src = mineBy[n];
      if (n === opt.cur) { attToast("지금 이 종목이에요 · 바꿀 다른 종목을 골라 주세요"); return; }
      if (has[n] && opt.block) { attToast(n + "은(는) 이날에 벌써 있어요 · 다른 종목을 골라 주세요"); return; }
      sh.close();
      onPick({ name: n, en: (src && src.en) || rtEnOf(n), tip: src ? src.tip || "" : "", sets: src ? clone(src.sets) : null });
    });
    var fr = sh.querySelector(".rtp-free");
    if (fr) fr.addEventListener("click", function () { sh.close(); onPick(null); });
    return sh;
  }
  /* 세트 빠르게 넣기 (2026-11-11 "피라미드 3세트 4세트 5세트 다양하게") */
  var RT_PRESETS = {
    pyr: [
      { label: "3세트", reps: [12, 10, 8] },
      { label: "4세트", reps: [15, 12, 10, 8] },
      { label: "5세트", reps: [15, 12, 10, 8, 6] },
      { label: "5세트 고반복", reps: [20, 15, 12, 10, 8] }
    ],
    flat: [
      { label: "15회×3", reps: [15, 15, 15] },
      { label: "12회×3", reps: [12, 12, 12] },
      { label: "12회×4", reps: [12, 12, 12, 12] },
      { label: "10회×4", reps: [10, 10, 10, 10] },
      { label: "10회×5", reps: [10, 10, 10, 10, 10] },
      { label: "20회×3", reps: [20, 20, 20] }
    ]
  };
  function rtItemSheet(dk, i, pre) {
    var d = dayByKey(dk), isNew = i < 0;
    var it = isNew ? { name: pre ? pre.name : "", en: pre ? pre.en : "", tip: pre ? pre.tip : "", sets: pre && pre.sets && pre.sets.length ? pre.sets : pre && isCardio(pre.name) ? [["20분", null]] : [[15, null], [12, null], [10, null]] } : clone(d.items[i]);
    var sets = (it.sets || []).map(function (s) { return [s[0], s[1]]; });
    var body = '<div class="rts-name"><button type="button" class="rts-ic" id="fIc" aria-label="그림 눌러서 종목 바꾸기">' + img(iconOf(it), "", true) + '<i>바꾸기</i></button>' +
      '<label>종목 이름<input id="fName" list="rtNames" autocomplete="off" value="' + esc(it.name) + '" placeholder="예: 랫풀다운"></label></div>' +
      '<datalist id="rtNames">' + rtNames().map(function (n) { return '<option value="' + esc(n) + '">'; }).join("") + '</datalist>' +
      '<p class="rts-hint" id="fIcHint"></p>' +
      '<label>영어 이름 <small>제목 아래 작은 글자</small><input id="fEn" value="' + esc(it.en) + '"></label>' +
      '<div class="rts-l">구분</div><div class="rts-chips" id="fTag">' + [["", "없음"], ["워밍업", "워밍업"], ["선행", "선행"], ["메인", "메인 (금색)"], ["드랍", "드랍"]].map(function (t) {
        return '<button type="button" data-v="' + t[0] + '" aria-pressed="' + ((it.tag || "") === t[0]) + '">' + t[1] + '</button>';
      }).join("") + '</div>' +
      '<label>팁<textarea id="fTip" rows="3">' + esc(it.tip) + '</textarea></label>' +
      '<div class="rts-l">세트 <small>' + (isCardio(it.name) ? '유산소는 횟수 칸에 "20분"처럼 시간을 적고 무게는 비워요' : '횟수에 "30초"처럼 글자도 돼요 · 무게를 비우면 맨몸') + '</small></div><div class="rts-sets" id="fSets"></div>' +
      '<div class="rts-row"><button type="button" class="rtb" id="fAdd">+ 세트 추가</button></div>' +
      '<div class="rts-pre" id="fPre"><div class="rts-l">빠르게 넣기 <small>누르면 세트가 이 모양으로 바뀌어요</small></div>' +
      '<div class="rts-pg"><b>피라미드</b>' + RT_PRESETS.pyr.map(function (p, j) { return '<button type="button" data-p="pyr" data-j="' + j + '">' + p.label + '<small>' + p.reps.join("·") + '</small></button>'; }).join("") + '</div>' +
      '<div class="rts-pg"><b>같은 횟수</b>' + RT_PRESETS.flat.map(function (p, j) { return '<button type="button" data-p="flat" data-j="' + j + '">' + p.label + '<small>' + p.reps.length + '세트</small></button>'; }).join("") + '</div>' +
      '<div class="rts-pg"><b>무게</b><span class="rts-seg" id="fStep">' + [[0, "그대로"], [2, "+2kg씩"], [2.5, "+2.5kg씩"], [5, "+5kg씩"]].map(function (st, j) {
        return '<button type="button" data-s="' + st[0] + '" aria-pressed="' + (j === 0) + '">' + st[1] + '</button>'; }).join("") + '</span></div>' +
      '<p class="rts-hint2">무게는 1세트 칸 기준 — "+5kg씩"이면 세트마다 5kg 올라가요 (피라미드는 횟수가 줄 때 무게를 올리는 방식)</p></div>' +
      (M.forms && M.forms.length ? '<label>자세 복습지 연결 <small>자동 = 이름이 같은 복습지가 올라오면 알아서 붙음</small><select id="fForm"><option value="">자동</option><option value="-"' + (it.form === "-" ? ' selected' : '') + '>연결 안 함</option>' + M.forms.map(function (f) {
        return '<option value="' + esc(f.id) + '"' + (it.form === f.id ? ' selected' : '') + '>' + esc(f.exercise) + ' (' + esc(f.date) + ')</option>';
      }).join("") + '</select></label>' : '');
    var sh = rtSheet(isNew ? dayName(dk) + " · 새 종목 넣기" : "종목 고치기", body, function (sh) {
      readSets();
      var name = fv(sh, "fName");
      if (!name) return "종목 이름을 넣어 주세요";
      if (!sets.length) return "세트를 하나 이상 넣어 주세요";
      for (var k = 0; k < sets.length; k++) if (sets[k][0] === "" || sets[k][0] == null) return (k + 1) + "세트 횟수를 넣어 주세요";
      var out = { name: name, en: fv(sh, "fEn") };
      var tag = sh.querySelector('#fTag [aria-pressed="true"]'); tag = tag ? tag.getAttribute("data-v") : "";
      if (tag) out.tag = tag;
      out.tip = fv(sh, "fTip");
      out.sets = sets;
      var fm = fv(sh, "fForm"); if (fm) out.form = fm;
      if (it.icon && name === it.name) out.icon = it.icon;   /* data.js에서 따로 정한 그림은 이름이 그대로면 유지 */
      if (isNew) d.items.push(out); else d.items[i] = out;
      rtDirty();
    });
    var box = sh.querySelector("#fSets");
    function readSets() {
      sets = Array.prototype.map.call(box.querySelectorAll(".rts-set"), function (row) {
        var r = row.querySelector(".r").value.trim(), k = row.querySelector(".k").value.trim().replace(",", ".");
        return [/^\d+$/.test(r) ? +r : r, k === "" || isNaN(+k) ? null : +k];
      });
    }
    function drawSets() {
      box.innerHTML = sets.map(function (s, j) {
        return '<div class="rts-set"><small>' + (j + 1) + '세트</small><input class="r" inputmode="numeric" value="' + esc(s[0]) + '" aria-label="' + (j + 1) + '세트 횟수"><i>회</i>' +
          '<input class="k" inputmode="decimal" value="' + (s[1] == null ? "" : esc(s[1])) + '" placeholder="맨몸" aria-label="' + (j + 1) + '세트 무게"><i>kg</i>' +
          '<button type="button" class="x" data-j="' + j + '" aria-label="' + (j + 1) + '세트 빼기"' + (sets.length > 1 ? '' : ' disabled') + '>×</button></div>';
      }).join("");
    }
    drawSets();
    box.addEventListener("click", function (e) {
      var x = e.target.closest(".x"); if (!x) return;
      readSets(); sets.splice(+x.getAttribute("data-j"), 1); drawSets();
    });
    sh.querySelector("#fAdd").addEventListener("click", function () {
      readSets(); var last = sets[sets.length - 1] || [12, null]; sets.push([last[0], last[1]]); drawSets();
    });
    var step = 0;
    sh.querySelector("#fStep").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      step = +b.getAttribute("data-s");
      Array.prototype.forEach.call(this.children, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    });
    sh.querySelector("#fPre").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-p]"); if (!b) return;
      readSets();
      var reps = RT_PRESETS[b.getAttribute("data-p")][+b.getAttribute("data-j")].reps;
      var k0 = sets.length ? sets[0][1] : null;
      sets = reps.map(function (r, j) {
        var k = k0 == null ? null : step ? Math.round((k0 + step * j) * 10) / 10 : (sets[j] && sets[j][1] != null ? sets[j][1] : k0);
        return [r, k];
      });
      drawSets();
      Array.prototype.forEach.call(sh.querySelectorAll("#fPre button[data-p]"), function (o) { o.classList.toggle("on", o === b); });
    });
    sh.querySelector("#fTag").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      Array.prototype.forEach.call(this.children, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    });
    var nm = sh.querySelector("#fName"), en = sh.querySelector("#fEn"), hint = sh.querySelector("#fIcHint");
    function onName() {
      var n = nm.value.trim(), k = iconOf({ name: n, icon: n === it.name ? it.icon : null });
      sh.querySelector("#fIc").innerHTML = img(k, "", true) + '<i>바꾸기</i>';
      hint.textContent = n && k === "dumbbell" ? "이 이름은 운동 그림이 없어서 덤벨 그림으로 나와요" : "";
      if (n && RT_EN[n] && (!en.value.trim() || en.getAttribute("data-auto"))) { en.value = RT_EN[n]; en.setAttribute("data-auto", "1"); }
    }
    nm.addEventListener("input", onName);
    en.addEventListener("input", function () { en.removeAttribute("data-auto"); });
    sh.querySelector("#fIc").addEventListener("click", function () {
      rtPicker("종목 바꾸기", function (e) {
        if (!e) { nm.focus(); return; }
        nm.value = e.name; en.value = e.en; en.setAttribute("data-auto", "1"); onName();
      }, false);
    });
    onName();
    if (isNew && !it.name) setTimeout(function () { nm.focus(); }, 50);
  }

  /* 이날 정보 (부위 이름 · 유산소 · 쉬는 날) */
  function rtDaySheet(dk) {
    var d = dayByKey(dk), R = M.routine, plain = !d.pick && !d.cardio_only;
    var body = '<label>부위 이름<input id="dPart" value="' + esc(d.part) + '" placeholder="예: 등 · 팔"></label>' +
      '<label>영어 <small>오른쪽 작은 글자</small><input id="dEn" value="' + esc(d.en) + '"></label>' +
      (plain ? '<label class="rts-ck"><input type="checkbox" id="dCardio"' + (d.cardio ? ' checked' : '') + '> 마무리 유산소' +
        (R.cardio ? ' ' + R.cardio.minutes + '분' : ' (유산소는 제목·계획 고치기에서 정해요)') + '</label>' : '') +
      (d.items && d.items.length ? '<div class="rts-pre"><span class="rts-l">이날 전체 한 번에 <small>누르면 바로 바뀌어요</small></span>' +
        '<div class="rts-seg" id="dBulk"><button type="button" data-kg="-5">−5kg</button><button type="button" data-kg="-2.5">−2.5kg</button><button type="button" data-kg="2.5">+2.5kg</button><button type="button" data-kg="5">+5kg</button>' +
        '<button type="button" data-set="-1">세트 −1</button><button type="button" data-set="1">세트 +1</button></div></div>' : '') +
      '<button type="button" class="rtb" id="dWeek" style="width:100%">다른 날과 바꾸기 · 복사</button>' +
      (!ROT && !d.rest ? '<button type="button" class="rtb warn" id="dRest" data-hold>꾹 눌러 쉬는 날로 바꾸기 (종목도 지워져요)</button>' : '');
    var sh = rtSheet(dayName(dk) + " 정보", body, function (sh) {
      var part = fv(sh, "dPart");
      if (!part) return "부위 이름을 넣어 주세요";
      d.part = part; d.en = fv(sh, "dEn");
      var c = sh.querySelector("#dCardio"); if (c) d.cardio = c.checked;
      rtDirty();
    });
    var bk = sh.querySelector("#dBulk");
    if (bk) bk.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var kg = parseFloat(b.getAttribute("data-kg")), st = parseInt(b.getAttribute("data-set"), 10), n = 0;
      d.items.forEach(function (it) {
        if (!it.sets || !it.sets.length) return;
        if (kg) it.sets.forEach(function (x) { var v = parseFloat(x[1]); if (isFinite(v) && v > 0) { x[1] = Math.max(0, Math.round((v + kg) * 2) / 2); n++; } });
        else if (st > 0 && it.sets.length < 8) { it.sets.push(it.sets[it.sets.length - 1].slice()); n++; }
        else if (st < 0 && it.sets.length > 1) { it.sets.pop(); n++; }
      });
      if (!n) { sh.msg("바꿀 수 있는 세트가 없어요"); return; }
      rtDirty();
      sh.msg(kg ? "무게가 적힌 세트 " + n + "개를 " + (kg > 0 ? "+" : "−") + Math.abs(kg) + "kg 했어요" : n + "종목을 세트 " + (st > 0 ? "+1" : "−1") + " 했어요");
    });
    sh.querySelector("#dWeek").addEventListener("click", function () { sh.close(); rtWeekSheet(d); });
    var rb = sh.querySelector("#dRest");
    if (rb) rb.addEventListener("click", function () {
      d.rest = true; d.items = []; d.part = "휴식"; d.en = "Rest"; delete d.pick; delete d.cardio_only; d.cardio = false;
      sh.close(); rtDirty();
    });
    var pe = sh.querySelector("#dPart"), ee = sh.querySelector("#dEn");
    pe.addEventListener("input", function () { var p = pe.value.trim(); if (RT_PART_EN[p] && (!ee.value.trim() || ee.getAttribute("data-auto"))) { ee.value = RT_PART_EN[p]; ee.setAttribute("data-auto", "1"); } });
    ee.addEventListener("input", function () { ee.removeAttribute("data-auto"); });
  }
  function rtMakeWorkDay(dk) {
    var d = dayByKey(dk);
    if (!d) {
      d = { day: DAY_KO[dk], part: "", en: "", cardio: true, items: [] };
      M.routine.days.push(d);
      var ord = ["월", "화", "수", "목", "금", "토", "일"];
      M.routine.days.sort(function (a, b) { return ord.indexOf(a.day) - ord.indexOf(b.day); });
    }
    d.rest = false; delete d.rest; d.part = d.part === "휴식" ? "" : d.part; d.en = d.en === "Rest" ? "" : d.en; d.items = d.items || [];
    if (d.cardio == null) d.cardio = true;
    rtDirty();
    rtDaySheet(dk);
  }

  /* ---- 2026-11-17 장동욱 "루틴 항목 바꾸는 옵션 다양화(월↔목 요일 바꾸기 등), 세팅하기 편하게"
     요일 정리 창(rtWeekSheet: 두 날 서로 바꾸기 / 한 날을 다른 날에 복사) · 종목 ⋯ 창(rtMoreSheet: 복제·맨 위/아래·다른 날로 옮기기/복사) · 이날 정보 창의 무게·세트 한 번에(#dBulk) */
  function rtDayList() {   /* [{label, d}] — 요일 루틴은 월~일 7칸(없는 날 d=null), 순환 루틴은 DAY 1~N */
    var D = M.routine.days || [];
    if (ROT) return D.map(function (d, i) { return { label: "DAY " + (i + 1), d: d }; });
    return ["월", "화", "수", "목", "금", "토", "일"].map(function (k) { return { label: k + "요일", ko: k, d: D.filter(function (x) { return x.day === k; })[0] || null }; });
  }
  function rtDayEnsure(x) {
    if (x.d) return x.d;
    var d = { day: x.ko, part: "휴식", en: "Rest", rest: true, items: [] }, ord = ["월", "화", "수", "목", "금", "토", "일"];
    M.routine.days.push(d); M.routine.days.sort(function (a, b) { return ord.indexOf(a.day) - ord.indexOf(b.day); });
    return (x.d = d);
  }
  function rtDayBody(d) { var o = {}; for (var k in d) if (k !== "day") o[k] = clone(d[k]); return o; }
  function rtDayPut(d, body) { var k; for (k in d) if (k !== "day") delete d[k]; for (k in body) d[k] = clone(body[k]); }
  function rtDayLine(d) { return !d || d.rest ? "쉬는 날" : (d.part || "이름 없음") + " · " + ((d.items || []).length) + "종목"; }
  function rtWeekSheet(pre) {
    var mode = "swap", sel = -1, sure = -1;
    var sh = rtSheet("요일 정리", '<div class="rts-seg" id="wMode"><button type="button" data-m="swap" aria-pressed="true">서로 바꾸기</button><button type="button" data-m="copy" aria-pressed="false">복사하기</button></div>' +
      '<p class="rtw-tip" id="wTip"></p><div class="rtw-list" id="wList"></div>', function () {}, false);
    sh.querySelector(".rts-foot [data-close]").textContent = "닫기";
    function draw() {
      var L = rtDayList();
      sh.querySelector("#wTip").textContent = mode === "swap" ? (sel < 0 ? "바꿀 두 날을 차례로 눌러 주세요" : L[sel].label + "과 바꿀 날을 눌러 주세요") : (sel < 0 ? "복사할 날을 먼저 눌러 주세요" : L[sel].label + " 운동을 붙여 넣을 날을 눌러 주세요 (그날 내용은 덮어써요)");
      sh.querySelector("#wList").innerHTML = L.map(function (x, i) {
        return '<button type="button" class="rtw' + (i === sel ? ' on' : '') + (i === sure ? ' sure' : '') + (!x.d || x.d.rest ? ' rest' : '') + '" data-i="' + i + '"><b>' + x.label + '</b><span>' + esc(i === sure ? "한 번 더 누르면 덮어써요" : rtDayLine(x.d)) + '</span>' +
          (i === sel ? '<em>' + (mode === "swap" ? "선택" : "복사할 날") + '</em>' : '') + '</button>';
      }).join("");
    }
    if (pre) rtDayList().forEach(function (x, i) { if (x.d === pre) sel = i; });
    draw();
    sh.querySelector("#wMode").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      mode = b.getAttribute("data-m"); sure = -1;
      Array.prototype.forEach.call(sh.querySelectorAll("#wMode button"), function (x) { x.setAttribute("aria-pressed", x === b); });
      draw(); sh.msg("");
    });
    sh.querySelector("#wList").addEventListener("click", function (e) {
      var b = e.target.closest(".rtw"); if (!b) return;
      var i = +b.getAttribute("data-i"), L = rtDayList();
      if (sel < 0) { if (mode === "copy" && (!L[i].d || L[i].d.rest)) { sh.msg("쉬는 날은 복사할 게 없어요"); return; } sel = i; sure = -1; sh.msg(""); draw(); return; }
      if (i === sel) { sel = -1; sure = -1; draw(); return; }
      var A = L[sel], B = L[i];
      if (mode === "swap") {
        if ((!A.d || A.d.rest) && (!B.d || B.d.rest)) { sh.msg("둘 다 쉬는 날이에요"); sel = -1; draw(); return; }
        var a = rtDayEnsure(A), b2 = rtDayEnsure(B), t = rtDayBody(a);
        rtDayPut(a, rtDayBody(b2)); rtDayPut(b2, t);
        rtDirty(); sh.msg(A.label + " ↔ " + B.label + " 바꿨어요"); sel = -1; draw(); return;
      }
      if (B.d && !B.d.rest && (B.d.items || []).length && sure !== i) { sure = i; draw(); return; }
      rtDayPut(rtDayEnsure(B), rtDayBody(A.d));
      rtDirty(); sh.msg(A.label + " 운동을 " + B.label + "에 복사했어요"); sel = -1; sure = -1; draw();
    });
  }
  function rtMoreSheet(dk, i) {
    var d = dayByKey(dk), it = d.items[i], mode = "move";
    var L = rtDayList().filter(function (x) { return x.d !== d; });
    var sh = rtSheet(it.name, '<span class="rts-l">이날 안에서</span><div class="rts-seg" id="mIn"><button type="button" data-a="dup">복제</button>' +
      '<button type="button" data-a="top"' + (i ? '' : ' disabled') + '>맨 위로</button><button type="button" data-a="end"' + (i < d.items.length - 1 ? '' : ' disabled') + '>맨 아래로</button></div>' +
      '<span class="rts-l">다른 날로</span><div class="rts-seg" id="mMode"><button type="button" data-m="move" aria-pressed="true">옮기기</button><button type="button" data-m="copy" aria-pressed="false">복사하기</button></div>' +
      '<div class="rtw-list" id="mList">' + L.map(function (x, k) { return '<button type="button" class="rtw' + (!x.d || x.d.rest ? ' rest' : '') + '" data-i="' + k + '"><b>' + x.label + '</b><span>' + esc(rtDayLine(x.d)) + '</span></button>'; }).join("") + '</div>', function () {}, false);
    sh.querySelector(".rts-foot [data-close]").textContent = "닫기";
    sh.querySelector("#mIn").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      var a = b.getAttribute("data-a");
      if (a === "dup") d.items.splice(i + 1, 0, clone(it));
      else { d.items.splice(i, 1); if (a === "top") d.items.unshift(it); else d.items.push(it); }
      sh.close(); rtDirty();
    });
    sh.querySelector("#mMode").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      mode = b.getAttribute("data-m");
      Array.prototype.forEach.call(sh.querySelectorAll("#mMode button"), function (x) { x.setAttribute("aria-pressed", x === b); });
    });
    sh.querySelector("#mList").addEventListener("click", function (e) {
      var b = e.target.closest(".rtw"); if (!b) return;
      var x = L[+b.getAttribute("data-i")], t = rtDayEnsure(x);
      if (t.rest) { delete t.rest; t.part = d.part; t.en = d.en; t.items = []; if (t.cardio == null) t.cardio = true; }
      t.items = t.items || []; t.items.push(clone(it));
      if (mode === "move") d.items.splice(i, 1);
      sh.close(); rtDirty();
      attToast(it.name + " → " + x.label + (mode === "move" ? "로 옮겼어요" : "에 복사했어요"));
    });
  }

  /* ---- 꾹 눌러 끌기 (2026-11-17 장동욱 "종목을 꾹 누르면 끌고 와서 손을 떼면 버튼 안 눌러도 이동")
     종목 카드(.rtdr) 꾹 0.35초 → 떠오름 → 끌어서 순서 바꾸기 / 위 요일 칸에 놓으면 그날로 옮김
     요일 칸(.rtdk) 꾹 → 다른 요일 칸에 놓으면 두 날을 서로 바꿈. 떠다니는 복사본은 body에 붙임(.view엔 transform 안 씀) */
  var RT_DRAG = null, rtDragEnd = 0;
  function rtListByKey(k) { var L = rtDayList(); return L[ROT ? +k.slice(1) - 1 : ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].indexOf(k)] || null; }
  function rtDragDown(e) {
    if (!RT_EDIT || RT_DRAG || (e.button && e.button !== 0) || e.target.closest("button, input, .rtsheet, .w2e-ic")) return;
    var gr = e.target.closest("[data-w2grip]");   /* 2026-12-15 회원님 B 화면: ≡ 를 잡으면 꾹 안 눌러도 바로 끌기 */
    if (gr) { var ge = gr.closest(".ex.rtdr"); if (ge) { e.preventDefault(); rtDragStart(ge, e.clientX, e.clientY, e.pointerId); } return; }
    var el = e.target.closest(".ex.rtdr, .day-tile.rtdk"); if (!el) return;
    var x0 = e.clientX, y0 = e.clientY, tm, pid = e.pointerId;
    function off() { clearTimeout(tm); document.removeEventListener("pointermove", mv0); document.removeEventListener("pointerup", off); document.removeEventListener("pointercancel", off); }
    function mv0(ev) { if (ev.pointerId === pid && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 10) off(); }
    document.addEventListener("pointermove", mv0); document.addEventListener("pointerup", off); document.addEventListener("pointercancel", off);
    el.classList.add("rt-press");
    tm = setTimeout(function () { off(); el.classList.remove("rt-press"); rtDragStart(el, x0, y0, pid); }, 350);
    setTimeout(function () { el.classList.remove("rt-press"); }, 360);
  }
  function rtDragStart(el, x, y, pid) {
    var r = el.getBoundingClientRect(), fly = el.cloneNode(true), item = el.classList.contains("ex");
    fly.className += " rt-fly"; fly.removeAttribute("href");
    fly.style.cssText = "width:" + r.width + "px;height:" + r.height + "px;left:" + r.left + "px;top:" + r.top + "px";
    document.body.appendChild(fly);
    el.classList.add("rt-hold");
    document.documentElement.classList.add("rt-dragging");
    try { navigator.vibrate && navigator.vibrate(12); } catch (er) {}
    fly.style.transformOrigin = (x - r.left) + "px " + (y - r.top) + "px";
    RT_DRAG = { el: el, fly: fly, item: item, dx: x - r.left, dy: y - r.top, x: x, y: y, over: null, raf: 0 };
    function move(ev) { if (ev.pointerId !== pid) return; RT_DRAG.x = ev.clientX; RT_DRAG.y = ev.clientY; rtDragMove(); }
    function up(ev) { if (ev.pointerId !== pid) return; document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); rtDragDrop(ev.type === "pointercancel"); }
    document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    (function scroll() {   /* 화면 위·아래 끝에 가면 저절로 스크롤 */
      if (!RT_DRAG) return;
      var H = window.innerHeight, v = RT_DRAG.y < 110 ? -(110 - RT_DRAG.y) / 6 : RT_DRAG.y > H - 170 ? (RT_DRAG.y - (H - 170)) / 6 : 0;
      if (v) { window.scrollBy(0, v); rtDragMove(); }
      RT_DRAG.raf = requestAnimationFrame(scroll);
    })();
  }
  function rtDragMove() {
    var D = RT_DRAG; if (!D) return;
    D.fly.style.left = (D.x - D.dx) + "px"; D.fly.style.top = (D.y - D.dy) + "px";
    var hit = document.elementFromPoint(D.x, D.y), tile = hit && hit.closest(".day-tile.rtdk");
    if (tile === D.el || (tile && D.item && tile.getAttribute("data-dk") === view.getAttribute("data-day"))) tile = null;
    if (D.over !== tile) { if (D.over) D.over.classList.remove("rt-drop"); if (tile) tile.classList.add("rt-drop"); D.over = tile; }
    D.fly.classList.toggle("to-day", !!tile);
    if (!D.item || tile) return;
    var sibs = Array.prototype.filter.call(D.el.parentNode.children, function (c) { return c !== D.el && c.classList.contains("rtdr"); });
    if (!sibs.length) return;
    var before = null;
    for (var i = 0; i < sibs.length; i++) { var rr = sibs[i].getBoundingClientRect(); if (D.y < rr.top + rr.height / 2) { before = sibs[i]; break; } }
    if (before) { if (D.el.nextElementSibling !== before) D.el.parentNode.insertBefore(D.el, before); }
    else { var last = sibs[sibs.length - 1]; if (last.nextElementSibling !== D.el) last.parentNode.insertBefore(D.el, last.nextElementSibling); }
  }
  function rtDragDrop(cancel) {
    var D = RT_DRAG; if (!D) return;
    cancelAnimationFrame(D.raf); RT_DRAG = null; rtDragEnd = Date.now();
    D.fly.remove(); D.el.classList.remove("rt-hold"); document.documentElement.classList.remove("rt-dragging");
    if (D.over) D.over.classList.remove("rt-drop");
    if (cancel) { rerender(); return; }
    var sk = view.getAttribute("data-day"), src = rtListByKey(sk);
    if (D.item) {
      var i = +D.el.getAttribute("data-di"), sd = src && src.d; if (!sd) return;
      if (D.over) {   /* 다른 요일 칸에 놓음 → 그날로 옮기기 */
        var tx = rtListByKey(D.over.getAttribute("data-dk")); if (!tx) return;
        var t = rtDayEnsure(tx), it = sd.items[i];
        if (t.rest) { delete t.rest; t.part = sd.part; t.en = sd.en; t.items = []; if (t.cardio == null) t.cardio = true; }
        t.items = t.items || []; t.items.push(it); sd.items.splice(i, 1);
        rtDirty(); attToast(it.name + " → " + tx.label + "로 옮겼어요");
        return;
      }
      var ord = Array.prototype.map.call(D.el.parentNode.querySelectorAll(".rtdr"), function (c) { return +c.getAttribute("data-di"); });
      if (ord.every(function (v, k) { return v === k; })) return;
      var old = sd.items.slice(); sd.items = ord.map(function (k) { return old[k]; });
      rtDirty();
      return;
    }
    if (!D.over) return;   /* 요일 칸끼리 → 서로 바꾸기 */
    var A = rtListByKey(D.el.getAttribute("data-dk")), B = rtListByKey(D.over.getAttribute("data-dk"));
    if (!A || !B || ((!A.d || A.d.rest) && (!B.d || B.d.rest))) return;
    var a = rtDayEnsure(A), b = rtDayEnsure(B), tmp = rtDayBody(a);
    rtDayPut(a, rtDayBody(b)); rtDayPut(b, tmp);
    rtDirty(); attToast(A.label + " ↔ " + B.label + " 바꿨어요");
  }

  /* 제목·계획·KEY POINT·메모·유산소 */
  function rtInfoSheet() {
    var R = M.routine, C = R.cardio;
    var body = '<label>루틴 제목<input id="iTitle" value="' + esc(R.title) + '"></label>' +
      '<label>KEY POINT<textarea id="iKey" rows="2">' + esc(R.key_point) + '</textarea></label>' +
      '<label>이번 주 계획 <small>한 줄에 하나씩</small><textarea id="iPlan" rows="3">' + esc((R.plan || []).join("\n")) + '</textarea></label>' +
      '<label>종목 아래 메모 <small>비우면 안 보여요</small><textarea id="iNote" rows="2">' + esc(R.note) + '</textarea></label>' +
      '<div class="rts-l">마무리 유산소 <small>분을 비우면 유산소 줄이 안 나와요</small></div>' +
      '<div class="rts-two"><label>분<input id="iCm" inputmode="numeric" value="' + (C ? esc(C.minutes) : "") + '"></label>' +
      '<label>종류<input id="iCo" value="' + (C ? esc(C.options) : "") + '" placeholder="경사 걷기 · 사이클 중 택1"></label></div>';
    rtSheet("제목·계획 고치기", body, function (sh) {
      var t = fv(sh, "iTitle"); if (!t) return "루틴 제목을 넣어 주세요";
      R.title = t; R.key_point = fv(sh, "iKey");
      R.plan = fv(sh, "iPlan").split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      R.note = fv(sh, "iNote");
      var cm = fv(sh, "iCm");
      if (cm && !/^\d+$/.test(cm)) return "유산소 분은 숫자로 넣어 주세요";
      R.cardio = cm ? { minutes: +cm, options: fv(sh, "iCo") } : null;
      rtDirty();
    });
  }


  /* 다른 회원 루틴 가져오기 (2026-11-11 "루틴 복사해서 시작") — 선생님 페이지 members.js 회원들의 data.js(+폰에서 고친 루틴)에서 골라 통째로 복사.
     복습지 연결(form)은 그 회원 것이라 빼고, 순환 루틴끼리 / 요일 루틴끼리만 */
  function rtDaySummary(R) {
    return (R.days || []).filter(function (d) { return !d.rest; }).map(function (d) { return (ROT ? d.day.replace("DAY ", "D") : d.day) + " " + d.part; }).join(" · ");
  }
  function rtLoadOthers() {
    var cp = ""; try { cp = localStorage.getItem("ptcoach") || ""; } catch (e) {}
    if (!/^\/coach-[a-z0-9]+\/$/.test(cp)) return Promise.reject(new Error("coach"));
    return fetch(cp + "members.js", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      var w = {}; new Function("window", t)(w);
      var list = (w.COACH_MEMBERS || []).filter(function (sl) { return sl !== SLUG; });
      return Promise.all(list.map(function (sl) {
        return fetch("/m/" + sl + "/data.js", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t2) {
          var w2 = {}; new Function("window", t2)(w2);
          var O = w2.MEMBER; if (!O || !O.routine) return null;
          var base = rtBase(O.routine);
          return (ATT_API ? fetch(ATT_API + "?m=" + encodeURIComponent(sl)).then(function (r) { return r.json(); }).catch(function () { return null; }) : Promise.resolve(null)).then(function (j) {
            var R = j && j.routine && j.routine.routine && j.routine.base === base ? j.routine.routine : O.routine;
            return { slug: sl, name: O.name, sex: O.sex, R: R, ed: R !== O.routine };
          });
        }).catch(function () { return null; });
      }));
    }).then(function (rows) {
      return rows.filter(function (x) { return x && !!x.R.rotation === ROT && (x.R.days || []).length; });
    });
  }
  function rtCopySheet() {
    var sh = rtSheet("다른 회원 루틴 가져오기", '<p class="rts-p">고른 회원님 루틴을 통째로 복사해 와요. 가져온 뒤 무게만 고치고 저장하면 돼요.</p><div class="rtcp-list"><p class="rts-p">회원님 루틴 불러오는 중…</p></div>', null, false);
    var box = sh.querySelector(".rtcp-list");
    rtLoadOthers().then(function (rows) {
      if (!rows.length) { box.innerHTML = '<p class="rts-p">가져올 수 있는 루틴이 없어요' + (ROT ? ' (순환 루틴 회원이 없어요)' : '') + '</p>'; return; }
      box.innerHTML = rows.map(function (x, i) {
        var nDays = (x.R.days || []).filter(function (d) { return !d.rest && !d.pick && !d.cardio_only; }).length;
        return '<button type="button" class="rtcp" data-i="' + i + '"><span class="av ' + (x.sex === "F" ? "F" : "M") + '">' + esc(String(x.name).charAt(0)) + '</span>' +
          '<span class="rtcp-t"><b>' + esc(x.name) + ' <small>' + esc(x.R.version || "") + (x.ed ? " ✎" : "") + ' · 주 ' + nDays + '회</small></b><small>' + esc(rtDaySummary(x.R)) + '</small></span><i aria-hidden="true">›</i></button>';
      }).join("");
      box.addEventListener("click", function (e) {
        var b = e.target.closest(".rtcp"); if (!b) return;
        var x = rows[+b.getAttribute("data-i")];
        sh.close();
        rtCopyConfirm(x);
      });
    }).catch(function () { box.innerHTML = '<p class="rts-p">불러오지 못했어요. 선생님 페이지를 한 번 열고 다시 해 주세요</p>'; });
  }
  function rtCopyConfirm(x) {
    var body = '<p class="rts-p"><b>' + esc(x.name) + '</b> 회원님 루틴(' + esc(x.R.version || "") + ')으로 지금 루틴을 바꿔요. 저장하기 전까진 회원님께 안 보여요.</p>' +
      '<div class="rtcp-pv">' + (x.R.days || []).map(function (d) {
        if (d.rest) return '<div class="rtcp-d rest"><b>' + esc(d.day) + '</b><span>쉬는 날</span></div>';
        return '<div class="rtcp-d"><b>' + esc(d.day) + '</b><span><em>' + esc(d.part) + '</em>' + esc((d.items || []).map(function (it) { return it.name; }).join(", ") || (d.pick ? "골라서 하는 날" : d.cardio_only ? "유산소만" : "")) + '</span></div>';
      }).join("") + '</div>';
    rtSheet("이 루틴으로 바꿀까요?", body, function () {
      var src = clone(x.R), cur = M.routine;
      (src.days || []).forEach(function (d) { (d.items || []).forEach(function (it) { delete it.form; }); });
      src.version = cur ? cur.version : "v1";
      src.updated = cur ? cur.updated : rtToday();
      M.routine = src;
      rtDirty();
      attToast(x.name + " 회원님 루틴을 가져왔어요 — 무게 고치고 저장하세요");
    }, "가져오기");
  }

  /* 저장 → 창고 */
  function rtCheck(R) {
    var days = R.days || [];
    for (var i = 0; i < days.length; i++) {
      var d = days[i], nm = ROT ? "DAY " + (i + 1) : d.day + "요일";
      if (d.rest || d.pick || d.cardio_only) continue;
      if (!d.part) return nm + " 부위 이름이 비어 있어요";
      if (!d.items || !d.items.length) return nm + "에 종목이 없어요 (쉬는 날이면 이날 정보 → 쉬는 날로 바꾸기)";
    }
    return "";
  }
  function rtPost(body) {
    if (!ATT_API) return Promise.reject(new Error("api"));
    body.m = SLUG; body.n = M._real || M.name;
    function once() { return fetch(ATT_API, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
    /* 창고가 다른 일로 바쁘면 한 번 실패할 수 있어서 2.5초 뒤 한 번 더 (같은 내용 덮어쓰기라 두 번 가도 괜찮음) */
    return once().catch(function () { return new Promise(function (ok) { setTimeout(ok, 2500); }).then(once); });
  }
  function rtNetMsg() { return navigator.onLine === false ? "인터넷 연결을 확인하고 다시 눌러 주세요" : "창고가 잠깐 바빠요. 몇 초 뒤 다시 눌러 주세요"; }
  function rtErr(j, sh) {
    var e = j && j.error;
    if (e === "key") { try { localStorage.removeItem("ptkey"); } catch (x) {} sh.msg("선생님 열쇠가 맞지 않아요. 다시 넣어 주세요"); var k = sh.querySelector("#sKeyWrap"); if (k) k.hidden = false; }
    else if (e === "action") sh.msg("창고(Apps Script)를 새 버전으로 다시 배포해야 저장돼요");
    else sh.msg("저장이 안 됐어요 (" + (e || "오류") + ") — 다시 눌러 주세요");
  }
  function rtMemSaveSheet() {   /* 회원님 저장: 열쇠·버전·공지 없이 한 번에 */
    var R = M.routine;
    rtSheet("이대로 저장할까요?", '<p class="rts-p">고친 곳 ' + RT_EDIT.dirty + '개 · 저장하면 내 루틴이 바로 바뀌고, 선생님도 볼 수 있어요.</p>', function (sh) {
      var out = clone(R); out.updated = rtToday();
      var ok = sh.querySelector("[data-ok]"); ok.disabled = true; ok.textContent = "저장 중…"; sh.msg("");
      rtPost(rtSaveBody({ a: "routine_save", rec: { base: RT_BASE, routine: out, by: "m" } })).then(function (j) {
        if (!j || !j.ok || !j.routine) {
          ok.disabled = false; ok.textContent = "저장하기";
          var stl = rtStaleMsg(j); if (stl) { sh.msg(stl); return; }
          sh.msg(j && (j.error === "key" || j.error === "perm") ? "지금은 선생님만 고칠 수 있어요 · 선생님께 말씀해 주세요" : j && j.error === "size" ? "루틴이 너무 길어요 · 종목을 조금 줄여 주세요" : "저장이 안 됐어요 · 다시 눌러 주세요 (고친 건 이 폰에 남아 있어요)");
          return;
        }
        try { localStorage.setItem(RT_LS, JSON.stringify(j.routine)); } catch (x) {}
        RT_REV = rtRevOf(j.routine);
        var bf = RT_EDIT && RT_EDIT.saved;
        RT_EDIT = null; rtDraftClear(); tswClear(); rtUse(j.routine); RT_STALE = null; mvFreeze(bf);
        sh.close(); rerender();
        attToast("저장했어요 · 선생님도 볼 수 있어요");
      }).catch(function () { ok.disabled = false; ok.textContent = "저장하기"; sh.msg(rtNetMsg() + " · 고친 건 이 폰에 남아 있어요"); });
      return true;
    }, "저장하기");
  }
  function rtSaveSheet() {
    var R = M.routine, bad = rtCheck(R);
    if (bad) { attToast(bad); return; }
    if (MEM_EDIT) { rtMemSaveSheet(); return; }
    var nv = rtVerUp(R.version), hasKey = !!rtKey();
    var body = '<p class="rts-p">고친 곳 ' + RT_EDIT.dirty + '개 · 저장하면 회원님이 PT 노트를 열 때 바로 바뀌어요.</p>' +
      '<label class="rts-ck"><input type="checkbox" id="sVer"> 루틴 버전 올리기 <b>' + esc(R.version) + ' → ' + esc(nv) + '</b></label>' +
      '<label class="rts-ck"><input type="checkbox" id="sNt"> 회원님께 새 공지 띄우기 <small>(열 때 위에서 내려오는 알림)</small></label>' +
      '<div id="sNtBox" hidden><label>공지 제목<input id="sNtT" value=""></label><label>내용<textarea id="sNtB" rows="2"></textarea></label></div>' +
      '<label id="sKeyWrap"' + (hasKey ? ' hidden' : '') + '>선생님 열쇠 <small>처음 한 번만</small><input id="sKey" type="password" autocomplete="off"></label>';
    var sh = rtSheet("회원님께 반영할까요?", body, function (sh) {
      var key = fv(sh, "sKey") || rtKey();
      if (!key) { sh.querySelector("#sKeyWrap").hidden = false; return "선생님 열쇠를 넣어 주세요"; }
      var out = clone(R), up = sh.querySelector("#sVer").checked;
      if (up) out.version = nv;
      out.updated = rtToday();
      var nt = RT_REC && RT_REC.notice || null;
      if (sh.querySelector("#sNt").checked) {
        var t = fv(sh, "sNtT"); if (!t) return "공지 제목을 넣어 주세요";
        nt = { date: rtToday(), title: t, body: fv(sh, "sNtB"), link: "routine" };
      }
      var ok = sh.querySelector("[data-ok]"); ok.disabled = true; ok.textContent = "저장 중…"; sh.msg("");
      rtPost(rtSaveBody({ a: "routine_save", key: key, rec: { base: RT_BASE, routine: out, notice: nt } })).then(function (j) {
        if (!j || !j.ok || !j.routine) { ok.disabled = false; ok.textContent = "반영하기"; var stl = rtStaleMsg(j); if (stl) { sh.msg(stl); return; } rtErr(j && j.ok ? { error: "action" } : j, sh); return; }
        try { localStorage.setItem("ptkey", key); localStorage.setItem(RT_LS, JSON.stringify(j.routine)); } catch (x) {}
        RT_REV = rtRevOf(j.routine);
        var bf = RT_EDIT && RT_EDIT.saved;
        RT_EDIT = null; rtDraftClear(); rtUse(j.routine); RT_STALE = null; mvFreeze(bf);
        grSeed(key);
        sh.close(); rerender();
        attToast("회원님 노트에 바로 반영됐어요");
      }).catch(function () { ok.disabled = false; ok.textContent = "반영하기"; sh.msg(rtNetMsg()); });
      return true;
    }, "반영하기");
    var ver = sh.querySelector("#sVer"), ntc = sh.querySelector("#sNt"), box = sh.querySelector("#sNtBox");
    function ntDefault() {
      var t = sh.querySelector("#sNtT"), b = sh.querySelector("#sNtB");
      if (t.getAttribute("data-user")) return;
      t.value = "루틴이 업데이트됐어요" + (ver.checked ? " (" + nv + ")" : "");
      b.value = "선생님이 루틴을 고쳤어요. 운동 전에 루틴 탭에서 한 번 확인해 주세요!";
    }
    sh.querySelector("#sNtT").addEventListener("input", function () { this.setAttribute("data-user", "1"); });
    ver.addEventListener("change", function () { if (ver.checked && !ntc.checked) { ntc.checked = true; box.hidden = false; } ntDefault(); });
    ntc.addEventListener("change", function () { box.hidden = !ntc.checked; ntDefault(); });
  }
  function rtResetSheet() {
    var hasKey = !!rtKey();
    var body = '<p class="rts-p">폰에서 고친 루틴(' + esc(rtAt(RT_REC)) + ')을 지우고, 처음 올린 루틴(' + esc(RT_ORIG ? RT_ORIG.version : "없음") + ')으로 돌아가요. 지운 내용은 시트 "루틴기록" 탭에 남아 있어요.</p>' +
      '<label id="sKeyWrap"' + (hasKey ? ' hidden' : '') + '>선생님 열쇠<input id="sKey" type="password" autocomplete="off"></label>';
    var sh0 = rtSheet("처음 루틴으로 되돌릴까요?", body, function (sh) {
      var key = fv(sh, "sKey") || rtKey();
      if (!key) { sh.querySelector("#sKeyWrap").hidden = false; return "선생님 열쇠를 넣어 주세요"; }
      var ok = sh.querySelector("[data-ok]"); ok.disabled = true; ok.textContent = "되돌리는 중…";
      rtPost({ a: "routine_reset", key: key }).then(function (j) {
        if (!j || !j.ok) { ok.disabled = false; ok.textContent = "꾹 눌러 되돌리기"; rtErr(j, sh); return; }
        try { localStorage.setItem("ptkey", key); localStorage.removeItem(RT_LS); } catch (x) {}
        RT_EDIT = null; rtDraftClear(); rtUse(null);
        sh.close(); rerender();
        attToast("처음 루틴으로 돌아갔어요");
      }).catch(function () { ok.disabled = false; ok.textContent = "꾹 눌러 되돌리기"; sh.msg(rtNetMsg()); });
      return true;
    }, "꾹 눌러 되돌리기");
    sh0.querySelector("[data-ok]").setAttribute("data-hold", "");   /* 2026-12-18 꾹 1초 */
  }

  /* 버튼 */
  var rtDelTimer = null;
  function setupRtEdit() {
    if (!CAN_EDIT || view.getAttribute("data-rtbound")) return;
    view.setAttribute("data-rtbound", "1");
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-rt]");
      if (!b || b.disabled || b.closest(".rtsheet")) return;
      var act = b.getAttribute("data-rt"), i = +b.getAttribute("data-i"), dk = view.getAttribute("data-day");
      if (!CAN_EDIT) return;
      if (act === "perm") { if (COACH_MODE) rtPermToggle(); return; }
      if (MEM_EDIT && /^(copy|createcopy|reset|info|item)$/.test(act)) return;
      if (act === "start" || act === "create") useMark(MEM_EDIT ? "내 루틴 고치기" : "");
      var d = dk && dayByKey(dk);
      if (act === "dropdraft") { rtDraftClear(); rerender(); attToast("고치던 건 버렸어요"); return; }
      if (act === "start" || act === "create") {
        var dr = act === "start" ? rtDraftGet() : null;
        if (act === "create") M.routine = rtNewRoutine();
        RT_EDIT = { saved: act === "create" ? null : clone(M.routine), dirty: act === "create" ? 1 : 0, src: rtSrc() };
        if (dr) { M.routine = clone(dr.routine); RT_EDIT.dirty = dr.dirty || 1; attToast("저장 안 한 고친 내용을 이어서 보여 드려요"); }
        if (act === "create") { location.hash = "#routine-mon"; }
        rerender(); return;
      }
      if (act === "cancel") {
        /* 2026-12-18 고친 게 있으면 "버릴까요?" 두 번 누르기 → 꾹 1초(data-hold, rtSaveBar) */
        M.routine = RT_EDIT.saved; RT_EDIT = null; rtDraftClear(); rerender(); return;
      }
      if (act === "save") { rtSaveSheet(); return; }
      if (act === "copy") { rtCopySheet(); return; }
      if (act === "createcopy") { RT_EDIT = { saved: null, dirty: 0, src: rtSrc() }; M.routine = rtNewRoutine(); location.hash = ROT ? "#routine" : "#routine-mon"; rerender(); rtCopySheet(); return; }
      if (act === "reset") { rtResetSheet(); return; }
      if (act === "info") { rtInfoSheet(); return; }
      if (act === "week") { rtWeekSheet(); return; }
      if (!d) return;
      if (act === "day") { rtDaySheet(dk); return; }
      if (act === "work") { rtMakeWorkDay(dk); return; }
      if (act === "add") { rtPicker(dayName(dk) + " · 종목 고르기", function (e) { rtItemSheet(dk, -1, e); }, true); return; }
      if (act === "item") { rtItemSheet(dk, i); return; }
      if (act === "more") { rtMoreSheet(dk, i); return; }
      if (act === "up" || act === "down") {
        var j = act === "up" ? i - 1 : i + 1, t = d.items[i]; d.items[i] = d.items[j]; d.items[j] = t; rtDirty(); return;
      }
      if (act === "del") {
        if (!b.classList.contains("sure")) {
          b.classList.add("sure"); b.textContent = "한 번 더";
          clearTimeout(rtDelTimer); rtDelTimer = setTimeout(function () { b.classList.remove("sure"); b.textContent = "삭제"; }, 2500);
          return;
        }
        d.items.splice(i, 1); rtDirty();
      }
    });
    document.addEventListener("click", function (e) {   /* 고치는 중 카드 빈 곳을 누르면 고치기 창 */
      if (!RT_EDIT || MEM_EDIT || rtDragEnd > Date.now() - 400) return;
      var c = e.target.closest(".ex.rtdr");
      if (!c || e.target.closest("button, a")) return;
      rtItemSheet(view.getAttribute("data-day"), +c.getAttribute("data-di"));
    });
    document.addEventListener("click", function (e) { if (rtDragEnd > Date.now() - 400 && e.target.closest(".rtdr, .rtdk")) { e.preventDefault(); e.stopPropagation(); } }, true);
    document.addEventListener("contextmenu", function (e) { if (RT_EDIT && e.target.closest(".rtdr, .rtdk")) e.preventDefault(); });
    document.addEventListener("dragstart", function (e) { if (RT_EDIT && e.target.closest && e.target.closest(".rtdr, .rtdk")) e.preventDefault(); });
    document.addEventListener("touchmove", function (e) { if (RT_DRAG) e.preventDefault(); }, { passive: false });
    document.addEventListener("pointerdown", rtDragDown);
    window.addEventListener("beforeunload", function (e) { if (RT_EDIT && RT_EDIT.dirty) { e.preventDefault(); e.returnValue = ""; } });
  }

