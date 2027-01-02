  /* ===== 기능 사용 기록 (2026-12-06 대개편 4번 — 장동욱 "기능 정리 전에 회원님들이 뭘 쓰는지 1~2주 기록")
     회원 폰에서만(선생님·체험·데모 X) 화면(route)·주요 기능 누름을 세어 창고 mw:<주소>:use 에 올림
     {v:{"키":[횟수, 마지막 시각]}, s: 기록 시작, at} — 같은 키는 10분 안에 다시 세지 않음(새로고침해도).
     선생님 페이지 '기능 사용 현황'(useLoad)이 모든 회원 것을 모아 봄. 키를 새로 넣으려면 useClick 목록에 한 줄. */
  var USE_LS = "ptnote:" + SLUG + ":use", USE = null, USE_T = 0;
  var USE_SCR = { home: "홈", routine: "운동 루틴", forms: "복습지 목록", form: "복습지 보기", day: "운동 루틴", diet: "식단", log: "기록", goal: "나", notice: "공지", body: "몸 변화", growth: "성장 기록", report: "월간 리포트", app: "앱 설치 안내", year: "연말결산", muscle: "기록" };
  function useOn() { return !COACH_MODE && !DEMO && !TRY; }
  function useObj() {
    if (USE) return USE;
    try { USE = JSON.parse(localStorage.getItem(USE_LS) || "null"); } catch (e) { USE = null; }
    if (!USE || typeof USE !== "object" || !USE.v || typeof USE.v !== "object") USE = { v: {}, s: Date.now(), at: 0 };
    return USE;
  }
  function useSave(push) {
    var o = useObj(); o.at = Date.now();
    try { localStorage.setItem(USE_LS, JSON.stringify(o)); } catch (e) {}
    if (!push || !ATT_API) return;
    clearTimeout(USE_T);
    USE_T = setTimeout(function () {
      var send = useObj(), ks = Object.keys(send.v);
      if (ks.length > 60) ks.sort(function (a, b) { return send.v[b][1] - send.v[a][1]; }).slice(60).forEach(function (k) { delete send.v[k]; });   /* 4KB 넘지 않게 */
      rtPost({ a: "kv_set", k: "mw:" + SLUG + ":use", v: send }).catch(function () {});
    }, 4000);
  }
  function useMark(k) {
    if (!k || !useOn()) return;
    try {
      var o = useObj(), t = Date.now(), r = o.v[k];
      if (r && r[1] && t - r[1] < 600000) return;
      o.v[k] = [(r ? +r[0] || 0 : 0) + 1, t];
      useSave(true);
    } catch (e) {}
  }
  function useServer(kv) {
    if (!useOn()) return;
    var v = kv && kv["mw:" + SLUG + ":use"];
    if (!v || typeof v !== "object" || !v.v || typeof v.v !== "object") return;
    var o = useObj(), more = false, k;
    for (k in v.v) {
      var a = v.v[k], b = o.v[k];
      if (!Array.isArray(a)) continue;
      if (!b) { o.v[k] = [+a[0] || 0, +a[1] || 0]; continue; }
      var c = Math.max(+a[0] || 0, +b[0] || 0), l = Math.max(+a[1] || 0, +b[1] || 0);
      if (c !== +a[0] || l !== +a[1]) more = true;
      o.v[k] = [c, l];
    }
    for (k in o.v) if (!v.v[k]) more = true;
    if (v.s && (!o.s || v.s < o.s)) o.s = v.s;
    useSave(more);
  }
  function useRoute() {
    var h = (location.hash || "#home").replace(/^#/, ""), b = h.split(/[-?&\/]/)[0] || "home";
    useMark("화면:" + (USE_SCR[b] || b));
  }
  function useClick(e) {
    var t = e.target, b, k = null;
    if (!t || !t.closest) return;
    if ((b = t.closest('[data-db^="tab:"]'))) k = "식단:" + (b.textContent || b.getAttribute("data-db").slice(4)).trim().slice(0, 10);
    else if ((b = t.closest(".l5-m a"))) k = "기록:" + ((b.querySelector("b") || b).textContent || "").trim().slice(0, 10);
    else if ((b = t.closest(".lg-seg button"))) k = "기록:" + (b.textContent || "").trim().slice(0, 10);
    else if (t.closest(".pfbag")) k = "펫 주머니";
    else if (t.closest(".pf-food")) k = "펫 먹이 주기";
    else if (t.closest(".stk-edit, .stk-b")) k = "플랜카드 스티커";
    else if (t.closest(".pump-fab, .pump-card, .pump-ci")) k = "펌핑이(알림이)";
    else if (t.closest(".rl-it")) k = "릴스";
    else if (t.closest("#attBtn")) k = "출석 버튼";
    else if (t.closest(".exchk")) k = "종목 체크";
    else if (t.closest("[data-w2run]")) k = "오늘 운동 모드";
    else if (t.closest("[data-vf]")) k = "복습지 정면/측면";
    else if (t.closest(".cmp-open")) k = "지난 영상 비교";
    else if (t.closest(".bcase")) k = "배지 케이스";
    else if (t.closest("[data-mz], .mu-c")) k = "근육 지도";
    else if (t.closest("#eyebody")) k = "눈바디";
    else if (t.closest("#inbody")) k = "인바디";
    else if (t.closest("#rank")) k = "출석 순위";
    else if (t.closest("#badges")) k = "배지";
    else if (t.closest("#gearBtn")) k = "설정";
    if (k) useMark(k);
  }
  if (useOn()) document.addEventListener("click", useClick, true);

