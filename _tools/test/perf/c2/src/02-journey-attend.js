  /* ---------------- PT 여정 (12개월 3단계) */
  var STAGES = [
    { no: 1, from: 0, to: 2, name: "기초 다지기", short: "기초", range: "1~2개월",
      focus: ["머신 사용법", "스트레칭 습관", "내 근육 이해하기"],
      msg: "무게보다 정확한 사용법이 먼저예요. 모르는 건 다 물어보세요!" },
    { no: 2, from: 2, to: 7, name: "변화가 시작되는 시기", short: "변화", range: "2~7개월",
      focus: ["자신감 UP", "어느 순간 오는 몸의 변화", "머신 투어", "반복 숙달"],
      msg: "어느 순간 몸이 달라져요. 이 시기의 꾸준함이 결과를 만들어요." },
    { no: 3, from: 7, to: 12, name: "혼자서도 하는 시기", short: "자립", range: "7~12개월",
      focus: ["혼자서 루틴 소화", "프리웨이트", "다음 목표 또는 졸업"],
      msg: "이제 혼자서도 할 수 있어요. 다음 목표를 함께 정해요." }
  ];
  /* 바디프로필 목표 회원 전용 여정 (data.js journey.mode: "bodyprofile", 2026-11-05 이지환님부터)
     기초 0~2개월 → 근육 채우기(벌크) 2~8개월 → 컷팅·촬영 8~12개월(16주 컷팅) */
  var STAGES_BP = [
    { no: 1, from: 0, to: 2, name: "바프 몸의 뼈대 세우기", short: "기초", range: "1~2개월",
      focus: ["정확한 자세 · 머신 사용법", "바른 등 만들기", "식사 기록 습관"],
      msg: "바프는 기초가 탄탄해야 끝까지 가요. 지금은 무게보다 자세가 먼저!" },
    { no: 2, from: 2, to: 8, name: "근육 꽉 채우기", short: "벌크", range: "2~8개월",
      focus: ["매주 조금씩 증량", "등 · 하체 볼륨 UP", "단백질 꽉 채우기", "인바디 체크"],
      msg: "이 시기에 쌓은 근육이 바프 사진의 선이 돼요. 잘 먹고 무겁게!" },
    { no: 3, from: 8, to: 12, name: "컷팅 · 바프 완성", short: "컷팅", range: "8~12개월",
      focus: ["16주 컷팅 식단", "유산소 늘리기", "포징 연습", "촬영 D-DAY"],
      msg: "근육은 지키고 지방만 걷어내요. 마지막 한 달이 사진을 바꿔요." }
  ];
  var BP = !!(M.journey && M.journey.mode === "bodyprofile");
  var JST = BP ? STAGES_BP : STAGES;
  /* 바프 촬영일 맞춤 (2026-11-09, 우유정님 — 4월 말 촬영처럼 12개월보다 짧은 바프):
     journey.fit: true + shoot 이 있으면 시작일 → 촬영일 길이(JT개월)로 그래프·단계를 맞춤.
     3단계 컷팅 = 촬영 전 16주(짧으면 줄임), 1단계 기초 = 전체의 18%(0.75~2개월), 사이가 2단계 근육 채우기.
     곡선 모양은 12개월 그래프를 단계별로 늘이고 줄여서(jWarp) 그대로 씀. */
  function jDate(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var JT = 12, JFIT = null;
  if (BP && M.journey.fit && M.journey.start && M.journey.shoot) {
    var jst0 = jDate(M.journey.start), JTd = (jDate(M.journey.shoot) - jst0) / (86400000 * 30.44);
    if (JTd > 2) {
      JT = JTd;
      var jb = Math.max(0.75, Math.min(2, JT * 0.18)), jcw = Math.max(6, Math.min(16, Math.round((JT - jb - 0.75) * 4.35)));
      var jc = JT - jcw / 4.35;
      var jWhen = function (m) { var d = new Date(jst0.getTime() + m * 86400000 * 30.44), dd = d.getDate(); return (d.getMonth() + 1) + "월 " + (dd <= 10 ? "초" : dd <= 20 ? "중순" : "말"); };
      JFIT = { b: jb, c: jc, cw: jcw, when: jWhen, mon: function (m) { return (new Date(jst0.getTime() + m * 86400000 * 30.44).getMonth() + 1) + "월"; } };
      JST = STAGES_BP.map(function (s, i) {
        var f = [0, jb, jc][i], t = [jb, jc, JT][i], o = {};
        for (var k in s) o[k] = s[k];
        o.from = f; o.to = t; o.range = jWhen(f) + " ~ " + (i === 2 ? "촬영" : jWhen(t));
        if (i === 2) o.focus = s.focus.map(function (x) { return x.replace("16주", jcw + "주"); });
        return o;
      });
    }
  }
  var JTN = Math.round(JT);   /* 화면 문구용 "N개월" */
  function jWarp(m) {   /* 실제 개월 → 12개월 그래프 모양 위치 */
    if (!JFIT) return m;
    if (m <= JFIT.b) return m / JFIT.b * 2;
    if (m <= JFIT.c) return 2 + (m - JFIT.b) / (JFIT.c - JFIT.b) * 6;
    return 8 + (m - JFIT.c) / (JT - JFIT.c) * 4;
  }
  function journeyNow() {
    var J = M.journey;
    if (!J || !J.start) return null;
    var st = jDate(J.start);
    var el = (Date.now() - st.getTime()) / (86400000 * 30.44);
    var m = Math.max(0, Math.min(JT, el));
    var stage = m < JST[1].from ? JST[0] : m < JST[2].from ? JST[1] : JST[2];
    return { el: el, m: m, month: el < 0 ? 0 : Math.min(Math.ceil(JT), Math.floor(el) + 1), stage: stage, start: J.start };
  }
  function bpDday() {   /* 촬영일(journey.shoot)이 있으면 D-day */
    var s = M.journey && M.journey.shoot;
    if (!s) return null;
    var p = s.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]), t = new Date(); t.setHours(0, 0, 0, 0);
    return { n: Math.round((d - t) / 86400000), label: p[0] + ". " + (+p[1]) + ". " + (+p[2]) };
  }
  function ss(a, b, m) { var t = Math.max(0, Math.min(1, (m - a) / (b - a))); return t * t * (3 - 2 * t); }
  function bpMuscleU(m) { return 0.1 + 0.72 / (1 + Math.exp(-(m - 4) / 1.2)) - 0.03 * ss(8, 12, m); }
  function bpFatU(m) { return 0.5 + 0.08 * ss(0, 8, m) - 0.44 * ss(8, 11.6, m); }
  var bpGid = 0;
  function reduceMotion() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function journeyChartBP(now) {
    var X = function (m) { return 26 + m * 300 / JT; }, Y = function (v) { return 168 - v * 124; };
    var bpMuscle = function (m) { return bpMuscleU(jWarp(m)); }, bpFat = function (m) { return bpFatU(jWarp(m)); };
    var bands = JST.map(function (s, i) {
      var cur = now && s === now.stage;
      return '<rect x="' + X(s.from) + '" y="34" width="' + (X(s.to) - X(s.from)) + '" height="134" fill="#fff" opacity="' + (cur ? 0.12 : 0.03 + i * 0.015) + '"/>' +
        (i ? '<line x1="' + X(s.from) + '" y1="34" x2="' + X(s.from) + '" y2="168" stroke="#fff" stroke-opacity=".14" stroke-dasharray="2 3"/>' : '') +
        '<text x="' + ((X(s.from) + X(s.to)) / 2) + '" y="26" text-anchor="middle" class="bp-st' + (cur ? ' cur' : '') + '">' + s.no + '단계 ' + s.short + '</text>';
    }).join("");
    var pts = function (f, a, b) {
      var out = [];
      for (var m = a; m <= b + 1e-9; m += JT / 120) out.push(X(m).toFixed(1) + "," + Y(f(m)).toFixed(1));
      return out.join(" ");
    };
    var cm = now ? now.m : 0;
    /* 움직이는 그라데이션 (2026-11-08): 근육 선에 금빛이 흐르고, 선 아래 금색 빛 + 반짝이는 띠가 지나감 */
    var gid = "bpg" + (++bpGid), still = reduceMotion();
    var anim = function (dist, dur) { return still ? "" : '<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="' + dist + ' 0" dur="' + dur + 's" repeatCount="indefinite"/>'; };
    var defs = '<defs>' +
      '<linearGradient id="' + gid + 'l" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="0" spreadMethod="reflect">' +
      '<stop offset="0" stop-color="#C9962E"/><stop offset=".5" stop-color="#FFF3C4"/><stop offset="1" stop-color="#E8C25A"/>' + anim(240, 2.6) + '</linearGradient>' +
      '<linearGradient id="' + gid + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8C25A" stop-opacity=".42"/><stop offset="1" stop-color="#E8C25A" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + gid + 's" gradientUnits="userSpaceOnUse" x1="-90" y1="0" x2="-10" y2="0">' +
      '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#FFF3C4" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>' + anim(440, 3.4) + '</linearGradient>' +
      '<linearGradient id="' + gid + 'f" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0" spreadMethod="reflect">' +
      '<stop offset="0" stop-color="var(--dot)"/><stop offset="1" stop-color="#FFD1E4"/>' + anim(200, 3.8) + '</linearGradient>' +
      '</defs>';
    /* 체지방(분홍 점선) 먼저, 근육(금색) 위에 */
    var path = '<polyline points="' + pts(bpFat, 0, JT) + '" fill="none" stroke="url(#' + gid + 'f)" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round" opacity=".9" class="bp-flow"/>' +
      '<polyline points="' + pts(bpMuscle, cm, JT) + '" fill="none" stroke="url(#' + gid + 'l)" stroke-width="2.5" stroke-dasharray="5 5" opacity=".6" class="bp-ahead"/>';
    /* 앞으로 갈 구간: 옅은 금빛 + 촬영 쪽으로 흐르는 반짝임 (선 아래 전체) */
    var areaAll = pts(bpMuscle, 0, JT) + " " + X(JT) + ",168 " + X(0) + ",168";
    path = '<polygon points="' + pts(bpMuscle, cm, JT) + " " + X(JT) + ",168 " + X(cm).toFixed(1) + ',168" fill="url(#' + gid + 'a)" opacity=".35"/>' +
      '<polygon points="' + areaAll + '" fill="url(#' + gid + 's)"/>' + path;
    if (cm > 0) {
      var area = pts(bpMuscle, 0, cm) + " " + X(cm).toFixed(1) + ",168 " + X(0) + ",168";
      path += '<polygon points="' + area + '" fill="url(#' + gid + 'a)" class="bp-area"/>' +
        '<polyline points="' + pts(bpMuscle, 0, cm) + '" fill="none" stroke="url(#' + gid + 'l)" stroke-width="4.5" stroke-linecap="round" pathLength="1" class="bp-done"/>';
    }
    /* 두 선이 만나는 곳 = 몸이 선명해지는 순간 */
    var cx = JFIT ? JFIT.c : 8;
    for (var m = cx; m <= JT; m += JT / 240) { if (bpMuscle(m) - bpFat(m) > 0.12) { cx = m; break; } }
    var sharp = '<g transform="translate(' + X(cx) + ',' + Y(bpMuscle(cx)) + ')"><path d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" fill="#fff" opacity=".9"/></g>' +
      '<text x="' + (X(cx) - 6) + '" y="' + (Y(bpMuscle(cx)) - 13) + '" text-anchor="end" class="bp-note">몸이 선명해지는 순간</text>';
    var ticks = (JFIT ? [0, JFIT.b, JFIT.c, JT] : [0, 2, 8, 12]).map(function (m, i) {
      return '<line x1="' + X(m) + '" y1="168" x2="' + X(m) + '" y2="173" stroke="#fff" stroke-opacity=".35"/>' +
        '<text x="' + X(m) + '" y="186" text-anchor="' + (i === 3 ? "end" : "middle") + '" class="bp-x">' + (i === 0 ? "시작" : i === 3 ? "촬영" : JFIT ? JFIT.mon(m) : m + "개월") + '</text>';
    }).join("");
    var mk = "";
    if (now) {
      var mx = X(cm), my = Y(bpMuscle(cm)), right = cm > JT * 0.62, LW = 108, ly = my - 18;
      mk = '<circle cx="' + mx + '" cy="' + my + '" r="7" fill="none" stroke="var(--gold-line)" stroke-width="2" class="bp-sonar"/>' +
        '<circle cx="' + mx + '" cy="' + my + '" r="12" fill="var(--gold-line)" opacity=".25"/><circle cx="' + mx + '" cy="' + my + '" r="6.5" fill="url(#' + gid + 'l)" stroke="#fff" stroke-width="2.5"/>' +
        '<g transform="translate(' + (right ? mx - 6 : mx + 6) + ',' + ly + ')"><rect x="' + (right ? -LW : 0) + '" y="-15" width="' + LW + '" height="22" rx="11" fill="var(--key)"/>' +
        '<text x="' + (right ? -LW / 2 : LW / 2) + '" y="0.5" text-anchor="middle" class="jc-mk">지금 여기 · ' + (now.month || 1) + '개월차</text></g>';
    }
    /* 끝: 금색 카메라 = 바프 촬영 D-DAY */
    var ex = X(JT), ey = Y(bpMuscle(JT));
    var cam = '<g transform="translate(' + ex + ',' + (ey - 22) + ')"><circle r="14" fill="var(--gold-line)" class="bp-glow"/><circle r="14" fill="url(#' + gid + 'l)"/>' +
      '<path d="M-7 -3.5 h3.5 l1.6 -2.4 h3.8 l1.6 2.4 h3.5 v9 h-14 Z" fill="none" stroke="var(--bp-ink, #0E0E10)" stroke-width="1.8" stroke-linejoin="round"/><circle cy="1" r="2.6" fill="none" stroke="var(--bp-ink, #0E0E10)" stroke-width="1.8"/></g>' +
      '<text x="' + (ex - 19) + '" y="' + (ey - 18) + '" text-anchor="end" class="bp-dd">D-DAY</text>';
    return '<div class="jchart bp-chart"><svg viewBox="0 0 340 194" role="img" aria-label="바디프로필 ' + JTN + '개월 여정 그래프: ' + JST.map(function (s) { return s.no + '단계 ' + s.short + '(' + s.range + ')'; }).join(", ") + (now ? ', 지금 ' + (now.month || 1) + '개월차' : '') + '">' +
      defs + bands + '<line x1="26" y1="168" x2="326" y2="168" stroke="#fff" stroke-opacity=".3" stroke-width="1.5"/>' + ticks + path + sharp + cam + mk + '</svg>' +
      '<div class="bp-legend"><span><i class="lg-m"></i>근육</span><span><i class="lg-f"></i>체지방</span></div>' +
      '<p class="bp-cap">2단계에 근육을 꽉 채우고, 3단계에 지방만 걷어내 촬영날 가장 선명한 몸을 만들어요. 선은 개념 그래프예요 (실측 아님).</p></div>';
  }
  function curveY(m) { return 0.06 + 0.86 / (1 + Math.exp(-(m - 4.3) / 1.15)); }
  function journeyChart(now) {
    if (BP) return journeyChartBP(now);
    var X = function (m) { return 26 + m * 25; }, Y = function (v) { return 156 - v * 118; };
    var bands = STAGES.map(function (s, i) {
      var cur = now && s === now.stage;
      return '<rect x="' + X(s.from) + '" y="22" width="' + (X(s.to) - X(s.from)) + '" height="134" fill="var(--primary)" opacity="' + (cur ? 0.13 : 0.05 + i * 0.02) + '"/>' +
        '<text x="' + ((X(s.from) + X(s.to)) / 2) + '" y="15" text-anchor="middle" class="jc-st' + (cur ? ' cur' : '') + '">' + s.no + '단계 ' + s.short + '</text>';
    }).join("");
    var pts = function (a, b) {
      var out = [];
      for (var m = a; m <= b + 1e-9; m += 0.1) out.push(X(m).toFixed(1) + "," + Y(curveY(m)).toFixed(1));
      return out.join(" ");
    };
    var cm = now ? now.m : 0;
    /* 2026-11-06 움직임 시안 D "목표까지 흐르는 길": 지금까지 선이 그려지고 → 점이 톡 → 앞으로 갈 점선이 깃발 쪽으로 계속 흐름,
       깃발 펄럭, 점에서 물결. 애니메이션은 style.css의 .jc-* (화면 다시 그릴 때마다 처음부터) */
    var path = '<polyline points="' + pts(0, 12) + '" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-dasharray="5 5" opacity="' + (cm > 0 ? '.12' : '.35') + '"/>';
    if (cm > 0 && cm < 12) path += '<polyline class="jc-ahead" points="' + pts(cm, 12) + '" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-dasharray="5 5"/>';
    if (cm > 0) path += '<polyline class="jc-done" pathLength="1" points="' + pts(0, cm) + '" fill="none" stroke="var(--primary)" stroke-width="4" stroke-linecap="round"/>';
    var ticks = [0, 2, 7, 12].map(function (m) {
      return '<line x1="' + X(m) + '" y1="156" x2="' + X(m) + '" y2="161" stroke="var(--faint)"/>' +
        '<text x="' + X(m) + '" y="174" text-anchor="middle" class="jc-x">' + (m === 0 ? "시작" : m + "개월") + '</text>';
    }).join("");
    var mk = "";
    if (now) {
      var mx = X(cm), my = Y(curveY(cm)), right = cm > 7.5, below = my < 64, LW = 108;
      var ly = below ? my + 26 : my - 18;
      mk = '<circle class="jc-sonar" cx="' + mx + '" cy="' + my + '" r="7" fill="none" stroke="var(--key)" stroke-width="2"/>' +
        '<g class="jc-pop"><circle cx="' + mx + '" cy="' + my + '" r="11" fill="var(--key)" opacity=".2"/><circle cx="' + mx + '" cy="' + my + '" r="6.5" fill="var(--key)" stroke="#fff" stroke-width="2.5"/></g>' +
        '<g transform="translate(' + (right ? mx - 6 : mx + 6) + ',' + ly + ')"><g class="jc-lab' + (right ? ' r' : '') + '"><rect x="' + (right ? -LW : 0) + '" y="-15" width="' + LW + '" height="22" rx="11" fill="var(--key)"/>' +
        '<text x="' + (right ? -LW / 2 : LW / 2) + '" y="0.5" text-anchor="middle" class="jc-mk">지금 여기 · ' + (now.month || 1) + '개월차</text></g></g>';
    }
    var flag = '<g transform="translate(' + X(12) + ',' + (Y(curveY(12)) - 2) + ')"><line x1="0" y1="0" x2="0" y2="-20" stroke="var(--gold)" stroke-width="2"/><path class="jc-wave" d="M0 -20 L13 -15.5 L0 -11 Z" fill="var(--gold)"/></g>';
    return '<div class="jchart"><svg viewBox="0 0 340 182" role="img" aria-label="12개월 PT 여정 그래프: 1단계 기초(1~2개월), 2단계 변화(2~7개월), 3단계 자립(7~12개월)' + (now ? ', 지금 ' + (now.month || 1) + '개월차' : '') + '">' +
      bands + '<line x1="26" y1="156" x2="326" y2="156" stroke="var(--rule)" stroke-width="1.5"/>' + ticks + path + flag + mk + '</svg>' +
      '<p class="jc-cap">선은 "몸의 변화 · 자신감"이에요. 처음엔 천천히, 어느 순간 확 올라가요. 회원님마다 속도는 달라요.</p></div>';
  }
  function stageCard(s, now, compact) {
    var state = !now ? "" : s.no < now.stage.no ? "done" : s === now.stage ? "cur" : "next";
    var badge = state === "done" ? '<span class="jb done">완료</span>' : state === "cur" ? '<span class="jb cur">지금 여기</span>' : '<span class="jb">' + s.range + '</span>';
    var prog = "";
    if (state === "cur") {
      var pct = Math.round((now.m - s.from) / (s.to - s.from) * 100);
      var left = Math.max(0, Math.round((s.to - now.m) * 4.35));
      prog = '<div class="jprog"><div style="width:' + Math.max(4, pct) + '%"></div></div><p class="jleft">' +
        (s.no === 3 && left === 0 ? (BP ? '바프 촬영 완주! 정말 멋져요' : '12개월 완주! 졸업 또는 다음 목표를 함께 정해요') : s.no + '단계 남은 기간 약 ' + (left >= 8 ? Math.round(left / 4.35) + '개월' : left + '주')) + '</p>';
    }
    return '<div class="jcard ' + state + '"><div class="jtop"><span class="jno">' + s.no + '</span><div><small>' + s.no + '단계 · ' + s.range + '</small><h3>' + esc(s.name) + '</h3></div>' + badge + '</div>' +
      '<ul class="jfocus">' + s.focus.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul>' +
      (compact && state !== "cur" ? '' : '<p class="jmsg">' + esc(s.msg) + '</p>') + prog + '</div>';
  }
  /* 목표 탭: 1·2·3단계 줄 — 지난 단계 ✓, 지금 단계 숨쉬는 점, 지나온 만큼 선이 채워짐. 누르면 아래 카드가 그 단계로 */
  function stageStepper(now) {
    var ci = JST.indexOf(now.stage), cs = now.stage;
    var f = Math.max(0, Math.min(1, (ci + Math.max(0, Math.min(1, (now.m - cs.from) / (cs.to - cs.from)))) / (JST.length - 1)));
    return '<p class="js-hint">단계를 눌러 목표를 확인해요</p><div class="jstep"><div class="js-track"><i style="width:' + (f * 100).toFixed(1) + '%"></i></div>' +
      JST.map(function (st) {
        var state = st.no < cs.no ? "done" : st === cs ? "cur" : "next";
        return '<button type="button" class="js-n ' + state + (st === cs ? ' on' : '') + '" data-st="' + st.no + '" aria-pressed="' + (st === cs) + '">' +
          '<i>' + (state === "done" ? '✓' : st.no) + '</i><b>' + esc(st.short) + '</b><small>' + (state === "cur" ? '지금 여기' : esc(st.range)) + '</small></button>';
      }).join("") + '</div>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".js-n");
    if (!b) return;
    var now = journeyNow(), st = JST[+b.getAttribute("data-st") - 1], box = document.getElementById("jdet");
    if (!now || !st || !box || b.classList.contains("on")) return;
    [].forEach.call(document.querySelectorAll(".js-n"), function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    var dir = +b.getAttribute("data-st") > +(box.getAttribute("data-st") || now.stage.no) ? "r" : "l";
    box.setAttribute("data-st", st.no);
    box.innerHTML = stageCard(st, now, false);
    box.classList.remove("in-r", "in-l"); void box.offsetWidth; box.classList.add("in-" + dir);
  });
  function bpStrip() {   /* 바프 회원: 그래프 위 금색 띠 (촬영일 있으면 D-day) */
    var d = bpDday();
    return '<div class="bp-strip"><span class="bp-tag">BODY PROFILE</span>' +
      (d ? '<b>' + (d.n > 0 ? 'D-' + d.n : d.n === 0 ? 'D-DAY' : '촬영 완료') + '</b><small>촬영 ' + esc(d.label) + '</small>'
         : '<b>목표는 바프 촬영!</b><small>촬영 날짜는 선생님과 정해요</small>') + '</div>';
  }
  function journeyHome() {
    var now = journeyNow();
    if (!now) return "";
    if (BP) return '<section>' + head("", "나의 바프 여정", "촬영날까지 함께 가는 " + JTN + "개월", '<a class="more" href="#goal">목표 자세히 →</a>') +
      '<div class="panel jpanel bp">' + bpStrip() + journeyChart(now) + stageCard(now.stage, now, true) + '</div></section>';
    /* 2026-12-07 PT 여정 리메이크 2차 — "스테이지 지도 + 다음 목표 한 줄"(시안 C "처음의 나, 지금의 나"를 바꿈):
       12개월을 3줄 뱀길(1줄 = 1단계)로, 지난 달 ✓ · 이번 달 숨쉬는 점+"지금" · 아래 한 줄은 가장 가까운 배지. 12개월 그래프는 나 탭(#goal)에 그대로 */
    var G = grData(), s = now.stage, left = Math.max(0, Math.round((s.to - now.m) * 4.35)), per = left >= 8 ? Math.round(left / 4.35) + '개월' : left + '주';
    var fin = now.el >= JT, nx = fin ? '12개월 완주!' : s.no < 3 ? (s.no + 1) + '단계까지 약 ' + per : '완주까지 약 ' + per;
    var pos = function (k) {
      if (k <= 2) { var x1 = [140, 260][k - 1]; return { x: x1, y: 34, l: x1 - 36 }; }
      if (k <= 7) { var x2 = 284 - (k - 3) * 62; return { x: x2, y: 112, l: 372.5 + 286 - x2 }; }
      var x3 = 36 + (k - 8) * 62; return { x: x3, y: 190, l: 747 + x3 - 34 };
    };
    var cur = fin ? 13 : now.month, pl = fin ? 997 : cur ? pos(cur).l : 0, d = 'M36 34H286a39 39 0 0 1 0 78H34a39 39 0 0 0 0 78H284';
    var sv = '<svg class="jm-map" viewBox="-10 0 340 ' + (cur >= 8 && cur <= 12 ? 234 : 212) + '" role="img" aria-label="' + (fin ? '12개월 완주' : cur ? '12개월 가운데 ' + cur + '개월차' : '곧 시작') + '">' +
      '<path class="tr" d="' + d + '"/>' + (pl ? '<path class="pg" d="' + d + '" style="--jl:' + pl + 'px"/>' : '') + '<circle class="st" cx="36" cy="34" r="5"/>';
    JST.forEach(function (t, i) {
      sv += '<text class="sl' + (t.no <= s.no ? ' on' : '') + '" x="' + (i === 1 ? 294 : 26) + '" y="' + (12 + i * 78) + '"' + (i === 1 ? ' text-anchor="end"' : '') + '>' + t.no + '단계 · ' + esc(t.name) + '</text>';
    });
    for (var k = 1; k <= 12; k++) {
      var q = pos(k), stt = k < cur ? "done" : k === cur ? "cur" : "next";
      sv += '<g class="nd ' + stt + '" transform="translate(' + q.x + ' ' + q.y + ')">' + (stt === "cur" ? '<circle class="rg" r="15"/>' : '') + '<circle class="c" r="' + (stt === "cur" ? 15 : 12) + '"/>' +
        (stt === "done" ? '<path d="M-5 0l3.5 3.5L5-3.5"/>' : k === 12 ? '<path class="fl" d="M-4 7V-7M-4-7l9 3.5-9 3.5"/>' : '<text>' + k + '</text>') +
        (stt === "cur" ? '<path class="bt" d="M0 19l-4 5h8z"/><rect class="bb" x="-20" y="23" width="40" height="18" rx="9"/><text class="bx" y="32">지금</text>' : '') + '</g>';
    }
    sv += '</svg>';
    var nb = badgeList().filter(function (x) { return !x.on && x.goal > 1 && x.have < x.goal; }).sort(function (x, y) { return y.have / y.goal - x.have / x.goal || x.goal - y.goal; })[0];
    var goalLine = nb ? '<a class="jm-nx" href="#goal"><span class="jm-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6 .7-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.3l6-.7z"/></svg></span>' +
      '<span class="jm-tx"><small>다음 목표</small><b>' + esc(nb.label) + ' 배지</b><i class="jm-bar"><i style="width:' + Math.max(4, Math.round(nb.have / nb.goal * 100)) + '%"></i></i></span>' +
      '<em>' + nb.have + '<small> / ' + nb.goal + '</small></em></a>' : '';
    return '<section class="jc-sec">' + head("", "나의 PT 여정", "", '<a class="more" href="#goal">목표 자세히</a>') +
      '<div class="panel jm"><div class="jc-top"><b>' + (now.el < 0 ? 'PT 곧 시작해요' : 'PT ' + G.days + '일째') + '</b><span>' + s.no + '단계 ' + esc(s.short) + ' · ' + nx + '</span></div>' + sv + goalLine + '</div></section>';
  }
  function renderGoal() {
    var now = journeyNow();
    /* 2026-12-07 개편 시안 적용 4단계(시안 Record): 작은 설명 위 큰 제목 → 나의 목표 카드 → 출석 달력(숫자 3칸+달력) → 밤하늘 순위(시안 B) → 배지 → 여정 */
    var h = meSeg("goal") + '<div class="w2-top"><h1>목표 · 출석</h1><span>' + esc(M.name) + ' 회원님 · 담당 ' + esc(TRN) + ' 트레이너</span></div>' +
      '<div class="g4-goal"><div><small>나의 목표</small><b>' + esc(M.goal || "나의 목표") + '</b></div>' +
      (now ? '<div class="g4-st"><small>' + (now.month ? now.month + '개월차' : '곧 시작해요') + '</small><b>' + now.stage.no + '단계 ' + esc(now.stage.short) + '</b></div>' : '') + '</div>';
    var n4 = "04";   /* 몸 변화 기록은 2026-11-06 '몸변화' 탭(#body)으로, 근육 지도는 2026-11-08 루틴 탭으로 이동 */
    var attSec = '<section id="att" class="g4">' + head("", "출석 달력", "도장을 찍은 날이 채워져요") + '<div class="panel attcard">' + attGauge() + attCalendar() + '</div></section>';
    if (V3) h = meSeg("goal") + v3Me(now);
    if (!now) {
      LATER = function () { return rankSection("02") + badgeSection("03") + '<div class="panel empty"><h3>PT 여정 준비 중이에요</h3><p>선생님이 시작일을 넣으면 12개월 여정이 나와요</p></div>' + remember(); };
      return h + attSec;
    }
    LATER = function () { return renderGoal2(now); };   /* 2027-01-02 최적화: 배지·순위·여정은 첫 화면 아래라 route()가 한 박자 뒤에 이어 붙임(등장 효과로 안 보이는 동안) */
    return h + attSec;
  }
  function renderGoal2(now) {
    var h = V3 ? badgeSection("03") + rankSection("02") : rankSection("02") + badgeSection("03");
    /* 2026-11-13 "한눈에 보는 12개월 그래프 + 단계별 목표 합치기" — 그래프 아래 1·2·3단계 줄(눌러서 바꾸기) + 고른 단계 목표 카드 */
    h += '<section id="goal-journey" class="g4">' + head("", BP ? "바프까지 " + JTN + "개월 여정" : "나의 12개월 여정", "지금 어디쯤, 무엇을 할지 한눈에") + '<div class="panel jpanel jmerge' + (BP ? ' bp">' + bpStrip() : '">') + journeyChart(now) +
      '<div class="jsel">' + stageStepper(now) + '<div class="jdet" id="jdet">' + stageCard(now.stage, now, false) + '</div></div></div></section>';
    return h + remember();
  }


  /* ---------------- 출석 (오늘 출석 체크 · 출석 달력 · 출석률) */
  var SLUG = window.ATT_SLUG || (location.pathname.match(/\/m\/([^\/]+)\//) || [, M.name])[1];
  /* 출석 창고(구글 Apps Script 웹 앱) 주소 — 비어 있으면 휴대폰에만 저장 */
  var ATT_API = window.ATT_API || SITE.att_api || "https://script.google.com/macros/s/AKfycbwtjTpk88xTWQcKXoaFX2qCYtKSzKoCOs-Us26k6QUbtKvewTaqJutJuA4RJjAmV-6bvA/exec";
  var attTimes = {};
  try { attTimes = JSON.parse(localStorage.getItem(ATT_KEY_T()) || "{}") || {}; } catch (e) {}
  function ATT_KEY_T() { return "ptnote:" + SLUG + ":attT"; }
  var ATT_KEY = "ptnote:" + SLUG + ":att";
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  var attMem = null;
  function attLoad() {
    var a = null;
    try { var raw = localStorage.getItem(ATT_KEY); if (raw) a = JSON.parse(raw); } catch (e) {}
    if (!Array.isArray(a)) a = attMem || (window.ATT_DEMO ? window.ATT_DEMO.slice() : []);
    attMem = a;
    return a;
  }
  function attSave(a) { attMem = a; try { localStorage.setItem(ATT_KEY, JSON.stringify(a)); } catch (e) {} }
  function attHas(a, key) { return a.indexOf(key) >= 0; }
  function isWorkoutDay(d) {   /* 루틴에서 운동하는 요일인지 (순환 루틴은 어느 날이든 운동할 수 있음) */
    if (ROT) return true;
    var wk = wkMon(d), nw = wkMon(), sn = BGS && BGS.wk && wk < nw ? BGS.wk[wk] : null;   /* 2026-12-26 지난 주는 그 주에 쓰던 요일(옮긴 요일 포함)로 — 나중에 루틴을 고쳐도 연속·개근이 안 바뀜 */
    if (typeof sn === "number") return !!(sn >> ((d.getDay() + 6) % 7) & 1);
    var dk = DAY_KEYS[d.getDay()], day = wk === nw ? dayByKey(dk) : dayByKeyRaw(dk);   /* = dayAt(d) */
    return !!(day && !day.rest);
  }
  var ATT_SINCE = new Date(2026, 10, 4);   /* 출석 체크를 시작한 날 (이 전 날짜는 결석으로 세지 않음) */
  function startDate() {
    var st = null;
    if (M.journey && M.journey.start) { var p = M.journey.start.split("-"); st = new Date(+p[0], +p[1] - 1, +p[2]); }
    if (M.att_since) { var q = M.att_since.split("-"); var s2 = new Date(+q[0], +q[1] - 1, +q[2]); if (!st || s2 > st) st = s2; }
    if (!st || ATT_SINCE > st) st = ATT_SINCE;
    return st;
  }
  function attStats(a, from, to) {   /* from~to(오늘까지) 운동하는 날 중 출석한 날 */
    var st = startDate(), plan = 0, done = 0;
    var d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    if (st && d < st) d = new Date(st.getFullYear(), st.getMonth(), st.getDate());
    for (; d <= to; d.setDate(d.getDate() + 1)) {
      var k = ymd(d), w = isWorkoutDay(d), on = attHas(a, k);
      if (w) plan++;
      if (on) done++;
    }
    if (ROT) plan = Math.max(done ? 1 : 0, Math.round(plan * rotDays().length / 7));   /* 순환: 주 N회 기준으로 운동할 날 수 */
    return { plan: plan, done: done, rate: plan ? Math.min(100, Math.round(done / plan * 100)) : 0 };
  }
  function attStreak(a) {   /* 오늘(또는 어제)부터 거꾸로, 운동하는 날을 빠짐없이 나온 횟수 */
    var d = new Date(), n = 0, today = ymd(d), gap = 0;
    if (!attHas(a, today)) d.setDate(d.getDate() - 1);
    for (var i = 0; i < 400; i++) {
      var k = ymd(d);
      if (attHas(a, k)) { n++; gap = 0; }
      else if (ROT) { if (++gap > 2) break; }   /* 순환: 쉬는 날이 들쭉날쭉해서 3일 넘게 비면 끊김 */
      else if (isWorkoutDay(d)) break;
      d.setDate(d.getDate() - 1);
      var st = startDate(); if (st && d < st) break;
    }
    return n;
  }
  function rateWord(r) { return r >= 80 ? ["good", "아주 좋아요!"] : r >= 50 ? ["mid", "조금만 더!"] : ["low", "다시 시작해봐요"]; }

  /* 출석 도장 (2026-11-11 "A버전에 감성적으로 출석버튼"): 홈 맨 위 카드. 누르면 도장이 쾅 찍히고 점이 톡톡 튐 + 날마다 다른 한마디 */
  var ST_ON = ["오늘의 땀이 내일의 자신감이 돼요", "나와준 것만으로 이미 절반은 해냈어요", "어제의 나보다 한 걸음 더 왔어요",
    "꾸준함이 쌓이는 소리, 들리시죠?", "오늘도 나와의 약속을 지켰어요", "몸은 거짓말을 안 해요. 오늘도 잘 왔어요", "이 한 번이 모여서 달라진 몸이 돼요"];
  var ST_OFF = ["문을 열고 들어온 순간부터 운동이에요", "오늘의 나에게 도장 하나 꾹 찍어줘요", "가장 어려운 건 오는 것, 이미 반은 왔어요", "오늘 찍은 도장이 다음 달 몸이 돼요"];
  function attSeal(on, now, tm) {
    var md = pad2(now.getMonth() + 1) + "." + pad2(now.getDate());
    if (on) return '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="var(--seal)"/>' +
      '<circle cx="36" cy="36" r="28.5" fill="none" stroke="#fff" stroke-width="1.4" opacity=".75"/>' +
      '<text x="36" y="23.5" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff" letter-spacing="1.5" opacity=".85">JK</text>' +
      '<text x="36" y="41" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">출석</text>' +
      '<text x="36" y="53" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" opacity=".9">' + md + '</text></svg>';
    return '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="#fff" stroke="var(--seal)" stroke-width="2.4" stroke-dasharray="4.6 4.2"/>' +
      '<circle cx="36" cy="36" r="27" fill="var(--seal)" opacity=".09"/>' +
      '<text x="36" y="40.5" text-anchor="middle" font-size="15" font-weight="900" fill="var(--seal)">출석</text>' +
      '<text x="36" y="53" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--seal)" opacity=".75">' + md + '</text></svg>';
  }
  function attCheckStrip() { if (V3) return v3Att();   /* 홈 맨 위 출석 도장 카드 (id attBtn — 출석이 바뀌면 attRefresh가 통째로 다시 그림) */
    var a = attLoad(), now = new Date(), key = ymd(now), on = attHas(a, key);
    var doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var msg = on ? ST_ON[doy % ST_ON.length] : ST_OFF[doy % ST_OFF.length];
    var burst = ""; for (var i = 0; i < 10; i++) burst += '<i style="--a:' + (i * 36) + 'deg"></i>';
    return '<button type="button" class="stamp' + (on ? ' on' : '') + '" id="attBtn" aria-pressed="' + on + '" aria-label="' +
      (now.getMonth() + 1) + '월 ' + now.getDate() + '일 출석 ' + (on ? '완료, 다시 누르면 취소' : '도장 찍기') + '">' +
      '<span class="st-c"><b><i class="st-led" aria-hidden="true"></i>' + (on ? '출석 완료' : '출석 체크') + '</b><small>' + (on ? a.length + '번째 · 오늘도 왔어요' : '눌러서 도장 꾹') + '</small></span>' +
      '<span class="st-seal">' + attSeal(on, now) + '<span class="st-burst" aria-hidden="true">' + burst + '</span></span>' +
      '<span class="st-txt"><small>' + (on ? a.length + '번째 출석' + (attTimes[key] ? ' · ' + attTimes[key] : '') : '오늘 출석 도장') + '</small>' +
      '<b>' + (on ? '오늘도 와줘서 고마워요' : '눌러서 출석 도장 꾹') + '</b><em>' + esc(msg) + '</em></span>' +
      (on ? '<span class="st-undo" aria-hidden="true">다시 누르면 취소</span>' : '<span class="st-go" aria-hidden="true">›</span>') + '</button>';
  }
  function homeWidgets() { if (V3) return v3Week();   /* 2026-12-07 개편 시안(홈): 출석 3칸의 숫자 두 칸(이번 달 출석 · 연속 출석) — 출석률 링·주간 7칸·홈 순위 칸은 나 탭(#goal)에서 봄 */
    var a = attLoad(), now = new Date();
    var m = attStats(a, new Date(now.getFullYear(), now.getMonth(), 1), now), s = attStreak(a);
    return '<a class="a3n hatt" id="hwid" href="#goal" aria-label="이번 달 출석 ' + m.done + '회, 연속 출석 ' + s + '회, 출석 달력 보기">' +
      '<span><b>' + m.done + '<i>회</i></b><small>이번 달 출석</small></span><span><b>' + s + '<i>회</i></b><small>연속 출석</small></span></a>';
  }
  function homeInfo() {   /* 2026-12-07 개편 시안(홈) "새 소식": 선생님 공지 + 최근 자세 복습지를 한 카드 안 두 줄로 (예전 정사각 2칸) */
    var n = (M.notices || [])[0], f = M.forms[0], nNew = n && nUnseen().length > 0;
    var tag = function (on) { return on ? '<i class="ns-new">NEW</i>' : '<i class="ns-go" aria-hidden="true">›</i>'; };
    var row = function (href, attr, ic, t, sub, on) { return '<a class="ns-row" href="' + href + '"' + attr + '><span class="ns-ic' + ic[0] + '" aria-hidden="true">' + ic[1] + '</span><span class="ns-t"><b>' + t + '</b><small>' + sub + '</small></span>' + tag(on) + '</a>'; };
    var horn = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/></svg>';
    var nd = n && /(\d{1,2})\D+(\d{1,2})\D*$/.test(n.date || "") ? ' · ' + String(n.date).replace(/^.*?(\d{1,2})\D+(\d{1,2})\D*$/, function (x, a, b) { return +a + "월 " + +b + "일"; }) : '';
    var h = '<section class="news">' + head("", "새 소식", "", '<a class="more" href="#notice">전체 보기</a>') + '<div class="panel ns">';
    h += row("#notice", n ? ' data-nk="' + esc(nKey(n)) + '"' : '', ["", horn], n ? esc(n.title) : '아직 공지가 없어요', '선생님 공지' + nd, nNew);
    if (f) {
      h += row("#form-" + esc(f.id), "", [" hi-vid", '<img src="' + esc(f.dir) + 'poster.jpg" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'' + esc(f.dir) + 'form.avif\'">'],
        esc(f.exercise), '자세 복습지 · ' + M.forms.length + '개째', formNew(f));
    } else {
      h += row("#forms", "", [" dk", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>'], '수업에서 배운 자세가 여기에 쌓여요', '자세 복습지', false);
    }
    return h + '</div></section>';
  }
  document.addEventListener("click", function (e) {   /* 홈 공지 칸 → 그 공지로 바로 (반짝 표시) */
    var a = e.target.closest && e.target.closest("a[data-nk]");
    if (a) pendingNotice = a.getAttribute("data-nk");
  }, true);
  function attRefresh() {   /* 출석이 바뀌면 화면의 출석 부분만 다시 그림 */
    if (V3 && PUMP && PUMP.sync) PUMP.sync();
    laterRun(); rMemoOn();
    var b = document.getElementById("attBtn");
    if (b) { b.outerHTML = attCheckStrip(); setupAttCheck(); }
    var hw = document.getElementById("hwid"); if (hw) hw.outerHTML = homeWidgets();
    var yh = document.querySelector(".yr-home em"); if (yh) yh.textContent = yrSum();   /* 연말결산 카드 숫자 */
    else if (view.getAttribute("data-tab") === "home") { var a3 = view.querySelector(".att3"), yc = a3 && yearHomeCard(); if (yc) a3.insertAdjacentHTML("afterend", yc); }   /* 출석을 늦게 받아 이제 카드가 생기는 회원 */
    var g = document.querySelector(".attgauge"); if (g) g.outerHTML = attGauge();
    var c = document.querySelector(".cal"); if (c) { c.outerHTML = attCalendar(); setupCal(); }
    var bs = document.getElementById("badges"); if (bs) { bs.outerHTML = badgeSection(bs.getAttribute("data-num")); setupBadges(); setupFold(view.getAttribute("data-tab") || "goal"); }
    var mb = document.querySelector(".mm-body"); if (mb) mb.innerHTML = muscleBody();
    rMemoOff(); rkRefresh();
    alignText(document);
  }
  /* 2026-12-19 빠른 저장: 못 올라간 출석 도장 {날짜: {a: check|uncheck, t}} — 창고에서 받을 때 위에 다시 얹고, 연결되면 하나씩 올림 */
  var ATT_QK = "ptnote:" + SLUG + ":attq", ATT_Q = {}, ATT_QT = 0, ATT_QB = false;
  try { ATT_Q = JSON.parse(localStorage.getItem(ATT_QK) || "null") || {}; } catch (e) { ATT_Q = {}; }
  function attQKeep() { try { if (Object.keys(ATT_Q).length) localStorage.setItem(ATT_QK, JSON.stringify(ATT_Q)); else localStorage.removeItem(ATT_QK); } catch (e) {} }
  function attQLater() { clearTimeout(ATT_QT); ATT_QT = setTimeout(attQFlush, 20000); }
  function attQFlush() {
    var ds = Object.keys(ATT_Q); if (!ATT_API || TRY || ATT_QB || !ds.length) return;
    var d = ds[0], o = ATT_Q[d]; ATT_QB = true;
    attCall("&a=" + o.a + "&d=" + d + "&t=" + encodeURIComponent(o.t || "") + "&n=" + encodeURIComponent(M._real || M.name))
      .then(function () { ATT_QB = false; if (ATT_Q[d] === o) delete ATT_Q[d]; attQKeep(); attRefresh(); if (Object.keys(ATT_Q).length) attQFlush(); else { attToast("보관해 둔 출석 도장을 올렸어요"); badgeCheck(); } })
      .catch(function () { ATT_QB = false; attQLater(); });
  }
  function attApply(days) {   /* 창고에서 받은 기록으로 바꿔 끼움 */
    attTimes = days || {};
    for (var qd in ATT_Q) { if (ATT_Q[qd].a === "check") attTimes[qd] = attTimes[qd] || ATT_Q[qd].t || ""; else delete attTimes[qd]; }
    attSave(Object.keys(attTimes));
    try { localStorage.setItem(ATT_KEY_T(), JSON.stringify(attTimes)); } catch (e) {}
  }
  function attCall(q) {
    return fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + (q || ""), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error("save"); mlFlag(j); ebFlag(j); attApply(j.days);
        /* 2026-12-15 창고가 잠깐 바빠 kv를 빈 채로(읽기 실패) 주면 루틴·권한·기록을 "없음"으로 읽어 회원님이 고친 루틴이 예전 걸로 되돌아갔음 → 빈 kv면 루틴 null·kv는 무시 */
        var kvOk = !!(j.kv && typeof j.kv === "object" && Object.keys(j.kv).length) && !j.kvErr;
        if (kvOk) kvqOverlay(j.kv);   /* 2026-12-19 빠른 저장: 아직 안 올라간 칸은 폰 것이 이김 */
        if ("routine" in j && !j.rtErr && (j.routine || kvOk)) rtServer(j.routine); if ("bnotices" in j) bnServer(j.bnotices); if ("kv" in j && kvOk) { grServer(j.kv); dbServer(j.kv); lgServer(j.kv); rxServer(j.kv); rtpServer(j.kv); flServer(j.kv); bgServer(j.kv); pfServer(j.kv); mvServer(j.kv); tswServer(j.kv); clsServer(j.kv); fvServer(j.kv); stkServer(j.kv); rkServer(j.kv); pumpServer(j.kv); useServer(j.kv); } return j; });
  }
  function attSync() {
    if (!ATT_API) return;
    attCall("").then(function () { attRefresh(); badgeCheck(); attQFlush(); kvFlush(); }).catch(function () {});
  }
  function attToast(msg, act, fn) {   /* act·fn: 2026-12-15 회원님 루틴 고치기 '되돌리기' 버튼 달린 알림 */
    var t = document.createElement("div"); t.className = "atttoast" + (act ? " act" : ""); t.textContent = msg;
    /* 2026-12-19 저장 알림: 잘 된 알림엔 체크가 그려짐(아래서 통 튀어오름은 CSS) */
    var okm = /^✓/.test(msg) || (/했어요|됐어요|저장|전달|추가|바꿨|넣었|찍었|보냈|올렸|지웠/.test(msg) && !/못|실패|확인하고|안 돼|없어요|수 없|다시 눌러|오류|연결/.test(msg));
    if (okm && !act) { t.textContent = String(msg).replace(/^✓\s*/, ""); t.classList.add("mx-ok"); t.insertAdjacentHTML("afterbegin", '<span class="mx-tck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17l9-10"/></svg></span>'); }
    if (act) {
      Array.prototype.forEach.call(document.querySelectorAll(".atttoast.act"), function (x) { x.remove(); });
      var b = document.createElement("button"); b.type = "button"; b.textContent = act;
      b.addEventListener("click", function () { t.remove(); if (fn) fn(); }); t.appendChild(b);
    }
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, act ? 4500 : 2600);
  }
  function setupAttCheck() {
    var b = document.getElementById("attBtn");
    if (!b) return;
    if (COACH_MODE) {   /* 선생님 휴대폰에서는 보기만 (실수로 눌러 회원 출석이 바뀌지 않게) */
      b.classList.add("ro");
      b.addEventListener("click", function () { attToast("선생님 보기에서는 출석을 바꿀 수 없어요"); });
      return;
    }
    b.addEventListener("click", function () {
      var a = attLoad().slice(), now = new Date(), key = ymd(now), i = a.indexOf(key), turnOn = i < 0;
      var tm = pad2(now.getHours()) + ":" + pad2(now.getMinutes()), prevTm = attTimes[key];
      if (turnOn) { a.push(key); attTimes[key] = tm; } else { a.splice(i, 1); delete attTimes[key]; }
      attSave(a);
      attRefresh();
      var nb = document.getElementById("attBtn");
      if (turnOn) pumpCheer("att");
      else attToast("오늘 출석 도장을 뺐어요", "되돌리기", function () { var ab = document.getElementById("attBtn"); if (ab && !attHas(attLoad(), key)) ab.click(); });   /* 2026-12-19 되돌리기 */
      if (nb && turnOn) { nb.classList.add("pop"); try { navigator.vibrate && navigator.vibrate([18, 40, 26]); } catch (e) {} }
      if (!ATT_API || TRY) return;
      if (nb) nb.classList.add("saving");
      attCall("&a=" + (turnOn ? "check" : "uncheck") + "&d=" + key + "&t=" + encodeURIComponent(tm) + "&n=" + encodeURIComponent(M._real || M.name))
        .then(function () { if (ATT_Q[key]) { delete ATT_Q[key]; attQKeep(); } attRefresh(); badgeCheck(); attQFlush(); })
        .catch(function () {   /* 2026-12-19 빠른 저장: 예전엔 도장을 다시 빼고 "다시 눌러주세요" → 이제 폰에 보관했다가 연결되면 올림(ATT_Q) */
          ATT_Q[key] = { a: turnOn ? "check" : "uncheck", t: tm }; attQKeep(); attQLater();
          if (nb) nb.classList.remove("saving");
          if (turnOn) attToast("인터넷이 끊겨서 폰에 보관했어요 · 연결되면 올라가요");   /* 뺄 때는 되돌리기 알림이 이미 떠 있음 */
        });
    });
  }

  var calMonth = null;   /* 달력에 보이는 달 (1일) */
  function attCalendar() {
    var a = attLoad(), now = new Date(), today = ymd(now), st = startDate();
    if (!calMonth) calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    var y = calMonth.getFullYear(), mo = calMonth.getMonth();
    var first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0);
    var to = last < now ? last : now;
    var ms = attStats(a, first, to);
    var cells = "", lead = first.getDay();
    for (var i = 0; i < lead; i++) cells += '<span class="cd blank" aria-hidden="true"></span>';
    for (var dd = 1; dd <= last.getDate(); dd++) {
      var d = new Date(y, mo, dd), k = ymd(d), on = attHas(a, k), w = isWorkoutDay(d);
      var past = k < today, before = st && d < st, cls = "cd";
      if (k === today) cls += " today";
      if (on) cls += " on";
      else if (before) cls += " pre";
      else if (ROT) cls += past ? " rest" : "";
      else if (past && w) cls += " miss";
      else if (!w) cls += " rest";
      else cls += " plan";
      cells += '<span class="' + cls + '"><b>' + dd + '</b></span>';
    }
    var canPrev = !st || new Date(y, mo, 0) >= new Date(st.getFullYear(), st.getMonth(), 1);
    var canNext = new Date(y, mo + 1, 1) <= now;
    return '<div class="panel cal"><div class="cal-head">' +
      '<button type="button" class="calnav" id="calPrev"' + (canPrev ? '' : ' disabled') + ' aria-label="이전 달">‹</button>' +
      '<div><b>' + y + '년 ' + (mo + 1) + '월</b><small>' + ms.done + '번 출석 · 출석률 ' + ms.rate + '%</small></div>' +
      '<button type="button" class="calnav" id="calNext"' + (canNext ? '' : ' disabled') + ' aria-label="다음 달">›</button></div>' +
      '<div class="cal-grid"><span class="dw sun">일</span><span class="dw">월</span><span class="dw">화</span><span class="dw">수</span><span class="dw">목</span><span class="dw">금</span><span class="dw sat">토</span>' + cells + '</div>' +
      (ROT ? '<div class="cal-legend"><span><i class="lg on"></i>출석</span><span><i class="lg rest"></i>쉰 날</span></div></div>'
        : '<div class="cal-legend"><span><i class="lg on"></i>출석</span><span><i class="lg miss"></i>운동날 결석</span><span><i class="lg plan"></i>운동하는 날</span><span><i class="lg rest"></i>쉬는 날</span></div></div>');
  }
  function attGauge() {   /* 2026-12-07 개편 4단계: 링 게이지 → 숫자 3칸(이번 달 출석률 · 이번 주 · 연속 출석) + 아래 한 줄(이번 달·누적). class attgauge는 attRefresh가 찾으니 그대로 */
    var a = attLoad(), now = new Date();
    var m = attStats(a, new Date(now.getFullYear(), now.getMonth(), 1), now);
    var st = startDate(), all = attStats(a, st || new Date(now.getFullYear(), now.getMonth(), 1), now);
    var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7), wd = 0, wp = 0;
    for (var i = 0; i < 7; i++) { var d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i); if (attHas(a, ymd(d))) wd++; if (isWorkoutDay(d)) wp++; }
    if (ROT) wp = rotDays().length;
    return '<div class="panel attgauge a3"><div class="a3-row"><div><b>' + m.rate + '<i>%</i></b><small>이번 달 출석률</small></div>' +
      '<div><b>' + wd + (wp ? ' <em>/ ' + wp + '회</em>' : '<i>회</i>') + '</b><small>이번 주</small></div>' +
      '<div><b>' + attStreak(a) + '<i>회</i></b><small>연속 출석</small></div></div>' +
      '<p class="a3-sub">이번 달 ' + m.done + ' / ' + m.plan + '회 · 누적 ' + all.done + '회</p></div>';
  }
  function setupCal() {
    var p = document.getElementById("calPrev"), n = document.getElementById("calNext");
    function go(dm) {
      calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + dm, 1);
      var box = document.querySelector(".cal"); if (box) { box.outerHTML = attCalendar(); setupCal(); }
    }
    if (p) p.addEventListener("click", function () { go(-1); });
    if (n) n.addEventListener("click", function () { go(1); });
  }

