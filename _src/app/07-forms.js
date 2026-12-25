  /* ---------------- 복습지 목록 */
  /* 하단 탭 점등 (2026-11-11 "루틴이나 자세복습지 업데이트하면 하단 아이콘도 점등"):
     루틴(버전·업데이트 날짜·폰에서 고친 시각)·복습지(새 id)·식단(updated)이 14일 안에 바뀌었는데 아직 그 탭을 안 열었으면 아이콘에 LED.
     그 탭을 열면 꺼짐(이 휴대폰 localStorage ptnote:<주소>:lit). 복습지 목록 카드에는 아직 안 열어 본 새 복습지에 NEW (…:fopen) */
  var LIT_KEY = "ptnote:" + SLUG + ":lit", FOPEN_KEY = "ptnote:" + SLUG + ":fopen", LIT_DAYS = 14;
  function dRecent(s) {
    var m = String(s || "").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    return !!m && Date.now() - new Date(+m[1], +m[2] - 1, +m[3]).getTime() <= LIT_DAYS * 86400000;
  }
  function litSigs() {
    var o = { routine: [], forms: [], diet: [] }, R = M.routine, D = M.diet, at = RT_REC && RT_REC.at;
    if (R && dRecent(at || R.updated)) o.routine.push("r|" + rtBase(R) + "|" + (at || ""));
    (M.forms || []).forEach(function (f) { if (dRecent(f.date)) o.forms.push("f|" + f.id); });
    if (D && typeof D === "object" && dRecent(D.updated)) o.diet.push("d|" + (D.updated || ""));
    return o;
  }
  function formNew(f) { return !DEMO && dRecent(f.date) && lsArr(FOPEN_KEY).indexOf(f.id) < 0; }
  /* 복습지 본 기록 (2026-11-19 장동욱 "회원님들이 복습지 보면 본 거 알 수 있게 표시"):
     회원 폰에서 #form-<id>를 열면 창고 mw:<주소>:fv = { v: { id: [처음 본 시각, 마지막 본 시각, 본 횟수] }, at } (ms, 0 = 이 기능 전에 본 것) — 재배포 X
     10분 안에 다시 열면 횟수 안 셈. 선생님 폰(COACH_MODE)·DEMO는 절대 안 올림. 처음엔 예전 열어 본 기록(…:fopen)을 [0,0,1]로 옮겨 담음
     회원 화면: 본 복습지 카드에 "✓ 봤어요" · 선생님 폰: 카드·상세에 "👀 11/18 · 3번" / "아직 안 봄" (fvTag·fvPaint) */
  var FV_LS = "ptnote:" + SLUG + ":fv", FV = null, FV_T = 0;
  if (!COACH_MODE) { try { FV = JSON.parse(localStorage.getItem(FV_LS) || "null"); } catch (e) {} }
  function fvObj() {
    if (!FV || typeof FV !== "object" || !FV.v || typeof FV.v !== "object") {
      FV = { v: {}, at: 0 };
      if (!COACH_MODE && !DEMO) lsArr(FOPEN_KEY).forEach(function (id) { FV.v[id] = [0, 0, 1]; });
    }
    return FV;
  }
  function fvSave(push) {
    if (COACH_MODE || DEMO) return;
    var o = fvObj(); o.at = Date.now();
    try { localStorage.setItem(FV_LS, JSON.stringify(o)); } catch (e) {}
    if (!push || !ATT_API) return;
    clearTimeout(FV_T);
    FV_T = setTimeout(function () { kvPut("mw:" + SLUG + ":fv", FV); }, 1200);
  }
  function fvMark(id) {
    if (COACH_MODE || DEMO || !id) return;
    var o = fvObj(), t = Date.now(), r = o.v[id];
    if (r && r[1] && t - r[1] < 600000) return;
    o.v[id] = r ? [r[0] || t, t, (r[2] || 1) + 1] : [t, t, 1];
    fvSave(true);
  }
  function fvServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":fv"];
    if (v && (typeof v !== "object" || !v.v || typeof v.v !== "object")) v = null;
    if (COACH_MODE) { FV = v || { v: {}, at: 0 }; fvPaint(); return; }
    if (DEMO) return;
    var o = fvObj(), sv = v ? v.v : {}, more = false, k;
    for (k in sv) {
      var a = sv[k], b = o.v[k];
      if (!Array.isArray(a)) continue;
      if (!b) { o.v[k] = a.slice(0, 3); continue; }
      var f0 = a[0] && b[0] ? Math.min(a[0], b[0]) : (a[0] || b[0]), l = Math.max(a[1] || 0, b[1] || 0), c = Math.max(a[2] || 1, b[2] || 1);
      if (f0 !== b[0] || l !== b[1] || c !== b[2]) o.v[k] = [f0, l, c];
      if (f0 !== a[0] || l !== a[1] || c !== a[2]) more = true;
    }
    for (k in o.v) if (!sv[k]) more = true;
    fvSave(more);
    fvPaint();
  }
  function fvWhen(t) { var d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate(); }
  function fvTag(id, long) {
    var r = FV && FV.v && FV.v[id];
    if (!COACH_MODE) return r ? '<span class="fvs ok">✓ 봤어요</span>' : '';
    if (!r) return '<span class="fvs no">' + (long ? '회원님이 아직 안 열어 봤어요' : '아직 안 봄') + '</span>';
    var d = new Date(r[1]), hm = (d.getHours() < 10 ? "0" : "") + d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
    if (!r[1]) return '<span class="fvs ok">👀 ' + (long ? '회원님이 봤어요 (날짜 기록 전)' : '봄') + '</span>';
    return '<span class="fvs ok">👀 ' + (long ? '회원님 확인 · 마지막 ' + fvWhen(r[1]) + ' ' + hm + (r[0] && r[0] !== r[1] ? ' · 처음 ' + fvWhen(r[0]) : '') + ' · ' + (r[2] || 1) + '번'
      : fvWhen(r[1]) + ' · ' + (r[2] || 1) + '번') + '</span>';
  }
  function fvPaint() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fv]"), function (el) {
      el.innerHTML = fvTag(el.getAttribute("data-fv"), el.hasAttribute("data-fvl"));
    });
  }
  function litApply(curTab) {
    v3Title(curTab);
    if (DEMO) return;
    var sg = litSigs();
    if (sg[curTab] && sg[curTab].length) lsAdd(LIT_KEY, sg[curTab]);
    var seen = lsArr(LIT_KEY), on = {};
    Object.keys(sg).forEach(function (t) { var e = tabOf(t); on[e] = on[e] || sg[t].some(function (k) { return seen.indexOf(k) < 0; }); });
    Object.keys(on).forEach(function (t) {
      var a = document.querySelector('.tabs a[data-tab="' + t + '"]');
      if (a) a.classList.toggle("lit", on[t]);
    });
  }

  /* 복습지 부위별 보기 (2026-11-12 장동욱 "복습지 영상들 부위별로 볼 수 있게 구분칸") — part 글자로 부위를 찾음("어깨·등"은 둘 다) */
  var FCATS = [["가슴", /가슴/], ["등", /등/], ["어깨", /어깨/], ["팔", /팔|삼두|이두/], ["하체", /하체|다리|허벅지/], ["엉덩이", /엉덩이|힙/], ["복근", /복근|코어/]];
  var FCAT_K = "ptnote:" + SLUG + ":fcat";
  function formCats(f) {
    var p = String(f.part || ""), out = FCATS.filter(function (c) { return c[1].test(p); }).map(function (c) { return c[0]; });
    return out.length ? out : ["기타"];
  }
  function formCard(f) {
    return '<a class="card-link" data-cat="' + esc(formCats(f).join(" ")) + '" data-q="' + esc(fnorm(f.exercise + " " + (f.exercise_en || "") + " " + (f.also || []).join(" "))) + '" href="#form-' + esc(f.id) + '"><div class="thumb"><img src="' + esc(f.dir) + 'poster.jpg" alt="" loading="lazy"></div>' +
      '<div><span class="tagc">' + esc(f.part) + '</span>' + (formNew(f) && !COACH_MODE ? '<span class="fnew">NEW</span>' : '') + '<span class="fvw" data-fv="' + esc(f.id) + '">' + (DEMO ? '' : fvTag(f.id)) + '</span><h3>' + esc(f.exercise) + '</h3><p>' + esc(f.exercise_en) + ' · ' + esc(f.date) + '</p></div></a>';
  }
  function renderForms() {   /* 2026-11-28 리메이크: 검색 + 내가 배운 운동(부위 칩·두 줄 슬라이드) + 운동 사전(부위 칩·3칸 아이콘 격자) */
    /* 2026-12-07 개편 시안 적용 3단계(시안 Forms): 작은 설명 위 큰 제목 · 48px 검색 · 칸 사이 24px · 영상 카드는 사진+이름+부위 · 사전은 빨간 점 */
    var fs = M.forms || [], c1 = {}, names = [], c2 = {}, mine = 0;
    fs.forEach(function (f) { formCats(f).forEach(function (c) { c1[c] = (c1[c] || 0) + 1; }); });
    RT_CAT.forEach(function (c) { c[1].forEach(function (n) { if (EXD[n]) { names.push(n); c2[EXD_CAT[n]] = (c2[EXD_CAT[n]] || 0) + 1; if (exFormOf(n)) mine++; } }); });
    var h = wkSeg("forms") + '<div class="w2-top"><h1>자세 복습지</h1><span>내 영상 ' + fs.length + '개 · 운동 사전 ' + names.length + '종목</span></div><section class="f3">';
    h += '<label class="exq"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="exsr">운동 찾기</span><input type="search" id="exq" placeholder="운동 이름·근육으로 찾기 (예: 풀다운)" autocomplete="off" enterkeyhint="search"></label>';
    function chips(k, cnt, all) {   /* 2026-11-28 "부위 카테고리를 넣어서 편하게" — 칸마다 따로 */
      var cs = FCATS.map(function (c) { return c[0]; }).concat(["기타"]).filter(function (c) { return cnt[c]; });
      return '<div class="fcat exfc" role="tablist" data-fs="' + k + '">' + (all ? '<button type="button" role="tab" data-fc="" aria-selected="false">전체 <b>' + all + '</b></button>' : '') +
        cs.map(function (c) { return '<button type="button" role="tab" data-fc="' + c + '" aria-selected="false">' + c + ' <b>' + cnt[c] + '</b></button>'; }).join("") + '</div>';
    }
    h += '<div class="f3g"><div class="exh" data-exh="row"><h3>내가 배운 운동</h3><small>수업 영상 ' + fs.length + '개</small></div>';
    h += (fs.length ? chips("row", c1, fs.length) + '<div class="flist exrow">' + fs.map(formCard).join("") + '</div>' : '<div class="exnot">아직 배운 운동이 없어요. 수업에서 배운 자세가 내 영상으로 여기에 쌓여요.</div>') + '</div>';
    h += '<div class="f3g"><div class="exh"><h3>운동 사전</h3><small>우리 매장 기구 기준</small></div>' + chips("dict", c2, 0) +
      '<div class="exlist">' + names.map(exRow).join("") + '</div><p class="exnone" hidden>찾는 운동이 없어요</p>' +
      (mine ? '<p class="f3-lg"><i aria-hidden="true"></i>빨간 점 = 내 복습지가 있는 종목</p>' : '') + '</div>';
    return h + '</section>' + remember();
  }
  var EXFC_K = "ptnote:" + SLUG + ":exfc";
  function setupForms() {
    var q = view.querySelector("#exq"), row = view.querySelector(".exrow"), none = view.querySelector(".exnone");
    var bars = { row: view.querySelector('.exfc[data-fs="row"]'), dict: view.querySelector('.exfc[data-fs="dict"]') }, cur = { row: "", dict: "" };
    try { cur.row = localStorage.getItem(FCAT_K) || ""; cur.dict = localStorage.getItem(EXFC_K) || ""; } catch (e) {}
    ["row", "dict"].forEach(function (k) {   /* 저장된 칩이 없으면: 배운 운동은 전체, 사전은 첫 부위 */
      var b = bars[k]; if (!b) return;
      if (!b.querySelector('[data-fc="' + cur[k] + '"]')) cur[k] = b.firstChild ? b.firstChild.getAttribute("data-fc") : "";
    });
    function apply() {
      var t = fnorm(q ? q.value : ""), nr = 0, nl = 0;
      ["row", "dict"].forEach(function (k) { var b = bars[k]; if (!b) return; b.classList.toggle("off", !!t);
        Array.prototype.forEach.call(b.children, function (x) { x.setAttribute("aria-selected", !t && x.getAttribute("data-fc") === cur[k] ? "true" : "false"); }); });
      Array.prototype.forEach.call(view.querySelectorAll(".exrow > a, .exlist > a"), function (a) {
        var k = a.parentNode === row ? "row" : "dict", c = cur[k];
        var ok = t ? (a.getAttribute("data-q") || "").indexOf(t) >= 0 : (!c || (" " + a.getAttribute("data-cat") + " ").indexOf(" " + c + " ") >= 0);
        a.hidden = !ok; if (ok) { if (k === "row") nr++; else nl++; }
      });
      if (row) row.hidden = !nr;
      if (none) none.hidden = !!nl;
    }
    ["row", "dict"].forEach(function (k) {
      var b = bars[k]; if (!b) return;
      b.addEventListener("click", function (e) {
        var x = e.target.closest("button[data-fc]"); if (!x) return;
        if (q && q.value) q.value = "";
        cur[k] = x.getAttribute("data-fc"); try { localStorage.setItem(k === "row" ? FCAT_K : EXFC_K, cur[k]); } catch (y) {}
        if (k === "row" && row) row.scrollLeft = 0;
        apply(); x.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      });
    });
    if (q) q.addEventListener("input", apply);
    apply();
  }

  /* ---------------- 복습지 상세 */
  /* ---------------- 근육 위치 보기 (2026-11-22 장동욱 — 박현규 팀장님 사이트 기능을 내 기준으로 옮김: v4 지도·내 분홍색·다크모드)
     복습지 03 자극 부위의 근육 이름을 누르면 → 몸 지도(assets/mumap/map-M|F.svg, _tools/make_muscle_svg.py = 인체모형 v4 모양)에서 그 근육만 칠하고 위치·하는 일 설명.
     MU = [이름 찾는 규칙, 그림 칸 키(anatomy_v4 이름 — v3와 같음), 이름, 위치, 하는 일] — 위에서부터 먼저 맞는 것 */
  var MU = [
    [/윗가슴|가슴\s*위/, "pec_clav", "대흉근 위쪽", "가슴 위쪽, 쇄골 바로 아래", "팔을 앞·위로 밀어 올릴 때 (인클라인 프레스)"],
    [/가슴\s*아래/, "pec_stern", "대흉근 아래쪽", "가슴 아래쪽", "팔을 앞·아래로 밀고 모을 때"],
    [/승모근\s*가운데/, "trap_mid", "중부 승모근", "날개뼈 사이, 등 가운데", "날개뼈를 뒤로 모을 때"],
    [/이두근\s*(단두|짧은)/, "biceps_short", "이두근 짧은 머리", "팔 앞쪽 안쪽", "팔꿈치를 굽히고 손바닥을 위로 돌릴 때"],
    [/이두근\s*(장두|긴)/, "biceps_long", "이두근 긴 머리", "팔 앞쪽 바깥쪽", "팔꿈치를 굽혀 당길 때"],
    [/삼두근\s*(장두|긴)/, "triceps_long", "삼두근 긴 머리", "팔 뒤쪽 안쪽 (겨드랑이 쪽)", "팔꿈치를 펴고 팔을 뒤로 당길 때"],
    [/대흉근\s*중/, "pec_stern", "대흉근 가운데·아래쪽", "가슴 가운데부터 아래쪽", "팔을 앞·아래로 밀고 모을 때"],
    [/삼각근\s*전면\s*·\s*측면|전면\s*·\s*측면\s*삼각/, "delt_ant delt_lat", "삼각근 앞·옆", "어깨 앞쪽과 옆 바깥쪽", "팔을 앞·옆으로 들어 올릴 때"],
    [/삼각근\s*전면/, "delt_ant", "전면 삼각근", "어깨 앞쪽 동그란 부분", "팔을 앞으로 들어 올리고, 머리 위로 밀 때"],
    [/삼각근\s*측면/, "delt_lat", "측면 삼각근", "어깨 옆 바깥쪽", "팔을 옆으로 들 때 — 어깨가 넓어 보이게 해요"],
    [/삼각근\s*후면/, "delt_post", "후면 삼각근", "어깨 뒤쪽", "팔을 뒤로 당기고 벌릴 때 — 말린 어깨를 펴 줘요"],
    [/회전근개/, "supraspinatus infraspinatus teres_minor subscapularis", "회전근개", "날개뼈를 덮은 작은 어깨 근육 4개", "어깨 관절을 단단히 잡아 주고 팔을 돌릴 때"],
    [/극상근/, "supraspinatus", "극상근", "날개뼈 위쪽, 어깨 위", "팔을 옆으로 들기 시작할 때"],
    [/극하근/, "infraspinatus", "극하근", "날개뼈 뒤 가운데", "팔을 바깥으로 돌릴 때"],
    [/소원근/, "teres_minor", "소원근", "날개뼈 바깥 아래 (극하근 바로 아래)", "팔을 바깥으로 돌릴 때"],
    [/상완요골/, "brachioradialis", "상완요골근", "팔꿈치 바깥에서 아래팔 위쪽", "엄지를 위로 둔 채 팔꿈치를 굽힐 때 (해머컬)"],
    [/치골근/, "pectineus", "치골근", "허벅지 안쪽 맨 위 (사타구니)", "다리를 안으로 모으고 앞으로 들 때"],
    [/(^|\s)박근/, "gracilis", "박근", "허벅지 안쪽을 길게", "다리를 모으고 무릎을 굽힐 때"],
    [/대흉근\s*(위|상부)|쇄골/, "pec_clav", "대흉근 위쪽", "가슴 위쪽, 쇄골 바로 아래", "팔을 앞·위로 밀어 올릴 때 (인클라인 프레스)"],
    [/대흉근\s*(아래|하부)/, "pec_stern", "대흉근 아래쪽", "가슴 아래쪽", "팔을 앞·아래로 밀고 모을 때"],
    [/대흉근|가슴/, "pec_clav pec_stern", "대흉근", "가슴 전체 — 가장 큰 가슴 근육", "팔을 앞으로 밀고, 몸 쪽으로 모을 때"],
    [/전면\s*삼각|어깨\s*앞/, "delt_ant", "전면 삼각근", "어깨 앞쪽 동그란 부분", "팔을 앞으로 들어 올리고, 머리 위로 밀 때"],
    [/측면\s*삼각|어깨\s*옆/, "delt_lat", "측면 삼각근", "어깨 옆 바깥쪽", "팔을 옆으로 들 때 — 어깨가 넓어 보이게 해요"],
    [/후면\s*삼각|어깨\s*뒤/, "delt_post", "후면 삼각근", "어깨 뒤쪽", "팔을 뒤로 당기고 벌릴 때 — 말린 어깨를 펴 줘요"],
    [/삼각근|어깨/, "delt_ant delt_lat delt_post", "삼각근", "어깨를 감싸는 동그란 근육 (앞·옆·뒤)", "팔을 앞·옆·뒤 모든 방향으로 들어 올릴 때"],
    [/(상부\s*승모|승모근\s*상부|승모근\s*위)/, "trap_up", "상부 승모근", "목 옆에서 어깨 위까지", "어깨를 으쓱 올릴 때 — 너무 많이 쓰면 목이 뻐근해요"],
    [/(중부\s*승모|승모근\s*중부)/, "trap_mid", "중부 승모근", "날개뼈 사이, 등 가운데", "날개뼈를 뒤로 모을 때"],
    [/(하부\s*승모|승모근\s*하부)/, "trap_low", "하부 승모근", "날개뼈 아래 안쪽", "날개뼈를 아래로 내려 줄 때"],
    [/승모근/, "trap_up trap_mid trap_low", "승모근", "목 뒤부터 등 가운데까지 마름모 모양", "어깨를 올리고, 날개뼈를 모으고 내릴 때"],
    [/능형근/, "rhomboid", "능형근", "날개뼈 사이 깊은 곳", "날개뼈를 등뼈 쪽으로 모아 줘요 — 자세가 펴져요"],
    [/광배근/, "lat", "광배근", "겨드랑이부터 허리까지 등 옆 넓은 근육", "팔을 아래·뒤로 당길 때 — 등이 넓은 역삼각형이 돼요"],
    [/대원근/, "teres_major", "대원근", "겨드랑이 뒤, 날개뼈 아래 바깥", "광배근을 도와 팔을 아래·뒤로 당겨요"],
    [/척추\s*기립|허리/, "erector erector_thoracic", "척추기립근", "등뼈 양옆으로 길게 (허리 양옆)", "상체를 곧게 세우고 허리를 버텨 줘요"],
    [/이두근\s*짧은/, "biceps_short", "이두근 짧은 머리", "팔 앞쪽 안쪽", "팔꿈치를 굽히고 손바닥을 위로 돌릴 때"],
    [/상완근/, "brachialis", "상완근", "이두근 아래 깊은 곳 (팔꿈치 위)", "팔꿈치를 굽힐 때 이두근과 같이"],
    [/이두|팔\s*앞/, "biceps_long biceps_short", "이두근", "팔 앞쪽 (알통)", "팔꿈치를 굽혀 당길 때"],
    [/삼두|팔\s*뒤/, "triceps_long triceps_lat triceps_med", "삼두근", "팔 뒤쪽", "팔꿈치를 쭉 펼 때 — 팔뚝 뒤 탄력"],
    [/전완|아래팔|악력/, "forearm_flex forearm_ext brachioradialis", "전완근", "팔꿈치부터 손목까지 (아래팔)", "손잡이를 꽉 쥐고 버틸 때"],
    [/복사근|옆구리/, "oblique", "복사근", "옆구리", "몸통을 비틀고 옆으로 굽힐 때"],
    [/(^|[^비])복근|복직근|코어|복부/, "abs", "복직근", "배 앞쪽 (식스팩)", "몸통을 말고 버텨 줘요"],
    [/중둔|엉덩이\s*옆/, "glute_med", "중둔근", "엉덩이 옆 위쪽 (골반 옆)", "다리를 옆으로 벌리고, 한 발로 설 때 골반을 잡아 줘요"],
    [/대퇴근막장|골반\s*앞\s*바깥/, "tfl", "대퇴근막장근", "골반 앞 바깥쪽", "다리를 옆·앞으로 들 때 도와줘요"],
    [/이상근|엉덩이\s*속/, "piriformis", "이상근", "엉덩이 깊은 곳 (대둔근 아래)", "다리를 바깥으로 돌릴 때"],
    [/대둔|엉덩이/, "glute_max", "대둔근", "엉덩이 전체 — 몸에서 가장 큰 근육", "엉덩이를 앞으로 밀어 골반을 펼 때 (힙 업)"],
    [/대퇴\s*사두|허벅지\s*앞/, "rectus_fem vastus_lat vastus_med", "대퇴사두근", "허벅지 앞쪽", "무릎을 펼 때 — 앉았다 일어날 때"],
    [/햄스트링|허벅지\s*뒤/, "ham_bf ham_st", "햄스트링", "허벅지 뒤쪽", "무릎을 굽히고, 숙였다가 골반을 펼 때"],
    [/내전|허벅지\s*안/, "add_long add_mag gracilis pectineus", "내전근", "허벅지 안쪽", "다리를 안으로 모을 때"],
    [/종아리|비복|가자미/, "gastroc_med gastroc_lat soleus soleus_f", "종아리 (비복근·가자미근)", "무릎 아래 뒤쪽", "발끝으로 설 때, 걷고 뛸 때"],
    [/장요근|고관절\s*굴곡/, "iliopsoas", "장요근", "배 깊은 곳에서 허벅지 앞 위로", "다리를 앞으로 들어 올릴 때"],
    [/전거근/, "serratus", "전거근", "갈비뼈 옆 (겨드랑이 아래)", "날개뼈를 앞으로 밀어 줄 때"]
  ];
  function muSplit(t) {   /* "삼두근(팔 뒤) · 승모근" → 괄호 안 · 는 안 자름. 붙여 쓴 "전면·측면"·"중·하부"는 한 근육 (내 회원 글) */
    var out = [], cur = "", d = 0, s = String(t || "");
    s.split("").forEach(function (ch, i) {
      if (ch === "(") d++; else if (ch === ")") d = Math.max(0, d - 1);
      if ((ch === "," || (ch === "·" && (/\s/.test(s[i - 1] || " ") || /\s/.test(s[i + 1] || " ")))) && !d) { if (cur.trim()) out.push(cur.trim()); cur = ""; } else cur += ch;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function muFind(name) {   /* "능형근 · 승모근 중부"처럼 두 개면 둘 다 */
    var parts = muSplit(name), hits = [];
    parts.forEach(function (p) {
      var bare = p.replace(/\(.*?\)?$/, "").trim() || p, q = null;
      for (var i = 0; i < MU.length; i++) if (MU[i][0].test(bare)) { q = MU[i]; break; }
      if (!q) for (var j = 0; j < MU.length; j++) if (MU[j][0].test(p)) { q = MU[j]; break; }
      if (q && hits.indexOf(q) < 0) hits.push(q);
    });
    return hits;
  }
  var MU_SVG = {};
  function muSheet(f, name, role) {
    var all = [];
    (f.primary_muscles || []).forEach(function (m) { all.push([m.name, "p", m.where || ""]); });
    muSplit(f.secondary_muscles).forEach(function (t) { if (!/^없음/.test(t)) all.push([t, "s", ""]); });
    var sh = rtSheet("근육 위치", '<div class="mu-chips">' + all.map(function (x) { return '<button type="button" class="mu-c ' + x[1] + '" data-mu="' + esc(x[0]) + '" data-mr="' + x[1] + '">' + esc(x[0].replace(/\(.*$/, "").trim()) + '</button>'; }).join("") + '</div>' +
      '<div class="mu-map"><p class="mu-load">몸 지도를 불러오는 중…</p></div>' +
      '<div class="mu-z"><button type="button" data-mz="F">앞모습</button><button type="button" data-mz="B">뒷모습</button><button type="button" data-mz="all">전체 몸</button></div><div class="mu-info"></div>', null, false);
    var cl = sh.querySelector(".rts-foot [data-close]"); if (cl) cl.textContent = "닫기";
    var sx = M.sex === "F" ? "F" : "M";
    function show(n, r) {
      Array.prototype.forEach.call(sh.querySelectorAll(".mu-c"), function (b) { b.classList.toggle("on", b.getAttribute("data-mu") === n); });
      var hits = muFind(n), keys = {};
      hits.forEach(function (q) { q[1].split(" ").forEach(function (k) { keys[k] = 1; }); });
      var svg = sh.querySelector(".mu-map svg");
      if (svg) {
        Array.prototype.forEach.call(svg.querySelectorAll(".m"), function (el) { var on = !!keys[el.getAttribute("data-k")]; el.classList.toggle("on", on); el.classList.toggle("s", on && r === "s"); });
        svg.classList.toggle("sel", hits.length > 0);
        curLab = hits.map(function (q) { return q[2]; }).join(" · ");
        muZoom("auto");
      }
      var w0 = (all.filter(function (x) { return x[0] === n; })[0] || [])[2];
      sh.querySelector(".mu-info").innerHTML = '<p class="mu-role ' + r + '">' + (r === "p" ? "주동근 · 여기가 메인!" : "보조근 · 같이 도와줘요") + '</p>' +
        (hits.length ? hits.map(function (q) { return '<div class="mu-one"><b>' + esc(q[2]) + '</b><p><i>위치</i>' + esc(q[3]) + '</p><p><i>하는 일</i>' + esc(q[4]) + '</p></div>'; }).join("")
          : '<div class="mu-one"><b>' + esc(n) + '</b>' + (w0 ? '<p><i>위치</i>' + esc(w0) + '</p>' : '') + '<p class="mu-none">그림에는 아직 표시하지 못하는 근육이에요</p></div>');
    }
    /* 확대: 칠한 근육이 있는 쪽(앞/뒤 중 더 넓게 칠해진 쪽)으로 viewBox를 부드럽게 당김 + 이름표 */
    var curLab = "", zAnim = 0;
    function muZoom(mode) {
      var svg = sh.querySelector(".mu-map svg"); if (!svg) return;
      var vb0 = svg.getAttribute("data-vb0") || svg.getAttribute("viewBox"); svg.setAttribute("data-vb0", vb0);
      var F = vb0.split(/\s+/).map(Number), box = { F: null, B: null }, area = { F: 0, B: 0 };
      Array.prototype.forEach.call(svg.querySelectorAll(".m.on"), function (el) {
        var v = el.getAttribute("data-v"), bb; try { bb = el.getBBox(); } catch (e2) { return; }
        if (!bb.width) return;
        area[v] += bb.width * bb.height;
        var o = box[v]; box[v] = o ? { x: Math.min(o.x, bb.x), y: Math.min(o.y, bb.y), x2: Math.max(o.x2, bb.x + bb.width), y2: Math.max(o.y2, bb.y + bb.height) } : { x: bb.x, y: bb.y, x2: bb.x + bb.width, y2: bb.y + bb.height };
      });
      if (mode === "auto") mode = !box.F && !box.B ? "all" : area.F >= area.B ? "F" : "B";
      Array.prototype.forEach.call(sh.querySelectorAll("[data-mz]"), function (b) { var z = b.getAttribute("data-mz"); b.hidden = z !== "all" && !box[z]; b.classList.toggle("on", z === mode); });
      var T = F.slice(), bx = mode !== "all" && box[mode];
      if (bx) {
        var w = Math.max(150, (bx.x2 - bx.x) * 1.9), h = Math.max(150, (bx.y2 - bx.y) * 1.6), ar = F[2] / F[3];
        if (w / h > ar) h = w / ar; else w = h * ar;
        var cx = (bx.x + bx.x2) / 2, cy = (bx.y + bx.y2) / 2;
        T = [Math.max(F[0], Math.min(F[0] + F[2] - w, cx - w / 2)), Math.max(F[1], Math.min(F[1] + F[3] - h, cy - h / 2 + h * 0.06)), w, h];
      }
      var lab = svg.querySelector(".mlab"); if (lab) lab.remove();
      var S0 = (svg.getAttribute("viewBox") || vb0).split(/\s+/).map(Number), t0 = performance.now(), me = ++zAnim;
      (function step(now) {
        if (me !== zAnim) return;
        var k = Math.min(1, (now - t0) / 380), e3 = 1 - Math.pow(1 - k, 3);
        svg.setAttribute("viewBox", S0.map(function (v, i) { return (v + (T[i] - v) * e3).toFixed(1); }).join(" "));
        if (k < 1) requestAnimationFrame(step);
        else if (bx && curLab) {
          var tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
          tx.setAttribute("class", "mlab"); tx.setAttribute("x", ((bx.x + bx.x2) / 2).toFixed(1));
          tx.setAttribute("y", Math.max(T[1] + T[3] * 0.07, bx.y - T[3] * 0.03).toFixed(1));
          tx.setAttribute("font-size", (T[2] * 0.055).toFixed(1)); tx.setAttribute("stroke-width", (T[2] * 0.012).toFixed(1));
          tx.textContent = curLab; svg.appendChild(tx);
        }
      })(t0);
    }
    sh.addEventListener("click", function (e) {
      var z = e.target.closest("[data-mz]"); if (z) { muZoom(z.getAttribute("data-mz")); return; }
      var b = e.target.closest(".mu-c"); if (b) show(b.getAttribute("data-mu"), b.getAttribute("data-mr"));
    });
    function put(t) { var m = sh.querySelector(".mu-map"); if (m) { m.innerHTML = t; show(name, role); } }
    show(name, role);
    if (MU_SVG[sx]) put(MU_SVG[sx]);
    else fetch(BASE + "mumap/map-" + sx + ".svg").then(function (r) { return r.text(); }).then(function (t) { MU_SVG[sx] = t; put(t); })
      .catch(function () { var m = sh.querySelector(".mu-map"); if (m) m.innerHTML = '<p class="mu-load">몸 지도를 못 불러왔어요 — 인터넷 연결을 확인해 주세요</p>'; });
  }
  function muInline() {   /* 2026-11-21 팀장 "이다혜님 봐봐" — 03 자극 부위 큰 그림도 같은 해부도 스타일로(주동근 진한 분홍·보조근 연한 분홍 — 내 v4 색). 못 불러오면 예전 anatomy.png 그대로 */
    var im = view.querySelector(".muscle > img"), id = (location.hash || "").replace(/^#form-/, ""), f = findForm(id);
    if (!im || !f || f.simple) return;
    var sx = M.sex === "F" ? "F" : "M";
    function put(t) {
      if (!document.body.contains(im)) return;
      var on = {};
      muSplit(f.secondary_muscles).forEach(function (n) { muFind(n).forEach(function (q) { q[1].split(" ").forEach(function (k) { on[k] = "s"; }); }); });
      (f.primary_muscles || []).forEach(function (m) { muFind(m.name).forEach(function (q) { q[1].split(" ").forEach(function (k) { on[k] = "p"; }); }); });
      if (!Object.keys(on).length) return;
      var box = document.createElement("button"); box.type = "button"; box.className = "mu-big"; box.setAttribute("aria-label", "자극 부위 몸 그림 — 누르면 근육 위치 자세히");
      box.innerHTML = '<span class="mu-bt">오늘의 운동 자극 부위</span>' + t + '<span class="mu-lg"><i class="p"></i>주동근<i class="s"></i>보조근<em>눌러서 자세히 ›</em></span>';
      var svg = box.querySelector("svg"); svg.classList.add("sel");
      Array.prototype.forEach.call(svg.querySelectorAll(".m"), function (el) { var r = on[el.getAttribute("data-k")]; if (r) { el.classList.add("on"); if (r === "s") el.classList.add("s"); } });
      setTimeout(function () {   /* 2026-12-22 칠한 근육이 있는 높이만 크게(앞·뒤는 둘 다) */
        try {
          var V = svg.getAttribute("viewBox").split(/\s+/).map(Number), y0 = 1e9, y1 = -1e9;
          Array.prototype.forEach.call(svg.querySelectorAll(".m.on"), function (el) { var b = el.getBBox(); if (b.height) { y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y + b.height); } });
          var H = Math.max(V[2] * .56, (y1 - y0) * 1.25); if (y1 < y0 || H >= V[3]) return;
          svg.setAttribute("viewBox", [V[0], Math.max(V[1], Math.min(V[1] + V[3] - H, (y0 + y1) / 2 - H / 2)).toFixed(1), V[2], H.toFixed(1)].join(" "));
        } catch (e) {}
      }, 0);
      box.addEventListener("click", function () { var m0 = (f.primary_muscles || [])[0]; if (m0) muSheet(f, m0.name, "p"); });
      im.replaceWith(box);
    }
    if (MU_SVG[sx]) put(MU_SVG[sx]);
    else fetch(BASE + "mumap/map-" + sx + ".svg").then(function (r) { return r.text(); }).then(function (t) { MU_SVG[sx] = t; put(t); }).catch(function () {});
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".mbtn"); if (!b) return;
    var id = (location.hash || "").replace(/^#form-/, ""), f = findForm(id);
    if (f) muSheet(f, b.getAttribute("data-mu"), b.getAttribute("data-mr"));
  });
  /* ---- 2026-11-24 지난 영상과 비교 (장동욱 "기존 랫풀다운 영상이랑 비교할 수 있는 기능" → 나란히 동시 재생)
     data.js 복습지에 compare:[{label:"11/11", date:"2026. 11. 11 (수)", dir:"media/form-<예전id>/", file:"form", view:"form"}]
     → 01 영상 아래 .cmp-open 버튼 → 전체 화면 창 .cmp-ov: 왼쪽 예전·오른쪽 지금 영상을 같이 재생(같이 멈춤·0.5배·처음부터 같이).
     view = 지금 복습지에서 같은 각도의 파일(views가 있으면 위에서 바꿀 수 있음). 예전 복습지 폴더는 지우지 말 것. */
  function cmpLbl(d) { var m = String(d || "").match(/(\d+)\.\s*(\d+)\.\s*(\d+)/); return m ? (+m[2]) + "/" + (+m[3]) : String(d || ""); }
  function cmpClose() {
    var o = document.querySelector(".cmp-ov"); if (!o) return;
    Array.prototype.forEach.call(o.querySelectorAll("video"), function (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
    o.remove(); document.documentElement.classList.remove("cmp-lock");
    var mv = document.getElementById("main"); if (mv && mv.dataset.cmpWas === "1") { delete mv.dataset.cmpWas; var p = mv.play(); if (p && p.catch) p.catch(function () {}); }
  }
  var CMP_P = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>', CMP_Y = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>', CMP_R = '<svg viewBox="0 0 24 24" aria-hidden="true" class="st"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg>';
  function cmpOpen(f, ci) {
    cmpClose(); ci = ci || 0;
    var c = f.compare[ci], vw = f.views && f.views.length > 1 ? f.views : null, cur = c.view || "form";
    var mv = document.getElementById("main"); if (mv && !mv.paused) { mv.dataset.cmpWas = "1"; mv.pause(); }
    var vtag = function (k) { return '<video class="cmp-v" data-k="' + k + '" muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="auto"></video>'; };
    var o = document.createElement("div"); o.className = "cmp-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "지난 영상과 비교");
    o.innerHTML = '<div class="cmp-top"><div><small>' + esc(f.exercise) + '</small><b>지난 영상과 비교</b></div><button type="button" class="cmp-x" aria-label="닫기">×</button></div>' +
      (f.compare.length > 1 ? '<div class="vw-seg cmp-seg">' + f.compare.map(function (x, i) { return '<button type="button" class="vw-b" data-ci="' + i + '" aria-pressed="' + (i === ci) + '">' + esc(x.label) + '</button>'; }).join("") + '</div>' : '') +
      '<div class="cmp-grid"><div class="cmp-col"><span class="cmp-tag old">이전 · ' + esc(c.label) + '</span>' + vtag("old") + '</div>' +
      '<div class="cmp-col"><span class="cmp-tag now">지금 · ' + esc(cmpLbl(f.date)) + '</span>' + vtag("now") + '</div></div>' +
      (vw ? '<div class="cmp-vw"><span>지금 영상 각도</span><div class="vw-seg">' + vw.map(function (w) { return '<button type="button" class="vw-b" data-vf="' + esc(w.file) + '" aria-pressed="' + (w.file === cur) + '">' + esc(w.label) + '</button>'; }).join("") + '</div></div>' : '') +
      '<div class="cmp-ctl"><button type="button" class="btn" data-c="play">' + CMP_P + '<span>같이 멈춤</span></button><button type="button" class="btn" data-c="0.5" aria-pressed="false">0.5배</button><button type="button" class="btn" data-c="1" aria-pressed="true">1배</button><button type="button" class="btn" data-c="re">' + CMP_R + '<span>처음부터</span></button></div>' +
      '<p class="cmp-hint">두 영상이 같이 시작해요. 영상을 누르면 둘 다 멈춰요</p>';
    document.body.appendChild(o); document.documentElement.classList.add("cmp-lock");
    var vo = o.querySelector('[data-k="old"]'), vn = o.querySelector('[data-k="now"]'), both = [vo, vn], rate = 1, playing = true;
    var pb = o.querySelector('[data-c="play"]');
    function poster(dir, fl) { return dir + (fl === "form" ? "poster" : fl + "-poster") + ".jpg"; }
    function setSrc(v, dir, fl) { v.setAttribute("poster", poster(dir, fl)); v.src = dir + fl + ".mp4"; v.playbackRate = rate; }
    function go() { both.forEach(function (v) { try { v.currentTime = 0; } catch (e) {} v.playbackRate = rate; var p = v.play(); if (p && p.catch) p.catch(function () {}); }); playing = true; pb.innerHTML = CMP_P + "<span>같이 멈춤</span>"; }
    function tog() { playing = !playing; both.forEach(function (v) { if (playing) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); pb.innerHTML = playing ? CMP_P + "<span>같이 멈춤</span>" : CMP_Y + "<span>같이 재생</span>"; }
    var ready = 0; both.forEach(function (v) { v.addEventListener("loadeddata", function () { if (++ready === 2) go(); }, { once: true }); });
    setSrc(vo, c.dir, c.file || "form"); setSrc(vn, f.dir, cur);
    setTimeout(function () { if (ready < 2) go(); }, 2500);
    o.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest(".cmp-x")) return cmpClose();
      if (t.closest(".cmp-v")) return tog();
      var b = t.closest("[data-c]");
      if (b) { var k = b.getAttribute("data-c");
        if (k === "play") return tog(); if (k === "re") return go();
        rate = +k; both.forEach(function (v) { v.playbackRate = rate; });
        Array.prototype.forEach.call(o.querySelectorAll('[data-c="0.5"],[data-c="1"]'), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); return; }
      var ib = t.closest("[data-ci]"); if (ib) { if (+ib.getAttribute("data-ci") !== ci) cmpOpen(f, +ib.getAttribute("data-ci")); return; }
      var vb = t.closest("[data-vf]"); if (vb && vb.getAttribute("aria-pressed") !== "true") {
        cur = vb.getAttribute("data-vf");
        Array.prototype.forEach.call(o.querySelectorAll(".cmp-vw .vw-b"), function (x) { x.setAttribute("aria-pressed", String(x === vb)); });
        ready = 1; vn.addEventListener("loadeddata", function () { go(); }, { once: true }); setSrc(vn, f.dir, cur);
      }
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".cmp-open"); if (!b) return;
    var f = findForm(b.getAttribute("data-cmp")); if (f && f.compare) cmpOpen(f);
  });
  window.addEventListener("hashchange", cmpClose);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cmpClose(); });
  /* 2026-12-22 자세 복습지 리뉴얼("자세복습지 리뉴얼" 시안 → "이 시안대로 가고"): 영상이 화면 가득(원본 비율, 안 자름) + 바로 아래 검은 조작 칸(.rv-ctl),
     단계는 영상 시간에 맞춰 저절로 채워짐. data.js 복습지 새 칸(없어도 됨):
     - tm: { form: [[준비 시작,끝],[2단계 시작,끝],[3단계 시작,끝]], back: … } 초. 없으면 단계 칸 대신 예전 '동작 3단계' 그림이 나옴
     - pts: 오늘의 포인트 사진 [{v:각도 파일, t:초, n:짧은 이름, d:설명, at:[[x,y]…](영상 비율 0~1, 2개면 이어 줌), img:"p0.jpg"(3:4), c:[x,y,폭](사진이 잘린 자리), fix:1(보완할 점), lv:카메라 기울기°(수평선)}]. 없으면 good_points·fix_points를 글로
     - fix_points: [{title, desc, tip}] 보완할 점(다르면 솔직하게 — 영상으로 확인되는 것만) */
  var G5FX = '<i class="g5-i fx" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M12 5v8M12 18.5v.1"/></svg></i>';
  function fmOut(c) { return /내쉬/.test(c || ""); }
  function fmChip(c) { var t = (String(c || "").match(/[\d~]+초/) || [])[0]; return [t, fmOut(c) ? "내쉬기" : /마시/.test(c || "") ? "들이쉬기" : t ? "" : c].filter(Boolean).join(" · "); }
  function fmMark(p, w, h, R, o) {   /* 콕 찍는 표시. o.fix = 보완(주황), o.lv = 카메라 기울기만큼 눕힌 수평선 */
    var ln = "", a = p[0], b = p[1];
    if (b) {
      if (o.lv) { var R0 = a[0] > b[0] ? a : b, L0 = a[0] > b[0] ? b : a; R *= .5; ln = '<line x1="' + R0[0] + '" y1="' + R0[1] + '" x2="' + L0[0] + '" y2="' + (R0[1] + Math.tan(o.lv * Math.PI / 180) * (R0[0] - L0[0])).toFixed(1) + '"/><line class="s" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }
      else ln = '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
    }
    return '<svg class="rv-mk' + (o.fix ? ' fix' : '') + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + ln + p.map(function (q) {
      var c = '" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="';
      return '<circle class="w' + c + R + '"/><circle class="o' + c + R + '"/><circle class="i' + c + R + '"/><circle class="d' + c + (R * .28).toFixed(1) + '"/>'; }).join("") + '</svg>';
  }
  function fmPoints(f) {
    var P = f.pts || [], X = f.fix_points || [], h;
    if (P.length) h = '<div class="rv-gd' + (P.length < 3 ? " rv-two" : "") + '">' + P.map(function (g, i) {
      return '<button type="button" data-fmp="' + i + '"' + (g.fix ? ' class="fix"' : '') + ' aria-label="' + esc((g.fix ? "보완할 점: " : "잘한 점: ") + g.n) + ', 영상에서 보기"><span class="rv-im"><img src="' + esc(f.dir + g.img) + '" alt="" loading="lazy">' +
        fmMark(g.at.map(function (q) { return [(q[0] - g.c[0]) / g.c[2] * 108, (q[1] - g.c[1]) / (g.c[2] * .75) * 144]; }), 108, 144, 13, g) + '</span><small>' + (g.fix ? "보완해요" : "잘했어요") + '</small><b>' + esc(g.n) + '</b></button>'; }).join("") + '</div>';
    else h = '<div class="panel g5-list">' + (f.good_points || []).map(function (g) { return g5Row(G5OK, g.title, g.desc); }).join("") + '</div>';
    if (X.length) h += X.map(function (g) { return '<div class="panel rv-fix">' + g5Row(G5FX, g.title, g.desc) + (g.tip ? '<p class="rv-tip"><b>다음엔 이렇게</b>' + esc(g.tip) + '</p>' : '') + '</div>'; }).join("");
    return '<section class="rv-pt">' + head("", "오늘의 포인트", P.length ? "누르면 영상에서 보여줘요" : "") + h + '</section>';
  }
  function renderForm(f) {
    var D = f.dir, tm = f.tm && f.tm.form, go = '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5 8 8l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var h = '<div class="g5 rvw"><div class="rv-top' + (tm ? '' : ' nt') + '"><div class="rv-pl player"><canvas id="fmBg" width="9" height="16" aria-hidden="true"></canvas>' +
      '<video id="main" poster="' + esc(D) + 'poster.jpg" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="auto" data-src="' + esc(D) + 'form.mp4" data-gif="' + esc(D) + 'form.avif"></video>' +
      '<img id="gifFallback" alt="오늘 수업 영상 (반복 재생)" onerror="var p=document.getElementById(\'main\').getAttribute(\'poster\');if(p&&this.src.indexOf(p)<0)this.src=p" hidden>' +
      '<button class="tapper" id="tap" type="button" aria-label="영상 재생 / 멈춤"></button><div class="rv-on" id="fmOn"></div>' +
      '<div class="rv-hd"><a class="rv-back" href="#forms" aria-label="뒤로"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
      '<div class="rv-tt"><p>' + esc(f.date) + ' 수업</p><h1>' + esc(f.exercise) + '</h1></div>' +
      (f.views && f.views.length > 1 ? '<div class="rv-vw" role="group" aria-label="영상 방향">' + f.views.map(function (w, i) {
        return '<button type="button" class="vw-b" data-vf="' + esc(w.file) + '" aria-pressed="' + (i ? "false" : "true") + '">' + esc(w.label) + '</button>'; }).join("") + '</div>' : '') + '</div></div>' +
      '<div class="rv-ctl" id="controls"><div class="rv-pin" id="fmPin" aria-live="polite"><span></span><button type="button" id="fmGo">이어 보기</button></div>' +
      (tm ? '<p class="rv-cue' + (f.steps[0].desc.length > 42 ? " rv-lgt" : "") + '" id="fmCue">' + esc(f.steps[0].desc) + '</p><div class="rv-seg" role="group" aria-label="동작 단계">' + f.steps.slice(0, 3).map(function (s, i) {
        return '<button type="button" data-fms="' + i + '" aria-pressed="false"><i></i><span' + (s.title.length > 7 ? ' class="rv-lgt"' : '') + '>' + esc(s.title) + '</span><small>' + esc(fmChip(s.chip)) + '</small></button>'; }).join("") + '</div>' : '') +
      '<div class="rv-row"><button id="playBtn" type="button">멈춤</button><button id="fmSlow" type="button" aria-pressed="false">느리게</button>' +
      (tm ? '<button id="fmAll" type="button" aria-pressed="false">전체 영상</button>' : '') + '<button id="fmDn" type="button">포인트 ↓</button></div></div></div>';
    if (COACH_MODE) h += '<div class="fvline" data-fv="' + esc(f.id) + '" data-fvl>' + fvTag(f.id, true) + '</div>';
    h += '<div class="rv-key"><p>' + esc(f.key_point) + '</p>' + (f.benefit ? '<p>' + esc(f.benefit) + '</p>' : '') + '</div>';
    h += fmPoints(f);
    h += '<section>' + head("", "자극이 와야 하는 곳", "") + '<div class="muscle g5-mu rv-mu">' +
      '<img src="' + esc(D) + 'anatomy.png" alt="자극 부위 인체 그림: 진한 분홍은 주동근, 연한 분홍은 보조근" loading="lazy"><div class="mcol">' +
      '<p class="mname rv-nm">' + f.primary_muscles.map(function (m) { return '<button type="button" class="mbtn p" data-mu="' + esc(m.name) + '" data-mr="p" data-mw="' + esc(m.where || "") + '">' + esc(m.name) + '</button>'; }).join("") +
      muSplit(f.secondary_muscles).map(function (t) { return /^없음/.test(t) ? '' : '<button type="button" class="mbtn s" data-mu="' + esc(t) + '" data-mr="s">' + esc(t) + '</button>'; }).join("") + '</p>' +
      '<p class="mhint">' + esc(f.primary_muscles.map(function (m) { return m.name + (m.where ? ": " + m.where : ""); }).join(" · ")) + '. 이름을 누르면 몸 어디인지 보여 줘요</p>' +
      '<div class="g5-feels">' + g5Row(G5OK, "", f.feel_good, "이 느낌이면 성공") + g5Row(G5NO, "", f.feel_stop, "이 느낌이면 멈춰요") + '</div></div></div></section>';
    /* 단계 시간이 없거나 영상이 안 열려 그림으로 바뀌면(swapToGif) 보이는 예전 '동작 3단계' */
    h += '<section class="rv-old"' + (tm ? ' hidden' : '') + '>' + head("", "동작 3단계", "이 순서대로 따라 해요") + '<div class="steps g5-steps">' +
      f.steps.map(function (s, i) {
        return '<article class="step"><div class="step-media"><img src="' + esc(D + s.media) + '" alt="' + esc(s.title) + ' 동작" loading="lazy"' + (/\.avif$/.test(s.media) ? ' onerror="this.onerror=null;this.src=\'' + esc(D) + 'step1.jpg\'"' : '') + '>' +
          (s.loop ? '<span class="loop">반복 재생</span>' : '') + '</div><div class="step-body"><div class="step-no">STEP<b>0' + (i + 1) + '</b></div>' +
          '<h3>' + esc(s.title) + '</h3><p>' + esc(s.desc) + '</p><span class="breath">' + esc(s.chip) + '</span></div></article>';
      }).join("") + '</div></section>';
    h += '<section>' + head("", "헷갈릴 땐 여기만", "") + '<div class="rv-ox"><div class="panel"><h3>' + G5OK + '이렇게</h3>' + f.do.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join("") + '</div>' +
      '<div class="panel"><h3 class="no">' + G5NO + '이건 피하기</h3>' + f.dont.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join("") + '</div></div></section>';
    var ln = f.compare && f.compare.length ? '<button type="button" class="cmp-open rv-l" data-cmp="' + esc(f.id) + '"><span><b>지난 영상과 비교</b><small>' + esc(f.compare.map(function (c) { return c.label; }).join(" · ")) + ' 영상과 나란히 봐요</small></span>' + go + '</button>' : '';
    if (!isCardio(f.exercise) && exAlts(f.exercise).length) ln += '<button type="button" class="exbar-a rv-l" data-exalt="' + esc(f.exercise) + '"><span><b>기구를 누가 쓰고 있어요</b><small>비슷한 종목으로 바꿔 드려요</small></span>' + go + '</button>';
    if (exGet(f.exercise)) ln += '<a class="rv-l" href="' + exHref(f.exercise) + '"><span><b>운동 사전에서 보기</b></span>' + go + '</a>';
    if (ln) h += '<div class="panel rv-ln">' + ln + '</div>';
    return h + remember() + '</div>';
  }

  /* 앱을 나가거나 화면을 끌 때도 영상 멈춤 (아이폰이 재생 중인 영상을 PiP로 빼지 않게) */
  document.addEventListener("visibilitychange", function () {
    Array.prototype.forEach.call(document.querySelectorAll("#view video"), function (v) {
      try {
        if (document.hidden) { v.setAttribute("data-bg", v.paused ? "" : "1"); v.pause(); }
        else if (v.getAttribute("data-bg") === "1") { v.removeAttribute("data-bg"); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } catch (e) {}
    });
  });
  function setupPlayer() {
    muInline();
    var v = document.getElementById("main");
    if (!v) return;
    var f = findForm((location.hash || "").replace(/^#form-/, "")) || {}, $ = function (i) { return document.getElementById(i); }, all$ = function (q) { return Array.prototype.slice.call(root.querySelectorAll(q)); };
    var root = v.closest(".rvw"), pl = v.parentNode, playBtn = $("playBtn"), tap = $("tap"), slow = $("fmSlow"), allB = $("fmAll"), on = $("fmOn"), pin = $("fmPin"), cue = $("fmCue"), bg = $("fmBg"), bx = bg.getContext("2d");
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var started = false, touched = false, swapped = false, vw = "form", j = 0, only = -1, whole = false, rate = 1, pinI = -1, ph = 0, last = 0, bt = 0, raf = 0;
    var bar = document.querySelector(".bar"); if (bar) root.style.setProperty("--rvb", Math.round(bar.getBoundingClientRect().height) + "px");
    function S() { return !whole && f.tm && f.tm[vw]; }
    function seek(t) { try { last = t; v.currentTime = t; } catch (e) {} }
    function press(q, n) { all$(q).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === n)); }); }
    function sync() { playBtn.textContent = v.paused ? "재생" : "멈춤"; }
    function tryPlay() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function unpin() { pinI = -1; pin.classList.remove("on"); spot(); }
    function toggle() { touched = true; if (pinI >= 0) { unpin(); tryPlay(); } else if (v.paused) tryPlay(); else v.pause(); }
    function fills(i, p) { all$(".rv-seg i").forEach(function (e, k) { e.style.width = i < 0 ? 0 : k === i ? Math.round(p * 100) + "%" : k < i && only < 0 ? "100%" : 0; }); }
    function say(i) { if (ph === i || !cue) return; ph = i; cue.textContent = i < 0 ? "이 각도는 전체가 이어서 나와요. 단계를 누르면 단계별로 보여 드려요" : f.steps[i].desc; cue.classList.toggle("rv-lgt", cue.scrollHeight > cue.clientHeight || cue.textContent.length > 42); }
    function draw() { try { bx.drawImage(v, 0, 0, bg.width, bg.height); } catch (e) {} }
    function tick() {   /* 재생 중에만 돎: 단계가 끝나면 다음 단계 시작으로 */
      raf = 0; if (!document.body.contains(v)) return;
      var now = performance.now(); if (now - bt > 120 && v.readyState > 1) { bt = now; draw(); }
      var T = f.tm && f.tm[vw], t = v.currentTime, s = S();
      if (s && pinI < 0 && !v.seeking && v.readyState > 1) {
        var end = t >= s[j][1] - .03 || (t < s[j][0] - .2 && last > s[j][1] - .35);
        if (end) { var n = only >= 0 ? only : (j + 1) % 3; if (only >= 0 || Math.abs(s[n][0] - t) > .12) seek(s[n][0]); j = n; }
        else if (t < s[j][0] - .2) seek(s[j][0]);
        t = v.currentTime; last = t;
      }
      if (T && pinI < 0) {
        var i = whole ? -1 : j; if (whole) T.forEach(function (x, k) { if (t >= x[0] && t < x[1]) i = k; });
        if (i >= 0) { say(i); fills(i, Math.max(0, Math.min(1, (t - T[i][0]) / (T[i][1] - T[i][0])))); } else fills(-1);
      } else if (cue && !T) { say(-1); fills(-1); }
      if (!v.paused) raf = requestAnimationFrame(tick);
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function spot() {   /* 멈춘 영상 위에 콕 찍기 — 영상은 칸 아래에 붙은 원본 비율 */
      var g = f.pts && f.pts[pinI]; on.classList.toggle("on", !!g && !v.seeking); if (!g || !v.videoWidth) return;
      var W = pl.clientWidth, H = pl.clientHeight, k = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k, q = g.at.map(function (x) { return [x[0] * w, x[1] * h]; });
      on.style.cssText = "left:" + (W - w) / 2 + "px;top:" + (H - h) + "px;width:" + w + "px;height:" + h + "px";
      var mx = q.reduce(function (a, b) { return a + b[0]; }, 0) / q.length, my = Math.max.apply(null, q.map(function (b) { return b[1]; }));
      on.innerHTML = fmMark(q, w, h, 24, g) + '<span class="' + (g.fix ? "fix" : "") + '" style="left:' + Math.max(92, Math.min(w - 92, mx)) + 'px;top:' + Math.min(h - 40, my + 36) + 'px">' + esc(g.n) + '</span>';
    }
    function view1(w, t, play) {   /* 각도 바꾸기 */
      var i = -1; (f.views || []).forEach(function (x, k) { if (x.file === w) i = k; }); press(".vw-b", i);
      var base = v.getAttribute("data-src").replace(/[^\/]*$/, "");
      if (swapped) { vw = w; $("gifFallback").src = base + w + ".avif"; return; }
      function set() { seek(t || 0); v.playbackRate = rate; if (play) tryPlay(); }
      if (w === vw && v.readyState) { set(); return; }
      vw = w; ph = -2;
      v.setAttribute("poster", base + (w === "form" ? "poster" : w + "-poster") + ".jpg");
      v.src = w === "form" && v._blob ? v._blob : base + w + ".mp4";
      v.addEventListener("loadedmetadata", set, { once: true });
    }
    tap.addEventListener("click", toggle); playBtn.addEventListener("click", toggle); $("fmGo").addEventListener("click", toggle);
    v.addEventListener("play", function () { sync(); run(); });
    v.addEventListener("pause", sync);
    v.addEventListener("seeked", function () { draw(); if (pinI >= 0) spot(); });
    v.addEventListener("playing", function () { started = true; });
    v.addEventListener("loadedmetadata", function () {
      var ls = v.videoWidth > v.videoHeight; pl.classList.toggle("ls", ls); if (ls) pl.style.setProperty("--ar", v.videoHeight / v.videoWidth);
      var s = S(); if (s && pinI < 0 && v.currentTime < s[j][0]) seek(s[j][0]);
      v.playbackRate = rate;
    });
    if (window.ResizeObserver) new ResizeObserver(function () { if (pinI >= 0) spot(); }).observe(pl);
    slow.addEventListener("click", function () { rate = rate === 1 ? .5 : 1; v.playbackRate = rate; slow.setAttribute("aria-pressed", String(rate < 1)); });
    if (allB) allB.addEventListener("click", function () {
      touched = true; whole = !whole; only = -1; j = 0; unpin(); press("[data-fms]", -1); allB.setAttribute("aria-pressed", String(whole));
      var s = S(); seek(s ? s[0][0] : 0); tryPlay();
    });
    all$("[data-fms]").forEach(function (b, i) {
      b.addEventListener("click", function () {
        touched = true; only = only === i ? -1 : i; whole = false; allB.setAttribute("aria-pressed", "false"); press("[data-fms]", only); unpin(); j = i;
        var w = f.tm[vw] ? vw : "form"; view1(w, f.tm[w][i][0], true);
      });
    });
    all$(".vw-b").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-pressed") === "true" && pinI < 0) return;
        var w = b.getAttribute("data-vf"), T = !whole && f.tm && f.tm[w]; touched = true; unpin();
        if (only >= 0 && !T) { only = -1; press("[data-fms]", -1); }
        j = Math.max(0, only); view1(w, T ? T[j][0] : 0, true);
      });
    });
    all$("[data-fmp]").forEach(function (b, i) {
      b.addEventListener("click", function () {
        if (swapped) return;
        var g = f.pts[i]; touched = true; pinI = i; v.autoplay = false; v.pause(); pin.firstChild.textContent = g.d; pin.classList.add("on"); fills(-1); view1(g.v, g.t, false); spot();
        window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      });
    });
    $("fmDn").addEventListener("click", function () { var k = root.querySelector(".rv-key"); window.scrollTo({ top: k.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 60) - 18, behavior: still ? "auto" : "smooth" }); });
    root.querySelector(".rv-back").addEventListener("click", function (e) { var nb = document.getElementById("navBack"); if (nb) { e.preventDefault(); e.stopPropagation(); nb.click(); } });
    // 카톡 등 앱 안 브라우저: 영상을 통째로 받아 재생, 4초 안에 안 나오면 움직이는 그림으로 바꿈
    function swapToGif() {
      if (swapped || started || !document.body.contains(v)) return;
      swapped = true; unpin();
      try { v.pause(); } catch (e) {}
      var g = $("gifFallback");
      g.src = v.getAttribute("data-src").replace(/[^\/]*$/, "") + vw + ".avif"; g.hidden = false; v.hidden = true; tap.hidden = true;
      $("controls").hidden = true; root.querySelector(".rv-top").classList.add("gif");
      var o = root.querySelector(".rv-old"); if (o) o.hidden = false;
    }
    v.addEventListener("error", function () { if (!started) swapToGif(); });
    var src = v.getAttribute("data-src");
    if (window.fetch && window.URL && URL.createObjectURL) {
      fetch(src).then(function (r) { if (!r.ok) throw new Error("load"); return r.blob(); })
        .then(function (b) { v._blob = URL.createObjectURL(new Blob([b], { type: "video/mp4" })); if (vw === "form" && !v.getAttribute("src")) { v.src = v._blob; if (pinI < 0) tryPlay(); } })
        .catch(function () { if (!v.getAttribute("src")) { v.src = src; tryPlay(); } });
    } else { v.src = src; tryPlay(); }
    setTimeout(function () { if (!started && !touched) swapToGif(); }, 4000);
    sync();
  }

