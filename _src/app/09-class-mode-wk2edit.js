  /* ===== 수업 모드 (2026-12-01 장동욱 "태블릿 들고 수업 들어가면 루틴 시작이 불편 → 선생님 전용 수업 모드(종목 바로 바꾸기, 무게 바로 올리고 내리기), 폰도 마찬가지")
     계획 _docs/PLAN-class-mode.md · 시안 캔버스. 선생님 보기(COACH_MODE)에서만, 그룹 PT·DEMO·TRY에선 안 보임.
     들어가는 길: 홈 오늘 카드·운동 탭 그날 카드·종목 자세히 아래 버튼(data-cls) → 전체 화면 .clsov (900px↑ 세 칸 / 폰 한 칸 + 아래 타이머 고정)
     수업 중 상태 = 이 기기 localStorage ptnote:<주소>:clsnow (오늘 날짜만, 새로고침해도 이어짐). 세트 ✓마다 기록(LG, 그날 무게·끝낸 세트 수) + 자동 출석.
     수업 끝 → 창고 mw:<주소>:cls = {d:{날짜:{p 부위, it:[[종목,[[횟수,kg,1|0]…]]], m 한마디, sw:[바꾼 것], min}}, at} → 회원님 홈 "선생님 수업 기록" 카드(clsHome)
     "루틴 반영"으로 둔 바꿈만 routine_save(선생님 열쇠)로 한 번에 — 수업 중엔 루틴을 안 건드림 */
  var CLS_OK = COACH_MODE && !DEMO && !TRY && !/·/.test(M.name || "");
  var CLS_LS = "ptnote:" + SLUG + ":clsnow", CLS_SV = "ptnote:" + SLUG + ":cls", CLSV = null;
  try { CLSV = JSON.parse(localStorage.getItem(CLS_SV) || "null"); } catch (e) {}
  var CLS_TAGS = ["", "워밍업", "선행", "메인", "드랍"];   /* 2026-12-02 "워밍업·선행·메인·드랍 같은 항목도" — 수업 중 종목 구분 */
  var CLS_CHIPS = ["가동범위 좋아요", "자세 안정적이에요", "무게 올려도 돼요", "어깨 으쓱 주의", "허리 젖힘 주의", "속도 천천히", "호흡 신경 쓰기", "통증 있음"];
  function clsNow() { var s = null; try { s = JSON.parse(localStorage.getItem(CLS_LS) || "null"); } catch (e) {} return s && s.date === ymd(new Date()) && s.it ? s : null; }
  function clsKeep(S) { try { localStorage.setItem(CLS_LS, JSON.stringify(S)); } catch (e) {} }
  function clsBtn(sel, cls) {
    if (!CLS_OK) return "";
    var s = clsNow(), on = s && s.sel === sel;
    return '<button type="button" class="cls-go' + (cls ? ' ' + cls : '') + '" data-cls="' + esc(sel) + '"><i>선생님</i>' + (on ? '수업 모드 이어서 하기' : '수업 모드 시작') + '</button>';
  }
  function clsNew(sel) {
    /* 2026-12-01 "루틴 없는 회원도 수업 모드" — 루틴이 없거나 쉬는 날·유산소만·골라 하는 날이면 빈 수업(free)으로 열고 종목을 추가해서 진행. 루틴 반영은 안 함(오늘만) */
    var d = dayByKey(sel), raw = d && d.items && d.items.length && !d.rest && !d.pick && !d.cardio_only;
    if (!raw) return { date: ymd(new Date()), sel: sel, src: sel, free: 1, part: "자유 수업", t0: Date.now(), i: 0, step: "2.5", ws: false, ch: [], rm: [], cr: {}, memo: null, it: [] };
    return { date: ymd(new Date()), sel: sel, src: d.mvFrom || sel, part: d.part || "", t0: Date.now(), i: 0, step: "2.5", ws: false, ch: [], rm: [], cr: {}, memo: null,
      it: d.items.map(function (it) { return { n: it.name, o: it.swapFrom || it.name, tag: it.tag || "", t0: it.tag || "", s: clone(rxOf(it)), b: clone(it.sets || []), c: [] }; }) };
  }
  function clsDoneN(it) { var n = 0; it.s.forEach(function (x, j) { if (it.c[j]) n++; }); return n; }
  function clsDone(it) { return it.s.length > 0 && clsDoneN(it) >= it.s.length; }
  function clsJ(it) { if (it.j != null && it.j < it.s.length) return it.j; for (var j = 0; j < it.s.length; j++) if (!it.c[j]) return j; return -1; }
  function clsKgT(n, k) { return k == null ? (isCardio(n) ? "유산소" : "맨몸") : k + "kg"; }
  function clsRx(it) {
    var s = it.s, k0 = s.length ? s[0][1] : null, same = s.every(function (x) { return x[1] === k0; });
    return s.length + "세트 · " + (s.length ? (typeof s[0][0] === "string" ? s[0][0] : s[0][0] + "회") : "") + (s.length ? " · " + (same ? clsKgT(it.n, k0) : (k0 == null ? 0 : k0) + "→" + s[s.length - 1][1] + "kg") : "");
  }
  function clsUnit(S, it) { return S.step === "c" ? (w2Step({ sets: it.b.length ? it.b : it.s }) || 5) : +S.step; }
  /* 2026-12-02 "종목 바꾸면 그전에 했던 중량 기억해서 바꿔놔 + 올라갔는지 내려갔는지 확인" — 지난 수업에서 그 종목을 세트마다 몇 kg로 했는지(수업 기록 CLSV, 최근 수업만 남음). 없으면 null → ✓ 기록(그날 가장 무거운 무게)으로 */
  function clsPrevSets(n, before) {
    if (!CLSV || !CLSV.d) return null;
    var ds = Object.keys(CLSV.d).sort();
    for (var i = ds.length - 1; i >= 0; i--) {
      if (before && ds[i] >= before) continue;
      var its = CLSV.d[ds[i]].it || [];
      for (var q = 0; q < its.length; q++) if (its[q][0] === n) { var ps = (its[q][1] || []).filter(function (x) { return x[2] && x[1] != null; }); if (ps.length) return ps; }
    }
    return null;
  }
  function clsFill(sets, n, kg, before) {   /* 세트 모양은 그대로, 무게만 지난 기록으로(세트별 기록이 있으면 세트마다, 모자란 세트는 마지막 무게) */
    var ps = clsPrevSets(n, before);
    return sets.map(function (x, j) { var k = ps ? ps[Math.min(j, ps.length - 1)][1] : kg; return [x[0], k ? k : null]; });
  }
  function clsRound(v, u) { return Math.max(0, Math.round(Math.round(v / u) * u * 10) / 10); }
  /* 세트 ✓ = 바로 기록(LG) — 그날 가장 무거운 끝낸 세트 무게 · 끝낸 세트 수. 처음 ✓면 자동 출석 */
  function clsLog(S, it, name) {
    name = name || it.n;
    var o = lgObj(), t = o.d[S.date] = o.d[S.date] || [], n = 0, kg = 0;
    it.s.forEach(function (x, j) { if (it.c[j]) { n++; if (x[1] != null && +x[1] > kg) kg = +x[1]; } });
    var i = -1; t.forEach(function (x, j) { if (x[0] === name) i = j; });
    if (!n) { if (i >= 0) t.splice(i, 1); if (!t.length) delete o.d[S.date]; lgSave();
      if (S.att === 2 && !S.it.some(clsDoneN)) { clsAttUn(S.date); S.att = 0; attToast("✓를 다 풀어서 출석도 취소했어요"); }
      return; }
    var row = [name, kg || null, n];
    if (i >= 0) t[i] = row; else t.push(row);
    if (kg > 0 && !(o.f[name] > 0)) o.f[name] = kg;
    lgSave();
    (S.lg = S.lg || []).indexOf(name) < 0 && S.lg.push(name);
    if (!S.att) S.att = attAuto(S.date) ? 2 : 1;   /* 2 = 이 수업이 출석을 찍음(취소하면 같이 지움) */
  }
  /* 2026-12-02 "수업 체크된 걸로 돼잖아" — 시험 삼아 눌러 본 수업을 지우는 길: 출석 취소(clsAttUn) · 수업 기록 지우기 창(clsWipeSheet — 수업 끝 화면 맨 아래 / 홈 '선생님 수업 기록' 카드, 선생님 보기만) */
  function clsAttUn(dk) {
    var a = attLoad().slice(), i = a.indexOf(dk), tm = attTimes[dk] || "";
    if (i >= 0) { a.splice(i, 1); delete attTimes[dk]; attSave(a); }
    try { localStorage.setItem(ATT_KEY_T(), JSON.stringify(attTimes)); } catch (e) {}
    if (ATT_API) attCall("&a=uncheck&d=" + dk + "&t=" + encodeURIComponent(tm) + "&n=" + encodeURIComponent(M._real || M.name)).then(function () { attRefresh(); rkRefresh(); }).catch(function () { attToast("출석 취소가 창고에 안 갔어요 · 인터넷 확인 후 다시"); });
  }
  function clsWipeSheet(date, names, attOn, saved, after) {
    var has = attLoad().indexOf(date) >= 0;
    var sh = rtSheet("수업 기록 지우기", '<p class="cls-sp"><b>' + lgMd(date) + '</b> 수업 모드로 남긴 것을 지워요</p><ul class="cls-wl"><li>운동 기록 ' + names.length + '종목 (✓한 세트·무게)</li>' + (saved ? '<li>회원님 홈 "선생님 수업 기록" 카드</li>' : '<li>하던 수업 (처음부터 다시 시작)</li>') + '</ul>' +
      (has ? '<label class="cls-ws cls-wa"><span><b>이날 출석 도장도 취소</b><small>회원님이 직접 찍은 출석이면 끄고 지워 주세요</small></span><input type="checkbox" data-wa' + (attOn ? ' checked' : '') + '></label>' : '') +
      (saved ? '<p class="cls-sp">루틴에 반영한 것은 그대로예요 · 루틴 고치기로 되돌려 주세요</p>' : ''), function () {
      var o = lgObj(), t = o.d[date];
      if (t) { o.d[date] = t.filter(function (x) { return names.indexOf(x[0]) < 0; }); if (!o.d[date].length) delete o.d[date]; lgSave(); }
      var wa = sh.querySelector("[data-wa]"); if (wa && wa.checked) clsAttUn(date);
      if (saved && CLSV && CLSV.d && CLSV.d[date]) {
        var v = clone(CLSV); delete v.d[date]; v.at = Date.now(); CLSV = v;
        try { localStorage.setItem(CLS_SV, JSON.stringify(v)); } catch (e) {}
        rtPost({ a: "kv_set", k: "mw:" + SLUG + ":cls", v: v }).catch(function () { attToast("카드 지우기가 창고에 안 갔어요 · 다시 눌러 주세요"); });
      }
      if (after) after();
      attToast("수업 기록을 지웠어요" + (wa && wa.checked ? " · 출석도 취소" : ""));
    }, "꾹 눌러 지우기");
    var ok = sh.querySelector("[data-ok]"); if (ok) ok.setAttribute("data-hold", "");   /* 2026-12-18 꾹 1초 눌러야 지워짐 */
  }
  function clsOpen(sel, start) {
    var S = clsNow();
    if (!S || S.sel !== sel) { if (S) attToast("하던 수업(" + dayName(S.sel) + ")은 ✓한 세트만 기록에 남아요"); S = clsNew(sel); }
    if (start != null && start >= 0 && start < S.it.length) { S.i = start; S.vid = 0; }
    clsKeep(S);
    var old = document.querySelector(".clsov"); if (old) old.remove();
    var ov = document.createElement("div");
    ov.className = "clsov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "수업 모드");
    document.body.appendChild(ov);
    document.documentElement.classList.add("rts-open", "cls-open");
    var restEnd = 0, END = false;
    function mm(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ":" + pad2(s % 60); }
    function restLeft() { return restEnd - Date.now(); }
    function topBar() {
      return '<div class="cls-top"><button type="button" class="cls-x" data-cx aria-label="수업 화면 닫기 (기록은 그대로)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<span class="cls-badge">수업 모드</span><div class="cls-who"><b>' + esc(M.name) + ' 회원님 · ' + (S.free ? '' : esc(dayName(S.sel)) + ' ') + esc(S.part) + '</b><small>선생님만 보이는 화면 · 회원님 노트엔 결과만 저장돼요</small></div>' +
        '<div class="cls-clock"><small>수업 시간</small><b data-cclk>' + mm(Date.now() - S.t0) + '</b></div>' +
        '<button type="button" class="cls-tb" data-cmemo>메모</button><button type="button" class="cls-tb end" data-cend>' + (END ? '수업으로' : '수업 끝내기') + '</button></div>' +
        (function () { var t = 0, d = 0; S.it.forEach(function (it) { t += it.s.length; d += clsDoneN(it); }); return '<div class="cls-pg" role="img" aria-label="전체 ' + t + '세트 중 ' + d + '세트 완료"><i style="width:' + (t ? Math.round(d / t * 100) : 0) + '%"></i><span>' + d + ' / ' + t + '세트</span></div>'; })();
    }
    /* 2026-12-02 "수업모드 좀 편하고 직관적이게" 리메이크 — 지금 세트 카드(무게·횟수 숫자 눌러 바로 입력 + 큰 "n세트 완료" 버튼), 다른 세트는 한 줄, 폰은 '한 번에'·자세 한마디 접기, 종목 칩 꾹 눌러 끌어 순서 바꾸기, 뺀 종목 되돌리기, 위 진행 막대 */
    function left() {
      var un = S.rm.length && S.rm[S.rm.length - 1].it ? S.rm[S.rm.length - 1] : null;
      return '<div class="cls-l"><div class="cls-lh"><b>오늘 종목 ' + S.it.length + '</b><span>꾹 눌러 끌면 순서 · × 빼기</span></div><div class="cls-li">' + S.it.map(function (it, i) {
        var dn = clsDone(it), on = i === S.i, nd = clsDoneN(it);
        var sub = on ? (it.tag ? it.tag + ' · ' : '') + '지금 ' + Math.min(nd + 1, it.s.length) + '/' + it.s.length + '세트' : dn ? it.s.length + '세트 완료' : nd ? nd + '/' + it.s.length + '세트 했어요' : clsRx(it);
        return '<div class="cls-ex' + (on ? ' on' : '') + (dn ? ' ok' : '') + '"><button type="button" class="cls-exb" data-cg="' + i + '"><span class="cls-no">' + (dn ? '✓' : i + 1) + '</span><span class="cls-ei" aria-hidden="true">' + img(iconOf({ name: it.n }), "", true) + '</span><span class="cls-exn"><b>' + esc(it.n) + '</b><small>' + esc(sub) + '</small></span></button>' +
          '<button type="button" class="cls-sw" data-csw="' + i + '" aria-label="' + esc(it.n) + ' 다른 종목으로 바꾸기">⇄</button>' +
          '<button type="button" class="cls-xb" data-cdel="' + i + '" aria-label="' + esc(it.n) + ' 오늘 수업에서 빼기">×</button></div>';
      }).join("") + (un ? '<button type="button" class="cls-add undo" data-cundo>↩ ' + esc(un.n) + ' 되돌리기</button>' : '') + '<button type="button" class="cls-add" data-cadd>+ 종목 추가</button></div></div>';
    }
    function valBtn(s, k, name) {
      if (k === "k") return '<button type="button" class="cls-val" data-cin="k" aria-label="무게 직접 입력">' + (s[1] == null ? '<span class="cls-bw">' + clsKgT(name, null) + '</span>' : s[1] + '<small>kg</small>') + '</button>';
      return typeof s[0] === "number" ? '<button type="button" class="cls-val" data-cin="r" aria-label="횟수 직접 입력">' + s[0] + '<small>회</small></button>' : '<b>' + esc(s[0]) + '</b>';
    }
    /* 지난번 무게와 비교 — 지금 세트 카드엔 한 줄(▲ 지난번 40kg보다 +5kg), 다른 세트 줄엔 작은 ▲▼ */
    function clsCmp(it, j, big) {
      var s = it.s[j], ps = clsPrevSets(it.n, S.date), last = w2Last(it.n, S.date), pk = ps ? ps[Math.min(j, ps.length - 1)][1] : last && last[1] ? last[1] : null;
      if (!s || s[1] == null || !pk) return big ? '<p class="cls-cmp none" data-ccmp>' + (pk ? '지난번 ' + pk + 'kg' : '지난 기록 없음 · 오늘이 첫 기록') + '</p>' : '';
      var d = Math.round((s[1] - pk) * 10) / 10, c = d > 0 ? 'up' : d < 0 ? 'dn' : 'eq';
      if (!big) return '<i class="cls-dl ' + c + '" aria-label="지난번보다 ' + (d > 0 ? d + 'kg 올림' : d < 0 ? -d + 'kg 내림' : '같음') + '">' + (d > 0 ? '▲' + d : d < 0 ? '▼' + -d : '＝') + '</i>';
      return '<p class="cls-cmp ' + c + '" data-ccmp><b>' + (d > 0 ? '▲ +' + d + 'kg' : d < 0 ? '▼ −' + -d + 'kg' : '＝ 같은 무게') + '</b>지난번 ' + (ps ? (Math.min(j, ps.length - 1) + 1) + '세트 ' : '') + pk + 'kg' + (d ? ' → 오늘 ' + s[1] + 'kg' : '') + '</p>';
    }
    function center() {
      var it = S.it[S.i]; if (!it) return '<div class="cls-c cls-empty"><b>' + (S.free ? '루틴 없이 하는 수업이에요' : '종목이 없어요') + '</b><p>오늘 할 종목을 하나씩 넣으면서 진행해요 · 기록·출석은 똑같이 남아요</p><button type="button" class="cls-b1" data-cadd>+ 첫 종목 넣기</button></div>';
      var last = w2Last(it.n, S.date), u = clsUnit(S, it), J = clsJ(it), fl = last && FL && FL.d && FL.d[last[0]], dnAll = clsDone(it);
      var ps = clsPrevSets(it.n, S.date);
      var h = '<div class="cls-c"><div class="cls-ch"><span class="cls-hi" aria-hidden="true">' + img(iconOf({ name: it.n }), "icn") + '</span><div><small>' + (S.i + 1) + '번째 종목' + (it.tag ? ' · ' + esc(it.tag) : '') + (it.add ? ' · 오늘 추가' : it.n !== it.o ? ' · 원래 ' + esc(it.o) : '') + '</small><h2>' + esc(it.n) + '</h2>' +
        '<p>' + (last && last[1] ? '지난번 ' + lgMd(last[0]) + ' · ' + last[1] + 'kg' + (last[2] ? ' · ' + last[2] + '세트' : '') + (ps && ps.some(function (x) { return x[1] !== ps[0][1]; }) ? ' (' + ps.map(function (x) { return x[1]; }).join('→') + ')' : '') : ps ? '지난 수업 ' + ps.map(function (x) { return x[1]; }).join('→') + 'kg' : '지난 기록 없음') + (fl ? ' · 회원님 "' + W2_FEEL[fl] + '"' : '') + '</p></div>' +
        '<button type="button" class="cls-swb" data-csw="' + S.i + '">⇄ 바꾸기</button></div>';
      h += '<div class="cls-tags" role="group" aria-label="종목 구분"><small>구분</small>' + CLS_TAGS.map(function (t) { return '<button type="button" data-ctag="' + t + '" aria-pressed="' + ((it.tag || "") === t) + '">' + (t || "없음") + '</button>'; }).join("") + '</div>';
      function sx(j) { return it.s.length > 1 ? '<button type="button" class="cls-sxb" data-csx="' + j + '" aria-label="' + (j + 1) + '세트 빼기">×</button>' : ''; }
      h += '<div class="cls-sets">' + it.s.map(function (s, j) {
        var ok = !!it.c[j], b = it.b[j], kgD = b && b[1] !== s[1] && !it.add && it.n === it.o ? '<em>원래 ' + clsKgT(it.n, b[1]) + '</em>' : '';
        var kT = s[1] == null ? clsKgT(it.n, null) : s[1] + 'kg', rT = typeof s[0] === "string" ? esc(s[0]) : s[0] + '회';
        if (j === J) return '<div class="cls-now' + (ok ? ' ok' : '') + '"><div class="cls-nh"><b>' + (j + 1) + '세트</b><span>/ ' + it.s.length + '세트</span>' + kgD + sx(j) + '</div>' +
          clsCmp(it, j, true) +
          '<div class="cls-nrs"><div class="cls-nr"><span class="cls-nl">무게</span><div class="cls-st k"><button type="button" data-cv="k-" aria-label="무게 ' + u + 'kg 내리기">−</button>' + valBtn(s, "k", it.n) + '<button type="button" data-cv="k+" aria-label="무게 ' + u + 'kg 올리기">+</button></div></div>' +
          '<div class="cls-nr"><span class="cls-nl">횟수</span><div class="cls-st r">' + (typeof s[0] === "number" ? '<button type="button" data-cv="r-" aria-label="횟수 내리기">−</button>' + valBtn(s, "r") + '<button type="button" data-cv="r+" aria-label="횟수 올리기">+</button>' : valBtn(s, "r")) + '</div></div></div>' +
          '<button type="button" class="cls-done" data-cck="' + j + '" aria-pressed="' + ok + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>' + (ok ? (j + 1) + '세트 완료 취소' : (j + 1) + '세트 완료') + '</button></div>';
        return '<div class="cls-set' + (ok ? ' ok' : '') + '"><button type="button" class="cls-srow" data-cpick="' + j + '" aria-label="' + (j + 1) + '세트 숫자 고치기"><b class="cls-sn">' + (j + 1) + '</b><span class="cls-sx">' + kT + ' <i>×</i> ' + rT + '</span>' + clsCmp(it, j, false) + kgD + '</button>' + sx(j) +
          '<button type="button" class="cls-ck" data-cck="' + j + '" aria-pressed="' + ok + '" aria-label="' + (j + 1) + '세트 ' + (ok ? '다시 안 한 걸로' : '끝') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg></button></div>';
      }).join("") + '</div>';
      h += '<div class="cls-cnt"><b>세트 수</b><small>' + (it.b.length && it.b.length !== it.s.length && !it.add && it.n === it.o ? '원래 ' + it.b.length + '세트' : '') + '</small>' +
        '<div class="cls-st"><button type="button" data-cb="del" aria-label="세트 하나 빼기"' + (it.s.length > 1 ? '' : ' disabled') + '>−</button><b>' + it.s.length + '<small>세트</small></b><button type="button" data-cb="add" aria-label="세트 하나 더">+</button></div></div>';
      h += '<button type="button" class="cls-foldb" data-cfold="ob" aria-expanded="' + !!S.ob + '">한 번에 바꾸기 · 단위 ' + (S.step === "c" ? '1칸' : '±' + S.step + 'kg') + '<i aria-hidden="true">' + (S.ob ? '▴' : '▾') + '</i></button>' +
        '<div class="cls-bulk' + (S.ob ? ' open' : '') + '"><b>한 번에</b><button type="button" data-cb="k-">남은 세트 −' + u + 'kg</button><button type="button" data-cb="k+">남은 세트 +' + u + 'kg</button><button type="button" data-cb="drop">드롭세트</button>' +
        '<span class="cls-u" role="group" aria-label="무게 바꾸는 단위">' + [["2.5", "±2.5"], ["5", "±5"], ["c", "±1칸"]].map(function (x) { return '<button type="button" data-cu="' + x[0] + '" aria-pressed="' + (S.step === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</span></div>';
      var nx = -1; for (var k = 1; k <= S.it.length; k++) { var q = (S.i + k) % S.it.length; if (q !== S.i && !clsDone(S.it[q])) { nx = q; break; } }
      h += '<div class="cls-nx"><button type="button" class="' + (dnAll ? 'cls-b1' : 'cls-b2') + '" data-cnext>' + (nx >= 0 ? (dnAll ? '다음 종목 · ' : '남은 세트 넘기고 다음 · ') + esc(S.it[nx].n) + ' →' : (dnAll ? '수업 끝내기 →' : '남은 세트 넘기고 수업 끝내기')) + '</button></div></div>';
      return h;
    }
    function right() {
      var it = S.it[S.i] || { n: "", tag: "" }, f = it.n ? itemForm({ name: it.n }) : null, on = restLeft() > 0, mine = S.ch.filter(function (c) { return c.n === it.n; }).map(function (c) { return c.t; });
      var own = mine.filter(function (t) { return CLS_CHIPS.indexOf(t) < 0; });
      return '<div class="cls-r"><div class="cls-rest' + (on ? ' on' : restEnd ? ' up' : '') + '"><div><small>' + (on ? '쉬는 시간' : restEnd ? '다음 세트 시작!' : '쉬는 시간 · ✓ 누르면 시작') + (it.tag === "메인" ? ' · 메인 90초' : ' · 60초') + '</small><b data-crclk>' + (on ? mm(restLeft() + 999) : '0:00') + '</b></div>' +
        '<div class="cls-rb"><button type="button" data-cr="60">60초</button><button type="button" data-cr="30">+30초</button><button type="button" data-cr="0">바로 시작</button></div></div>' +
        '<div class="cls-card cls-cf' + (S.oc ? ' open' : '') + '"><button type="button" class="cls-cardh cls-cfb" data-cfold="oc" aria-expanded="' + !!S.oc + '"><b>자세 한마디' + (mine.length ? ' ' + mine.length : '') + '</b><small>회원님 노트에 남겨요</small><i aria-hidden="true">' + (S.oc ? '▴' : '▾') + '</i></button><div class="cls-chips">' +
        CLS_CHIPS.concat(own).map(function (t) { return '<button type="button" data-cchip="' + esc(t) + '" aria-pressed="' + (mine.indexOf(t) >= 0) + '">' + esc(t) + '</button>'; }).join("") + '</div>' +
        '<div class="cls-own"><input type="text" data-cown maxlength="40" placeholder="직접 쓰기 (예: 팔꿈치 고정)" aria-label="자세 한마디 직접 쓰기"><button type="button" data-cownb>넣기</button></div></div>' +
        (f ? '<div class="cls-card"><div class="cls-cardh"><b>복습지 영상</b><small>' + esc(f.date || "") + '</small></div>' + (S.vid ? '<video class="cls-vid" poster="' + esc(f.dir) + 'poster.jpg" src="' + esc(f.dir) + esc((f.views && f.views[0] && f.views[0].file) || "form") + '.mp4" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture preload="metadata"></video>' :
          '<button type="button" class="cls-vb" data-cvid><span class="w2t vid" style="background-image:url(\'' + esc(f.dir) + 'poster.jpg\')"><i aria-hidden="true"></i></span><span><b>자세 복습지 같이 보기</b><small>회원님께 바로 보여주기</small></span></button>') + '</div>' : '') +
        (S.free ? '' : '<label class="cls-ws"><span><b>바꾼 무게 루틴에도</b><small>' + (S.ws ? '수업 끝에 루틴 무게도 바꿔요' : '끄면 오늘 수업에만') + '</small></span><input type="checkbox" data-cws' + (S.ws ? ' checked' : '') + '></label>') + '</div>';
    }
    /* ---- 수업 중 바꾼 것 */
    function changes() {
      var out = [];
      function r(id, def) { return S.free ? 0 : id in S.cr ? S.cr[id] : def; }
      S.it.forEach(function (it, i) {
        if (it.add) { var id = "a" + i + it.n; out.push({ id: id, k: "add", it: it, t: it.n + " 추가 · " + clsRx(it), r: r(id, 0) }); return; }
        if (it.n !== it.o) { var id2 = "s" + it.o; out.push({ id: id2, k: "sw", it: it, t: it.o + " → " + it.n + " · " + clsRx(it), r: r(id2, it.r ? 1 : 0) }); return; }
        if ("t0" in it && (it.tag || "") !== it.t0) { var idt = "t" + it.n; out.push({ id: idt, k: "tag", it: it, t: it.n + " 구분 " + (it.t0 || "없음") + " → " + (it.tag || "없음"), r: r(idt, 0) }); }
        var sb = rxSig(it.b), ss = rxSig(it.s); if (sb === ss) return;
        var t = it.n + " ";
        if (it.b.length !== it.s.length) t += "세트 " + it.b.length + " → " + it.s.length + " · ";
        var kd = [], rd = 0;
        it.s.forEach(function (s, j) { var b = it.b[j]; if (!b) return; if (b[1] !== s[1]) kd.push([j + 1, b[1], s[1]]); if (b[0] !== s[0]) rd++; });
        if (kd.length) t += kd.map(function (x) { return x[0]; }).join("·") + "세트 " + clsKgT(it.n, kd[0][1]) + " → " + clsKgT(it.n, kd[0][2]) + (kd.length > 1 && kd.some(function (x) { return x[2] !== kd[0][2]; }) ? " 등" : "");
        if (rd) t += (kd.length ? " · " : "") + "횟수 " + rd + "세트 바뀜";
        var id3 = "n" + it.n; out.push({ id: id3, k: "num", it: it, t: t.replace(/ · $/, ""), r: r(id3, S.ws ? 1 : 0) });
      });
      S.rm.forEach(function (x, i) { if (x.add) return; var id = "r" + x.o; out.push({ id: id, k: "rm", it: x, t: x.o + " 뺌", r: r(id, x.r ? 1 : 0) }); });
      return out;
    }
    /* 2026-12-01 "루틴을 안 짠 회원은 수업 모드로 그날 수업하고 루틴에 반영" — 빈 수업(free)이고 주간 루틴이 없거나 그 요일이 쉬는 날이면, 오늘 수업을 그 요일 루틴으로 넣기(기본 켬) */
    function canFree() {
      if (!S.free || ROT || !S.it.length || !DAY_KO[S.sel]) return false;
      if (!M.routine) return true;
      var r = dayByKeyRaw(S.sel); return !r || !!r.rest || !(r.items && r.items.length);
    }
    function frOn() { return canFree() && S.fr !== 0; }
    function partGuess() {
      if (S.pn != null) return S.pn;
      var cs = []; S.it.forEach(function (it) { var c = w2Cat(it.n); if (c && c !== "유산소" && cs.indexOf(c) < 0) cs.push(c); });
      return cs.length ? cs.slice(0, 3).join("·") : "운동";
    }
    function memoText() {
      if (S.memo != null) return S.memo;
      var by = {}, ord = [];
      S.ch.forEach(function (c) { if (!by[c.n]) { by[c.n] = []; ord.push(c.n); } by[c.n].push(c.t); });
      return ord.map(function (n) { return n + " — " + by[n].join(", "); }).join("\n");
    }
    function stats() {
      var ns = 0, ne = 0, prs = [];
      S.it.forEach(function (it) {
        var n = clsDoneN(it); if (!n) return; ns += n; ne++;
        var kg = 0; it.s.forEach(function (x, j) { if (it.c[j] && x[1] != null && +x[1] > kg) kg = +x[1]; });
        var prev = w2Hist(it.n).filter(function (x) { return x[0] < S.date && x[1] > 0; }).map(function (x) { return x[1]; });
        if (kg > 0 && prev.length && kg > Math.max.apply(null, prev)) prs.push([it.n, Math.max.apply(null, prev), kg]);
      });
      return { ns: ns, ne: ne, prs: prs, min: Math.max(1, Math.round((Date.now() - S.t0) / 60000)) };
    }
    function endView() {
      var st = stats(), ch = changes(), cf = canFree(), fr = frOn(), anyR = fr || ch.some(function (c) { return c.r; }), all = S.it.every(clsDone), dk = DAY_KO[S.sel] || "";
      var h = topBar() + '<div class="cls-end"><div class="cls-eh"><small>' + lgMd(S.date) + ' 수업 끝 · ' + esc(M.name) + ' 회원님</small><h2>' + esc(S.part) + ' ' + (all ? S.it.length + '종목 다 했어요' : st.ne + '종목 했어요') + '</h2></div>' +
        '<div class="cls-es"><div><b>' + st.ns + '</b><span>세트</span></div><div><b>' + st.min + '<i>분</i></b><span>수업 시간</span></div><div><b>' + st.prs.length + '</b><span>최고 기록</span></div></div>' +
        st.prs.map(function (p) { return '<div class="w2f-pr"><span>최고</span><div><b>' + esc(p[0]) + ' 최고 기록</b><p>' + p[1] + 'kg → ' + p[2] + 'kg</p></div></div>'; }).join("") +
        '<div class="cls-card"><div class="cls-cardh"><b>' + (S.free ? '오늘 한 종목 ' : '수업 중에 바꾼 것 ') + ch.length + '</b><small>' + (S.free ? (cf ? '아래에서 루틴에도 넣을 수 있어요' : '루틴 없이 한 수업이라 기록에만 남아요') : '누르면 루틴 반영 ↔ 오늘만') + '</small></div>' + (ch.length ? ch.map(function (c) {
          return '<div class="cls-chg"><span>' + esc(c.t) + '</span>' + (S.free ? '' : '<button type="button" data-ccr="' + esc(c.id) + '" aria-pressed="' + !!c.r + '">' + (c.r ? '루틴 반영' : '오늘만') + '</button>') + '</div>';
        }).join("") : '<p class="w2-no">바꾼 것 없이 루틴 그대로 했어요</p>') + '</div>' +
        (cf ? '<div class="cls-card cls-fr"><label class="cls-ws"><span><b>오늘 수업을 ' + (M.routine ? dk + '요일 루틴에 넣기' : '루틴으로 만들기') + '</b><small>' +
          (M.routine ? '쉬는 날이던 ' + dk + '요일에 오늘 종목·세트·무게가 그대로 들어가요' : '새 주간 루틴을 만들어요 · ' + dk + '요일에 오늘 종목·세트·무게, 나머지 요일은 쉬는 날 (나중에 루틴 고치기로 채워요)') + '</small></span>' +
          '<input type="checkbox" data-cfr' + (fr ? ' checked' : '') + '></label>' +
          (fr ? '<label class="cls-pn">' + dk + '요일 부위 이름<input type="text" data-cpn maxlength="20" value="' + esc(partGuess()) + '" placeholder="예: 등·어깨"></label>' : '') + '</div>' : '') +
        '<div class="cls-card"><div class="cls-cardh"><b>회원님께 남길 한마디</b><small>수업 중 고른 칩이 모여 있어요 · 고쳐 쓸 수 있어요</small></div><textarea data-cmt rows="4" maxlength="400" placeholder="오늘 수업 한마디 (비워도 돼요)">' + esc(memoText()) + '</textarea></div>' +
        (anyR && !rtKey() ? '<label class="cls-key">선생님 열쇠 <small>루틴 반영에 필요 · 처음 한 번만</small><input type="password" data-ckey autocomplete="off"></label>' : '') +
        '<p class="cls-msg" role="status"></p><p class="cls-note">저장하면 회원님 노트에 수업 기록 · 한마디 · 출석이 같이 들어가요' + (fr ? ' · ' + dk + '요일 루틴에도 들어가요' : anyR ? ' · 루틴 반영 ' + ch.filter(function (c) { return c.r; }).length + '개는 루틴도 바뀌어요' : '') + '</p>' +
        '<div class="cls-eb"><button type="button" class="cls-b2" data-cend>← 수업으로</button><button type="button" class="cls-b1" data-csave>회원님 노트에 저장하기</button></div>' +
        '<button type="button" class="cls-rm" data-cwipe>시험 삼아 눌러 본 거예요 · 이 수업 기록·출석 지우기</button></div>';
      return h;
    }
    function html() { return END ? endView() : topBar() + '<div class="cls-main">' + left() + center() + right() + '</div>'; }
    function draw() {
      var sc = {}; Array.prototype.forEach.call(ov.querySelectorAll(".cls-li, .cls-c, .cls-r, .cls-end, .cls-main"), function (el) { sc[el.className.split(" ")[0]] = [el.scrollTop, el.scrollLeft]; });
      ov.innerHTML = html();
      Array.prototype.forEach.call(ov.querySelectorAll(".cls-li, .cls-c, .cls-r, .cls-end, .cls-main"), function (el) { var v = sc[el.className.split(" ")[0]]; if (v) { el.scrollTop = v[0]; el.scrollLeft = v[1]; } });
      var v = ov.querySelector("video"); if (v) try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      var on = ov.querySelector(".cls-ex.on"), li = ov.querySelector(".cls-li");
      if (on && li && li.scrollWidth > li.clientWidth + 4) { var x = on.offsetLeft - 16; if (x < li.scrollLeft || x + on.offsetWidth > li.scrollLeft + li.clientWidth) li.scrollLeft = x; }
    }
    function save() { clsKeep(S); draw(); }
    function shut() { clearInterval(tm); ov.remove(); if (!document.querySelector(".rtsheet-bg, .xsheet-bg, .w2ov")) document.documentElement.classList.remove("rts-open"); document.documentElement.classList.remove("cls-open"); rerender(); }
    draw();
    var tm = setInterval(function () {
      if (!ov.isConnected) { clearInterval(tm); return; }
      var c = ov.querySelector("[data-cclk]"); if (c) c.textContent = mm(Date.now() - S.t0);
      if (!restEnd || DG || ov.querySelector(".cls-in")) return;
      var r = ov.querySelector("[data-crclk]"), l = restLeft();
      if (l > 0) { if (r) r.textContent = mm(l + 999); }
      else if (ov.querySelector(".cls-rest.on")) { draw(); try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) {} }
      else if (l < -8000) { restEnd = 0; draw(); }
    }, 500);
    function addItem() {
      var raw = (!S.free && dayByKeyRaw(S.src)) || { items: [] }, cats = S.free ? RT_CAT.map(function (c) { return c[0]; }).filter(function (c) { return c !== "유산소"; }) : w2DayCats(raw), has = {}; S.it.forEach(function (x) { has[x.n] = 1; });
      var rec = w2Rec({ items: S.it.map(function (x) { return { name: x.n }; }) }, cats).filter(function (r) { return !has[r.n]; });
      rtPicker("수업에 종목 추가", function (x) {
        if (!x) return;
        var ni = w2NewItem(x);
        if (!isCardio(ni.name) && clsPrevSets(ni.name, S.date)) ni.sets = clsFill(ni.sets, ni.name, null, S.date);
        S.it.push({ n: ni.name, o: null, add: 1, tag: "", s: clone(ni.sets), b: clone(ni.sets), c: [] });
        S.i = S.it.length - 1; S.vid = 0; save();
        var kg = ni.sets[0] && ni.sets[0][1];
        attToast(x.name + " 넣었어요 · " + (kg ? "지난 기록 " + kg + "kg" : "무게를 맞춰 주세요"));
      }, false, rec);
    }
    function swapSheet(i) {
      var it = S.it[i]; if (!it) return;
      var base = it.o || it.n, cur = 0, u = clsUnit(S, it), m = w2DoneMap(), alts = exAlts(base), cat = w2Cat(base), mode = it.r ? 1 : 0, pick = null;
      it.s.forEach(function (x) { if (x[1] != null && +x[1] > cur) cur = +x[1]; });
      var has = {}; S.it.forEach(function (x) { has[x.n] = 1; });
      var cand = [], seen = {};
      function push(n) { if (!n || has[n] || seen[n] || isCardio(n) !== isCardio(it.n)) return; seen[n] = 1; cand.push(n); }
      alts.forEach(push);
      if (cat) w2Rec({ items: S.it.map(function (x) { return { name: x.n }; }) }, [cat], it.n).forEach(function (r) { if (w2Same(base, r.n)) push(r.n); });
      if (cat) RT_CAT.forEach(function (c) { if (c[0] === cat) c[1].forEach(function (n) { if (w2Same(base, n) && exFormOf(n)) push(n); }); });
      cand.sort(function (a, b) { return (exFormOf(a) ? 0 : 1) - (exFormOf(b) ? 0 : 1); });
      if (cat) RT_CAT.forEach(function (c) { if (c[0] === cat) c[1].forEach(function (n) { if (cand.length < 10 && w2Same(base, n)) push(n); }); });
      var allN = []; RT_CAT.forEach(function (c) { c[1].forEach(function (n) { if (allN.indexOf(n) < 0) allN.push(n); }); });
      (M.forms || []).forEach(function (f) { if (f.exercise && allN.indexOf(f.exercise) < 0) allN.push(f.exercise); });
      function kgOf(n) {
        var o = m[n]; if (o && o.kg) return { k: o.kg, s: "지난 기록" };
        var pz = clsPrevSets(n, S.date); if (pz) return { k: Math.max.apply(null, pz.map(function (x) { return +x[1]; })), s: "지난 기록" };
        if (!cur) return { k: null, s: "" };
        var ai = alts.indexOf(n), fct = ai === 0 ? 1 : ai === 1 ? .8 : .7;
        return { k: clsRound(cur * fct, u) || u, s: "추천 무게" };
      }
      function row(n) {
        var f = exFormOf(n), o = m[n], kk = kgOf(n);
        var info = (f ? '회원님 복습지 있음' : o && o.n ? '했던 종목' : '처음 하는 종목') + (o && o.last ? ' · ' + lgMd(o.last).replace(/ \(.\)$/, "") : '');
        return '<button type="button" class="cls-cand" data-n="' + esc(n) + '" aria-pressed="' + (pick === n) + '"><span class="rtp-ic">' + img(iconOf({ name: n }), "", true) + '</span><span class="cls-cn"><b>' + esc(n) + '</b><small>' + esc(info) + '</small></span>' +
          '<span class="cls-ck2"><b>' + esc(clsKgT(n, kk.k)) + '</b><small>' + esc(kk.s) + '</small></span></button>';
      }
      function list(q) {
        var k = fnorm(q || ""), ns = k ? allN.filter(function (n) { return !has[n] && fnorm(n).indexOf(k) >= 0; }).slice(0, 24) : cand;
        return ns.length ? ns.map(row).join("") : '<p class="w2-no">' + (k ? '찾는 종목이 없어요' : '비슷한 종목이 없어요 · 위에서 이름으로 찾아 주세요') + '</p>';
      }
      var body = '<p class="cls-sp">기구가 차 있거나 컨디션이 안 좋을 때 · <b>' + esc(it.n) + '</b> 대신</p>' +
        (it.add || S.free ? '' : '<div class="cls-seg" role="group" aria-label="어디까지 바꿀지"><button type="button" data-cm="0" aria-pressed="' + !mode + '">오늘 수업만</button><button type="button" data-cm="1" aria-pressed="' + !!mode + '">루틴에서도 바꾸기</button></div>') +
        '<input class="rtp-q" type="search" placeholder="이름으로 찾기 (예: 프레스, 로우)" aria-label="종목 이름으로 찾기"><p class="cls-sl">비슷한 종목 · 무게는 자동으로 맞춰요</p><div class="cls-cands">' + list("") + '</div>' +
        '<button type="button" class="cls-rm" data-crm>이 종목 빼기만 하기</button>';
      var sh = rtSheet(it.n + " 바꾸기", body, function () {
        if (!pick) return "바꿀 종목을 골라 주세요";
        if (it.c.some(function (x) { return x; })) clsLog(S, it);   /* 하던 세트는 원래 종목 이름으로 기록에 남김 */
        var kk = kgOf(pick);
        it.n = pick; it.r = mode; it.c = []; it.j = null;
        it.s = kk.s === "지난 기록" ? clsFill(it.s, pick, kk.k, S.date) : it.s.map(function (x) { return [x[0], x[1] == null && !kk.k ? null : kk.k]; });
        if (!it.add && it.n === it.o) { it.s = clone(it.b); delete it.r; }
        S.i = i; S.vid = 0; save();
        attToast((mode ? "루틴에서도 · " : "오늘만 · ") + base + " → " + pick + (kk.k ? " " + kk.k + "kg" : ""));
      }, "바꾸기");
      sh.classList.add("cls-sheet");
      var q = sh.querySelector(".rtp-q"), box = sh.querySelector(".cls-cands");
      q.addEventListener("input", function () { box.innerHTML = list(q.value); });
      sh.addEventListener("click", function (e) {
        var b = e.target.closest("[data-cm]");
        if (b) { mode = +b.getAttribute("data-cm"); Array.prototype.forEach.call(sh.querySelectorAll("[data-cm]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); return; }
        b = e.target.closest(".cls-cand");
        if (b) { pick = b.getAttribute("data-n"); Array.prototype.forEach.call(sh.querySelectorAll(".cls-cand"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); var ok = sh.querySelector("[data-ok]"); if (ok) ok.textContent = pick + "(으)로 바꾸기"; return; }
        if (e.target.closest("[data-crm]")) {
          if (it.c.some(function (x) { return x; })) clsLog(S, it);
          S.rm.push({ o: it.o, n: it.n, r: mode, add: it.add || 0, it: it, at: i });
          S.it.splice(i, 1); if (S.i >= S.it.length) S.i = Math.max(0, S.it.length - 1); else if (S.i > i) S.i--;
          sh.close(); save(); attToast(it.n + " 뺐어요" + (mode && !it.add ? " · 루틴에서도" : " · 오늘만"));
        }
      });
    }
    function saveAll(btn) {
      var ch = changes(), msg = ov.querySelector(".cls-msg"), st = stats(), ta = ov.querySelector("[data-cmt]");
      if (ta) S.memo = ta.value;
      var R = ch.filter(function (c) { return c.r; }), key = "", FR = frOn(), PN = FR ? String(partGuess()).trim() : "";
      if (FR) { if (!PN) { msg.textContent = "이날 부위 이름을 넣어 주세요"; return; } R = [{ k: "free" }]; }
      if (R.length) { var ki = ov.querySelector("[data-ckey]"); key = (ki && ki.value.trim()) || rtKey(); if (!key) { msg.textContent = "루틴 반영에는 선생님 열쇠가 필요해요 (아니면 모두 '오늘만'으로)"; return; } }
      if (!ATT_API) { msg.textContent = "창고 주소가 없어요"; return; }
      btn.disabled = true; btn.textContent = "저장 중…"; msg.textContent = "";
      S.it.forEach(function (it) { if (clsDoneN(it)) clsLog(S, it); });
      var v = CLSV && CLSV.d ? clone(CLSV) : { d: {} };
      v.d[S.date] = { p: S.part, it: S.it.filter(clsDoneN).map(function (it) { return [it.n, it.s.map(function (s, j) { return [s[0], s[1], it.c[j] ? 1 : 0]; })]; }), m: String(S.memo != null ? S.memo : memoText()).trim(), sw: ch.map(function (c) { return c.t + (c.r ? " (루틴 반영)" : " (오늘만)"); }), min: st.min };
      if (S.att === 2) v.d[S.date].a = 1;
      v.at = Date.now();
      var ds = Object.keys(v.d).sort(); while (ds.length > 1 && JSON.stringify(v).length > 6000) delete v.d[ds.shift()];
      function fail(t) { btn.disabled = false; btn.textContent = "회원님 노트에 저장하기"; msg.textContent = t; }
      rtPost({ a: "kv_set", k: "mw:" + SLUG + ":cls", v: v }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "save");
        CLSV = v; try { localStorage.setItem(CLS_SV, JSON.stringify(v)); } catch (e) {}
        if (!R.length) return null;
        /* 루틴 반영: 그날(옮긴 날이면 원래 요일) 종목을 고침 */
        if (FR) {   /* 빈 수업 → 그 요일 루틴으로 (루틴이 없으면 새 주간 루틴) */
          var out = M.routine ? clone(M.routine) : rtNewRoutine(), fd = null;
          out.days = out.days || [];
          out.days.forEach(function (d) { if (KO_KEY[d.day] === S.sel) fd = d; });
          if (!fd) { fd = { day: DAY_KO[S.sel] }; out.days.push(fd); }
          delete fd.rest; delete fd.cardio_only; delete fd.pick;
          fd.part = PN; fd.en = RT_PART_EN[PN] || ""; fd.items = S.it.map(function (it) { var o = { name: it.n, en: rtEnOf(it.n), tip: "", sets: clone(it.s) }; if (it.tag) o.tag = it.tag; return o; });
        } else {
        var out = clone(M.routine), raw = dayByKeyRaw(S.src), di = (M.routine.days || []).indexOf(raw);
        if (di < 0) throw new Error("day");
        var dd = out.days[di], used = {};
        function find(n) { for (var q = 0; q < dd.items.length; q++) if (!used[q] && dd.items[q].name === n) { used[q] = 1; return dd.items[q]; } return null; }
        R.forEach(function (c) {
          var it = c.it, x;
          if (c.k === "rm") { x = find(it.o); if (x) dd.items.splice(dd.items.indexOf(x), 1); return; }
          if (c.k === "add") { var at = dd.items.length; while (at > 0 && isCardio(dd.items[at - 1].name)) at--; var no = { name: it.n, en: rtEnOf(it.n), tip: "", sets: clone(it.s) }; if (it.tag) no.tag = it.tag; dd.items.splice(at, 0, no); return; }
          if (c.k === "tag") { for (var q2 = 0; q2 < dd.items.length; q2++) if (dd.items[q2].name === it.o) { if (it.tag) dd.items[q2].tag = it.tag; else delete dd.items[q2].tag; break; } return; }
          x = find(it.o); if (!x) return;
          if (c.k === "sw") { x.name = it.n; x.en = rtEnOf(it.n); x.tip = ""; delete x.form; if ("t0" in it) { if (it.tag) x.tag = it.tag; else delete x.tag; } }
          x.sets = clone(it.s);
        });
        }
        out.updated = rtToday();
        return rtPost(rtSaveBody({ a: "routine_save", key: key, rec: { base: RT_BASE, routine: out, notice: RT_REC && RT_REC.notice || null } })).then(function (j2) {
          if (j2 && j2.error === "stale") { rtStaleMsg(j2); throw new Error("stale"); }   /* 2026-12-16 3번: 회원님이 그사이 루틴을 고침 → 덮어쓰지 않음 */
          if (!j2 || !j2.ok || !j2.routine) { var e2 = new Error(j2 && j2.error === "key" ? "key" : j2 && j2.ok ? "action" : (j2 && j2.error) || "routine"); throw e2; }
          try { localStorage.setItem("ptkey", key); localStorage.setItem(RT_LS, JSON.stringify(j2.routine)); } catch (x) {}
          RT_REV = rtRevOf(j2.routine); rtUse(j2.routine); RT_STALE = null; grSeed(key);
          return FR ? -1 : R.length;
        });
      }).then(function (nR) {
        try { localStorage.removeItem(CLS_LS); } catch (e) {}
        shut();
        attToast("회원님 노트에 저장했어요" + (nR === -1 ? " · " + DAY_KO[S.sel] + "요일 루틴에도 넣었어요" : nR ? " · 루틴 " + nR + "곳 반영" : ""));
      }).catch(function (e) {
        var m0 = e && e.message;
        if (m0 === "key") { try { localStorage.removeItem("ptkey"); } catch (x) {} draw(); var mg = ov.querySelector(".cls-msg"); if (mg) mg.textContent = "수업 기록은 저장됐어요 · 선생님 열쇠가 맞지 않아요. 다시 넣고 저장해 주세요"; return; }
        if (CLSV === v) fail(m0 === "stale" ? "수업 기록은 저장됐어요 · 방금 회원님 루틴이 다른 곳에서 바뀌어서 루틴 반영은 멈췄어요. 새 루틴을 보고 다시 저장해 주세요" : m0 === "day" ? "수업 기록은 저장됐어요 · 루틴에서 그날을 못 찾아 루틴은 못 바꿨어요" : m0 === "action" ? "수업 기록은 저장됐어요 · 창고를 새 버전으로 배포해야 루틴이 바뀌어요" : "수업 기록은 저장됐어요 · 루틴 반영은 다시 눌러 주세요");
        else fail(rtNetMsg());
      });
    }
    ov.addEventListener("input", function (e) { if (e.target.matches("[data-cmt]")) { S.memo = e.target.value; clsKeep(S); } if (e.target.matches("[data-cpn]")) { S.pn = e.target.value; clsKeep(S); } });
    ov.addEventListener("change", function (e) { if (e.target.matches("[data-cfr]")) { var ta1 = ov.querySelector("[data-cmt]"); if (ta1) S.memo = ta1.value; S.fr = e.target.checked ? 1 : 0; save(); return; } if (e.target.matches("[data-cws]")) { S.ws = e.target.checked; save(); attToast(S.ws ? "바꾼 무게를 수업 끝에 루틴에도 넣어요" : "바꾼 무게는 오늘 수업에만"); } });
    ov.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches("[data-cown]")) { e.preventDefault(); var b = ov.querySelector("[data-cownb]"); if (b) b.click(); } });
    /* 숫자 직접 입력: 끝나면 그 자리만 바꿔 그림(전체를 다시 그리면 바로 누른 ✓가 씹힘) */
    function inCommit(inp) {
      var it = S.it[S.i], J = it ? clsJ(it) : -1, s = it && it.s[J], k = inp.getAttribute("data-k"), v = parseFloat(inp.value);
      if (s) {
        if (k === "k") { if (inp.value.trim() === "" || !(v > 0)) s[1] = inp.value.trim() === "" ? s[1] : null; else s[1] = Math.min(999, Math.round(v * 10) / 10); }
        else if (v >= 1) s[0] = Math.min(100, Math.round(v));
        it.j = J; clsKeep(S);
      }
      if (!inp.isConnected || !s) return;
      var w = document.createElement("div"); w.innerHTML = valBtn(s, k, it.n); inp.replaceWith(w.firstChild);
      var cp = ov.querySelector("[data-ccmp]"); if (cp) { w.innerHTML = clsCmp(it, J, true); cp.replaceWith(w.firstChild); }
    }
    ov.addEventListener("focusout", function (e) { if (e.target.matches && e.target.matches(".cls-in")) inCommit(e.target); });
    /* 종목 칩 꾹 눌러 끌어 순서 바꾸기 (오늘 수업 순서만 — 루틴 순서는 안 바뀜) */
    var DG = null, dragAt = 0;
    function dgStart(el, x, y) {
      var ex = el.closest(".cls-ex"); if (!ex || END || DG) return;
      DG = { i: +el.getAttribute("data-cg"), x: x, y: y, on: 0, to: -1, t: setTimeout(function () { if (!DG) return; DG.on = 1; ex.classList.add("drag"); ov.classList.add("cls-dragging"); try { navigator.vibrate && navigator.vibrate(15); } catch (e) {} }, 420) };
    }
    function dgMove(x, y, ev) {
      if (!DG) return;
      if (!DG.on) { if (Math.abs(x - DG.x) + Math.abs(y - DG.y) > 10) dgEnd(true); return; }
      if (ev && ev.cancelable) ev.preventDefault();
      var el = document.elementFromPoint(x, y), ex = el && el.closest && el.closest(".cls-ex");
      Array.prototype.forEach.call(ov.querySelectorAll(".cls-ex.drop"), function (n) { n.classList.remove("drop", "aft"); });
      DG.to = -1;
      if (ex) { DG.to = +ex.querySelector("[data-cg]").getAttribute("data-cg"); if (DG.to !== DG.i) ex.classList.add("drop", DG.to > DG.i ? "aft" : "bef"); }
      var li = ov.querySelector(".cls-li"); if (!li) return; var r = li.getBoundingClientRect();
      if (li.scrollWidth > li.clientWidth + 4) { if (x > r.right - 44) li.scrollLeft += 16; else if (x < r.left + 44) li.scrollLeft -= 16; }
      else { if (y > r.bottom - 44) li.scrollTop += 16; else if (y < r.top + 44) li.scrollTop -= 16; }
    }
    function dgEnd(cancel) {
      if (!DG) return; clearTimeout(DG.t); var d = DG; DG = null; ov.classList.remove("cls-dragging");
      if (!d.on) return;
      dragAt = Date.now();
      if (!cancel && d.to >= 0 && d.to !== d.i) { var cur = S.it[S.i], m = S.it.splice(d.i, 1)[0]; S.it.splice(d.to, 0, m); S.i = Math.max(0, S.it.indexOf(cur)); save(); attToast(m.n + " · " + (d.to + 1) + "번째로 옮겼어요"); }
      else draw();
    }
    ov.addEventListener("touchstart", function (e) { var b = e.target.closest && e.target.closest(".cls-exb"); if (b && e.touches.length === 1) dgStart(b, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    ov.addEventListener("touchmove", function (e) { if (DG && e.touches[0]) dgMove(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
    ov.addEventListener("touchend", function () { dgEnd(false); });
    ov.addEventListener("touchcancel", function () { dgEnd(true); });
    ov.addEventListener("mousedown", function (e) { var b = e.button === 0 && e.target.closest && e.target.closest(".cls-exb"); if (b) dgStart(b, e.clientX, e.clientY); });
    ov.addEventListener("mousemove", function (e) { if (DG) dgMove(e.clientX, e.clientY, e); });
    ov.addEventListener("mouseup", function () { dgEnd(false); });
    ov.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest(".cls-ex")) e.preventDefault(); });
    ov.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches(".cls-in")) { e.preventDefault(); e.target.blur(); } });
    ov.addEventListener("click", function (e) {
      var t = e.target, b, it = S.it[S.i];
      if (Date.now() - dragAt < 450) return;
      if (t.closest("[data-cx]")) { clsKeep(S); shut(); attToast("수업 모드는 '이어서 하기'로 다시 열려요"); return; }
      if (t.closest("[data-cend]")) { END = !END; save(); ov.scrollTop = 0; return; }
      if (t.closest("[data-csave]")) { saveAll(t.closest("[data-csave]")); return; }
      if (t.closest("[data-cwipe]")) {
        var wn = (S.lg || []).slice(); S.it.forEach(function (x) { [x.n, x.o].forEach(function (n) { if (n && clsDoneN(x) && wn.indexOf(n) < 0) wn.push(n); }); });
        clsWipeSheet(S.date, wn, !!S.att, false, function () { try { localStorage.removeItem(CLS_LS); } catch (e) {} shut(); });
        return;
      }
      if (t.closest("[data-cmemo]")) {
        var go = function () { window.PTMemo.open(SLUG, M.name, cmemoDraw); };
        if (window.PTMemo) go(); else { var sc = document.createElement("script"); sc.src = BASE + "memo.js"; sc.onload = go; document.head.appendChild(sc); }
        return;
      }
      if ((b = t.closest("[data-ccr]"))) { var id = b.getAttribute("data-ccr"), c0 = changes().filter(function (c) { return c.id === id; })[0]; if (c0) { var ta0 = ov.querySelector("[data-cmt]"); if (ta0) S.memo = ta0.value; S.cr[id] = c0.r ? 0 : 1; save(); } return; }
      if ((b = t.closest("[data-cg]"))) { S.i = +b.getAttribute("data-cg"); S.vid = 0; if (S.it[S.i]) S.it[S.i].j = null; save(); return; }
      if ((b = t.closest("[data-csw]"))) { swapSheet(+b.getAttribute("data-csw")); return; }
      if (t.closest("[data-cadd]")) { addItem(); return; }
      if ((b = t.closest("[data-cdel]"))) {   /* 2026-12-02 "X표시" — 종목 칩 ×: 오늘 수업에서 바로 빼기(되돌리기 버튼이 생김 · 루틴 반영은 수업 끝에서 고름) */
        var di = +b.getAttribute("data-cdel"), dx = S.it[di]; if (!dx) return;
        if (dx.c.some(function (x) { return x; })) clsLog(S, dx);
        S.rm.push({ o: dx.o, n: dx.n, r: 0, add: dx.add || 0, it: dx, at: di });
        S.it.splice(di, 1); if (S.i >= S.it.length) S.i = Math.max(0, S.it.length - 1); else if (S.i > di) S.i--;
        S.vid = 0; save(); attToast(dx.n + " 뺐어요 · '되돌리기'로 다시 넣어요"); return;
      }
      if ((b = t.closest("[data-ctag]")) && it) { it.tag = b.getAttribute("data-ctag"); save(); attToast(it.n + " · " + (it.tag ? it.tag + (it.tag === "메인" ? " (쉬는 시간 90초)" : "") : "구분 없음")); return; }
      if ((b = t.closest("[data-csx]")) && it) {
        var xj = +b.getAttribute("data-csx"); if (it.s.length < 2 || !it.s[xj]) return;
        it.s.splice(xj, 1); it.c.splice(xj, 1); it.j = null; clsLog(S, it); save(); attToast((xj + 1) + "세트 뺐어요 · 세트 수 + 로 다시 넣어요"); return;
      }
      if ((b = t.closest("[data-cfold]"))) { var fk = b.getAttribute("data-cfold"); S[fk] = S[fk] ? 0 : 1; save(); return; }
      if (t.closest("[data-cundo]")) { var ux = S.rm[S.rm.length - 1]; if (ux && ux.it) { S.rm.pop(); var ua = Math.min(ux.at, S.it.length); S.it.splice(ua, 0, ux.it); S.i = ua; save(); attToast(ux.n + " 되돌렸어요"); } return; }
      if ((b = t.closest("[data-cin]")) && it) {
        var ck0 = b.getAttribute("data-cin"), J0 = clsJ(it), s1 = it.s[J0]; if (!s1) return;
        var inp0 = document.createElement("input"); inp0.className = "cls-in"; inp0.type = "number"; inp0.inputMode = ck0 === "k" ? "decimal" : "numeric"; inp0.step = "any"; inp0.min = "0";
        inp0.value = ck0 === "k" ? (s1[1] == null ? "" : s1[1]) : s1[0]; inp0.setAttribute("data-k", ck0); inp0.setAttribute("aria-label", ck0 === "k" ? "무게(kg)" : "횟수");
        b.replaceWith(inp0); inp0.focus(); try { inp0.select(); } catch (x) {}
        return;
      }
      if (t.closest("[data-cvid]")) { S.vid = 1; save(); return; }
      if ((b = t.closest("[data-cr]"))) { var s0 = +b.getAttribute("data-cr"); if (s0 === 60) restEnd = Date.now() + 60000; else if (s0 === 30) restEnd = Math.max(restEnd, Date.now()) + 30000; else restEnd = 0; draw(); return; }
      if ((b = t.closest("[data-cchip]"))) {
        var tx = b.getAttribute("data-cchip"), at = -1;
        S.ch.forEach(function (c, k) { if (c.n === it.n && c.t === tx) at = k; });
        if (at >= 0) S.ch.splice(at, 1); else S.ch.push({ n: it.n, t: tx });
        S.memo = null; save(); return;
      }
      if (t.closest("[data-cownb]")) { var inp = ov.querySelector("[data-cown]"), v0 = inp && inp.value.trim(); if (!v0 || !it) return; S.ch.push({ n: it.n, t: v0 }); S.memo = null; save(); return; }
      if (!it) return;
      var u = clsUnit(S, it), J = clsJ(it);
      if ((b = t.closest("[data-cpick]"))) { it.j = +b.getAttribute("data-cpick"); save(); return; }
      if ((b = t.closest("[data-cv]")) && J >= 0) {
        var a = b.getAttribute("data-cv"), s = it.s[J], up = a.charAt(1) === "+";
        if (a.charAt(0) === "k") s[1] = s[1] == null ? (up ? u : null) : Math.max(0, Math.round((s[1] + (up ? u : -u)) * 10) / 10);
        else if (typeof s[0] === "number") s[0] = Math.max(1, Math.min(60, s[0] + (up ? 1 : -1)));
        it.j = J; save(); return;
      }
      if ((b = t.closest("[data-cck]"))) {
        var j = +b.getAttribute("data-cck"); it.c[j] = it.c[j] ? 0 : 1; it.j = null;
        if (it.c[j]) { restEnd = Date.now() + (it.tag === "메인" ? 90 : 60) * 1000; try { navigator.vibrate && navigator.vibrate(18); } catch (x) {} }
        clsLog(S, it); save(); return;
      }
      if ((b = t.closest("[data-cb]"))) {
        var op = b.getAttribute("data-cb"), ls = it.s[it.s.length - 1] || [12, null];
        if (op === "k-" || op === "k+") { var n0 = 0; it.s.forEach(function (x, k) { if (!it.c[k] && x[1] != null) { x[1] = Math.max(0, Math.round((x[1] + (op === "k+" ? u : -u)) * 10) / 10); n0++; } }); attToast(n0 ? "남은 " + n0 + "세트 " + (op === "k+" ? "+" : "−") + u + "kg" : "바꿀 남은 세트가 없어요"); }
        else if (op === "add") { it.s.push([ls[0], ls[1]]); it.j = it.s.length - 1; }
        else if (op === "drop") { it.s.push([typeof ls[0] === "number" ? ls[0] : 12, ls[1] == null ? null : clsRound(ls[1] * .7, u)]); it.j = it.s.length - 1; attToast("드롭세트 · 마지막 무게의 70%로 한 세트 더"); }
        else if (op === "del" && it.s.length > 1) { it.s.pop(); it.c.length = Math.min(it.c.length, it.s.length); it.j = null; clsLog(S, it); }
        save(); return;
      }
      if ((b = t.closest("[data-cu]"))) { S.step = b.getAttribute("data-cu"); save(); return; }
      if (t.closest("[data-cnext]")) {
        restEnd = 0;
        var nx = -1; for (var k = 1; k <= S.it.length; k++) { var q = (S.i + k) % S.it.length; if (q !== S.i && !clsDone(S.it[q])) { nx = q; break; } }
        if (nx < 0) END = true; else { S.i = nx; S.vid = 0; S.it[nx].j = null; }
        save(); return;
      }
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-cls]");
    if (!b || !CLS_OK) return;
    e.preventDefault(); e.stopPropagation();
    Array.prototype.forEach.call(document.querySelectorAll(".w2ov"), function (o) { w2Close(o); });
    var st = b.getAttribute("data-cli");
    clsOpen(b.getAttribute("data-cls"), st == null ? null : +st);
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-clswipe]"); if (!b || !CLS_OK) return;
    var k = b.getAttribute("data-clswipe"), r = CLSV && CLSV.d && CLSV.d[k]; if (!r) return;
    clsWipeSheet(k, (r.it || []).map(function (x) { return x[0]; }), !!r.a, true, rerender);
  });
  /* 회원님 홈 "선생님 수업 기록" 카드 — 최근 7일 안의 마지막 수업 (2026-12-08부터 선생님 보기에서만 보임) */
  function clsServer(kv) {
    var v = kv && kv["mw:" + SLUG + ":cls"];
    if (!v || !v.d || (CLSV && (CLSV.at || 0) >= (v.at || 0))) return;
    CLSV = v; try { localStorage.setItem(CLS_SV, JSON.stringify(v)); } catch (e) {}
    if (view.getAttribute("data-tab") === "home" && !document.querySelector(".clsov")) rerender();
  }
  var CLS_FOLD = "ptnote:" + SLUG + ":clsfold";
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-clsfold]"); if (!b) return;
    var c = b.closest(".clsnote"), f = !c.classList.contains("fold");
    c.classList.toggle("fold", f); b.setAttribute("aria-expanded", f ? "false" : "true");
    try { if (f) localStorage.setItem(CLS_FOLD, b.getAttribute("data-clsfold")); else localStorage.removeItem(CLS_FOLD); } catch (e2) {}
  });
  function clsHome() {
    if (!COACH_MODE) return "";   /* 2026-12-08 "선생님 수업기록 회원들 안뜨게" — 홈 수업 기록 카드는 선생님 보기에서만 */
    if (!CLSV || !CLSV.d || DEMO || TRY) return "";
    var ds = Object.keys(CLSV.d).sort(), k = ds[ds.length - 1]; if (!k) return "";
    var p = k.split("-"), dt = new Date(+p[0], +p[1] - 1, +p[2]); if ((new Date() - dt) / 864e5 > 7) return "";
    var r = CLSV.d[k], its = r.it || [], ns = 0; its.forEach(function (x) { (x[1] || []).forEach(function (s) { if (s[2]) ns++; }); });
    var fold = false; try { fold = localStorage.getItem(CLS_FOLD) === k; } catch (e) {}   /* 2026-12-07 "선생님 수업기록 토글" — 제목 줄을 누르면 접힘·펼침, 접은 건 이 폰에 기억(새 수업 기록이 오면 다시 펼쳐짐) */
    return '<div class="clsnote' + (fold ? ' fold' : '') + '"><button type="button" class="clsn-h" data-clsfold="' + k + '" aria-expanded="' + (fold ? 'false' : 'true') + '"><span><small>선생님 수업 기록 · ' + lgMd(k) + '</small><b>' + esc(r.p || "") + ' · ' + its.length + '종목 ' + ns + '세트' + (r.min ? ' · ' + r.min + '분' : '') + '</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="clsn-bd">' +
      (r.m ? '<p class="clsn-m">' + esc(r.m).replace(/\n/g, "<br>") + '</p>' : '') +
      (its.length ? '<div class="clsn-it">' + its.map(function (x) { var kg = 0; (x[1] || []).forEach(function (s) { if (s[2] && s[1] > kg) kg = s[1]; }); return '<span>' + esc(x[0]) + (kg ? ' <b>' + kg + 'kg</b>' : '') + '</span>'; }).join("") + '</div>' : '') +
      ((r.sw || []).length ? '<ul class="clsn-sw">' + r.sw.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul>' : '') +
      (CLS_OK ? '<button type="button" class="cls-rm" data-clswipe="' + k + '">선생님만 보여요 · 이 수업 기록 지우기</button>' : '') + '</div></div>';
  }

  /* ---- WK2 선생님 루틴 고치기 (2026-11-27 장동욱 "선생님 루틴 고치기도 편하게 리메이크 — 무게·횟수 넣기, 종목 찾기, 버튼 많음, 순서 옮기기 + 회원님이 했던 종목 위주 추천 로테이션")
     고치는 중(RT_EDIT)이고 WK2면 종목 카드가 .w2e로: 세트 줄을 누르면 카드 안에서 −/+·직접 입력·빠른 세트, ⋯ 하나에 나머지(비슷한 종목으로 바꾸기·위아래·자세히·복제/옮기기·삭제).
     종목 추가는 rtPicker 맨 위 "추천"(w2Rec — 이날 부위에서 회원님이 했던 종목, 오래 안 한 것부터) → 누르면 바로 들어감. 꾹 눌러 끌기·저장은 예전 것 그대로(.ex.rtdr·rtSaveSheet) */
  var W2E_OPEN = -1, W2E_DAY = null, W2E_UNDO = null;
  /* 팔은 이두·삼두로 나눠 같은 쪽끼리만 바꿈 (2026-11-27 "나눠서") */
  function w2Sub(n) { n = String(n || ""); return /푸쉬다운|익스텐션|삼두|딥스|킥백/.test(n) ? "삼두" : /컬|이두/.test(n) ? "이두" : ""; }
  function w2Same(a, b) { var x = w2Cat(a) === "팔" ? w2Sub(a) : ""; return !x || w2Sub(b) === x; }
  function w2Cat(n) {
    var n0 = String(n || ""); n = n0.replace(/\s*\(.*\)\s*$/, "");
    for (var i = 0; i < RT_CAT.length; i++) if (RT_CAT[i][1].indexOf(n) >= 0) return RT_CAT[i][0];
    /* 2026-11-27 "종목을 배우면(자세 복습지) 추천 루틴에도 순환되게": 종목 목록에 없는 이름이라도 복습지가 있으면 그 복습지의 부위(part)로 분류 */
    var fs = M.forms || [], k = fnorm(n0);
    for (i = 0; i < fs.length; i++) if ([fs[i].exercise].concat(fs[i].also || []).some(function (x) { return fnorm(x) === k; })) {
      /* 2026-11-30 "가끔 다른 종목이 추천돼": "어깨·등"처럼 부위가 둘이면 RT_CAT 순서(등이 먼저)가 아니라 앞에 적힌 부위로 (리버스 펙덱이 등으로 가던 것) */
      var p = String(fs[i].part || "").replace(/힙/g, "엉덩이").replace(/삼두|이두/g, "팔"), best = "", bi = 1e9;
      for (var j = 0; j < RT_CAT.length; j++) { var q = p.indexOf(RT_CAT[j][0]); if (RT_CAT[j][0] !== "유산소" && q >= 0 && q < bi) { bi = q; best = RT_CAT[j][0]; } }
      if (best) return best;
    }
    return "";
  }
  function w2DayCats(d) {
    var p = String((d && d.part) || "").replace(/힙/g, "엉덩이"), out = RT_CAT.map(function (c) { return c[0]; }).filter(function (c) { return c !== "유산소" && p.indexOf(c) >= 0; });
    if (!out.length) (d.items || []).forEach(function (it) { var c = w2Cat(it.name); if (c && c !== "유산소" && out.indexOf(c) < 0) out.push(c); });
    return out;
  }
  function w2DoneMap() {   /* 회원님이 했던 종목: {이름: {n: ✓한 횟수, last: 마지막 날짜, kg: 마지막 무게, src}} — ✓ 기록 + 복습지 + 지금 루틴 */
    var m = {};
    if (LG && LG.d) Object.keys(LG.d).sort().forEach(function (k) { LG.d[k].forEach(function (x) { var o = m[x[0]] = m[x[0]] || { n: 0 }; o.n++; o.last = k; if (x[1]) o.kg = x[1]; }); });
    (M.forms || []).forEach(function (f) { var o = m[f.exercise] = m[f.exercise] || { n: 0 }; o.form = 1; });
    rtMine().forEach(function (it) { var o = m[it.name] = m[it.name] || { n: 0 }; o.mine = it; });
    return m;
  }
  function w2Rec(d, cats, skip) {
    var m = w2DoneMap(), has = {}; (d.items || []).forEach(function (it) { has[it.name] = 1; }); if (skip) has[skip] = 1;
    var out = Object.keys(m).filter(function (n) { return !has[n] && cats.indexOf(w2Cat(n)) >= 0; }).map(function (n) {
      var o = m[n], p = o.last ? o.last.split("-") : null;
      return { n: n, last: o.last || "", s: o.n ? o.n + "번 · 마지막 " + (+p[1]) + "/" + (+p[2]) : o.form ? "복습지 있음" : "다른 요일 루틴", o: o };
    });
    out.sort(function (a, b) { return (a.last ? 0 : 1) - (b.last ? 0 : 1) || (a.last < b.last ? -1 : a.last > b.last ? 1 : 0); });   /* 오래 안 한 것부터 */
    return out.slice(0, 8);
  }
  function w2NewItem(e) {
    var o = w2DoneMap()[e.name] || {}, k = o.kg || null;
    return { name: e.name, en: e.en || rtEnOf(e.name), tip: e.tip || "", sets: e.sets && e.sets.length ? clone(e.sets) : isCardio(e.name) ? [["20분", null]] : [[15, k], [12, k], [10, k]] };
  }
  /* ---- 2026-12-15 장동욱 "루틴 수정할때 직관적이고 간편하고 부드럽게" → 시안 셋 중 B "바로 고치기"로 결정. 회원님 고치기 화면만 이걸로 (선생님 화면은 그대로)
     세트 칸을 누르면 그 세트만 −/+ (아래로 부드럽게 열림, 같은 칸 다시 누르면 닫힘) · 카드를 왼쪽으로 밀거나 ⋯ → 바꾸기·빼기
     ≡ 를 잡으면 바로 끌어서 순서 · 이름/그림 누르면 종목 바꾸기(그대로) · 빼기·바꾸기는 알림의 '되돌리기'. 시안 페이지: _tools/test/rt-sian.html */
  var W2M_SEL = 0, W2M_PEEK = -1, W2M_GO = false, W2M_BUMP = "", W2M_SUP = 0, W2M_SW = null;
  function w2mSum(it) {
    var s = it.sets || [], r = s.map(function (x) { return x[0]; }), k = s.map(function (x) { return x[1]; }).filter(function (x) { return x != null; });
    function rng(a, u) { if (!a.length) return ""; var f = a[0], l = a[a.length - 1]; return (f === l ? f : f + "→" + l) + u; }
    var rs = r.length && r.every(function (x) { return typeof x === "number"; }) ? rng(r, "회") : esc(String(r[0] == null ? "" : r[0]));
    return s.length + "세트" + (rs ? " · " + rs : "") + (k.length ? " · " + rng(k, "kg") : isCardio(it.name) ? "" : " · 맨몸");
  }
  function w2mStep(kind, i, j, v) {
    var at = ' data-i="' + i + '" data-j="' + j + '"', bump = W2M_BUMP === kind ? 'bump' : '';
    if (kind === "r") {
      var num = typeof v === "number";
      return '<div class="w2-st w2m-st"><button type="button" data-w2a="r-"' + at + ' aria-label="' + (num ? '횟수' : '시간') + ' 줄이기">−</button><input class="' + bump + (num ? '' : ' c') + '" data-w2n="r"' + at + (num ? ' inputmode="numeric"' : '') + ' value="' + esc(v) + '" aria-label="' + (j + 1) + '세트 ' + (num ? '횟수' : '시간') + '">' + (num ? '<small>회</small>' : '') + '<button type="button" data-w2a="r+"' + at + ' aria-label="' + (num ? '횟수' : '시간') + ' 늘리기">+</button></div>';
    }
    return '<div class="w2-st w2m-st"><button type="button" data-w2a="k-"' + at + ' aria-label="무게 줄이기">−</button><input class="' + bump + '" data-w2n="k"' + at + ' inputmode="decimal" value="' + (v == null ? '' : v) + '" placeholder="맨몸" aria-label="' + (j + 1) + '세트 무게"><small>kg</small><button type="button" data-w2a="k+"' + at + ' aria-label="무게 늘리기">+</button></div>';
  }
  function w2mCard(it, i) {
    var open = i === W2E_OPEN, sel = open ? Math.max(0, Math.min(W2M_SEL, it.sets.length - 1)) : -1, s = sel >= 0 ? it.sets[sel] : null, cd = isCardio(it.name), nm = esc(it.name), pk = i === W2M_PEEK;
    return '<div class="ex rtdr w2m' + (pk ? ' peek' : '') + (open ? ' open' : '') + (it.tag === "메인" ? ' main' : '') + '" data-di="' + i + '">' +
      '<div class="w2m-act"><button type="button" class="w2m-sw" data-w2a="pick" data-i="' + i + '"' + (pk ? '' : ' tabindex="-1"') + '><em aria-hidden="true">⇄</em>바꾸기</button><button type="button" class="w2m-rm" data-hold data-w2a="del" data-i="' + i + '"' + (pk ? '' : ' tabindex="-1"') + '><em aria-hidden="true">×</em>빼기</button></div>' +
      '<div class="w2m-card"><div class="w2e-top"><span class="w2m-ham" data-w2grip="' + i + '" title="끌어서 순서 바꾸기" aria-hidden="true"><i></i></span>' +
        '<span class="w2e-ic" data-w2pick="' + i + '" role="button" tabindex="0" aria-label="' + nm + ' 다른 종목으로 바꾸기">' + w2Tile(it, i) + '<em aria-hidden="true">⇄</em></span>' +
        '<div class="w2b" data-w2name="' + i + '" role="button" tabindex="0" aria-label="' + nm + ' 다른 종목으로 바꾸기"><h3><span>' + nm + '</span>' + tagChip(it.tag) + '</h3><p class="w2l w2m-sum">' + w2mSum(it) + '</p></div>' +
        '<button type="button" class="w2e-more" data-w2a="peek" data-i="' + i + '" aria-label="' + nm + ' 바꾸기·빼기 보기" aria-expanded="' + pk + '">⋯</button></div>' +
      '<div class="w2m-sets">' + it.sets.map(function (x, j) {
        return '<button type="button" class="w2m-set" data-w2a="sel" data-i="' + i + '" data-j="' + j + '" aria-pressed="' + (j === sel) + '" aria-label="' + (j + 1) + '세트 고치기"><b>' + (typeof x[0] === "string" ? esc(x[0]) : x[0] + '회') + '</b><small>' + (x[1] == null ? (cd ? '유산소' : '맨몸') : x[1] + 'kg') + '</small></button>';
      }).join("") + '<button type="button" class="w2m-set add" data-w2a="sadd" data-i="' + i + '" aria-label="' + nm + ' 세트 더하기">+</button></div>' +
      '<div class="w2m-ed' + (open ? (W2M_GO ? ' go' : ' on') : '') + '"><div>' + (s ? '<div class="w2m-in"><div><p>' + (sel + 1) + '세트 ' + (typeof s[0] === "number" ? '횟수' : '시간') + '</p>' + w2mStep("r", i, sel, s[0]) + '</div>' +
        (cd ? '' : '<div><p>무게</p>' + w2mStep("k", i, sel, s[1]) + '</div>') +
        '<div class="w2m-row"><button type="button" data-w2a="copy" data-i="' + i + '" data-j="' + sel + '"' + (it.sets.length > 1 ? '' : ' disabled') + '>이 숫자로 전체 세트</button><button type="button" class="w2m-sx" data-w2a="sx" data-i="' + i + '" data-j="' + sel + '"' + (it.sets.length > 1 ? '' : ' disabled') + '>이 세트 빼기</button></div></div>' : '') + '</div></div></div></div>';
  }
  function w2mPeek(i) {   /* 다시 그리지 않고 밀린 카드만 바꿈(부드럽게) */
    W2M_PEEK = i;
    Array.prototype.forEach.call(document.querySelectorAll(".ex.w2m"), function (w) {
      var on = +w.getAttribute("data-di") === i;
      w.classList.toggle("peek", on);
      Array.prototype.forEach.call(w.querySelectorAll(".w2m-act button"), function (b) { if (on) b.removeAttribute("tabindex"); else b.setAttribute("tabindex", "-1"); });
      var m = w.querySelector(".w2e-more"); if (m) m.setAttribute("aria-expanded", String(on));
    });
  }
  /* 카드 왼쪽으로 밀기 */
  document.addEventListener("pointerdown", function (e) {
    W2M_SW = null;
    var c = e.target.closest && e.target.closest(".w2m-card");
    if (!c || !RT_EDIT || !MEM_EDIT || (e.button && e.button !== 0) || e.target.closest(".w2m-ed, [data-w2grip], input")) return;
    var w = c.parentNode, i = +w.getAttribute("data-di");
    W2M_SW = { c: c, w: w, i: i, x0: e.clientX, y0: e.clientY, dx: 0, lock: 0, pid: e.pointerId, base: W2M_PEEK === i ? -168 : 0 };
  });
  document.addEventListener("pointermove", function (e) {
    var S = W2M_SW; if (!S || e.pointerId !== S.pid) return;
    if (RT_DRAG) { W2M_SW = null; return; }
    var mx = e.clientX - S.x0, my = e.clientY - S.y0;
    if (!S.lock) { if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my) * 1.2) S.lock = 1; else if (Math.abs(my) > 8) { W2M_SW = null; return; } else return; }
    S.dx = Math.max(-190, Math.min(0, mx + S.base));
    S.c.style.transition = "none"; S.w.classList.add("swiping"); S.c.style.transform = "translateX(" + S.dx + "px)";
  });
  function w2mUp(e) {
    var S = W2M_SW; if (!S || e.pointerId !== S.pid) return; W2M_SW = null;
    if (!S.lock) return;
    W2M_SUP = Date.now();
    S.c.style.transition = ""; S.c.style.transform = "";
    w2mPeek(S.dx < -70 ? S.i : (W2M_PEEK === S.i ? -1 : W2M_PEEK));
    setTimeout(function () { S.w.classList.remove("swiping"); }, 360);
  }
  document.addEventListener("pointerup", w2mUp); document.addEventListener("pointercancel", w2mUp);
  document.addEventListener("click", function (e) {   /* 민 뒤 손 뗄 때 눌림 막기 · 밀린 카드는 아무 데나 누르면 닫힘 */
    if (!RT_EDIT || !MEM_EDIT) return;
    var w = e.target.closest && e.target.closest(".ex.w2m");
    if (w && W2M_SUP > Date.now() - 350 && e.target.closest(".w2m-card")) { e.preventDefault(); e.stopPropagation(); return; }
    if (W2M_PEEK < 0 || (e.target.closest && e.target.closest(".w2m-act, [data-w2a=peek]"))) return;
    var pk = w && +w.getAttribute("data-di") === W2M_PEEK;
    w2mPeek(-1);
    if (pk) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  function w2EditList(d, sel) {
    if (W2E_DAY !== sel) { W2E_DAY = sel; W2E_OPEN = -1; W2M_PEEK = -1; }
    var R = M.routine;
    var h = '<div class="w2e-recbar"><div><b>' + (MEM_EDIT ? '뭘 할지 모르겠다면' : '추천 루틴') + '</b><span>' + (MEM_EDIT ? '누르면 이날 종목을 알아서 골라 줘요 · 마음에 안 들면 한 번 더' : '누를 때마다 이날 종목을 랜덤으로 바꿔요 · 워밍업은 그대로') + '</span></div><button type="button" data-w2a="shuffle">🎲 추천 루틴</button></div>' +
      (MEM_EDIT ? '<div class="w2m-hint"><span>이름 누르면 바꾸기</span><span>세트 눌러 숫자</span><span>← 밀면 바꾸기·빼기</span><span>≡ 끌어서 순서</span></div><div class="w2-list ed w2m-list">' : '<p class="w2e-hint"><b>그림</b>을 누르거나 꾹 누르면 바로 종목 바꾸기 · 세트 줄을 누르면 숫자 고치기 · <b>×</b> 빼기 · 카드를 <b>꾹</b> 눌러 끌면 순서·요일</p><div class="w2-list ed">');
    h += d.items.map(function (it, i) {
      if (MEM_EDIT) return w2mCard(it, i);
      var open = i === W2E_OPEN, step = w2Step(it) || 5;
      var chips = it.sets.map(function (s) { return '<span><b>' + (typeof s[0] === "string" ? esc(s[0]) : s[0] + '회') + '</b>' + (s[1] == null ? (isCardio(it.name) ? '' : '맨몸') : s[1] + 'kg') + '</span>'; }).join("");
      var ed = !open ? '' : '<div class="w2e-ed">' + it.sets.map(function (s, j) {
        var rOk = typeof s[0] === "number";
        return '<div class="w2-er"><span>' + (j + 1) + '세트</span>' +
          '<div class="w2-st">' + (rOk ? '<button type="button" data-w2a="r-" data-i="' + i + '" data-j="' + j + '" aria-label="횟수 줄이기">−</button><input data-w2n="r" data-i="' + i + '" data-j="' + j + '" inputmode="numeric" value="' + s[0] + '" aria-label="' + (j + 1) + '세트 횟수"><small>회</small><button type="button" data-w2a="r+" data-i="' + i + '" data-j="' + j + '" aria-label="횟수 늘리기">+</button>' :
            '<input data-w2n="r" data-i="' + i + '" data-j="' + j + '" value="' + esc(s[0]) + '" aria-label="' + (j + 1) + '세트 횟수·시간">') + '</div>' +
          '<div class="w2-st"><button type="button" data-w2a="k-" data-i="' + i + '" data-j="' + j + '" aria-label="무게 줄이기">−</button><input data-w2n="k" data-i="' + i + '" data-j="' + j + '" inputmode="decimal" value="' + (s[1] == null ? '' : s[1]) + '" placeholder="맨몸" aria-label="' + (j + 1) + '세트 무게"><small>kg</small><button type="button" data-w2a="k+" data-i="' + i + '" data-j="' + j + '" aria-label="무게 늘리기">+</button></div>' +
          '<button type="button" class="w2e-x" data-w2a="sx" data-i="' + i + '" data-j="' + j + '" aria-label="' + (j + 1) + '세트 빼기"' + (it.sets.length > 1 ? '' : ' disabled') + '>×</button></div>';
      }).join("") +
        '<div class="w2e-row"><button type="button" data-w2a="sadd" data-i="' + i + '">+ 세트</button><button type="button" data-w2a="ak-" data-i="' + i + '">전체 −' + step + 'kg</button><button type="button" data-w2a="ak+" data-i="' + i + '">전체 +' + step + 'kg</button></div>' +
        '<div class="w2e-pre"><small>빠른 세트</small>' + [["15·12·10·8", "15,12,10,8"], ["12 × 3", "12,12,12"], ["12 × 4", "12,12,12,12"], ["15 × 3", "15,15,15"], ["20·15", "20,15"]].map(function (p) { return '<button type="button" data-w2a="pre" data-i="' + i + '" data-p="' + p[1] + '">' + p[0] + '</button>'; }).join("") + '</div>' +
        (MEM_EDIT ? '</div>' : '<div class="w2e-pre"><small>구분</small>' + [["", "없음"], ["워밍업", "워밍업"], ["선행", "선행"], ["메인", "메인"], ["드랍", "드랍"]].map(function (t) { return '<button type="button" data-w2a="tag" data-i="' + i + '" data-v="' + t[0] + '" aria-pressed="' + ((it.tag || "") === t[0]) + '">' + t[1] + '</button>'; }).join("") + '</div></div>');
      return '<div class="ex rtdr w2e' + (open ? ' open' : '') + (it.tag === "메인" ? ' main' : '') + '" data-di="' + i + '"><div class="w2e-top"><span class="rtgrip" aria-hidden="true"><i></i><i></i><i></i></span><span class="w2e-ic" data-w2pick="' + i + '" role="button" tabindex="0" aria-label="' + esc(it.name) + ' 다른 종목으로 바꾸기">' + w2Tile(it, i) + '<em aria-hidden="true">⇄</em></span>' +
        '<div class="w2b"' + (MEM_EDIT ? ' data-w2name="' + i + '" role="button" tabindex="0" aria-label="' + esc(it.name) + ' 다른 종목으로 바꾸기"' : '') + '><h3><span>' + esc(it.name) + '</span>' + tagChip(it.tag) + '</h3>' +
          (MEM_EDIT ? '<p class="w2l"><span class="w2e-chg">⇄ 종목 바꾸기</span>' + (it.tip ? ' ' + esc(it.tip) : '') + '</p>' : '<p class="w2l">' + esc(it.tip || "팁 없음") + '</p>') + '</div>' +
        '<button type="button" class="w2e-more" data-w2a="more" data-i="' + i + '" aria-label="' + esc(it.name) + ' 더보기">⋯</button>' +
        '<button type="button" class="w2e-more w2e-xb" data-hold data-w2a="del" data-i="' + i + '" aria-label="' + esc(it.name) + ' 빼기">×</button></div>' +
        '<button type="button" class="w2e-sets" data-w2a="open" data-i="' + i + '" aria-expanded="' + open + '">' + chips + '<i>' + (open ? '접기' : '고치기') + '</i></button>' + ed + '</div>';
    }).join("");
    if (W2E_UNDO && W2E_UNDO.dk === sel) h += '<button type="button" class="rtadd w2e-undo" data-w2a="undo">↩ ' + esc(W2E_UNDO.it.name) + ' 되돌리기</button>';
    h += '<button type="button" class="rtadd" data-w2a="add">+ 종목 추가</button>';
    if (d.cardio && R.cardio) h += '<div class="w2c cardio"><span class="w2t ico">' + img("treadmill", "icn") + '</span><div class="w2b"><h3><span>마무리 유산소 ' + R.cardio.minutes + '분</span></h3><p class="w2l">' + esc(R.cardio.options || "") + ' · "이날 정보"에서 켜고 꺼요</p></div></div>';
    return h + '</div>';
  }
  /* 추천 루틴 (2026-11-27 장동욱 "추천루틴 버튼 하나 만들어서 누르면 하체 루틴을 아예 랜덤으로"): 이날 종목을 같은 부위의 다른 종목으로 한 번에 바꿈.
     워밍업·선행은 그대로(레그 익스텐션·이너/아웃타이 규칙), 메인·나머지만 바꿈 · 세트·구분은 자리 그대로 · 회원님이 했던 종목을 먼저(3번 중 2번) 뽑고 모자라면 종목 목록에서 · 무게는 ✓ 기록이 있으면 그 무게, 없으면 그대로 두고 확인하라고 알림 */
  function w2eKeep(it) { return it.tag === "워밍업" || /이너타이|아웃타이/.test(it.name) || isCardio(it.name); }   /* 워밍업·이너/아웃타이 선행·유산소는 안 바꿈 */
  /* 메인 자리 = 무거운 종목 (2026-11-27 "메인종목은 웬만하면 무거운 종목들로") — 바벨·스미스·프레스 머신·큰 당기기. 고블릿 스쿼트·케이블·스트레이트 암 풀다운·어시스트 친업 같은 가벼운 종목은 뺌 */
  var W2E_BIG = { "가슴": /벤치프레스|스미스|프레스 머신|덤벨\s?프레스/, "등": /^(?!.*스트레이트).*(풀다운|로우)/, "어깨": /프레스/, "하체": /핵스쿼트|바벨 스쿼트|스미스 스쿼트|레그프레스|핵프레스/, "엉덩이": /힙쓰러스트/ };
  /* 2026-11-30 장동욱 "종목을 삭제해도 최소 4종목을 추천 + 가끔 다른 부위 종목이 추천됨" → 본운동(워밍업·유산소 뺀 것)이 4개보다 적으면 이날 부위 종목으로 채움,
     뽑는 종목은 이날 부위(w2DayCats) 안에서만 · 종목 부위는 w2Cat으로 다시 확인 */
  var W2E_MIN = 4;
  function w2eShuffle(d) {
    var m = w2DoneMap(), used = {}, n = 0, noKg = 0, add = 0, dc = w2DayCats(d);
    d.items.forEach(function (it) { used[it.name] = 1; });
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function cand(c, like, main) {
      var all = []; RT_CAT.forEach(function (x) { if (x[0] === c) all = x[1].filter(function (nm) { return !used[nm] && w2Cat(nm) === c; }); });
      var done = Object.keys(m).filter(function (nm) { return !used[nm] && !isCardio(nm) && w2Cat(nm) === c; });
      if (like) { all = all.filter(function (x) { return w2Same(like, x); }); done = done.filter(function (x) { return w2Same(like, x); }); }
      if (main && W2E_BIG[c]) {   /* 메인 자리는 큰 종목에서만 (2026-11-27 "ㅇㅋ") — 없으면 아무 종목 */
        var bigA = all.filter(function (x) { return W2E_BIG[c].test(x); }), bigD = done.filter(function (x) { return W2E_BIG[c].test(x); });
        if (bigA.length || bigD.length) { all = bigA; done = bigD; }
      }
      var pool = done.slice(); done.forEach(function (x) { if (m[x].form) { pool.push(x); pool.push(x); } });   /* 복습지로 배운 종목은 3배로 자주 뽑힘 */
      return done.length && (Math.random() < .67 || !all.length) ? pick(pool) : all.length ? pick(all) : null;
    }
    function make(nm, sets, tag) {
      used[nm] = 1;
      var o = m[nm] || {}, src = o.mine, out = { name: nm, en: (src && src.en) || rtEnOf(nm), tip: src ? src.tip || "" : "", sets: clone(sets) };
      if (tag) out.tag = tag;
      if (o.kg) out.sets = out.sets.map(function (x) { return [x[0], x[1] == null ? null : o.kg]; }); else noKg++;
      return out;
    }
    d.items.forEach(function (it, i) {
      if (w2eKeep(it)) return;
      var c = w2Cat(it.name); if (!c || (dc.length && dc.indexOf(c) < 0)) return;   /* 이날 부위가 아닌 종목(복근 등)은 그대로 */
      var nm = cand(c, it.name, it.tag === "메인");
      if (!nm) return;
      d.items[i] = make(nm, it.sets, it.tag); n++;
    });
    /* 본운동이 4개보다 적으면 채우기 — 부위를 돌아가며, 팔은 이두·삼두 번갈아 */
    var body = d.items.filter(function (it) { return !isCardio(it.name) && it.tag !== "워밍업"; });
    var base = body.length ? body[body.length - 1].sets : [[15, null], [12, null], [10, null]];
    base = base.map(function (x) { return [typeof x[0] === "number" ? x[0] : 12, null]; });
    var cnt = {}; body.forEach(function (it) { var c = w2Cat(it.name); cnt[c] = (cnt[c] || 0) + 1; });
    var tries = 0, arm = 0;
    while (dc.length && body.length < W2E_MIN && tries++ < 20) {
      var c = dc.slice().sort(function (a, b) { return (cnt[a] || 0) - (cnt[b] || 0); })[0];
      var like = c === "팔" ? (arm++ % 2 ? "케이블 푸쉬다운" : "덤벨 컬") : null;
      var nm = cand(c, like, false) || (like && cand(c, null, false));
      if (!nm) { dc = dc.filter(function (x) { return x !== c; }); continue; }
      var it2 = make(nm, base, null), at = d.items.length;
      while (at > 0 && isCardio(d.items[at - 1].name)) at--;   /* 유산소 앞에 넣기 */
      d.items.splice(at, 0, it2); body.push(it2); cnt[c] = (cnt[c] || 0) + 1; add++;
    }
    return { n: n + add, add: add, noKg: noKg };
  }
  function w2eNum(v) { v = String(v).trim().replace(",", "."); return v === "" || isNaN(+v) ? null : Math.max(0, Math.round(+v * 10) / 10); }
  function w2eMenu(d, dk, i) {
    var it = d.items[i], cats = [w2Cat(it.name)].filter(Boolean), n = d.items.length;
    var O = [["swap", "비슷한 종목으로 바꾸기", (MEM_EDIT ? "내가" : "회원님이") + " 했던 종목부터 · 세트는 그대로"], ["up", "위로 한 칸", ""], ["down", "아래로 한 칸", ""], ["item", "자세히 고치기", "이름 · 팁 · 복습지 연결"], ["mv", "복제 · 다른 날로 옮기기", ""], ["del", "꾹 눌러 삭제", "이날에서 빼요 · 1초 꾹"]]
      .filter(function (o) { return !(MEM_EDIT && o[0] === "item") && !(o[0] === "up" && !i) && !(o[0] === "down" && i >= n - 1) && !(o[0] === "swap" && !cats.length); });
    var sh = rtSheet(it.name, '<div class="mv-opts">' + O.map(function (o) { return '<button type="button" class="mv-opt' + (o[0] === "del" ? ' w2e-del" data-hold' : '"') + ' data-o="' + o[0] + '"><b>' + o[1] + '</b>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>'; }).join("") + '</div>', function () {}, false);
    sh.addEventListener("click", function (e) {
      var b = e.target.closest(".mv-opt"); if (!b) return;
      var a = b.getAttribute("data-o"); sh.close();
      if (a === "up" || a === "down") { var j = a === "up" ? i - 1 : i + 1, t = d.items[i]; d.items[i] = d.items[j]; d.items[j] = t; if (W2E_OPEN === i) W2E_OPEN = j; else if (W2E_OPEN === j) W2E_OPEN = i; rtDirty(); }
      else if (a === "del") { d.items.splice(i, 1); W2E_OPEN = -1; rtDirty(); attToast(it.name + " 뺐어요 · 취소하려면 아래 '취소'"); }
      else if (a === "item") rtItemSheet(dk, i);
      else if (a === "mv") rtMoreSheet(dk, i);
      else if (a === "swap") w2eSwap(d, i, cats);
    });
  }
  function w2eSwap(d, i, cats) {
    var it = d.items[i], rec = w2Rec(d, cats, it.name).filter(function (r) { return w2Same(it.name, r.n); }), recN = {}; rec.forEach(function (r) { recN[r.n] = 1; });
    var has = {}; d.items.forEach(function (x) { has[x.name] = 1; });
    var rest = []; RT_CAT.forEach(function (c) { if (cats.indexOf(c[0]) >= 0) c[1].forEach(function (n) { if (!has[n] && !recN[n] && w2Same(it.name, n)) rest.push(n); }); });
    function row(n, s) { return '<button type="button" class="rtp-t" data-n="' + esc(n) + '"><span class="rtp-ic">' + img(iconOf({ name: n }), "", true) + '</span><span class="rtp-n">' + esc(n) + (s ? '<small class="w2e-s">' + esc(s) + '</small>' : '') + '</span></button>'; }
    var sh = rtSheet(it.name + " → 바꾸기", '<div class="rtp-list">' + (rec.length ? '<div class="rtp-sec"><h4>회원님이 했던 종목 · 오래 안 한 것부터</h4><div class="rtp-grid">' + rec.map(function (r) { return row(r.n, r.s); }).join("") + '</div></div>' : '') +
      (rest.length ? '<div class="rtp-sec"><h4>' + esc(cats.join(" · ")) + ' 다른 종목</h4><div class="rtp-grid">' + rest.map(function (n) { return row(n, ""); }).join("") + '</div></div>' : '') + '</div>', null, false);
    sh.classList.add("rtp");
    sh.querySelector(".rtp-list").addEventListener("click", function (e) {
      var t = e.target.closest(".rtp-t"); if (!t) return;
      var n = t.getAttribute("data-n"), o = w2DoneMap()[n] || {}, src = o.mine;
      var out = { name: n, en: (src && src.en) || rtEnOf(n), tip: src ? src.tip || "" : "", sets: clone(it.sets) };
      if (it.tag) out.tag = it.tag;
      if ((o.kg || clsPrevSets(n)) && !isCardio(n)) out.sets = clsFill(out.sets, n, o.kg);
      d.items[i] = out; W2E_OPEN = i; sh.close(); rtDirty();
      attToast(n + "(으)로 바꿨어요 · " + (o.kg ? "무게는 지난 기록 " + o.kg + "kg" : "무게를 확인해 주세요"));
    });
  }
  /* 2026-12-02 장동욱 "종목 고치기에서 아이콘 꾹 누르면 종목 선택칸으로 바로(부드럽게)" — 고치는 중 카드 그림(.w2e-ic)을 누르거나 꾹(0.35초) 누르면 종목 고르기(rtPicker)로 바로.
     세트·구분은 그대로, 무게는 지난 기록이 있으면 그 무게. 그림 위에서는 끌기(rtDragDown)가 안 걸림 */
  function w2Has(d) { var o = {}; (d.items || []).forEach(function (x) { o[x.name] = 1; }); return o; }
  function w2ePick(dk, i) {
    var d = dayByKey(dk), it = d && d.items && d.items[i]; if (!it || document.querySelector(".rtsheet-bg")) return;
    var c = w2Cat(it.name), cats = c ? [c] : w2DayCats(d), rec = w2Rec(d, cats, it.name).filter(function (r) { return w2Same(it.name, r.n); });
    var sh = rtPicker(it.name + " → 바꿀 종목", function (x) {
      if (!x) return;
      var o = w2DoneMap()[x.name] || {}, out = { name: x.name, en: x.en, tip: x.tip || "", sets: clone(it.sets) };
      if (it.tag) out.tag = it.tag;
      if (isCardio(x.name) !== isCardio(it.name)) out.sets = w2NewItem(x).sets;
      else if ((o.kg || clsPrevSets(x.name)) && !isCardio(x.name)) out.sets = clsFill(out.sets, x.name, o.kg);
      d.items[i] = out; W2E_OPEN = MEM_EDIT ? -1 : i; rtDirty();
      var msg = it.name + " → " + x.name + " · " + (o.kg ? "무게는 지난 기록 " + o.kg + "kg" : "무게를 확인해 주세요");
      if (MEM_EDIT) { W2E_UNDO = { dk: dk, at: i, it: it, now: out, swap: 1 }; attToast(msg, "되돌리기", function () { w2eUndo(dk); }); } else attToast(msg);
    }, false, rec, { cur: it.name, has: w2Has(d), block: MEM_EDIT });
    var cb = c && !rec.length && sh && sh.querySelector('.rtp-f [data-g="' + c + '"]'); if (cb) cb.click();
  }
  var W2P_SUP = false;
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest("[data-w2pick]"); W2P_SUP = false;
    if (!b || !RT_EDIT || !WK2 || (e.button && e.button !== 0)) return;
    var x0 = e.clientX, y0 = e.clientY, pid = e.pointerId, tm;
    function off() { clearTimeout(tm); b.classList.remove("hold"); document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", off); document.removeEventListener("pointercancel", off); }
    function mv(ev) { if (ev.pointerId === pid && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 10) off(); }
    document.addEventListener("pointermove", mv); document.addEventListener("pointerup", off); document.addEventListener("pointercancel", off);
    b.classList.add("hold");
    tm = setTimeout(function () { off(); W2P_SUP = true; try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} w2ePick(view.getAttribute("data-day"), +b.getAttribute("data-w2pick")); }, 350);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-w2pick]");
    if (!b || !RT_EDIT || !WK2) return;
    e.preventDefault(); e.stopPropagation();
    if (W2P_SUP) { W2P_SUP = false; return; }
    w2ePick(view.getAttribute("data-day"), +b.getAttribute("data-w2pick"));
  }, true);
  /* 2026-12-15 회원님 "종목이 안 바뀐다" — 그림만 눌러야 바뀌어서 이름을 누르면 아무 일도 없었음 → 고치는 중(회원님)엔 이름 칸을 눌러도 종목 고르기 */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-w2name]");
    if (!b || !RT_EDIT || !WK2 || !MEM_EDIT || rtDragEnd > Date.now() - 400) return;
    e.preventDefault();
    w2ePick(view.getAttribute("data-day"), +b.getAttribute("data-w2name"));
  });
  document.addEventListener("keydown", function (e) { var n = (e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-w2name]") && RT_EDIT ? e.target : null; if (n) { e.preventDefault(); w2ePick(view.getAttribute("data-day"), +n.getAttribute("data-w2name")); } });
  document.addEventListener("keydown", function (e) { var b = (e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-w2pick]") && RT_EDIT ? e.target : null; if (b) { e.preventDefault(); w2ePick(view.getAttribute("data-day"), +b.getAttribute("data-w2pick")); } });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-w2a]");
    if (!b || b.disabled || !RT_EDIT || !WK2) return;
    var a = b.getAttribute("data-w2a"), i = +b.getAttribute("data-i"), j = +b.getAttribute("data-j"), dk = view.getAttribute("data-day"), d = dk && dayByKey(dk);
    if (!d || !d.items) return;
    if (a === "add") {
      var cats = w2DayCats(d);
      rtPicker(dayName(dk) + " · 종목 추가", function (x) {
        if (!x) { rtItemSheet(dk, -1, null); return; }
        d.items.push(w2NewItem(x)); W2E_OPEN = d.items.length - 1; W2M_SEL = 0; W2M_GO = true; rtDirty(); W2M_GO = false; attToast(x.name + " 넣었어요 · " + (MEM_EDIT ? "세트를 눌러 무게를 정해요" : "세트를 확인해 주세요"));
      }, true, w2Rec(d, cats), { has: w2Has(d), block: MEM_EDIT });
      return;
    }
    if (a === "shuffle") {
      var r = w2eShuffle(d); W2E_OPEN = -1;
      if (!r.n) { attToast("바꿀 수 있는 종목이 없어요"); return; }
      rtDirty(); attToast("종목 " + (r.n - r.add) + "개를 바꿨어요" + (r.add ? " · " + r.add + "개 채움(최소 " + W2E_MIN + "종목)" : "") + (r.noKg ? " · 무게 확인이 필요한 종목 " + r.noKg + "개" : "") + " · 한 번 더 누르면 또 바뀌어요");
      return;
    }
    if (a === "undo") { w2eUndo(dk); return; }
    var it = d.items[i]; if (!it) return;
    if (a === "del") {
      W2E_UNDO = { dk: dk, at: i, it: it }; d.items.splice(i, 1); W2E_OPEN = -1; W2M_PEEK = -1; rtDirty();
      if (MEM_EDIT) attToast(it.name + " 뺐어요", "되돌리기", function () { w2eUndo(dk); }); else attToast(it.name + " 뺐어요 · '되돌리기'로 다시 넣어요");
      return;
    }
    if (a === "open") { W2E_OPEN = W2E_OPEN === i ? -1 : i; rerender(); return; }
    if (a === "more") { w2eMenu(d, dk, i); return; }
    /* 회원님 B 화면 (2026-12-15) */
    if (a === "peek") { w2mPeek(W2M_PEEK === i ? -1 : i); return; }
    if (a === "pick") { w2mPeek(-1); w2ePick(dk, i); return; }
    if (a === "sel") {
      var card = b.closest(".ex.w2m"), ed = card && card.querySelector(".w2m-ed");
      if (W2E_OPEN === i && W2M_SEL === j) {   /* 같은 세트 다시 누름 → 다시 그리지 않고 부드럽게 닫기 */
        W2E_OPEN = -1; if (ed) ed.classList.remove("on", "go"); if (card) card.classList.remove("open");
        Array.prototype.forEach.call(card ? card.querySelectorAll(".w2m-set") : [], function (x) { x.setAttribute("aria-pressed", "false"); });
        return;
      }
      W2M_GO = W2E_OPEN !== i; W2E_OPEN = i; W2M_SEL = j; W2M_PEEK = -1; rerender(); W2M_GO = false; return;
    }
    var step = w2Step(it) || 5, s = it.sets[j];
    if (a === "copy") {
      if (!s) return; it.sets = it.sets.map(function () { return [s[0], s[1]]; }); rtDirty();
      attToast("세트 " + it.sets.length + "개 모두 " + (typeof s[0] === "number" ? s[0] + "회" : s[0]) + (s[1] == null ? "" : " · " + s[1] + "kg") + "로 맞췄어요"); return;
    }
    if (a === "tag") { var v = b.getAttribute("data-v"); if (v) it.tag = v; else delete it.tag; }
    else if (a === "r-" || a === "r+") {
      if (typeof s[0] === "number") s[0] = Math.max(1, Math.min(100, s[0] + (a === "r+" ? 1 : -1)));
      else { var mm = parseInt(String(s[0]).replace(/[^\d]/g, ""), 10); if (!mm) return; s[0] = String(s[0]).replace(/\d+/, Math.max(5, Math.min(180, mm + (a === "r+" ? 5 : -5)))); }   /* "20분" → ±5분 */
      W2M_BUMP = "r";
    }
    else if (a === "k-" || a === "k+") { var k = (s[1] || 0) + (a === "k+" ? step : -step); s[1] = k <= 0 ? null : Math.round(k * 10) / 10; W2M_BUMP = "k"; }
    else if (a === "sx") { it.sets.splice(j, 1); W2M_SEL = Math.max(0, Math.min(j, it.sets.length - 1)); }
    else if (a === "sadd") { var l = it.sets[it.sets.length - 1]; it.sets.push([l[0], l[1]]); if (MEM_EDIT) { W2M_GO = W2E_OPEN !== i; W2E_OPEN = i; W2M_SEL = it.sets.length - 1; W2M_PEEK = -1; } }
    else if (a === "ak-" || a === "ak+") it.sets.forEach(function (x) { if (x[1] != null || a === "ak+") { var k2 = (x[1] || 0) + (a === "ak+" ? step : -step); x[1] = k2 <= 0 ? null : Math.round(k2 * 10) / 10; } });
    else if (a === "pre") { var k0 = it.sets.map(function (x) { return x[1]; }), rp = b.getAttribute("data-p").split(","); it.sets = rp.map(function (r, q) { return [+r, k0[q] !== undefined ? k0[q] : (k0.length ? k0[k0.length - 1] : null)]; }); }
    else return;
    rtDirty(); W2M_GO = false; W2M_BUMP = "";
  });
  function w2eUndo(dk) {
    var U = W2E_UNDO, d = dayByKey(dk); W2E_UNDO = null;
    if (!U || U.dk !== dk || !d || !d.items) return;
    if (U.swap) { if (d.items[U.at] !== U.now) return; d.items[U.at] = U.it; }
    else d.items.splice(Math.min(U.at, d.items.length), 0, U.it);
    W2E_OPEN = -1; rtDirty(); attToast(U.it.name + " 되돌렸어요");
  }
  document.addEventListener("change", function (e) {
    var n = e.target.closest && e.target.closest("input[data-w2n]");
    if (!n || !RT_EDIT || !WK2) return;
    var d = dayByKey(view.getAttribute("data-day")), it = d && d.items && d.items[+n.getAttribute("data-i")], s = it && it.sets[+n.getAttribute("data-j")];
    if (!s) return;
    if (n.getAttribute("data-w2n") === "k") s[1] = w2eNum(n.value) || null;
    else { var v = n.value.trim(); if (!v) return; s[0] = /^\d+$/.test(v) ? +v : v; }
    rtDirty();
  });

