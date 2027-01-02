  /* ---------------- 출석 배지 · 이번 달 근육 지도 · 월간 리포트 (2026-11-08 장동욱 "이렇게 ㄱㄱ")
     - (2026-11-17 리메이크 → 아래 '배지 리메이크' 주석 참고) 옛 배지 12개(목표 탭 03): 출석 횟수 1·10·30·50·100 / 연속 출석 3·7·14 / 새벽 운동(7시 전) / 주말 전사(토·일 둘 다) /
       첫 인바디(인바디 없는 회원은 연속 30) / 루틴 레벨업(루틴 v2 이상). 등급 Lv.1 한 줄 → Lv.2 두 겹 → Lv.3 금빛 월계수 → Lv.4 금빛+리본.
       새로 받으면 팝업 한 번(휴대폰 localStorage ptnote:<주소>:badges). 선생님 보기·안내서 보기에서는 팝업 안 띄움.
     - 근육 지도(목표 탭 04): 출석한 날의 루틴(요일 / 순환은 DAY 순서) 종목 이름 → 부위 8개. 1~2회 · 3~4회 · 5회 이상 진하게.
       그림은 assets/muscle/M|F/base.png + 부위별 투명 그림(_tools/make_musclemap.py).
     - 월간 리포트(#report, #report-YYYY-MM): 1080×1350 카드, 이미지로 저장(html2canvas). 매달 1~7일 홈에 '지난달 리포트 도착'.
       선생님 한마디는 data.js reports: { "2026-11": "문구" } (없으면 자동 한 줄 요약) */
  (function () {   /* 숫자용 글꼴 */
    if (document.getElementById("oswald")) return;
    var l = document.createElement("link"); l.id = "oswald"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&display=swap";
    document.head.appendChild(l);
  })();
  /* ---------------- 배지 (2026-11-17 2차 장동욱 "바프 배지 없애고, 브론즈~레전드 없애고, 배지는 늘리되 퀄리티 있게, 한 페이지로")
     - 배지 45개 = 출석·기록·성장 15개씩(5칸×3줄) (badgeList). 등급 없음 — 전부 같은 디자인(금테 + 검정 에나멜 + 금색 그림, bgIcon 84×72 SVG). 못 받은 건 연회색.
     - 나 탭 배지 칸은 한 칸(.bgx): 전체 막대 + 다음 배지 한 줄 + 탭(출석·기록·성장, bgTab) + 그 탭 배지만. 바프 완료 특별 배지는 없앰(journey.bpDone 안 씀).
     - 받은 날·누적 기록은 창고 mw:<주소>:bg = { on:{배지id:날짜}, m:{"YYYY-MM":[기록한 날, ✓ 수]}, n:[✓한 종목 이름], at } (bgSync·bgServer, 재배포 X)
     - 팝업(showBadgePop): 금빛 빛줄기 + 메달이 돌며 떨어짐 + 모은 배지 막대가 차오름. 이미 본 배지 id는 폰 ptnote:<주소>:badges. */
  var BG_CAT = [["att", "출석"], ["log", "기록"], ["grow", "성장"], ["body", "몸 변화"]];   /* 몸 변화 = 인바디 배지 (2026-11-19, 인바디 쓰는 회원만 탭이 보임) */
  var BG_SEEN = "ptnote:" + SLUG + ":badges", bgTab = "att";
  var BG_IC = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.8"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.3-4 2.6-5.2.3 1.6 1 2.6 2.1 3.2C11.3 8.6 11.2 5.6 12 3z"/>',
    sun: '<path d="M4 18h16"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 6v3"/><path d="M5.6 10.6l1.8 1.4"/><path d="M18.4 10.6l-1.8 1.4"/>',
    moon: '<path d="M19.5 14.2A7.8 7.8 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16"/><path d="M8 3v4"/><path d="M16 3v4"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.8z"/>',
    pen: '<path d="M4.5 19.5l1-4.5L15.8 4.7a2.1 2.1 0 0 1 3 3L8.5 18z"/><path d="M13.8 6.7l3 3"/>',
    list: '<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="M3.8 6.5l1.4 1.4 2.4-2.6M3.8 12l1.4 1.4 2.4-2.6M3.8 17.5l1.4 1.4 2.4-2.6"/>',
    layers: '<path d="M12 4l9 5-9 5-9-5z"/><path d="M3 13.5l9 5 9-5"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    body: '<circle cx="12" cy="4.8" r="2.2"/><path d="M5 9.2h14"/><path d="M12 9.2v6"/><path d="M12 15.2l-3.6 5.3M12 15.2l3.6 5.3"/>',
    bell: '<path d="M2.5 9.5v5M5.5 7v10M18.5 7v10M21.5 9.5v5M5.5 12h13"/>',
    trend: '<path d="M4 17l5-5 4 3.2L20 7.5"/><path d="M15 7.5h5v5"/>',
    scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0"/><path d="M12 10l1.6-1.6"/>',
    up: '<path d="M12 19V6"/><path d="M6.5 11.5L12 6l5.5 5.5"/><path d="M5 20h14"/>',
    down: '<path d="M12 4v13"/><path d="M6.5 11.5L12 17l5.5-5.5"/><path d="M5 20.5h14"/>',
    trendd: '<path d="M4 7l5 5 4-3.2L20 16.5"/><path d="M15 16.5h5v-5"/>',
    scaled: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0"/><path d="M12 10l-1.6-1.6"/><path d="M9 15.5h6"/>',
    book: '<path d="M4 5.5C6.5 4.3 9.5 4.3 12 6c2.5-1.7 5.5-1.7 8-.5V19c-2.5-1.2-5.5-1.2-8 .5-2.5-1.7-5.5-1.7-8-.5z"/><path d="M12 6v13.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>'
  };
  (function (I) {   /* 2026-11-17 3차 "각자 다른 아이콘": 배지마다 그림이 다름 */
    I.flag = '<path d="M6 21V4"/><path d="M6 4.5h11l-2.5 4 2.5 4H6z"/>';
    I.stamp = '<circle cx="12" cy="12" r="8.8"/><path d="M12 7.6l1.4 2.9 3.2.4-2.3 2.2.6 3.1L12 14.7l-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z"/>';
    I.medal = '<path d="M8.5 10.5L6 3h4l2 5"/><path d="M15.5 10.5L18 3h-4l-2 5"/><circle cx="12" cy="15" r="5.5"/>';
    I.trophy = '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4a3 3 0 0 0 3 4"/><path d="M17 5.5h3a3 3 0 0 1-3 4"/><path d="M12 14v3.5M9.5 17.5h5M8 20.5h8"/>';
    I.crown = '<path d="M4 17.5L2.5 8l5 4L12 5l4.5 7 5-4L20 17.5z"/><path d="M4.5 21h15"/>';
    I.flame = '<path d="M12 2.5c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.8-5.6.3 1.7 1 2.8 2.2 3.4C11.2 8.6 11.2 5.4 12 2.5z"/>';
    I.flame2 = I.flame + '<path d="M12 19.5a2.4 2.4 0 0 0 2.4-2.4c0-1.5-1.3-2.2-2.4-3.8-1.1 1.6-2.4 2.3-2.4 3.8a2.4 2.4 0 0 0 2.4 2.4z"/>';
    I.bolt = '<path d="M13.5 2.5L5 13.5h6l-1 8 8.5-11h-6z"/>';
    I.rocket = '<path d="M12 2.5c3.2 2.4 4.5 6 4.5 9.5l-1.5 4H9l-1.5-4c0-3.5 1.3-7.1 4.5-9.5z"/><circle cx="12" cy="9.5" r="1.7"/><path d="M7.5 13l-3 3.5 3.5-.5M16.5 13l3 3.5-3.5-.5M10.5 18.5l1.5 3 1.5-3"/>';
    I.moon = '<path d="M18.5 14.7A7.6 7.6 0 0 1 9.3 5.5a7.6 7.6 0 1 0 9.2 9.2z"/><path d="M17 3.5v3.4M15.3 5.2h3.4"/>';
    I.calw = I.cal + '<circle cx="9" cy="15" r="1.3"/><circle cx="15" cy="15" r="1.3"/>';
    I.calc = I.cal + '<path d="M8.5 14.6l2.5 2.5 4.5-4.6"/>';
    I.clip = '<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 3h6v3.5H9z"/><path d="M8.5 11.5h7M8.5 15.5h5"/>';
    I.bookmark = '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>';
    I.shield = '<path d="M12 2.8l7.5 2.7v6c0 4.6-3 8-7.5 9.7-4.5-1.7-7.5-5.1-7.5-9.700v-6z"/><path d="M8.5 11.8l2.5 2.5 4.5-4.6"/>';
    I.ccheck = '<circle cx="12" cy="12" r="8.8"/><path d="M8 12.3l2.8 2.8L16 9.7"/>';
    I.dcheck = '<path d="M2.5 12.5l4 4 8-8.5"/><path d="M10.5 15.5l1.5 1.5 9.5-10"/>';
    I.target = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.5"/>';
    I.mount = '<path d="M2.5 19.5L9 7l4 7 2.5-3.5 6 9z"/><path d="M7.3 10.300l1.7 1.5 1.7-1.3"/>';
    I.compass = '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>';
    var r8 = '<circle cx="12" cy="12" r="2.2"/>'; for (var i = 0; i < 8; i++) r8 += '<circle cx="' + (12 + 8 * Math.cos(i * Math.PI / 4)).toFixed(1) + '" cy="' + (12 + 8 * Math.sin(i * Math.PI / 4)).toFixed(1) + '" r="1.7"/>';
    I.ring8 = r8;
    I.kettle = '<path d="M8.8 9.5V7a3.2 3.2 0 0 1 6.4 0v2.5"/><circle cx="12" cy="14.7" r="6.3"/>';
    I.barbell = '<path d="M2 12h20M5.5 6.5v11M8.5 8.5v7M18.5 6.5v11M15.5 8.5v7"/>';
    I.plate = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.6"/>';
    I.chev2 = '<path d="M5 12.5l7-7 7 7"/><path d="M5 19.5l7-7 7 7"/>';
    I.stairs = '<path d="M3 20.5h4.5V16H12v-4.5h4.5V7H21"/>';
    I.cap = '<path d="M2 9.5L12 5l10 4.5-10 4.5z"/><path d="M6.5 12v4.5c1.5 1.6 3.4 2.3 5.5 2.300s4-.7 5.5-2.300V12M21.5 10v5"/>';
    I.award = '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/>';
    I.sprout = '<path d="M12 21v-9"/><path d="M12 13c0-4-2.5-6.5-7-6.5 0 4 2.5 6.5 7 6.5z"/><path d="M12 11c0-3.5 2-6 6.5-6 0 3.8-2 6-6.5 6z"/>';
    I.tree = '<path d="M12 21.5v-6"/><path d="M12 3l-5.5 7h3L5 15.5h14L14.5 10h3z"/>';
    I.gem = '<path d="M6.5 4h11l4 5.5L12 21 2.5 9.5z"/><path d="M2.5 9.5h19M9 4L7.5 9.5 12 21l4.5-11.5L15 4"/>';
  })(BG_IC);
  var BG_PAL = { R: ["#FF7A80", "#B00E17"], O: ["#FFB259", "#DD4A12"], Y: ["#FFD96E", "#D07F00"], G: ["#73E6A5", "#0C8A54"], T: ["#66E2D8", "#0A7785"], B: ["#74BCFF", "#1B48CC"],
    I: ["#9AA1FF", "#3729B4"], P: ["#C894FF", "#6520BF"], K: ["#FF97C7", "#C91867"], N: ["#5567D8", "#11164A"], S: ["#FFCB6E", "#EC4777"], D: ["#5C5C68", "#0C0C0F"] };
  var BG_ST = {   /* 배지 id: [색, 그림, 효과, 모양, 높은 단계(1~4 — 높을수록 그라데이션이 깊고 은은한 빛이 돎)] · 효과(shine 빛 지나감·pulse 빛 숨쉬기·spin 빛 링·rays 햇살·twinkle 별·flame 일렁·float 둥실·beat 두근)] */
    att1: ["R", "check", "shine", "circle", 1], att10: ["O", "flag", "pulse", "hex", 1], att30: ["K", "stamp", "shine", "scallop", 2], att50: ["P", "medal", "pulse shine", "oct", 2], att100: ["Y", "trophy", "rays shine", "shield", 3], att200: ["D", "crown", "spin twinkle", "star", 4],
    stk3: ["O", "flame", "flame", "diamond", 1], stk7: ["R", "flame2", "flame pulse", "scallop", 2], stk14: ["Y", "bolt", "beat pulse", "star", 3], stk30: ["I", "rocket", "float spin", "shield", 4],
    dawn: ["S", "sun", "rays", "oct", 2], night: ["N", "moon", "twinkle float", "circle", 2], wkend: ["T", "calw", "shine", "diamond", 2], mon20: ["G", "calc", "pulse", "hex", 3], perf: ["P", "star", "spin twinkle", "star", 4], king: ["Y", "crownk", "rays twinkle spin", "shield", 4],
    log1: ["B", "pen", "shine", "circle", 1], logd10: ["T", "clip", "pulse", "diamond", 1], logd30: ["I", "book", "shine", "hex", 2], logd50: ["P", "bookmark", "pulse shine", "oct", 3], logd100: ["D", "shield", "spin twinkle", "shield", 4],
    chk100: ["G", "ccheck", "shine", "scallop", 1], chk300: ["T", "dcheck", "pulse", "circle", 2], chk500: ["B", "list", "shine pulse", "pent", 3], chk1000: ["R", "target", "spin", "star", 4],
    day5: ["O", "layers", "float", "hex", 1], day7: ["G", "mount", "shine", "pent", 2], var15: ["K", "grid", "pulse", "diamond", 2], var30: ["N", "compass", "twinkle shine", "oct", 3], body6: ["G", "body", "beat", "shield", 3], body8: ["Y", "ring8", "rays twinkle", "scallop", 4],
    lf1: ["T", "kettle", "shine", "circle", 1], lf3: ["B", "bell", "beat", "pent", 2], lf5: ["I", "barbell", "pulse shine", "hex", 3], lf10: ["D", "plate", "spin", "oct", 4],
    pc30: ["G", "trend", "shine", "diamond", 3], pc50: ["Y", "chev2", "float pulse", "star", 4], pw1: ["P", "up", "float", "shield", 2], pw4: ["K", "stairs", "shine pulse", "scallop", 3],
    fv3: ["B", "book", "shine", "circle", 1], fv5: ["B", "cap", "shine", "pent", 2], fv10: ["P", "award", "twinkle pulse", "oct", 3], ib1: ["T", "scale", "pulse", "hex", 1],
    ibl1: ["G", "trendd", "shine", "circle", 1], ibl2: ["T", "trendd", "pulse", "hex", 2], ibl3: ["B", "trendd", "shine pulse", "oct", 2], ibl4: ["I", "trendd", "shine", "shield", 3], ibl5: ["R", "trendd", "rays twinkle", "scallop", 4],   /* 감량 배지 그림은 전부 내려가는 그래프로 통일 (2026-11-19) */
    day30: ["G", "sprout", "float", "circle", 1], day100: ["K", "heart", "beat pulse", "scallop", 2], day200: ["T", "tree", "shine", "pent", 3], day365: ["D", "gem", "spin twinkle rays", "star", 4]
  };
  BG_IC.crownk = '<path d="M4 18L2.5 9l5 3.6L12 6l4.5 6.6 5-3.6L20 18z"/><path d="M4.5 21h15"/><circle cx="12" cy="3" r="1.3"/><path d="M12 11.6l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>';
  BG_IC.camera = '<path d="M3.5 8h3.3L8.5 5.5h7L17.2 8h3.3v11.5h-17z"/><circle cx="12" cy="13.3" r="3.7"/><path d="M12 11.8l.5 1 1.1.2-.8.8.2 1.1-1-.5-1 .5.2-1.1-.8-.8 1.1-.2z"/>';
  var BG_LAU = '<g transform="translate(16 55) rotate(45)"><ellipse rx="3" ry="6.5"/></g><g transform="translate(7.5 42) rotate(20)"><ellipse rx="3" ry="6.5"/></g>' +
    '<g transform="translate(5.5 27) rotate(-5)"><ellipse rx="3" ry="6.5"/></g><g transform="translate(10 13) rotate(-30)"><ellipse rx="3" ry="6"/></g>' +
    '<g transform="translate(68 55) rotate(-45)"><ellipse rx="3" ry="6.5"/></g><g transform="translate(76.5 42) rotate(-20)"><ellipse rx="3" ry="6.5"/></g>' +
    '<g transform="translate(78.5 27) rotate(5)"><ellipse rx="3" ry="6.5"/></g><g transform="translate(74 13) rotate(30)"><ellipse rx="3" ry="6"/></g>';
  function bgMix(a, b, t) { var o = "#"; for (var i = 1; i < 7; i += 2) { var x = Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t); o += (x < 16 ? "0" : "") + x.toString(16); } return o; }
  var BG_SPK = 'M7 0 L8.4 5.6 L14 7 L8.4 8.4 L7 14 L5.6 8.4 L0 7 L5.6 5.6 Z';
  function bgRgb(h) { return parseInt(h.slice(1, 3), 16) + "," + parseInt(h.slice(3, 5), 16) + "," + parseInt(h.slice(5, 7), 16); }
  function md(k) { var p = k.split("-"); return (+p[1]) + ". " + pad2(+p[2]); }
  function ymOf(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1); }
  function ymDate(ym) { var p = ym.split("-"); return new Date(+p[0], +p[1] - 1, 1); }
  function ymAdd(ym, n) { var d = ymDate(ym); return ymOf(new Date(d.getFullYear(), d.getMonth() + n, 1)); }

  function attHistory() {   /* 날마다 연속 출석 수를 따라감 → 연속 n회가 처음 된 날, 달마다 최고 연속 */
    var a = attLoad(), st = startDate(), today = ymd(new Date());
    var res = { first: {}, monthBest: {}, best: 0 };
    if (!a.length || !st) return res;
    var on = {}; a.forEach(function (k) { on[k] = 1; });
    var d = new Date(st.getFullYear(), st.getMonth(), st.getDate()), run = 0, gap = 0;
    for (var i = 0; i < 1500 && ymd(d) <= today; i++, d.setDate(d.getDate() + 1)) {
      var k = ymd(d);
      if (on[k]) {
        run++; gap = 0;
        if (!res.first[run]) res.first[run] = k;
        var mo = k.slice(0, 7);
        if (run > (res.monthBest[mo] || 0)) res.monthBest[mo] = run;
        if (run > res.best) res.best = run;
      } else if (k === today) { /* 오늘은 아직 안 끝남 */ }
      else if (ROT) { if (++gap > 2) run = 0; }
      else if (isWorkoutDay(d)) run = 0;
    }
    return res;
  }
  /* ---- 누적 기록·받은 날 (창고 mw:<주소>:bg) */
  var BGS_LS = "ptnote:" + SLUG + ":bgs", BGS = null, BGS_T = 0;
  try { BGS = JSON.parse(localStorage.getItem(BGS_LS) || "null"); } catch (e) {}
  /* 2026-11-17 장동욱 "내가 루틴 고치면 업적이 완료돼 — 구조적으로 바꾸자": 배지는 회원님이 한 일로만 받음
     · 증량·무게% = 회원님이 ✓한 무게(x[종목]=[처음 ✓ kg, 가장 무거운 ✓ kg])끼리 비교 — 루틴 무게를 올려도 회원님이 그 무게로 ✓해야 받음
     · '루틴 레벨업'·'복습지 개수'(선생님이 올리면 생기던 것) 없앰 → '완벽한 한 주'(출석)·'복습지 열어 보기'(회원님이 연 것)
     · 선생님 폰(COACH_MODE)에선 창고에 절대 안 올림 · 선생님 '배지 초기화' = 창고 rs(초기화 시각) → 회원 폰이 받으면 받은 배지를 비우고 다시 계산 */
  function bgsObj() {
    if (!BGS || typeof BGS !== "object") BGS = { on: {}, m: {}, x: {}, at: 0 };
    BGS.on = BGS.on || {}; BGS.m = BGS.m || {}; BGS.x = BGS.x || {};
    if (BGS.n) { BGS.n.forEach(function (k) { if (!BGS.x[k]) BGS.x[k] = [0, 0]; }); delete BGS.n; }
    return BGS;
  }
  function bgsSave(push) {
    var o = bgsObj(); o.at = Date.now();
    try { localStorage.setItem(BGS_LS, JSON.stringify(o)); } catch (e) {}
    if (!push || DEMO || !ATT_API || COACH_MODE) return;
    clearTimeout(BGS_T);
    BGS_T = setTimeout(function () { kvPut("mw:" + SLUG + ":bg", BGS); }, 1500);
  }
  function bgServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":bg"];
    if (!v || typeof v !== "object") { if (BGS && Object.keys(BGS.on || {}).length) bgsSave(true); return; }
    var o = bgsObj(), ch = false, more = false, k;
    if ((v.rs || 0) > (o.rs || 0)) { o.on = {}; o.rs = v.rs; ch = true; }   /* 선생님이 배지 초기화 */
    if (Array.isArray(v.show) && (v.sst || 0) > (o.sst || 0)) { o.show = v.show; o.sst = v.sst; ch = true; }   /* 배지 케이스 둘레 칸 (2026-11-20) */
    else if ((o.sst || 0) > (v.sst || 0)) more = true;
    else if ((o.rs || 0) > (v.rs || 0)) more = true;
    if ((v.fo || 0) > (o.fo || 0)) { o.fo = v.fo; ch = true; } else if ((o.fo || 0) > (v.fo || 0)) more = true;   /* 2026-12-26 다른 폰에서 열어 본 복습지 수·완주한 날·주마다 요일도 합침 */
    (v.fd || []).forEach(function (x) { if (bgFd().indexOf(x) < 0) { o.fd.push(x); ch = true; } }); bgFd();
    for (k in (v.wk || {})) if (!o.wk || o.wk[k] == null) { o.wk = o.wk || {}; o.wk[k] = v.wk[k]; ch = true; }
    for (k in (v.on || {})) if (!o.on[k] || v.on[k] < o.on[k]) { o.on[k] = v.on[k]; ch = true; }
    for (k in o.on) if (!(v.on || {})[k]) more = true;
    for (k in (v.m || {})) {
      var a = v.m[k] || [0, 0], b = o.m[k] || [0, 0];
      if (a[0] > b[0] || a[1] > b[1]) { o.m[k] = [Math.max(a[0], b[0]), Math.max(a[1], b[1])]; ch = true; }
    }
    (v.n || []).forEach(function (x) { if (!o.x[x] && Object.keys(o.x).length < 60) { o.x[x] = [0, 0]; ch = true; } });
    for (k in (v.x || {})) {
      var p = v.x[k] || [0, 0], q = o.x[k];
      if (!q) { if (Object.keys(o.x).length < 60) { o.x[k] = p.slice(); ch = true; } continue; }
      if ((p[0] > 0 && (!q[0] || p[0] < q[0])) || p[1] > q[1]) { o.x[k] = [p[0] > 0 && (!q[0] || p[0] < q[0]) ? p[0] : q[0], Math.max(p[1], q[1])]; ch = true; }
    }
    if (ch || more) bgsSave(more);
  }
  function bgFd() { var o = bgsObj(); o.fd = (Array.isArray(o.fd) ? o.fd : []).sort().slice(0, 12); return o.fd; }
  function bgWeek() {   /* 이번 주 운동하는 요일(월=1…일=64)을 적어 둠 → 지난 주 연속·개근은 그때 요일로 셈 */
    if (ROT || DEMO || COACH_MODE || !(M.routine && M.routine.days)) return false;
    var o = bgsObj(), w = wkMon(), m = 0, p = w.split("-");
    for (var i = 0; i < 7; i++) { var d = dayAt(new Date(+p[0], +p[1] - 1, +p[2] + i)); if (d && !d.rest) m |= 1 << i; }
    o.wk = o.wk || {}; if (o.wk[w] === m) return false;
    o.wk[w] = m; Object.keys(o.wk).sort().slice(0, -30).forEach(function (k) { delete o.wk[k]; }); return true;
  }
  function bgFull(k, d) {   /* 그날 정해진 종목을 다 ✓했는지 */
    var t = ((LG && LG.d) || {})[k] || [], n = {}; t.forEach(function (x) { n[x[0]] = 1; });
    return !!(d && !d.rest && d.items && d.items.length >= 3 && d.items.every(function (it) { return n[it.name]; }));
  }
  function bgClock(k, a, b) { var t = attTimes[k]; if (!/^\d\d:\d\d$/.test(t || "")) return false; return a < b ? t >= a && t < b : t >= a || t < b; }   /* 시각이 아닌 글자("운동기록")는 안 셈 */
  function bgSync() {   /* 운동 기록(LG) → 달마다 [기록한 날, ✓ 수]·종목 이름을 누적 (큰 값 유지) */
    var o = bgsObj(), L = (LG && LG.d) || {}, mm = {}, ch = false;
    Object.keys(L).forEach(function (k) {
      var t = L[k] || []; if (!t.length) return;
      var ym = k.slice(0, 7); mm[ym] = mm[ym] || [0, 0]; mm[ym][0]++; mm[ym][1] += t.length;
      t.forEach(function (x) {   /* 종목 이름·회원님이 ✓한 무게 */
        var nm = x[0], kg = +x[1] || 0; if (!nm) return;
        var q = o.x[nm];
        if (!q) { if (Object.keys(o.x).length >= 60) return; q = o.x[nm] = [0, 0]; ch = true; }
        var f0 = LG && LG.f && +LG.f[nm] > 0 ? +LG.f[nm] : kg;
        if (kg > 0 && !q[0]) { q[0] = Math.min(f0 || kg, kg); ch = true; }
        if (kg > q[1]) { q[1] = kg; ch = true; }
      });
    });
    for (var ym in mm) { var b = o.m[ym] || [0, 0]; if (mm[ym][0] > b[0] || mm[ym][1] > b[1]) { o.m[ym] = [Math.max(mm[ym][0], b[0]), Math.max(mm[ym][1], b[1])]; ch = true; } }
    var tot = { days: 0, chk: 0, names: Object.keys(o.x).length };
    for (ym in o.m) { tot.days += o.m[ym][0]; tot.chk += o.m[ym][1]; }
    return { tot: tot, ch: ch };
  }


  function badgeList() { return rMemo("bl", badgeList0).slice(); }
  function badgeList0() {
    var wkCh = bgWeek();
    var a = attLoad().slice().sort().filter(function (k, i, z) { return i === 0 || z[i - 1] !== k; }), hs = attHistory(), cur = attStreak(attLoad()), L = [], today = ymd(new Date());
    var S = bgSync(), o = bgsObj(), T = S.tot, LGd = (LG && LG.d) || {}, lgKeys = Object.keys(LGd).filter(function (k) { return LGd[k] && LGd[k].length; }).sort();
    function add(cat, id, label, ic, sm, on, have, goal, how, desc, x) {
      var b = { id: id, cat: cat, label: label, ic: ic, sm: sm, on: on, have: have, goal: goal, how: how, desc: desc };
      if (x) for (var k in x) b[k] = x[k];
      L.push(b);
    }
    function q(ok) { return ok ? "?" : null; }
    /* 출석 16 */
    [1, 10, 30, 50, 100, 200].forEach(function (n) {
      add("att", "att" + n, n === 1 ? "첫 출석" : "출석 " + n + "회", n === 1 ? "check" : null, null, a[n - 1] || null, a.length, n, "출석 " + n + "번이면 받아요",
        n === 1 ? "PT 노트 첫 출석 체크! 시작이 반이에요." : "출석 " + n + "번 달성! 꾸준함이 몸을 바꿔요.", n === 1 ? null : { big: n });
    });
    [3, 7, 14, 30].forEach(function (n) {
      add("att", "stk" + n, "연속 " + n + "회", "flame", n, hs.first[n] || null, cur, n, "운동하는 날 " + n + "번 연속으로 오면 받아요", "운동하는 날 " + n + "번 연속으로 한 번도 안 빠졌어요.");
    });
    var dawn = null, night = null, wk = null, m20 = null, mc20 = {}, m20have = 0;
    a.forEach(function (k) {
      if (!dawn && bgClock(k, "04:00", "07:00")) dawn = k;
      if (!night && bgClock(k, "22:00", "04:00")) night = k;
      var p = k.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
      if (!wk && d.getDay() === 0) { var s = new Date(d); s.setDate(s.getDate() - 1); if (attHas(a, ymd(s))) wk = k; }
      var ym = k.slice(0, 7); mc20[ym] = (mc20[ym] || 0) + 1;
      if (mc20[ym] > m20have) m20have = mc20[ym];
      if (!m20 && mc20[ym] === 20) m20 = k;
    });
    if (!night && o.on.night && attTimes[o.on.night] === "운동기록") { delete o.on.night; S.ch = true; }   /* 2026-12-26 "운동기록" 글자를 밤 10시 뒤로 잘못 센 것 회수 */
    add("att", "dawn", "새벽 운동", "sun", null, dawn, dawn ? 1 : 0, 0, "새벽 4시부터 아침 7시 전에 출석하면 받아요", "아침 7시 전에 출석했어요. 하루를 먼저 이긴 사람!", { hint: "7시 전 출석" });
    add("att", "night", "심야 운동", "moon", null, night, night ? 1 : 0, 0, "밤 10시부터 새벽 4시 전에 출석하면 받아요", "밤 10시가 넘어도 운동하러 왔어요. 이 정도면 진심!", { hint: "밤 10시 이후" });
    add("att", "wkend", "주말 전사", "cal", null, wk, wk ? 1 : 0, 0, "같은 주말에 토요일, 일요일 둘 다 오면 받아요", "토·일 둘 다 나왔어요. 주말에도 멈추지 않아요!", { hint: "토·일 둘 다" });
    add("att", "mon20", "한 달 20회", "cal", 20, m20, m20have, 20, "한 달에 20번 출석하면 받아요", "한 달에 20번 출석! 헬스장이 집 같아졌어요.");
    var perf = null, st0 = startDate();   /* 개근: 다 끝난 달 중 운동하는 날을 하나도 안 빠진 달 */
    if (st0 && a.length) {
      var ym = ymOf(st0), nowYm = ymOf(new Date());
      for (var g = 0; g < 40 && ym < nowYm; g++, ym = ymAdd(ym, 1)) {
        var d0 = ymDate(ym), d1 = new Date(d0.getFullYear(), d0.getMonth() + 1, 0), r = attStats(a, d0, d1);
        if (st0 > d0 && st0.getDate() > 7) continue;   /* 2026-12-26 달 중간에 시작한 달은 '한 달'로 안 침 */
        if (r.plan >= 4 && r.done >= r.plan) { var inM = a.filter(function (k) { return k.slice(0, 7) === ym; }); perf = inM[inM.length - 1] || ymd(d1); break; }
      }
    }
    add("att", "perf", "한 달 개근", "star", null, perf, perf ? 1 : 0, 0, "한 달 동안 정해진 운동 횟수를 다 채우면 받아요", "한 달 출석률 100%! 이건 진짜 아무나 못 해요.", { hint: "한 달 100%" });
    var kw = rkWins();   /* 이달의 출석왕: 받은 날 = 처음 1등 한 달의 다음 달 1일, 여러 번이면 그림 아래 숫자 */
    add("att", "king", "이달의 출석왕", "crownk", kw.length > 1 ? kw.length : null, kw.length ? ymAdd(kw[0], 1) + "-01" : null, kw.length, 0, "한 달 동안 출석 순위 1등이면 받아요",
      kw.length ? kw.map(function (m) { return (+m.slice(5)) + "월"; }).join("·") + " 출석 순위 1등! 모두를 이긴 이달의 출석왕이에요." : "한 달 동안 출석 순위 1등! 모두를 이긴 이달의 출석왕이에요.", { hint: "한 달 출석 1등" });

    /* 기록 12 */
    function lgNth(n) { return lgKeys[n - 1] || q(T.days >= n); }
    function chkNth(n) { var c = 0; for (var i = 0; i < lgKeys.length; i++) { c += LGd[lgKeys[i]].length; if (c >= n) return lgKeys[i]; } return q(T.chk >= n); }
    add("log", "log1", "첫 운동 기록", "pen", null, lgNth(1), T.days, 1, "운동 탭에서 끝낸 종목에 ✓하면 받아요", "첫 종목 ✓! 기록하는 사람이 결국 바뀌어요.");
    [[10, "운동 기록 10일째. 이제 습관이 되어가요!"], [30, "기록 30일! 한 달 치 운동이 다 남아 있어요."], [50, "기록 50일! 운동 일지가 두툼해졌어요."], [100, "기록 100일. 이 정도면 운동이 생활이에요."]].forEach(function (v) {
      add("log", "logd" + v[0], "기록 " + v[0] + "일", "pen", v[0], lgNth(v[0]), T.days, v[0], "✓한 날이 " + v[0] + "일이면 받아요", v[1]);
    });
    [[100, "종목 ✓ 100번! 벌써 이만큼 해냈어요."], [300, "종목 ✓ 300번! 쌓인 세트만큼 몸이 달라졌어요."], [500, "종목 ✓ 500번! 꾸준함이 숫자로 보여요."], [1000, "종목 ✓ 1000번. 말이 필요 없어요, 존경합니다."]].forEach(function (v) {
      add("log", "chk" + v[0], "종목 ✓ " + v[0], "list", v[0], chkNth(v[0]), T.chk, v[0], "종목 ✓를 모두 합쳐 " + v[0] + "번 하면 받아요", v[1]);
    });
    /* 2026-12-26 조건 검수: 루틴이 하루 4~6종목이라 '하루 5·7종목'은 못 받는 회원이 있었음 → 그날 정해진 종목을 다 하면 받는 '완주'로(id는 그대로 — 이미 받은 건 유지) */
    var fd = bgFd(), lim = ymd(new Date(Date.now() - 3 * 864e5));
    if (!COACH_MODE) {
      lgKeys.forEach(function (k) { if ((k >= lim || !o.fdi) && k <= today && fd.indexOf(k) < 0 && bgFull(k, k === today ? dayByKey(todayKey()) : dayOfDate(k, a))) { fd.push(k); S.ch = true; } });
      if (!o.fdi && lgKeys.length) { o.fdi = 1; S.ch = true; } fd = bgFd();
    }
    add("log", "day5", "오늘 운동 완주", "layers", null, fd[0] || null, fd.length, 1, "그날 정해진 종목을 전부 ✓하면 받아요", "그날 할 종목을 하나도 안 남기고 끝냈어요!", { hint: "하루 종목 전부" });
    add("log", "day7", "완주 10번", "layers", 10, fd[9] || null, fd.length, 10, "정해진 종목을 전부 ✓한 날이 10번이면 받아요", "10번이나 끝까지 다 했어요. 시작보다 마무리가 강한 사람!");
    add("log", "var15", "종목 15가지", "grid", 15, q(T.names >= 15), T.names, 15, "서로 다른 종목 15가지를 ✓하면 받아요", "15가지 종목을 해봤어요. 몸 구석구석 다 써봤어요!");
    add("log", "var30", "종목 30가지", "grid", 30, q(T.names >= 30), T.names, 30, "서로 다른 종목 30가지를 ✓하면 받아요", "30가지 종목! 헬스장 기구는 거의 다 내 거예요.");
    /* 2026-12-26 조건 검수: 루틴에 복근·종아리가 없는 회원이 많아 '6부위'는 2명, '8부위 전부'는 아무도 못 받았음 → 한 달 5부위 / 그런 달 3번. 회원님이 ✓한 종목으로만 셈 */
    var mg = {}, fullL = [], fullHave = 0;
    lgKeys.forEach(function (k) {
      var ym2 = k.slice(0, 7), m = mg[ym2] = mg[ym2] || {};
      if (m.ok) return;
      dayGroups({ items: LGd[k].map(function (x) { return { name: x[0] }; }) }).forEach(function (g) { m[g] = 1; });
      var n6 = MG.filter(function (x) { return m[x[0]]; }).length; if (n6 > fullHave) fullHave = n6;
      if (n6 >= 5) { m.ok = 1; fullL.push(k); }
    });
    add("log", "body6", "전신 정복", "body", null, fullL[0] || null, fullHave, 5, "한 달 동안 ✓한 종목이 서로 다른 5부위를 채우면 받아요", "한 달에 5부위 이상! 온몸을 골고루 썼어요.");
    add("log", "body8", "전신 정복 3달", "body", 3, fullL[2] || null, fullL.length, 3, "한 달에 5부위를 채운 달이 3번이면 받아요", "세 달이나 온몸을 골고루! 균형 잡힌 몸은 이렇게 만들어져요.", { unit: "달" });

    /* 성장 12 */
    var up = 0, best = 0;   /* 회원님이 ✓한 무게끼리: 처음 ✓ kg → 가장 무거운 ✓ kg */
    Object.keys(o.x).forEach(function (k) { var p = o.x[k]; if (p[0] > 0 && p[1] > p[0]) { up++; best = Math.max(best, (p[1] - p[0]) / p[0]); } });
    add("grow", "lf1", "첫 증량", "bell", null, q(up >= 1), up, 1, "처음 ✓한 무게보다 무겁게 ✓한 종목이 생기면 받아요", "처음보다 무거운 무게를 들었어요. 몸이 답하기 시작했어요!");
    add("grow", "lf3", "증량 3종목", "bell", 3, q(up >= 3), up, 3, "처음보다 무겁게 ✓한 종목이 3개면 받아요", "3종목 증량! 힘이 붙는 게 느껴지죠?");
    add("grow", "lf5", "증량 5종목", "bell", 5, q(up >= 5), up, 5, "처음보다 무겁게 ✓한 종목이 5개면 받아요", "5종목이나 무게가 올랐어요. 전체적으로 힘이 붙었어요.");
    add("grow", "lf10", "증량 10종목", "bell", 10, q(up >= 10), up, 10, "처음보다 무겁게 ✓한 종목이 10개면 받아요", "10종목 증량! 온몸이 강해졌어요.");
    var bp = Math.round(best * 100);
    add("grow", "pc30", "무게 +30%", "trend", "30%", q(best >= 0.3), bp, 30, "한 종목이라도 처음 ✓한 무게보다 30% 무겁게 ✓하면 받아요", "처음보다 30% 무거워진 종목이 생겼어요. 완전 다른 사람!", { unit: "%" });
    add("grow", "pc50", "무게 +50%", "trend", "50%", q(best >= 0.5), bp, 50, "한 종목이라도 처음 ✓한 무게보다 50% 무겁게 ✓하면 받아요", "처음의 1.5배를 들어요. 이건 진짜 성장이에요!", { unit: "%" });
    var pw = [], pwN = 0;   /* 완벽한 한 주: 다 끝난 주(월~일) 중 운동하는 날을 다 출석한 주 */
    if (st0 && a.length) {
      var w0 = new Date(st0); w0.setDate(w0.getDate() - ((w0.getDay() + 6) % 7));
      var nowD = new Date(), wNow = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate()); wNow.setDate(wNow.getDate() - ((wNow.getDay() + 6) % 7));
      for (var g3 = 0; g3 < 120 && w0 < wNow; g3++) {
        var w1 = new Date(w0); w1.setDate(w1.getDate() + 6);
        var rw = attStats(a, w0, w1), half = st0 > w0 && ymd(st0) !== ymd(ATT_SINCE);   /* 주 중간에 시작한 첫 주는 안 셈 */
        if (!half && rw.plan >= 2 && rw.done >= rw.plan) { pwN++; var inW = a.filter(function (k) { return k >= ymd(w0) && k <= ymd(w1); }); pw.push(inW[inW.length - 1] || ymd(w1)); }
        w0.setDate(w0.getDate() + 7);
      }
    }
    add("grow", "pw1", "완벽한 한 주", "up", null, pw[0] || null, pwN, 1, "한 주에 정해진 운동 횟수를 다 채우면 받아요", "이번 주 계획을 100% 지켰어요. 이게 쌓이면 몸이 바뀌어요!");
    add("grow", "pw4", "완벽한 4주", "up", 4, pw[3] || null, pwN, 4, "횟수를 다 채운 주가 4번 쌓이면 받아요", "완벽한 주가 4번! 한 달을 꽉 채운 셈이에요.");
    var fids = (M.forms || []).map(function (f) { return f.id; }), fo = lsArr(FOPEN_KEY).filter(function (id) { return fids.indexOf(id) >= 0; }).length;
    if (!COACH_MODE && fo > (o.fo || 0)) { o.fo = fo; S.ch = true; } fo = o.fo || 0;   /* 2026-12-26 선생님 폰은 선생님이 연 게 아니라 회원님이 연 수로 */
    add("grow", "fv5", "자세 공부 5개", "book", 5, q(fo >= 5), fo, 5, "자세 복습지를 5개 열어 보면 받아요", "복습지 5개를 직접 봤어요. 배운 동작이 내 것이 되고 있어요.");
    add("grow", "fv10", "자세 공부 10개", "book", 10, q(fo >= 10), fo, 10, "자세 복습지를 10개 열어 보면 받아요", "복습지 10개! 이제 웬만한 동작은 다 알아요.");
    add("grow", "fv3", "자세 공부 3개", "book", 3, q(fo >= 3), fo, 3, "자세 복습지를 3개 열어 보면 받아요", "복습지 3개를 직접 봤어요. 차근차근 배워 가고 있어요.");
    if (IB_ON) {   /* 몸 변화 탭 (2026-11-19 장동욱 "인바디 전달·이번 달 비교해서 2키로 빠지면 2키로 감량 배지")
                      감량 n kg = 인바디 기록을 바로 앞 기록(지난번 측정)과 비교해 체중이 n kg 이상 빠진 적이 있으면 — 그 측정한 날이 받은 날 */
      /* 2026-11-20 장동욱 "찬영님 인바디 처음 올렸는데 업적 다 완료" — 잘못 읽힌 기록 하나로 감량 배지가 한꺼번에 받아지던 것 막기:
         ① 숫자가 서로 안 맞는 기록(체지방량 ≠ 체중×체지방률, 골격근 ≥ 체중)은 감량 계산에서 뺌 ② 같은 날 여러 번 올리면 마지막 것만
         ③ 바로 앞 기록과 날짜에 비해 너무 차이 나면(3kg + 하루 0.2kg 넘게) 앞 기록을 잘못 읽은 것으로 보고 뺌 ④ 아래 L.forEach에서 몸 변화 배지는 저장된 걸로 붙잡지 않고 지금 기록으로 다시 계산 */
      var ibr0 = (ibData || []).filter(function (r) {
        if (!r || !r.d || !(+r.w > 0)) return false;
        var w = +r.w, pf = +r.pbf, bf = +r.bfm, sm = +r.smm;
        if (sm && sm >= w * 0.7) return false;
        if (pf > 0 && bf > 0 && Math.abs(w * pf / 100 - bf) > Math.max(2, bf * 0.2)) return false;
        return true;
      }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; });
      var ibr = [];
      ibr0.forEach(function (r) {
        var pv = ibr[ibr.length - 1];
        if (pv && pv.d === r.d) { ibr[ibr.length - 1] = r; return; }
        if (pv) { var gap = (new Date(r.d) - new Date(pv.d)) / 86400000; if (Math.abs(+pv.w - +r.w) > 3 + gap * 0.2) { ibr[ibr.length - 1] = r; return; } }   /* 날짜에 비해 말이 안 되게 차이 나면(30일에 9kg 넘게) 앞 기록을 잘못 읽은 걸로 보고 새 기록으로 바꿈 */
        ibr.push(r);
      });
      add("body", "ib1", "첫 인바디", "scale", null, ibr.length ? ibr[0].d : ((ibData || []).map(function (r) { return r.d; }).sort()[0] || null), (ibData || []).length, 1, "기록 탭에서 인바디를 올리면 받아요", "첫 인바디 기록 완료! 이제 변화를 숫자로 봐요.");
      var lossMax = 0, lossOn = {};
      for (var li = 1; li < ibr.length; li++) {
        var dr = Math.round((+ibr[li - 1].w - +ibr[li].w) * 10) / 10;
        if (dr > lossMax) lossMax = dr;
        for (var ln = 1; ln <= 5; ln++) if (dr >= ln && !lossOn[ln]) lossOn[ln] = ibr[li].d;
      }
      [[1, "지난 측정보다 1kg 빠졌어요. 변화가 숫자로 보이기 시작했어요!"], [2, "한 번에 2kg 감량! 식단과 운동이 제대로 맞물렸어요."], [3, "3kg이나 빠졌어요. 옷 입을 때부터 느껴지죠?"],
       [4, "4kg 감량! 이 정도면 주변에서 먼저 알아봐요."], [5, "지난 측정보다 5kg 감량. 정말 대단한 한 달이에요!"]].forEach(function (v) {
        add("body", "ibl" + v[0], v[0] + "kg 감량", "down", null, lossOn[v[0]] || null, Math.max(0, lossMax), v[0], "인바디를 지난 측정과 비교해 체중이 " + v[0] + "kg 빠지면 받아요", v[1], { unit: "kg", hint: "지난번보다 -1kg", art: "loss", artn: v[0] });
      });
      /* 최고급 누적 감량 10·15·20kg (2026-11-19 "10~20키로 감량 배지도, 최고급 배지처럼") — 첫 인바디 체중보다 n kg 이상 빠진 기록이 생긴 날
         sp(바프 완료처럼 금 월계수·금선) + 단계마다 다른 보석 색: 10kg 금 · 15kg 루비 · 20kg 블랙 다이아 */
      var cumMax = 0, cumOn = {};
      for (var lj = 1; lj < ibr.length; lj++) {
        var dc = Math.round((+ibr[0].w - +ibr[lj].w) * 10) / 10;
        if (dc > cumMax) cumMax = dc;
        [10, 15, 20].forEach(function (n) { if (dc >= n && !cumOn[n]) cumOn[n] = ibr[lj].d; });
      }
      [[10, "trendd", "circle", "SPG", "#F3C94F", "#FFF3D6", "첫 인바디보다 10kg 감량! 완전히 다른 몸이 됐어요. 아무나 못 받는 배지예요."],
       [15, "trendd", "shield", "SPR", "#FF4D66", "#FFF3D6", "15kg 감량. 몸도 생활도 다 바꿔 낸 사람만 받는 루비 배지예요."],
       [20, "trendd", "oct", "SPD", "#7FDFFF", "#FFF3D6", "20kg 감량, 전설 달성. 이 배지를 가진 사람은 정말 드물어요."]].forEach(function (v) {
        add("body", "iblc" + v[0], v[0] + "kg 감량", v[1], null, cumOn[v[0]] || null, Math.max(0, cumMax), v[0],
          "첫 인바디보다 체중이 모두 합쳐 " + v[0] + "kg 빠지면 받아요", v[6],
          { unit: "kg", art: "loss", artn: v[0], sp: true, sh: v[2], lv: 4, enk: v[3], spc: v[4], ink: v[5], col: [v[4], v[4]], fx: v[0] === 20 ? "rays spin twinkle shine pulse" : v[0] === 15 ? "rays spin twinkle shine" : "rays twinkle shine" });
      });
    }
    /* 2026-11-20 배지 점검: '함께 n일'은 PT 시작일(journey.start)부터 — startDate()는 출석 기록 시작(ATT_SINCE)으로 잘려서 3월에 시작한 회원도 11월부터 세던 것 고침 */
    var pt0 = null; if (M.journey && /^\d{4}-\d{2}-\d{2}$/.test(M.journey.start || "")) { var pj = M.journey.start.split("-"); pt0 = new Date(+pj[0], +pj[1] - 1, +pj[2]); }
    if (pt0) st0 = pt0;
    var days = st0 ? Math.floor((new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - st0) / 86400000) + 1 : 0;
    function dayOn(n) { if (!st0 || days < n) return null; var d = new Date(st0); d.setDate(d.getDate() + n - 1); return ymd(d); }
    add("grow", "day30", "함께 30일", "heart", 30, dayOn(30), Math.max(0, days), 30, "PT 시작하고 30일이 되면 받아요", "첫 한 달 완주! 제일 어려운 구간을 넘었어요.", { unit: "일" });
    add("grow", "day100", "함께 100일", "heart", 100, dayOn(100), Math.max(0, days), 100, "PT 시작하고 100일이 되면 받아요", "선생님과 함께한 지 100일! 여기까지 온 것만으로 대단해요.", { unit: "일" });
    var bpB = bpBadge();
    if (!bpB) add("grow", "day200", "함께 200일", "heart", 200, dayOn(200), Math.max(0, days), 200, "PT 시작하고 200일이 되면 받아요", "200일째 함께하고 있어요. 운동이 일상이 됐어요.", { unit: "일" });
    add("grow", "day365", "함께 1년", "heart", 365, dayOn(365), Math.max(0, days), 365, "PT 시작하고 1년이 되면 받아요", "1년 완주. 처음의 나와는 완전히 다른 사람이에요!", { unit: "일" });

    if (bpB) L.push(bpB);
    var ids = {}; L.forEach(function (b) { ids[b.id] = 1; });
    for (var ok in o.on) if (!ids[ok] && ok !== "bpdone") { delete o.on[ok]; S.ch = true; }   /* 없어진 배지(루틴 레벨업 등) 기록 지우기 */
    /* 바프 회원은 '함께 200일' 자리에 전설 배지 '바프 완료' (성장 칸 맨 끝) */
    /* 받은 날 정리: 기록된 날짜가 있으면 그게 우선(먼저 받은 날), 날짜를 모르면("?") 오늘 · 한 번 받은 건 계속 받은 상태 */
    var ch = S.ch || wkCh;
    L.forEach(function (b) {
      var stl = BG_ST[b.id] || ["D", "star", "shine"];
      if (!b.sp) b.col = BG_PAL[stl[0]]; if (!b.sp) { b.ic = stl[1]; b.fx = stl[2]; b.sh = stl[3] || "circle"; b.lv = stl[4] || 1; }
      if (b.big) { b.sm = b.big; b.big = null; }
      var saved = o.on[b.id];
      if (b.cat === "body" && ibReady === true && !b.on && saved) { delete o.on[b.id]; saved = null; ch = true; try { localStorage.setItem(BG_SEEN, JSON.stringify(lsArr(BG_SEEN).filter(function (x) { return x !== b.id; }))); } catch (e9) {} }   /* 몸 변화(감량) 배지는 지금 인바디 기록으로만 — 잘못 받은 건 회수 (2026-11-20) */
      if (b.on === "?") b.on = saved || today;
      if (!b.on && saved) b.on = saved;
      if (b.on && b.on > today) b.on = today;
      if (b.on && (!saved || b.on < saved)) { o.on[b.id] = b.on; ch = true; }
      if (b.on && saved && saved < b.on) b.on = saved;
      if (b.on && b.goal) b.have = Math.max(b.have || 0, b.goal);
    });
    if (ch) bgsSave(!COACH_MODE);
    return L;
  }

  /* ---- 메달 그림: 금테 + 검정 에나멜 + 금색 그림 (전부 같은 디자인) */
  var bgUid = 0;
  /* 2026-11-17 4차 "3D 효과, 배지 모양도 다르게": 모양 8가지(원·육각·팔각·오각·마름모·방패·별·꽃 도장) + 두께(옆면)·빗면·광택 + 좌우로 살짝 도는 3D */
  function bgPts(n, r, rot, cy, r2) {
    var p = [], m = r2 ? n * 2 : n;
    for (var i = 0; i < m; i++) { var rr = r2 && i % 2 ? r2 : r, q = (rot + i * 360 / m) * Math.PI / 180; p.push((42 + rr * Math.cos(q)).toFixed(1) + "," + (cy + rr * Math.sin(q)).toFixed(1)); }
    return p.join(" ");
  }
  function bgSh(sh, r, cy, paint, extra) {   /* 모양 하나 그리기 (r = 원 기준 반지름) */
    var at = ' fill="' + paint + '"' + (extra || ""), rj = ' stroke="' + paint + '" stroke-width="2.4" stroke-linejoin="round"';
    if (paint === "none") rj = "";
    if (sh === "hex") return '<polygon points="' + bgPts(6, r * 1.02, -90, cy) + '"' + at + rj + '/>';
    if (sh === "oct") return '<polygon points="' + bgPts(8, r * 1.01, 22.5, cy) + '"' + at + rj + '/>';
    if (sh === "pent") return '<polygon points="' + bgPts(5, r * 1.04, -90, cy + r * 0.05) + '"' + at + rj + '/>';
    if (sh === "diamond") return '<polygon points="' + bgPts(4, r * 1.1, -90, cy) + '"' + at + rj + '/>';
    if (sh === "star") return '<polygon points="' + bgPts(8, r * 1.07, -90, cy, r * 0.87) + '"' + at + rj + '/>';
    if (sh === "scallop") { var p = []; for (var i = 0; i < 72; i++) { var q = i * Math.PI / 36, rr = r * (1.0 + 0.06 * Math.cos(10 * q)); p.push((42 + rr * Math.cos(q)).toFixed(1) + "," + (cy + rr * Math.sin(q)).toFixed(1)); }
      return '<polygon points="' + p.join(" ") + '"' + at + '/>'; }
    if (sh === "shield") { var x = function (k) { return (42 + k * r).toFixed(1); }, y = function (k) { return (cy + k * r).toFixed(1); };
      return '<path d="M' + x(0) + ' ' + y(-1.02) + 'L' + x(.92) + ' ' + y(-.74) + 'V' + y(.08) + 'C' + x(.92) + ' ' + y(.6) + ' ' + x(.45) + ' ' + y(.88) + ' ' + x(0) + ' ' + y(1.06) +
        'C' + x(-.45) + ' ' + y(.88) + ' ' + x(-.92) + ' ' + y(.6) + ' ' + x(-.92) + ' ' + y(.08) + 'V' + y(-.74) + 'Z"' + at + rj + '/>'; }
    return '<circle cx="42" cy="' + cy + '" r="' + r + '"' + at + '/>';
  }
  /* 2026-11-17 7차 장동욱 "에나멜 핀 느낌으로 리메이크": 금색 가는 선(금선)으로 나눈 칸마다 쨍한 단색을 채운 칠보·에나멜 핀 스타일
     · 색 3가지(BG_EN: 바탕·둘째·셋째) + 무늬 6가지(배지 id로 고름) · 높은 단계일수록 칸이 많아짐 · 그림은 금선 테두리 + 크림색 선 */
  var BG_EN = { R: ["#E8263C", "#FF8FA3", "#FFD53D"], O: ["#FF8A1F", "#FFD53D", "#E8263C"], Y: ["#FFD53D", "#FF8A1F", "#17245C"], G: ["#1FA85A", "#C8F03C", "#2EC8F0"],
    T: ["#14B8A6", "#C8F03C", "#17245C"], B: ["#2E7BF0", "#2EC8F0", "#C8F03C"], I: ["#3B2FC9", "#2EC8F0", "#FF3D7F"], P: ["#6A2BD9", "#FF3D7F", "#FFD53D"],
    K: ["#FF3D7F", "#FFB3D1", "#6A2BD9"], N: ["#17245C", "#2E7BF0", "#FFD53D"], S: ["#FF8A1F", "#FF3D7F", "#FFD53D"], D: ["#17171C", "#E8263C", "#FFD53D"], SP: ["#F6CF58", "#17171C", "#FFF3B0"],
    SPG: ["#17245C", "#F6CF58", "#FF8A1F"], SPR: ["#7A0A1E", "#E8263C", "#FF8FA3"], SPD: ["#101016", "#3B2FC9", "#7FDFFF"] };   /* 최고급 감량 배지(2026-11-19): SPR 루비+금, SPD 블랙 다이아+금 */
  var BG_OFF = ["#F4F2F2", "#E9E5E5", "#DEDADA"];
  function bgFields(pat, n, c, CY, R, wire) {   /* 금선으로 나눈 색 칸들 (배지 모양으로 잘라서 씀) */
    var W = ' stroke="' + wire + '" stroke-width="1.3"', X = 42, o = "";
    function ci(dx, dy, r, f) { return '<circle cx="' + (X + dx * R).toFixed(1) + '" cy="' + (CY + dy * R).toFixed(1) + '" r="' + (r * R).toFixed(1) + '" fill="' + f + '"' + W + '/>'; }
    function po(pts, f) { return '<polygon points="' + pts.map(function (q) { return (X + q[0] * R).toFixed(1) + "," + (CY + q[1] * R).toFixed(1); }).join(" ") + '" fill="' + f + '"' + W + '/>'; }
    if (pat === 0) { o += ci(0, 0, .68, c[1]); if (n >= 2) o += ci(0, 0, .4, c[2]); }
    else if (pat === 1) { o += po([[-1.4, 1.1], [1.1, -1.4], [1.5, 1.5]], c[1]); if (n >= 2) o += po([[-.5, 1.5], [1.5, -.5], [1.5, 1.5]], c[2]); if (n >= 3) o += po([[-1.5, -.45], [-.45, -1.5], [-1.5, -1.5]], c[2]); }
    else if (pat === 2) { o += ci(-.5, 1.15, .95, c[1]); if (n >= 2) o += ci(.7, 1.25, .85, c[2]); if (n >= 3) o += ci(.5, -.52, .2, c[2]); }
    else if (pat === 3) { o += ci(-.95, 0, .95, c[1]); if (n >= 2) o += ci(1, .2, .82, c[2]); }
    else if (pat === 4) { o += po([[-1.5, .28], [1.5, .28], [1.5, 1.5], [-1.5, 1.5]], c[1]); if (n >= 2) o += po([[-1.5, .66], [1.5, .66], [1.5, 1.5], [-1.5, 1.5]], c[2]); if (n >= 3) o += po([[-1.5, -1.5], [1.5, -1.5], [1.5, -.66], [-1.5, -.66]], c[2]); }
    else { o += ci(0, -.8, .72, c[1]); if (n >= 2) o += ci(-.75, .62, .62, c[2]); if (n >= 3) o += ci(.75, .62, .62, c[1]); }
    return o;
  }
  var BG_V = "2";   /* 3D 배지 그림(assets/badge/<id>.webp)을 다시 만들면 올리기 — _tools/badge3d/ */
  function bgIcon(b) {   /* 84×72 에나멜 핀 */
    if (V3) {   /* 2026-12-26 "5.6의 힘으로 뱃지 업그레이드": 블렌더로 만든 3D 메달. 숫자도 그림 안에 있음 */
      var im = BASE + "badge/" + b.id + ".webp?v=" + BG_V;
      return '<span class="bdg bx b3' + (b.on ? ' on' : '') + (b.on && (b.lv || 0) >= 3 ? ' b3h' : '') + '" style="--im:url(\'' + im + '\')"><img class="bdg-s" src="' + im + '" alt="" width="76" height="76" decoding="async" draggable="false"></span>';
    }
    var on = !!b.on, u = "bx" + (++bgUid), sh = b.sh || "circle", lv = b.lv || 1, sp = !!b.sp, fx = on ? " " + (b.fx || "") + " " : " ", CY = 30;
    function has(k) { return fx.indexOf(" " + k + " ") >= 0; }
    var key = "D"; if (!sp && b.col) for (var k in BG_PAL) if (BG_PAL[k] === b.col) key = k;
    var c = on ? (sp ? (BG_EN[b.enk] || BG_EN.SP) : BG_EN[key]) : BG_OFF, hsh = 0; for (var i = 0; i < b.id.length; i++) hsh = (hsh * 31 + b.id.charCodeAt(i)) % 997;
    var R = sh === "circle" || sh === "scallop" ? 29 : 27.6, RI = R * 0.925, wire = on ? "url(#" + u + "w)" : "#CBC6C6";
    var s = '<svg class="bdg-s" viewBox="0 0 84 72" width="84" height="72" aria-hidden="true"><defs>' +
      '<linearGradient id="' + u + 'w" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".35" stop-color="#EFC452"/><stop offset=".6" stop-color="#B8860B"/><stop offset=".8" stop-color="#F7D774"/><stop offset="1" stop-color="#8A5A00"/></linearGradient>' +
      '<linearGradient id="' + u + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      (on && lv >= 3 ? '<linearGradient id="' + u + 'o" gradientUnits="userSpaceOnUse" x1="18" y1="6" x2="66" y2="54"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/>' +
        '<stop offset=".64" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/>' +
        '<animateTransform attributeName="gradientTransform" type="rotate" from="0 42 30" to="360 42 30" dur="' + (lv === 4 ? 7 : 10) + 's" repeatCount="indefinite"/></linearGradient>' : '') +
      '<clipPath id="' + u + 'c">' + bgSh(sh, RI, CY, "#000") + '</clipPath></defs>';
    if (on) {
      if (has("rays")) s += bgRaysFine(u, sp ? (b.spc || "#F3C94F") : c[1], CY);
      else if (has("rays")) s += '<polygon class="bdx-rays" points="' + bgPts(14, 38, 0, CY, 30.5) + '" fill="' + (sp ? (b.spc || "#F3C94F") : c[1]) + '" opacity=".9"/>';
      if (sp) s += bgWreath(wire, CY);
      else if (sp) s += '<g fill="' + wire + '" transform="translate(0 -2)">' + BG_LAU + '</g>';
      s += '<ellipse cx="42" cy="66.5" rx="19" ry="2.8" fill="#000" opacity="' + (sp ? .3 : .16) + '"/>' +
        '<g transform="translate(0 3)">' + bgSh(sh, R, CY, "#7A4E00") + '</g>';
    } else s += '<g transform="translate(0 2.6)">' + bgSh(sh, R, CY, "#D2CCCC") + '</g>';
    s += bgSh(sh, R, CY, on ? wire : "#DAD5D5") + bgSh(sh, RI, CY, c[0]) +
      '<g clip-path="url(#' + u + 'c)">' + (b.art === "loss" ? bgLoss(b, c, wire, on, sp) : bgFields(hsh % 6, Math.min(3, lv), c, CY, R, wire)) +
      (on ? '<ellipse cx="34" cy="' + (CY - 21) + '" rx="30" ry="17" fill="url(#' + u + 'g)"/>' : '') + '</g>' +
      (lv >= 3 ? bgSh(sh, RI * 0.9, CY, "none", ' stroke="' + wire + '" stroke-width="1.1" stroke-linejoin="round"') : '') +
      (on && lv >= 3 ? bgSh(sh, RI, CY, "url(#" + u + "o)", ' opacity="' + (lv === 4 ? .8 : .5) + '"') : '');
    var sc = sh === "circle" || sh === "scallop" ? 1.2 : 1.08, cy = CY + (b.sm != null ? -2 : 0) + (sh === "shield" ? -1.5 : sh === "pent" ? 1 : 0), ik = has("flame") ? " bdx-flame" : has("float") ? " bdx-float" : has("beat") ? " bdx-beat" : "";
    var IC = BG_IC[b.ic] || BG_IC.star, ink = !on ? "#F7F5F5" : sp ? (b.ink || "#17171C") : key === "Y" ? "#17171C" : "#FFF8E7";
    if (b.art !== "loss") s += '<g transform="translate(' + (42 - 12 * sc).toFixed(2) + ' ' + (cy - 12 * sc).toFixed(2) + ') scale(' + sc + ')"><g class="bdx-i' + ik + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<g fill="none" stroke="' + (on ? wire : "#C4BEBE") + '" stroke-width="4.3">' + IC + '</g>' +
      '<g fill="' + ink + '" fill-opacity="' + (on ? .5 : .6) + '" stroke="' + ink + '" stroke-width="2.1">' + IC + '</g></g></g>';
    if (has("shine")) s += '<g clip-path="url(#' + u + 'c)"><g transform="rotate(22 42 32)"><rect class="bdx-sh" x="-16" y="-20" width="11" height="110" fill="#fff" opacity=".5"/></g></g>';
    if (has("twinkle")) s += '<g transform="translate(63 -1) scale(.95)"><path class="bdg-spark" d="' + BG_SPK + '" fill="#FFE48A"/></g><g transform="translate(6 40) scale(.6)"><path class="bdg-spark s2" d="' + BG_SPK + '" fill="#fff"/></g>' +
      '<g transform="translate(14 2) scale(.45)"><path class="bdg-spark s3" d="' + BG_SPK + '" fill="#FFE48A"/></g>';
    s += '</svg>';
    var sm = b.sm != null ? '<span class="bdg-m' + (on ? '' : ' off') + '">' + b.sm + '</span>' : '';
    var ex = (has("pulse") ? '<span class="bdx-glow" aria-hidden="true"></span>' : '') + (has("spin") ? '<span class="bdx-ring" aria-hidden="true"></span>' : '');
    return '<span class="bdg bx' + ' bxl' + (on ? ' on' : '') + '" style="--bgc:' + bgRgb(on ? (sp ? (b.spc || "#F3C94F") : c[key === "D" || key === "N" ? 1 : 0]) : "#BBBBBB") + '">' + ex + s + sm + '</span>';
  }
  /* 감량 배지 그림 (2026-11-19 장동욱이 보내 준 에나멜 핀 참고 사진 느낌 — 작은 아이콘 대신 배지 가득 금선 그림):
     금선으로 나눈 내리막 언덕 두 칸 + 언덕을 따라 내려가는 굵은 금 화살표 + 금선 큰 숫자(kg). 명찰(bdg-m)은 안 씀 */
  function bgLoss(b, c, wire, on, sp) {
    var W = ' stroke="' + wire + '" stroke-width="1.5" stroke-linejoin="round"', n = String(b.artn), two = n.length > 1;
    var ink = !on ? "#F7F5F5" : sp ? (b.ink || "#FFF3D6") : "#FFF8E7";
    return '<path d="M8 15C24 15 30 31 44 36S66 42 78 43V70H8Z" fill="' + c[1] + '"' + W + '/>' +
      '<path d="M8 35C22 35 30 47 46 50S68 53 78 53V70H8Z" fill="' + c[2] + '"' + W + '/>' +
      '<text x="' + (two ? 53 : 55) + '" y="29" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="700" font-size="' + (two ? 21 : 25) + '"' + (two ? ' letter-spacing="-.6"' : '') +
        ' fill="' + ink + '" stroke="' + wire + '" stroke-width="1.5" paint-order="stroke" stroke-linejoin="round">' + n + '</text>' +
      '<g class="bdx-i" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<g stroke="' + wire + '" stroke-width="5"><path d="M17 23C28 24 32 37 44 42L57 46"/><path d="M49.5 49.5L58.5 46.5L55 38"/></g>' +
      '<g stroke="' + ink + '" stroke-width="2"><path d="M17 23C28 24 32 37 44 42L57 46"/><path d="M49.5 49.5L58.5 46.5L55 38"/></g></g>';
  }
  /* 감량 배지 주변 효과 다듬기 (2026-11-19 "주변 효과들 좀 더 다듬을 수 없나"): 뾰족한 색 톱니 → 가늘고 길이가 번갈아 나오는 빛살(바깥으로 옅어짐),
     뭉툭한 잎 → 줄기가 있는 가는 월계관. 빛 번짐·빛 링은 style.css .bxl */
  function bgRaysFine(u, col, CY) {
    var o = '<defs><radialGradient id="' + u + 'r" gradientUnits="userSpaceOnUse" cx="42" cy="' + CY + '" r="41"><stop offset=".62" stop-color="' + col + '" stop-opacity=".95"/><stop offset=".82" stop-color="' + col + '" stop-opacity=".45"/>' +
      '<stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient></defs><g class="bdx-rays" fill="url(#' + u + 'r)">';
    for (var i = 0; i < 24; i++) {
      var q = i * Math.PI / 12, L = i % 2 ? 35 : 41, w = i % 2 ? .045 : .06;
      o += '<polygon points="' + (42 + 24 * Math.cos(q - w * 1.6)).toFixed(1) + ',' + (CY + 24 * Math.sin(q - w * 1.6)).toFixed(1) + ' ' + (42 + L * Math.cos(q)).toFixed(1) + ',' + (CY + L * Math.sin(q)).toFixed(1) + ' ' +
        (42 + 24 * Math.cos(q + w * 1.6)).toFixed(1) + ',' + (CY + 24 * Math.sin(q + w * 1.6)).toFixed(1) + '"/>';
    }
    return o + '</g>';
  }
  function bgWreath(wire, CY) {
    var o = '<g fill="' + wire + '">', R = 34.5;
    [-1, 1].forEach(function (sd) {
      o += '<path d="M' + (42 + sd * R * Math.sin(.42)).toFixed(1) + ' ' + (CY + R * Math.cos(.42)).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 ' + (sd < 0 ? 1 : 0) + ' ' + (42 + sd * R * Math.sin(2.5)).toFixed(1) + ' ' + (CY + R * Math.cos(2.5)).toFixed(1) +
        '" fill="none" stroke="' + wire + '" stroke-width=".9" stroke-linecap="round"/>';
      for (var i = 0; i < 8; i++) {
        var a = .5 + i * .27, x = 42 + sd * R * Math.sin(a), y = CY + R * Math.cos(a), out = i % 2 ? 1 : -1, sz = 1 - i * .035;
        var rot = (sd < 0 ? 1 : -1) * (a * 180 / Math.PI) + (sd < 0 ? 1 : -1) * out * 38 + 180;
        o += '<g transform="translate(' + (x + sd * out * 1.6 * Math.sin(a)).toFixed(1) + ' ' + (y + out * 1.6 * Math.cos(a)).toFixed(1) + ') rotate(' + rot.toFixed(0) + ')"><path d="M0 ' + (-4.6 * sz).toFixed(1) + 'C' + (2.3 * sz).toFixed(1) + ' -1.5 ' + (2 * sz).toFixed(1) + ' 2 0 ' + (4.2 * sz).toFixed(1) + 'C' + (-2 * sz).toFixed(1) + ' 2 ' + (-2.3 * sz).toFixed(1) + ' -1.5 0 ' + (-4.6 * sz).toFixed(1) + 'Z"/></g>';
      }
    });
    return o + '</g>';
  }
  function bpBadge() {   /* 전설 배지 "바프 완료": 바프 회원(journey.mode bodyprofile)만 보임. 선생님이 data.js journey.bpDone: "촬영 날짜" 넣으면 획득. 45개 수에는 안 셈 */
    var J = M.journey || {};
    if (!(BP || J.bpDone)) return null;
    var ok = function (x) { return typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x); }, dn = J.bpDone, ds = ok(dn) ? dn : ok(J.shoot) ? J.shoot : null;
    var dd = !dn && ds ? Math.ceil((jDate(ds) - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000) : -1;
    return { id: "bpdone", sp: true, cat: "grow", hint: dd >= 0 ? "D-" + dd : "촬영 완주", label: "바프 완료", ic: "camera", sh: "shield", lv: 4, col: ["#F6CF58", "#B97F06"], fx: "rays spin twinkle shine", sm: dn ? "완주" : null,
      on: dn ? (ds || ymd(new Date())) : null, shot: ds, how: "바디프로필 촬영을 마치면 선생님이 달아 드려요", desc: "바디프로필 촬영 완주. 끝까지 해낸 사람만 받는 전설 배지예요." };
  }
  function bpStrip() {
    var b = bpBadge(); if (!b) return "";
    var r = "아직", p;
    if (b.on) { p = b.on.split("-"); r = (+p[0]) + ". " + (+p[1]) + ". " + (+p[2]); }
    else if (b.shot) { var dd = Math.ceil((jDate(b.shot) - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000); if (dd >= 0) r = "D-" + dd; }
    return '<button type="button" class="bgx-sp' + (b.on ? ' on' : '') + '"><span class="bgx-sp-ic">' + bgIcon(b) + '</span><div><small>전설 배지</small><b>바프 완료</b><p>' +
      (b.on ? "촬영 완주 · 끝까지 해낸 사람만" : "촬영을 마치면 선생님이 달아 드려요") + '</p></div><em>' + r + '</em></button>';
  }

  /* ---- 나 탭 배지 칸 (한 칸) */
  function bgPct(b) { return b.on ? 1 : b.goal ? Math.min(1, (b.have || 0) / b.goal) : 0; }
  function bgSub(b) {
    if (b.on) return '<small>' + md(b.on) + '</small>';
    if (b.goal > 1) return '<small class="pg">' + (b.pre || "") + Math.min(b.have || 0, b.goal) + ' / ' + (b.pre || "") + b.goal + (b.unit === "%" || b.unit === "kg" ? b.unit : "") + '</small>';
    return '<small>' + esc(b.hint || "아직") + '</small>';
  }
  function bgNext(L) {   /* 아직 못 받은 것 중 제일 가까운 배지 */
    var c = L.filter(function (b) { return !b.on && b.goal; }).sort(function (x, y) { return bgPct(y) - bgPct(x) || x.goal - y.goal; });
    return c[0] || null;
  }
  function badgeSection(num) {
    var L = badgeList(), got = L.filter(function (b) { return b.on; }).length, nx = bgNext(L), top;
    if (nx) {
      var left = Math.round((nx.goal - Math.min(nx.have || 0, nx.goal)) * 10) / 10;
      top = '<div class="bgx-next"><span class="bgx-ic">' + bgIcon(nx) + '</span><div><b>다음 배지 · ' + esc(nx.label) + '</b><p>' + esc(nx.how) + '</p></div>' +
        '<em>' + (nx.pre ? nx.pre + nx.goal + '까지' : left + (nx.unit || "") + ' 남음') + '</em></div>';
    } else top = '<div class="bgx-next done"><b>배지를 전부 모았어요! 정말 대단해요</b></div>';
    var tabs = "", grids = "";
    BG_CAT.forEach(function (c) {
      var cl = []; L.forEach(function (b, i) { if (b.cat === c[0]) cl.push(i); });
      if (!cl.length) return;   /* 몸 변화(인바디)를 안 쓰는 회원은 탭 없음 */
      var cg = cl.filter(function (i) { return L[i].on; }).length, on = bgTab === c[0];
      tabs += '<button type="button" class="bgx-tab' + (on ? ' on' : '') + '" data-c="' + c[0] + '" role="tab" aria-selected="' + on + '">' + c[1] + ' <i>' + cg + '/' + cl.length + '</i></button>';
      grids += '<div class="bggrid" data-c="' + c[0] + '"' + (on ? '' : ' hidden') + '>' + cl.map(function (i) {
        var b = L[i];
        return '<button type="button" class="bgc' + (b.on ? ' on' : '') + '" data-i="' + i + '" aria-label="' + esc(b.label) + (b.on ? ' 받음' : ' 아직') + '">' + bgIcon(b) + '<b>' + esc(b.label) + '</b>' + bgSub(b) + '</button>';
      }).join("") + '</div>';
    });
    return '<section id="badges" class="g4" data-num="' + num + '">' + head("", "나의 배지", got + "개 받음", '<span class="more bg-cnt">전체 ' + L.length + '개</span>') +
      '<div class="panel bgx"><i class="bgx-bar" aria-label="모은 배지 ' + got + '개 / ' + L.length + '개"><em style="width:' + (got / L.length * 100).toFixed(1) + '%"></em></i>' + top +
      '<div class="bgx-tabs" role="tablist">' + tabs + '</div>' + grids +
      (COACH_MODE && !DEMO ? '<button type="button" class="bgx-reset">선생님만 보여요 · 이 회원님 배지 초기화</button>' : '') + '</div></section>';
  }
  function setupBadges() {
    var sec = document.getElementById("badges"); if (!sec) return;
    Array.prototype.forEach.call(sec.querySelectorAll(".bgc"), function (el) {
      el.addEventListener("click", function () {
        var b = badgeList()[+el.getAttribute("data-i")];
        if (!b) return;
        bgDetail(b);
      });
    });
    var rsb = sec.querySelector(".bgx-reset");
    if (rsb) rsb.addEventListener("click", function () {   /* 선생님: 배지 초기화 — 받은 배지를 비우고, 회원님 폰이 다음에 열 때 회원님이 한 일로 다시 계산 */
      if (!rsb.classList.contains("sure")) { rsb.classList.add("sure"); rsb.textContent = "한 번 더 누르면 받은 배지가 전부 지워져요"; setTimeout(function () { rsb.classList.remove("sure"); rsb.textContent = "선생님만 보여요 · 이 회원님 배지 초기화"; }, 3000); return; }
      var o = bgsObj(), t = Date.now();
      o.on = {}; o.rs = t; o.at = t;
      try { localStorage.setItem(BGS_LS, JSON.stringify(o)); } catch (e) {}
      rsb.disabled = true; rsb.textContent = "초기화하는 중…";
      rtPost({ a: "kv_set", k: "mw:" + SLUG + ":bg", v: { on: {}, m: o.m, x: o.x, fo: o.fo || 0, rs: t, at: t } }).then(function (j) {
        if (j && j.ok === false) throw new Error(j.error || "fail");
        attToast("배지를 초기화했어요 · 회원님이 한 일로 다시 계산돼요"); rerender();
      }).catch(function () { rsb.disabled = false; rsb.classList.remove("sure"); rsb.textContent = "실패했어요 · 다시 누르기"; });
    });
    var spb = sec.querySelector(".bgx-sp");
    if (spb) spb.addEventListener("click", function () {
      var b = bpBadge(), sv = spb.querySelector(".bdg-s"); if (!b) return;
      if (sv && b.on) { sv.classList.remove("flip"); void sv.getBoundingClientRect(); sv.classList.add("flip"); }
      attToast(b.on ? "바프 완료 — 정말 끝까지 해냈어요!" : b.how);
    });
    Array.prototype.forEach.call(sec.querySelectorAll(".bgx-tab"), function (el) {
      el.addEventListener("click", function () {
        bgTab = el.getAttribute("data-c");
        Array.prototype.forEach.call(sec.querySelectorAll(".bgx-tab"), function (t) { var on = t === el; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); });
        Array.prototype.forEach.call(sec.querySelectorAll(".bggrid"), function (g) { g.hidden = g.getAttribute("data-c") !== bgTab; });
      });
    });
  }
  /* 2026-11-17 장동욱 "확대했을 때 빛 효과 더 고급스럽게, 배지마다 고유 효과": 굵은 줄무늬 빛줄기 대신
     부드러운 후광 + 가는 빛살 두 겹(서로 반대로 천천히) + 배지 효과(BG_ST 3번째 값)마다 다른 연출
     flame 불티가 올라감 · twinkle 금빛 별 · spin 궤도를 도는 빛 · pulse 퍼지는 물결 · shine 빛이 스침 · float 떠오르는 빛망울 · beat 두근 물결 · rays 햇살 */
  function bgAura(b) {
    var fx = " " + (b.fx || "") + " ", h = '<div class="bxa" aria-hidden="true"><i class="bxa-halo"></i><i class="bxa-fine"></i><i class="bxa-fine b"></i>', i, q;
    function has(k) { return fx.indexOf(" " + k + " ") >= 0; }
    function rnd(n) { var x = Math.sin((b.id.length * 7 + n) * 12.9898) * 43758.5453; return x - Math.floor(x); }
    if (has("rays")) h += '<i class="bxa-sun"></i>';
    if (has("pulse")) for (i = 0; i < 3; i++) h += '<i class="bxa-rip" style="animation-delay:' + (i * 1.1) + 's"></i>';
    if (has("beat")) h += '<i class="bxa-beat"></i><i class="bxa-beat" style="animation-delay:.22s"></i>';
    if (has("spin")) h += '<i class="bxa-orb"><b></b></i><i class="bxa-orb o2"><b></b></i><i class="bxa-orb o3"><b></b></i>';
    if (has("shine")) h += '<i class="bxa-beam"></i>';
    if (has("flame")) for (i = 0; i < 14; i++) h += '<i class="bxa-ember" style="left:' + Math.round(rnd(i) * 150 - 75) + 'px;--dx:' + Math.round(rnd(i + 30) * 60 - 30) + 'px;width:' + (3 + Math.round(rnd(i + 60) * 4)) + 'px;animation-delay:' + (rnd(i + 90) * 2.6).toFixed(2) + 's;animation-duration:' + (2.2 + rnd(i + 120) * 1.6).toFixed(2) + 's"></i>';
    if (has("float")) for (i = 0; i < 9; i++) h += '<i class="bxa-bok" style="left:' + Math.round(rnd(i) * 240 - 120) + 'px;width:' + (10 + Math.round(rnd(i + 20) * 22)) + 'px;animation-delay:' + (rnd(i + 40) * 4).toFixed(2) + 's;animation-duration:' + (4 + rnd(i + 70) * 3).toFixed(2) + 's"></i>';
    if (has("twinkle")) for (i = 0; i < 10; i++) { q = (i / 10 + rnd(i) * .08) * Math.PI * 2; var rr = 95 + rnd(i + 11) * 70, sz = 10 + Math.round(rnd(i + 22) * 12);
      h += '<svg class="bxa-star" viewBox="0 0 14 14" style="left:' + Math.round(Math.cos(q) * rr - sz / 2) + 'px;top:' + Math.round(Math.sin(q) * rr - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + (rnd(i + 33) * 2.4).toFixed(2) + 's"><path d="' + BG_SPK + '"/></svg>'; }
    return h + '</div>';
  }
  /* 2026-12-26 "애플 피트니스 뱃지처럼 터치하고 상하좌우 움직이게": 뱃지 창이 뜨면 그림 자리에 진짜 3D 모델(assets/badge/<id>.glb)을 올림. 뷰어는 처음 열 때만 받음(assets/badge3d.js, 원본 _src/badge3d.js). 못 불러오면 그림 그대로 */
  var B3_P = null;
  function b3Lib() {
    if (!B3_P) B3_P = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = BASE + "badge3d.js?v=" + BG_V; s.onload = function () { window.Badge3D ? ok(window.Badge3D) : no(); }; s.onerror = function () { B3_P = null; s.remove(); no(); }; document.head.appendChild(s); });
    return B3_P;
  }
  function b3Stage(box, b, wait) {   /* wait = 그림이 제자리에 온 뒤(ms) */
    if (!V3) return;
    var im = box.querySelector(".bxp-medal img"), card = box.querySelector(".bxp-card"), md = box.querySelector(".bxp-medal"), h = null, gone = false, p = b.on ? b.on.split("-") : null, solo = !/·/.test(M.name || "");
    if (!im || !card) return;
    box.b3Close = function () { gone = true; if (h) setTimeout(function () { h.close(); }, 330); };
    var back = [{ t: "JANG KAREDO", y: 128, z: 44, w: 700, m: 380 }, { t: M.name || "", y: 248, z: solo ? 124 : 78, w: 800, m: 530 }, { t: b.label, y: 374, z: 74, w: 700, m: 520 }, { t: p ? p[0] + ". " + (+p[1]) + ". " + (+p[2]) : "도전 중", y: 480, z: 60, w: 700, m: 400 }];
    var t0 = Date.now();
    b3Lib().then(function (B) { return new Promise(function (r) { setTimeout(function () { r(B); }, Math.max(0, wait - (Date.now() - t0))); }); }).then(function (B) {
      if (gone) return null;
      return B.open({ url: BASE + "badge/" + b.id + ".glb?v=" + BG_V, on: !!b.on, back: back, img: im, card: card, gone: function () { return gone || !box.isConnected; },
        ready: function () { md.classList.add("b3on"); var n = 0; try { n = +localStorage.getItem("ptnote:b3hint") || 0; } catch (e) {} if (n < 4) { var t = document.createElement("span"); t.className = "b3-hint"; t.textContent = "손가락으로 돌려 보세요"; card.appendChild(t); } },
        touched: function () { var t = card.querySelector(".b3-hint"); if (!t || t.off) return; t.off = 1; t.classList.add("out"); try { localStorage.setItem("ptnote:b3hint", (+localStorage.getItem("ptnote:b3hint") || 0) + 1); } catch (e) {} } });
    }).then(function (x) { h = x; if (gone && h) h.close(); if (h) box.b3 = h; }).catch(function () {});
  }
  function bgAuraPos(box) {   /* 후광을 메달 한가운데에 맞춤 */
    var a = box.querySelector(".bxa"), c = box.querySelector(".bxp-card"); if (!a || !c) return;
    a.style.left = (c.offsetLeft + c.offsetWidth / 2) + "px"; a.style.top = (c.offsetTop - 42) + "px";
  }
  function bgDetail(b) {   /* 배지를 누르면 크게 보여 주는 창: 받은 날 · 설명 · 받는 방법 · (아직이면) 진행 막대 */
    var old = document.querySelector(".bgpop-wrap.dt"); if (old && old.b3Close) old.b3Close(); if (old && old.parentNode) old.parentNode.removeChild(old);
    var p = b.on ? b.on.split("-") : null, box = document.createElement("div"), pg = "";
    if (!b.on && b.goal > 1) { var hv = Math.min(b.have || 0, b.goal), u2 = b.unit || "";
      pg = '<div class="bxp-bar"><div><span>지금까지</span><b>' + (b.pre || "") + hv + u2 + ' / ' + (b.pre || "") + b.goal + u2 + '</b></div><i><em style="width:' + (hv / b.goal * 100).toFixed(1) + '%"></em></i></div>'; }
    box.className = "bgpop-wrap bxp dt" + (b.sp && b.on ? " sp" : "") + (b.on ? "" : " off");
    if (b.on && b.col && !b.sp && b.col !== BG_PAL.D) box.style.setProperty("--bgc", bgRgb(b.col[0]));
    box.innerHTML = (b.on ? bgAura(b) : '') +
      '<div class="bxp-card" role="dialog" aria-modal="true" aria-labelledby="bxdT"><div class="bxp-medal">' + bgIcon(b) + '</div>' +
      '<small class="bxp-k">' + (b.sp ? '전설 배지' : (BG_CAT.filter(function (c) { return c[0] === b.cat; })[0] || ["", "배지"])[1] + ' 배지') + '</small><h3 id="bxdT">' + esc(b.label) + '</h3>' +
      '<span class="bxd-when' + (b.on ? ' on' : '') + '">' + (p ? (+p[0]) + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일에 받았어요' : '아직 못 받았어요') + '</span>' +
      (b.on ? '<p>' + esc(b.desc) + '</p>' : '') +
      '<div class="bxd-how"><small>받는 방법</small><b>' + esc(b.how) + '</b></div>' + pg +
      '<button type="button" class="bxp-go">확인</button></div>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); });
    function close() { box.classList.remove("in"); if (box.b3Close) box.b3Close(); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 260); }
    b3Stage(box, b, 620);
    box.querySelector(".bxp-go").addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    bgAuraPos(box);
  }
  function bgBest(n) {   /* 대표 배지: 받은 것 중 높은 순(전설 → 단계 높은 순 → 최근)으로 n개 — 홈 맨 위 */
    var L; try { L = badgeList().filter(function (b) { return b.on; }); } catch (e) { return []; }
    L.sort(function (x, y) { return (y.sp ? 1 : 0) - (x.sp ? 1 : 0) || (y.lv || 0) - (x.lv || 0) || (y.on > x.on ? 1 : y.on < x.on ? -1 : 0) || (y.goal || 0) - (x.goal || 0); });
    return L.slice(0, n || 1);
  }
  /* ===== 배지 케이스 (2026-11-20 장동욱 "홈 뱃지 3개 시스템 리메이크 — 작은 6각형 뱃지 케이스, 누르면 확대, 중앙은 무조건 제일 높은 등급, 나머지는 빼고 넣고")
     홈 맨 위 오른쪽 작은 6각형 케이스(.hbcase) = 가운데 1칸(bgBest 1등 고정) + 둘레 6칸(BGS.show, 회원님이 고름 — 정한 적 없으면 그다음 높은 배지로 채움)
     누르면 크게(bcOpen) → 둘레 칸 누르고 아래 받은 배지에서 골라 넣기 / "빼기". 저장 BGS.show·BGS.sst(바꾼 시각) → 창고 mw:<주소>:bg 같이 */
  function bcData() {
    var L; try { L = badgeList().filter(function (b) { return b.on; }); } catch (e) { L = []; }
    L.sort(function (x, y) { return (y.sp ? 1 : 0) - (x.sp ? 1 : 0) || (y.lv || 0) - (x.lv || 0) || (y.on > x.on ? 1 : y.on < x.on ? -1 : 0) || (y.goal || 0) - (x.goal || 0); });
    var c = L[0] || null, by = {}, o = bgsObj(), used = {}, slots = [];
    L.forEach(function (b) { by[b.id] = b; });
    var src = Array.isArray(o.show) ? o.show : L.slice(1, 7).map(function (b) { return b.id; });
    for (var i = 0; i < 6; i++) {
      var id = src[i], b = id && by[id];
      if (b && b !== c && !used[id]) { used[id] = 1; slots.push(b); } else slots.push(null);
    }
    return { c: c, s: slots, all: L };
  }
  function bcSave(slots) {
    var o = bgsObj(); o.show = slots.map(function (b) { return b ? b.id : null; }); o.sst = Date.now();
    bgsSave(!COACH_MODE);
  }
  var BC_POS = [[-.5, -1], [.5, -1], [1, 0], [.5, 1], [-.5, 1], [-1, 0]];   /* 둘레 6칸: 왼위·오위·오른쪽·오아래·왼아래·왼쪽 (세로 뾰족 육각형 벌집) */
  function bcHtml(d, W, big, sel) {
    var H = W * 1.1547, g = W * .06, Wd = W + g, Hd = H * .75 + g * .87, CW = W * 3.6, CH = W * 3.12, cx = CW / 2, cy = CH / 2, sc = (W * .98 / 84).toFixed(3);   /* 2026-11-20 3차: 정육각형 케이스(세로 = 가로×0.866, 너무 길다), 칸 사이 0.06칸, 배지 칸의 98% */
    function cell(b, k, dx, dy) {
      var tag = big ? "button" : "span", x = (cx + dx * Wd - W / 2).toFixed(1), y = (cy + dy * Hd - H / 2).toFixed(1);
      return '<' + tag + (big ? ' type="button" data-bc="' + k + '"' : '') + ' class="bc-cell' + (k === "c" ? " c" : "") + (b ? "" : " e") + (sel === k ? " sel" : "") + (b && b.sp ? " sp" : "") +
        '" style="left:' + x + 'px;top:' + y + 'px;width:' + W.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px"' + (big && b ? ' aria-label="' + esc(b.label) + '"' : big ? ' aria-label="빈 칸 — 눌러서 배지 넣기"' : '') + '>' +
        (b ? '<span class="bc-ic" style="transform:scale(' + sc + ')">' + bgIcon(b) + '</span>' : (big ? '<i>+</i>' : '')) + '</' + tag + '>';
    }
    var h = '<div class="bcase' + (big ? ' big' : '') + '" style="width:' + CW.toFixed(1) + 'px;height:' + CH.toFixed(1) + 'px">';
    h += cell(d.c, "c", 0, 0);
    BC_POS.forEach(function (p, i) { h += cell(d.s[i], String(i), p[0], p[1]); });
    return h + '</div>';
  }
  function bgHomeChip() {   /* 홈 맨 위 오른쪽 작은 케이스 */
    var d = bcData();
    return '<button type="button" class="hbcase" data-bcopen aria-label="내 배지 케이스 열기' + (d.c ? ' — 대표 ' + esc(d.c.label) : '') + '">' + bcHtml(d, 22, false) + '</button>';
  }
  function bcOpen() {   /* 2026-11-20 2차: 한 번 누르면 그 배지 이름·받은 날, 꾹 눌러야 넣고 빼는 창(.bc-sheet) */
    if (document.querySelector(".bcwrap")) return;
    var box = document.createElement("div"), sel = null, info = null, lpT = 0, lpXY = null, lpDone = false;
    box.className = "bcwrap";
    function draw() {
      var d = bcData(), h = '<div class="bc-card" role="dialog" aria-modal="true" aria-label="내 배지 케이스">' +
        '<div class="bc-top"><div><small>JANG KAREDO · BADGE CASE</small><b>내 배지 케이스</b></div><button type="button" class="bc-x" data-bcx aria-label="닫기">×</button></div>' +
        '<div class="bc-stage">' + bcHtml(d, 72, true, sel) + '</div>';
      var ib = info === "c" ? d.c : info !== null ? d.s[+info] : null;
      if (ib) h += '<div class="bc-cname"><span>' + (info === "c" ? "👑 대표" : (+info + 1) + "번 칸") + '</span><b>' + esc(ib.label) + '</b>' + (ib.on && ib.on !== "?" ? '<i>' + ib.on.slice(2).replace(/-/g, ".") + ' 받음</i>' : '') + '</div>';
      else if (info !== null && info !== "c") h += '<div class="bc-cname"><span>' + (+info + 1) + '번 칸</span><b>비어 있어요</b></div>';
      else if (d.c) h += '<div class="bc-cname"><span>👑 대표</span><b>' + esc(d.c.label) + '</b></div>';
      h += '<ul class="bc-how"><li><b>👑 가운데</b>는 받은 배지 중 제일 높은 배지가 자동으로 들어가요</li>' +
        '<li><b>👆 한 번 누르면</b> 그 배지 이름을 볼 수 있어요</li><li><b>✋ 둘레 칸을 꾹 누르면</b> 배지를 넣고 뺄 수 있어요</li></ul>' +
        '<a class="bc-all" href="#goal-badges" data-bcx>배지 전체 보기 ›</a></div>';
      if (sel !== null) {
        var cur = d.s[+sel], pick = d.all.filter(function (b) { return b !== d.c; });
        h += '<div class="bc-sheet" role="dialog" aria-label="배지 바꾸기"><div class="bc-ph"><b>' + (+sel + 1) + '번 칸' + (cur ? ' · ' + esc(cur.label) : ' · 비어 있어요') + '</b>' +
          (cur ? '<button type="button" class="bc-out" data-bcout>빼기</button>' : '') + '<button type="button" class="bc-sx" data-bcsx aria-label="닫기">×</button></div>' +
          '<p class="bc-sub">넣고 싶은 배지를 눌러요 · 다른 칸에 있던 배지는 자리가 바뀌어요</p>';
        if (!pick.length) h += '<p class="bc-sub">넣을 수 있는 배지가 아직 없어요. 배지를 더 모아 봐요!</p>';
        else h += '<div class="bc-grid">' + pick.map(function (b) {
          var at = d.s.indexOf(b);
          return '<button type="button" class="bc-pb' + (b === cur ? ' on' : '') + '" data-bcput="' + b.id + '"><span class="bc-pi">' + bgIcon(b) + '</span><i>' + esc(b.label) + '</i>' +
            (at >= 0 && b !== cur ? '<em>' + (at + 1) + '번 칸</em>' : '') + '</button>';
        }).join("") + '</div>';
        h += '</div>';
      }
      box.innerHTML = h; box.classList.toggle("sheet", sel !== null);
    }
    function close() { box.classList.remove("in"); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 220); if (/^#?(home)?$/.test(location.hash)) rerender(); }
    function lpClear() { clearTimeout(lpT); lpT = 0; }
    box.addEventListener("pointerdown", function (e) {
      var t = e.target.closest("[data-bc]"); if (!t || sel !== null) return;
      var k = t.getAttribute("data-bc"); lpDone = false; lpXY = [e.clientX, e.clientY]; lpClear();
      t.classList.add("press");
      lpT = setTimeout(function () {
        lpT = 0; t.classList.remove("press");
        if (k === "c") { info = "c"; lpDone = true; draw(); attToast("가운데는 제일 높은 배지 자리예요"); return; }
        lpDone = true; sel = k; info = k; try { navigator.vibrate && navigator.vibrate(15); } catch (e2) {} draw();
      }, 450);
    });
    box.addEventListener("pointermove", function (e) { if (lpT && lpXY && Math.abs(e.clientX - lpXY[0]) + Math.abs(e.clientY - lpXY[1]) > 10) { lpClear(); var p = box.querySelector(".bc-cell.press"); if (p) p.classList.remove("press"); } });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { box.addEventListener(ev, function () { lpClear(); var p = box.querySelector(".bc-cell.press"); if (p) p.classList.remove("press"); }); });
    box.addEventListener("contextmenu", function (e) { if (e.target.closest("[data-bc]")) e.preventDefault(); });
    box.addEventListener("click", function (e) {
      if (e.target === box) { if (sel !== null) { sel = null; draw(); } else close(); return; }
      if (e.target.closest("[data-bcx]")) { close(); return; }
      if (e.target.closest("[data-bcsx]")) { sel = null; draw(); return; }
      var d = bcData(), t;
      if ((t = e.target.closest("[data-bc]"))) {
        if (lpDone) { lpDone = false; return; }   /* 꾹 누른 뒤 손 뗄 때 click은 무시 */
        if (sel !== null) { sel = null; draw(); return; }
        var k = t.getAttribute("data-bc"); info = info === k ? null : k; draw();
        if (k !== "c" && !d.s[+k]) attToast("빈 칸이에요 · 꾹 누르면 배지를 넣을 수 있어요");
        return;
      }
      if (sel !== null && !e.target.closest(".bc-sheet")) { sel = null; draw(); return; }
      if (e.target.closest("[data-bcout]") && sel !== null) { d.s[+sel] = null; bcSave(d.s); sel = null; draw(); attToast("배지를 뺐어요"); return; }
      if ((t = e.target.closest("[data-bcput]")) && sel !== null) {
        var id = t.getAttribute("data-bcput"), b = d.all.filter(function (x) { return x.id === id; })[0]; if (!b) return;
        var at = d.s.indexOf(b), cur = d.s[+sel];
        if (at >= 0) d.s[at] = cur || null;   /* 다른 칸에 있던 배지면 자리 바꾸기 */
        d.s[+sel] = b; bcSave(d.s); info = sel; sel = null; draw(); attToast("배지를 넣었어요");
      }
    });
    draw(); document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); });
  }
  document.addEventListener("click", function (e) { var t = e.target.closest("[data-bcopen]"); if (!t) return; e.preventDefault(); bcOpen(); });
  var bgReady = false;
  function badgeCheck() {   /* 새로 받은 배지가 있으면 팝업 한 번 */
    bgReady = true;
    if (DEMO || COACH_MODE) return;
    if (TOUR_ON || TOUR_WANT || WN_WANT || document.querySelector(".npop-wrap, .bgpop-wrap, .ibsheet, .tour")) { setTimeout(badgeCheck, 6500); return; }
    var L = badgeList(), seen = lsArr(BG_SEEN);
    var fresh = L.filter(function (b) { return b.on && seen.indexOf(b.id) < 0; });
    if (!fresh.length) return;
    lsAdd(BG_SEEN, fresh.map(function (b) { return b.id; }));
    fresh.sort(function (x, y) { return (y.sp ? 1 : 0) - (x.sp ? 1 : 0) || (y.lv || 0) - (x.lv || 0) || (y.on > x.on ? 1 : y.on < x.on ? -1 : 0) || (y.goal || 0) - (x.goal || 0); });
    showBadgePop(fresh[0], fresh.length - 1, L);
  }
  function showBadgePop(b, extra, L) {
    pumpCheer("badge");
    var got = L.filter(function (x) { return x.on; }).length, prev = Math.max(0, got - 1 - extra), conf = "", pal = ["#FFE48A", "#E4B544", "#FFFFFF", "#E1141E", "#FFF4C2"];
    for (var i = 0; i < 22; i++) {
      conf += '<i style="left:' + (3 + (i * 37) % 94) + '%;background:' + pal[i % 5] + ';animation-delay:' + (0.9 + (i * 0.11) % 1.5).toFixed(2) + 's;animation-duration:' + (2.4 + (i % 4) * 0.4).toFixed(2) + 's' +
        (i % 3 === 0 ? ';border-radius:50%;width:7px;height:7px' : '') + '"></i>';
    }
    var nx = bgNext(L), box = document.createElement("div");
    box.className = "bgpop-wrap bxp" + (b.sp ? " sp" : "");
    if (b.col && b.col !== BG_PAL.D) box.style.setProperty("--bgc", bgRgb(b.col[1]));
    box.innerHTML = bgAura(b) + '<div class="bxp-flash" aria-hidden="true"></div><div class="bgpop-conf" aria-hidden="true">' + conf + '</div>' +
      '<div class="bxp-card" role="dialog" aria-modal="true" aria-labelledby="bxpT"><div class="bxp-medal">' + bgIcon(b) + '</div>' +
      '<small class="bxp-k">' + (b.sp ? '전설 배지 획득!' : '새 배지 획득!') + '</small><h3 id="bxpT">' + esc(b.label) + '</h3>' +
      '<p>' + esc(b.desc) + (extra > 0 ? '<br><em>외 ' + extra + '개도 함께 받았어요</em>' : '') + '</p>' +
      '<div class="bxp-bar"><div><span>모은 배지</span><b><span class="bxp-n">' + prev + '</span> / ' + L.length + '</b></div><i><em style="width:' + (prev / L.length * 100).toFixed(1) + '%" data-to="' + (got / L.length * 100).toFixed(1) + '"></em></i>' +
      (nx ? '<small>다음 목표 · <b>' + esc(nx.label) + '</b></small>' : '') + '</div>' +
      '<a class="bxp-go" href="#goal-badges">내 배지 보러 가기</a><button type="button" class="bxp-x">닫기</button></div>';
    document.body.appendChild(box);
    bgAuraPos(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); });
    var em = box.querySelector(".bxp-bar em"), nEl = box.querySelector(".bxp-n");
    setTimeout(function () {
      em.style.width = em.getAttribute("data-to") + "%";
      if (got <= prev) return;
      var n = prev, iv = setInterval(function () { n++; nEl.textContent = n; if (n >= got) clearInterval(iv); }, Math.max(40, 600 / (got - prev)));
    }, 1350);
    function close() { box.classList.remove("in"); if (box.b3Close) box.b3Close(); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 320); }
    b3Stage(box, b, 1300);
    box.querySelector(".bxp-x").addEventListener("click", close);
    box.querySelector(".bxp-go").addEventListener("click", function () { close(); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
  }

  /* ---- 근육 지도 */
  var MG = [["chest", "가슴"], ["back", "등"], ["shoulder", "어깨"], ["arm", "팔"], ["core", "복근"], ["thigh", "허벅지"], ["glute", "엉덩이"], ["calf", "종아리"]];
  var MG_KO = {}; MG.forEach(function (g) { MG_KO[g[0]] = g[1]; });
  var MG_RULES = [   /* 종목 이름 → 부위 (위에서부터 처음 맞는 것) */
    [/백\s?익스텐션/, ["glute", "thigh"]],   /* 2026-12-17 장동욱 "주동근 햄스트링 대둔근" */
    [/레그\s?컬/, ["thigh"]],
    [/RDL|데드리프트|굿모닝/i, ["thigh", "glute"]],
    [/레그\s?익스텐션|시시\s?스쿼트/, ["thigh"]],
    [/카프|종아리/, ["calf"]],
    [/스쿼트|레그\s?프레스|핵\s?프레스|런지|스텝\s?업/, ["thigh", "glute"]],
    [/이너\s?타이|어덕/, ["thigh"]],
    [/아웃\s?타이|힙|글루트|브릿지|어브덕/, ["glute"]],
    [/페이스\s?풀|리버스\s?펙덱|리버스\s?플라이|리어\s?델트/, ["shoulder"]],
    [/레터럴|숄더|바이킹|넥\s?프레스|밀리터리|프론트\s?레이즈|업라이트/, ["shoulder"]],
    [/슈러그|풀다운|로우|풀업|친업|턱걸이|풀오버/, ["back"]],
    [/푸[쉬시]\s?다운|익스텐션|딥스|킥백|컬/, ["arm"]],
    [/플랭크|크런치|복근|코어|레그\s?레이즈|싯업|AB/i, ["core"]],
    [/펙덱|플라이|체스트|벤치|프레스|푸[쉬시]\s?업/, ["chest"]]
  ];
  var MG_PART = [[/가슴/, ["chest"]], [/등/, ["back"]], [/어깨/, ["shoulder"]], [/팔|삼두|이두/, ["arm"]], [/하체/, ["thigh", "glute"]], [/엉덩이|힙/, ["glute"]], [/복근|코어/, ["core"]]];
  function dayGroups(d) {
    var out = {};
    if (!d || d.rest || d.pick || d.cardio_only) return [];
    (d.items || []).forEach(function (it) {
      var n = it.name || "";
      for (var i = 0; i < MG_RULES.length; i++) if (MG_RULES[i][0].test(n)) { MG_RULES[i][1].forEach(function (g) { out[g] = 1; }); break; }
    });
    if (!Object.keys(out).length) MG_PART.forEach(function (r) { if (r[0].test(d.part || "")) r[1].forEach(function (g) { out[g] = 1; }); });
    return Object.keys(out);
  }
  function dayOfDate(k, sorted) {   /* 그날 한 루틴 (요일 / 순환은 그 전까지 출석 수로 DAY 순서) */
    if (ROT) {
      var n = rotDays().length; if (!n) return null;
      var since = M.routine.rotation_start || "2000-01-01";
      var before = sorted.filter(function (x) { return x >= since && x < k; }).length;
      return rotDays()[before % n];
    }
    var p = k.split("-");
    return dayAt(new Date(+p[0], +p[1] - 1, +p[2]));
  }
  function muscleCounts(ym) {
    var a = attLoad().slice().sort(), cnt = {}, days = 0, L = (LG && LG.d) || {};
    MG.forEach(function (g) { cnt[g[0]] = 0; });
    var ks = a.slice(); Object.keys(L).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); });
    ks.forEach(function (k) {
      if (k.slice(0, 7) !== ym) return;
      days++;
      /* 2026-11-14: 그날 ✓한 종목이 있으면 그 종목들로, 없으면 그날 루틴 전체로 */
      var g0 = L[k] && L[k].length ? dayGroups({ items: L[k].map(function (x) { return { name: x[0] }; }) }) : dayGroups(dayOfDate(k, a));
      g0.forEach(function (g) { cnt[g]++; });
    });
    return { cnt: cnt, days: days };
  }
  function routineGroups() {
    var out = {};
    ((M.routine && M.routine.days) || []).forEach(function (d) { dayGroups(d).forEach(function (g) { out[g] = 1; }); });
    return out;
  }
  function mgLevel(n) { return n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; }
  function mmFigure(cnt, alt) {
    var sx = M.sex === "F" ? "F" : "M", src = BASE + "muscle/" + sx + "/";
    /* 2026-11-18 다크모드: 하얀 바탕 그림(base.png) + 다크용(base-dark.png, _tools/make_musclemap_dark.py) 둘 다 넣고 CSS가 하나만 보여 줌 */
    return '<div class="mm-fig"><img class="mm-lt" src="' + src + 'base.png" alt="' + esc(alt) + '"><img class="mm-dk" src="' + src + 'base-dark.png" alt="" loading="lazy">' +
      MG.map(function (g) {
        var lv = mgLevel(cnt[g[0]]);
        return lv ? '<img class="mm-l" src="' + src + g[0] + '.png" alt="" style="opacity:' + [0, 0.4, 0.72, 1][lv] + '">' : '';
      }).join("") + '</div>';
  }
  function mgTop(cnt) {
    return MG.filter(function (g) { return cnt[g[0]] > 0; })
      .sort(function (x, y) { return cnt[y[0]] - cnt[x[0]]; }).map(function (g) { return { k: g[0], name: g[1], n: cnt[g[0]] }; });
  }
  function mgWhite(cnt) {   /* 루틴엔 있는데 이번 달 아직 안 칠해진 부위 */
    var rg = routineGroups();
    return MG.filter(function (g) { return rg[g[0]] && !cnt[g[0]]; }).map(function (g) { return g[1]; });
  }
  var mmWhich = "cur";
  function muscleBody() {
    var now = new Date(), ym = mmWhich === "prev" ? ymAdd(ymOf(now), -1) : ymOf(now), mo = +ym.slice(5);
    var r = muscleCounts(ym), top = mgTop(r.cnt), white = mgWhite(r.cnt);
    var alt = mo + "월 근육 지도: " + (top.length ? top.map(function (t) { return t.name + " " + t.n + "회"; }).join(", ") : "아직 색칠된 곳 없음");
    var h = '<div class="mm-card">' + mmFigure(r.cnt, alt) + (r.days ? '' : '<p class="mm-empty">' + (mmWhich === "prev" ? '이 달엔 출석 기록이 없어요' : '출석하면 그날 루틴 부위가<br>하나씩 색칠돼요') + '</p>') +
      '<div class="mm-leg"><span><i class="l0"></i>안 함</span><span><i class="l1"></i>1~2회</span><span><i class="l2"></i>3~4회</span><span><i class="l3"></i>5회 이상</span></div></div>';
    if (top.length) {
      h += '<div class="mm-top"><b>' + (mmWhich === "prev" ? mo + '월에' : '이번 달') + ' 제일 많이 한 부위</b><div>' + top.slice(0, 3).map(function (t, i) {
        return '<span class="' + (i ? '' : 'first') + '"><small>' + (i + 1) + '위</small><b>' + t.name + '</b><em>' + t.n + '회</em></span>';
      }).join("") + '</div></div>';
    }
    if (r.days && white.length) h += '<div class="mm-tip"><span aria-hidden="true">!</span><div><b>아직 하얀 곳 · ' + white.slice(0, 2).join(" · ") + '</b><small>루틴에 있는 부위예요. 그 요일에 나와서 채워 봐요!</small></div></div>';
    else if (r.days) h += '<div class="mm-tip ok"><span aria-hidden="true">★</span><div><b>루틴 부위를 다 칠했어요!</b><small>이 기세 그대로 다음 달도 채워 봐요</small></div></div>';
    return h;
  }
  function muscleSection(num) {
    var now = new Date(), st = startDate(), prevYm = ymAdd(ymOf(now), -1);
    var canPrev = st && ymOf(st) <= prevYm;
    if (!canPrev) mmWhich = "cur";
    return '<section id="muscle" data-num="' + num + '">' + head(num, "이번 달 근육 지도", "✓한 종목 · 출석한 날 부위가 칠해져요", '<a class="more" href="#report">' + (now.getMonth() + 1) + '월 리포트</a>') +
      '<div class="panel mmap"><div class="mm-seg" role="group" aria-label="달 고르기">' +
      '<button type="button" data-m="cur" aria-pressed="' + (mmWhich === "cur") + '">이번 달 ' + (now.getMonth() + 1) + '월</button>' +
      '<button type="button" data-m="prev" aria-pressed="' + (mmWhich === "prev") + '"' + (canPrev ? '' : ' disabled') + '>지난달 ' + (+prevYm.slice(5)) + '월</button></div>' +
      '<div class="mm-body">' + muscleBody() + '</div></div></section>';
  }
  function muscleInner() {   /* 기록 탭 '운동 기록' 칸의 근육 지도 칸 (2026-11-27) */
    var now = new Date(), st = startDate(), prevYm = ymAdd(ymOf(now), -1), canPrev = st && ymOf(st) <= prevYm;
    if (!canPrev) mmWhich = "cur";
    return '<div class="mm-seg" role="group" aria-label="달 고르기">' +
      '<button type="button" data-m="cur" aria-pressed="' + (mmWhich === "cur") + '">이번 달 ' + (now.getMonth() + 1) + '월</button>' +
      '<button type="button" data-m="prev" aria-pressed="' + (mmWhich === "prev") + '"' + (canPrev ? '' : ' disabled') + '>지난달 ' + (+prevYm.slice(5)) + '월</button></div>' +
      '<div class="mm-body">' + muscleBody() + '</div>';
  }
  var LG_TAB = "today";
  function setupLgTabs() {
    Array.prototype.forEach.call(document.querySelectorAll(".lg-seg button"), function (b) {
      b.addEventListener("click", function () {
        LG_TAB = b.getAttribute("data-lt");
        Array.prototype.forEach.call(document.querySelectorAll(".lg-seg button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        Array.prototype.forEach.call(document.querySelectorAll(".lg-pane"), function (p) { p.hidden = p.getAttribute("data-lp") !== LG_TAB; });
        var sb = document.querySelector(".lgwork .head p");
        if (sb) sb.textContent = LG_TAB === "grow" ? "✓한 무게로 자동으로 채워져요" : LG_TAB === "mus" ? "✓한 종목 · 출석한 날 부위가 칠해져요" : (sb.getAttribute("data-t") || sb.textContent);
      });
    });
    var sb0 = document.querySelector(".lgwork .head p"); if (sb0 && LG_TAB === "today") sb0.setAttribute("data-t", sb0.textContent);
  }
  function setupMuscle() {
    Array.prototype.forEach.call(document.querySelectorAll(".mm-seg button"), function (b) {
      b.addEventListener("click", function () {
        mmWhich = b.getAttribute("data-m");
        Array.prototype.forEach.call(document.querySelectorAll(".mm-seg button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        var body = document.querySelector(".mm-body"); if (body) body.innerHTML = muscleBody();
      });
    });
  }

  /* ---- 월간 리포트 */
  function reportData(ym) {
    var a = attLoad(), now = new Date(), first = ymDate(ym), last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    var to = last < now ? last : now, s = attStats(a, first, to), hs = attHistory(), L = badgeList();
    var mc = muscleCounts(ym), ib = null;
    if (IB_ON && ibData && ibData.length) {
      var recs = ibData.slice().sort(function (x, y) { return x.d < y.d ? -1 : 1; });
      var cur = null, prev = null;
      recs.forEach(function (r) { if (r.d.slice(0, 7) === ym) cur = r; else if (r.d.slice(0, 7) < ym) prev = r; });
      if (cur) ib = { cur: cur, prev: prev };
    }
    return { ym: ym, mo: +ym.slice(5), y: +ym.slice(0, 4), done: s.done, rate: s.rate, best: hs.monthBest[ym] || 0,
      badges: L.filter(function (b) { return b.on && b.on.slice(0, 7) === ym; }), mc: mc, ib: ib,
      live: ym === ymOf(now), upto: md(ymd(to)) };
  }
  function reportCard(R) {   /* 2026-12-13 개편 9단계 — 흰 카드(05 grCard 위 r9Tile 등 공통 조각) */
    var top = mgTop(R.mc.cnt), white = mgWhite(R.mc.cnt);
    var cm = M.reports && M.reports[R.ym], quote, qwho;
    if (cm) { quote = esc(cm).replace(/\n/g, "<br>"); qwho = TRN + " 트레이너의 한마디"; }
    else {
      qwho = R.mo + "월 한 줄";
      quote = !R.done ? "이번 달은 쉬어 갔어요. 다음 달엔 하나씩 다시 채워 봐요!" :
        (top.length ? "이번 달 " + top[0].name + " 운동이 제일 성실했어요." : R.done + "번 출석, 잘 해냈어요.") +
        " " + (white.length ? "다음 달엔 " + white[0] + "까지 채워 봐요!" : "다음 달도 이 기세 그대로 가요!");
    }
    var t3 = top.slice(0, 3), mx = t3.length ? t3[0].n : 1;
    var parts = '<div class="r9-sec"><div class="r9-h"><h4>많이 한 부위</h4><span>이번 달 운동 횟수</span></div>' + (t3.length ? t3.map(function (t, i) {
      return '<div class="r9-bar"><span>' + esc(t.name) + '</span><i><s style="width:' + Math.max(8, Math.round(t.n / mx * 100)) + '%"' + (i > 1 ? ' class="lt"' : '') + '></s></i><b>' + t.n + '</b></div>';
    }).join("") : '<p class="r9-empty">출석하면 여기에 쌓여요</p>') + '</div>';
    var right = '';
    if (R.ib) {
      right += '<div class="r9-sec"><div class="r9-h"><h4>인바디</h4><span>' + (R.ib.prev ? '지난번과 비교' : '첫 기록') + '</span></div><div class="r9-ibs">' + [["골격근량", "smm", 1], ["체지방량", "bfm", -1], ["체중", "w", 0]].map(function (r) {
        var v = R.ib.cur[r[1]], em = '';
        if (R.ib.prev) {
          var dl = Math.round((v - R.ib.prev[r[1]]) * 10) / 10, cls = !r[2] || !dl ? "" : (dl > 0) === (r[2] > 0) ? " up" : " down";
          em = '<em class="' + cls + '">' + (dl > 0 ? "▲ " : dl < 0 ? "▼ " : "") + ibFmt(Math.abs(dl)) + '</em>';
        }
        return '<div class="r9-ib"><span>' + r[0] + '</span><b>' + ibFmt(v) + 'kg</b>' + em + '</div>';
      }).join("") + '</div></div>';
    } else if (IB_ON) {
      right += '<div class="r9-sec"><h4>인바디</h4><p class="r9-empty">' + R.mo + '월 인바디 기록이 없어요. 몸 변화 기록에 올리면 지난번과 비교돼요</p></div>';
    }
    right += '<div class="r9-sec"><div class="r9-h"><h4>' + (R.badges.length ? '이번 달 받은 배지' : '이번 달 배지') + '</h4>' + (R.badges.length > 3 ? '<span>모두 ' + R.badges.length + '개</span>' : '') + '</div>' +
      (R.badges.length ? '<div class="r9-bds">' + R.badges.slice(0, 3).map(function (b) { return '<span class="r9-bd">' + bgIcon(b) + '</span>'; }).join("") + '</div>' : '<p class="r9-empty">다음 달엔 배지 하나 받아 봐요!</p>') + '</div>';
    return '<div class="rp r9" id="rp">' + r9Head(R.y + '년 ' + R.mo + '월') +
      '<div class="r9-title"><span>' + esc(M.name) + ' 회원님의</span><h2>' + R.mo + '월 운동 리포트</h2></div>' +
      '<div class="r9-tiles">' + r9Tile("출석", R.done, "회", 1) + r9Tile("출석률", R.rate, "%") + r9Tile("최고 연속", R.best, "회") + r9Tile("새 배지", R.badges.length, "개") + '</div>' +
      '<div class="r9-mid"><div class="r9-col">' + parts + '</div><div class="r9-col">' + right + '</div></div>' +
      r9Quote(qwho, quote) + r9Foot() + '</div>';
  }
  function renderReport(ym) {
    var now = new Date(), curYm = ymOf(now), st = startDate(), firstYm = st ? ymOf(st) : curYm;
    if (!ym || ym > curYm) ym = curYm;
    if (ym < firstYm) ym = firstYm;
    var R = reportData(ym), mos = [], m = curYm;
    while (m >= firstYm && mos.length < 4) { mos.unshift(m); m = ymAdd(m, -1); }
    if (mos.indexOf(ym) < 0) mos[0] = ym;
    var chips = '<div class="r9p-mo">' + mos.map(function (x) {
      return x === ym ? '<b aria-current="page">' + (+x.slice(5)) + '월</b>' : '<a href="#report-' + x + '">' + (+x.slice(5)) + '월</a>';
    }).join("") + '</div>';
    return '<div class="g5 r9p"><a class="back" href="#log">← 기록</a>' +
      g5Top("월간 리포트", "한 달 운동을 한 장으로" + (R.live ? ' · ' + R.upto + ' 기준 진행 중' : '')) + chips +
      '<div class="rp-frame r9f" id="rpFrame">' + reportCard(R) + '</div>' +
      '<div class="r9p-act"><button type="button" class="btn fill rp-save" id="rpSave"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>이미지로 저장 · 공유</button>' +
      '<p class="rp-hint">' + (R.live ? '이번 달은 아직 진행 중이라 숫자가 계속 바뀌어요' : '카톡 · 인스타에 올려 자랑해 보세요!') + '</p>' +
      '<a class="r9p-link" href="#muscle">' + R.mo + '월 근육 지도로 보기 ›</a></div>' + remember() + '</div>';
  }
  function rpFit() {
    var f = document.getElementById("rpFrame"), r = document.getElementById("rp");
    if (!f || !r) return;
    var s = f.clientWidth / 1080;
    r.style.transform = "scale(" + s + ")";
    f.style.height = Math.round(1350 * s) + "px";
  }
  window.addEventListener("resize", rpFit);
  function loadH2C() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
      s.onload = function () { ok(window.html2canvas); }; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  function rpShow(url, name) {   /* 공유가 안 되는 브라우저(카톡 안 등): 그림을 띄워서 길게 눌러 저장 */
    var box = document.createElement("div");
    box.className = "rp-shot";
    box.innerHTML = '<div><img src="' + url + '" alt="월간 리포트 그림"><p>그림을 <b>길게 눌러</b> 사진에 저장하세요</p>' +
      '<a class="btn fill" href="' + url + '" download="' + name + '">파일로 받기</a><button type="button" class="btn">닫기</button></div>';
    document.body.appendChild(box);
    box.querySelector("button").addEventListener("click", function () { box.remove(); });
  }
  function setupReport() {
    rpFit();
    var imgs = document.querySelectorAll("#rp img");
    Array.prototype.forEach.call(imgs, function (im) { if (!im.complete) im.addEventListener("load", rpFit); });
    var b = document.getElementById("rpSave");
    if (!b) return;
    b.addEventListener("click", function () {
      var r = document.getElementById("rp"); if (!r || b.disabled) return;
      b.disabled = true; b.classList.add("saving");
      var name = /^#growth/.test(location.hash) ? "PT성장기록-" + ymd(new Date()) + ".png" : "PT리포트-" + (location.hash.match(/\d{4}-\d{2}/) || [ymOf(new Date())])[0] + ".png";
      var holder = document.createElement("div");
      holder.style.cssText = "position:fixed;left:-12000px;top:0;width:1080px;height:1350px;overflow:hidden";
      var c = r.cloneNode(true); c.removeAttribute("id"); c.style.transform = "none";
      Array.prototype.forEach.call(c.querySelectorAll(".bdg-fx, .bdg-ring"), function (x) { x.remove(); });   /* 움직이는 효과는 그림에선 빼고 */
      holder.appendChild(c); document.body.appendChild(holder);
      var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      fontsReady.then(loadH2C).then(function (h2c) {
        return h2c(c, { scale: 1, width: 1080, height: 1350, backgroundColor: r.classList.contains("r9") ? "#FFFFFF" : "#121214", useCORS: true, logging: false });
      }).then(function (cv) {
        holder.remove();
        cv.toBlob(function (blob) {
          b.disabled = false; b.classList.remove("saving");
          var url = cv.toDataURL("image/png");
          var file = null;
          try { file = new File([blob], name, { type: "image/png" }); } catch (e) {}
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: M.name + (/^#growth/.test(location.hash) ? " 회원님 성장 기록" : " 회원님 월간 리포트") }).catch(function (e) { if (!e || e.name !== "AbortError") rpShow(url, name); });
          } else rpShow(url, name);
        }, "image/png");
      }).catch(function () {
        holder.remove(); b.disabled = false; b.classList.remove("saving");
        attToast("그림을 못 만들었어요. 인터넷 연결을 확인해 주세요");
      });
    });
  }
