  /* ================= 새 디자인 v3 (2026-12-26 장동욱 "토스 · iOS · 다이나믹 아일랜드처럼 깔끔하게", 시안 캔버스 "PT노트 대규모 리메이크 시안" 새 시안 페이지)
     1단계 = 홈 + 아일랜드. 켜는 법: 주소 끝 ?v3 (그 폰에 기억, ?v3=0 이면 끔) · 전체 회원에게 켜기: assets/site.js v3: true
     화면 꾸미기는 assets/v3.css에만(style.css·다크 블록은 안 건드림). 아일랜드는 13의 pumpInit이 V3일 때 만드는 .v3-isl — 펌핑이(.pump-fab)가 그 안에 살고, 챙길 것·설정·말풍선이 그 안에서 늘어남 */
  function v3Part(p) { return String(p || "").replace(/\s+[A-Z]$/, ""); }   /* "하체 B" → "하체" */
  function v3Chev() { return '<svg class="v3-ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg>'; }
  /* 2026-12-31 장동욱 "피티노트 블렌더 활용해보자 … 적용시켜봐": 블렌더로 만든 3D 아이콘(assets/i3d/*.webp, 만드는 코드 _tools/make_icons3d.py) */
  /* 2027-01-01 "블렌더 아이콘들도 다 움직였으면": 좌우로 살짝 돌며 둥실(불꽃은 일렁) — assets/i3d/a/<이름>.webp(움직이는 webp 20장, 만드는 법 _tools/make_icons3d.py anim <이름> → _tools/make_i3d_anim.py), 움직임 줄이기 켠 폰은 멈춘 그림 */
  var I3D_RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function v3I(n, c) { return '<img class="v3-i3' + (c ? ' ' + c : '') + '" src="' + BASE + 'i3d/' + (I3D_RM ? '' : 'a/') + n + '.webp" alt="" width="48" height="48">'; }
  function v3Row(href, pic, t, s, dot) {
    return '<a class="v3-row" href="' + href + '"><span class="v3-ri">' + pic + '</span><span class="v3-rt"><b>' + t + (dot ? '<i class="v3-dot" aria-label="새 글"></i>' : '') + '</b><small>' + s + '</small></span>' + v3Chev() + '</a>';
  }
  function v3Hero(k, d) {
    var top = function (t, s, more) { return '<div class="v3-ht"><div><h2>' + t + '</h2><p>' + s + '</p></div>' + (more || '') + '</div>'; };
    var go = function (t) { return '<a class="v3-go" href="#routine-' + k + '">' + t + '</a>'; };
    var box = function (h) { return '<section class="v3-card v3-hero">' + h + clsBtn(k, "th") + '</section>'; };
    if (!d) return box(top("루틴을 준비하고 있어요", "선생님이 곧 올려드릴게요", v3I("dumbbell", "h")));
    if (d.rest) return box(top("푹 쉬는 날", "잘 쉬고 잘 먹는 것도 운동이에요", v3I("apple", "h")));
    if (d.cardio_only) return box(top("유산소 " + d.cardio_only + "분", M.routine.cardio ? esc(M.routine.cardio.options) : "오늘은 유산소만 해요", v3I("flame", "h")) + go("오늘 운동 보기"));
    if (d.pick) return box(top("골라서 하는 날", esc(d.note || "아쉬웠던 부위 하나를 골라 해요"), v3I("kettlebell", "h")) + go("부위 고르기"));
    var its = d.items || [], today = ymd(new Date()), nd = its.filter(function (it) { return lgDone(it.name, today); }).length, ns = 0;
    its.forEach(function (it) { ns += (it.sets || []).length; });
    var all = its.length && nd >= its.length;
    var s = its.length + "종목 " + ns + "세트" + (d.cardio && M.routine.cardio ? ", 유산소 " + M.routine.cardio.minutes + "분" : "");
    var show = its.length > 6 ? its.slice(0, 5) : its;
    var pics = show.map(function (it) {
      var f = itemForm(it);
      return '<span class="v3-th' + (lgDone(it.name, today) ? ' done' : '') + '">' + (f ? '<img src="' + esc(f.dir) + 'poster.jpg" alt="" loading="lazy">' : img(iconOf(it), "icn")) + '</span>';
    }).join("") + (its.length > 6 ? '<span class="v3-th v3-tn">+' + (its.length - 5) + '</span>' : '');
    return box(top(esc(d.part), all ? "모두 끝냈어요" : nd ? its.length + "종목 중 " + nd + "종목 했어요" : s, '<a class="v3-more" href="#routine-' + k + '">순서 보기</a>') +
      '<a class="v3-ths" href="#routine-' + k + '" aria-label="오늘 종목 ' + its.length + '개 보기">' + pics + '</a>' +
      (COACH_MODE || DEMO || all ? go(all ? "오늘 운동 보기" : "루틴 보기") : '<button type="button" class="v3-go" data-v3go="' + k + '">' + (nd ? "이어서 하기" : "운동 시작") + '</button>'));
  }
  function v3Att() {   /* 출석 버튼 — id attBtn은 setupAttCheck·attRefresh가 찾음 */
    var on = attHas(attLoad(), ymd(new Date()));
    return '<button type="button" class="v3-att' + (on ? ' on' : '') + '" id="attBtn" aria-pressed="' + on + '">' + (on ? '출석 완료' : '출석하기') + '</button>';
  }
  function v3Week() {
    var a = attLoad(), now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)), n = 0, h = "";
    for (var i = 0; i < 7; i++) {
      var on = attHas(a, ymd(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i))); if (on) n++;
      h += '<i' + (on ? ' class="on"' : '') + '></i>';
    }
    return '<a class="v3-wk i3" id="hwid" href="#goal" aria-label="이번 주 ' + n + '일 출석, 달력 보기">' + v3I(n ? "flame" : "calendar") + '<b>' + (n ? "이번 주 " + n + "일 나왔어요" : "이번 주 첫 출석을 찍어 봐요") + '</b><span aria-hidden="true">' + h + '</span></a>';
  }
  function v3Rows() {
    var h = "", F = M.forms || [], f = F[0], J = M.journey;
    h += v3Row("#forms", f ? '<img src="' + esc(f.dir) + 'poster.jpg" alt="" loading="lazy">' : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',
      "내 자세 영상", f ? F.length + "개 모였어요" : "수업에서 배운 자세가 쌓여요", F.some(formNew));
    if (J && J.start) {
      var t = new Date(); t.setHours(0, 0, 0, 0); var st = jDate(J.start); st.setHours(0, 0, 0, 0);
      var n = Math.round((t - st) / 86400000) + 1, bp = bpDday();
      if (n > 0) h += v3Row("#goal", pumpFace("base"), "PT " + n + "일째", bp && bp.n >= 0 ? (bp.n ? "촬영까지 " + bp.n + "일 남았어요" : "오늘 촬영하는 날이에요") : n < 100 ? (100 - n) + "일 뒤 100일" : "벌써 " + (journeyNow() || {}).month + "개월차예요");
    }
    if (M.next_class) h += '<div class="v3-row"><span class="v3-ri v3-r3">' + v3I("calendar") + '</span><span class="v3-rt"><b>' + esc(M.next_class) + '</b><small>다음 PT 수업</small></span></div>';
    return '<section class="v3-card v3-rows">' + h + '</section>';
  }
  function v3Home() {
    var k = todayKey(), d = dayByKey(k), today = ymd(new Date()), its = d && d.items || [];
    var fin = its.length && its.every(function (it) { return lgDone(it.name, today); });
    var say = fin ? "오늘 운동 끝났어요" : !d ? "오늘도 반가워요" : d.rest ? "오늘은 쉬는 날이에요" : d.cardio_only ? "오늘은 유산소 하는 날이에요" : d.pick ? "오늘은 골라서 하는 날이에요" : "오늘은 " + esc(v3Part(d.part)) + " 하는 날이에요";
    return '<h1 class="v3-hi">' + (/·/.test(M.name || "") ? '' : esc(tourName()) + '님,<br>') + say + '</h1>' + v3Hero(k, d) + clsHome() +
      '<section class="v3-card v3-attc">' + v3Week() + v3Att() + '</section>' + instHomeCard() + yearHomeCard() + reportHomeCard() + v3Rows() + reelsHome();
  }
  /* 홈 '운동 시작' → 운동 탭으로 가서 그날의 시작 버튼을 대신 눌러 바로 오늘 운동 모드 */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-v3go]"); if (!b) return;
    LINKAT = Date.now(); location.hash = "#routine-" + b.getAttribute("data-v3go");
    var n = 0; (function f() { var g = document.querySelector('#view .w2-go[data-w2go="run"]'); if (g) g.click(); else if (n++ < 25) setTimeout(f, 80); })();
  });
