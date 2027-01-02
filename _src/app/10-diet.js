  /* ---------------- 식단 */
  /* M.diet: null = 준비 중 / 문자열 = 그대로 / 객체 = 종이 다이어트 식단표(2026-10-21 표준 틀)와 같은 구성 (2026-11-05) */
  /* 2027-01-01 장동욱 "1,2 ㄱㄱ"(음식 그림 31종을 블렌더 3D로) — assets/food3d/<id>.webp(만드는 코드 _tools/make_food3d.py → fpost), 예전 그림 assets/food/<id>.png는 그대로 둠(F3D에서 빼면 예전 그림) */
  var F3D = {}; "rice_white rice_brown rice_mixed sweet_potato potato pumpkin oatmeal bagel bread banana pasta tteok chicken tender thigh beef pork fish salmon mackerel shrimp squid tofu egg egg_white shaker almond walnut avocado olive_oil peanut_butter".split(" ").forEach(function (k) { F3D[k] = 1; });
  function food3(key) { return F3D[key] ? BASE + "food3d/" + key + ".webp" : BASE + "food/" + key + ".png"; }
  function foodImg(key, cls) {
    var src = /^ic_/.test(key) ? BASE + "food/" + THEME + "/" + key + ".png" : food3(key);
    return '<img class="' + (cls || "fd-img") + '" src="' + src + '" alt="" loading="lazy">';
  }
  /* ===== 내 식단 짜기 (2026-11-18 장동욱 "식단 항목 리메이크 — 인바디 올리면 계산해서 식단 항목을 골라 주고, 회원이 선택해서 자율적으로 짜게, 목적은 다이어트·벌크·유지로 칼로리 기준")
     몸 숫자 = 가장 최근 인바디(체중·체지방률, 없으면 직접 입력) → 기초대사량(370 + 21.6 × 제지방량) × 활동량 → 목적별 하루 칼로리(다이어트 −20%·기초대사량 밑으로는 안 내림 / 유지 / 벌크 +12%)
     → 단백질(제지방 1kg당 다 2.4·유 2.0·벌 2.2g)·지방 25%·나머지 탄수 → 끼니 수로 나눠 끼니마다 탄수 1 + 단백질 1을 고르면 양(g)을 계산. 저장 mw:<주소>:diet (+폰) */
  var DB_LS = "ptnote:" + SLUG + ":diet", DB = null, DB_TAB = null, DB_IBSYNC = 0;
  var DB_GOAL = { cut: { n: "다이어트", k: .8, p: 2.4, pw: 1.8, d: "하루 쓰는 열량보다 20% 적게" }, keep: { n: "유지", k: 1, p: 2.0, pw: 1.5, d: "쓰는 만큼 먹기" }, bulk: { n: "벌크업", k: 1.12, p: 2.2, pw: 1.7, d: "쓰는 열량보다 12% 많이" } };
  var DB_ACT = [[1.2, "거의 안 함"], [1.375, "주 1~3회"], [1.55, "주 4~5회"], [1.725, "주 6회 이상"]];
  /* 음식 100g당(탄 c·단 p·지 f·kcal k) — 고기·생선은 익히기 전 무게, 밥·고구마·감자는 익힌 무게. u = 한 개 무게(g)·단위·한 끼 최대 개수 */
  /* 2026-11-19 검산·추가: 식약처 식품성분표·제품 표시값 기준. h = [한 개(공기) 무게, 단위] 어림 표시, mx = 한 끼에 현실적인 최대(넘으면 "양이 많아요"), r = 반올림 단위(g) */
  var DB_C = [
    { id: "rice_white", n: "흰쌀밥", c: 33, p: 2.5, f: .3, k: 150, h: [210, "공기"] }, { id: "rice_brown", n: "현미밥", c: 32, p: 3, f: 1, k: 152, h: [210, "공기"] },
    { id: "rice_mixed", n: "잡곡밥", c: 32, p: 3, f: .8, k: 150, h: [210, "공기"] },
    { id: "sweet_potato", n: "고구마", c: 31, p: 1.5, f: .2, k: 130, mx: 450, h: [150, "개(주먹 크기)"] }, { id: "potato", n: "감자", c: 17, p: 2, f: .1, k: 77, mx: 450, h: [150, "개(주먹 크기)"] },
    { id: "pumpkin", n: "단호박", c: 15, p: 1.7, f: .3, k: 66, mx: 450, h: [400, "통(미니 단호박)"] },
    { id: "oatmeal", n: "오트밀", c: 66, p: 13, f: 7, k: 380, mx: 120, h: [60, "컵(종이컵)"] }, { id: "bagel", n: "베이글", c: 50, p: 10, f: 1.5, k: 260, u: [100, "개", 3, .5] },
    { id: "bread", n: "통밀식빵", c: 45, p: 10, f: 4, k: 250, u: [35, "장", 6, 1] }, { id: "banana", n: "바나나", c: 23, p: 1.1, f: .2, k: 93, u: [100, "개", 4, .5] },
    { id: "pasta", n: "파스타(삶은 면)", c: 30, p: 5.5, f: 1, k: 150, mx: 450, h: [220, "인분"] }, { id: "tteok", n: "떡(가래떡)", c: 50, p: 4, f: .5, k: 225, mx: 300, h: [120, "줄"] }
  ];
  var DB_P = [
    { id: "chicken", n: "닭가슴살", c: 0, p: 23, f: 1.5, k: 106, h: [100, "팩"] }, { id: "tender", n: "닭안심", c: 0, p: 23, f: 1, k: 105, h: [35, "쪽"] },
    { id: "thigh", n: "닭다리살(정육)", c: 0, p: 19.5, f: 4.5, k: 120, h: [110, "장"] }, { id: "beef", n: "소 우둔살·홍두깨살", c: 0, p: 21, f: 5, k: 130, h: [100, "장(손바닥 크기)"] }, { id: "beef_fan", img: "beef", n: "소 부채살", c: 0, p: 20, f: 11, k: 180, h: [100, "장(손바닥 크기)"] },
    { id: "pork", n: "돼지 안심", c: 0, p: 22, f: 4, k: 125, h: [100, "장(손바닥 크기)"] }, { id: "fish", n: "흰살생선", c: 0, p: 20, f: 1, k: 90, h: [100, "토막"] },
    { id: "salmon", n: "연어", c: 0, p: 20, f: 13, k: 200, h: [100, "토막"] }, { id: "mackerel", n: "고등어", c: 0, p: 20, f: 10, k: 180, h: [240, "마리"] },
    { id: "shrimp", n: "새우", c: 0, p: 20, f: 1, k: 90, h: [10, "마리(칵테일새우)"] }, { id: "squid", n: "오징어", c: 3, p: 16, f: 1.4, k: 90, h: [200, "마리"] },
    { id: "tofu", n: "두부", c: 2, p: 9, f: 5, k: 85, h: [300, "모"] },
    { id: "egg", n: "계란", c: 1, p: 12, f: 10, k: 140, u: [50, "개", 4, 1] }, { id: "egg_white", n: "계란 흰자", c: .7, p: 11, f: .2, k: 50, u: [33, "개", 10, 1] },
    { id: "shaker", n: "프로틴", c: 10, p: 80, f: 5, k: 400, u: [30, "스쿱", 2, .5] }
  ];
  var DB_F = [
    { id: "almond", n: "아몬드", c: 20, p: 21, f: 50, k: 580, r: 5, mx: 45, h: [1.2, "알"] }, { id: "walnut", n: "호두", c: 14, p: 15, f: 65, k: 655, r: 5, mx: 40, h: [4, "알(반쪽)"] },
    { id: "avocado", n: "아보카도", c: 9, p: 2, f: 15, k: 160, r: 10, mx: 150, h: [140, "개"] }, { id: "olive_oil", n: "올리브유·들기름", c: 0, p: 0, f: 100, k: 900, r: 1, mx: 20, h: [5, "작은술"] },
    { id: "peanut_butter", n: "땅콩버터(무가당)", c: 20, p: 25, f: 50, k: 590, r: 5, mx: 40, h: [16, "큰술"] }
  ];
  function dbHint(f, a) {   /* t "약 2팩" · b "1팩 = 100g"(회원이 알기 쉬운 단위, 2026-11-19) + 한 끼에 너무 많으면 much */
    var t = "", bs = "";
    if (f.h) { bs = "1" + f.h[1].replace(/\(.*\)/, "") + " = " + f.h[0] + "g"; if (a.g) { var n = a.g / f.h[0]; n = n >= 3 ? Math.round(n) : Math.round(n * 2) / 2; if (n >= .5) t = "약 " + n + f.h[1]; } }
    else if (f.u) bs = "1" + f.u[1] + " = " + f.u[0] + "g";
    return { t: t, b: bs, much: !!(f.mx && a.g > f.mx) };
  }
  function dbFind(L, id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function dbGet() {
    if (DB) return DB;
    try { DB = JSON.parse(localStorage.getItem(DB_LS) || "null"); } catch (e) {}
    if (!DB) { var wd = M.routine && M.routine.days ? M.routine.days.filter(function (d) { return !d.rest; }).length : 3;
      DB = { g: /다이어트|감량|바프|체지방/.test(M.goal || "") ? "cut" : /벌크|증량|근비대/.test(M.goal || "") ? "bulk" : "keep", a: wd >= 6 ? 3 : wd >= 4 ? 2 : wd >= 1 ? 1 : 0, n: 3, p: [], at: 0 }; }
    if (!DB.p) DB.p = [];
    return DB;
  }
  function dbSave() {
    DB.at = Date.now();
    try { localStorage.setItem(DB_LS, JSON.stringify(DB)); } catch (e) {}
    if (ATT_API && !DEMO) kvPut("mw:" + SLUG + ":diet", DB);
    rerender();
  }
  function dbServer(kv) {
    dbGet(); var v = kv && kv["mw:" + SLUG + ":diet"] || null;
    if (!v || (DB.at || 0) >= (v.at || 0)) return;
    DB = v; try { localStorage.setItem(DB_LS, JSON.stringify(v)); } catch (e) {}
    if (/^#diet/.test(location.hash)) rerender();
  }
  function dbIbSig() { return ibData && ibData.length ? JSON.stringify(ibData[ibData.length - 1]) : ""; }   /* 인바디가 새로 올라오거나 지워지면 식단도 다시 계산 */
  function dbFromIb(date, x) {   /* 인바디를 올릴 때 결과지에서 읽은 기초대사량·키를 식단 쪽에 적어 둠 */
    if (!x || (!x.bmr && !x.h)) return; var d = dbGet();
    if (x.h) d.h = x.h; if (x.bmr) d.ib = { d: date, bmr: x.bmr };
    d.at = Date.now(); try { localStorage.setItem(DB_LS, JSON.stringify(d)); } catch (e) {}
    if (ATT_API && !DEMO) kvPut("mw:" + SLUG + ":diet", d);
  }
  function dbBmr(b) { var d = dbGet(), k = b && b.src || "m"; return d.ib && d.ib.d === k && d.ib.bmr >= 800 && d.ib.bmr <= 3500 ? d.ib.bmr : (b && b.bmr) || null; }   /* 손으로 적은 값 → 없으면 인바디 기록(시트)에 저장된 값 */   /* 결과지(또는 직접 적은) 기초대사량 */
  function dbBody() {   /* 가장 최근 인바디 → 없으면 직접 넣은 값 */
    var d = dbGet(), p = IB_ON && !d.manual ? ibPair() : null, c = p && p.cur;
    if (c && c.w) return { w: c.w, pbf: c.pbf != null ? c.pbf : (c.bfm != null ? c.bfm / c.w * 100 : null), smm: c.smm, src: c.d, bmr: c.bmr || null, h: c.h || null };
    return d.w ? { w: d.w, pbf: d.pbf || null, src: null } : null;
  }
  function dbCalc() {
    var d = dbGet(), b = dbBody(); if (!b) return null;
    var G = DB_GOAL[d.g] || DB_GOAL.keep, lbm = b.pbf ? b.w * (1 - b.pbf / 100) : null;
    var real = dbBmr(b), bmr = real || (lbm ? 370 + 21.6 * lbm : b.w * (M.sex === "F" ? 22 : 24)), tdee = bmr * DB_ACT[d.a || 0][0];
    var kcal = Math.round(Math.max(bmr, tdee * G.k) / 10) * 10;
    var P = Math.round(lbm ? lbm * G.p : b.w * G.pw), F = Math.round(kcal * .25 / 9), C = Math.max(50, Math.round((kcal - P * 4 - F * 9) / 4));
    return { b: b, lbm: lbm, bmr: Math.round(bmr), real: !!real, tdee: Math.round(tdee), kcal: kcal, P: P, F: F, C: C, n: d.n || 3, G: G };
  }
  function dbAmt(f, need, key) {   /* 필요한 탄수(또는 단백질) g → 그 음식 양 */
    var g = Math.max(0, need) / f[key] * 100;
    if (f.u) { var cnt = Math.max(f.u[3], Math.min(f.u[2], Math.round(g / f.u[0] / f.u[3]) * f.u[3])); return { g: cnt * f.u[0], t: (cnt % 1 ? cnt.toFixed(1) : cnt) + f.u[1] }; }
    var r = f.r || 10; g = Math.max(f.r ? r : 20, Math.round(g / r) * r); return { g: g, t: g + "g" };
  }
  function dbIds(pk, idx) { var v = (pk || [])[idx]; return (Array.isArray(v) ? v : v ? [v] : []).slice(0, 2); }   /* 한 칸에 담은 음식 id들(예전 저장은 글자 하나) */
  function dbMeal(R, i) {   /* i번째 끼니에서 고른 음식과 양 — 한 칸에 두 가지를 담으면 필요한 양을 반반으로 나눔(2026-11-19 "한 끼에 탄수를 두 가지") */
    var pk = dbGet().p[i] || [], o = { c: 0, p: 0, f: 0, k: 0, cs: [], ps: [], fs: [] };
    function fill(L, idx, need, key, out) {
      var fs = dbIds(pk, idx).map(function (id) { return dbFind(L, id); }).filter(Boolean);
      fs.forEach(function (f) { var a = dbAmt(f, need / fs.length, key), m = a.g / 100; out.push({ f: f, a: a }); o.c += f.c * m; o.p += f.p * m; o.f += f.f * m; o.k += f.k * m; });
      return fs.length;
    }
    var nc = fill(DB_C, 0, R.C / R.n, "c", o.cs);
    o.pn = R.P / R.n - (nc ? o.p : R.C / R.n * .08);                 /* 탄수 음식에 든 단백질을 뺀 나머지 */
    var f0 = o.f, np = fill(DB_P, 1, o.pn, "p", o.ps);
    o.fn = R.F / R.n - (nc ? f0 : 1) - (np ? o.f - f0 : 5);          /* 탄수·단백질 음식에 든 지방을 뺀 나머지 */
    fill(DB_F, 2, o.fn, "f", o.fs);
    return o;
  }
  function dbIcon(id) { var f = dbFind(DB_P, id); return '<img src="' + food3(f && f.img || id) + '" alt="" loading="lazy">'; }
  function dbBuilder() {
    if (IB_ON && !ibData && !DB_IBSYNC) { DB_IBSYNC = 1; try { ibData = JSON.parse(localStorage.getItem(IB_KEY) || "null"); } catch (e) {} ibSync(); }
    DB_IBDRAWN = dbIbSig();
    var d = dbGet(), b = dbBody(); if (b && b.h && !d.h) d.h = b.h;   /* 키: 인바디 기록에 있으면 그걸로 */
    var R = dbCalc(), h = '<section class="db">' + head("", "내 식단 짜기", "목적을 고르면 내 몸에 맞는 양을 계산해 줘요");
    h += '<div class="panel db-set"><small class="db-l">목적</small><div class="db-seg">' + ["cut", "keep", "bulk"].map(function (g) {
      return '<button type="button" class="' + (d.g === g ? "on" : "") + '" data-db="g:' + g + '"><b>' + DB_GOAL[g].n + '</b><i>' + DB_GOAL[g].d + '</i></button>'; }).join("") + '</div>';
    h += '<small class="db-l db-lr">내 몸' + (b || d.h || d.w ? '<button type="button" class="db-reset" data-db="reset:1">내 몸 초기화</button>' : '') + '</small>';
    if (b && b.src) h += '<div class="db-body"><span class="db-chip">인바디 ' + esc(b.src.slice(5).replace("-", "/")) + ' 기준</span><label class="db-hl">키<input type="number" inputmode="decimal" class="db-in db-h" value="' + (d.h || "") + '" placeholder="cm"></label><b><small>체중</small> ' + b.w + '<i>kg</i></b>' + (b.pbf ? '<b><small>체지방</small> ' + (Math.round(b.pbf * 10) / 10) + '<i>%</i></b>' : '') +
      '<button type="button" class="db-link" data-db="manual:1">직접 입력</button></div>';
    else h += '<div class="db-body in"><label>키<input type="number" inputmode="decimal" class="db-in" data-k="h" value="' + (d.h || "") + '" placeholder="cm"></label><label>체중<input type="number" inputmode="decimal" class="db-in" data-k="w" value="' + (d.w || "") + '" placeholder="kg"></label><label>체지방률<input type="number" inputmode="decimal" class="db-in" data-k="pbf" value="' + (d.pbf || "") + '" placeholder="%"></label>' +
      '<button type="button" class="db-ok" data-db="body:1">계산</button></div><p class="db-tip">' + (IB_ON ? (d.manual ? '<button type="button" class="db-link" data-db="manual:0">인바디 기록으로 계산하기</button>' : '아래에서 인바디 결과지를 올리면 자동으로 채워져요') : '체지방률을 넣으면 더 정확해요') + '</p>';
    if (b && d.h) { var bmi = b.w / Math.pow(d.h / 100, 2), std = Math.pow(d.h / 100, 2) * (M.sex === "F" ? 21 : 22);
      h += '<div class="db-bmi"><span>키 <b>' + d.h + '</b>cm</span><span>체중 <b>' + b.w + '</b>kg</span><span>BMI <b>' + bmi.toFixed(1) + '</b></span><span>표준 체중 <b>' + std.toFixed(1) + '</b>kg</span></div>'; }
    /* 2026-11-19 장동욱 "기초대사량은 회원님이 안 적어도 되지 않나" → 입력 칸 없앰: 인바디 결과지 사진에서 자동으로 읽고(dbFromIb), 없으면 체중·체지방률로 계산. 결과 칸에 '기초대사량 n(결과지/계산)'만 보여 줌 */
    if (IB_ON && ibReady !== false) h += '<div class="db-ib"><button type="button" class="db-ibbtn" data-db="ib:1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' +
      (b && b.src ? '새 인바디 결과지 올리기' : '인바디 결과지 사진 올리기') + '</button><a class="db-link" href="#body">몸변화 기록 보기</a></div><p class="db-tip"><b>인바디 결과지로 계산하면 칼로리가 더 정확해요</b> — 체중만이 아니라 내 근육량·체지방량으로 계산하거든요</p><p class="db-tip">결과지 사진을 올리면 숫자를 읽어서 식단도 바로 다시 계산해요 · 기록 탭 인바디와 같은 기록이에요</p>';
    h += '<small class="db-l">운동 횟수</small><div class="db-chips">' + DB_ACT.map(function (a, i) { return '<button type="button" class="' + ((d.a || 0) === i ? "on" : "") + '" data-db="a:' + i + '">' + a[1] + '</button>'; }).join("") + '</div>';
    h += '<small class="db-l">하루 끼니</small><div class="db-chips">' + [2, 3, 4, 5].map(function (n) { return '<button type="button" class="' + ((d.n || 3) === n ? "on" : "") + '" data-db="n:' + n + '">' + n + '끼</button>'; }).join("") + '</div></div>';
    if (!R) return h + '<div class="panel empty"><h3>체중을 넣으면 계산해 드려요</h3><p>인바디 결과지를 올리거나 위에 체중을 적어 주세요</p></div></section>';
    var T = { c: 0, p: 0, f: 0, k: 0 }, meals = "";
    for (var i = 0; i < R.n; i++) {
      var m = dbMeal(R, i); T.c += m.c; T.p += m.p; T.f += m.f; T.k += m.k;
      meals += '<div class="db-meal"><div class="db-mh"><b>' + (i + 1) + '끼</b><span>' + (m.k ? Math.round(m.k) + ' kcal' : '탄수 ' + Math.round(R.C / R.n) + 'g · 단백질 ' + Math.round(R.P / R.n) + 'g · 지방 ' + Math.round(R.F / R.n) + 'g') + '</span></div><div class="db-slots s3">' +
        [["c", m.cs, "탄수화물"], ["p", m.ps, "단백질"], ["f", m.fs, "지방"]].map(function (x) {
          return '<button type="button" class="db-slot' + (x[1].length ? " on" : "") + (x[1].length > 1 ? " two" : "") + '" data-db="pick:' + i + ':' + x[0] + '">' + (x[1].length ? x[1].map(function (q) { return '<span class="db-it">' + dbIcon(q.f.id) + '<b>' + esc(q.f.n) + '</b><em>' + q.a.t + '</em>' + (dbHint(q.f, q.a).t ? '<small class="db-hint">' + dbHint(q.f, q.a).t.replace(/\(.*\)/, "") + '</small>' : '') + '</span>'; }).join("") +
            '<span class="db-x" role="button" aria-label="' + x[2] + ' 빼기" data-db="rm:' + i + ':' + x[0] + '">×</span>' : '<span class="db-plus">＋</span><b>' + x[2] + '</b><small>고르기</small>') + '</button>';
        }).join("") + '</div></div>';
    }
    function bar(l, v, t, u) { var pc = Math.min(100, Math.round(v / t * 100)); return '<div class="db-bar"><span>' + l + '</span><div class="db-track"><i style="width:' + pc + '%"' + (v > t * 1.08 ? ' class="over"' : '') + '></i></div><b>' + Math.round(v) + '<i>/' + t + u + '</i></b></div>'; }
    var leftF = Math.max(0, Math.round(R.F - T.f));
    h += '<div class="panel db-res"><div class="db-kcal"><small>' + R.G.n + ' · 하루 목표</small><b>' + R.kcal.toLocaleString() + '<i>kcal</i></b><p>기초대사량 ' + R.bmr.toLocaleString() + (R.real ? '(결과지)' : '(계산)') + ' · 하루 쓰는 열량 ' + R.tdee.toLocaleString() + ' kcal</p></div>' +
      '<div class="dt-stats db-mac"><div><small>탄수화물</small><b>' + R.C + '</b><i>g</i></div><div><small>단백질</small><b>' + R.P + '</b><i>g</i></div><div><small>지방</small><b>' + R.F + '</b><i>g</i></div></div></div>';
    h += head("", "끼니마다 골라 담기", "칸을 누르면 음식과 먹을 양이 나와요") + '<div class="db-meals">' + meals + '</div>';
    h += '<div class="panel db-sum"><h3>오늘 담은 식단</h3>' + bar("칼로리", T.k, R.kcal, "") + bar("탄수화물", T.c, R.C, "g") + bar("단백질", T.p, R.P, "g") + bar("지방", T.f, R.F, "g") +
      '<p class="db-tip">' + (T.k ? (leftF >= 8 ? '지방이 약 ' + leftF + 'g 남았어요 · 끼니의 지방 칸에서 견과류·아보카도·기름을 골라 채워요' : '지방도 거의 다 채웠어요') : '끼니 칸을 눌러 음식을 골라 보세요') + '</p>' +
      '<p class="db-tip">채소는 끼니마다 한 줌 이상 자유롭게 · 물은 하루 2L · 고기·생선·오트밀은 익히기 전, 밥·면·고구마·감자는 익힌 뒤 무게예요</p>' +
      (d.p.length ? '<button type="button" class="db-link" data-db="clear:1">담은 것 비우기</button>' : '') + '</div>';
    return h + '</section>';
  }
  function dbPick(i, kind) {   /* 음식 고르기 창 — 눌러서 담고, 다시 누르면 빠짐. 두 가지까지(반반) */
    var R = dbCalc(); if (!R) return; var d = dbGet(), idx = kind === "c" ? 0 : kind === "p" ? 1 : 2, L = [DB_C, DB_P, DB_F][idx], KN = ["탄수화물", "단백질", "지방"][idx];
    var sel = dbIds(d.p[i], idx), M0 = dbMeal(R, i), need = kind === "c" ? R.C / R.n : kind === "p" ? M0.pn : M0.fn, key = kind;
    function cards() {
      var much = 0, base = [], h = L.map(function (f) {
        var on = sel.indexOf(f.id) >= 0, a = dbAmt(f, need / (on ? sel.length : sel.length ? 2 : 1), key), hn = dbHint(f, a);
        if (hn.much) much = 1;
        var bt = (f.h ? "1" + f.h[1] + " " + f.h[0] + "g" : f.u ? "1" + f.u[1] + " " + f.u[0] + "g" : "").replace("(", " (");
        if (bt) { bt = esc(f.n.replace(/\(.*\)/, "")) + " " + bt; if (base.indexOf(bt) < 0) base.push(bt); }
        return '<button type="button" class="db-food' + (on ? " on" : "") + (hn.much ? " much" : "") + '" data-f="' + f.id + '">' + (on ? '<i class="db-ck">✓</i>' : '') + dbIcon(f.id) + '<b>' + esc(f.n) + '</b><em>' + a.t + '</em><small>' + Math.round(f.k * a.g / 100) + ' kcal' + (hn.t ? ' · <u>' + hn.t.replace(/\(.*\)/, "") + '</u>' : '') + '</small>' + (hn.much ? '<i class="db-much">많아요</i>' : '') + '</button>';
      }).join("");
      return '<div class="db-foods">' + h + '</div>' + (much ? '<p class="db-tip"><b class="db-mt">많아요</b> 표시는 한 끼에 다 먹기 힘든 양이에요 · 두 가지를 섞거나 끼니 수를 늘려 보세요</p>' : '') +
        (base.length ? '<details class="db-base"><summary>1공기·1팩은 몇 g? 어림 기준 보기</summary><p>' + base.join(" · ") + '</p></details>' : '');
    }
    function state() { return '<b>' + (sel.length ? sel.map(function (id) { return esc(dbFind(L, id).n); }).join(" + ") + (sel.length > 1 ? ' · 반반' : '') : '아직 안 담았어요') + '</b>' + (sel.length ? '<button type="button" class="db-out" data-out="1">전부 빼기</button>' : ''); }
    var body = '<p class="rts-note">' + (i + 1) + '끼 ' + KN + ' · 눌러서 담고, 다시 누르면 빠져요</p><p class="db-tip">두 가지까지 담을 수 있어요 · 두 가지면 양을 반반으로 나눠 계산해요</p>' +
      (kind === "f" ? '<p class="db-tip">' + (need < 3 ? '이 끼니는 고른 음식에 지방이 충분해요 · 안 담아도 돼요' : '탄수·단백질 음식에 든 지방을 빼고 남은 ' + Math.round(need) + 'g 기준이에요 · 먼저 탄수·단백질을 고르면 더 정확해요') + '</p>' : '') +
      '<div class="db-cards">' + cards() + '</div><div class="db-state">' + state() + '</div>' +
      (R.n > 1 ? '<label class="db-all"><input type="checkbox" class="db-allc"> 모든 끼니에 똑같이 담기</label>' : '');
    var sh = rtSheet((i + 1) + "끼 " + KN, body, function () {
      var all = sh.querySelector(".db-allc");
      for (var j = 0; j < R.n; j++) if (j === i || (all && all.checked)) { d.p[j] = d.p[j] || [null, null, null]; d.p[j][idx] = sel.length ? sel.slice() : null; }
      setTimeout(dbSave, 0);
    }, "담기");
    sh.addEventListener("click", function (e) {
      var o = e.target.closest("[data-out]"), t = e.target.closest("[data-f]"); if (!o && !t) return;
      if (o) sel = [];
      else { var id = t.getAttribute("data-f"), k = sel.indexOf(id);
        if (k >= 0) sel.splice(k, 1); else if (sel.length >= 2) { attToast("두 가지까지 담을 수 있어요 · 담은 음식을 눌러 먼저 빼 주세요"); return; } else sel.push(id); }
      var sc = sh.querySelector(".rts-body"), y = sc ? sc.scrollTop : 0;
      sh.querySelector(".db-cards").innerHTML = cards(); sh.querySelector(".db-state").innerHTML = state(); if (sc) sc.scrollTop = y;
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-db]"); if (!t) return;
    var a = t.getAttribute("data-db").split(":"), d = dbGet();
    if (a[0] === "g") d.g = a[1]; else if (a[0] === "a") d.a = +a[1]; else if (a[0] === "n") d.n = +a[1];
    else if (a[0] === "manual") d.manual = a[1] === "1" ? 1 : 0;
    else if (a[0] === "clear") d.p = [];
    else if (a[0] === "body") { var box = t.closest(".db-body"), w = parseFloat(box.querySelector('[data-k="w"]').value), f = parseFloat(box.querySelector('[data-k="pbf"]').value);
      var hh = parseFloat(box.querySelector('[data-k="h"]').value);
      if (!(w >= 30 && w <= 250)) { attToast("체중을 kg으로 적어 주세요"); return; } d.w = w; d.h = hh >= 120 && hh <= 220 ? hh : null; d.pbf = f >= 3 && f <= 60 ? f : null; }
    else if (a[0] === "pick") { dbPick(+a[1], a[2]); return; }
    else if (a[0] === "rm") { if (d.p[+a[1]]) d.p[+a[1]][a[2] === "c" ? 0 : a[2] === "p" ? 1 : 2] = null; attToast("음식을 뺐어요"); }
    else if (a[0] === "reset") {   /* 한 번 더 눌러야 초기화 (2026-11-19) */
      if (!t.classList.contains("sure")) { t.classList.add("sure"); t.textContent = "한 번 더 누르면 초기화돼요"; setTimeout(function () { if (t.isConnected) { t.classList.remove("sure"); t.textContent = "내 몸 초기화"; } }, 4000); return; }
      d.w = d.h = d.pbf = null; d.manual = 1; attToast("내 몸 숫자를 지웠어요");
    }
    else if (a[0] === "ib") { d.manual = 0; try { localStorage.setItem(DB_LS, JSON.stringify(d)); } catch (e2) {} ibSheetOpen(); return; }
    else if (a[0] === "tab") { DB_TAB = a[1]; rerender(); if (t.classList.contains("dg-go")) window.scrollTo(0, 0); return; }
    else return;
    dbSave();
  });
  document.addEventListener("change", function (e) {   /* 인바디 기준일 때 키만 따로 적기 */
    if (e.target.classList && e.target.classList.contains("db-bmr")) { var bv = parseFloat(e.target.value), dd = dbGet(), bb = dbBody();
      if (e.target.value && !(bv >= 800 && bv <= 3500)) { attToast("기초대사량은 800~3500 사이로 적어 주세요"); return; }
      dd.ib = bv ? { d: bb && bb.src || "m", bmr: Math.round(bv) } : null; dbSave(); return; }
    if (!e.target.classList || !e.target.classList.contains("db-h")) return;
    var v = parseFloat(e.target.value), d = dbGet(); d.h = v >= 120 && v <= 220 ? v : null; dbSave();
  });
  /* ===== 먹은 기록 (2026-11-20 장동욱 "식단칸에 사진으로 찍어서 나도 회원님도 뭐 먹었는지 쓸 수 있게, 어떤 음식·양·순탄수·순단백·지방을 분석, 칼로리도, 따로 전환칸")
     식단 탭 전환 칸 '먹은 기록'(DB_TAB "log"). 창고 시트 "식단기록" + 드라이브 사진(작은 사진은 시트에) — a=meal(최근 14일)/meal&d=(그날)/meal_add/meal_del/meal_img/meal_ai.
     창고가 새 버전일 때만 칸이 보임(출석 응답 meal:1 → mlFlag). 그룹 PT 노트(이름에 ·)는 기록이 섞여서 안 씀. */
  var ML_OK = !/·/.test(M.name || ""), ML_ON = false, ML = null, ML_OLD = {}, ML_DAY = null, ML_BUSY = false, ML_ERR = false;
  try { ML_ON = ML_OK && localStorage.getItem("ptnote:mlon") === "1"; } catch (e) {}
  var ML_T = ["아침", "점심", "저녁", "간식"];
  var ML_CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  var ML_SAMPLE = [{ n: "현미밥", g: 180, u: "1공기 조금 안 되게", c: 56, p: 5, f: 1.5, k: 265 }, { n: "닭가슴살 구이", g: 130, u: "손바닥 1장", c: 0, p: 31, f: 3, k: 155 }, { n: "계란 프라이", g: 50, u: "1개", c: 0.5, p: 6.5, f: 7, k: 92 }, { n: "김치", g: 40, u: "작은 접시", c: 1.5, p: 0.8, f: 0.2, k: 12 }];
  function mlFlag(j) {
    if (!ML_OK || ML_ON || !j || !j.meal) return;
    ML_ON = true; try { localStorage.setItem("ptnote:mlon", "1"); } catch (e) {}
    if (/^#diet/.test(location.hash)) rerender();
  }
  function mlDraw() { if (/^#diet/.test(location.hash) && DB_TAB === "log") rerender(); }
  function mlSync(d) {
    if (!ATT_API) return;
    fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=meal" + (d ? "&d=" + d : ""), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok || !Array.isArray(j.meal)) throw new Error("meal");
        if (d) ML_OLD[d] = j.meal; else { ML = j.meal; ML_ERR = false; }
        mlDraw();
      })
      .catch(function () { if (d) ML_OLD[d] = []; else if (!ML) { if (DEMO) ML = []; else ML_ERR = true; } mlDraw(); });
  }
  function mlFrom() { return ymd(new Date(Date.now() - 13 * 864e5)); }
  function mlDayList(d) {
    var src = d >= mlFrom() ? ML : ML_OLD[d];
    if (!src) return null;
    return src.filter(function (r) { return r.d === d; }).sort(function (a, b) { return (ML_T.indexOf(a.t) - ML_T.indexOf(b.t)) || (a.at < b.at ? -1 : 1); });
  }
  function mlSum(list) {
    var T = { k: 0, c: 0, p: 0, f: 0 };
    (list || []).forEach(function (r) { (r.it || []).forEach(function (x) { T.k += x.k || 0; T.c += x.c || 0; T.p += x.p || 0; T.f += x.f || 0; }); });
    return T;
  }
  function mlBar(l, v, t) {
    v = Math.round(v);
    if (!t) return '<div class="db-bar"><span>' + l + '</span><div class="db-track"><i style="width:0"></i></div><b>' + v + '<i>g</i></b></div>';
    return '<div class="db-bar"><span>' + l + '</span><div class="db-track"><i style="width:' + Math.min(100, Math.round(v / t * 100)) + '%"' + (v > t * 1.08 ? ' class="over"' : '') + '></i></div><b>' + v + '<i> / ' + t + 'g</i></b></div>';
  }
  function mlCard(r) {
    var T = mlSum([r]), th = r.th && /^[A-Za-z0-9+\/=]+$/.test(r.th) ? r.th : "";
    var who = r.by === "c" ? "선생님" : (COACH_MODE ? "회원님" : "내가");
    return '<article class="ml-card" data-ml="edit:' + esc(r.id) + '">' +
      (th ? '<span class="ml-ph"><img src="data:image/jpeg;base64,' + th + '" alt="음식 사진"></span>' : '<span class="ml-ph none">' + ML_CAM + '</span>') +
      '<div class="ml-b"><div class="ml-h"><b>' + esc(r.t) + '</b><span class="ml-by' + (r.by === "c" ? " c" : "") + '">' + who + ' 기록</span>' +
      (r.it && r.it.length ? '<em>' + Math.round(T.k).toLocaleString() + '<i>kcal</i></em>' : '') + '</div>' +
      (r.it && r.it.length ? '<ul class="ml-it">' + r.it.map(function (x) { return '<li><span>' + esc(x.n) + '</span><i>' + (x.g ? Math.round(x.g) + 'g' : '') + (x.u ? (x.g ? ' · ' : '') + esc(x.u) : '') + '</i></li>'; }).join("") + '</ul>' +
        '<div class="ml-mac"><span>순탄수 <b>' + Math.round(T.c) + 'g</b></span><span>단백질 <b>' + Math.round(T.p) + 'g</b></span><span>지방 <b>' + Math.round(T.f) + 'g</b></span></div>'
        : '<p class="ml-wait">아직 음식을 안 적었어요 · 눌러서 적기</p>') +
      (r.memo ? '<p class="ml-memo">' + esc(r.memo) + '</p>' : '') +
      (r.cm ? '<p class="ml-cm"><b>선생님 한마디</b>' + esc(r.cm) + '</p>' : '') + '</div></article>';
  }
  function mlView() {
    var today = ymd(new Date()), d = ML_DAY || today, old = d < mlFrom();
    if (!old && ML === null && !ML_ERR && !ML_BUSY) { ML_BUSY = true; mlSync(); }
    if (old && !(d in ML_OLD)) { ML_OLD[d] = null; mlSync(d); }
    var list = mlDayList(d), R = dbCalc(), T = mlSum(list), dt = new Date(d + "T00:00:00");
    var h;
    if (V3) h = '<section class="ml">' + v3Meal(list, d, today, T, R);
    else {
    h = '<section class="ml">' + head("", "식단 기록", "사진만 찍어 올리면 음식·양·탄단지·칼로리를 읽어 줘요");
    h += '<div class="ml-date"><button type="button" data-ml="day:-1" aria-label="전날">‹</button><b>' + (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 (' + "일월화수목금토".charAt(dt.getDay()) + ')' + (d === today ? '<i>오늘</i>' : '') + '</b>' +
      '<button type="button" data-ml="day:1" aria-label="다음 날"' + (d >= today ? ' disabled' : '') + '>›</button></div>';
    h += '<div class="panel ml-sum"><div class="ml-k"><small>' + (d === today ? '오늘' : '이날') + ' 먹은 칼로리</small><b>' + Math.round(T.k).toLocaleString() + (R ? '<i> / ' + R.kcal.toLocaleString() + ' kcal</i>' : '<i> kcal</i>') + '</b>' +
      (R ? '<div class="db-track"><i style="width:' + Math.min(100, Math.round(T.k / R.kcal * 100)) + '%"' + (T.k > R.kcal * 1.08 ? ' class="over"' : '') + '></i></div>' : '') + '</div>' +
      mlBar("순탄수", T.c, R && R.C) + mlBar("단백질", T.p, R && R.P) + mlBar("지방", T.f, R && R.F) +
      (R ? '' : '<p class="ml-tip">‘내 식단 짜기’에서 내 몸을 넣으면 하루 목표와 비교해 줘요</p>') + '</div>';
    h += '<button type="button" class="btn fill ml-add" data-ml="add">' + ML_CAM + '사진으로 기록하기</button>';
    }
    if (list === null) h += ML_ERR ? '<p class="ml-empty">기록을 못 불러왔어요 · 인터넷 연결을 확인해 주세요</p>' : '<div class="ml-list sk-box" aria-busy="true"><span class="sk-sr">기록 불러오는 중</span>' + skRows(3, 1) + '</div>';   /* 2026-12-18 스켈레톤 */
    else if (!list.length) h += '<p class="ml-empty">' + (d === today ? '오늘 먹은 걸 사진으로 남겨 보세요<br>선생님도 같이 보고 적어 드려요' : '이날은 기록이 없어요') + '</p>';
    else h += '<div class="ml-list">' + list.map(mlCard).join("") + '</div>';
    return h + '</section>';
  }
  function mlThumb(b64) {   /* 목록용 작은 정사각 사진(200px) — 시트에 같이 넣음 */
    return new Promise(function (res) {
      var im = new Image();
      im.onerror = function () { res(""); };
      im.onload = function () {
        var s = Math.min(im.width, im.height), c = document.createElement("canvas"); c.width = c.height = 200;
        c.getContext("2d").drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 200, 200);
        res(c.toDataURL("image/jpeg", 0.62).split(",")[1]);
      };
      im.src = "data:image/jpeg;base64," + b64;
    });
  }
  function mlPhotoOpen(id) {
    var wrap = document.createElement("div");
    wrap.className = "ibview";
    wrap.innerHTML = '<button type="button" class="ibs-x" aria-label="닫기">×</button><p>사진 불러오는 중…</p>';
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function () { wrap.remove(); });
    fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=meal_img&id=" + encodeURIComponent(id), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error("img"); var p = wrap.querySelector("p"), im = document.createElement("img"); im.alt = "음식 사진"; im.src = j.data; p.replaceWith(im); })
      .catch(function () { var p = wrap.querySelector("p"); if (p) p.textContent = "사진을 못 불러왔어요"; });
  }
  function mlSheetOpen(rec) {
    var now = new Date(), hr = now.getHours() + now.getMinutes() / 60, t0 = rec ? rec.t : hr < 10.5 ? "아침" : hr < 15 ? "점심" : hr < 21 ? "저녁" : "간식";
    var wrap = document.createElement("div");
    wrap.className = "ibsheet mlsheet";
    wrap.innerHTML = '<div class="ibs-back" data-close></div><form class="ibs-card" novalidate>' +
      '<div class="ibs-top"><h3>' + (rec ? '식단 기록 고치기' : '식단 기록하기') + '</h3><button type="button" class="ibs-x" data-close aria-label="닫기">×</button></div>' +
      '<label class="ibs-file"><input type="file" id="mlFile" accept="image/*"><span class="ibs-ph"><b>음식 사진 찍기 · 고르기</b><small>사진을 올리면 음식·양·순탄수·단백질·지방·칼로리를 읽어 채워요</small></span><img alt="" hidden></label>' +
      (rec && rec.ph ? '<button type="button" class="ml-big">사진 크게 보기</button>' : '') +
      '<div class="ml-row2"><label class="ibs-f"><span>먹은 날</span><input type="date" id="mlDate" value="' + (rec ? rec.d : (ML_DAY || ymd(now))) + '" max="' + ymd(now) + '"></label>' +
      '<div class="ibs-f"><span>끼니</span><div class="ml-seg">' + ML_T.map(function (t) { return '<button type="button" data-t="' + t + '"' + (t === t0 ? ' class="on"' : '') + '>' + t + '</button>'; }).join("") + '</div></div></div>' +
      '<p class="ml-ai" hidden></p><div class="ml-items"></div>' +
      '<button type="button" class="ml-plus">+ 음식 직접 추가</button><div class="ml-tot"></div>' +
      '<label class="ibs-f"><span>메모 <em>(안 적어도 돼요)</em></span><input id="mlMemo" maxlength="200" placeholder="예: 밥은 반만 먹었어요" value="' + esc(rec && rec.memo || "") + '"></label>' +
      (COACH_MODE ? '<label class="ibs-f"><span>선생님 한마디</span><textarea id="mlCm" rows="2" maxlength="300" placeholder="예: 단백질 좋아요! 저녁엔 밥을 반 공기만">' + esc(rec && rec.cm || "") + '</textarea></label>' : '') +
      '<p class="ibs-msg" role="alert"></p><button class="btn fill ibs-save" type="submit">저장하기</button>' +
      (rec ? '<button type="button" class="ml-del" data-hold>꾹 눌러서 이 기록 지우기</button>' : '') + '</form>';
    document.body.appendChild(wrap);
    document.documentElement.classList.add("ib-lock");
    var form = wrap.querySelector("form"), file = wrap.querySelector("#mlFile"), pv = wrap.querySelector(".ibs-file img"), msg = wrap.querySelector(".ibs-msg"),
      box = wrap.querySelector(".ml-items"), ai = wrap.querySelector(".ml-ai"), tot = wrap.querySelector(".ml-tot");
    var b64 = null, th = null, busy = false, run = 0, tSel = t0;
    function close() { wrap.remove(); document.documentElement.classList.remove("ib-lock"); }
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-close]"), function (x) { x.addEventListener("click", close); });
    if (rec && rec.th) { pv.src = "data:image/jpeg;base64," + rec.th; pv.hidden = false; wrap.querySelector(".ibs-ph").hidden = true; }
    var big = wrap.querySelector(".ml-big"); if (big) big.addEventListener("click", function () { mlPhotoOpen(rec.id); });
    function nv(x) { return x === null || x === undefined || x === "" ? "" : String(Math.round(x * 10) / 10); }
    function addRow(x) {
      x = x || {};
      var el = document.createElement("div"); el.className = "ml-i";
      el.innerHTML = '<div class="ml-i1"><input class="ml-n" placeholder="음식 이름 (예: 현미밥)" maxlength="40" value="' + esc(x.n || "") + '"><button type="button" class="ml-rm" aria-label="빼기">×</button></div>' +
        (x.u ? '<small class="ml-u">' + esc(x.u) + '</small>' : '') +
        '<div class="ml-i2">' + [["g", "양 g"], ["c", "순탄수"], ["p", "단백질"], ["f", "지방"], ["k", "kcal"]].map(function (a) {
          return '<label><span>' + a[1] + '</span><input data-k="' + a[0] + '" inputmode="decimal" autocomplete="off" value="' + nv(x[a[0]]) + '"></label>'; }).join("") + '</div>';
      el._u = x.u || ""; el._b = x.g ? { g: x.g, c: x.c || 0, p: x.p || 0, f: x.f || 0, k: x.k || 0 } : null;
      box.appendChild(el);
    }
    function val(el, k) { var v = parseFloat(el.querySelector('[data-k="' + k + '"]').value); return isFinite(v) && v >= 0 ? v : null; }
    function rows() {
      return Array.prototype.map.call(box.children, function (el) {
        return { n: el.querySelector(".ml-n").value.trim(), g: val(el, "g"), u: el._u, c: val(el, "c"), p: val(el, "p"), f: val(el, "f"), k: val(el, "k") };
      }).filter(function (x) { return x.n; });
    }
    function total() {
      var T = mlSum([{ it: rows() }]);
      tot.innerHTML = '<b>합계 ' + Math.round(T.k).toLocaleString() + ' kcal</b><span>순탄수 ' + Math.round(T.c) + 'g · 단백질 ' + Math.round(T.p) + 'g · 지방 ' + Math.round(T.f) + 'g</span>';
    }
    box.addEventListener("input", function (e) {
      var el = e.target.closest(".ml-i"), k = e.target.getAttribute("data-k");
      if (el && k === "g") {   /* 양을 고치면 탄단지·칼로리도 같은 비율로 */
        var g = val(el, "g"), b = el._b;
        if (b && b.g > 0 && g !== null) ["c", "p", "f", "k"].forEach(function (q) { el.querySelector('[data-k="' + q + '"]').value = nv(b[q] * g / b.g); });
        if (el._u) { el._u = ""; var u = el.querySelector(".ml-u"); if (u) u.remove(); }
      } else if (el && k) {
        if (k !== "k") { var c = val(el, "c") || 0, p = val(el, "p") || 0, f = val(el, "f") || 0; el.querySelector('[data-k="k"]').value = nv(Math.round(c * 4 + p * 4 + f * 9)); }
        var g2 = val(el, "g"); el._b = g2 ? { g: g2, c: val(el, "c") || 0, p: val(el, "p") || 0, f: val(el, "f") || 0, k: val(el, "k") || 0 } : null;
      }
      total();
    });
    box.addEventListener("click", function (e) { if (e.target.classList.contains("ml-rm")) { e.target.closest(".ml-i").remove(); total(); } });
    wrap.querySelector(".ml-plus").addEventListener("click", function () { addRow(); var n = box.lastChild.querySelector(".ml-n"); if (n) n.focus(); });
    wrap.querySelector(".ml-seg").addEventListener("click", function (e) {
      var b = e.target.closest("[data-t]"); if (!b) return; tSel = b.getAttribute("data-t");
      Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle("on", x === b); });
    });
    (rec && rec.it || []).forEach(addRow); total();
    function aiSay(cls, txt) { ai.hidden = false; ai.className = "ml-ai " + cls; ai.textContent = txt; }
    function aiFill(a) {
      if (!a.items || !a.items.length) { aiSay("warn", (a.note || "음식을 못 알아봤어요") + " · 직접 적어 주세요"); if (!box.children.length) addRow(); return; }
      if (!rows().length) box.innerHTML = "";
      a.items.forEach(addRow); total();
      aiSay("ok", "사진을 읽어 채웠어요 · 양(g)이 다르면 고쳐 주세요 — 나머지는 같이 바뀌어요" + (a.note ? "  (" + a.note + ")" : ""));
    }
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      msg.textContent = ""; aiSay("wait", "사진 준비 중…");
      ibShrink(f, 1100).then(function (d) {
        b64 = d; pv.src = "data:image/jpeg;base64," + d; pv.hidden = false; wrap.querySelector(".ibs-ph").hidden = true;
        mlThumb(d).then(function (t) { th = t; });
        if (rows().length) { aiSay("ok", "사진을 바꿨어요 · 적어 둔 음식은 그대로예요"); return; }
        aiSay("wait", "사진 읽는 중… 음식과 양을 알아보고 있어요 (10초쯤)");
        var my = ++run;
        if (DEMO) { setTimeout(function () { if (my === run && wrap.isConnected) aiFill({ items: ML_SAMPLE, note: "단백질 넉넉한 한 끼" }); }, 900); return; }
        fetch(ATT_API, { method: "POST", body: JSON.stringify({ a: "meal_ai", m: SLUG, img: d, hint: wrap.querySelector("#mlMemo").value }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (my !== run || !wrap.isConnected) return;
            if (j && j.ok && j.ai) { aiFill(j.ai); return; }
            aiSay("warn", j && j.error === "limit" ? "오늘은 자동 읽기를 많이 썼어요 · 음식과 양을 직접 적어 주세요" : j && j.error === "nokey" ? "사진은 같이 저장돼요 · 음식과 양은 직접 적거나 비워 두면 선생님이 적어 드려요" : "사진을 못 읽었어요 · 음식과 양을 직접 적어 주세요");
            if (!box.children.length) addRow();
          })
          .catch(function () { if (my !== run || !wrap.isConnected) return; aiSay("warn", "사진을 못 읽었어요 · 음식과 양을 직접 적어 주세요"); if (!box.children.length) addRow(); });
      }).catch(function () { aiSay("warn", "사진을 못 열었어요 · 다른 사진으로 해 보세요"); });
    });
    function done(d, list, local) {
      if (list) { ML = list; ML_ERR = false; } else if (local) { ML = (ML || []).filter(function (r) { return r.id !== local.id; }); if (!local.del) ML.push(local); }
      delete ML_OLD[d]; ML_DAY = d === ymd(new Date()) ? null : d;
      close(); rerender();
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); if (busy) return;
      var it = rows(), d = wrap.querySelector("#mlDate").value, memo = wrap.querySelector("#mlMemo").value.trim(), cmEl = wrap.querySelector("#mlCm");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { msg.textContent = "먹은 날을 골라 주세요"; return; }
      if (!it.length && !b64 && !(rec && rec.ph)) { msg.textContent = "사진을 올리거나 음식 이름을 하나 적어 주세요"; return; }
      busy = true; form.classList.add("saving"); msg.className = "ibs-msg"; msg.textContent = "저장 중…";
      var body = { a: "meal_add", d: d, t: tSel, it: it, memo: memo, img: b64 || "", th: b64 ? th || "" : "" };
      if (rec) body.id = rec.id;
      if (COACH_MODE) { body.key = rtKey(); if (cmEl) body.cm = cmEl.value.trim(); }
      rtPost(body).then(function (j) {
        if (!j || !j.ok) throw new Error(j && j.error || "save");
        var T = mlSum([{ it: it }]);
        done(d, Array.isArray(j.meal) ? j.meal : null, { id: rec ? rec.id : "t" + Date.now(), d: d, t: tSel, it: it, k: T.k, ph: b64 || (rec && rec.ph) ? 1 : 0, th: b64 ? th || "" : (rec && rec.th || ""), at: rec ? rec.at : pad2(now.getHours()) + ":" + pad2(now.getMinutes()), by: rec ? rec.by : (COACH_MODE ? "c" : "m"), memo: memo, cm: cmEl ? cmEl.value.trim() : (rec && rec.cm || "") });
      }).catch(function () { busy = false; form.classList.remove("saving"); msg.textContent = "저장 못 했어요. " + rtNetMsg(); });
    });
    var del = wrap.querySelector(".ml-del");
    if (del) del.addEventListener("click", function () {
      if (busy) return; busy = true; msg.textContent = "지우는 중…";
      fetch(ATT_API + "?m=" + encodeURIComponent(SLUG) + "&a=meal_del&id=" + encodeURIComponent(rec.id), { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.ok) throw new Error("del"); done(rec.d, Array.isArray(j.meal) ? j.meal : null, { id: rec.id, del: 1 }); })
        .catch(function () { busy = false; msg.textContent = "못 지웠어요. " + rtNetMsg(); });
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-ml]"); if (!t) return;
    var a = t.getAttribute("data-ml").split(":");
    if (a[0] === "add") mlSheetOpen(null);
    else if (a[0] === "edit") { var d = ML_DAY || ymd(new Date()), r = (mlDayList(d) || []).filter(function (x) { return x.id === a[1]; })[0]; if (r) mlSheetOpen(r); }
    else if (a[0] === "day") {
      var cur = new Date((ML_DAY || ymd(new Date())) + "T00:00:00"); cur.setDate(cur.getDate() + (+a[1]));
      var nd = ymd(cur), td = ymd(new Date()); if (nd > td) return;
      ML_DAY = nd === td ? null : nd; rerender();
    }
  });
  /* ===== 식단 가이드 (2026-11-20 장동욱 "식단 항목에 탄단지 중요성·식이섬유 섭취 이유·끼니 거르면 안 되는 이유·식단의 중요성을 알기 쉽게, 전환칸 만들어서")
     식단 탭 전환 칸 '식단 가이드'(DB_TAB "guide") — 모든 회원에게 보임(data.js 필요 없음). CSS .dg-* */
  function dgView() {
    function li(a) { return a.map(function (x) { return '<li>' + x + '</li>'; }).join(""); }
    function hand(k) {   /* 손 어림 그림: fist 주먹 · palm 손바닥 · thumb 엄지 */
      var p = k === "fist" ? '<rect x="9" y="12" width="22" height="18" rx="7"/><path d="M14 12v-2a3 3 0 0 1 6 0v2M20 12v-3a3 3 0 0 1 6 0v3" />'
        : k === "palm" ? '<rect x="9" y="13" width="20" height="20" rx="6"/><path d="M12 13V6M17 13V4M22 13V5M27 14V8M29 22l4-5"/>'
        : '<rect x="14" y="6" width="11" height="26" rx="5.5"/><path d="M15 13h9"/>';
      return '<svg class="dg-hand" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
    }
    function mac(c, nm, en, role, does, low, good, bad, k, amt) {
      return '<div class="dg-mac ' + c + '"><div class="dg-mh"><span class="dg-dot"></span><b>' + nm + '</b><i>' + en + '</i><em>' + role + '</em></div>' +
        '<ul class="dg-ul">' + li(does) + '</ul>' +
        '<div class="dg-low"><small>부족하면</small><p>' + low + '</p></div>' +
        '<div class="dg-food"><span class="ok">추천</span>' + good + '</div>' +
        (bad ? '<div class="dg-food"><span class="no">줄이기</span>' + bad + '</div>' : '') +
        '<div class="dg-amt">' + hand(k) + '<div><small>한 끼 어림</small><b>' + amt + '</b></div></div></div>';
    }
    var h = '<div class="dg">' +
      '<div class="dg-hero"><small>MEAL GUIDE · 식단 가이드</small><h2>운동은 자극,<br>몸은 음식이 만들어요</h2>' +
      '<p>운동을 아무리 열심히 해도 먹는 게 그대로면 몸은 잘 안 바뀌어요. 꼭 알아둘 기본만 쉽게 모았어요.</p></div>';

    h += '<section>' + head("01", "식단이 왜 중요할까?", "") +
      '<div class="dg-why">' +
      '<div><span>🧱</span><b>근육은 재료가 있어야 자라요</b><p>운동은 근육에 작은 상처를 내는 일, 회복시키고 키우는 재료는 음식이에요.</p></div>' +
      '<div><span>⚖️</span><b>체중은 먹는 양이 정해요</b><p>운동 1시간에 약 300~500kcal. 빵 하나, 달달한 라떼 한 잔이면 금방 다시 채워져요.</p></div>' +
      '<div><span>🔋</span><b>컨디션·회복이 달라져요</b><p>잘 먹어야 다음 운동 때 힘이 나고, 피로·잠·기분까지 좋아져요.</p></div>' +
      '</div><div class="dg-ratio"><span class="a">운동 3</span><span class="b">식단 7 · 몸 만들기는 식단이 7할</span></div></section>';

    h += '<section>' + head("02", "탄·단·지, 셋 다 필요해요", "") +
      '<p class="dg-lead">하나라도 빼면 몸이 티를 내요</p><div class="dg-kcal"><span class="c">탄수화물 1g = 4kcal</span><span class="p">단백질 1g = 4kcal</span><span class="f">지방 1g = 9kcal</span></div><div class="dg-macs">' +
      mac("c", "탄수화물", "CARB", "몸의 연료", ["운동할 힘과 뇌가 쓰는 에너지", "운동 전·후에 먹으면 힘이 나고 회복이 빨라요"],
        "힘이 빠지고 집중이 안 돼요. 단 게 당겨서 폭식하기 쉽고, 몸이 근육을 연료로 쓰기도 해요.",
        "현미·잡곡밥, 고구마, 감자, 오트밀, 바나나", "과자, 빵, 떡, 단 음료", "fist", "주먹 1개 (밥 반 공기~2/3공기)") +
      mac("p", "단백질", "PROTEIN", "근육의 벽돌", ["운동으로 생긴 근육 상처를 고치고 키워요", "배가 오래 불러서 군것질이 줄어요"],
        "근육이 빠지고 회복이 느려요. 금방 배고프고 운동해도 몸이 잘 안 바뀌어요.",
        "닭가슴살, 계란, 두부, 생선, 소고기 살코기, 그릭요거트", "", "palm", "손바닥 1장 (두께까지) · 끼니마다 나눠서") +
      mac("f", "지방", "FAT", "몸 관리 담당", ["호르몬을 만들고 비타민(A·D·E·K) 흡수를 도와요", "적게 먹어도 칼로리가 커요 — 양 조절이 핵심"],
        "피부가 푸석해지고 호르몬 균형이 흔들려요. 여성은 생리 주기가 흐트러질 수 있어요.",
        "견과류, 올리브유, 아보카도, 연어·고등어, 계란 노른자", "튀김, 가공육(햄·소시지), 과자", "thumb", "엄지 1개 (견과류 한 줌 정도)") +
      '</div></section>';

    h += '<section>' + head("03", "식이섬유, 왜 챙겨야 할까?", "") +
      '<div class="dg-fib">' +
      '<div><span>😌</span><b>배가 오래 불러요</b><p>위에 오래 머물러서 덜 먹게 돼요.</p></div>' +
      '<div><span>📉</span><b>혈당이 천천히 올라요</b><p>탄수화물 흡수를 늦춰서 식후 졸림·단 게 당기는 게 줄어요.</p></div>' +
      '<div><span>🌿</span><b>장이 편해져요</b><p>장 속 좋은 균의 먹이가 되고 변비를 막아요. 단백질을 많이 먹을수록 더 중요해요.</p></div>' +
      '</div><div class="dg-tip"><b>이렇게 먹어요</b><ul class="dg-ul">' + li([
        "<b>채소 → 단백질 → 탄수화물</b> 순서로 먹기",
        "매 끼 채소 <b>두 주먹</b> (하루 식이섬유 약 25g)",
        "채소·버섯·해조류·현미·귀리·콩·사과(껍질째)",
        "물을 같이 충분히 — 섬유질은 물이 있어야 제 역할을 해요"]) + '</ul></div></section>';

    h += '<section>' + head("04", "끼니를 거르면 안 되는 이유", "") +
      '<p class="dg-lead">굶으면 빠질 것 같지만 오히려 반대예요</p><ol class="dg-skip">' + li([
        "<b>다음 끼니에 폭식해요</b><p>너무 배고프면 빨리, 많이, 단 것부터 먹게 돼요.</p>",
        "<b>근육이 빠져요</b><p>단백질이 오래 안 들어오면 몸이 근육을 에너지로 꺼내 써요.</p>",
        "<b>혈당이 롤러코스터를 타요</b><p>확 떨어졌다 확 올라가면 피곤하고 졸리고, 지방으로 쌓이기 쉬워요.</p>",
        "<b>운동할 힘이 없어요</b><p>어지럽고 무게가 안 올라가요. 운동 효과도 떨어져요.</p>",
        "<b>몸이 아끼는 모드가 돼요</b><p>적게 먹는 날이 이어지면 몸이 에너지를 덜 쓰려고 해요.</p>"]) + '</ol>' +
      '<div class="dg-tip"><b>바쁠 땐 간단하게라도</b><div class="dg-chips"><span>삶은 계란 2개 + 바나나</span><span>그릭요거트 + 견과류</span><span>단백질 쉐이크 + 고구마</span><span>편의점 닭가슴살 + 주먹밥</span></div></div></section>';

    /* 05 치팅 (2026-11-20 장동욱 "치팅 설명 추가" → "너무 길다, 압축 · 한 달에 1번 추천 · 치팅은 전략이다 강조" → "플랜카드 없애고 다른 항목처럼 이모티콘, 부연설명 약간 더") */
    h += '<section>' + head("05", "치팅은 전략이다", "한 달에 1번, 계획해서") +
      '<p class="dg-lead">참다 터지는 게 아니라, 미리 계획해서 먹는 한 끼예요</p>' +
      '<div class="dg-cv"><div class="ok"><small>추천</small><b>치팅밀</b><i>한 끼만</i><p>스트레스는 풀고, 식단은 그대로 이어가요.</p></div>' +
      '<div class="no"><small>비추천</small><b>치팅데이</b><i>하루 종일</i><p>하루 폭식이면 한 달 동안 아낀 칼로리가 다 채워져요.</p></div></div>' +
      '<div class="dg-why">' +
      '<div><span>🗓️</span><b>한 달에 1번, 날짜를 정해요</b><p>"이날은 먹는다"가 있으면 남은 날 식단이 훨씬 버티기 쉬워요. 갑자기 먹으면 치팅이 아니라 폭식이에요.</p></div>' +
      '<div><span>💪</span><b>운동한 날, 운동 끝나고</b><p>하체·등처럼 큰 운동 뒤에 먹으면 근육에 에너지가 다시 채워져서 다음 운동 때 힘이 나요.</p></div>' +
      '<div><span>🍖</span><b>단백질부터, 배부르면 멈춰요</b><p>고기 먼저 먹으면 덜 먹게 돼요. 배 터질 때까지가 아니라 맛있게 배부를 때까지만.</p></div>' +
      '<div><span>🍺</span><b>술은 피해요</b><p>술은 칼로리도 크고 안주까지 늘어나요. 근육 회복도 늦어져요.</p></div>' +
      '</div>' +
      '<div class="dg-scale"><span>⚖️</span><div><b>다음 날 +1~2kg은 대부분 물이에요</b><p>짠 음식·탄수화물이 몸에 물을 붙잡아서 그래요. 살(지방) 1kg이 찌려면 약 7,000kcal를 더 먹어야 해서 한 끼로는 어려워요. 굶지 말고 원래 식단 + 물 많이 → 2~3일이면 빠져요.</p></div></div></section>';

    h += '<section>' + head("06", "오늘부터 이것만", "다 못 해도 하나씩") +
      '<ul class="dg-check">' + li([
        "끼니마다 단백질 <b>손바닥 1장</b>", "채소는 매 끼 <b>두 주먹</b>, 먼저 먹기", "탄수화물은 <b>운동 전·후</b>에 챙기기",
        "물 하루 <b>1.5~2L</b>", "끼니 거르지 말고 <b>간단하게라도</b>", "치팅은 <b>한 달에 1번</b>, 미리 정해서", "한 끼 많이 먹었으면 <b>다음 끼니는 원래대로</b> — 굶어서 메우지 않기"]) + '</ul>' +
      '<button type="button" class="dg-go" data-db="tab:my">내 식단 짜러 가기 ›</button></section></div>';
    return h;
  }
  /* ===== 영양제 가이드 (2026-11-20 장동욱 "영양제 가이드도 — 먹어야 하는 이유·중요 영양제 설명 및 추천·남성 여성별 추천 조합, 알기 쉽게")
     '식단 가이드' 칸 안 작은 전환 칸 [식단 기본 | 영양제] (DG_SUB "supp", 바로 여는 주소 #diet-supp). 남녀 조합은 회원 성별로 먼저 열림(SP_SEX). CSS .sp-* */
  var DG_SUB = null, SP_SEX = null;
  function dgSubSeg() {
    var s = DG_SUB || "food";
    function b(id, l) { return '<button type="button" class="' + (s === id ? "on" : "") + '" data-dg="sub:' + id + '">' + l + '</button>'; }
    return '<div class="dg-sub">' + b("food", "🍚 식단 기본") + b("supp", "💊 영양제") + '</div>';
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-dg]"); if (!t) return;
    var a = t.getAttribute("data-dg").split(":");
    if (a[0] === "sub") { DG_SUB = a[1]; rerender(); window.scrollTo(0, 0); }
    else if (a[0] === "sex") { SP_SEX = a[1]; rerender(); }
  });
  function spView() {
    function li(a) { return a.map(function (x) { return '<li>' + x + '</li>'; }).join(""); }
    function card(ic, nm, tag, what, who, when, amt, warn) {
      return '<div class="sp-card"><div class="sp-h"><span class="sp-ic">' + ic + '</span><div><b>' + nm + '</b><em>' + tag + '</em></div></div>' +
        '<p class="sp-what">' + what + '</p><dl class="sp-dl">' +
        '<dt>이런 분</dt><dd>' + who + '</dd><dt>언제</dt><dd>' + when + '</dd><dt>하루 양</dt><dd>' + amt + '</dd></dl>' +
        (warn ? '<p class="sp-warn">⚠️ ' + warn + '</p>' : '') + '</div>';
    }
    var sx = SP_SEX || (M.sex === "F" ? "F" : "M");
    var h = '<div class="dg">' +
      '<div class="dg-hero sp-hero"><small>SUPPLEMENT GUIDE · 영양제 가이드</small><h2>영양제는 식단의<br>빈칸을 채우는 것</h2>' +
      '<p>밥 대신 먹는 게 아니라, 식단으로 채우기 힘든 부분만 보충해요. 꼭 필요한 것만 쉽게 정리했어요.</p></div>';

    h += '<section>' + head("01", "영양제, 왜 먹을까?", "") +
      '<div class="dg-why">' +
      '<div><span>☀️</span><b>햇빛을 잘 못 봐요</b><p>실내 생활이 많으면 비타민D가 거의 다 부족해요. 음식만으로는 채우기 어려워요.</p></div>' +
      '<div><span>🐟</span><b>생선을 자주 못 먹어요</b><p>오메가3는 등푸른 생선을 주 2~3번 먹어야 채워져요.</p></div>' +
      '<div><span>💦</span><b>운동하면 더 필요해요</b><p>땀으로 미네랄이 빠지고, 근육 회복에 쓰이는 영양소가 늘어나요.</p></div>' +
      '<div><span>🥗</span><b>다이어트 중엔 모자라요</b><p>먹는 양을 줄이면 비타민·미네랄도 같이 줄어요.</p></div>' +
      '</div><div class="sp-pyr"><small>순서가 중요해요</small>' +
      '<div class="l1">① 식단</div><div class="l2">② 잠</div><div class="l3">③ 운동</div><div class="l4">④ 영양제</div>' +
      '<p>밑이 튼튼해야 위가 효과 있어요. 영양제는 맨 마지막 한 칸!</p></div></section>';

    h += '<section>' + head("02", "꼭 알아둘 영양제", "기본 4 + 운동용 2") + '<div class="sp-cards">' +
      '<div class="sp-grp">기본 — 누구나</div>' +
      card("🌈", "종합비타민", "몸 전체 기본기", "여러 비타민·미네랄을 한 번에. 식단 빈칸을 넓게 메워요.",
        "식단이 들쭉날쭉하거나 다이어트 중인 분", "아침 식사 직후", "제품에 적힌 1회 양 (보통 1~2알)", "다른 영양제와 같은 성분이 겹치지 않는지 확인") +
      card("☀️", "비타민D", "뼈·근육·면역", "뼈를 튼튼하게 하고 근력과 면역에 도움. 한국인 대부분이 부족해요.",
        "실내 생활이 많은 분 거의 모두", "식사와 함께 (기름 있는 음식과 흡수 ↑)", "1,000~2,000IU", "많이 먹는다고 좋지 않아요 — 하루 4,000IU 넘기지 않기") +
      card("🐟", "오메가3", "혈관·염증 관리", "혈관 건강을 돕고 운동 후 뻐근함·염증 관리에 도움.",
        "생선을 주 2번 이상 못 먹는 분", "식사와 함께 (비린 트림이 줄어요)", "EPA+DHA 합쳐서 500~1,000mg", "피를 묽게 하는 약을 먹고 있다면 먼저 의사·약사와 상의") +
      card("🌙", "마그네슘", "근육 이완·잠", "근육 경련·쥐 나는 것을 줄이고 긴장을 풀어 잠에 도움.",
        "운동량 많은 분, 잠을 설치거나 눈 떨림이 있는 분", "자기 전", "200~350mg", "많이 먹으면 설사할 수 있어요") +
      '<div class="sp-grp">운동용 — 몸 만들 때</div>' +
      card("🥤", "단백질 보충제", "근육 재료", "끼니로 단백질이 모자랄 때 간편하게 채워요. 음식의 일종이에요.",
        "식사로 단백질을 다 못 채우는 분", "운동 후 또는 단백질이 부족한 끼니", "1스쿱 (단백질 약 20~25g)", "하루 단백질은 식사가 먼저, 보충제는 모자란 만큼만") +
      card("⚡", "크레아틴", "힘·근력 UP", "짧고 강한 힘을 내는 연료. 운동 영양제 중 효과가 가장 잘 알려진 편이에요.",
        "무게를 올리고 싶은 분 (남녀 모두)", "아무 때나 매일 (운동 후 단백질과 같이 편하게)", "3~5g", "물을 평소보다 더 마시기 · 신장 질환이 있으면 먹지 않기") +
      '<div class="sp-grp">필요할 때만</div>' +
      '<div class="sp-mini">' +
      '<div><b>🦠 유산균</b><p>변비·장이 예민할 때. 아침 공복 또는 제품 안내대로.</p></div>' +
      '<div><b>🩸 철분</b><p>여성 빈혈·생리 때 피로. <u>검사로 부족할 때만</u>, 칼슘과 떨어뜨려 먹기.</p></div>' +
      '<div><b>🦴 칼슘</b><p>우유·멸치를 잘 안 먹을 때. 비타민D와 같이, 철분과는 따로.</p></div>' +
      '<div><b>🍊 비타민C</b><p>과일·채소를 적게 먹을 때. 철분 흡수도 도와요.</p></div>' +
      '</div></div></section>';

    function combo(nm, desc, items) {
      return '<div class="sp-combo"><b>' + nm + '</b><p>' + desc + '</p><div class="sp-pills">' + items.map(function (x) { return '<span>' + x + '</span>'; }).join('<i>+</i>') + '</div></div>';
    }
    h += '<section>' + head("03", "남녀별 추천 조합", "") +
      '<div class="sp-sex"><button type="button" class="' + (sx === "M" ? "on" : "") + '" data-dg="sex:M">🙋‍♂️ 남성</button><button type="button" class="' + (sx === "F" ? "on" : "") + '" data-dg="sex:F">🙋‍♀️ 여성</button></div>' +
      '<div class="sp-combos">' + (sx === "M" ?
        combo("⭐ 기본 조합", "처음이라면 이것부터", ["종합비타민", "비타민D", "오메가3"]) +
        combo("💪 근육 키우기", "기본 조합에 더해서", ["단백질 보충제", "크레아틴"]) +
        combo("🔥 다이어트 중", "적게 먹는 동안 빈칸 채우기", ["종합비타민", "비타민D", "단백질 보충제"]) +
        combo("😴 피로·잠·근육 뭉침", "운동량이 많을 때", ["마그네슘", "오메가3"])
      :
        combo("⭐ 기본 조합", "처음이라면 이것부터", ["종합비타민", "비타민D", "오메가3"]) +
        combo("🍑 탄력·근력 키우기", "기본 조합에 더해서 — 크레아틴은 여성도 OK", ["단백질 보충제", "크레아틴"]) +
        combo("🔥 다이어트 중", "적게 먹는 동안 빈칸 채우기 + 장 관리", ["종합비타민", "유산균", "단백질 보충제"]) +
        combo("🩸 생리 때 피로·어지러움", "검사로 부족하다고 나왔을 때", ["철분", "비타민C"]) +
        combo("🦴 뼈 건강", "유제품을 잘 안 먹는다면", ["칼슘", "비타민D", "마그네슘"])
      ) + '</div></section>';

    h += '<section>' + head("04", "하루에 이렇게 먹어요", "") + '<div class="sp-time">' +
      '<div><span>🌅</span><b>아침 식사 후</b><p>종합비타민 · 비타민D · 오메가3' + (sx === "F" ? ' · (유산균은 공복)' : '') + '</p></div>' +
      '<div><span>🏋️</span><b>운동 후</b><p>단백질 보충제 + 크레아틴</p></div>' +
      '<div><span>🌙</span><b>자기 전</b><p>마그네슘' + (sx === "F" ? ' · 칼슘 (철분과는 시간 띄우기)' : '') + '</p></div>' +
      '</div><div class="dg-tip"><b>잘 맞는 짝 · 떨어뜨릴 짝</b><ul class="dg-ul">' + li([
        "비타민D·오메가3는 <b>밥과 함께</b> — 기름이 있어야 흡수돼요",
        "철분 + 비타민C는 <b>같이</b>, 철분 + 칼슘·커피·차는 <b>2시간 떨어뜨리기</b>",
        "잊지 않는 게 제일 중요 — <b>매일 같은 시간</b>에"]) + '</ul></div></section>';

    h += '<section>' + head("05", "꼭 지킬 것", "") + '<ul class="dg-check sp-check">' + li([
      "<b>많이 먹는다고 더 좋지 않아요</b> — 비타민 A·D·E·K는 몸에 쌓여요",
      "여러 제품을 먹을 땐 <b>같은 성분이 겹치는지</b> 라벨 확인",
      "<b>약을 먹는 중이거나 질환·임신·수유 중</b>이면 먼저 의사·약사와 상의",
      "철분은 <b>검사 후에</b> — 모자라지 않은데 먹으면 오히려 탈이 나요",
      "식약처 <b>'건강기능식품'</b> 마크 있는 제품 고르기",
      "영양제보다 <b>식단·잠·운동</b>이 먼저예요"]) + '</ul>' +
      '<p class="sp-note">이 내용은 일반적인 안내예요. 몸 상태에 맞는 정확한 양은 의사·약사와 상의하세요.</p></section></div>';
    return h;
  }
  function renderDiet() {
    var D = M.diet, has = D && typeof D === "object";
    if (V3 && !DB_TAB && ML_ON) DB_TAB = "log";   /* 새 디자인 v3: 식단 탭은 오늘 먹은 기록부터 */
    var tab = DB_TAB || (has ? "coach" : "my");
    if ((tab === "log" && !ML_ON) || (tab === "coach" && !has)) tab = has ? "coach" : "my";
    function sb(id, l) { return '<button type="button" class="' + (tab === id ? "on" : "") + '" data-db="tab:' + id + '">' + l + '</button>'; }
    var nb = 2 + (has ? 1 : 0) + (ML_ON ? 1 : 0);
    var seg = '<div class="db-tabs' + (nb > 3 ? ' n4' : '') + '">' + (has ? sb("coach", nb > 3 ? "선생님 식단" : "선생님 식단표") : "") + sb("my", "내 식단 짜기") + (ML_ON ? sb("log", "식단 기록") : "") + sb("guide", "식단 가이드") + '</div>';
    return '<div class="g5 g5d">' + seg + (tab === "guide" ? dgSubSeg() + (DG_SUB === "supp" ? spView() : dgView()) + remember() : tab === "log" ? mlView() + remember() : tab === "my" ? dbBuilder() + remember() : renderDietCoach()) + '</div>';
  }
  function renderDietCoach() {
    var D = M.diet;
    if (!D || typeof D === "string") {
      var h = '<section>' + head("", "식단표", "");
      if (!D) {
        h += '<div class="panel empty"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25" fill="var(--tint)"/><circle cx="27" cy="29" r="12" fill="#fff" stroke="var(--primary)" stroke-width="3"/><path d="M12 14v12M15 14v12M12 20h3M41 14c-3 2-3 8 0 10v12" stroke="var(--primary)" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>' +
          '<h3>식단표 준비 중이에요</h3><p>선생님이 회원님 식단을 짜면 여기에 올려드릴게요</p></div>';
      } else h += D;
      return h + '</section>' + remember();
    }
    var who = D.member || M.name;
    /* 2026-12-11 개편 시안 적용 7단계: 검은 히어로 → 작은 설명 위 큰 제목 + 흰 카드 '오늘의 한 줄'(식단 규칙 번호 줄) · 칸 번호 뺌 · 끼니는 흰 카드에 음식 한 줄씩 */
    var h = g5Top(D.title, [D.meals ? '하루 ' + D.meals.length + '끼' : '', D.updated ? D.updated + ' 업데이트' : ''].filter(Boolean).join(' · ')) +
      g5Key("오늘의 한 줄", D.key_point, ((D.rules || []).length ? '<small class="g5-lab">식단 규칙</small><ol class="g5-num g5-rules">' + D.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ol>' : '') +
        (D.rules_note ? '<p class="g5-sub">' + esc(D.rules_note) + '</p>' : ''));
    if (D.stats) h += '<div class="dt-stats">' + D.stats.map(function (s) {
      return '<div><small>' + esc(s.label) + '</small><b>' + esc(s.value) + '</b><i>' + esc(s.unit) + '</i></div>';
    }).join("") + '</div>';

    var n = 0;
    function no() { n++; return ""; }   /* 2026-12-11 칸 번호 뺌 */
    if (D.formula) {
      h += '<section>' + head(no(), "한 끼는 이렇게", "아침·저녁은 이 공식대로 차려요") + '<div class="dt-formula">' +
        D.formula.map(function (f, i) {
          return (i ? '<span class="op">+</span>' : '') + '<div class="fm">' + foodImg(f.icon, "fm-img") + '<div><b>' + esc(f.title) + '</b><i>' + esc(f.sub) + '</i></div></div>';
        }).join("") + '<span class="op eq">=</span><div class="fm res"><b>' + esc(D.formula_result.title) + '</b><i>' + esc(D.formula_result.sub) + '</i></div></div></section>';
    }
    function foods(list, gold) {
      return '<div class="food-grid">' + list.map(function (f) {
        return '<div class="food">' + foodImg(f.icon) + '<b>' + esc(f.name) + '</b><span class="pill">' + esc(f.amount) + '</span></div>';
      }).join("") + (gold ? '<div class="food gold"><span class="g1">1종</span><b>한 끼에 딱 1종만</b><i>끼니마다 바꿔도 OK</i></div>' : '') + '</div>';
    }
    /* 끼니별로 정해진 식단 (2026-11-05 이지환님): meals[{no, name?, tag?, note?, options[{label?, foods[{icon,name,amount?}]}]}] */
    if (D.meals) h += '<section>' + head(no(), D.meals_title || "하루 " + D.meals.length + "끼", D.meals_sub || "'또는'은 둘 중 하나만 골라요") + '<div class="mp-list g5-mp">' +
      D.meals.map(function (ml) {
        return '<div class="mp' + (ml.tag ? ' hl' : '') + '"><div class="mp-h"><span class="mp-no">' + esc(ml.no) + '</span>' + (ml.name ? '<b>' + esc(ml.name) + '</b>' : '') +
          (ml.tag ? '<span class="mp-tag">' + esc(ml.tag) + '</span>' : '') + '</div>' +
          ml.options.map(function (op, i) {
            return (i ? '<div class="mp-or"><span>또는</span></div>' : '') + '<div class="mp-opt">' + (op.label ? '<small>' + esc(op.label) + '</small>' : '') +
              '<div class="mp-foods">' + op.foods.map(function (f) {
                return '<div class="mp-f">' + foodImg(f.icon, "mp-img") + '<b>' + esc(f.name) + '</b>' + (f.amount ? '<span class="pill">' + esc(f.amount) + '</span>' : '') + '</div>';
              }).join("") + '</div></div>';
          }).join("") + (ml.note ? '<p class="mp-note">' + esc(ml.note) + '</p>' : '') + '</div>';
      }).join("") + '</div></section>';
    if (D.carbs) h += '<section>' + head(no(), "탄수화물 고르기", "이 중 1종만, 적힌 양만큼") + foods(D.carbs) + '</section>';
    if (D.prots) h += '<section>' + head(no(), "단백질 고르기", "이 중 1종만, 적힌 양만큼") + foods(D.prots, true) + '</section>';
    if (D.day) h += '<section>' + head(no(), "하루는 이렇게", D.day_sub || "") + '<div class="meal-grid">' + D.day.map(function (d) {
      return '<div class="meal"><div class="meal-h">' + foodImg(d.icon, "meal-ic") + '<b>' + esc(d.name) + '</b></div><p>' + esc(d.line1) + '</p>' +
        '<i>' + esc(d.line2) + '</i>' + (d.line3 ? '<i>' + esc(d.line3) + '</i>' : '') + '</div>';
    }).join("") + '</div></section>';
    if (D.lunch_do) h += '<section>' + head(no(), "점심 일반식 가이드", "회사 밥·외식은 이렇게 골라요") + '<div class="ox">' +
      '<div class="oxbox o"><h3><svg class="mark" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" stroke-width="3.2"/></svg>이렇게 고르세요</h3><ul>' +
      D.lunch_do.map(function (t) { return '<li>' + CHECK + esc(t) + '</li>'; }).join("") + '</ul></div>' +
      '<div class="oxbox x"><h3><svg class="mark" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 3.5l13 13M16.5 3.5l-13 13" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>이건 피하세요</h3><ul>' +
      D.lunch_dont.map(function (t) { return '<li>' + XIC + esc(t) + '</li>'; }).join("") + '</ul></div></div></section>';
    if (D.extras) h += '<section>' + head(no(), "같이 먹어도 OK", "이건 더해도 괜찮아요") + '<div class="extra-list">' + D.extras.map(function (x) {
      return '<div class="extra">' + foodImg(x.icon, "ex-img") + '<div><div class="extra-h"><b>' + esc(x.name) + '</b><span class="pill">' + esc(x.tag) + '</span></div>' +
        x.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join("") + '</div></div>';
    }).join("") + '</div></section>';
    if (D.notes) h += '<section>' + head(no(), D.notes_title || "참고사항", D.notes_sub || "") + '<div class="dnotes">' + D.notes.map(function (s, i) {
      return (i ? '<span class="arr" aria-hidden="true">›</span>' : '') + '<div class="dnote"><div class="dn-h">' + foodImg(s.icon, "dn-ic") + '<small>STEP</small><b>0' + (i + 1) + '</b></div>' +
        '<h3>' + esc(s.title) + '</h3><span class="dchip">' + esc(s.chip) + '</span><p>' + esc(s.desc) + '</p></div>';
    }).join("") + '</div></section>';
    if (D.safety) h += '<div class="dsafety">' + XIC + '<b>잠깐!</b><span>' + esc(D.safety) + '</span></div>';
    return h + remember();
  }


  /* 배지·칩 글자 높낮이 자동 보정: 실제로 쓰인 글꼴의 글자 모양을 재서 상자 가운데로 옮김 */
  var ALIGN_SEL = ".jno, .ex-no, .mini .n, .today-ic > span, .today-day, .num, .tagc, .jb, .breath, .btn, .mchip, .jfocus li, .chip, .loop, .main-badge, .day-tile b, .tag, .oxbox h3";
  var mctx = null;
  function alignText(root) {
    try {
      mctx = mctx || document.createElement("canvas").getContext("2d");
      if (!mctx || !("actualBoundingBoxAscent" in mctx.measureText("1"))) return;
      /* 2027-01-02 최적화: 글자마다 쓰고-재고를 되풀이해 화면 배치를 수십 번 다시 했음 → 모두 쓰기 → 모두 재기 → 모두 고치기. 결과는 같음 */
      var A = [];
      Array.prototype.forEach.call((root || document).querySelectorAll(ALIGN_SEL), function (el) {
        var sp = null;
        for (var n = el.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 1 && n.classList.contains("tfix")) { sp = n; break; }
          if (n.nodeType === 3 && n.textContent.trim()) {
            sp = document.createElement("span"); sp.className = "tfix";
            el.insertBefore(sp, n); sp.appendChild(n); break;
          }
        }
        if (!sp) return;
        sp.style.top = "0px";
        var txt = sp.textContent.trim(), probe = document.createElement("span");
        probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        sp.insertBefore(probe, sp.firstChild);
        A.push({ el: el, sp: sp, t: txt, p: probe });
      });
      A.forEach(function (o) {
        var cs = getComputedStyle(o.sp); o.b = o.p.getBoundingClientRect().top;
        mctx.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; o.m = mctx.measureText(o.t);
      });
      A.forEach(function (o) { o.sp.removeChild(o.p); });
      A.forEach(function (o) { o.r = o.el.getBoundingClientRect(); });
      A.forEach(function (o) {
        if (!o.r.height) return;
        var off = o.b + (o.m.actualBoundingBoxDescent - o.m.actualBoundingBoxAscent) / 2 - (o.r.top + o.r.height / 2);
        if (Math.abs(off) > 0.3 && Math.abs(off) < 6) o.sp.style.top = (-Math.round(off * 2) / 2) + "px";
      });
    } catch (e) {}
  }

