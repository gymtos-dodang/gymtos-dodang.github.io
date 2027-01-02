  /* ---------------- 칸 접기·펼치기 (2026-11-11 "회원 PT노트도 숨기기 펼치기 — 목표 그래프만 빼고")
     제목 줄(.head)이 있는 칸마다 오른쪽 ⌄ 버튼(제목 눌러도 됨). 접은 상태는 그 폰에 기억(ptnote:<주소>:fold, 탭+칸 이름).
     여정 그래프(.jpanel)가 든 칸은 빼고, 주소로 바로 찾아온 칸(#muscle·#goal-badges·요일)은 접혀 있어도 그 순간엔 펼침 */
  var FOLD_LS = "ptnote:" + SLUG + ":fold";
  function foldGet() { try { return JSON.parse(localStorage.getItem(FOLD_LS) || "{}") || {}; } catch (e) { return {}; } }
  function foldAnim(sec, body, f) {   /* 2026-11-16 장동욱 "토글 열고 닫을 때 애니메이션" — 칸 높이가 스르륵 접히고 펼쳐짐(.fbody 높이·투명도만, .view엔 효과 없음) */
    if (body._fa) { try { body._fa.cancel(); } catch (e) {} body._fa = null; }
    body.style.overflow = ""; body.style.display = "";
    var was = sec.classList.contains("folded");
    var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm || !body.animate || was === f) { sec.classList.toggle("folded", f); return; }
    var h;
    if (f) { h = body.offsetHeight; sec.classList.add("folded"); body.style.display = "flex"; }
    else { sec.classList.remove("folded"); h = body.offsetHeight; }
    if (!h) { body.style.display = ""; return; }
    body.style.overflow = "hidden";
    var a = body.animate(f ? [{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }] : [{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }],
      { duration: Math.max(220, Math.min(380, 180 + h * 0.25)), easing: "cubic-bezier(.3,.7,.2,1)" });
    body._fa = a;
    a.onfinish = function () { if (body._fa === a) { body._fa = null; body.style.overflow = ""; body.style.display = ""; } };
  }
  function setupFold(tab, openId) {
    var F = foldGet();
    Array.prototype.forEach.call(view.querySelectorAll("section"), function (sec) {
      var head = sec.firstElementChild;
      if (!head || !head.classList.contains("head") || sec.querySelector(".jpanel, .panel.ns, .panel.jc") || head.querySelector(".fold-btn")) return;
      var h2 = head.querySelector("h2");
      var k = tab + ":" + (sec.id || (h2 ? h2.textContent : "")).replace(/\s+/g, " ").trim();
      var body = document.createElement("div");
      body.className = "fbody";
      while (head.nextSibling) body.appendChild(head.nextSibling);
      sec.appendChild(body);
      sec.setAttribute("data-fold", "");
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "fold-btn";
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      head.appendChild(btn);
      function set(f, save) {
        if (save) foldAnim(sec, body, f); else sec.classList.toggle("folded", f);
        btn.setAttribute("aria-expanded", String(!f));
        btn.setAttribute("aria-label", (h2 ? h2.textContent : "칸") + (f ? " 펼치기" : " 접기"));
        if (save) { var G = foldGet(); if (f) G[k] = 1; else delete G[k]; try { localStorage.setItem(FOLD_LS, JSON.stringify(G)); } catch (e) {} }
      }
      set(!!F[k] && !(openId && sec.id === openId), false);
      function tg(e) { if (e.target.closest("a")) return; set(!sec.classList.contains("folded"), true); }
      btn.addEventListener("click", tg);
      if (h2) { h2.style.cursor = "pointer"; h2.addEventListener("click", tg); }
    });
  }

  /* ---------------- 라우터 */
  var TAB_OF = { home: "home", forms: "forms", form: "forms", routine: "routine", diet: "diet", notice: "notice" };
  /* 뒤로 가기 (2026-11-12 장동욱 "태블릿·PC에서 종목 보다가 자세 복습지 누르면 뒤로가기가 없어서 다시 루틴 들어가야 함")
     본문 속 링크(루틴 → 복습지, 홈 → 루틴 요일, 리포트·배지 등)로 넘어가면 화면 위에 "‹ 뒤로 · 루틴" 버튼이 붙어 다님.
     누르면 직전 화면 + 보던 위치(스크롤)로 돌아감. 아래 탭·위 막대·나 탭 전환 칸을 누르면 새 출발이라 기록을 비움. */
  var NAVS = [], NAV_BACK = null, ZOOM = null, SOFT = 0, LINKAT = 0, SCR = {}, VCACHE = {}, TABRET = null;
  /* 화면마다 보던 스크롤 위치 기억 — 뒤로 오면 그 자리 그대로.
     history.scrollRestoration = "manual"은 쓰지 않음: 아이폰에서 밀어서 뒤로 갈 때 이전 화면 그림 대신 백지가 보였음(2026-11-12) */
  window.addEventListener("scroll", function () { if (route.lastH && Date.now() - (route.at || 0) > 400) SCR[route.lastH] = window.scrollY; }, { passive: true });
  function zoomRun(view) {   /* 화면(view) 중 지금 보이는 부분을 누른 칸 크기·자리에서 시작해 화면 가득 커지게 */
    var z = ZOOM; ZOOM = null;
    /* 2026-11-12 원래 B안(줄였다 키우기)으로 복구 — 시작 칸이 화면 밖에 걸쳐 있으면(옆으로 넘기는 아이콘) 화면 안으로 당겨서 시작 */
    if (z) { var cw = document.documentElement.clientWidth; z = { l: Math.max(0, Math.min(z.l, cw - z.w)), t: z.t, w: Math.min(z.w, cw), h: z.h, at: z.at }; }
    if (!z || Date.now() - z.at > 1500 || !view.animate) return false;
    try { if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return false; } catch (e) {}
    var W = window.innerWidth, H = window.innerHeight, vr = view.getBoundingClientRect();
    var ox = -vr.left, oy = -vr.top;
    var clip0 = "inset(" + Math.max(0, oy) + "px " + Math.max(0, vr.width - (W - vr.left)) + "px " + Math.max(0, vr.height - (H - vr.top)) + "px " + Math.max(0, ox) + "px round ";
    view.style.transformOrigin = ox + "px " + oy + "px";
    zoomRun.on = 1;
    var an = view.animate([
      { transform: "translate(" + z.l + "px," + z.t + "px) scale(" + (z.w / W).toFixed(4) + "," + (z.h / H).toFixed(4) + ")", clipPath: clip0 + "60px)", opacity: 0.35 },
      { opacity: 1, offset: 0.45 },
      { transform: "none", clipPath: clip0 + "0px)", opacity: 1 }
    ], { duration: 460, easing: "cubic-bezier(.2,.85,.25,1)" });
    an.onfinish = an.oncancel = function () { view.style.transformOrigin = ""; };
    /* 2026-11-13 "복습지 종목 들어갔다 나오면 또 짤림": 아이폰에서 이 움직임이 끝나지 않고 중간(작게 줄어든 상태)에 멈춰
       화면 본문만 왼쪽에 작게 남는 일이 있었음 → 0.6초 뒤엔 무조건 끝내기 */
    setTimeout(function () { try { if (an.playState !== "finished") an.cancel(); } catch (e) {} view.style.transformOrigin = ""; }, 620);
    return true;
  }
  /* ---- 앱으로 설치 안내 (#app, 2026-11-12 장동욱 "회원들이 아이폰·갤럭시에서 주소를 어플화할 수 있게 튜토리얼") ----
     기기·브라우저를 알아서 골라 그림으로 단계 안내. 카톡 안에서 열었으면 먼저 사파리/크롬으로 열기. 안드로이드 크롬은 '앱 설치' 버튼 한 번(beforeinstallprompt). */
  var INST_EVT = null, INST_X = "ptnote:" + SLUG + ":instx";
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); INST_EVT = e;
    var b = document.getElementById("instGo"); if (b) b.hidden = false;
  });
  window.addEventListener("appinstalled", function () { INST_EVT = null; try { localStorage.setItem(INST_X, "1"); } catch (e) {} });
  function instEnv() {
    var ua = navigator.userAgent || "";
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var and = /Android/i.test(ua);
    var kakao = /KAKAOTALK/i.test(ua);
    var inapp = kakao || /NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(ua);
    var sam = /SamsungBrowser/i.test(ua);
    var standalone = !!((window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true);
    return { ios: ios, and: and, kakao: kakao, inapp: inapp, sam: sam, standalone: standalone, mobile: ios || and };
  }
  function instIcon() { return BASE + "icon-" + (THEME === "F" ? "f" : "m") + "-192.png"; }
  var IN_SV = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
    hdots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4z"/></svg>'
  };
  /* 작은 폰 화면 그림: where = "bot"(아래 막대) / "top"(위 막대) / "sheet"(메뉴 목록) / "dlg"(확인 창) / "home"(홈 화면) */
  function instMock(kind, o) {
    var h = '<div class="imk k-' + kind + '" aria-hidden="true"><div class="imk-scr">';
    if (kind === "bot") h += '<div class="imk-page"><i></i><i></i><i class="s"></i></div><div class="imk-bar">' + o.items.map(function (x) { return '<span' + (x.on ? ' class="on"' : '') + '>' + x.ic + '</span>'; }).join("") + '</div>';
    else if (kind === "top") h += '<div class="imk-bar t"><span class="url">gymtos-dodang.github.io</span>' + o.items.map(function (x) { return '<span' + (x.on ? ' class="on"' : '') + '>' + x.ic + '</span>'; }).join("") + '</div><div class="imk-page"><i></i><i></i><i class="s"></i></div>';
    else if (kind === "sheet") h += '<div class="imk-page dim"><i></i><i></i></div><div class="imk-list' + (o.top ? ' t' : '') + '">' + o.rows.map(function (r) { return '<div' + (r.on ? ' class="on"' : '') + '><b>' + esc(r.t) + '</b>' + (r.ic || '') + '</div>'; }).join("") + '</div>';
    else if (kind === "dlg") h += '<div class="imk-page dim"><i></i><i></i></div><div class="imk-dlg"><div class="dt">' + esc(o.title) + '</div><div class="dr"><img src="' + instIcon() + '" alt=""><span>PT노트</span></div><div class="db">' + (o.cancel ? '<em>' + esc(o.cancel) + '</em>' : '') + '<em class="on">' + esc(o.ok) + '</em></div></div>';
    else if (kind === "home") h += '<div class="imk-home"><i></i><i></i><i></i><span class="on"><img src="' + instIcon() + '" alt=""><b>PT노트</b></span><i></i><i></i><i></i><i></i></div>';
    return h + '</div></div>';
  }
  function instStep(n, title, desc, mock) {
    return '<li class="ist"><div class="ist-t"><span class="ist-n">' + n + '</span><div><b>' + title + '</b><p>' + desc + '</p></div></div>' + mock + '</li>';
  }
  var INST_GUIDES = {
    ios: function () {
      return instStep(1, '아래 <u>공유 버튼</u> 누르기', '사파리 아래 막대의 네모에 화살표(' + '<i class="iic">' + IN_SV.share + '</i>) 버튼이에요. 안 보이면 <b>···</b> 를 먼저 누르면 나와요.',
          instMock("bot", { items: [{ ic: '‹' }, { ic: '›' }, { ic: IN_SV.share, on: 1 }, { ic: '□' }, { ic: IN_SV.hdots }] })) +
        instStep(2, '<u>홈 화면에 추가</u> 누르기', '메뉴를 위로 조금 올리면 있어요.',
          instMock("sheet", { rows: [{ t: "복사" }, { t: "즐겨찾기에 추가" }, { t: "홈 화면에 추가", ic: '<i class="iic">' + IN_SV.plus + '</i>', on: 1 }, { t: "페이지에서 찾기" }] })) +
        instStep(3, '오른쪽 위 <u>추가</u> 누르기', '"웹 앱으로 열기"가 보이면 켜 둔 그대로 두세요.',
          instMock("dlg", { title: "홈 화면에 추가", cancel: "취소", ok: "추가" })) +
        instStep(4, '홈 화면의 <u>PT노트</u> 아이콘으로 열기', '이제 주소창 없이 앱처럼 열려요. 출석 도장도 여기서 꾹!', instMock("home", {}));
    },
    chrome: function () {
      return instStep(1, '오른쪽 위 <u>⋮</u> 누르기', '크롬 주소창 오른쪽 점 세 개 버튼이에요.',
          instMock("top", { items: [{ ic: '⌂' }, { ic: IN_SV.dots, on: 1 }] })) +
        instStep(2, '<u>홈 화면에 추가</u> (또는 앱 설치) 누르기', '메뉴를 조금 내리면 있어요.',
          instMock("sheet", { top: 1, rows: [{ t: "새 탭" }, { t: "북마크" }, { t: "홈 화면에 추가", ic: '<i class="iic">' + IN_SV.home + '</i>', on: 1 }, { t: "설정" }] })) +
        instStep(3, '<u>설치</u> (또는 추가) 누르기', '', instMock("dlg", { title: "앱 설치", cancel: "취소", ok: "설치" })) +
        instStep(4, '홈 화면의 <u>PT노트</u> 아이콘으로 열기', '이제 주소창 없이 앱처럼 열려요. 출석 도장도 여기서 꾹!', instMock("home", {}));
    },
    samsung: function () {
      return instStep(1, '오른쪽 아래 <u>≡ 메뉴</u> 누르기', '삼성 인터넷 아래 막대 맨 오른쪽이에요.',
          instMock("bot", { items: [{ ic: '‹' }, { ic: '›' }, { ic: '⌂' }, { ic: '☆' }, { ic: IN_SV.menu, on: 1 }] })) +
        instStep(2, '<u>현재 페이지 추가</u> 누르기', '(버전에 따라 "페이지 추가"로 보여요)',
          instMock("sheet", { rows: [{ t: "북마크" }, { t: "현재 페이지 추가", ic: '<i class="iic">' + IN_SV.plus + '</i>', on: 1 }, { t: "방문 기록" }, { t: "설정" }] })) +
        instStep(3, '<u>홈 화면</u> 고르고 <u>추가</u>', '', instMock("dlg", { title: "홈 화면에 추가", cancel: "취소", ok: "추가" })) +
        instStep(4, '홈 화면의 <u>PT노트</u> 아이콘으로 열기', '이제 주소창 없이 앱처럼 열려요. 출석 도장도 여기서 꾹!', instMock("home", {}));
    }
  };
  function instUrl() { return location.origin + location.pathname; }
  function renderInstall() {
    var E = instEnv(), pick = E.ios ? "ios" : (E.sam ? "samsung" : "chrome");
    var h = '<div class="ins-hero"><img src="' + instIcon() + '" alt=""><div><small>PT노트 앱으로 쓰기</small><h1>홈 화면에 PT노트 만들기</h1><p>한 번만 해 두면 카톡에서 링크 찾을 필요 없이<br>아이콘 하나로 바로 열려요. 1분이면 돼요.</p></div></div>';
    if (E.standalone) {
      h += '<section><div class="ins-done"><b>✓ 이미 앱으로 쓰고 있어요</b><p>지금 홈 화면 PT노트 아이콘으로 열었어요. 이대로 쓰시면 돼요!</p></div></section>';
      return h + remember();
    }
    if (E.inapp) {
      var ext = E.kakao ? "kakaotalk://web/openExternal?url=" + encodeURIComponent(instUrl()) :
        (E.and ? "intent://" + location.host + location.pathname + "#Intent;scheme=https;package=com.android.chrome;end" : "");
      h += '<section class="ins-warn">' + head("", "먼저 " + (E.ios ? "사파리" : "크롬") + "로 열어 주세요", (E.kakao ? "카톡" : "앱") + " 안에서는 홈 화면에 추가가 안 돼요") +
        (ext ? '<a class="btn fill ins-ext" href="' + esc(ext) + '">' + IN_SV.ext + (E.ios ? '사파리로 열기' : '크롬으로 열기') + '</a>' : '') +
        '<p class="ins-alt">버튼이 안 되면: ' + (E.ios ? '오른쪽 아래 <b>···</b> 또는 공유 버튼 → <b>Safari로 열기</b>' : '오른쪽 위 <b>⋮</b> → <b>다른 브라우저로 열기</b>') + '</p>' +
        '<p class="ins-alt">그래도 안 되면 주소를 복사해서 ' + (E.ios ? '사파리' : '크롬') + ' 주소창에 붙여 넣어요.</p>' +
        '<button type="button" class="btn ins-copy" id="instCopy">주소 복사하기</button></section>';
    }
    h += '<section>' + head("", "따라 하기", "내 폰에 맞는 걸 골라요") +
      '<div class="ins-seg" role="tablist">' + [["ios", "아이폰"], ["chrome", "갤럭시 · 크롬"], ["samsung", "삼성 인터넷"]].map(function (t) {
        return '<button type="button" role="tab" data-g="' + t[0] + '" aria-selected="' + (t[0] === pick) + '">' + t[1] + '</button>';
      }).join("") + '</div>' +
      (E.and && !E.inapp ? '<button type="button" class="btn fill ins-go" id="instGo"' + (INST_EVT ? '' : ' hidden') + '>' + IN_SV.plus + '한 번에 앱 설치하기</button>' : '') +
      '<ol class="ins-steps" id="instSteps">' + INST_GUIDES[pick]() + '</ol>' +
      (E.ios ? '<p class="ins-alt">아이폰은 <b>사파리</b>에서 하는 게 제일 확실해요. 크롬에서도 공유 버튼 → 홈 화면에 추가가 돼요.</p>' : '') +
      '</section>';
    h += '<section>' + head("", "알아 두면 좋아요") + '<ul class="ins-tip">' +
      '<li>아이콘으로 열어도 <b>출석·루틴·복습지</b>는 그대로예요.</li>' +
      '<li>선생님이 루틴·복습지를 올리면 <b>열 때마다 자동으로 최신</b>이 돼요. 따로 업데이트할 필요 없어요.</li>' +
      '<li>아이콘을 지워도 기록은 안 사라져요. 다시 추가하면 돼요.</li></ul>' +
      '<button type="button" class="btn ins-copy" id="instCopy2">내 PT노트 주소 복사</button></section>';
    return h + remember();
  }
  function setupInstall() {
    var seg = view.querySelector(".ins-seg"), box = document.getElementById("instSteps");
    if (seg && box) seg.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-g]"); if (!b) return;
      Array.prototype.forEach.call(seg.children, function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      box.innerHTML = INST_GUIDES[b.getAttribute("data-g")]();
    });
    var go = document.getElementById("instGo");
    if (go) go.addEventListener("click", function () {
      if (!INST_EVT) return;
      INST_EVT.prompt();
      (INST_EVT.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome === "accepted") { go.hidden = true; attToast("PT노트 앱이 설치됐어요!"); } });
      INST_EVT = null;
    });
    ["instCopy", "instCopy2"].forEach(function (id) {
      var b = document.getElementById(id); if (!b) return;
      b.addEventListener("click", function () {
        var u = instUrl();
        function ok() { attToast("주소를 복사했어요"); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { window.prompt("주소를 길게 눌러 복사하세요", u); });
        else window.prompt("주소를 길게 눌러 복사하세요", u);
      });
    });
  }
  function instHomeCard() {   /* 홈: 아직 앱으로 안 쓰는 회원 폰에만 (닫으면 안 뜸) */
    var E = instEnv();
    if (E.standalone || !E.mobile || DEMO || COACH_MODE) return "";
    try { if (localStorage.getItem(INST_X)) return ""; } catch (e) {}
    return '<div class="ins-card"><a href="#app"><img src="' + instIcon() + '" alt=""><span><b>홈 화면에 PT노트 앱 만들기</b><em>아이콘 하나로 바로 열려요 · 1분</em></span><i aria-hidden="true">›</i></a>' +
      '<button type="button" class="ins-x" aria-label="닫기" onclick="try{localStorage.setItem(\'' + INST_X + '\',\'1\')}catch(e){};this.parentNode.remove()">×</button></div>';
  }
  function instLink() {   /* 나 탭 */
    if (instEnv().standalone || DEMO) return "";
    return '<a class="rp-home ins-link" href="#app"><span class="rh-ic" aria-hidden="true">' + IN_SV.plus + '</span><span class="rh-t"><small>APP</small><b>PT노트를 앱처럼 쓰기</b><em>홈 화면에 아이콘 추가하는 법</em></span><span class="rh-go" aria-hidden="true">›</span></a>';
  }
  function navName(h) {
    h = String(h || "").replace(/^#/, "") || "home";
    if (/^routine/.test(h)) return "루틴"; if (/^form-/.test(h)) return "자세 복습지"; if (h === "forms") return "복습지";
    if (h === "diet" || h === "diet-log" || h === "diet-guide" || h === "diet-supp") return "식단"; if (/^goal/.test(h)) return "목표"; if (h === "body") return "몸변화"; if (h === "notice") return "공지";
    if (/^report/.test(h)) return "리포트"; if (h === "growth") return "성장 기록"; if (h === "app") return "앱으로 쓰기"; if (h === "muscle") return "근육 지도"; return "홈";
  }
  document.addEventListener("touchstart", function () {}, { passive: true });   /* 아이폰에서 :active(살짝 눌림)가 먹게 */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    LINKAT = Date.now();
    var to = a.getAttribute("href"), cur = location.hash || "#home";
    if (to === "#" || to === cur) return;
    if (a.closest(".tabs") || a.closest(".bar") || a.closest(".meseg")) {
      /* 2026-11-18 "홈으로 돌아갈 때 새로고침": 아래 탭으로 아까 본 화면(3분 안)에 가면 다시 그리지 않고 떼어 둔 화면을 그대로 붙임 */
      TABRET = a.closest(".tabs") && VCACHE[to] ? to : null;
      NAVS = []; return;
    }
    /* 루틴 안에서 요일 바꾸기(일주일 한눈에 칸·로테이션 고르기)는 뒤로 버튼·커지는 효과 없이 그날 칸만 은은하게 (2026-11-12 "요일별 눌러서 들어가는 칸은 별로 — 은은하게") */
    if (/^#routine/.test(cur) && /^#routine/.test(to)) { SOFT = Date.now(); return; }
    NAVS.push({ h: cur, y: window.scrollY });
    /* B안 (2026-11-12 "아이콘이 퍼지며 화면 들어가기 — B안으로"): 누른 칸 자리에서 다음 화면이 커지며 열림 → 그 칸 위치를 기억 */
    var zEl = a.closest(".th-tile, .card-link, .hw, .ex, .thero, .stamp, .ibstrip, .rp-home") || ((a.offsetHeight < 56) && a.closest(".panel, section")) || a;
    var zr = zEl.getBoundingClientRect();
    /* 커지며 열리기(B안) — 2026-11-12 다시 켬: transform 없이 clip-path만 써서 화면 폭에 영향 없음 */
    /* 2026-11-14 끔: 아이폰에서 다음 화면이 작게·왼쪽으로 쏠린 채 시작해 커지는 게 "화면 쏠림"으로 보임 → 다른 화면처럼 차례로 올라오기(D안)만 */
    tapWave(e.clientX || zr.left + zr.width / 2, e.clientY || zr.top + zr.height / 2);
    if (NAVS.length > 20) NAVS.shift();
  }, true);
  function tapWave(x, y) {   /* 2026-11-18 누른 자리에서 색 원이 퍼져 화면을 덮었다가 사라짐 — 본문(.view)은 건드리지 않고 body에 따로 붙인 막만 움직임(B안 쏠림·멈춤 사고 피함) */
    try { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (er) {}
    var W = window.innerWidth, H = window.innerHeight, R = Math.ceil(Math.sqrt(Math.pow(Math.max(x, W - x), 2) + Math.pow(Math.max(y, H - y), 2)));
    var w = document.createElement("div"); w.className = "tapwave"; w.setAttribute("aria-hidden", "true");
    w.innerHTML = '<i style="left:' + Math.round(x - R) + 'px;top:' + Math.round(y - R) + 'px;width:' + 2 * R + 'px;height:' + 2 * R + 'px"></i>';
    document.body.appendChild(w);
    setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 700);
  }
  function navBackDraw(view) {
    if (!NAVS.length) return;
    var top = NAVS[NAVS.length - 1], bar = document.querySelector(".bar");
    view.insertAdjacentHTML("afterbegin", '<button type="button" class="navback" id="navBack" aria-label="' + navName(top.h) + '(으)로 돌아가기"><span aria-hidden="true">‹</span> 뒤로 <b>· ' + navName(top.h) + '</b></button>');
    var nb = document.getElementById("navBack");
    if (bar) nb.style.top = (barH() + 8) + "px";
    nb.addEventListener("click", function () {
      var want = NAVS[NAVS.length - 1].h, was = location.hash;
      history.back();
      setTimeout(function () { if (location.hash === was) location.hash = want; }, 350);
    });
  }
  /* 2027-01-02 최적화(장동욱 "0.1초 만에 반응하게"): 화면을 두 번에 나눠 그리기 — 그리는 함수가 LATER에 나머지를 만드는 함수를 넣으면,
     다른 화면에서 들어올 때는 윗부분을 먼저 보여 주고 바로 다음 박자에 이어 붙임. 뒤로 가기·바로 가기(#goal-badges)·같은 화면 다시 그리기는 한 번에 */
  var LATER = null, LATER_P = null;
  function laterRun() { var p = LATER_P; if (!p) return; LATER_P = null; clearTimeout(p.t); p.f(); }
  function laterSet(f) { var p = LATER_P = { f: f, t: setTimeout(laterRun, 150) }; requestAnimationFrame(function () { setTimeout(function () { if (LATER_P === p) laterRun(); }, 0); }); }
  function tabInd() {   /* 아래 탭 밑 빨간 막대 — 고른 탭으로 미끄러져 감 (D안) */
    if (V3) return;   /* 새 디자인은 빨간 막대를 안 씀(v3.css .tind 숨김) */
    var tin = document.querySelector(".tabs-in"); if (!tin) return;
    var bar = tin.querySelector(".tind"); if (!bar) { bar = document.createElement("i"); bar.className = "tind"; bar.setAttribute("aria-hidden", "true"); tin.appendChild(bar); }
    var a = tin.querySelector('a[aria-current="page"]');
    if (!a) { bar.style.opacity = "0"; return; }
    /* 2027-01-02 최적화: 탭 자리는 처음·폭이 바뀔 때만 잼(재기만 해도 새 화면 전체 배치를 미리 하게 됨) */
    var k = tabKey(), x = a._tk === k ? a._tx : null; if (x == null) { x = Math.round(a.offsetLeft + a.offsetWidth / 2 - 11); if (a.offsetWidth) { a._tx = x; a._tk = k; } }
    bar.style.opacity = "1"; bar.style.transform = "translateX(" + x + "px)";
  }
  function tabKey() { var h = document.documentElement; return (tabKey.n || 0) + (h.classList.contains("rv-pg") ? "r" : "") + (h.classList.contains("v3-tab") ? "t" : ""); }   /* 복습지 한 장(rv-pg)은 아래 메뉴 모양이 달라 따로 기억 */
  function barH() {   /* 위 막대 높이 — 같은 까닭으로 기억해 둠 */
    var bar = document.querySelector(".bar"), k = tabKey(); if (!bar) return 0;
    if (barH.k !== k || !barH.v) { barH.v = Math.round(bar.getBoundingClientRect().height); barH.k = k; }
    return barH.v;
  }
  function tabIndRe() { tabKey.n = (tabKey.n || 0) + 1; tabInd(); }
  window.addEventListener("resize", tabIndRe);
  window.addEventListener("load", tabIndRe);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tabIndRe);
  /* ---------------- 처음 쓰는 회원 둘러보기(튜토리얼) (2026-11-13 장동욱 "처음 들어가면 튜토리얼, 다시 필요하면 옵션 칸에서")
     처음 연 폰에서 홈 화면일 때 한 번 — 실제 화면의 그 자리를 동그랗게 비춰 주며 차례로 설명. 끝나면 기억(ptnote:<주소>:tour).
     '나' 탭 맨 아래 "설정" 칸의 "앱 사용법 다시 보기"로 언제든 다시. 선생님 보기·안내서 데모·아이패드 칸 안에선 저절로 안 뜸. */
  var TOUR_K = "ptnote:" + SLUG + ":tour", TOUR_ON = false, TOUR_WANT = false;
  try { TOUR_WANT = !localStorage.getItem(TOUR_K) && !COACH_MODE && !DEMO && window.self === window.top; } catch (e) {}
  if (/[?&]tour\b/.test(location.search)) TOUR_WANT = true;
  function tourName() { var n = String(M.name || "").split("·")[0].trim(); return /·/.test(M.name || "") ? M.name.replace(/\s*·\s*/g, "·") : (n.length >= 3 ? n.slice(1) : n); }
  function tourSteps() {
    var E = typeof instEnv === "function" ? instEnv() : { standalone: true, mobile: false };
    var S = [
      { c: 1, t: tourName() + "님, 환영해요! 👋", b: (SITE.trainer || "장동욱") + " 선생님과 함께하는 나만의 PT노트예요.\n어디에 뭐가 있는지 30초만 둘러볼까요?", ok: "둘러보기" },
      { s: "#attBtn", t: "운동 온 날엔 출석 도장 꾹", b: "헬스장에 온 날 여기를 꾹 누르면 출석이 찍혀요.\n출석이 쌓이면 배지와 월간 리포트가 생겨요." },
      { s: ".thero, .v3-hero", t: "오늘 할 운동", b: "요일마다 오늘 할 운동이 여기 떠요.\n누르면 세트·무게까지 자세히 볼 수 있어요." },
      { s: '.tabs a[data-tab="routine"]', t: "운동", b: WK2 ? "종목을 누르면 내 영상 · 처방 · 기록이 한 곳에 있어요.\n'운동 시작'을 누르면 세트마다 ✓하며 따라가요." : "루틴과 자세 복습지가 한 곳에 있어요.\n한 종목이 끝나면 ✓를 눌러 기록해요." },
      { s: '.tabs a[data-tab="diet"]', t: "식단", b: M.diet ? "선생님이 짜 준 식단이 여기 있어요." : "식단을 받으면 여기서 볼 수 있어요." },
      { s: '.tabs a[data-tab="log"]', t: "기록", b: "✓한 운동 · 첫날 vs 오늘 · 근육 지도 · 인바디가\n여기 쌓여요." },
      { s: '.tabs a[data-tab="me"]', t: "나", b: "출석률 · 배지 · PT 여정을\n한눈에 볼 수 있어요." },
      V3 ? { s: ".v3-isl", t: "챙길 것 · 공지 · 설정", b: "여기를 누르면 늘어나면서 오늘 챙길 것과\n선생님 공지, 설정이 나와요." } : { s: ".bell", t: "선생님 공지", b: "선생님 소식이 오면 빨간 점이 떠요." },
      { c: 1, t: "준비 끝! 💪", b: "새 루틴이나 복습지가 올라오면 아래 아이콘에 불이 켜져요.\n사용법은 " + (V3 ? "맨 위 펌핑이 → 설정" : "오른쪽 위 펌핑이 → ⚙️ 설정") + "에서 언제든 다시 볼 수 있어요.", ok: "시작하기", app: E.mobile && !E.standalone }
    ];
    return S.filter(function (x) { if (!x.s) return true; var el = document.querySelector(x.s); return el && el.getBoundingClientRect().width > 0; });
  }
  function tourStart(S0, opt) {
    if (TOUR_ON || (!S0 && !document.querySelector(".stamp, .thero, .v3-hero"))) return;
    TOUR_ON = true; if (!S0) TOUR_WANT = false; else WN_WANT = false;
    opt = opt || {};
    document.querySelectorAll(".npop-wrap").forEach(function (x) { x.remove(); });
    var S = (S0 || tourSteps()).filter(function (x) { return !x.need || x.need(); }), i = 0, dir = 1;   /* need: 이 회원에겐 없는 칸이면 미리 뺌 — 빈 화면을 들렀다 가는 끊김 없게 */
    var w = document.createElement("div"); w.className = "tour"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
    w.innerHTML = '<div class="tour-hole"></div><div class="tour-card"><button type="button" class="tour-skip">건너뛰기</button><div class="tour-dots"></div><b class="tour-t"></b><p class="tour-b"></p><div class="tour-btns"></div></div>';
    document.body.appendChild(w);
    var hole = w.querySelector(".tour-hole"), card = w.querySelector(".tour-card");
    function end() {
      leaveTo(null);
      if (opt.done) opt.done(); else { try { localStorage.setItem(TOUR_K, "1"); } catch (e) {} wnSeenAll(); }   /* 처음 둘러보기를 본 회원은 지금까지의 업데이트 소식은 안 띄움 */
      w.classList.remove("on"); setTimeout(function () { w.remove(); }, 260);
      TOUR_ON = false; setTimeout(function () { if (!DEMO) showNoticePop(); }, 600);
    }
    /* 2026-11-20 "약간 느리고 부드럽지 않아": 구멍은 transform(translate3d)으로 움직여 GPU로 부드럽게, 카드·구멍 같은 시간·같은 곡선(.5s ease-out-quint).
       칸 자리는 '도착할 자리'로 한 번에 계산 — 화면이 차례로 올라오는 중(D안 vIn transform)·스크롤할 거리(dy)까지 빼서, 여러 번 고쳐 잡는 흔들림 없음 */
    function rectOf(el) {
      var r = el.getBoundingClientRect(), dx = 0, dy = 0, a = el;
      while (a && a !== document.body) {
        if (a.getAnimations && a.getAnimations().length) { var t = getComputedStyle(a).transform; if (t && t !== "none") { try { var m = new DOMMatrixReadOnly(t); dx += m.m41; dy += m.m42; } catch (e) {} } }
        a = a.parentElement;
      }
      return { left: r.left - dx, top: r.top - dy, width: r.width, height: r.height, bottom: r.bottom - dy };
    }
    function place(sy, sel) {
      var x = S[i], vw = window.innerWidth, vh = window.innerHeight; sy = sy || 0;
      if (x.c) { hole.style.cssText = "transform:translate3d(" + vw / 2 + "px," + vh / 2 + "px,0);width:0;height:0;border-radius:50%"; card.style.top = Math.max(80, vh / 2 - card.offsetHeight / 2) + "px"; card.classList.add("mid"); return; }
      var el = document.querySelector(sel || x.s); if (!el) return;
      var r = rectOf(el), pad = el.closest(".tabs") ? 4 : 8, rad = getComputedStyle(el).borderRadius, top = r.top - sy;
      hole.style.cssText = "transform:translate3d(" + (r.left - pad) + "px," + (top - pad) + "px,0);width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + "px;border-radius:" + (el.closest(".tabs") ? "18px" : (parseFloat(rad) ? (parseFloat(rad) + pad) + "px" : "18px"));
      card.classList.remove("mid");
      var ch = card.offsetHeight, below = top + r.height + pad + 14;
      card.style.top = (below + ch < vh - 12 ? below : Math.max(12, top - pad - 14 - ch)) + "px";
    }
    function goH(x) {   /* 업데이트 소식: 그 단계 화면(x.h)으로 먼저 이동 — x.pre는 전환 칸 고르기 등 */
      var cur = location.hash || "#home"; if (!x.h || (cur === x.h && !x.pre)) return false;
      if (x.pre) x.pre();
      LINKAT = Date.now(); NAVS = []; TABRET = null;
      if (cur === x.h) rerender(); else location.hash = x.h;
      window.scrollTo(0, 0); return true;
    }
    /* 넘어가기: 글자는 누르자마자 새 단계로(살짝 떠오르며 .fx), 다른 화면이면 그 칸이 생기는 즉시 구멍·카드가 도착 자리로 한 번에 미끄러짐 */
    function fill(x) {
      card.querySelector(".tour-dots").innerHTML = S.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join("");
      card.querySelector(".tour-t").textContent = x.t;
      card.querySelector(".tour-b").textContent = x.b;
      var ul0 = card.querySelector(".tour-ul"); if (ul0) ul0.remove();
      if (x.l) { var ul = document.createElement("ul"); ul.className = "tour-ul"; x.l.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); }); card.querySelector(".tour-b").after(ul); }
      card.querySelector(".tour-skip").hidden = i === S.length - 1;
      card.querySelector(".tour-skip").textContent = opt.skip || "건너뛰기";
      card.querySelector(".tour-btns").innerHTML = (x.app ? '<a class="tb-app" href="#app">📲 홈 화면에 앱으로 추가하기</a>' : '') +
        (i > 0 && !x.c ? '<button type="button" class="tb-prev">이전</button>' : '') +
        '<button type="button" class="tb-next">' + (x.ok || (i === S.length - 2 ? "마지막" : "다음") + ' <small>' + S.slice(0, i + 1).filter(function (q) { return !q.c; }).length + '/' + S.filter(function (q) { return !q.c; }).length + '</small>') + '</button>';
      if (card.classList.contains("on1")) { card.classList.remove("fx"); void card.offsetWidth; card.classList.add("fx"); }
      else { card.classList.add("on1"); card.classList.remove("in"); void card.offsetWidth; card.classList.add("in"); }
    }
    function settle(fn) {
      var t0 = Date.now(), x = S[i];
      (function poll() {
        var el = x.s && document.querySelector(x.s);
        if (!x.s || (el && el.getBoundingClientRect().width) || Date.now() - t0 > 1200) return fn();
        requestAnimationFrame(poll);
      })();
    }
    function position() {
      var x = S[i];
      if (x.s) {
        var el0 = document.querySelector(x.s);
        if (!el0 || !el0.getBoundingClientRect().width) { i += dir; if (i < 0) { i = 0; dir = 1; } if (i >= S.length) return end(); return show(); }
      }
      var sy = 0;
      if (x.s) {
        var el = document.querySelector(x.s);
        if (!el.closest(".tabs, .bar")) {
          var r = rectOf(el);
          if (r.top < 70 || r.bottom > window.innerHeight - 220) { sy = Math.round(Math.min(r.top - 110, document.documentElement.scrollHeight - window.innerHeight - window.scrollY)); window.scrollTo({ top: window.scrollY + sy, behavior: "smooth" }); }
        }
      }
      place(sy);
      var me = i; setTimeout(function () { if (me === i && w.isConnected) place(); }, 800);   /* 끝난 뒤 한 번만 확인(보통 그대로) */
    }
    /* 2026-11-22 장동욱 "클릭해서 새 기능 예시로 하는 법을 보여줘야지": 단계에 tap:"선택자"를 주면 손가락(👆)이 그 칸을 눌러 보여 준 뒤(진짜로 click)
       s 칸을 비춤 · skipIf: 함수 → 참이면 누르지 않음 · leave: 함수 → 그 단계를 떠날 때(다음 단계 leave가 다르면)·끝날 때 정리(열린 창 닫기 등) */
    var lastX = null;
    function leaveTo(x) { if (lastX && lastX.leave && (!x || lastX.leave !== x.leave)) { try { lastX.leave(); } catch (e) {} } lastX = x; }
    function tapDemo(x, cb) {
      var el = document.querySelector(x.tap); if (!el) return cb();
      var r0 = el.getBoundingClientRect();
      if (r0.top < 80 || r0.bottom > window.innerHeight - 240) window.scrollTo({ top: window.scrollY + r0.top - 140 });
      setTimeout(function () {
        if (!w.isConnected) return;
        var r = el.getBoundingClientRect(); place(0, x.tap);
        var f = document.createElement("div"); f.className = "tour-tap"; f.textContent = "👆";
        f.style.left = (r.left + r.width / 2) + "px"; f.style.top = (r.top + r.height / 2) + "px"; w.appendChild(f);
        requestAnimationFrame(function () { f.classList.add("on"); });
        setTimeout(function () { f.classList.add("press"); try { el.click(); } catch (e) {} }, 750);
        setTimeout(function () { f.remove(); cb(); }, 1150);
      }, 60);
    }
    function show() {
      var x = S[i];
      leaveTo(x);
      fill(x);
      function go() {
        if (x.tap && !(x.skipIf && x.skipIf())) { busy = true; tapDemo(x, function () { settle(function () { busy = false; position(); }); }); }
        else if (busy) settle(function () { busy = false; position(); });
        else position();
      }
      if (goH(x)) { busy = true; settle(go); return; }
      go();
    }
    var busy = false;
    w.addEventListener("click", function (e) {
      if (e.target.closest(".tour-skip")) return end();
      if (e.target.closest(".tb-app")) return end();
      if (busy) return;
      if (e.target.closest(".tb-prev")) { i = Math.max(0, i - 1); dir = -1; return show(); }
      if (e.target.closest(".tb-next") || e.target === hole || e.target === w) { if (i >= S.length - 1) return end(); i++; dir = 1; show(); }
    });
    window.addEventListener("resize", function rs() { if (!w.isConnected) return window.removeEventListener("resize", rs); place(); });
    requestAnimationFrame(function () { w.classList.add("on"); show(); });
  }
  function tourMaybe() {   /* route()가 홈을 그린 뒤 */
    if (!TOUR_WANT || TOUR_ON) return;
    var h = location.hash.replace("#", "");
    if (h && h !== "home") return;
    setTimeout(function () { if (TOUR_WANT && (!location.hash || location.hash === "#home")) tourStart(); }, document.body.classList.contains("ready") ? 450 : 1300);
  }
  /* ---------------- 업데이트 소식(새 기능 튜토리얼) (2026-11-20 장동욱 "대규모 업데이트 생기면 회원님들이 접속하면 튜토리얼처럼 새 기능 설명")
     WN 맨 위에 한 덩어리 추가 → 회원 폰이 홈을 열 때 아직 안 본 소식이면 한 번: 소개 카드(무엇이 생겼는지 목록) → 단계마다 그 화면으로 이동해 그 칸을 동그랗게 비춤 → 끝 카드 후 홈으로.
     본 기록은 이 폰 localStorage ptnote:<주소>:wn(마지막으로 본 id). 처음 둘러보기를 본 새 회원은 지금까지 소식은 본 걸로. WN_DAYS일 지난 소식은 저절로 안 뜸.
     ⚙️ 설정 "업데이트 소식 다시 보기"·주소 ?wn 으로 언제든(선생님 폰에서 미리보기도 이걸로). 선생님 폰·안내서 데모·iframe 안에선 저절로 안 뜸.
     단계: { h:"#화면", pre:함수(선택), s:"비출 칸 선택자", t:"제목", b:"설명(\n 줄바꿈)" } — 회원 화면에 그 칸이 없으면(그룹 PT 등) 그 단계는 저절로 건너뜀.
     새 소식 쓰는 법은 스킬 pt-update-tour. 새 탭·칸이면 처음 둘러보기(tourSteps)에도 한 줄 추가. */
  var WN_K = "ptnote:" + SLUG + ":wn", WN_DAYS = 21, WN_WANT = false;
  function wnSeen() { try { return localStorage.getItem(WN_K) || ""; } catch (e) { return ""; } }
  function wnSeenAll() { if (WN[0]) { try { localStorage.setItem(WN_K, WN[0].id); } catch (e) {} } }
  function wnFresh(w) { var d = new Date(String(w.id).slice(0, 10) + "T00:00:00"); return !isNaN(d) && (Date.now() - d) / 864e5 <= WN_DAYS; }
  function wnList() { var seen = wnSeen(); return WN.filter(function (w) { return w.id > seen && wnFresh(w) && (!w.need || w.need()); }).slice(0, 2); }
  try {
    if (!COACH_MODE && !DEMO && window.self === window.top) {
      if (TOUR_WANT) wnSeenAll();   /* 새 회원은 처음 둘러보기만 */
      else WN_WANT = wnList().length > 0;
    }
  } catch (e) {}
  if (/[?&]wn(pop)?\b/.test(location.search)) WN_WANT = true;
  function wnSteps(L) {
    var items = [], steps = [];
    L.forEach(function (w) { items = items.concat(w.items || []); steps = steps.concat(w.steps || []); });
    return [{ c: 1, h: "#home", t: "새 기능이 생겼어요 🎉", b: tourName() + "님, PT노트가 업데이트됐어요!", l: items, ok: "보러 가기" }]   /* 2026-11-22 "뭐뭐 추가됐다부터 보여줘야지" — 소개 카드는 그대로 */
      .concat(steps)
      .concat([{ c: 1, h: "#home", t: "업데이트 둘러보기 끝! 💪", b: "다시 보고 싶으면 오른쪽 위 펌핑이 → ⚙️ 설정이나\n🔔 공지에서 '새 기능 둘러보기'를 누르면 돼요.", ok: "확인" }]);
  }
  function wnStart(force) {   /* force: true = 최신 소식, "날짜 id" = 그 소식(공지의 '새 기능 둘러보기') */
    var L = force === true || force === "pop" ? WN.slice(0, 1) : force ? WN.filter(function (w) { return w.id === force; }) : wnList(); if (!L.length || TOUR_ON) return;
    var done = function () {
      if (COACH_MODE || DEMO) return;
      if (!force || force === "pop") wnSeenAll(); else { var top = L.reduce(function (a, w) { return w.id > a ? w.id : a; }, wnSeen()); try { localStorage.setItem(WN_K, top); } catch (e) {} }
      WN_WANT = false;
      var ks = (M.notices || []).filter(function (n) { return n.wn && L.some(function (w) { return w.id === n.wn; }); }).map(nKey);
      lsAdd(NSEEN_KEY, ks); lsAdd(NPOP_KEY, ks); nDot();   /* 둘러본 소식은 공지 팝업·빨간 점에서도 뺌 */
    };
    if (force === "pop" || !force) return wnPop(L, done);   /* 저절로 뜨는 소식 = 강제 확인 팝업(2장까지) · 다시 보기(설정·공지·?wn)는 예전 둘러보기 그대로 */
    tourStart(wnSteps(L), { skip: "나중에 볼게요", done: done });
  }
  /* 2026-12-07 개편 6단계 — 소식 팝업 강제 확인(시안 NewsPopup, 장동욱 "새 기능 나오면 강제로 보게 · 2장까지"):
     건너뛰기·닫기 없음, 뒤 화면 안 눌림, 마지막 장 "확인했어요"를 눌러야 닫힘. 소식 하나에 2장까지(w.pop [{t, b, img|art, need}] — 없으면 제목+items 한 장).
     미리보기는 주소 끝 ?wnpop (본 기록 안 남김은 아님 — 회원 폰과 같게 동작). */
  function wnPages(L) {
    var P = [];
    L.forEach(function (w) { P = P.concat((w.pop || [{ t: w.t, l: (w.items || []).slice(0, 4) }]).filter(function (x) { return !x.need || x.need(); }).slice(0, 2)); });
    return P.slice(0, 2);   /* 안 본 소식이 여러 개여도 모두 합쳐 2장(최신 먼저) — 나머지는 공지 목록에서 */
  }
  function wnPop(L, done) {
    var P = wnPages(L), i = 0; if (!P.length) return done();
    TOUR_ON = true; WN_WANT = false;
    document.querySelectorAll(".npop-wrap").forEach(function (x) { x.remove(); });
    var w = document.createElement("div"); w.className = "wnp"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "새 기능 소식");
    w.innerHTML = '<div class="wnp-card"><div class="wnp-top"><span class="wnp-tag">새 기능</span><span class="wnp-no"></span></div><div class="wnp-art" hidden></div><b class="wnp-t"></b><p class="wnp-b" hidden></p><ul class="wnp-ul" hidden></ul><div class="wnp-dots"></div><button type="button" class="wnp-ok"></button></div>';
    document.body.appendChild(w);
    var q = function (c) { return w.querySelector(c); };
    function draw() {
      var x = P[i], last = i >= P.length - 1, art = q(".wnp-art"), b = q(".wnp-b"), ul = q(".wnp-ul");
      q(".wnp-no").textContent = P.length > 1 ? (i + 1) + " / " + P.length : "";
      art.hidden = !(x.img || x.art); art.innerHTML = x.img ? '<img src="' + esc(x.img) + '" alt="">' : (x.art || "");
      q(".wnp-t").textContent = x.t || "";
      b.hidden = !x.b; b.textContent = x.b || "";
      ul.hidden = !x.l; ul.innerHTML = (x.l || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
      q(".wnp-dots").innerHTML = P.length > 1 ? P.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join("") : "";
      q(".wnp-ok").textContent = last ? "확인했어요" : "다음";
      q(".wnp-card").scrollTop = 0;
    }
    q(".wnp-ok").addEventListener("click", function () {
      if (i < P.length - 1) { i++; return draw(); }
      w.classList.remove("on"); setTimeout(function () { w.remove(); }, 260);
      TOUR_ON = false; done(); setTimeout(function () { if (!DEMO) showNoticePop(); }, 600);
    });
    draw(); requestAnimationFrame(function () { w.classList.add("on"); try { q(".wnp-ok").focus({ preventScroll: true }); } catch (e) {} });
  }
  function wnMaybe() {
    if (!WN_WANT || TOUR_ON || TOUR_WANT) return;
    setTimeout(function () { if (WN_WANT && !TOUR_ON) wnStart(/[?&]wnpop\b/.test(location.search) ? "pop" : /[?&]wn\b/.test(location.search)); }, document.body.classList.contains("ready") ? 600 : 1500);
  }
  /* 2026-12-11 장동욱 "펌핑이 상단 설정 아이콘이랑 합치기" — ⚙️ 메뉴 항목을 펌핑이 목록 창(맨 아래 '⚙️ 설정')에서도 같이 씀 */
  function gmItems(E) {
    return '<a href="#home" role="menuitem" data-tour="1"><span>🧭</span><b>앱 사용법 다시 보기</b></a>' +
      (WN.length ? '<a href="#home" role="menuitem" data-wn="1"><span>🆕</span><b>새 기능 둘러보기</b></a>' : '') +   /* 2026-11-20 "상단 설정 아이콘에도 새 기능 둘러보기" — 최신 업데이트 소식 */
      (document.querySelector(".pump-fab") ? '<a href="#" role="menuitemcheckbox" class="gm-sw" aria-checked="' + !pumpOff() + '" data-pumpoff="1"><span>😈</span><b>펌핑이</b><i class="jk-sw" aria-hidden="true"></i></a>' : '') +   /* 2026-11-27 펌핑이 끄기 */
      ((M.pet || PF_VIS) && !DEMO && !TRY ? '<a href="#" role="menuitemcheckbox" class="gm-sw" aria-checked="' + !petOff() + '" data-petoff="1"><span>🐾</span><b>펫</b><i class="jk-sw" aria-hidden="true"></i></a>' : '') +   /* 2026-11-20 펫 집어넣기 옵션 */
      (typeof xmSeason === "function" && xmSeason() ? '<a href="#" role="menuitemcheckbox" class="gm-sw" aria-checked="' + !xmOff() + '" data-xmoff="1"><span>🎄</span><b>크리스마스 꾸미기</b><i class="jk-sw" aria-hidden="true"></i></a>' : '') +   /* 2026-12-11 크리스마스 꾸미기·눈 끄기 */
      '<a href="#app" role="menuitem"><span>📲</span><b>' + (E.standalone ? '홈 화면 앱 설치 안내' : '홈 화면에 앱으로 추가하기') + '</b></a>' +
      '<div class="gm-theme" role="group" aria-label="다크 모드"><span>🌙</span><b>다크 모드</b><i>' +
      [["auto", "자동"], ["dark", "켜기"], ["light", "끄기"]].map(function (o) { return '<button type="button" data-th="' + o[0] + '"' + (themeGet() === o[0] ? ' aria-pressed="true"' : '') + '>' + o[1] + '</button>'; }).join("") + '</i></div>';   /* 2026-11-13 "앱아이콘 설치 옵션 왜 뺐냐" — 앱으로 열었어도 항상 보이게 */
  }
  function gmTheme(m) {   /* 다크 모드 자동·켜기·끄기 — 메뉴는 열어 둔 채 바로 바뀜 */
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-th]"); if (!b) return;
      try { if (b.getAttribute("data-th") === "auto") localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, b.getAttribute("data-th")); } catch (er) {}
      themeApply();
      Array.prototype.forEach.call(m.querySelectorAll("[data-th]"), function (x) { if (x === b) x.setAttribute("aria-pressed", "true"); else x.removeAttribute("aria-pressed"); });
    });
  }
  /* 위 막대 ⚙️ 설정 (2026-11-13 "상단 지수 아이콘 옆에 설정 아이콘 — 앱 사용법·홈 화면 앱 추가, 기존 항목 없애고") */
  function gearMenu() {
    var old = document.getElementById("gearMenu"); if (old) { old.remove(); return; }
    var E = typeof instEnv === "function" ? instEnv() : { standalone: true }, g = document.getElementById("gearBtn");
    var m = document.createElement("div"); m.id = "gearMenu"; m.className = "gmenu"; m.setAttribute("role", "menu");
    m.innerHTML = gmItems(E);
    document.body.appendChild(m);
    var r = g.getBoundingClientRect();
    m.style.top = (r.bottom + 8) + "px"; m.style.right = Math.max(10, window.innerWidth - r.right - 40) + "px";
    requestAnimationFrame(function () { m.classList.add("on"); });
    setTimeout(function () {
      gmTheme(m);
      document.addEventListener("click", function cl(e) { if (e.target.closest("#gearMenu .gm-theme, #gearMenu [data-petoff], #gearMenu [data-xmoff]")) return;   /* 2026-12-18 토글 통일: 펫·크리스마스 스위치는 메뉴를 연 채로 켬/끔 */
        /* 2026-11-18 장동욱 "설정 아이콘 누르면 켜지고 한 번 더 누르면 꺼지는 토글": 열린 채로 ⚙️를 또 누르면 닫히기만(전엔 닫혔다 바로 다시 열렸음) */
        if (e.target.closest("#gearBtn")) { e.stopPropagation(); e.preventDefault(); m.remove(); document.removeEventListener("click", cl, true); return; }
        if (!e.target.closest("#gearMenu a")) { m.remove(); } else setTimeout(function () { m.remove(); }, 50); document.removeEventListener("click", cl, true); }, true);
    }, 0);
  }
  (function () { var g = document.getElementById("gearBtn"); if (g) g.addEventListener("click", function (e) { e.stopPropagation(); gearMenu(); }); })();
  document.addEventListener("click", function (e) {
    var po = e.target.closest("[data-petoff]");
    if (po) { e.preventDefault(); petOffSet(!petOff()); po.setAttribute("aria-checked", String(!petOff())); return; }
    var pmo = e.target.closest("[data-pumpoff]");
    if (pmo) { e.preventDefault(); pumpOffSet(!pumpOff()); var gm = document.getElementById("gearMenu"); if (gm) gm.remove(); return; }
    var wa = e.target.closest("[data-wn]");
    if (wa) { e.preventDefault(); if (location.hash && location.hash !== "#home") { LINKAT = Date.now(); location.hash = "#home"; } window.scrollTo(0, 0); var wid = wa.getAttribute("data-wn"); setTimeout(function () { wnStart(wid === "1" ? true : wid); }, 500); return; }
    var a = e.target.closest("[data-tour]"); if (!a) return;
    TOUR_WANT = true;
    if (!location.hash || location.hash === "#home") { e.preventDefault(); window.scrollTo(0, 0); tourMaybe(); }
  });

  function zoomReset() {   /* 화면이 바뀔 때 남아 있는 확대·축소 움직임은 모두 지움 */
    var v = document.getElementById("view"); if (!v) return;
    try { if (v.getAnimations) v.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
    v.style.transform = ""; v.style.transformOrigin = ""; v.style.clipPath = "";
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) zoomReset(); });
  window.addEventListener("pageshow", zoomReset);
  /* 2026-11-24 펌핑이 — 운동 질문 AI. 오른쪽 아래 떠 있는 버튼 → 아래에서 올라오는 대화창.
     창고 POST a=pump {q, h(최근 대화 6개), ctx(회원 루틴 요약)} → {a, left}. 회원 한 명 하루 15개(창고에서 셈). 대화는 폰에 ptnote:<주소>:pump (최근 30개) */
  /* 2027-01-01 장동욱 "펌핑이 더 귀엽게 → ㅇㅇ ㄱㄱ 움직임?": 펌핑이를 블렌더 3D 그림으로(assets/pump3d/<표정>.webp, 만드는 코드 _tools/make_icons3d.py pump_<표정> → _tools/make_pump3d_post.py).
     틀(svg.pf·g.pf-body·viewBox)은 예전과 같아서 크기·표정별 움직임 CSS가 그대로 먹음. 눈 깜빡임 = 눈 감은 그림(_b)을 위에 겹쳐 깜빡(.pf3b), 숨쉬듯 둥실 = .pf3 기본 움직임. 반짝이·땀·하트·zz는 예전 SVG 그대로 얹음. site.js pump3d:false면 예전 그림 */
  var PUMP3D = !(window.SITE && window.SITE.pump3d === false), P3B = { base: 1, worry: 1, no: 1 };
  function pumpFace(mood) {
    mood = mood || "base";
    if (!PUMP3D) return pumpFace2(mood);
    var ex = /(<(?:g class="pf-dots"|path class="pf-(?:spark|sweat|heart)"|text class="pf-zz")[\s\S]*?)<\/g><\/svg>$/.exec(pumpFace2(mood));
    var im = function (f, c) { return '<image' + (c ? ' class="' + c + '"' : '') + ' href="' + BASE + 'pump3d/' + f + '.webp" x="-71" y="-66" width="142" height="127.3"/>'; };   /* 틀보다 1.22배 크게(덤벨이 작아진 만큼) — svg.pf3 overflow visible */
    return '<svg class="pf pf3 pf-' + mood + '" viewBox="-58 -54 116 104" aria-hidden="true"><g class="pf-body">' + im(mood) + (P3B[mood] ? im(mood + "_b", "pf3b") : '') + (ex ? ex[1] : '') + '</g></svg>';
  }
  function pumpFace2(mood) {   /* 2026-11-24 표정: base·think·cheer·worry·eat·no·dizzy·surprise·lift — 눈 깜빡임·꼬리 흔들기는 CSS(.pf-*) */
    mood = mood || "base";
    var K = "#1A1A1A", eyes, mouth = "", extra = "", face = "#E1141E";
    var dot = '<ellipse cx="-10" cy="-3" rx="3.5" ry="5" fill="' + K + '"/><ellipse cx="10" cy="-3" rx="3.5" ry="5" fill="' + K + '"/><circle cx="-8.7" cy="-5" r="1.3" fill="#fff"/><circle cx="11.3" cy="-5" r="1.3" fill="#fff"/>';
    var happy = '<path d="M-14 -2 Q-10 -8 -6 -2M6 -2 Q10 -8 14 -2" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>';
    var smile = '<path d="M-8 9 Q0 16 8 9" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/><path d="M3 12 L5 16.5 L7 11" fill="#fff"/>';
    if (mood === "think") { eyes = '<ellipse cx="-7" cy="-6" rx="3" ry="4.5" fill="' + K + '"/><ellipse cx="13" cy="-6" rx="3" ry="4.5" fill="' + K + '"/>'; mouth = '<circle cx="3" cy="11" r="3.5" fill="' + K + '"/>';
      extra = '<g class="pf-dots"><circle cx="30" cy="-36" r="2.5" fill="#9A9A9A"/><circle cx="37" cy="-43" r="3.5" fill="#9A9A9A"/></g>'; }
    else if (mood === "cheer" || mood === "lift") { eyes = happy; mouth = '<path d="M-9 7 Q0 21 9 7 Z" fill="' + K + '"/><path d="M-3 7.5 L-1 11 L1 7.5 Z" fill="#fff"/>';
      extra = '<path class="pf-spark" d="M-40 -44 L-38 -38 L-32 -36 L-38 -34 L-40 -28 L-42 -34 L-48 -36 L-42 -38 Z M44 -48 L45.5 -43 L50 -41.5 L45.5 -40 L44 -35 L42.5 -40 L38 -41.5 L42.5 -43 Z" fill="#FFC531"/>'; }
    else if (mood === "worry") { eyes = dot + '<path d="M-15 -13 L-6 -10 M15 -13 L6 -10" stroke="' + K + '" stroke-width="2.2" stroke-linecap="round"/>'; mouth = '<path d="M-6 13 Q0 8 6 13" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>';
      extra = '<path class="pf-sweat" d="M24 -18 Q20 -10 24 -7 Q28 -10 24 -18 Z" fill="#6EC6FF"/>'; }
    else if (mood === "eat") { eyes = happy; mouth = '<ellipse class="pf-chew" cx="0" cy="11" rx="5" ry="3.5" fill="' + K + '"/>'; }
    else if (mood === "no") { eyes = dot; mouth = '<path d="M-6 11 H6" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>'; }
    else if (mood === "dizzy") { face = "#B80D16"; eyes = '<path d="M-14 -7 L-6 1 M-6 -7 L-14 1 M6 -7 L14 1 M14 -7 L6 1" stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"/>'; mouth = '<path d="M-8 12 Q-4 8 0 12 Q4 16 8 12" fill="none" stroke="' + K + '" stroke-width="2.3" stroke-linecap="round"/>'; }
    else if (mood === "surprise") { eyes = '<circle cx="-10" cy="-4" r="5.5" fill="#fff" stroke="' + K + '" stroke-width="2"/><circle cx="10" cy="-4" r="5.5" fill="#fff" stroke="' + K + '" stroke-width="2"/><circle cx="-10" cy="-4" r="2.4" fill="' + K + '"/><circle cx="10" cy="-4" r="2.4" fill="' + K + '"/>'; mouth = '<ellipse cx="0" cy="12" rx="4" ry="5" fill="' + K + '"/>'; }
    else if (mood === "wink") { eyes = '<ellipse cx="-10" cy="-3" rx="3.5" ry="5" fill="' + K + '"/><circle cx="-8.7" cy="-5" r="1.3" fill="#fff"/><path d="M6 -3 Q10 -7 14 -3" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>'; mouth = smile;
      extra = '<path class="pf-spark" d="M30 -40 L31.5 -35 L36 -33.5 L31.5 -32 L30 -27 L28.5 -32 L24 -33.5 L28.5 -35 Z" fill="#FFC531"/>'; }
    else if (mood === "love") { eyes = '<path d="M-10 2 C-17 -4 -15 -10 -10 -7 C-5 -10 -3 -4 -10 2 Z M10 2 C3 -4 5 -10 10 -7 C15 -10 17 -4 10 2 Z" fill="' + K + '"/>'; mouth = '<path d="M-8 9 Q0 17 8 9" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>';
      extra = '<path class="pf-heart" d="M34 -30 C27 -36 29 -43 34 -40 C39 -43 41 -36 34 -30 Z" fill="#FF6B8A"/>'; }
    else if (mood === "tongue") { eyes = happy; mouth = '<path d="M-8 8 Q0 14 8 8" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/><path class="pf-tongue" d="M-1 11 Q-1 20 4 20 Q8 20 7 11 Z" fill="#FF8FA8"/>'; }
    else if (mood === "sleepy") { eyes = '<path d="M-14 -3 H-6 M6 -3 H14" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>'; mouth = '<ellipse cx="0" cy="11" rx="3" ry="2.2" fill="' + K + '"/>';
      extra = '<text class="pf-zz" x="26" y="-30" font-size="14" font-weight="800" fill="#9A9A9A">z</text>'; }
    else { eyes = dot; mouth = smile; }
    return '<svg class="pf pf-' + mood + '" viewBox="-58 -54 116 104" aria-hidden="true"><g class="pf-body">' +
      '<g class="pf-tail"><path d="M8 26 Q20 46 34 42" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/><path d="M30 36 L42 40 L32 48 Z" fill="' + K + '"/></g>' +
      '<g class="pf-bell"><rect x="-44" y="-6" width="88" height="9" rx="3" fill="#555"/><rect x="-54" y="-30" width="16" height="56" rx="4" fill="' + K + '"/><rect x="38" y="-30" width="16" height="56" rx="4" fill="' + K + '"/>' +
      '<rect x="-54" y="-6" width="16" height="8" fill="#E1141E"/><rect x="38" y="-6" width="16" height="8" fill="#E1141E"/></g>' +
      '<path class="pf-horn" d="M-18 -20 Q-28 -36 -15 -44 Q-15 -31 -7 -25 Z M18 -20 Q28 -36 15 -44 Q15 -31 7 -25 Z" fill="' + K + '"/>' +
      '<circle r="28" fill="' + face + '"/><ellipse cx="-18" cy="6" rx="4.5" ry="2.5" fill="#F7A1A1"/><ellipse cx="18" cy="6" rx="4.5" ry="2.5" fill="#F7A1A1"/>' +
      '<g class="pf-eyes">' + eyes + '</g>' + mouth + extra + '</g></svg>';
  }
  var PUMP_MOODS = { "걱정": "worry", "냠냠": "eat", "덤벨": "lift", "응원": "cheer", "절레": "no", "기본": "base" };
  function pumpGuess(q) {   /* 창고가 표정을 안 보내 줄 때(예전 배포) 질문 글자로 짐작 */
    if (/아프|아파|통증|부상|저림|저려|찌릿|시큰|다쳤|삐끗|디스크/.test(q)) return "worry";
    if (/먹|식단|단백질|탄수|지방|칼로리|다이어트|음식|밥|간식|보충제/.test(q)) return "eat";
    if (/자세|루틴|무게|세트|횟수|스쿼트|데드|벤치|프레스|로우|풀다운|런지|운동/.test(q)) return "lift";
    return "cheer";
  }
  function pumpCtx() {
    var r = M.routine || {}, out = ["이름: " + String(M.name || "").slice(-2) + "님", "성별: " + (M.sex === "F" ? "여" : "남")];
    if (r.title) out.push("루틴: " + r.title);
    if (r.plan && r.plan.length) out.push("방향: " + r.plan.join(" / "));
    if (r.cardio) out.push("유산소: " + (r.cardio.minutes || "") + "분 " + (r.cardio.options || ""));
    (r.days || []).forEach(function (d) {
      out.push((d.day || "") + " " + (d.part || "") + ": " + (d.items || []).map(function (x) { return x.name + (x.tip ? "(" + x.tip + ")" : ""); }).join(", "));
    });
    var wd = "일월화수목금토".charAt(new Date().getDay());
    out.push("오늘: " + wd + "요일");
    return out.join("\n").slice(0, 1500);
  }
  /* 2026-11-26 펌핑이 = 빠진 것 챙기는 알림이 (장동욱 "펌핑이 필요없는 거 같은데 → 1번으로 가자")
     대화창·쌤께 질문 남기기·AI 답변·앱 쓰는 법은 뺌(다시 넣지 말 것 — 질문은 카톡으로 하심). 묻지 않아도 먼저 챙겨 주는 역할만:
     todo() = 쌤 답장(아침에 남긴 질문이 있던 회원만) · 오늘 운동 · 식단 사진(12시 이후) · 이번 달 눈바디 · 인바디 30일 · 이번 주 남은 운동(목요일부터) · 새 복습지 · 새 공지
     접속하면 제일 급한 것 하나를 말풍선으로(항목마다 cd일에 한 번, ptnote:<주소>:pumpn) → 말풍선·펌핑이를 누르면 챙길 것 목록(.pump-card) → 누르면 그 화면으로.
     응원 pumpCheer("att"|"check"|"badge")와 4일 넘게 안 오면 졸린 얼굴은 그대로. */
  var PUMP = null, PUMP_KV = null;
  function pumpCheer(kind) { if (PUMP) PUMP.cheer(kind); }
  function pumpServer(kv) { if (kv) PUMP_KV = kv; if (PUMP) PUMP.server(); }
  var PUMP_OFF_K = "ptnote:" + RT_SLUG + ":pumpoff";   /* 2026-11-27 "끄는 옵션" — ⚙️ 설정 · 목록 창 맨 아래 */
  function pumpOff() { try { return localStorage.getItem(PUMP_OFF_K) === "1"; } catch (e) { return false; } }
  function pumpOffSet(on) {
    try { if (on) localStorage.setItem(PUMP_OFF_K, "1"); else localStorage.removeItem(PUMP_OFF_K); } catch (e) {}
    document.documentElement.classList.toggle("pump-off", !!on);
    if (PUMP) { PUMP.close(); if (!on) PUMP.repick(); }
  }
  if (pumpOff()) document.documentElement.classList.add("pump-off");
  function pumpInit() {
    if (DEMO || document.querySelector(".pump-fab")) return;
    if (!SITE.pump && !/[?&]pump=1/.test(location.search)) return;   /* site.js pump: true 면 모든 회원에게 보임 */
    var LS = "ptnote:" + SLUG + ":pump", LS_A = "ptnote:" + SLUG + ":pumpans", LS_N = "ptnote:" + SLUG + ":pumpn", LS_S = "ptnote:" + SLUG + ":pumpseen";
    var log = [], ANS = {}, idle = "base", card = null, nudged = false;
    try { log = JSON.parse(localStorage.getItem(LS) || "[]") || []; } catch (e) { log = []; }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function lsObj(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
    function dayGap(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }
    var fab = document.createElement("button");
    fab.type = "button"; fab.setAttribute("aria-label", "펌핑이 — 오늘 챙길 것 보기");
    document.body.appendChild(fab);
    /* v3 아일랜드: 위 가운데 검은 알약. 펌핑이·말풍선·챙길 것 창이 이 안에 들어가고 v3Fit이 내용 크기만큼 늘림 */
    var ISL = null;
    if (V3) { ISL = document.createElement("div"); ISL.className = "v3-isl"; ISL.appendChild(fab); var dm = document.createElement("div"); dm.className = "v3-dim"; document.body.appendChild(dm); document.body.appendChild(ISL); document.documentElement.classList.add("v3-on"); }
    function v3Fit() {
      if (!ISL) return;
      var w, h, r, W = Math.min(366, window.innerWidth - 24);
      ISL.classList.toggle("open", !!card); ISL.classList.toggle("tip", !card && !!tipEl); document.documentElement.classList.toggle("isl-open", !!card);
      if (card) { w = W; h = card.offsetHeight; r = 40; }
      else if (tipEl) { w = tipEl.offsetWidth; h = tipEl.offsetHeight; r = Math.min(34, h / 2); }
      else { var lb = fab.querySelector(".v3-lb"); w = Math.max(120, (lb ? lb.offsetWidth : 60) + (pumpOff() ? 36 : 76)); h = 44; r = 22; }
      ISL.style.width = Math.ceil(w) + "px"; ISL.style.height = Math.ceil(h) + "px"; ISL.style.borderRadius = r + "px";
    }
    if (ISL && window.MutationObserver) new MutationObserver(function () { v3Fit(); }).observe(ISL, { childList: true });
    if (document.fonts && document.fonts.ready && ISL) document.fonts.ready.then(function () { v3Fit(); });
    /* 2026-12-11 장동욱 "펌핑이 상단 설정 아이콘이랑 합치기" → 합친 안: 회원 화면은 위 막대 ⚙️ 자리에 펌핑이(빼꼼 안 함),
       누르면 챙길 것 + 오류 제보 + 맨 아래 '⚙️ 설정'(gmItems) 한 창. 펌핑이를 숨긴 회원은 ⚙️가 다시 보임(html.pump-bar:not(.pump-off) #gearBtn 숨김).
       선생님 폰(COACH_MODE)도 회원과 똑같이 위 막대(12-11 "공지만 뜨고 펌핑이 안 보인다" — 선생님 폰은 늘 COACH_MODE라 예전 빼꼼으로 보였음). 예전 방식으로 되돌리려면 site.js pumpTop: false */
    var TOP = SITE.pumpTop !== false && !!document.getElementById("gearBtn");
    if (TOP) document.documentElement.classList.add("pump-bar");
    /* 2026-11-27 "빼꼼 위치도 랜덤(플랜카드에 숨는다던지 아이콘에 숨는다던지)" — 화면이 바뀔 때·40초마다 숨을 곳을 새로 고름:
       edge = 왼쪽 화면 끝 / el = 플랜카드(.hero·.thero·.rp-home)나 아이콘 칸 위 모서리 뒤에서 머리만(.pk-el, 아래는 clip-path로 가림, 스크롤 따라감).
       숨은 칸이 화면 밖으로 나가면 잠깐 숨었다가 스크롤이 멈추면 다른 곳으로. 말풍선·목록 창은 pkNear로 펌핑이 옆에 */
    var PK = { m: "edge", y: 210 }, pkRaf = 0, pkST = 0, PK_V = 30;
    function pkCands() {
      var v = document.getElementById("view"), out = [], bar = document.querySelector(".bar"), bt = bar ? bar.getBoundingClientRect().bottom : 0;
      if (!v) return out;
      [[".hero, .thero, .rp-home", "hero"], [".th-tile, .w2c, .hatt, .hib > *, .hi-vid", "icon"]].forEach(function (g) {
        [].forEach.call(v.querySelectorAll(g[0]), function (e) {
          var r = e.getBoundingClientRect();
          if (r.width >= 64 && r.height >= 44 && r.top > bt + PK_V + 16 && r.top < window.innerHeight - 160) out.push({ el: e, k: g[1] });
        });
      });
      return out;
    }
    function pkPick() {
      if (TOP) { pkPlace(); fab.classList.remove("pk-move", "pk-hide"); return; }
      if (card && !fab.classList.contains("pk-move")) return;
      var c = pkCands(), hs = c.filter(function (x) { return x.k === "hero"; }), ic = c.filter(function (x) { return x.k === "icon"; }), r = Math.random(), ch = null;
      if (r < .4 && hs.length) ch = pick(hs); else if (r < .8 && ic.length) ch = pick(ic); else if (r >= .8 && c.length && Math.random() < .5) ch = pick(c);
      /* 2026-11-27 "페이지 넘길 때마다 순간이동, 난잡함 → 부드럽게": 한 번만(pkGo로 모아서) · 쏙 가라앉아 사라졌다가(.pk-move, .38초) 새 자리에서 천천히 쏙 올라옴 */
      var gone = fab.classList.contains("pk-move") || !fab.isConnected || fab.classList.contains("pk-hide");
      fab.classList.add("pk-move");
      setTimeout(function () {
        PK = ch ? { m: "el", el: ch.el, fx: ch.k === "hero" ? .12 + Math.random() * .76 : .2 + Math.random() * .6 } : { m: "edge", y: 150 + Math.round(Math.random() * Math.max(40, window.innerHeight * .5 - 150)) };
        pkPlace();
        requestAnimationFrame(function () { requestAnimationFrame(function () { fab.classList.remove("pk-move"); if (tipEl) pkNear(tipEl); if (card) pkNear(card); }); });
      }, gone ? 0 : 380);
    }
    var pkT = 0;
    function pkGo(ms) { clearTimeout(pkT); pkT = setTimeout(pkPick, ms); }
    function pkPlace() {
      pkRaf = 0;
      if (ISL) { if (fab.parentNode !== ISL) ISL.insertBefore(fab, ISL.firstChild); if (!ISL.isConnected) document.body.appendChild(ISL); fab.classList.remove("pk-el", "pk-hide"); return; }
      if (TOP) { var gb = document.getElementById("gearBtn"); if (gb && fab.nextSibling !== gb) gb.parentNode.insertBefore(fab, gb); fab.classList.remove("pk-el", "pk-hide"); fab.style.left = fab.style.top = fab.style.bottom = ""; return; }
      if (PK.m !== "el") { if (fab.parentNode !== document.body) document.body.appendChild(fab); fab.classList.remove("pk-el", "pk-hide"); fab.style.left = fab.style.top = ""; fab.style.bottom = PK.y + "px"; return; }
      var el = PK.el; if (!el || !el.isConnected) { PK = { m: "edge", y: 210 }; pkPlace(); return; }
      var r = el.getBoundingClientRect(), bar = document.querySelector(".bar"), bt = bar ? bar.getBoundingClientRect().bottom : 0, W = 58;
      /* 2026-11-27 "스크롤하면 뒤늦게 따라옴"(2차) — 펌핑이를 숨는 칸과 같은 상자(잘리지 않는 가장 가까운 조상 pkHost) 안에 넣어서
         브라우저가 본문이랑 한 덩어리로 스크롤하게 함 → 스크롤 중엔 자바스크립트로 안 옮김. 화면이 바뀌어 본문이 새로 그려지면 pkPick이 다시 붙임 */
      var host = pkHost(el); if (fab.parentNode !== host) host.appendChild(fab);
      var hr = host.getBoundingClientRect();
      fab.classList.add("pk-el"); fab.style.bottom = "";
      fab.style.left = Math.round(r.left - hr.left + host.scrollLeft - host.clientLeft + PK.fx * Math.max(0, r.width - W)) + "px";
      fab.style.top = Math.round(r.top - hr.top + host.scrollTop - host.clientTop - PK_V) + "px";
      pkVis(r, bt);
    }
    function pkHost(el) {   /* el 위로 올라가며 overflow가 안 잘리는 첫 조상(없으면 #view) — 그 상자를 기준(relative)으로 */
      var v = document.getElementById("view"), h = el.parentElement;
      while (h && h !== v && h !== document.body) {
        var cs = getComputedStyle(h);
        if (cs.overflowX === "visible" && cs.overflowY === "visible" && cs.position !== "sticky" && cs.position !== "fixed") break;
        if (/auto|scroll/.test(cs.overflowY) && h.scrollHeight > h.clientHeight + 2) break;   /* 세로로 스크롤되는 상자 안이면 그 상자에 붙여야 같이 스크롤됨(아이패드 대비) */
        h = h.parentElement;
      }
      h = h || v || document.body;
      if (getComputedStyle(h).position === "static") h.style.position = "relative";
      return h;
    }
    function pkVis(r, bt) {
      if (PK.m !== "el" || !PK.el) return;
      if (!r) { r = PK.el.getBoundingClientRect(); var bar = document.querySelector(".bar"); bt = bar ? bar.getBoundingClientRect().bottom : 0; }
      fab.classList.toggle("pk-hide", r.top - PK_V < bt || r.top > window.innerHeight - 110 || r.width < 10);
    }
    function pkNear(el) {   /* 말풍선·목록 창을 펌핑이 옆에 — 2026-11-27 "누르면 챙겨봤어요 칸에 가려진다" → 펌핑이(쏙 나온 모습까지)와 안 겹치게 위·아래 중 넓은 쪽, 모자라면 창 높이를 줄이고 안에서 스크롤 */
      if (ISL) { el.setAttribute("data-sy", window.scrollY); v3Fit(); return; }
      el.style.maxHeight = ""; el.style.overflowY = "";
      var f = fab.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, top, bot, x, TOPM = 64, BOTM = window.innerHeight - 84;
      if (TOP) { top = f.top; bot = f.bottom; x = f.right - w + 6; }
      else if (PK.m === "el" && !fab.classList.contains("pk-hide")) { var isOut = fab.classList.contains("is-out"); top = isOut ? f.top : f.top - 28; bot = isOut ? f.bottom : f.top + PK_V; x = f.left; }
      else { top = f.top; bot = f.bottom; x = 10; }
      var up = top - 10 - TOPM, dn = BOTM - (bot + 10), below, y;
      if (h <= up) { below = false; y = top - 10 - h; }
      else if (h <= dn) { below = true; y = bot + 10; }
      else { below = dn > up; var room = Math.max(120, below ? dn : up); el.style.maxHeight = room + "px"; el.style.overflowY = "auto"; h = Math.min(h, room); y = below ? bot + 10 : top - 10 - h; }
      el.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, x - 6))) + "px"; el.style.top = Math.round(y) + "px";
      el.style.right = "auto"; el.style.bottom = "auto"; el.classList.toggle("pk-below", below);
      el.setAttribute("data-sy", window.scrollY);
    }
    window.addEventListener("scroll", function () {
      if (PK.m === "el" && !pkRaf) pkRaf = requestAnimationFrame(function () { pkRaf = 0; pkVis(); });
      var op = card || tipEl; if (op && Math.abs(window.scrollY - (+op.getAttribute("data-sy") || 0)) > 60) { if (card) closeCard(); if (tipEl) { tipEl.remove(); tipEl = null; } }   /* 스크롤하면 떠 있던 창은 닫음 */
      clearTimeout(pkST); pkST = setTimeout(function () { if (fab.classList.contains("pk-hide")) pkGo(0); }, 900);
    }, { passive: true });
    window.addEventListener("resize", function () { pkPlace(); });
    window.addEventListener("hashchange", function () { if (TOP) return; fab.classList.add("pk-move"); pkGo(700); });   /* 화면 바뀌면 먼저 쏙 숨고, 새 화면이 다 그려진 뒤 한 번만 나타남 */
    pkGo(1200);
    setInterval(function () { if (!document.hidden && !card && !tipEl) pkGo(0); }, 60000);   /* 말풍선·목록이 떠 있을 땐 자리 안 바꿈 */
    function pkLost() { if (fab.isConnected) return; if (!TOP) fab.classList.add("pk-move"); PK = { m: "edge", y: PK.y || 210 }; pkPlace(); if (!card && !tipEl) pkGo(650); }   /* 본문이 새로 그려져 같이 지워졌으면 다시 붙임 */
    (function () { var v = document.getElementById("view"); if (v && window.MutationObserver) new MutationObserver(function () { if (!fab.isConnected) pkLost(); }).observe(v, { childList: true, subtree: true }); })();
    setInterval(function () { if (document.hidden) return; if (!fab.isConnected) { pkLost(); return; } if (PK.m === "el" && !card && !tipEl) pkPlace(); }, 1500);   /* 사진이 늦게 떠서 칸이 밀려도 따라감 */
    function awayDays() {
      var a = (attLoad() || []).slice().sort(), last = a[a.length - 1]; if (!last) return 0;
      var d = dayGap(last, ymd(new Date())); return d > 0 ? d : 0;
    }
    /* 챙길 것 목록 — 위에서부터 급한 순서 */
    function todo() {
      var out = [], now = new Date(), today = ymd(now), hr = now.getHours(), att = attLoad() || [];
      var seenA = lsArr(LS_A);
      Object.keys(ANS).forEach(function (id) {
        if (seenA.indexOf(id) >= 0) return;
        var q = log.filter(function (x) { return x.id === id; })[0];
        out.push({ k: "ans:" + id, ic: "📮", t: "동욱쌤 답장" + (q ? " — “" + String(q.t).slice(0, 30) + "”" : ""), sub: String(ANS[id].t || ""), tip: "동욱쌤 답장 왔어요! 📮", mood: "love", cd: 0, ans: id });
      });
      var d = null; try { d = dayByKey(todayKey()); } catch (e) {}
      if (d && (d.items || []).length && !attHas(att, today))
        out.push({ k: "wo", ic: "💪", t: "오늘은 " + (d.part || "운동") + " 하는 날이에요 · " + d.items.length + "종목", h: "#routine", tip: "오늘은 " + String(d.part || "운동").slice(0, 8) + " 날! 💪", mood: "lift", cd: 1 });
      if (ML_ON && ML && hr >= 12 && !ML.some(function (r) { return r && r.d === today; }))
        out.push({ k: "meal", ic: "📸", t: "오늘 식단 사진이 아직 없어요", h: "#diet-log", tip: "오늘 식단 사진 아직이에요 📸", mood: "eat", cd: 1 });
      if (EB_OK && EB_ON && EB && !EB.some(function (r) { return r && String(r.d).slice(0, 7) === today.slice(0, 7); }))
        out.push({ k: "eye", ic: "🪞", t: "이번 달 눈바디를 아직 안 찍었어요", h: "#eyebody", tip: "이번 달 눈바디 찍을 때예요 🪞", mood: "wink", cd: 3 });
      if (IB_ON && ibData && ibData.length) {
        var last = ibData.map(function (r) { return r && r.d || ""; }).sort().pop(), gap = last ? dayGap(last, today) : 0;
        if (gap >= 30) out.push({ k: "ib", ic: "📊", t: "인바디 잰 지 " + gap + "일 됐어요", h: "#body", tip: "인바디 잰 지 한 달 넘었어요 📊", mood: "think", cd: 7 });
      }
      if (!ROT && (M.routine || {}).days && (now.getDay() === 0 || now.getDay() >= 4)) {
        var mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
        var plan = 0, done = 0, rest = 0;
        for (var i = 0; i < 7; i++) {
          var x = new Date(mon); x.setDate(mon.getDate() + i);
          var w = isWorkoutDay(x), k = ymd(x);
          if (w) plan++; if (attHas(att, k)) done++; else if (k >= today) rest++;
        }
        var left = Math.min(plan - done, rest);
        if (left > 0) out.push({ k: "wk", ic: "🔥", t: "이번 주 운동이 " + left + "번 남았어요", h: "#routine", tip: "이번 주 운동 " + left + "번 남았어요 🔥", mood: "cheer", cd: 1 });
      }
      var nf = (M.forms || []).filter(formNew);
      if (nf.length) out.push({ k: "form", ic: "🎬", t: "새 자세 복습지가 올라왔어요" + (nf.length > 1 ? " (" + nf.length + "개)" : ""), h: "#form-" + nf[0].id, tip: "새 복습지가 올라왔어요! 🎬", mood: "surprise", cd: 1 });
      var nn = nUnseen().length;
      if (nn) out.push({ k: "ntc", ic: "📣", t: "안 읽은 공지가 " + nn + "개 있어요", h: "#notice", tip: "새 공지가 있어요! 📣", mood: "surprise", cd: 1 });
      return out;
    }
    function fresh() { var s = null; try { s = localStorage.getItem(LS_S); } catch (e) {} return s === ymd(new Date()); }
    function fabSet(md) {
      var dot = !COACH_MODE && !card && !fresh() && todo().length > 0;
      fab.innerHTML = pumpFace(md || idle) + (ISL ? '<span class="v3-lb">' + (function (n) { return n ? "챙길 거 " + n : "다 챙겼어요"; })(todo().length) + "</span>" : ""); var pkc = ["pk-el", "pk-hide", "pk-move"].filter(function (c) { return fab.classList.contains(c); }).join(" ");
      fab.className = "pump-fab" + (TOP ? " pump-bar" : "") + (md ? " is-" + md : "") + (dot ? " has-new" : "") + (md || card ? " is-out" : "") + (pkc ? " " + pkc : ""); if (ISL) v3Fit();   /* 2026-11-27 빼꼼: 반응·목록 열릴 때만 쏙 나옴 */
    }
    fabSet();
    function go(it) {
      closeCard(); LINKAT = Date.now(); location.hash = it.h;
      if (it.to) { var n = 0; (function f() { var e = document.getElementById(it.to); if (e) e.scrollIntoView({ block: "start", behavior: "smooth" }); else if (n++ < 20) setTimeout(f, 150); })(); }
    }
    /* 챙길 것 목록 창 — 펌핑이를 누르면 */
    function openCard() {
      if (card) return;
      if (tipEl) { tipEl.remove(); tipEl = null; }
      var L = todo();
      card = document.createElement("div"); card.className = "pump-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "펌핑이가 챙겨 본 것");
      var h = document.createElement("p"); h.className = "pump-ch"; h.textContent = ISL ? (L.length ? "오늘 챙길 거 " + L.length + "가지 있어요" : "오늘은 다 챙겼어요") : L.length ? "펌핑이가 챙겨 봤어요 👀" : "오늘은 다 챙겼어요! 👍"; card.appendChild(h);
      if (!L.length) { var e = document.createElement("p"); e.className = "pump-ce"; e.textContent = "빠진 게 생기면 제가 먼저 알려 드릴게요."; card.appendChild(e); }
      L.forEach(function (it) {
        var b = document.createElement(it.h ? "button" : "div"); b.className = "pump-ci"; if (it.h) b.type = "button";
        var ic = document.createElement("i"); ic.textContent = it.ic; b.appendChild(ic);
        var tx = document.createElement("span"); tx.textContent = it.t; b.appendChild(tx);
        if (it.sub) { var sb = document.createElement("em"); sb.textContent = it.sub; tx.appendChild(sb); }
        if (it.h) { var ar = document.createElement("b"); ar.textContent = "›"; b.appendChild(ar); b.onclick = function () { go(it); }; }
        card.appendChild(b);
      });
      if (!COACH_MODE && !DEMO && !TRY && ATT_API) {   /* 2026-11-27 "펌핑이한테 오류제보 기능 — 펌핑이가 동욱쌤한테 제보해드려요" */
        var bb = document.createElement("button"); bb.type = "button"; bb.className = "pump-ci pump-bug-b";
        bb.innerHTML = '<i>🐞</i><span>앱이 이상해요? 오류 제보하기<em>펌핑이가 동욱쌤한테 바로 전해 드려요</em></span><b>›</b>';
        bb.onclick = function (ev) { ev.stopPropagation(); bugForm(); }; card.appendChild(bb);
      }
      if (TOP) {   /* 2026-12-11 합친 안: 맨 아래 ⚙️ 설정 묶음(펌핑이 숨기기도 여기 — 숨기면 위 막대에 ⚙️가 다시 보임) */
        var gs = document.createElement("div"); gs.className = "pump-gs gmenu-in";
        gs.innerHTML = '<p class="pump-gh">⚙️ 설정</p>' + gmItems(typeof instEnv === "function" ? instEnv() : { standalone: true });
        if (ISL) { var dt = document.createElement("details"), sm = document.createElement("summary"); sm.className = "v3-set"; sm.innerHTML = '설정<svg viewBox="0 0 14 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l6 6 6-6"/></svg>'; dt.appendChild(sm); while (gs.firstChild) dt.appendChild(gs.firstChild); gs.appendChild(dt); dt.addEventListener("toggle", v3Fit); }
        gmTheme(gs); gs.addEventListener("click", function (e) { if (e.target.closest("a[role=menuitem]")) setTimeout(closeCard, 60); });
        card.appendChild(gs); card.classList.add("pump-card-top");
      } else {
      var off = document.createElement("button"); off.type = "button"; off.className = "pump-off-b"; off.textContent = "🙈 펌핑이 숨기기 (⚙️ 설정에서 다시 부를 수 있어요)";
      off.onclick = function (ev) { ev.stopPropagation(); pumpOffSet(true); }; card.appendChild(off);
      }
      (ISL || document.body).appendChild(card); pkNear(card);
      var ans = L.filter(function (x) { return x.ans; }).map(function (x) { return x.ans; }); if (ans.length && !COACH_MODE) lsAdd(LS_A, ans);
      if (!COACH_MODE) try { localStorage.setItem(LS_S, ymd(new Date())); } catch (e2) {}
      fabSet(L.length ? "wink" : "cheer");
      requestAnimationFrame(function () { if (card) card.classList.add("is-open"); });
      setTimeout(function () { document.addEventListener("click", outside, true); }, 0);
    }
    function outside(e) { if (card && !card.contains(e.target) && !fab.contains(e.target)) closeCard(); }
    /* 오류 제보 — mw:<주소>:bug {q:[{id,t,at,h,ua}]} 최근 8개(회원 쓰기 4000자 제한), 선생님 페이지 "오류 제보" 칸이 읽고 확인하면 coach:bug:<주소> */
    var BUG_LS = "ptnote:" + SLUG + ":bug", bugFrom = "";
    function bugForm() {
      if (!card) return;
      bugFrom = (location.hash || "#home").slice(0, 40);
      card.innerHTML = "";
      var h = document.createElement("p"); h.className = "pump-ch"; h.textContent = "펌핑이가 동욱쌤한테 제보해 드려요 📮"; card.appendChild(h);
      var ta = document.createElement("textarea"); ta.className = "pump-bug-t"; ta.rows = 4; ta.maxLength = 300;
      ta.placeholder = "어디서 뭐가 이상했는지 적어 주세요\n예) 식단 사진을 올렸는데 안 보여요"; card.appendChild(ta);
      var st = document.createElement("small"); st.className = "pump-bug-s"; st.setAttribute("role", "status"); st.textContent = "보고 있던 화면·폰 종류도 같이 전해져요"; card.appendChild(st);
      var row = document.createElement("div"); row.className = "pump-bug-r";
      var no = document.createElement("button"); no.type = "button"; no.textContent = "취소"; no.onclick = function (ev) { ev.stopPropagation(); closeCard(); };
      var go2 = document.createElement("button"); go2.type = "button"; go2.className = "on"; go2.textContent = "제보 보내기";
      go2.onclick = function (ev) {
        ev.stopPropagation();
        var t = ta.value.trim(); if (t.length < 2) { st.textContent = "내용을 조금만 적어 주세요 🙏"; ta.focus(); return; }
        go2.disabled = true; st.textContent = "전하는 중…";
        var mine = []; try { mine = JSON.parse(localStorage.getItem(BUG_LS) || "[]") || []; } catch (e3) {}
        var sv = PUMP_KV && PUMP_KV["mw:" + SLUG + ":bug"]; if (sv && Array.isArray(sv.q)) sv.q.forEach(function (x) { if (x && x.id && !mine.some(function (y) { return y.id === x.id; })) mine.push(x); });
        mine.sort(function (x, y) { return (x.at || 0) - (y.at || 0); });
        var ua = navigator.userAgent, dev = /iPhone|iPad/.test(ua) ? "아이폰" : /Android/.test(ua) ? "안드로이드" : "PC";
        mine.push({ id: "b" + Date.now().toString(36), t: t, at: Date.now(), h: bugFrom, ua: dev + (window.matchMedia && matchMedia("(display-mode: standalone)").matches ? " 앱" : " 브라우저") });
        mine = mine.slice(-8);
        rtPost({ a: "kv_set", k: "mw:" + SLUG + ":bug", v: { q: mine } }).then(function (j) {
          if (!j || !j.ok) throw new Error("x");
          try { localStorage.setItem(BUG_LS, JSON.stringify(mine)); } catch (e4) {}
          if (PUMP_KV) PUMP_KV["mw:" + SLUG + ":bug"] = { q: mine };
          closeCard(); react("love", 3000, "동욱쌤한테 꼭 전해 드릴게요! 📮");
        }).catch(function () { go2.disabled = false; st.textContent = "앗, 못 보냈어요. 잠시 뒤에 다시 눌러 주세요 😵"; });
      };
      row.appendChild(no); row.appendChild(go2); card.appendChild(row);
      pkNear(card); setTimeout(function () { ta.focus(); }, 60);
    }
    function closeCard() { if (!card) return; var c = card; card = null; document.removeEventListener("click", outside, true); c.classList.remove("is-open"); setTimeout(function () { c.remove(); }, 180); fabSet(); v3Fit(); }
    /* 말풍선 + 표정 */
    var tapN = 0, tapT = null, holdT = null, held = false, moodT = null, tipEl = null;
    function react(md, ms, say, act) {
      if (pumpOff()) return;
      if (fab.classList.contains("pk-move")) pkGo(0);   /* 숨었다 나타나는 중에 말하면 바로 나타나서 말함 */
      fabSet(md);
      if (tipEl) { tipEl.remove(); tipEl = null; }
      if (say) {
        tipEl = document.createElement("div"); tipEl.className = "pump-tip" + (act ? " is-act" : ""); tipEl.textContent = say;
        if (act) tipEl.onclick = function () { clearTimeout(moodT); if (tipEl) { tipEl.remove(); tipEl = null; } act(); };
        (ISL || document.body).appendChild(tipEl); pkNear(tipEl);
      }
      clearTimeout(moodT);
      moodT = setTimeout(function () { fabSet(); if (tipEl) { tipEl.remove(); tipEl = null; } }, ms || 1600);
    }
    /* 응원 — 출석(att) > 종목 ✓(check), 배지(badge)는 배지 창이 닫힌 뒤 */
    var cheerT = null, cheerP = 0, PR = { check: 1, att: 2, badge: 3 };
    function cheer(kind) {
      if (COACH_MODE || card) return;
      if ((PR[kind] || 0) < cheerP) return;
      cheerP = PR[kind] || 0; clearTimeout(cheerT);
      var n = 0;
      (function run() {
        cheerT = setTimeout(function () {
          if (kind === "badge" && document.querySelector(".bgpop-wrap") && n++ < 120) return run();
          cheerP = 0; if (card || TOUR_ON) return;
          if (kind === "badge") react("love", 3000, "새 배지 축하해요! 🏅");
          else if (kind === "att") { idle = "base"; var s = attStreak(attLoad()); react("cheer", 3000, s >= 2 ? s + "번 연속 출석! 🔥" : pick(["출석 완료! 오늘도 펌핑 💪", "와 줘서 고마워요! 😆"])); }
          else react("lift", 2400, pick(["한 종목 끝! 💪", "좋아요, 다음 종목 가요!", "오늘 폼 좋아요! 🔥"]));
        }, kind === "badge" ? 500 : 300);
      })();
    }
    /* 접속하면 제일 급한 것 하나만 먼저 말 걸기 (항목마다 cd일에 한 번, 한 번 접속에 하나) */
    function nudge() {
      if (nudged || COACH_MODE) return;
      if (card || tipEl || TOUR_ON || TOUR_WANT || WN_WANT || document.querySelector(".npop-wrap, .bgpop-wrap, .ibsheet, .tour")) { setTimeout(nudge, 5000); return; }
      var today = ymd(new Date()), was = lsObj(LS_N), L = todo(), it = null;
      for (var i = 0; i < L.length && !it; i++) { var w = was[L[i].k.split(":")[0]]; if (!L[i].cd && !w || L[i].cd && (!w || dayGap(w, today) >= L[i].cd)) it = L[i]; }
      if (!it && awayDays() >= 4 && was.away !== today) it = { k: "away", tip: "보고 싶었어요… 오늘 운동 가요? 🥺", mood: "sleepy" };
      if (!it) return;
      nudged = true; was[it.k.split(":")[0]] = today; try { localStorage.setItem(LS_N, JSON.stringify(was)); } catch (e) {}
      react(it.mood, 7000, it.tip, openCard);
    }
    /* 식단 기록·눈바디는 그 화면을 열어야 받아 오므로, 챙기려고 한 번 미리 받아 둠 */
    var asked = false;
    function load() {
      if (asked || COACH_MODE || !ATT_API) return; asked = true;
      setTimeout(function () { try { if (ML_ON && !ML) mlSync(); if (EB_OK && EB_ON && !EB) ebSync(); } catch (e) {} }, 1500);
    }
    function server() {
      var kv = PUMP_KV; if (!kv) return;
      var s = kv["pub:m:" + SLUG + ":ans"];
      ANS = s && s.a && typeof s.a === "object" ? s.a : {};
      idle = awayDays() >= 4 ? "sleepy" : "base";
      if (!tipEl) fabSet();
      load(); setTimeout(nudge, 4000);
    }
    PUMP = { cheer: cheer, server: server, close: closeCard, repick: pkPick, isOpen: function () { return !!card; }, sync: function () { if (!tipEl && !card) fabSet(); } };
    if (PUMP_KV) server();
    setTimeout(function () { load(); setTimeout(nudge, 4500); }, 2500);
    /* 터치: 한 번 = 챙길 것 목록, 연타 3번 = 어지러움, 꾹 = 알통 응원 */
    fab.addEventListener("pointerdown", function () { held = false; clearTimeout(holdT); holdT = setTimeout(function () { held = true; tapN = 0; clearTimeout(tapT); closeCard(); react("lift", 2200, pick(["오늘도 펌핑! 💪", "한 세트 더 가요!", "할 수 있어요!"])); if (navigator.vibrate) navigator.vibrate(30); }, 550); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { fab.addEventListener(ev, function () { clearTimeout(holdT); }); });
    fab.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    fab.addEventListener("click", function () {
      if (held) { held = false; return; }
      tapN++; clearTimeout(tapT); tapT = setTimeout(function () { tapN = 0; }, 650);
      if (tapN >= 3) { tapN = 0; closeCard(); react("dizzy", 2200, "그만~ 펌핑 과다예요! 😵"); return; }
      if (card) closeCard(); else { clearTimeout(moodT); openCard(); pfPumpTap(fab); }
    });
  }

  function route() {
    laterRun(); LATER = null;
    if (zoomRun.on) { zoomRun.on = 0; zoomReset(); }   /* 2027-01-02 최적화: 커지는 효과가 돈 적 있을 때만(재기만 해도 화면 배치를 다시 함) */
    var hsh = (location.hash || "").replace(/^#/, "");
    document.documentElement.classList.toggle("rv-pg", /^form-/.test(hsh) && !!findForm(hsh.slice(5)));   /* 2026-12-22 복습지 한 장: 아래 메뉴를 바닥에 붙이고 펫 줄은 숨김 */
    useRoute();   /* 2026-12-06 기능 사용 기록 */
    if (hsh === "year") delete VCACHE["#year"]; else yrClose();   /* 연말결산 창 */
    var navTop = NAVS[NAVS.length - 1];
    if (navTop && navTop.h === (location.hash || "#home")) NAV_BACK = NAVS.pop();
    /* 뒤로 가기(뒤로 버튼·아이폰 밀어서 뒤로·브라우저 뒤로)는 새로고침처럼 보이지 않게 차례 등장 없이 그대로 (2026-11-12 "눌렀을 때 어쩔 땐 새로고침") */
    var tabRet = TABRET && TABRET === (location.hash || "#home"); TABRET = null;
    var goingBack = !!NAV_BACK || tabRet || (route.lastH !== undefined && Date.now() - LINKAT > 1000);
    /* 뒤로 갈 땐 다시 그리지 않고 아까 그 화면(DOM)을 그대로 다시 붙임 (2026-11-12 "특정 아이콘만 들어갔다 돌아오면 깜빡임")
       — 새로 그리면 아이폰이 그림·움직이는 아이콘을 처음부터 다시 칠하느라 한 순간 하얗게 비었음 */
    var curH0 = location.hash || "#home", prevH = route.lastH;
    if (prevH !== undefined && prevH !== curH0 && view.firstChild) {
      /* 2026-11-13 "복습지 종목 들어갔다 나오면 화면 짤림": 떼어 둔 화면의 영상이 계속 재생돼서 아이폰이 PiP(옆에 회색 손잡이)로 빼고 화면 배율이 꼬였음
         → 떼어 둘 땐 영상을 멈추고, 다시 붙일 때 이어서 재생 */
      Array.prototype.forEach.call(view.querySelectorAll("video"), function (v) { try { v.setAttribute("data-was", v.paused ? "" : "1"); v.pause(); } catch (e) {} });
      var fr = document.createDocumentFragment(); while (view.firstChild) fr.appendChild(view.firstChild);
      VCACHE[prevH] = { fr: fr, tab: view.getAttribute("data-tab"), day: view.getAttribute("data-day"), at: Date.now(), sig: vSig(), sig2: vSig2() };
      Object.keys(VCACHE).forEach(function (k) { if (Date.now() - VCACHE[k].at > 180000) delete VCACHE[k]; });
    }
    var hit = goingBack && prevH !== undefined && prevH !== curH0 && VCACHE[curH0];
    if (hit && tabRet && hit.sig2 !== vSig2()) { delete VCACHE[curH0]; hit = null; goingBack = false; }
    if (hit) {
      delete VCACHE[curH0];
      view.classList.remove("enter"); view.appendChild(hit.fr);
      Array.prototype.forEach.call(view.querySelectorAll('video[data-was="1"]'), function (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });
      var ob = view.querySelector("#navBack"); if (ob) ob.remove();
      view.setAttribute("data-tab", hit.tab || "home");
      if (hit.day) view.setAttribute("data-day", hit.day); else view.removeAttribute("data-day");
      route.lastH = curH0; route.at = Date.now();
      view.classList.remove("enter"); view.classList.add("back");
      /* 2026-11-18 장동욱 "하단 탭 누르다 보면 전환효과 없어짐": 아래 탭으로 3분 안에 본 화면에 가면(TABRET) 떼어 둔 화면을 붙이느라 D안 차례 등장이 빠졌음
         → 아래 탭으로 돌아올 땐 붙인 화면에도 차례 등장을 다시 켬(그래프 그리기 같은 처음 움직임은 .back으로 계속 꺼 둠). 뒤로 버튼·밀어서 뒤로는 그대로 효과 없음 */
      if (tabRet) { view.classList.add("enter"); clearTimeout(route.enterT); route.enterT = setTimeout(function () { view.classList.remove("enter"); }, 900); }
      var t0 = tabOf(hit.tab);
      Array.prototype.forEach.call(document.querySelectorAll(".tabs a"), function (a) {
        if (a.getAttribute("data-tab") === t0) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      });
      tabInd(); litApply(hit.tab); navBackDraw(view);
      if (hit.sig !== vSig()) attRefresh();   /* 그사이 출석 기록이 바뀌었으면 그 부분만 새로 */
      var by0 = tabRet ? 0 : NAV_BACK ? NAV_BACK.y : SCR[curH0]; NAV_BACK = null; ZOOM = null;   /* 탭으로 돌아오면 맨 위부터 */
      if (by0 != null) window.scrollTo(0, by0);
      return;
    }
    var html, tab = "home", after = null, scrollDay = false, jumpTo = null;
    rMemoOn();
    if (!hsh || hsh === "home") { html = renderHome(); }
    else if (hsh === "forms") { html = renderForms(); tab = "forms"; after = setupForms; }
    else if (hsh.indexOf("ex-") === 0) {   /* 2026-11-28 종목 사전 */
      var exn = ""; try { exn = decodeURIComponent(hsh.slice(3)); } catch (e) {}
      if (exGet(exn)) html = renderEx(exn); else { html = renderForms(); after = setupForms; }
      tab = "forms";
    }
    else if (hsh.indexOf("form-") === 0) {
      var f = findForm(hsh.slice(5));
      html = f ? renderForm(f) : renderForms(); tab = "forms"; if (f) after = setupPlayer;
    }
    else if (hsh === "routine") { html = renderRoutine(); tab = "routine"; }
    else if (hsh.indexOf("routine-") === 0 && (DAY_KO[hsh.slice(8)] || isRotKey(hsh.slice(8)))) { html = renderRoutine(hsh.slice(8)); tab = "routine"; scrollDay = true; }
    else if (hsh === "diet") { html = renderDiet(); tab = "diet"; }
    else if (hsh === "diet-log") { DB_TAB = ML_ON ? "log" : null; html = renderDiet(); tab = "diet"; }   /* 먹은 기록 바로 열기 (2026-11-20 업데이트 소식) */
    else if (hsh === "diet-guide") { DB_TAB = "guide"; DG_SUB = "food"; html = renderDiet(); tab = "diet"; }
    else if (hsh === "diet-supp") { DB_TAB = "guide"; DG_SUB = "supp"; html = renderDiet(); tab = "diet"; }   /* 영양제 가이드 바로 열기 */   /* 식단 가이드 바로 열기 (2026-11-20) */
    else if (hsh === "notice") { html = renderNotice(); tab = "notice"; }
    else if (hsh === "goal" || hsh === "journey") { html = renderGoal(); tab = "goal"; }
    else if (hsh === "goal-badges" || hsh === "badges") { html = renderGoal(); tab = "goal"; jumpTo = "badges"; }
    else if (hsh === "goal-rank") { html = renderGoal(); tab = "goal"; jumpTo = "rank"; }
    else if (hsh === "log") { LG_TAB = "today"; html = renderLog(); tab = "log"; }
    else if (hsh === "muscle") { html = renderLogSub("mus"); tab = "log"; }
    else if (hsh === "eyebody") { html = EB_OK && EB_ON ? renderLogSub("eye") : renderLog(); tab = "log"; }
    else if (hsh === "growth") { html = renderGrowth(); tab = "log"; after = setupGrowth; }
    else if (hsh === "year") { html = renderHome(); after = yrOpen; }   /* 2026-12-22 연말결산 — 홈 위에 덮는 창 */
    else if (hsh === "app") { html = renderInstall(); tab = "home"; after = setupInstall; }
    else if (hsh === "report" || /^report-\d{4}-\d{2}$/.test(hsh)) { html = renderReport(hsh.slice(7)); tab = "log"; after = setupReport; }
    else if ((hsh === "body" || hsh === "inbody") && IB_ON) { html = renderBody(); tab = "body"; }
    else { html = renderHome(); }
    var wasRoutine = view.getAttribute("data-tab") === "routine";
    if (tab !== "routine") view.removeAttribute("data-day");
    var curH = location.hash || "#home", soft = SOFT && Date.now() - SOFT < 1500; SOFT = 0;
    var ent = route.lastH !== undefined && route.lastH !== curH && !soft && !goingBack && !(ZOOM && Date.now() - ZOOM.at < 1500);
    if (ent) view.classList.remove("enter");   /* 2027-01-02 최적화: 칸이 새로 생기니 등장 효과는 저절로 처음부터 — 예전처럼 중간에 화면 배치를 강제로 하지 않음 */
    var rest = LATER; LATER = null;
    if (rest && !(ent && !jumpTo && !RT_EDIT)) { html += rest(); rest = null; }
    rMemoOff();
    view.innerHTML = html + rtSaveBar();
    view.setAttribute("data-tab", tab);
    /* 화면 넘어갈 때 효과 D안 (2026-11-12 "D안으로 가자"): 칸들이 위에서부터 차례로 톡톡 올라옴 — 주소가 바뀔 때만(같은 화면 다시 그리기는 X) */
    var hashChanged = route.lastH !== undefined && route.lastH !== curH;
    if (ent) {
      view.classList.add("enter");
      clearTimeout(route.enterT); route.enterT = setTimeout(function () { view.classList.remove("enter"); }, 900);
    }
    route.lastH = curH; route.at = Date.now();
    view.classList.toggle("back", !!(goingBack && hashChanged));
    Array.prototype.forEach.call(document.querySelectorAll(".tabs a"), function (a) {
      if (a.getAttribute("data-tab") === tabOf(tab)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    tabInd();
    if (/^form-/.test(hsh) && !DEMO) { if (findForm(hsh.slice(5))) fvMark(hsh.slice(5)); lsAdd(FOPEN_KEY, [hsh.slice(5)]); }
    litApply(tab);
    setupFold(tab, jumpTo || (scrollDay ? "day" : null));
    setupAttCheck(); setupCal(); setupIb(); setupEb(); setupBadges(); setupMuscle(); setupLgTabs(); setupRtEdit();
    if (after) after();
    alignText(document);
    var flashEl = null;
    if (tab === "notice") {
      nMarkSeen();
      if (pendingNotice) {
        Array.prototype.forEach.call(document.querySelectorAll(".notice[data-nkey]"), function (el) {
          if (!flashEl && el.getAttribute("data-nkey") === pendingNotice) flashEl = el;
        });
        pendingNotice = null;
      }
    }
    navBackDraw(view);
    var jumpEl = jumpTo && document.getElementById(jumpTo);
    if (NAV_BACK || (goingBack && hashChanged && SCR[curH] != null)) {
      var by = NAV_BACK ? NAV_BACK.y : SCR[curH]; NAV_BACK = null;
      window.scrollTo(0, by); setTimeout(function () { window.scrollTo(0, by); }, 60);
    } else if (jumpEl) {
      jumpEl.scrollIntoView({ block: "start" });
    } else if (flashEl) {
      flashEl.scrollIntoView({ block: "center" });
      flashEl.classList.add("flash");
    } else if (scrollDay && wasRoutine) {
      var el = document.getElementById("day");
      if (el) el.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
    }
    if (rest) laterSet(function () {
      rMemoOn(); var h2 = rest(); rMemoOff();
      view.insertAdjacentHTML("beforeend", h2); setupFold(tab); setupBadges(); alignText(view);
    });
    if (ZOOM) { if (hashChanged) zoomRun(view); else ZOOM = null; }
    if (soft && hashChanged) {
      var dEl = document.getElementById("day");
      if (dEl && dEl.animate) { try { if (!matchMedia("(prefers-reduced-motion: reduce)").matches) dEl.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "ease-out" }); } catch (e) {} }
    }
  }
  /* vpFix(뷰포트 다시 맞추기)는 2026-11-12 뺐음 — 아이폰에서 오히려 화면이 옆으로 점점 늘어났음. 뷰포트 meta를 코드로 건드리지 말 것 */
  /* 화면 잘림 진단 (2026-11-12) — 선생님 보기에서만: 페이지 폭이 폰 화면보다 넓어지면 위에 빨간 띠로 범인 칸을 알려 줌 + 맨 아래 버전 표시 */
  function ovDiag() {
    if (!COACH_MODE || DEMO) return;
    var sw = Math.min(screen.width, screen.height) <= 500 && window.matchMedia("(orientation: portrait)").matches ? screen.width : window.innerWidth;
    var cw = document.documentElement.clientWidth, bad = [];
    Array.prototype.forEach.call(document.querySelectorAll("body *"), function (e) {
      var r = e.getBoundingClientRect(); if (!r.width || r.right <= sw + 1) return;
      var p = e.parentElement, clipped = false;
      while (p && p !== document.body) { var cs = getComputedStyle(p); if (cs.overflowX !== "visible" && p.getBoundingClientRect().right <= sw + 1) { clipped = true; break; } p = p.parentElement; }
      if (!clipped) bad.push(e);
    });
    var box = document.getElementById("ovdiag");
    if (cw <= sw + 1 && !bad.length) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement("div"); box.id = "ovdiag"; box.style.cssText = "position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:999;background:#E1141E;color:#fff;font:700 11px/1.4 sans-serif;padding:6px 9px;border-radius:10px;word-break:break-all"; document.body.appendChild(box); box.addEventListener("click", function () { box.remove(); }); }
    box.textContent = "[선생님만 보임] 화면 넘침: 페이지 " + cw + " / 폰 " + sw + " · " + bad.slice(0, 4).map(function (e) {
      var c = typeof e.className === "string" ? e.className : (e.className && e.className.baseVal) || "";
      return e.tagName.toLowerCase() + (c ? "." + c.split(" ").join(".") : "") + "(" + Math.round(e.getBoundingClientRect().right) + ")";
    }).join(", ") + " — 이 화면 캡처해서 보내 주세요";
  }
  window.addEventListener("hashchange", function () { setTimeout(ovDiag, 900); });
  [1500, 4000, 8000].forEach(function (t) { setTimeout(ovDiag, t); });
  if (COACH_MODE && !DEMO) {
    var vm = (SCRIPT && SCRIPT.src.match(/[?&]v=(\w+)/) || [])[1] || "?";
    var vt = document.createElement("div"); vt.style.cssText = "text-align:center;font-size:10px;color:#B4B4BE;padding:4px 0 110px;white-space:pre-line"; vt.textContent = "PT노트 버전 " + vm;
    document.body.appendChild(vt);
  }
  /* 2026-11-13 "또 짤림": 본문(view)이 화면 가운데 자리에서 벗어나 있으면(오른쪽만 비거나 넘침) 남은 움직임을 지우고 다시 그리게 함.
     선생님 폰엔 맨 아래 회색 글씨로 화면 숫자를 같이 보여 줌 → 또 생기면 그 줄을 캡처해서 원인 확인 */
  var HEAL = 0;
  function viewHeal(why) {
    var v = document.getElementById("view"); if (!v) return;
    var w = document.documentElement.clientWidth, r = v.getBoundingClientRect(), vv = window.visualViewport;
    var off = r.left < -1 || r.right > w + 1 || Math.abs((w - r.right) - r.left) > 8;
    if (off) {
      HEAL++;
      try { if (v.getAnimations) v.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
      v.style.transform = ""; v.style.transformOrigin = ""; v.style.clipPath = "";
      void v.offsetWidth;   /* (2026-11-14) display none 껐다 켜기는 뺌 — 아이폰에서 본문 폭이 줄어든 채 남는 원인 후보 */
    }
    if (COACH_MODE && !DEMO && vt) {
      var r2 = v.getBoundingClientRect(), tb = document.querySelector(".tabs");
      vt.textContent = "PT노트 버전 " + vm + "\n화면 " + window.innerWidth + "/" + w + "/" + screen.width + (vv ? " · 배율 " + vv.scale.toFixed(2) + " " + Math.round(vv.width) : "") +
        " · 본문 " + Math.round(r2.left) + "~" + Math.round(r2.right) + " · 아래탭 " + (tb ? Math.round(tb.getBoundingClientRect().width) : "-") + " · 고침 " + HEAL + (off ? " (" + why + ": " + Math.round(r.left) + "~" + Math.round(r.right) + ")" : "");
    }
  }
  window.addEventListener("hashchange", function () { setTimeout(function () { viewHeal("주소"); }, 700); });
  window.addEventListener("pageshow", function () { setTimeout(function () { viewHeal("열기"); }, 300); });
  window.addEventListener("resize", function () { viewHeal("크기"); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(function () { viewHeal("돌아옴"); }, 300); });
  [800, 2500].forEach(function (t) { setTimeout(function () { viewHeal("처음"); }, t); });
  window.addEventListener("hashchange", function () { route(); tourMaybe(); wnMaybe(); });
  route(); tourMaybe(); wnMaybe();
  cmemoFill();
  (function () {   /* 로딩 화면 걷기 — 앱 아이콘으로 열었을 때 0.3초는 보이게(2027-01-02 장동욱 "0.3초로 줄이기", 전엔 1초), 그 밖(아이패드 칸 안·안내서 데모)은 바로 */
    var t0 = (window.performance && performance.timing && performance.timing.navigationStart) || Date.now();
    var wait = window.self !== window.top || DEMO ? 0 : Math.max(0, 300 - (Date.now() - t0));
    setTimeout(function () { document.body.classList.add("ready"); }, wait);
  })();
  nDot();
  if (!DEMO) setTimeout(showNoticePop, 800);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { alignText(document); });
  if (!window.EXI) {   /* 옛 껍데기(index.html에 exicons.js 줄이 없는 회원)도 움직이는 아이콘이 나오게 */
    var exs = document.createElement("script"); exs.src = BASE + "exicons.js"; exs.onload = function () { route(); }; document.head.appendChild(exs);
  }
  pumpInit();
  attSync(); ibSync();
  if (!ATT_API) setTimeout(badgeCheck, 1500);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { attSync(); ibSync(); } });
  window.addEventListener("online", function () { attQFlush(); kvFlush(); });
  /* 2026-12-19 인터넷 없이 열기(장동욱 "만들어줘"): /sw.js — 2026-12-24부터 저장본 먼저 보여 주고 뒤에서 새것 확인 */
  (function freshInit() {   /* 2026-12-24 열 때 기다림 줄이기: sw.js가 새 내용을 받아 두면 {pt:"fresh"} → 아직 아무것도 안 만졌으면 조용히 다시 열고(로딩 화면 없이),
       만지는 중이면 "새 내용이 올라왔어요 · 보기" 알림. 창·루틴 고치기·입력 중엔 끝날 때까지 기다림. 방금 온 복습지 링크(#form-…)인데 저장본에 없으면 바로 다시 엶 */
    try { sessionStorage.removeItem("ptfresh"); } catch (e) {}
    if (!("serviceWorker" in navigator) || DEMO) return;
    var touched = false, want = false, T0 = Date.now();
    ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (k) { window.addEventListener(k, function () { touched = true; }, { passive: true, capture: true }); });
    function busy() {
      var H = document.documentElement, a = document.activeElement;
      return RT_EDIT || H.classList.contains("rts-open") || H.classList.contains("cls-open") || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) ||
        !!document.querySelector(".bgpop-wrap, .npop, .tour, .rtsheet-bg, .frpop-bg, .phroom-bg, .pfbag");
    }
    function again() { try { sessionStorage.setItem("ptfresh", "1"); sessionStorage.setItem("ptfreshAt", String(Date.now())); } catch (e) {} location.reload(); }
    function apply() {
      if (busy()) { setTimeout(apply, 1500); return; }
      want = false;
      var last = 0; try { last = +sessionStorage.getItem("ptfreshAt") || 0; } catch (e) {}
      var hs = (location.hash || "").slice(1), miss = /^form-/.test(hs) && !findForm(hs.slice(5));
      if (Date.now() - last > 15000 && (miss || (!touched && Date.now() - T0 < 8000))) again();
      else attToast("새 내용이 올라왔어요", "보기", again);
    }
    function fresh() { if (!want) { want = true; apply(); } }
    window.ptFresh = fresh;   /* 404.html(폰에서 만든 회원)도 씀 */
    navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.pt === "fresh") fresh(); });
    if (navigator.serviceWorker.startMessages) navigator.serviceWorker.startMessages();
  })();
  (function restInit() {   /* 2026-12-24 안 보이는 움직임 멈추기: 화면 밖 칸의 무한 반복 애니메이션과 움직이는 운동 아이콘(SMIL)만 멈췄다가 다시 보이면 이어서.
       한 번만 나오는 등장 효과는 안 건드림. 새 칸은 #view 안에 있으면 저절로 됨 */
    if (!window.IntersectionObserver || !window.MutationObserver) return;
    var tm = 0;
    function set(el, on) {
      try {
        if (el.pauseAnimations) { if (on) el.unpauseAnimations(); else el.pauseAnimations(); return; }
        if (el.getAnimations) el.getAnimations({ subtree: true }).forEach(function (a) {
          if (!a.effect || a.effect.getTiming().iterations !== Infinity) return;
          if (on) { if (a.playState === "paused") a.play(); } else if (a.playState === "running") a.pause();
        });
      } catch (e) {}
    }
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { set(x.target, x.isIntersecting); }); }, { rootMargin: "160px 80px" });
    function scan() {   /* 다시 붙인 화면(VCACHE)도 처음부터 다시 판단하게 전부 새로 지켜봄 */
      tm = 0; io.disconnect();
      Array.prototype.forEach.call(view.children, function (c) { io.observe(c); });
      var seen = [];
      Array.prototype.forEach.call(view.querySelectorAll("svg animate"), function (a) { var s = a.ownerSVGElement; if (s && seen.indexOf(s) < 0) { seen.push(s); io.observe(s); } });
    }
    new MutationObserver(function (ms) {
      if (!tm && ms.some(function (m) { return Array.prototype.some.call(m.addedNodes, function (n) { return n.nodeType === 1; }); })) tm = setTimeout(scan, 150);
    }).observe(view, { childList: true, subtree: true });
    scan();
  })();
  if ("serviceWorker" in navigator && location.protocol === "https:") (function () { function reg() { navigator.serviceWorker.register("/sw.js").catch(function () {}); } if (document.readyState === "complete") setTimeout(reg, 500); else window.addEventListener("load", reg); })();
  if (navigator.onLine === false) setTimeout(function () { attToast("인터넷이 끊겨서 마지막으로 받은 노트를 보여 줘요"); }, 1200);   /* 2026-12-19 빠른 저장: 인터넷 돌아오면 보관해 둔 것 올림 */
  /* ---- 2026-12-19 당겨서 새로고침(장동욱 "네 가지 다" 3번) — 홈 화면 앱(standalone)에서만(사파리는 자체 새로고침이 있어 겹침).
     맨 위에서 아래로 70px 넘게 당겼다 놓으면 attCall("")로 루틴·기록·공지 다시 받고 rerender. 창이 열렸을 때(rts-open·cls-open)·루틴 고치는 중엔 안 켬.
     본문(.view)은 안 움직이고 위 동그라미(.gx-ptr)만 내려옴 */
  (function () {
    var sa = false; try { sa = window.navigator.standalone === true || matchMedia("(display-mode: standalone)").matches; } catch (e) {}
    if (!sa || DEMO) return;
    var ind = document.createElement("div"), P = null, busy = false, TH = 70;
    ind.className = "gx-ptr"; ind.setAttribute("aria-hidden", "true");
    ind.innerHTML = '<svg viewBox="0 0 24 24"><path class="a" d="M12 4a8 8 0 1 1-7.4 5"/><path class="h" d="M4.6 4.2v4.8h4.8"/></svg>';
    document.body.appendChild(ind);
    function pos(d) { ind.style.setProperty("--py", d.toFixed(1) + "px"); ind.style.setProperty("--pp", Math.min(1, d / TH).toFixed(2)); ind.classList.toggle("go", d >= TH); }
    function blocked(t) {
      var H = document.documentElement;
      if (H.classList.contains("rts-open") || H.classList.contains("cls-open") || RT_EDIT || (window.scrollY || H.scrollTop) > 0) return true;
      for (var n = t; n && n !== document.body; n = n.parentNode) if (n.nodeType === 1 && n.scrollTop > 0) return true;
      return !!(t.closest && t.closest("input, textarea, select, [data-hold]"));
    }
    document.addEventListener("touchstart", function (e) { P = null; if (busy || e.touches.length !== 1 || blocked(e.target)) return; P = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, d: 0, lock: 0 }; }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (!P) return;
      var dx = e.touches[0].clientX - P.x0, dy = e.touches[0].clientY - P.y0;
      if (!P.lock) { if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return; if (dy <= 0 || Math.abs(dx) > dy) { P = null; return; } P.lock = 1; ind.classList.add("on"); }
      if (e.cancelable) e.preventDefault();
      var d = Math.max(0, Math.min(120, dy * 0.5));
      if (d >= TH && P.d < TH) { try { navigator.vibrate && navigator.vibrate(10); } catch (x) {} }
      P.d = d; pos(d);
    }, { passive: false });
    function end() {
      var S = P; P = null; if (!S || !S.lock) return;
      if (S.d < TH) { pos(0); setTimeout(function () { if (!busy) ind.classList.remove("on"); }, 300); return; }
      busy = true; ind.classList.add("spin"); pos(TH);
      var t0 = Date.now(), ok = false;
      ibSync(); attQFlush(); kvFlush();
      attCall("").then(function () { ok = true; }).catch(function () {}).then(function () {
        setTimeout(function () {
          ind.classList.remove("spin"); pos(0);
          setTimeout(function () { ind.classList.remove("on"); busy = false; }, 300);
          if (ok) { attRefresh(); badgeCheck(); if (!RT_EDIT && !document.documentElement.classList.contains("rts-open")) rerender(); attToast("새로 받았어요"); }
          else attToast("인터넷 연결을 확인해 주세요");
        }, Math.max(0, 600 - (Date.now() - t0)));
      });
    }
    document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
  })();
  window.addEventListener("load", function () { alignText(document); });
})();
