  /* ---------------- 몸 변화 기록 (인바디) — 2026-11-06
     회원이 인바디 결과지 사진 + 숫자 4개(체중·골격근량·체지방량·체지방률)를 올리면
     지난달 마지막 기록 vs 이번 달 마지막 기록을 비교. 저장은 출석 창고(ATT_API)와 같은 Apps Script
     (시트 "인바디" 탭 + 드라이브 "PT노트 인바디 사진" 폴더). 그룹 PT 페이지(이름에 ·)는 숨김 */
  var IB_ON = !/·/.test(M.name || "") && M.inbody !== false;
  var IB_KEY = "ptib_" + SLUG, DB_IBDRAWN = 0;
  var ibData = null, ibErr = false, ibReady = null;
  try { ibData = JSON.parse(localStorage.getItem(IB_KEY) || "null"); } catch (e) {}
  var IB_ROWS = [
    { k: "w", name: "체중", unit: "kg", good: 0 },
    { k: "smm", name: "골격근량", unit: "kg", good: 1 },
    { k: "bfm", name: "체지방량", unit: "kg", good: -1 },
    { k: "pbf", name: "체지방률", unit: "%", good: -1 }
  ];
  /* 2026-11-20 "BMI·기초대사량도 추가, 있어 보이게 + 식단 짤 때 더 정확하게" — 값이 있는 기록만 줄이 생김 (BMI = 체중 ÷ 키², 키는 결과지에서 읽거나 BMI로 거꾸로 계산해 저장) */
  var IB_ROWS2 = [
    { k: "bmi", name: "BMI", unit: "", good: 0 },
    { k: "bmr", name: "기초대사량", unit: "kcal", good: 1, int: 1 }
  ];
  function ibBmi(r) { return r && +r.h >= 120 && +r.w > 0 ? Math.round(r.w / Math.pow(r.h / 100, 2) * 10) / 10 : null; }
  function ibV(r, k) { return !r ? null : k === "bmi" ? ibBmi(r) : r[k] == null || r[k] === "" ? null : +r[k]; }
  function ibRows(a, b) { return IB_ROWS.concat(IB_ROWS2.filter(function (x) { return ibV(b, x.k) !== null && (!a || ibV(a, x.k) !== null); })); }
  function ibFmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function ibF(r, v) { return r.int ? Math.round(v).toLocaleString() : ibFmt(v); }
  function ibDate(d) { var p = d.split("-"); return (+p[1]) + ". " + (+p[2]); }
  function ibPair() {   /* [이전, 이번] — 이번 = 가장 최근 기록, 이전 = 그보다 앞선 달의 마지막 기록 */
    var a = ibData || [];
    if (!a.length) return null;
    var cur = a[a.length - 1], prev = null;
    for (var i = a.length - 2; i >= 0; i--) { if (a[i].d.slice(0, 7) < cur.d.slice(0, 7)) { prev = a[i]; break; } }
    return { cur: cur, prev: prev };
  }
  function ibSummary(p) {
    var ds = p.cur.smm - p.prev.smm, df = p.cur.bfm - p.prev.bfm;
    if (ds > 0.05 && df < -0.05) return "근육은 늘고 지방은 줄었어요! 가장 좋은 변화예요";
    if (ds > 0.05) return "근육이 늘었어요! 지금처럼 꾸준히 가요";
    if (df < -0.05) return "체지방이 줄었어요! 근육 지키면서 계속 가요";
    if (Math.abs(ds) <= 0.05 && Math.abs(df) <= 0.05) return "몸이 잘 유지되고 있어요. 다음 달에 한 칸 더!";
    return "이번 달은 숨 고르기. 루틴·식단 같이 점검해요";
  }
  function ibPanel() {
    if (!IB_ON) return "";
    var p = ibPair();
    var btn = '<button class="btn fill ib-add" type="button">' + (p && p.cur.d.slice(0, 7) === ymd(new Date()).slice(0, 7) ? "인바디 다시 올리기" : "이번 달 인바디 올리기") + '</button>';
    if (ibReady === false) return '<div class="panel ibpanel ib-empty"><div class="ib-empty-ic" aria-hidden="true"><span>InBody</span></div><h3>곧 열려요</h3><p>인바디 결과지를 올려 지난달과 비교하는 기능을 준비 중이에요</p></div>';
    if (!ibData && !ibErr) return '<div class="panel ibpanel ib-loading"><p class="ib-empty-t">기록을 불러오는 중이에요…</p></div>';
    if (!p) {
      return '<div class="panel ibpanel ib-empty"><div class="ib-empty-ic" aria-hidden="true"><span>InBody</span></div>' +
        '<h3>인바디 결과지를 올려 보세요</h3><p>한 달에 한 번, 결과지 사진과 숫자 4개만 넣으면 지난달과 비교해 드려요</p>' + btn +
        (ibErr ? '<p class="ib-err">지금은 기록을 못 불러왔어요. 인터넷 연결을 확인해 주세요</p>' : '') + '</div>';
    }
    var head2, rows;
    if (p.prev) {
      head2 = '<div class="ib-when"><span><small>' + (+p.prev.d.slice(5, 7)) + '월</small>' + ibDate(p.prev.d) + '</span><b aria-hidden="true">→</b><span class="now"><small>' + (+p.cur.d.slice(5, 7)) + '월</small>' + ibDate(p.cur.d) + '</span></div>';
      rows = ibRows(p.prev, p.cur).map(function (r) {
        var a = ibV(p.prev, r.k), b = ibV(p.cur, r.k), dlt = Math.round((b - a) * 10) / 10;
        var cls = dlt === 0 || !r.good ? "same" : (dlt > 0) === (r.good > 0) ? "up" : "down";
        var sign = dlt > 0 ? "▲ +" : dlt < 0 ? "▼ −" : "";
        return '<div class="ib-row"><span class="ib-name">' + r.name + '</span><span class="ib-prev">' + ibF(r, a) + '</span>' +
          '<span class="ib-cur">' + ibF(r, b) + '<small>' + r.unit + '</small></span>' +
          '<span class="ib-d ' + cls + '">' + (dlt === 0 ? "그대로" : sign + ibF(r, Math.abs(dlt)) + r.unit) + '</span></div>';
      }).join("");
      rows = '<div class="ib-grid"><div class="ib-row ib-hd"><span></span><span>지난달</span><span>이번 달</span><span>변화</span></div>' + rows + '</div>' +
        '<p class="ib-sum">' + ibSummary(p) + '</p>';
    } else {
      head2 = '<div class="ib-when"><span class="now"><small>' + (+p.cur.d.slice(5, 7)) + '월 첫 기록</small>' + ibDate(p.cur.d) + '</span></div>';
      rows = '<div class="ib-first">' + ibRows(null, p.cur).map(function (r) {
        return '<div><small>' + r.name + '</small><b>' + ibF(r, ibV(p.cur, r.k)) + '<em>' + r.unit + '</em></b></div>';
      }).join("") + '</div><p class="ib-sum">첫 기록 완료! 다음 달에 올리면 지난달과 비교해 드려요</p>';
    }
    var hist = (ibData || []).slice().reverse().map(function (r) {
      return '<li><span class="ib-hd8">' + r.d.replace(/-/g, ". ") + '</span><span>' + ibFmt(r.w) + 'kg · 근육 ' + ibFmt(r.smm) + ' · 지방 ' + ibFmt(r.pbf) + '%' + (ibBmi(r) ? ' · BMI ' + ibFmt(ibBmi(r)) : '') + '</span>' +
        (r.img ? '<button type="button" class="ib-photo" data-id="' + esc(r.id) + '">결과지</button>' : '') +
        '<button type="button" class="ib-del" data-id="' + esc(r.id) + '">삭제</button></li>';
    }).join("");
    return '<div class="panel ibpanel">' + head2 + rows + btn +
      '<details class="ib-hist"><summary>지난 기록 ' + ibData.length + '개 보기</summary><ul>' + hist + '</ul></details></div>';
  }
  /* 홈 인바디·식단 2칸 (2026-11-19 장동욱 "인바디 아이콘도 상단 4개 아이콘처럼 리메이크, 식단과 연결"):
     예전 가로 띠(.ibstrip)를 공지·복습지 칸과 같은 정사각 위젯(.hwid.hinfo.hib) 두 칸으로 — 왼쪽 인바디(#body: 지난달 대비 골격근·체지방),
     오른쪽 내 식단(#diet: 최근 인바디로 계산한 하루 kcal + 탄단지 막대 dbCalc, 인바디가 없으면 "결과지 올리면 자동 계산"). 공지·복습지 칸 바로 아래 */
  var IB_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="4"/><path d="M8.3 10a3.7 3.7 0 0 1 7.4 0"/><path d="M12 10l1.7-1.7"/><path d="M9 15.5h6"/></svg>';
  var DBI_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M8.5 20.5h7"/><path d="M9 8c0-1.5 1.2-1.5 1.2-3M13.5 8c0-1.5 1.2-1.5 1.2-3"/></svg>';
  function ibHomeStrip() {
    if (!IB_ON || ibReady === false) return "";
    var p = ibData ? ibPair() : null, c = p && p.cur, pv = p && p.prev;
    function sg(n) { return (n >= 0 ? "+" : "−") + ibFmt(Math.abs(n)); }
    function dmd(s) { var m = String(s || "").match(/\d{4}-(\d{1,2})-(\d{1,2})/); return m ? (+m[1]) + "월 " + (+m[2]) + "일" : ""; }
    var t1 = !c ? "결과지 올리고 지난달과 비교해요" : !pv ? "체중 " + ibFmt(c.w) + "kg · 첫 기록 완료" :
      '골격근 <em class="' + (c.smm - pv.smm >= 0 ? "up" : "dn") + '">' + sg(c.smm - pv.smm) + 'kg</em><br>체지방 <em class="' + (c.bfm - pv.bfm <= 0 ? "up" : "dn") + '">' + sg(c.bfm - pv.bfm) + 'kg</em>';
    var h = '<div class="hwid hinfo hib">';
    h += '<a class="hw col hi" href="#body"><span class="hi-top"><span class="hi-ic bellc ibc" aria-hidden="true">' + IB_SVG + '</span><i class="hi-go">›</i></span>' +
      '<small>인바디' + (c ? ' · ' + dmd(c.d) : '') + '</small><b class="hi-t">' + t1 + '</b></a>';
    var R = null; try { R = dbCalc(); } catch (e) {}
    var dg = DB_GOAL[dbGet().g] || DB_GOAL.keep;
    if (R) {
      var tot = R.C * 4 + R.P * 4 + R.F * 9 || 1;
      h += '<a class="hw col hi" href="#diet"><span class="hi-top"><span class="hi-ic bellc dbc" aria-hidden="true">' + DBI_SVG + '</span><i class="hi-go">›</i></span>' +
        '<small>내 식단 · ' + esc(dg.n) + '</small><b class="hi-t">하루 ' + R.kcal.toLocaleString() + 'kcal</b>' +
        '<span class="hib-m" aria-label="탄수 ' + R.C + 'g 단백질 ' + R.P + 'g 지방 ' + R.F + 'g"><i class="c" style="flex:' + R.C * 4 / tot + '"></i><i class="p" style="flex:' + R.P * 4 / tot + '"></i><i class="f" style="flex:' + R.F * 9 / tot + '"></i></span>' +
        '<span class="hib-l"><span>탄 ' + R.C + 'g</span><span>단 ' + R.P + 'g</span><span>지 ' + R.F + 'g</span></span></a>';
    } else {
      h += '<a class="hw col hi" href="#diet"><span class="hi-top"><span class="hi-ic bellc dbc" aria-hidden="true">' + DBI_SVG + '</span><i class="hi-go">›</i></span>' +
        '<small>내 식단 · ' + esc(dg.n) + '</small><b class="hi-t">인바디 올리면 식단이 자동 계산돼요</b></a>';
    }
    return h + '</div>';
  }
  function ibRefresh() {
    var b = document.querySelector(".ibpanel"); if (b) { b.outerHTML = ibPanel(); setupIb(); }
    if (document.querySelector(".db-set") && dbIbSig() !== DB_IBDRAWN) { DB_IBDRAWN = dbIbSig(); rerender(); }   /* 식단 짜기: 인바디가 도착하면 한 번 다시 계산 */
    var tr = document.querySelector(".ibtrend"); if (tr) tr.outerHTML = ibTrend();
    var s = document.querySelector(".hib, .ibstrip-slot");
    if (s) { var h = ibHomeStrip(); s.outerHTML = h || '<span class="ibstrip-slot"></span>'; }
    alignText(document);
  }
  function ibSet(list) { ibData = list || []; ibErr = false; try { localStorage.setItem(IB_KEY, JSON.stringify(ibData)); } catch (e) {} }
  function ibSync() {
    if (!IB_ON || !ATT_API) return;
    fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=inbody", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error("ib");
        if (!("inbody" in j)) { ibReady = false; ibRefresh(); return; }   /* 창고가 아직 옛 버전(인바디 없음) */
        ibReady = true; ibSet(j.inbody); ibRefresh();
        if (bgReady) badgeCheck();
      })
      .catch(function () { if (!ibData) { ibErr = true; ibRefresh(); } });
  }
  /* 결과지 글자(OCR, Apps Script가 구글 드라이브로 읽어 글자만 돌려줌) → 숫자 찾기. 규칙은 여기서 고치면 됨(창고 재배포 필요 없음) */
  function ibParse(text) {
    var t = String(text || "").replace(/[\u00a0\t]/g, " ").replace(/(\d),(\d)/g, "$1.$2");
    function grab(re, lo, hi, skipBefore) {
      var rx = new RegExp(re.source, "gi"), m;
      while ((m = rx.exec(t))) {
        if (skipBefore && skipBefore.test(t.slice(Math.max(0, m.index - 3), m.index))) continue;
        var st = m.index + m[0].length, rest = t.slice(st, st + 70), nr = /\d{1,3}\.\d/g, k;
        while ((k = nr.exec(rest))) {
          var before = rest.slice(Math.max(0, k.index - 2), k.index), after = rest.slice(k.index + k[0].length, k.index + k[0].length + 3);
          if (/[~～]/.test(before) || /^\s*[~～\-]\s*\d/.test(after)) continue;   /* 표준 범위(55.7~75.3)는 건너뜀 */
          var v = parseFloat(k[0]);
          if (v >= lo && v <= hi) return v;
        }
      }
      return null;
    }
    var r = {
      w: grab(/체\s*중(?!\s*(조절|관리))|weight/, 20, 300, /(적정|표준|목표)\s*$/),
      smm: grab(/골\s*격\s*근\s*량|skeletal\s*muscle\s*mass|SMM/, 3, 90),
      bfm: grab(/체\s*지\s*방\s*량|body\s*fat\s*mass/, 0.5, 200),
      pbf: grab(/체\s*지\s*방\s*률|percent\s*body\s*fat|PBF/, 1, 75),
      bmi: grab(/BMI|신\s*체\s*질\s*량\s*지\s*수|body\s*mass\s*index/, 12, 60)
    };
    if (r.smm !== null && r.w !== null && r.smm >= r.w) r.smm = null;
    if (r.w !== null && r.pbf !== null && r.bfm !== null && Math.abs(r.w * r.pbf / 100 - r.bfm) > Math.max(1.5, r.bfm * 0.15)) r.bfm = null;
    if (r.w !== null && r.bfm !== null && r.pbf === null) r.pbf = Math.round(r.bfm / r.w * 1000) / 10;
    var dm = t.match(/(20\d{2})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/);
    if (dm) {
      var dd = new Date(+dm[1], +dm[2] - 1, +dm[3]), now = new Date();
      if (dd <= now && now - dd < 400 * 86400000) r.d = ymd(dd);
    }
    /* 2026-11-19 식단 계산용: 결과지에 찍힌 기초대사량(kcal)·키(cm)도 읽음 — 시트에는 안 넣고 식단 저장(mw:<주소>:diet)에만 */
    var raw = String(text || "").replace(/[\u00a0\t]/g, " "), bm = /기\s*초\s*대\s*사\s*량|basal\s*metabolic|BMR/gi, mm;
    r.bmr = null; r.h = null;
    while (r.bmr === null && (mm = bm.exec(raw))) {
      var seg = raw.slice(mm.index + mm[0].length, mm.index + mm[0].length + 80), nx = /(\d{1,2},\d{3}|\d{3,4})(?![\d.])/g, q;
      while ((q = nx.exec(seg))) {
        if (/[~～\-]\s*$/.test(seg.slice(Math.max(0, q.index - 3), q.index)) || /^\s*[~～\-]\s*\d/.test(seg.slice(q.index + q[0].length, q.index + q[0].length + 4))) continue;   /* 표준 범위는 건너뜀 */
        var bv = +q[0].replace(",", ""); if (bv >= 800 && bv <= 3500) { r.bmr = bv; break; }
      }
    }
    var hm = raw.match(/(?:신\s*장|키|height)[^\d]{0,12}(\d{3}(?:\.\d)?)\s*(?:cm|㎝)?/i) || raw.match(/(\d{3}(?:\.\d)?)\s*(?:cm|㎝)/i);
    if (hm && +hm[1] >= 120 && +hm[1] <= 220) r.h = +hm[1];
    return r;
  }
  function ibShrink(file, max) {   /* 사진을 긴 변 max(기본 1400)px JPEG로 줄여 base64 (글자만) */
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onerror = rej;
      fr.onload = function () {
        var im = new Image();
        im.onerror = rej;
        im.onload = function () {
          var s = Math.min(1, (max || 1400) / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.82).split(",")[1]);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function ibSheetOpen() {
    var wrap = document.createElement("div");
    wrap.className = "ibsheet";
    wrap.innerHTML = '<div class="ibs-back" data-close></div><form class="ibs-card" novalidate>' +
      '<div class="ibs-top"><h3>인바디 올리기</h3><button type="button" class="ibs-x" data-close aria-label="닫기">×</button></div>' +
      '<label class="ibs-file"><input type="file" id="ibFile" accept="image/*,application/pdf"><span class="ibs-ph"><b>결과지 사진 찍기 · 고르기</b><small>사진이나 PDF 파일을 올리면 숫자를 자동으로 읽어 채워요</small></span><img alt="" hidden></label>' +
      '<label class="ibs-f"><span>측정한 날</span><input type="date" id="ibDate" value="' + ymd(new Date()) + '" max="' + ymd(new Date()) + '"></label>' +
      '<p class="ibs-hint">결과지 <b>체성분분석 · 골격근·지방분석 · 비만분석 · 기초대사량</b> 칸의 숫자를 넣어요</p>' +
      '<div class="ibs-nums">' +
      '<label class="ibs-f"><span>체중 <em>kg</em></span><input id="ibW" inputmode="decimal" placeholder="예 72.4" autocomplete="off"></label>' +
      '<label class="ibs-f"><span>골격근량 <em>kg</em></span><input id="ibS" inputmode="decimal" placeholder="예 31.2" autocomplete="off"></label>' +
      '<label class="ibs-f"><span>체지방량 <em>kg</em></span><input id="ibB" inputmode="decimal" placeholder="비우면 자동" autocomplete="off"></label>' +
      '<label class="ibs-f"><span>체지방률 <em>%</em></span><input id="ibP" inputmode="decimal" placeholder="예 21.5" autocomplete="off"></label>' +
      '<label class="ibs-f"><span>BMI <em>kg/㎡</em></span><input id="ibI" inputmode="decimal" placeholder="예 23.4" autocomplete="off"></label>' +
      '<label class="ibs-f"><span>기초대사량 <em>kcal</em></span><input id="ibM" inputmode="numeric" placeholder="예 1520" autocomplete="off"></label>' +
      '</div><p class="ibs-hint ibs-hint2">BMI·기초대사량을 넣으면 식단 칼로리가 더 정확해져요</p><p class="ibs-msg" role="alert"></p>' +
      '<button class="btn fill ibs-save" type="submit">저장하기</button></form>';
    document.body.appendChild(wrap);
    document.documentElement.classList.add("ib-lock");
    var form = wrap.querySelector("form"), file = wrap.querySelector("#ibFile"), pv = wrap.querySelector(".ibs-file img"), msg = wrap.querySelector(".ibs-msg");
    var b64 = null, busy = false, ocrRun = 0;
    function close() { wrap.remove(); document.documentElement.classList.remove("ib-lock"); }
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-close]"), function (x) { x.addEventListener("click", close); });
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");   /* 2026-11-19 PDF 결과지도 — 숫자만 읽고 사진으로는 안 남김 */
      if (pdf && f.size > 5500000) { msg.textContent = "PDF가 너무 커요 (5MB까지) · 화면을 캡처해서 사진으로 올려 주세요"; return; }
      msg.textContent = pdf ? "파일 준비 중…" : "사진 준비 중…";
      (pdf ? new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(",")[1] || ""); }; fr.onerror = rej; fr.readAsDataURL(f); }) : ibShrink(f, 1800)).then(function (d) {
        if (pdf) { b64 = null; pv.hidden = true; var ph = wrap.querySelector(".ibs-ph"); ph.hidden = false; ph.querySelector("b").textContent = "PDF · " + (f.name || "결과지"); ph.querySelector("small").textContent = "숫자만 읽어요 (사진으로는 저장되지 않아요)"; }
        else { b64 = d; pv.src = "data:image/jpeg;base64," + d; pv.hidden = false; wrap.querySelector(".ibs-ph").hidden = true; }
        msg.textContent = "";
        if (!ATT_API) return;
        var my = ++ocrRun;
        msg.className = "ibs-msg info"; msg.textContent = "결과지 숫자 읽는 중… (몇 초 걸려요)";
        fetch(ATT_API, { method: "POST", body: JSON.stringify({ a: "inbody_ocr", m: SLUG, img: d, mime: pdf ? "application/pdf" : "image/jpeg" }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (my !== ocrRun || !wrap.isConnected) return;
            if (!j || !j.ok) throw new Error(j && j.error || "ocr");
            var r = ibParse(j.text || ""), got = 0, v = j.vals;   /* 2026-11-20 AI가 읽은 값(vals) 먼저, 빈 칸만 OCR 글자로 */
            if (v) ["w", "smm", "bfm", "pbf", "bmr", "h", "bmi", "d"].forEach(function (k) { if (v[k] !== null && v[k] !== undefined && v[k] !== "") r[k] = v[k]; });
            if (v && r.w !== null && r.bfm === null && r.pbf !== null) r.bfm = Math.round(r.w * r.pbf / 10) / 10; wrap._x = { bmr: r.bmr, h: r.h };
            if (r.bmi == null && r.w && r.h) r.bmi = ibBmi(r);
            [["#ibW", "w"], ["#ibS", "smm"], ["#ibB", "bfm"], ["#ibP", "pbf"], ["#ibI", "bmi"], ["#ibM", "bmr"]].forEach(function (x) {
              var inp = wrap.querySelector(x[0]);
              if (r[x[1]] !== null && r[x[1]] !== undefined && !inp.value) { inp.value = x[1] === "bmr" ? String(Math.round(r[x[1]])) : ibFmt(r[x[1]]); inp.classList.add("auto"); got++; }
            });
            if (r.d) { var di = wrap.querySelector("#ibDate"); di.value = r.d; di.classList.add("auto"); }
            msg.className = "ibs-msg " + (got ? "info" : "");
            msg.textContent = got ? "결과지에서 숫자 " + got + "개를 읽었어요. 분홍 칸이 결과지와 맞는지 꼭 확인해 주세요"
              : "숫자를 못 읽었어요. 직접 넣어 주세요 (결과지를 평평하게 놓고 위에서 정면으로 찍으면 더 잘 읽어요)";
          })
          .catch(function () {
            if (my !== ocrRun || !wrap.isConnected) return;
            msg.className = "ibs-msg"; msg.textContent = "자동 읽기가 안 됐어요. 숫자를 직접 넣어 주세요";
          });
      }).catch(function () { msg.className = "ibs-msg"; msg.textContent = "이 사진은 못 읽었어요. 다른 사진으로 해 주세요"; });
    });
    Array.prototype.forEach.call(wrap.querySelectorAll(".ibs-f input"), function (inp) {
      inp.addEventListener("input", function () { inp.classList.remove("auto"); });
    });
    function n(id) { var v = String(wrap.querySelector(id).value || "").replace(",", ".").trim(); return v === "" ? null : Number(v); }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (busy) return;
      msg.className = "ibs-msg";
      var w = n("#ibW"), s = n("#ibS"), bf = n("#ibB"), pf = n("#ibP"), d = wrap.querySelector("#ibDate").value;
      if (!d) { msg.textContent = "측정한 날을 골라 주세요"; return; }
      if (!(w >= 20 && w <= 300)) { msg.textContent = "체중을 확인해 주세요 (예 72.4)"; return; }
      if (!(s >= 3 && s <= 90)) { msg.textContent = "골격근량을 확인해 주세요 (예 31.2)"; return; }
      if (!(pf >= 1 && pf <= 75)) { msg.textContent = "체지방률을 확인해 주세요 (예 21.5)"; return; }
      /* 2026-11-20 "처음 올려도 업적이 잘 인식되게" — 잘못 읽힌 숫자가 저장되지 않게 한 번 더 확인 */
      if (d > ymd(new Date())) { msg.textContent = "측정한 날이 오늘보다 뒤예요. 날짜를 확인해 주세요"; return; }
      if (s >= w * 0.7) { msg.textContent = "골격근량이 체중에 비해 너무 커요. 체중·골격근량을 확인해 주세요"; return; }
      if (bf !== null && Math.abs(w * pf / 100 - bf) > Math.max(2, bf * 0.2)) { msg.textContent = "체중 × 체지방률과 체지방량이 안 맞아요. 세 숫자를 결과지와 다시 비교해 주세요"; return; }
      var ibPrev = (ibData || []).filter(function (r) { return r && r.d && r.d <= d && +r.w > 0; }).sort(function (x, y) { return x.d < y.d ? 1 : x.d > y.d ? -1 : 0; })[0];
      if (ibPrev && form.getAttribute("data-sure") !== d + "|" + w) {
        var gapD = Math.round((new Date(d) - new Date(ibPrev.d)) / 86400000), dw = Math.round((w - +ibPrev.w) * 10) / 10;
        if (gapD === 0) { form.setAttribute("data-sure", d + "|" + w); msg.textContent = "같은 날 기록이 이미 있어요 (" + (+ibPrev.w) + "kg). 이 숫자로 하나 더 저장하려면 한 번 더 눌러 주세요"; return; }
        if (Math.abs(dw) > 3 + gapD * 0.2) { form.setAttribute("data-sure", d + "|" + w); msg.textContent = "지난 기록(" + ibPrev.d.slice(5).replace("-", "/") + " " + (+ibPrev.w) + "kg)보다 " + (dw > 0 ? "+" : "") + dw + "kg 차이 나요. 체중이 맞으면 한 번 더 눌러 주세요"; return; }
      }
      if (bf !== null && !(bf > 0 && bf < w)) { msg.textContent = "체지방량을 확인해 주세요 (모르면 비워 두세요)"; return; }
      var bi = n("#ibI"), bmrIn = n("#ibM"), hh = wrap._x && wrap._x.h || null;
      if (bi !== null && !(bi >= 12 && bi <= 60)) { msg.textContent = "BMI를 확인해 주세요 (예 23.4 · 모르면 비워 두세요)"; return; }
      if (bmrIn !== null && !(bmrIn >= 800 && bmrIn <= 3500)) { msg.textContent = "기초대사량을 확인해 주세요 (예 1520 · 모르면 비워 두세요)"; return; }
      if (bi !== null) { var hb = Math.round(Math.sqrt(w / bi) * 1000) / 10; if (hb >= 120 && hb <= 220 && (!hh || Math.abs(hb - hh) > 3)) hh = hb; }   /* BMI로 키를 거꾸로 계산 (결과지 키와 크게 다르면 BMI를 믿음) */
      wrap._x = { bmr: bmrIn !== null ? Math.round(bmrIn) : null, h: hh };
      if (!ATT_API) { msg.textContent = "저장할 곳이 아직 준비 안 됐어요"; return; }
      busy = true; form.classList.add("saving"); msg.className = "ibs-msg info"; msg.textContent = "저장하는 중…";
      fetch(ATT_API, { method: "POST", body: JSON.stringify({ a: "inbody_add", m: SLUG, n: M._real || M.name, d: d, w: w, smm: s, bfm: bf, pbf: pf, img: b64 || "", bmr: (wrap._x && wrap._x.bmr) || null, h: (wrap._x && wrap._x.h) || null }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok) throw new Error(j && j.error || "save");
          dbFromIb(d, wrap._x); ibSet(j.inbody); close(); ibRefresh(); attToast("인바디 기록을 저장했어요");
          setTimeout(badgeCheck, 2800);
        })
        .catch(function () { busy = false; form.classList.remove("saving"); msg.className = "ibs-msg"; msg.textContent = "저장 못 했어요. 인터넷 연결을 확인하고 다시 눌러 주세요"; });
    });
  }
  function ibPhotoOpen(id) {
    var wrap = document.createElement("div");
    wrap.className = "ibview";
    wrap.innerHTML = '<button type="button" class="ibs-x" aria-label="닫기">×</button><p>결과지 불러오는 중…</p>';
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function () { wrap.remove(); });
    fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=inbody_img&id=" + encodeURIComponent(id), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error("img");
        var p = wrap.querySelector("p"); var im = document.createElement("img"); im.alt = "인바디 결과지"; im.src = j.data; p.replaceWith(im);
      })
      .catch(function () { var p = wrap.querySelector("p"); if (p) p.textContent = "사진을 못 불러왔어요"; });
  }
  /* ===== 눈바디 (2026-11-24 장동욱 "눈바디 비교 한번 만들어볼까" — 월별 줄 세우기 · 회원만 올림 · 정면만 · 잠금 없음)
     기록 탭 인바디 아래 05. 창고 시트 "눈바디" + 드라이브 "PT노트 눈바디 사진"(작은 사진은 시트에) — a=eye / eye_add / eye_img / eye_del.
     창고가 새 버전일 때만 보임(출석 응답 eye:1 → ebFlag). 그룹 PT 노트·PT 안내서 체험(DEMO·TRY·?demo)에서는 안 보임 — 몸 사진이라 손님·다른 회원에게 보이면 안 됨.
     선생님 폰은 보기만(올리기·지우기 없음). */
  var EB_OK = !/·/.test(M.name || "") && M.eyebody !== false && !DEMO && !TRY && !/[?&]demo\b/.test(location.search);
  var EB_ON = false, EB = null, EB_ERR = false, EB_BUSY = false;
  try { EB_ON = EB_OK && localStorage.getItem("ptnote:ebon") === "1"; } catch (e) {}
  function ebFlag(j) {
    if (!EB_OK || EB_ON || !j || !j.eye) return;
    EB_ON = true; try { localStorage.setItem("ptnote:ebon", "1"); } catch (e) {}
    if (/^#log/.test(location.hash)) rerender();
  }
  function ebRefresh() { var b = document.querySelector(".ebpanel"); if (b) { b.outerHTML = ebPanel(); setupEb(); } }
  function ebSync() {
    if (!ATT_API || EB_BUSY) return;
    EB_BUSY = true;
    fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=eye", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok || !Array.isArray(j.eye)) throw new Error("eye"); EB = j.eye; EB_ERR = false; EB_BUSY = false; ebRefresh(); })
      .catch(function () { EB_BUSY = false; EB_ERR = true; ebRefresh(); });
  }
  function ebTh(r) { return r.th && /^[A-Za-z0-9+\/=]+$/.test(r.th) ? "data:image/jpeg;base64," + r.th : ""; }
  function ebLbl(d) { return +d.slice(5, 7) + "월 " + +d.slice(8, 10) + "일"; }
  function ebPanel() {
    if (!EB_OK || !EB_ON) return "";
    var mine = !COACH_MODE;
    if (EB === null && !EB_ERR) { setTimeout(ebSync, 0); return '<div class="panel ebpanel"><p class="eb-msg">사진을 불러오는 중이에요…</p></div>'; }
    if (EB === null) return '<div class="panel ebpanel"><p class="eb-msg">지금은 사진을 못 불러왔어요 · 인터넷 연결을 확인해 주세요</p></div>';
    var thisM = ymd(new Date()).slice(0, 7), has = EB.some(function (r) { return r.d.slice(0, 7) === thisM; });
    var btn = mine ? '<button class="btn fill eb-add" type="button">' + (has ? "눈바디 한 장 더 올리기" : "이번 달 눈바디 올리기") + '</button>' : "";
    if (!EB.length) {
      return '<div class="panel ebpanel eb-empty"><div class="eb-ic" aria-hidden="true">' + ML_CAM + '</div><h3>' + (mine ? "눈바디를 남겨 보세요" : "아직 올린 눈바디가 없어요") + '</h3>' +
        '<p>한 달에 한 번, 같은 자리에서 정면 사진 한 장.<br>달마다 나란히 세워서 변화를 보여 드려요</p>' + btn + '</div>';
    }
    var first = EB[0], last = EB[EB.length - 1], dw = first.w && last.w && EB.length > 1 ? Math.round((last.w - first.w) * 10) / 10 : null, pm = "";
    var cards = EB.map(function (r, i) {
      var m = r.d.slice(0, 7), newM = m !== pm; pm = m;
      var tag = i === 0 && EB.length > 1 ? '<i class="eb-tag">처음</i>' : i === EB.length - 1 && EB.length > 1 ? '<i class="eb-tag now">최근</i>' : "";
      var th = ebTh(r);
      return '<button type="button" class="eb-card' + (newM ? " nm" : "") + '" data-eb="' + i + '" aria-label="' + ebLbl(r.d) + ' 눈바디 크게 보기">' +
        '<span class="eb-ph">' + (th ? '<img alt="" src="' + th + '" loading="lazy">' : "") + tag + '</span>' +
        '<b>' + (newM ? (m.slice(0, 4) !== String(new Date().getFullYear()) ? m.slice(2, 4) + "년 " : "") + +m.slice(5, 7) + "월" : "&nbsp;") + '</b>' +
        '<small>' + +r.d.slice(8, 10) + '일' + (r.w ? " · " + r.w + "kg" : "") + '</small></button>';
    }).join("");
    return '<div class="panel ebpanel"><div class="eb-sum"><b>' + EB.length + '장</b><span>' + ebLbl(first.d) + ' 부터' + (dw !== null ? ' · 체중 <em>' + (dw > 0 ? "+" : "") + dw + 'kg</em>' : "") + '</span></div>' +
      '<div class="eb-row" tabindex="0">' + cards + '</div>' + (EB.length > 2 ? '<p class="eb-hint">옆으로 밀어 달마다 비교해 보세요</p>' : "") + btn + '</div>';
  }
  function ebView(i) {
    var wrap = document.createElement("div"), cache = {}, armed = 0;
    wrap.className = "ebview";
    wrap.innerHTML = '<button type="button" class="ibs-x" data-x aria-label="닫기">×</button><div class="ebv-img"><p>사진 불러오는 중…</p></div>' +
      '<div class="ebv-bar"><button type="button" class="ebv-nav" data-go="-1" aria-label="이전 사진">‹</button><div class="ebv-cap"></div><button type="button" class="ebv-nav" data-go="1" aria-label="다음 사진">›</button></div>' +
      (COACH_MODE ? "" : '<button type="button" class="ebv-del">이 사진 지우기</button>');
    document.body.appendChild(wrap);
    document.documentElement.classList.add("ib-lock");
    function close() { wrap.remove(); document.documentElement.classList.remove("ib-lock"); }
    function show() {
      var r = EB[i], box = wrap.querySelector(".ebv-img"), del = wrap.querySelector(".ebv-del");
      armed = 0; if (del) del.textContent = "이 사진 지우기";
      wrap.querySelector(".ebv-cap").innerHTML = '<b>' + ebLbl(r.d) + '</b><small>' + (i + 1) + ' / ' + EB.length + (r.w ? " · " + r.w + "kg" : "") + (r.memo ? " · " + esc(r.memo) : "") + '</small>';
      wrap.querySelector('[data-go="-1"]').disabled = i === 0; wrap.querySelector('[data-go="1"]').disabled = i === EB.length - 1;
      var th = ebTh(r);
      box.innerHTML = cache[r.id] ? '<img alt="눈바디 사진" src="' + cache[r.id] + '">' : (th ? '<img alt="눈바디 사진" class="lo" src="' + th + '">' : '<p>사진 불러오는 중…</p>');
      if (cache[r.id]) return;
      var id = r.id;
      fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=eye_img&id=" + encodeURIComponent(id), { cache: "no-store" })
        .then(function (x) { return x.json(); })
        .then(function (j) {
          if (!j || !j.ok || !/^data:image\//.test(j.data)) throw new Error("img");
          cache[id] = j.data;
          if (wrap.isConnected && EB[i] && EB[i].id === id) box.innerHTML = '<img alt="눈바디 사진" src="' + j.data + '">';
        })
        .catch(function () { if (wrap.isConnected && EB[i] && EB[i].id === id && !th) box.innerHTML = "<p>사진을 못 불러왔어요</p>"; });
    }
    wrap.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-x]")) return close();
      var g = t.closest("[data-go]");
      if (g) { var n = i + +g.getAttribute("data-go"); if (n >= 0 && n < EB.length) { i = n; show(); } return; }
      if (t.closest(".ebv-del")) {
        var del = wrap.querySelector(".ebv-del");
        if (!armed) { armed = 1; del.textContent = "한 번 더 누르면 지워져요 (되돌릴 수 없어요)"; return; }
        del.disabled = true; del.textContent = "지우는 중…";
        fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=eye_del&id=" + encodeURIComponent(EB[i].id), { cache: "no-store" })
          .then(function (x) { return x.json(); })
          .then(function (j) { if (!j || !j.ok || !Array.isArray(j.eye)) throw new Error("del"); EB = j.eye; close(); ebRefresh(); attToast("사진을 지웠어요"); })
          .catch(function () { del.disabled = false; armed = 0; del.textContent = "못 지웠어요 · 다시 눌러 주세요"; });
      }
    });
    var sx = null;
    wrap.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) < 50) return;
      var n = i + (dx < 0 ? 1 : -1); if (n >= 0 && n < EB.length) { i = n; show(); }
    });
    show();
  }
  function ebThumb(b64) {   /* 줄 세우기용 작은 사진 3:4 (270×360) — 시트 한 칸에 들어가게 4만 자 안으로 */
    return new Promise(function (res) {
      var im = new Image();
      im.onerror = function () { res(""); };
      im.onload = function () {
        var w = Math.min(im.width, im.height * 3 / 4), h = w * 4 / 3, c = document.createElement("canvas"); c.width = 270; c.height = 360;
        c.getContext("2d").drawImage(im, (im.width - w) / 2, (im.height - h) / 2, w, h, 0, 0, 270, 360);
        var q = 0.66, out = c.toDataURL("image/jpeg", q).split(",")[1];
        while (out.length > 39000 && q > 0.3) { q -= 0.1; out = c.toDataURL("image/jpeg", q).split(",")[1]; }
        res(out.length > 39000 ? "" : out);
      };
      im.src = "data:image/jpeg;base64," + b64;
    });
  }
  function ebSheetOpen() {
    var last = EB && EB.length ? EB[EB.length - 1] : null, lastTh = last ? ebTh(last) : "";
    var wrap = document.createElement("div");
    wrap.className = "ibsheet ebsheet";
    wrap.innerHTML = '<div class="ibs-back" data-close></div><form class="ibs-card" novalidate>' +
      '<div class="ibs-top"><h3>눈바디 올리기</h3><button type="button" class="ibs-x" data-close aria-label="닫기">×</button></div>' +
      '<label class="ibs-file ebs-file"><input type="file" id="ebFile" accept="image/*"><span class="ibs-ph"><b>정면 사진 찍기 · 고르기</b><small>머리부터 무릎까지 나오게, 정면으로</small></span><span class="ebs-pv" hidden><img alt="" class="ebs-new">' + (lastTh ? '<img alt="" class="ebs-old" src="' + lastTh + '" hidden>' : "") + '</span></label>' +
      (lastTh ? '<button type="button" class="ebs-ov" hidden>지난 사진(' + ebLbl(last.d) + ') 겹쳐 보기</button>' : "") +
      '<ul class="ebs-tips"><li>같은 자리 · 같은 조명</li><li>같은 옷 · 같은 거리</li><li>아침 공복이 제일 정확해요</li></ul>' +
      '<div class="ibs-nums"><label class="ibs-f"><span>찍은 날</span><input type="date" id="ebDate" value="' + ymd(new Date()) + '" max="' + ymd(new Date()) + '"></label>' +
      '<label class="ibs-f"><span>체중 <em>kg · 안 적어도 돼요</em></span><input id="ebW" inputmode="decimal" placeholder="예 72.4" autocomplete="off"></label></div>' +
      '<p class="ibs-hint">사진은 이 노트에 저장돼요. 노트 주소를 아는 사람과 선생님이 볼 수 있어요.</p><p class="ibs-msg" role="alert"></p>' +
      '<button class="btn fill ibs-save" type="submit">저장하기</button></form>';
    document.body.appendChild(wrap);
    document.documentElement.classList.add("ib-lock");
    var form = wrap.querySelector("form"), file = wrap.querySelector("#ebFile"), msg = wrap.querySelector(".ibs-msg"), ov = wrap.querySelector(".ebs-ov"), old = wrap.querySelector(".ebs-old");
    var b64 = null, busy = false;
    function close() { wrap.remove(); document.documentElement.classList.remove("ib-lock"); }
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-close]"), function (x) { x.addEventListener("click", close); });
    if (ov) ov.addEventListener("click", function () { old.hidden = !old.hidden; ov.classList.toggle("on", !old.hidden); ov.textContent = old.hidden ? "지난 사진(" + ebLbl(last.d) + ") 겹쳐 보기" : "겹쳐 보기 끄기"; });
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      msg.className = "ibs-msg info"; msg.textContent = "사진 준비 중…";
      ibShrink(f, 1280).then(function (d) {
        b64 = d; msg.textContent = "";
        wrap.querySelector(".ebs-new").src = "data:image/jpeg;base64," + d;
        wrap.querySelector(".ebs-pv").hidden = false; wrap.querySelector(".ibs-ph").hidden = true;
        if (ov) ov.hidden = false;
      }).catch(function () { msg.className = "ibs-msg"; msg.textContent = "이 사진은 못 열었어요 · 다른 사진으로 해 주세요"; });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var d = wrap.querySelector("#ebDate").value, wv = wrap.querySelector("#ebW").value.replace(",", ".").trim(), w = wv ? +wv : null;
      msg.className = "ibs-msg";
      if (!b64) { msg.textContent = "사진을 먼저 골라 주세요"; return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > ymd(new Date())) { msg.textContent = "찍은 날을 확인해 주세요"; return; }
      if (w !== null && !(w >= 20 && w <= 300)) { msg.textContent = "체중을 확인해 주세요"; return; }
      busy = true; form.classList.add("saving"); msg.className = "ibs-msg info"; msg.textContent = "올리는 중… (몇 초 걸려요)";
      ebThumb(b64).then(function (th) {
        return fetch(ATT_API, { method: "POST", body: JSON.stringify({ a: "eye_add", m: SLUG, n: M.name || "", d: d, w: w, img: b64, th: th }) });
      }).then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok || !Array.isArray(j.eye)) throw new Error("save");
          EB = j.eye; close(); ebRefresh(); attToast("눈바디를 저장했어요");
          var row = document.querySelector(".eb-row"); if (row) row.scrollLeft = row.scrollWidth;
        })
        .catch(function () { busy = false; form.classList.remove("saving"); msg.className = "ibs-msg"; msg.textContent = "저장 못 했어요. 인터넷 연결을 확인하고 다시 눌러 주세요"; });
    });
  }
  function setupEb() {
    var add = document.querySelector(".eb-add");
    if (add) add.addEventListener("click", ebSheetOpen);
    var row = document.querySelector(".eb-row");
    if (row) {
      row.addEventListener("click", function (e) { var c = e.target.closest("[data-eb]"); if (c) ebView(+c.getAttribute("data-eb")); });
      if (!row._s) { row._s = 1; row.scrollLeft = row.scrollWidth; }
    }
  }
  function setupIb() {
    var add = document.querySelector(".ib-add");
    if (add) add.addEventListener("click", ibSheetOpen);
    Array.prototype.forEach.call(document.querySelectorAll(".ib-photo"), function (b) {
      b.addEventListener("click", function () { ibPhotoOpen(b.getAttribute("data-id")); });
    });
    Array.prototype.forEach.call(document.querySelectorAll(".ib-del"), function (b) {
      b.addEventListener("click", function () {
        if (!b.classList.contains("arm")) {   /* 한 번 더 눌러야 삭제 */
          b.classList.add("arm"); b.textContent = "한 번 더 누르면 삭제";
          setTimeout(function () { if (b.isConnected) { b.classList.remove("arm"); b.textContent = "삭제"; } }, 3000);
          return;
        }
        b.disabled = true; b.textContent = "삭제 중…";
        fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=inbody_del&id=" + encodeURIComponent(b.getAttribute("data-id")), { cache: "no-store" })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (!j || !j.ok) throw new Error("del"); ibSet(j.inbody); ibRefresh(); })
          .catch(function () { b.disabled = false; b.classList.remove("arm"); b.textContent = "삭제"; attToast("인터넷 연결을 확인하고 다시 눌러주세요"); });
      });
    });
  }

  /* 몸변화 탭 (#body) — 2026-11-06 목표 탭에서 따로 뺌 */
  function ibSpark(list, k, good) {
    var W = 230, H = 46, n = list.length, vs = list.map(function (r) { return r[k]; });
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs), pad = Math.max(0.6, (hi - lo) * 0.25);
    lo -= pad; hi += pad;
    var X = function (i) { return n === 1 ? W / 2 : 8 + i * (W - 16) / (n - 1); }, Y = function (v) { return 6 + (hi - v) / (hi - lo) * (H - 12); };
    var pts = list.map(function (r, i) { return X(i).toFixed(1) + "," + Y(r[k]).toFixed(1); }).join(" ");
    var dots = list.map(function (r, i) {
      var last = i === n - 1;
      return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(r[k]).toFixed(1) + '" r="' + (last ? 4.5 : 3) + '" fill="' + (last ? "var(--key)" : "var(--primary)") + '"' + (last ? ' stroke="#fff" stroke-width="2"' : '') + '/>';
    }).join("");
    var d = vs[n - 1] - vs[0], cls = Math.abs(d) < 0.05 || !good ? "same" : (d > 0) === (good > 0) ? "up" : "down";
    return { svg: '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>' + dots + '</svg>',
             d: d, cls: cls };
  }
  function ibTrend() {
    var a = (ibData || []).slice(-12);
    if (a.length < 2) return '<div class="ibtrend panel ib-trend-empty"><p>기록이 2개 이상 쌓이면 여기에 흐름 그래프가 나와요</p></div>';
    var rows = [["smm", "골격근량", "kg", 1], ["bfm", "체지방량", "kg", -1], ["pbf", "체지방률", "%", -1], ["w", "체중", "kg", 0]].map(function (r) {
      var sp = ibSpark(a, r[0], r[3]);
      return '<div class="ibt-row"><div class="ibt-l"><b>' + r[1] + '</b><small>' + ibFmt(a[a.length - 1][r[0]]) + r[2] + '</small></div>' + sp.svg +
        '<span class="ib-d ' + sp.cls + '">' + (Math.abs(sp.d) < 0.05 ? "그대로" : (sp.d > 0 ? "▲ +" : "▼ −") + ibFmt(Math.abs(sp.d)) + r[2]) + '</span></div>';
    }).join("");
    return '<div class="ibtrend panel"><p class="ibt-when">' + a[0].d.replace(/-/g, ". ") + ' → ' + a[a.length - 1].d.replace(/-/g, ". ") + ' · 기록 ' + a.length + '개</p>' + rows + '</div>';
  }
  function renderBody() {
    var h = '<a class="back" href="#log">← 기록</a><div class="hero"><div class="hero-main"><div class="hero-l"><div class="eyebrow">MY BODY <b>· 몸 변화 기록</b></div>' +
      '<h1>몸 변화 기록</h1><div class="en">' + esc(M.name) + ' 회원님 · 인바디로 지난달과 비교해요</div>' +
      '<div class="who"><strong>한 달에 한 번</strong><span>담당 ' + esc(TRN) + ' 트레이너</span></div></div></div>' +
      '<div class="keypoint"><small>KEY POINT</small><p>숫자는 한 달에 한 번! 같은 시간 · 같은 조건으로 재요</p></div></div>';
    h += '<section>' + head("01", "지난달 vs 이번 달", "결과지 찍어 올리면 비교해 드려요") + ibPanel() + '</section>';
    h += '<section>' + head("02", "한눈에 보는 흐름", "처음 기록부터 지금까지") + ibTrend() + '</section>';
    h += '<section>' + head("03", "정확하게 재는 법", "조건이 같아야 비교가 정확해요") + '<div class="panel ibtips"><ul>' +
      ['아침 공복, 화장실 다녀온 뒤에 재요', '운동 · 샤워 · 사우나 직후는 피해요', '양말 벗고, 시계 · 반지 같은 금속은 빼요', '매번 같은 시간대, 같은 기계로 재요', '결과지는 평평하게 놓고 위에서 정면으로 찍어요'].map(function (x) {
        return '<li>' + esc(x) + '</li>';
      }).join("") + '</ul></div></section>';
    return h + remember();
  }

  /* 로테이션 날 (2026-11-06, 박찬영님 — 주말에 한 번 부위를 골라서): day.pick = ["mon","tue",…] 고를 수 있는 요일들, items 없음 */
  function pickList(d) {
    return '<div class="ex-list">' + d.pick.map(function (pk) {
      var pd = dayByKey(pk); if (!pd || pd.rest || !pd.items || !pd.items.length) return '';
      var mi = mainItem(pd);
      return '<a class="ex pick" href="#routine-' + pk + '"><div class="ex-top"><span class="ex-ic">' + img(iconOf(mi)) + '</span><div>' +
        '<h3>' + esc(pd.part) + '</h3><div class="meta">' + DAY_KO[pk] + '요일 루틴 그대로 · ' + pd.items.length + '종목</div>' +
        '<div class="tip">메인 ' + esc(mi.name) + ' →</div></div></div></a>';
    }).join("") + '</div>';
  }
