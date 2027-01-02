/* JANG KAREDO 회원 홈페이지 — window.MEMBER(data.js)를 읽어 화면을 그림 */
(function () {
  "use strict";
  var M = window.MEMBER;
  if (!M) return;
  /* 2026-11-19 PT 안내서 "체험 폰"(?demo&try — 안내서 안 iframe): 상담 손님이 실제 화면을 눌러 봐도
     회원님 기록이 바뀌지 않게 — 이 기기 저장은 메모리에만, 창고에는 읽기만 (쓰기·올리기는 막고 ok로 대답) */
  var TRY = /[?&]demo\b/.test(location.search) && /[?&]try\b/.test(location.search);
  var localStorage = window.localStorage, fetch = function () { return window.fetch.apply(window, arguments); };
  if (TRY) {
    var trMem = { "ptnote:theme": "light", "ptnote:tour": "done" };
    localStorage = {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(trMem, k) ? trMem[k] : null; },
      setItem: function (k, v) { trMem[k] = String(v); },
      removeItem: function (k) { delete trMem[k]; },
      key: function (i) { return Object.keys(trMem)[i] || null; },
      clear: function () { trMem = {}; }
    };
    fetch = function (u, o) {
      var q = String(u), w = (o && o.method && o.method !== "GET") || (/[?&]a=/.test(q) && !/[?&]a=(inbody|inbody_img|meal|meal_img)(&|$)/.test(q));
      if (w) return Promise.resolve({ ok: true, json: function () { return Promise.resolve({ ok: true }); }, text: function () { return Promise.resolve("{}"); } });
      return window.fetch.apply(window, arguments);
    };
  }
  var SCRIPT = document.currentScript;
  var BASE = SCRIPT ? SCRIPT.src.replace(/app\.js(\?.*)?$/, "") : "../../assets/";
  var THEME = M.sex === "F" ? "F" : "M";
  /* 사이트 기본 정보 (assets/site.js — 없으면 아래 기본값) */
  var SITE = window.SITE || {};
  /* 2026-12-26 새 디자인 v3 — 주소 ?v3 로 이 폰만 켬(?v3=0 끔), 전체는 site.js v3: true. 화면은 06-v3-home.js, 꾸미기는 assets/v3.css */
  var V3 = !TRY && (function () {
    try { var q = /[?&]v3(?:=(\w*))?(?:&|$)/.exec(location.search); if (q) { localStorage.setItem("ptnote:v3", q[1] === "0" ? "0" : "1"); } var s = localStorage.getItem("ptnote:v3"); return s === "0" ? false : !!SITE.v3 || s === "1"; } catch (e) { return !!SITE.v3; }
  })();
  if (V3) { document.documentElement.classList.add("v3"); (function () { if (document.querySelector('link[href*="/v3.css"]')) return;   /* 2027-01-02부터 html에 이미 있음(늦게 입혀지는 것 방지) */ var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "v3.css" + (/\?.*$/.exec(SCRIPT ? SCRIPT.src : "") || [""])[0]; document.head.appendChild(l); })(); }
  var TRN = SITE.trainer || "장동욱", BRAND = SITE.brand || "JANG KAREDO", BRANCH = SITE.branch || "PT노트", BRN = BRAND + (BRANCH ? " " + BRANCH : "");
  /* 루틴 고치기 (2026-11-10): 선생님이 폰에서 고친 루틴은 출석 창고(시트 "루틴")에 저장되고,
     회원 휴대폰에는 ptnote:<주소>:routine 으로 기억해 둠 → 열자마자 고친 루틴으로 보임.
     기준(base) = data.js 루틴의 version|updated. data.js 루틴이 새로 올라오면(기준이 달라지면) data.js가 이김 */
  var RT_SLUG = window.ATT_SLUG || (location.pathname.match(/\/m\/([^\/]+)\//) || [, M.name])[1];
  var RT_LS = "ptnote:" + RT_SLUG + ":routine";
  /* 2027-01-02 장동욱 "0.1초 만에 반응하게 최적화": 화면 한 번 그리는 동안(같은 순간) 똑같은 계산(배지·연말결산)은 한 번만. rMemoOn()부터 rMemoOff()까지, 오류가 나도 그 순간이 끝나면 저절로 꺼짐 */
  var RMEMO = null;
  function rMemoOn() { var m = RMEMO = {}; if (window.Promise) Promise.resolve().then(function () { if (RMEMO === m) RMEMO = null; }); }
  function rMemoOff() { RMEMO = null; }
  function rMemo(k, f) { return !RMEMO ? f() : k in RMEMO ? RMEMO[k] : (RMEMO[k] = f()); }
  function rtBase(r) { return r ? String(r.version || "") + "|" + String(r.updated || "") : ""; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  var RT_ORIG = clone(M.routine || null), RT_BASE = rtBase(M.routine), NT_ORIG = (M.notices || []).slice();
  var RT_REC = null;   /* 지금 쓰고 있는 '폰에서 고친 루틴' 기록 {base, routine, notice?, at} */
  /* 전체 공지 (2026-11-11): 선생님 페이지에서 쓴 공지 — 출석 창고 "전체공지" 탭 → 모든 회원 노트 공지에 같이 나옴. 휴대폰엔 ptnote:bn */
  var BN = [];
  try { BN = JSON.parse(localStorage.getItem("ptnote:bn") || "[]") || []; } catch (e) { BN = []; }
  /* 업데이트 소식 데이터 (2026-11-20 — 2026-11-20 "업데이트 소식이랑 공지 합치기": 공지 목록에도 '업데이트' 공지로 같이 들어감 nBuild, 쓰는 법은 스킬 pt-update-tour·아래 업데이트 소식 칸) */
  function wnExOpen() { return !!document.querySelector(".w2ov.exalt"); }   /* 2026-11-28 종목 사전 소식 */
  function wnExClose() { Array.prototype.forEach.call(document.querySelectorAll(".w2ov.exalt"), function (o) { w2Close(o); }); }
  function wnMuForm() {   /* 2026-11-22 근육 위치 소식 — 회원님 복습지 중 자극 부위가 있는 첫 복습지 */
    var fs = (typeof M !== "undefined" && M && M.forms) || [];
    for (var i = 0; i < fs.length; i++) if (!fs[i].simple && fs[i].primary_muscles && fs[i].primary_muscles.length) return fs[i];
    return null;
  }
  /* 2026-11-27 운동 탭 리메이크 소식 */
  function wnW2Day() { var tk = todayKey(), d = dayByKey(tk); if (d && d.items && d.items.length && !d.rest && !d.pick && !d.cardio_only) return tk;
    var ks = ROT ? rotKeys() : ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]; for (var i = 0; i < ks.length; i++) { d = dayByKey(ks[i]); if (d && d.items && d.items.length && !d.rest && !d.pick && !d.cardio_only) return ks[i]; } return ""; }
  function wnW2() { return WK2 && !!M.routine && !!wnW2Day(); }
  function wnW2Today() { return wnW2() && wnW2Day() === todayKey() && !DEMO; }
  function wnW2H() { var k = wnW2Day(); return k && k !== todayKey() ? "#routine-" + k : "#routine"; }
  function wnW2Open() { return !!document.querySelector(".w2ov.w2d"); }
  function wnW2Close() { var b = document.querySelector(".w2ov.w2d [data-w2x]"); if (b) b.click(); }
  function wnMuOpen() { return !!document.querySelector(".rtsheet .mu-map"); }
  function wnMuClose() { var b = document.querySelector(".rtsheet-bg .rts-x"); if (b && b.closest(".rtsheet-bg").querySelector(".mu-map")) b.click(); }
  /* 2026-12-11 펫 집 소식 — 동물이 있는 회원만(토롱이·고양이·찾아온 동물) */
  function wnPhHas() {   /* 이 줄은 01-pet보다 먼저 돌 수 있어 PX·PF 대신 직접 봄 */
    var t = M.pet; if (!t) { try { t = (JSON.parse(localStorage.getItem("ptnote:" + RT_SLUG + ":pet") || "null") || {}).vp; } catch (e) {} }
    return ["bunny", "cat", "dog", "raccoon", "bear", "otter"].indexOf(t) >= 0 && !(typeof TRY !== "undefined" && TRY);
  }
  function wnPhOpen() { return !!document.querySelector(".phroom-bg"); }
  function wnPhShop() { return !!document.querySelector(".ph-shop"); }
  function wnPhClose() { if (typeof phClose === "function") phClose(); }
  function wnPhArt(n) {
    var T = phT(), pet = petSvgOf(M.pet).replace(/width="\d+" height="\d+"/, 'width="64" height="54"');
    if (n === 1) return '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#F5F3F3"/><path d="M0 138h320v32H0z" fill="#E7E2E2"/><svg x="34" y="40" width="112" height="98" viewBox="0 0 56 46">' + T.o.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</svg><path d="M230 84c-30-34-60-34-80-10" fill="none" stroke="' + T.acc + '" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/><path d="M146 66l2 14 12-6" fill="none" stroke="' + T.acc + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(206 76)">' + pet + '</g><text x="252" y="62" font-size="24">👆</text></svg>';
    return '<svg viewBox="0 120 390 207" aria-hidden="true"><rect y="0" width="390" height="400" fill="' + T.out + '"/>' + T.bg(false) + '<svg x="82" y="206" width="120" height="70" viewBox="0 0 120 70">' + PH_SV.bed(T).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</svg><svg x="220" y="282" width="90" height="56" viewBox="0 0 90 56">' + phProdSvg(M.pet, 9).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</svg><svg x="306" y="158" width="70" height="104" viewBox="0 0 70 104">' + PH_SV.ward(T).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</svg>' +
      '<g transform="translate(22 168)"><path d="M2 94V26a24 24 0 0 1 48 0v68z" fill="#A8744A" stroke="#5E3A1E" stroke-width="2.4"/><path d="M8 94V28a18 18 0 0 1 36 0v66z" fill="#C9935F" stroke="#5E3A1E" stroke-width="1.4"/><circle cx="38" cy="60" r="2.6" fill="#F6C64A"/></g>' +
      '<path d="M200 306C160 316 110 312 84 276" fill="none" stroke="' + T.acc + '" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/><path d="M80 292l2-18 16 8" fill="none" stroke="' + T.acc + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g transform="translate(204 252) scale(1.25)">' + pet + '</g><text x="266" y="292" font-size="26">👆</text><text x="246" y="254" font-size="22" font-weight="900" fill="' + T.acc + '">♪</text></svg>';
  }
  function wnPumpTop() { return !!document.querySelector(".pump-fab.pump-bar"); }   /* 2026-12-11 펌핑이 + ⚙️ 설정 합치기 소식 */
  function wnPump() { return !!document.querySelector(".pump-fab"); }   /* 2026-11-26 펌핑이 알림이 소식 */
  function wnPumpOpen() { return typeof PUMP !== "undefined" && PUMP && PUMP.isOpen(); }
  function wnPumpClose() { if (typeof PUMP !== "undefined" && PUMP) PUMP.close(); }
  function wnMlOpen() { return !!document.querySelector(".mlsheet"); }   /* 2026-11-26 식단 기록 완성 · 눈바디 소식 */
  function wnMlClose() { var b = document.querySelector(".mlsheet .ibs-x"); if (b) b.click(); }
  function wnEbNeed() { return EB_OK && EB_ON; }
  function wnEbOpen() { return !!document.querySelector(".ebsheet"); }
  function wnEbClose() { var b = document.querySelector(".ebsheet .ibs-x"); if (b) b.click(); }
  /* 2026-12-12 펫 움직임·놀이 소식 — 동물이 있는 회원만 */
  function wnPfOpen() { return !!document.querySelector(".pfbag"); }
  function wnPfClose() { if (typeof pfClose === "function" && document.querySelector(".pfbag")) pfClose(); }
  function wnPlayArt(n) {
    var pet = petSvgOf(M.pet).replace(/width="\d+" height="\d+"/, 'width="80" height="68"').replace(/<!--\w+-->/g, "");
    if (n === 1) return '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#FFF3F6"/><path d="M0 140h320v30H0z" fill="#FBDDE6"/>' +
      '<rect x="40" y="38" width="80" height="9" rx="4.5" fill="#fff" stroke="#FF8FB0" stroke-width="1.5"/><rect x="41.5" y="39.5" width="58" height="6" rx="3" fill="#FF5C8A"/>' +
      '<g transform="translate(40 72)">' + pet + '</g><text x="22" y="74" font-size="16" fill="#FF5C8A">♥</text><text x="122" y="64" font-size="13" fill="#FF5C8A">♥</text>' +
      '<text x="78" y="102" font-size="26">👆</text><path d="M62 124h52M62 124l6-4M62 124l6 4M114 124l-6-4M114 124l-6 4" stroke="#C2456E" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M150 128C190 60 240 60 262 118" fill="none" stroke="#C2456E" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>' +
      '<g transform="translate(252 116)"><circle cx="10" cy="10" r="10" fill="#FF8FB0" stroke="#C2456E" stroke-width="1.6"/><path d="M1 9.5q9 4 18 0M10 0v20" stroke="#fff" stroke-width="1.8" fill="none"/></g></svg>';
    var C = ["#FF5C8A", "#FFB800", "#5CC8FF", "#7BD389", "#B48CFF"], cf = "";
    for (var i = 0; i < 14; i++) cf += '<rect x="' + (110 + (i * 37) % 120) + '" y="' + (18 + (i * 23) % 60) + '" width="6" height="9" rx="2" fill="' + C[i % 5] + '" transform="rotate(' + (i * 41 % 90 - 45) + ' ' + (113 + (i * 37) % 120) + ' ' + (22 + (i * 23) % 60) + ')"/>';
    return '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#FFF7EC"/><path d="M0 140h320v30H0z" fill="#FCE6C4"/>' + cf +
      '<g transform="translate(40 52)"><rect width="74" height="64" rx="14" fill="#fff" stroke="#E7B477" stroke-width="2"/><circle cx="37" cy="32" r="18" fill="#2FA36B"/><path d="M28 32l6 6 12-13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<path d="M126 84h26M146 78l6 6-6 6" stroke="#C98A12" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g transform="translate(170 72) scale(1.08 .86)">' + pet + '</g><rect x="214" y="42" width="56" height="24" rx="12" fill="#fff" stroke="#E7B477" stroke-width="1.5"/><text x="242" y="59" font-size="13" font-weight="900" text-anchor="middle" fill="#7A4A22">하나!</text></svg>';
  }
  function wnYr() { return !!(M.forms && M.forms.length); }   /* 연말결산 소식: 복습지가 있는 회원만 (공지 만들 때 일찍 불려서 가볍게) */
  function wnRv() { var a = (M.forms || []).filter(function (f) { return f.tm && f.tm.form; }); return a.filter(function (f) { return f.pts; })[0] || a[0] || null; }   /* 2026-12-22 복습지 리뉴얼 소식 */
  function wnRvOk() { return !!wnRv(); }
  var WN = [
    { id: "2026-12-26", t: "PT노트가 새 옷을 입었어요", need: function () { return V3; },   /* 새 디자인 v3 */
      items: ["운동 시작을 누르면 세트 하나씩 크게 보여요", "세트를 끝내면 화면 맨 위에서 쉬는 시간을 재 줘요", "맨 위 펌핑이를 누르면 챙길 것, 공지, 설정이 모여 있어요", "나 탭의 뱃지가 3D 메달로 바뀌었어요"],
      pop: [{ t: "PT노트가 새 옷을 입었어요", b: "운동 시작을 누르고 세트를 끝내면\n맨 위에서 쉬는 시간을 재 줘요.", art: '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#F2F4F6"/><rect x="34" y="38" width="252" height="94" rx="38" fill="#000"/><circle cx="86" cy="85" r="25" fill="none" stroke="#2A2A2E" stroke-width="7"/><path d="M86 60a25 25 0 1 1-25 25" fill="none" stroke="#FF453A" stroke-width="7" stroke-linecap="round"/><text x="128" y="90" font-size="34" font-weight="700" fill="#fff">0:45</text><text x="129" y="112" font-size="14" fill="#B0B3BA">다음은 2세트</text></svg>' }],
      steps: [
        { h: "#home", s: ".v3-hero", t: "오늘 운동", b: "운동 시작을 누르면 세트 하나씩 크게 보여요.\n무게와 횟수는 그 자리에서 바꿀 수 있어요." },
        { h: "#home", s: ".v3-isl", t: "맨 위 펌핑이", b: "누르면 늘어나면서 챙길 것, 공지, 설정이 나와요.\n운동 중에는 여기서 쉬는 시간을 재요." },
        { h: "#log", s: ".v3-bars", t: "기록", b: "이번 주에 몇 세트 했는지 막대로 보여요." }
      ] },
    { id: "2026-12-22b", t: "자세 복습지가 새로워졌어요", need: wnRvOk,
      items: ["🎬 내 영상이 화면 가득 나오고, 동작 단계와 호흡이 영상에 맞춰 같이 움직여요", "👆 단계를 누르면 그 부분만 반복해서 봐요", "📍 오늘의 포인트: 잘한 점은 그대로, 고칠 점은 솔직하게 알려드려요"],
      pop: [{ t: "자세 복습지가 새로워졌어요", b: "단계를 누르면 그 부분만 반복돼요.\n잘한 점과 고칠 점은 '오늘의 포인트'에서 봐요.", need: wnRvOk, art: '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#141416"/><rect x="98" y="12" width="124" height="112" rx="12" fill="#2A2A31"/><circle cx="160" cy="44" r="11" fill="#F4F1EC"/><path d="M160 62v30M160 66l-26-18v-22M160 66l26-14v-26M160 92l-14 24M160 92l14 24" fill="none" stroke="#F4F1EC" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M130 24h60" stroke="#8B8B95" stroke-width="5" stroke-linecap="round"/><circle cx="134" cy="48" r="12" fill="none" stroke="#fff" stroke-width="6"/><circle cx="134" cy="48" r="12" fill="none" stroke="#E1141E" stroke-width="3"/><rect x="62" y="134" width="62" height="22" rx="7" fill="#E1141E"/><rect x="129" y="134" width="62" height="22" rx="7" fill="#34343B"/><rect x="129" y="134" width="34" height="22" rx="7" fill="#E1141E"/><rect x="196" y="134" width="62" height="22" rx="7" fill="#34343B"/></svg>' }],
      steps: [
        { get h() { var f = wnRv(); return f ? "#form-" + f.id : "#forms"; }, need: wnRvOk, s: ".rv-seg", t: "🎬 동작 단계", b: "영상에 맞춰 빨간 칸이 채워져요.\n누르면 그 단계만 반복해서 볼 수 있어요." },
        { get h() { var f = wnRv(); return f ? "#form-" + f.id : "#forms"; }, need: wnRvOk, s: ".rv-pt", t: "📍 오늘의 포인트", b: "잘한 점은 초록, 고칠 점은 주황으로 알려드려요.\n고칠 점 아래에는 다음에 어떻게 하면 되는지도 있어요." }
      ] },
    { id: "2026-12-22", t: "2026 연말결산이 도착했어요", need: wnYr,   /* 2026-12-22 */
      items: ["🎬 올해 배운 자세와 출석을 스토리처럼 톡톡 넘겨 봐요", "💪 배운 순서대로 근육 지도가 칠해져요", "💬 쌤이 남긴 잘한 점으로 내 별명이 정해져요", "📸 마지막 카드는 이미지로 저장해서 자랑할 수 있어요"],
      pop: [{ t: "올해 운동 결산이 도착했어요", b: "홈의 빨간 카드를 누르면 열려요.\n마지막 카드는 이미지로 저장할 수 있어요.", need: wnYr, art: '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#141416"/><g transform="rotate(-7 118 90)"><rect x="76" y="22" width="84" height="138" rx="10" fill="#F4F1EC"/><path d="M92 128v-22h14v22zM111 128V84h14v44zM130 128V62h14v66z" fill="#E1141E"/></g><g transform="rotate(6 200 90)"><rect x="154" y="16" width="90" height="146" rx="10" fill="#E1141E"/><path d="M162 24h22M187 24h22M212 24h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="199" y="104" font-size="33" font-weight="900" text-anchor="middle" fill="#fff">2026</text><path d="M166 122h66M166 134h44" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/></g></svg>' }],
      steps: [{ h: "#home", s: ".yr-home", t: "🎬 연말결산 열기", b: "이 카드를 누르면 올해 운동이 스토리처럼 나와요.\n톡 누르면 넘어가고, 꾹 누르면 멈춰요." }] },
    { id: "2026-12-19", t: "운동 기록이 더 편해졌어요",   /* 2026-12-19 스와이프·되돌리기·당겨서 새로고침·빠른 저장 */
      items: ["👉 운동 시작 화면 세트 줄·오늘 종목 카드를 오른쪽으로 밀면 체크돼요", "👈 잘못 체크했으면 왼쪽으로 밀어서 풀어요", "↩️ 체크를 풀면 아래에 '되돌리기'가 잠깐 떠요", "📶 인터넷이 끊겨도 출석 도장은 폰에 남았다가 연결되면 올라가요", "🔄 홈 화면에 깐 앱은 맨 위에서 당기면 새로 받아요"],
      steps: [
        { h: "#routine", s: ".exchk", t: "👉 밀어서 체크", b: "종목 카드를 오른쪽으로 쓱 밀면 체크돼요.\n잘못했으면 왼쪽으로 밀거나 '되돌리기'를 누르세요." }
      ] },
    { id: "2026-12-12", t: "펫 놀이 업데이트", need: wnPhHas,
      items: ["🐾 펫이 더 자연스럽게 걷고, 쉴 때 기지개·세수·하품도 해요", "🤲 펫 위를 손가락으로 문지르면 하트 게이지가 차요", "🎾 먹이주머니 속 공을 던지면 펫이 쫓아가 놀아요 (먹이는 안 줄어요)", "💪 종목을 ✓하면 펫도 스쿼트, 오늘 운동을 다 끝내면 축하해요", "🐰 토롱이·냥이는 놀러 온 친구와 코 인사하고 술래잡기도 해요"],
      pop: [
        { t: "펫이랑 놀아 주세요", b: "펫 위를 손가락으로 좌우로 문지르면 하트가 차요.\n먹이주머니 속 공을 던지면 쫓아가 놀아요.", need: wnPhHas, get art() { return wnPlayArt(1); } },
        { t: "펫도 같이 운동해요", b: "종목을 ✓할 때마다 펫도 스쿼트 한 개!\n오늘 운동을 다 끝내면 색종이로 축하해요.", need: wnPhHas, get art() { return wnPlayArt(2); } }
      ],
      steps: [
        { h: "#home", need: wnPhHas, s: ".petwalk .pet", t: "🤲 문질러 쓰다듬기", b: "펫 위를 손가락으로 좌우로 문질러 보세요.\n하트 게이지가 가득 차면 엄청 좋아해요." },
        { h: "#home", need: wnPhHas, tap: ".pfbtn", skipIf: wnPfOpen, leave: wnPfClose, s: ".pf-toy", t: "🎾 공 놀이", b: "주머니 속 공을 꾹 끌어서 던지면\n펫이 쫓아가 놀아요. 먹이는 안 줄어요." },
        { h: "#routine", need: wnPhHas, s: ".exchk", t: "💪 같이 운동", b: "오늘 종목을 ✓하면 펫도 스쿼트 한 개!\n다 끝내면 색종이로 축하해요." }
      ] },
    { id: "2026-12-11c", t: "펫 집 업데이트", need: wnPhHas,   /* b → c: 집 안에서 놀기·꾹 눌러 문으로 내보내기 보완(같은 날) */
      items: ["🏠 펫이 다니는 줄 왼쪽 끝에 작은 집이 생겼어요", "👆 펫을 꾹 누른 채 집으로 끌어 놓으면 쏙 들어가요", "🐾 집 안에서는 펫이 돌아다니며 놀아요", "🚪 집 안에서 펫을 꾹 눌러 문으로 끌면 산책 나가요", "🍄 저녁엔 방이 어두워지고 버섯 램프가 은은하게 켜져요", "🌱 먹이 밭은 Lv.2·Lv.3로 키울 수 있어요. 단계마다 모양이 바뀌고 먹이가 더 많이 자라요", "🛋️ 집을 누르면 가구를 놓고 꾸밀 수 있어요 (먹이로 사요)", "🌱 먹이 밭을 들이면 하루 3개씩 먹이가 자라요"],
      pop: [
        { t: "펫한테 집이 생겼어요", b: "펫을 꾹 누른 채 왼쪽 작은 집으로 끌어 놓으면 쏙 들어가요.\n집을 누르면 먹이로 가구를 사서 꾸밀 수 있어요.", need: wnPhHas, get art() { return wnPhArt(1); } },
        { t: "집 안에서 뛰어놀아요", b: "들어간 펫은 집 안을 돌아다니며 놀아요.\n꾹 눌러 문으로 끌면 다시 산책 나가요.", need: wnPhHas, get art() { return wnPhArt(2); } }
      ],
      steps: [
        { h: "#home", need: wnPhHas, s: ".phouse", t: "🏠 펫 집", b: "펫이 다니는 줄 왼쪽 끝에 집이 생겼어요.\n펫을 꾹 누른 채 여기로 끌어 오면 쏙 들어가요." },
        { h: "#home", need: wnPhHas, tap: ".phouse", skipIf: wnPhOpen, leave: wnPhClose, s: ".ph-sw", t: "🛋️ 집 안", b: "펫이 돌아다니며 놀아요. 가구도 놓을 수 있어요.\n펫을 꾹 눌러 벽의 문으로 끌면 산책 나가요." },
        { h: "#home", need: wnPhHas, tap: ".ph-btns [data-ph=shop]", skipIf: wnPhShop, leave: wnPhClose, s: ".ph-grid", t: "🥕 가구 상점", b: "주머니 먹이로 가구를 사요.\n먹이 밭을 들이면 하루 3개씩 먹이가 자라요.\n밭은 Lv.3까지 키울 수 있어요." }
      ] },
    { id: "2026-12-11", t: "펌핑이 자리 이동",
      items: ["😈 펌핑이가 오른쪽 위 ⚙️ 설정 자리로 왔어요", "👆 펌핑이를 누르면 오늘 챙길 것과 설정이 한 창에 나와요", "🙈 펌핑이를 숨기면 ⚙️ 설정 아이콘이 다시 보여요"],
      pop: [
        { t: "펌핑이가 위로 올라왔어요", b: "오른쪽 위 펌핑이를 누르면 오늘 챙길 것이 나오고,\n맨 아래에 ⚙️ 설정이 있어요.", art: '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#F2F2F4"/><rect x="16" y="16" width="64" height="12" rx="6" fill="#1E2330"/><circle cx="196" cy="22" r="15" fill="#fff"/><path d="M190 22a6 6 0 1 1 12 0c0 6 2.5 7 2.5 7h-17s2.5-1 2.5-7M194 32h4" fill="none" stroke="#1E2330" stroke-width="2" stroke-linecap="round"/><g transform="translate(240 22)"><path d="M-16 -9 L-20 -20 L-9 -12Z M16 -9 L20 -20 L9 -12Z" fill="#1A1A1A"/><rect x="-15" y="-12" width="30" height="26" rx="9" fill="#E1141E"/><ellipse cx="-5" cy="-1" rx="2" ry="3" fill="#1A1A1A"/><ellipse cx="5" cy="-1" rx="2" ry="3" fill="#1A1A1A"/><path d="M-5 6 Q0 10 5 6" fill="none" stroke="#1A1A1A" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="-12" r="5" fill="#E1141E" stroke="#fff" stroke-width="2"/></g><circle cx="284" cy="22" r="15" fill="#1A1A1E"/><rect x="120" y="46" width="184" height="116" rx="14" fill="#fff"/><rect x="132" y="58" width="22" height="22" rx="7" fill="#FDECEC"/><rect x="162" y="64" width="110" height="9" rx="4.5" fill="#1E2330"/><rect x="132" y="86" width="22" height="22" rx="7" fill="#FDECEC"/><rect x="162" y="92" width="90" height="9" rx="4.5" fill="#1E2330"/><rect x="132" y="116" width="160" height="1.5" fill="#E8E8EC"/><text x="134" y="134" font-size="11" font-weight="800" fill="#8A90A0">⚙️ 설정</text><rect x="132" y="142" width="22" height="14" rx="5" fill="#F2F2F4"/><rect x="162" y="146" width="100" height="7" rx="3.5" fill="#B9B9C2"/></svg>' }
      ],
      steps: [
        { h: "#home", need: wnPumpTop, s: ".pump-fab.pump-bar", t: "😈 펌핑이 새 자리", b: "펌핑이가 오른쪽 위 ⚙️ 설정 자리로 왔어요.\n챙길 게 있으면 빨간 점이 떠요." },
        { h: "#home", need: wnPumpTop, tap: ".pump-fab.pump-bar", skipIf: wnPumpOpen, leave: wnPumpClose, s: ".pump-card-top", t: "⚙️ 설정은 맨 아래", b: "펌핑이를 누르면 오늘 챙길 것 아래에\n사용법 · 다크 모드 같은 설정이 있어요." }
      ] },
    { id: "2026-12-07", t: "PT노트 새 단장",
      items: ["✨ 홈 · 운동 · 복습지 · 나 탭이 더 크고 깔끔해졌어요", "🗺️ 홈에 '나의 PT 여정' 지도가 생겼어요", "🌌 나 탭 출석 순위가 밤하늘로 바뀌었어요 — 출석할수록 내 별이 커져요"],
      pop: [
        { t: "PT노트가 새 옷을 입었어요", b: "홈 · 운동 · 복습지 · 나 탭이 더 크고 깔끔해졌어요.\n쓰던 기능은 그대로 그 자리에 있어요.", art: '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#F5F3F3"/><rect x="20" y="18" width="70" height="7" rx="3.5" fill="#B9B9C2"/><rect x="20" y="32" width="170" height="14" rx="7" fill="#1E2330"/><rect x="20" y="58" width="280" height="54" rx="14" fill="#1A1A1E"/><rect x="34" y="72" width="90" height="9" rx="4.5" fill="#fff"/><rect x="34" y="90" width="44" height="12" rx="6" fill="#fff" opacity=".25"/><rect x="84" y="90" width="44" height="12" rx="6" fill="#fff" opacity=".25"/><rect x="20" y="122" width="88" height="34" rx="10" fill="#E1141E"/><rect x="116" y="122" width="88" height="34" rx="10" fill="#fff"/><rect x="212" y="122" width="88" height="34" rx="10" fill="#fff"/></svg>' },
        { t: "출석하면 내 별이 커져요", b: "나 탭 → 이번 달 밤하늘에서 볼 수 있어요.\n1등 별까지 몇 번 남았는지도 알려 줘요.", art: '<svg viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#15151C"/><g fill="#fff"><circle cx="34" cy="38" r="2.5" opacity=".7"/><circle cx="78" cy="118" r="4" opacity=".8"/><circle cx="120" cy="30" r="2" opacity=".5"/><circle cx="268" cy="128" r="3.5" opacity=".75"/><circle cx="292" cy="40" r="2.5" opacity=".6"/><circle cx="182" cy="140" r="2" opacity=".5"/><circle cx="52" cy="84" r="1.8" opacity=".5"/></g><path d="M150 104 222 62" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 5"/><circle cx="222" cy="62" r="13" fill="#F5C542"/><circle cx="150" cy="104" r="9" fill="#E1141E"/><text x="150" y="130" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">내 별</text><text x="222" y="40" text-anchor="middle" font-size="11" font-weight="700" fill="#F5C542">1등 별</text></svg>' }
      ],
      steps: [
        { h: "#home", s: ".hl2", t: "✨ 새 홈 화면", b: "오늘 할 운동을 큰 글씨로 먼저 알려 줘요.\n아래로 출석 · 새 소식 · 내 변화가 차례로 있어요." },
        { h: "#home", s: ".jm", t: "🗺️ 나의 PT 여정", b: "12개월 가운데 지금 어디쯤인지 지도로 보여 줘요.\n아래에는 가장 가까운 다음 목표가 나와요." },
        { h: "#goal", s: ".sky", t: "🌌 이번 달 밤하늘", b: "회원님 한 분이 별 하나예요.\n출석 도장을 찍을수록 내 별이 커져요." }
      ] },
    { id: "2026-12-03", need: function () { return !V3; }, t: "오늘 운동 카드 꾸미기",
      items: ["🖼️ 홈 오늘 운동 카드에 내 사진 스티커를 붙일 수 있어요", "⭕ 동그라미 · 네모 · 하트 모양, 크기 3가지", "👆 꾹 눌러 끌면 원하는 자리로 옮겨요 (최대 3개)"],
      steps: [
        { h: "#home", pre: wnStkOn, leave: wnStkOff, s: ".thero .stk-layer", t: "🖼️ 오늘 운동 카드 꾸미기", b: "카드에 좋아하는 사진을 작게 붙일 수 있어요.\n동기부여 사진 · 반려동물 · 친구 사진 뭐든 OK!" },
        { h: "#home", pre: wnStkOn, leave: wnStkOff, s: ".thero .stk-edit", t: "✏️ 꾸미기 버튼", b: "카드 오른쪽 위 '꾸미기'를 누르면 시작해요.\n제가 한번 눌러 볼게요!" },
        { h: "#home", pre: wnStkOn, tap: ".thero .stk-edit", skipIf: wnStkEdOn, leave: wnStkOff, s: ".thero .stk.sel", t: "👆 꾹 눌러 옮기기", b: "스티커를 꾹 눌러 끌면 원하는 자리로 옮겨져요.\n카드 아래 버튼으로 '＋ 사진' 올리기,\n모양 · 크기 · 삭제, 다 했으면 '완료'!" }
      ] },
    { id: "2026-11-28", t: "자세 복습지 업데이트",
      items: ["📖 자세 복습지에 운동 사전이 생겼어요 — 우리 매장 기구 종목을 다 볼 수 있어요", "🔎 종목 이름 · 근육으로 찾고, 부위별로 골라 보기", "🔁 기구를 누가 쓰고 있으면 '기구 사용 중이에요' → 비슷한 종목 추천", "✅ 오늘 루틴에서 그 종목만 오늘 하루 바꿀 수 있어요"],
      steps: [
        { h: "#forms", s: ".exq", t: "🔎 종목 찾기", b: "종목 이름이나 근육(예: 광배근)으로 찾아요.\n아래 칩으로 부위별로도 골라 볼 수 있어요." },
        { h: "#forms", s: ".exlist", t: "📖 종목 사전", b: "우리 매장 기구로 할 수 있는 종목이 다 있어요.\n'복습지'는 내가 배운 종목, '사전'은 아직 안 배운 종목이에요." },
        { h: "#ex-" + encodeURIComponent("와이드 풀다운"), s: ".exbar-a", t: "🔁 기구 사용 중이에요", b: "하려던 기구를 누가 쓰고 있으면 이 버튼!\n선생님이 고른 비슷한 종목을 알려 줘요.\n제가 한번 눌러 볼게요!" },
        { h: "#ex-" + encodeURIComponent("와이드 풀다운"), tap: ".exbar-a", skipIf: wnExOpen, leave: wnExClose, s: ".exalt .exa", t: "👆 비슷한 순서로 3개", b: "같은 근육 · 매장 기구로 골랐어요.\n오늘 루틴에 있는 종목이면 '오늘 루틴에서 바꾸기'로\n오늘만 바꿀 수 있어요. 원래 루틴은 그대로예요." }
      ] },
    { id: "2026-11-27", t: "운동 탭 업데이트",
      items: ["💪 운동 탭이 새로워졌어요 — 그날 운동이 종목 카드로 한눈에", "🎬 종목을 누르면 내 영상 · 처방 · 자극 부위 · 무게 기록이 한 곳에", "▶ '운동 시작'으로 세트 ✓ · 쉬는 시간 · 끝나면 오늘 요약", "✏️ 무게 · 횟수를 직접 고칠 수 있어요 (선생님도 같이 봐요)"],
      steps: [
        { get h() { return wnW2H(); }, need: wnW2, s: ".w2-hero", t: "💪 운동 탭이 새로워졌어요", b: "그날 할 운동이 한 장에 정리돼요.\n끝낸 종목 수와 진행 막대도 같이 보여요." },
        { get h() { return wnW2H(); }, need: wnW2, s: ".w2-list .w2c", t: "🎬 종목 카드", b: "내 자세 영상이 있는 종목은 영상 컷이 보여요.\n세트 · 무게와 지난 기록까지 한 줄에!\n제가 한번 눌러 볼게요!" },
        { get h() { return wnW2H(); }, need: wnW2, tap: ".w2-list .w2c .w2b", skipIf: wnW2Open, leave: wnW2Close, s: ".w2ov.w2d .w2-card", t: "👆 종목을 누르면 한 곳에", b: "내 영상 · 처방 · 자극 부위 · 무게 기록이 다 있어요.\n'무게 · 횟수 고치기'로 숫자를 직접 바꿀 수 있고\n선생님도 같이 봐요." },
        { h: "#routine", need: wnW2Today, s: ".w2-go", t: "▶ 운동 시작", b: "세트를 끝낼 때마다 ✓ → 쉬는 시간을 재 줘요.\n다 끝나면 오늘 요약과 최고 기록이 나오고\n몸 상태를 선생님께 전할 수 있어요." }
      ] },
    { id: "2026-11-26c", t: "펌핑이 알림이 업데이트",
      items: ["😈 오른쪽 아래 펌핑이가 빠진 걸 먼저 챙겨 줘요", "📸 식단 사진 · 📊 인바디 · 🔥 이번 주 남은 운동을 말풍선으로 알려 줘요", "👆 펌핑이를 누르면 오늘 챙길 것 목록이 나와요", "🎉 출석 · 종목 ✓ · 새 배지 땐 응원도 해요"],
      steps: [
        { h: "#home", need: wnPump, s: ".pump-fab", t: "😈 펌핑이가 챙겨 드려요", b: "식단 사진·인바디·이번 주 운동처럼\n빠진 게 있으면 말풍선으로 먼저 알려 줘요.\n제가 한번 눌러 볼게요!" },
        { h: "#home", need: wnPump, tap: ".pump-fab", skipIf: wnPumpOpen, leave: wnPumpClose, s: ".pump-card", t: "👆 오늘 챙길 것 목록", b: "펌핑이를 누르면 챙길 것이 한눈에 보여요.\n누르면 바로 그 화면으로 데려가요." }
      ] },
    { id: "2026-11-26b", t: "식단 기록 완성 · 눈바디 새 기능",
      items: ["📸 식단 기록이 완성됐어요 — 사진 한 장이면 음식·양·탄단지·칼로리까지", "✏️ 양(g)을 고치면 탄단지·칼로리가 같이 바뀌어요", "🪞 새 기능 '눈바디' — 달마다 같은 자세로 한 장씩 모아 봐요", "👀 지난 사진을 겹쳐 보며 같은 자세로 찍을 수 있어요"],
      steps: [
        { h: "#diet-log", need: function () { return ML_ON; }, s: ".ml-add", t: "📸 식단 기록이 완성됐어요", b: "시험판이 끝났어요!\n먹기 전에 사진 한 장만 찍어 올리면 돼요.\n제가 한번 눌러 볼게요!" },
        { h: "#diet-log", need: function () { return ML_ON; }, tap: ".ml-add", skipIf: wnMlOpen, leave: wnMlClose, s: ".mlsheet .ibs-file", t: "🍽️ 사진을 올리면 알아서 읽어요", b: "음식·양·순탄수·단백질·지방·칼로리를\n자동으로 채워 줘요." },
        { h: "#diet-log", need: function () { return ML_ON; }, leave: wnMlClose, s: ".mlsheet .ml-plus", t: "✏️ 틀리면 바로 고쳐요", b: "양(g)을 고치면 탄단지·칼로리가 같이 바뀌고\n음식을 직접 추가할 수도 있어요.\n동욱쌤도 같이 보고 한마디 남겨요." },
        { h: "#eyebody", need: wnEbNeed, s: "#eyebody .ebpanel", t: "🪞 새 기능 · 눈바디", b: "기록 탭 → 눈바디에 있어요.\n달마다 같은 자세로 한 장씩 올리면\n몸 변화가 한 줄로 보여요." },
        { h: "#eyebody", need: wnEbNeed, tap: "#eyebody .eb-add", skipIf: wnEbOpen, leave: wnEbClose, s: ".ebsheet .ebs-file", t: "📷 정면으로 한 장", b: "머리부터 무릎까지 나오게 찍어요.\n지난 사진을 겹쳐 보며 같은 자세로 맞출 수 있어요." }
      ] },
    { id: "2026-11-22", t: "자세 복습지 업데이트",
      items: ["🫀 03 자극 부위가 해부도 그림으로 바뀌었어요", "👆 근육 이름을 누르면 몸 어디인지 보여 줘요", "🔍 그 근육만 깜빡이며 크게 확대돼요"],
      steps: [
        { get h() { var f = wnMuForm(); return f ? "#form-" + f.id : "#forms"; }, need: function () { return !!wnMuForm(); }, s: ".mu-big, .muscle > img", t: "🫀 자극 부위가 해부도로 바뀌었어요", b: "진한 분홍은 주동근(메인), 연한 분홍은 보조근이에요.\n근육 결까지 보이는 그림이에요." },
        { get h() { var f = wnMuForm(); return f ? "#form-" + f.id : "#forms"; }, need: function () { return !!wnMuForm(); }, s: ".mname .mbtn", t: "👆 밑줄 친 근육 이름을 눌러 보세요", b: "이름을 누르면 그 근육이 몸 어디인지 보여 줘요.\n제가 한번 눌러 볼게요!" },
        { get h() { var f = wnMuForm(); return f ? "#form-" + f.id : "#forms"; }, need: function () { return !!wnMuForm(); }, tap: ".mname .mbtn", skipIf: wnMuOpen, leave: wnMuClose, s: ".rtsheet .mu-map", t: "🔍 그 근육만 깜빡이며 확대돼요", b: "잘 보이는 쪽(앞·뒤)으로 저절로 크게 보여 주고\n이름표도 붙어요." },
        { get h() { var f = wnMuForm(); return f ? "#form-" + f.id : "#forms"; }, need: function () { return !!wnMuForm(); }, tap: ".rtsheet .mu-c:not(.on)", leave: wnMuClose, s: ".rtsheet .mu-chips", t: "🔁 다른 근육도 바로 볼 수 있어요", b: "창 위 버튼을 누르면\n이 복습지의 다른 근육으로 바뀌어요." },
        { get h() { var f = wnMuForm(); return f ? "#form-" + f.id : "#forms"; }, need: function () { return !!wnMuForm(); }, tap: ".rtsheet .mu-z [data-mz=all]", leave: wnMuClose, s: ".rtsheet .mu-z", t: "🧍 앞모습 · 뒷모습 · 전체 몸", b: "버튼으로 보는 쪽을 바꿀 수 있어요.\n아래엔 그 근육의 위치와 하는 일 설명이 있어요." }
      ] },
    { id: "2026-11-21", t: "인바디 · 식단 기록 소식",
      items: ["📊 인바디 결과지 읽기가 더 정확해졌어요 (제미나이 AI)", "📸 '먹은 기록'이 '식단 기록'으로 이름이 바뀌었어요", "🛠️ 식단 기록은 아직 시험판이에요 — 곧 다 완성돼요"],
      steps: [
        { h: "#body", need: function () { return IB_ON; }, s: ".ib-add", t: "📊 인바디 읽기가 정확해졌어요", b: "결과지 사진을 올리면 이제 제미나이 AI가 읽어요.\n체중·골격근량·체지방이 더 정확하게 들어가요." },
        { h: "#diet-log", need: function () { return ML_ON; }, s: ".ml-add", t: "📸 이제 '식단 기록'이에요", b: "'먹은 기록'이 '식단 기록'으로 바뀌었어요.\n아직 시험판이라 조금 어색할 수 있어요.\n조만간 다 완성해서 다시 알려 드릴게요!" }
      ] },
    { id: "2026-11-20", t: "식단 탭 · 배지 케이스 업데이트",
      items: ["📸 식단 기록 — 사진만 찍으면 탄단지·칼로리 분석", "📖 식단 가이드 — 탄단지·식이섬유·끼니 이야기", "💊 영양제 가이드 — 남녀별 추천 조합", "🏅 홈 배지 케이스 새 디자인"],
      steps: [
        { h: "#home", s: ".hbcase", t: "배지 케이스가 새로워졌어요", b: "가운데는 내 최고 배지가 자동으로,\n둘레 6칸은 내가 고른 배지를 넣어요.\n누르면 크게, 꾹 누르면 넣고 빼기!" },
        { h: "#diet", s: ".db-tabs", t: "식단 탭에 칸이 늘었어요", b: "위 전환 칸에서\n식단 기록 · 식단 가이드로 바로 넘어가요." },
        { h: "#diet-log", need: function () { return ML_ON; }, s: ".ml-add", t: "📸 식단 기록", b: "먹기 전에 사진 한 장 찍어 올리면\n음식·양·탄단지·칼로리를 읽어 줘요.\n선생님도 같이 보고 한마디 남겨요." },
        { h: "#diet-guide", s: ".dg-sub", t: "📖 식단 가이드 · 💊 영양제", b: "탄단지가 왜 중요한지, 식이섬유, 끼니 거르면 안 되는 이유.\n옆 '영양제' 칸엔 남녀별 추천 조합이 있어요." }
      ] }
  ];
  function wnDate(w) { var m = String(w.id).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[1] + ". " + +m[2] + ". " + +m[3] : ""; }
  function nYmd(n) { var m = String(n.date || "").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : 0; }
  function nFix(s) {   /* 2027-01-02 전체 공지 날짜가 "Wed Nov 18 2026 00:00:00 GMT+0900 …"로 나오고 맨 아래로 내려가던 것(시트가 글자를 날짜로 바꿈) → "2026. 11. 18" */
    var m = String(s || "").match(/^[A-Z][a-z]{2} ([A-Z][a-z]{2}) (\d{1,2}) (\d{4})/), i = m ? "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[1]) : -1;
    return i < 0 ? s : m[3] + ". " + (i / 3 + 1) + ". " + +m[2];
  }
  function nBuild() {   /* data.js 공지 + 전체 공지 + 폰에서 고친 루틴 공지 → 날짜 최신순(같은 날은 원래 순서) */
    var extra = BN.map(function (b) { return { date: nFix(b.date), title: b.title, body: b.body, link: b.link || "", all: 1 }; });
    WN.forEach(function (w) { if (w.need && !w.need()) return; extra.push({ date: wnDate(w), title: w.t, body: (w.items || []).join("\n"), wn: w.id }); });   /* 업데이트 소식 = 공지 (2026-11-20) */
    var nt = RT_REC && RT_REC.notice;
    if (nt && nt.title) extra.push(nt);
    var list = NT_ORIG.slice();
    extra.forEach(function (x) {
      if (list.some(function (n) { return n.date === x.date && n.title === x.title; })) return;
      var at = 0; while (at < list.length && nYmd(list[at]) > nYmd(x)) at++;
      list.splice(at, 0, x);
    });
    M.notices = list;
  }
  function rtUse(rec) {
    RT_REC = rec && rec.routine && rec.base === RT_BASE ? rec : null;
    M.routine = RT_REC ? clone(RT_REC.routine) : clone(RT_ORIG);
    nBuild();
  }
  nBuild();
  try { var rtc = JSON.parse(localStorage.getItem(RT_LS) || "null"); if (rtc) rtUse(rtc); } catch (e) {}
  /* 종목 이름 → 루틴일지 아이콘 (data.js에서 icon을 따로 주면 그게 우선) */
  /* 2026-11-18 장동욱 "유산소도 종목 추가 형태로, 유산소 칸 만들어서 일반 종목처럼" — 유산소 종목(세트 = ["20분", null], 무게 칸엔 "맨몸" 대신 "유산소") */
  var RT_CARDIO = ["러닝머신", "경사 걷기", "사이클", "스텝밀", "천국의 계단", "마이마운틴", "일립티컬", "로잉머신", "인터벌 러닝"];
  function isCardio(n) { return RT_CARDIO.indexOf(String(n || "").replace(/\s*\(.*\)\s*$/, "")) >= 0; }
  var ICON_BY_NAME = {
    "러닝머신": "treadmill", "인터벌 러닝": "treadmill", "경사 걷기": "incline_walk", "스텝밀": "stair_mill", "천국의 계단": "stair_mill", "마이마운틴": "my_mountain", "사이클": "bike", "일립티컬": "elliptical", "로잉머신": "rower",
    "플랫 덤벨프레스": "db_bench_press", "덤벨 벤치프레스": "db_bench_press", "바벨 벤치프레스": "bench_press", "벤치프레스": "bench_press",
    "인클라인 덤벨 프레스": "incline_db_press", "스미스 인클라인 프레스": "smith_incline_press", "인클라인 프레스 머신": "incline_machine_press", "머신 인클라인 프레스": "incline_machine_press",
    "체스트 프레스": "chest_press", "뉴텍 체스트 프레스 머신": "lying_chest_press", "뉴텍 체스트프레스 머신": "lying_chest_press", "펙덱 플라이": "pec_deck", "펙덱": "pec_deck", "케이블 푸쉬다운": "cable_pushdown",
    "오버헤드 익스텐션": "overhead_ext", "랫풀다운": "lat_pulldown", "클로즈그립 랫풀다운": "close_grip_pulldown", "와이드 풀다운": "wide_pulldown", "언더그립 랫풀다운": "underhand_pulldown",
    "스트레이트 암 풀다운": "straight_arm_pulldown", "뉴텍 시티드 로우 머신": "seated_row_machine", "뉴텍 엠토처 시티드 로우": "mtorture_row", "엠토처 시티드 로우": "mtorture_row", "시티드 로우 머신": "seated_row_machine", "시티드 로우": "seated_row_machine",
    "케이블 시티드 로우": "cable_seated_row", "언더그립 시티드 로우": "underhand_seated_row", "원암 덤벨 로우": "one_arm_row",
    "해머스트렝스 로우로우": "low_row", "로우로우": "low_row", "하이 로우": "high_row", "뉴텍 버티컬 풀다운": "vertical_pulldown", "버티컬 풀다운 머신": "vertical_pulldown", "버티컬 풀다운": "vertical_pulldown",
    "케이블 풀오버": "cable_pullover", "시티드 페이스풀": "face_pull", "페이스풀": "standing_face_pull", "스탠딩 페이스풀": "standing_face_pull", "티바로우 머신": "tbar_row", "프론트 로우 머신": "front_row", "리버스 펙덱": "reverse_pec_deck", "케이블 리버스 플라이": "cable_reverse_fly", "리버스 펙덱 플라이": "reverse_pec_deck", "케이블 체스트 프레스": "cable_chest_press",
    "어시스트 친업": "assisted_chin_up", "어시스티드 친업": "assisted_chin_up", "어시스트 풀업": "assisted_chin_up", "해머 로우로우": "low_row",
    "레그 익스텐션": "leg_extension", "이너타이": "inner_thigh", "아웃타이 머신": "outer_thigh_pin", "플레이트 아웃타이": "outer_thigh_plate",
    "아웃타이": "outer_thigh", "고블릿 스쿼트": "goblet_squat", "불가리안 스플릿 스쿼트": "bulgarian_split_squat", "불가리안 스쿼트": "bulgarian_split_squat", "핵스쿼트": "hack_squat", "스미스 스쿼트": "smith_squat", "바벨 스쿼트": "barbell_squat", "바벨 백스쿼트": "barbell_squat",
    "레그프레스": "leg_press", "시티드 레그프레스 머신": "seated_leg_press", "핵프레스": "hack_press", "라잉 레그컬": "lying_leg_curl", "힙쓰러스트": "hip_thrust", "덤벨 RDL": "db_rdl",
    "백 익스텐션": "back_extension", "사이드 레터럴 레이즈": "lateral_raise", "레터럴 레이즈": "lateral_raise",
    "사이드 레터럴 레이즈 머신": "lateral_raise_standing", "케이블 프론트 레이즈": "cable_front_raise", "덤벨 프론트 레이즈": "db_front_raise", "덤벨 프론트레이즈": "db_front_raise", "레터럴 레이즈 머신": "lateral_raise_standing", "머신 레터럴 레이즈": "lateral_raise_standing",
    "스탠딩 사이드 레터럴 레이즈 머신": "lateral_raise_standing", "시티드 레터럴 레이즈": "seated_lateral_raise", "시티드 사이드 레터럴 레이즈": "seated_lateral_raise", "숄더 프레스 머신": "shoulder_press_machine", "숄더 프레스": "shoulder_press_machine", "비하인드 넥프레스": "behind_neck_press",
    "덤벨 컬": "db_curl", "해머 컬": "hammer_curl", "덤벨 슈러그": "shrug", "플랭크": "plank",
    "스미스 벤치프레스": "smith_bench_press", "스미스 클로즈그립 벤치프레스": "smith_bench_press",
    "스미스 벤트오버 로우": "smith_row", "바벨 로우": "barbell_row", "바벨로우": "barbell_row", "스미스 숄더 프레스": "smith_shoulder_press", "바벨 숄더프레스": "barbell_shoulder_press", "덤벨 오버헤드 익스텐션": "overhead_ext",
    "스미스 슈러그": "smith_shrug", "인클라인 덤벨 컬": "incline_db_curl", "스파이더 컬": "spider_curl", "프리처 컬 머신": "preacher_curl_machine", "프리쳐컬 머신": "preacher_curl_machine", "덤벨 숄더 프레스": "shoulder_press", "랙 밴드 푸쉬업": "band_push_up",
    "체스트 프레스 머신": "chest_press", "힙쓰러스트 머신": "hip_thrust_machine", "몬스터 글루트 머신": "monster_glute", "케이블 힙 킥백": "cable_kickback", "힙 익스텐션": "back_extension", "바이킹 프레스": "viking_press", "바이킹프레스": "viking_press", "뉴텍 아이소레터럴 로우": "iso_row", "뉴텍 원암 아이소레터럴 로우": "one_arm_iso_row", "굿모닝 아웃타이": "goodmorning_outer_thigh", "덤벨 사이드 레터럴 레이즈": "lateral_raise", "뉴텍 인클라인 프레스 머신": "incline_machine_press", "체스트프레스 머신": "chest_press", "플랫 덤벨 프레스": "db_bench_press", "인클라인 벤치 이두컬": "incline_db_curl", "프론트 로우": "front_row"
  };
  function iconSrc(key) { return BASE + "icons/" + THEME + "/" + key + ".png"; }
  function iconOf(it) {
    if (it.icon) return it.icon;
    var n = it.name || "";
    return ICON_BY_NAME[n] || ICON_BY_NAME[n.replace(/\s*\(.*\)\s*$/, "")] || "dumbbell";
  }
  function mainItem(d) {
    var its = d.items || [];
    for (var i = 0; i < its.length; i++) if (its[i].tag === "메인") return its[i];
    return its[0] || { name: "" };
  }
  function dayIcon(d) { return !d || d.rest ? "rest" : d.cardio_only ? "treadmill" : d.pick ? "dumbbell" : iconOf(mainItem(d)); }
  /* 운동 아이콘: assets/exicons.js(움직이는 SVG, 2026-11-10)에 있는 종목은 그걸로, 없으면 예전 PNG. still = 멈춘 그림(작은 칸용) */
  function img(key, cls, still) {
    if (window.EXI && EXI.has(key)) return EXI.svg(key, { sex: THEME, cls: cls || "icn", still: !!still });
    return '<img class="' + (cls || "icn") + '" src="' + iconSrc(key) + '" alt="" loading="lazy">';
  }
  document.documentElement.setAttribute("data-sex", M.sex === "F" ? "F" : "M");
  /* 2026-11-18 장동욱 "PT노트 다크모드(자동) + 설정에서 풀고 킬 수 있게": 자동(폰 설정 따라) · 켜기 · 끄기
     → html[data-theme] (없으면 자동). CSS는 style.css DARK 블록(_tools/make_dark.py로 만듦) */
  var THEME_KEY = "ptnote:theme";
  function themeGet() { try { var v = localStorage.getItem(THEME_KEY); return v === "dark" || v === "light" ? v : "auto"; } catch (e) { return "auto"; } }
  function themeIsDark() { var v = themeGet(); if (v !== "auto") return v === "dark"; try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { return false; } }
  function themeApply() {
    var v = themeGet(), h = document.documentElement;
    if (v === "auto") h.removeAttribute("data-theme"); else h.setAttribute("data-theme", v);
    var d = themeIsDark();
    Array.prototype.forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (mt) {
      if (!mt.hasAttribute("data-light")) mt.setAttribute("data-light", mt.getAttribute("content") || "");
      mt.setAttribute("content", d ? (h.getAttribute("data-sex") === "F" ? "#120A0D" : "#0B0B0D") : mt.getAttribute("data-light"));
    });
  }
  themeApply();
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themeApply); } catch (e) {}
  /* 2026-11-13 회원별 테마 스킨 (data.js skin: "bunny" — 김지수님 토롱이). 기능은 그대로, 글꼴·색·꾸밈 그림만 얹음 */
  var SKIN = String(M.skin || "");
  if (SKIN) {
    document.documentElement.setAttribute("data-skin", SKIN);
    if (!document.getElementById("skinFont")) {
      var sfl = document.createElement("link"); sfl.id = "skinFont"; sfl.rel = "stylesheet";
      sfl.href = "https://fonts.googleapis.com/css2?family=Jua&display=swap"; document.head.appendChild(sfl);
    }
  }
  /* 2026-11-16 돌아다니는 고양이 (data.js pet: "cat" — 우유정님 "귀여운 고양이 돌아다니게"). 아래 탭 바로 위를 걸어다니다 앉아서 쉼.
     오리지널 그림(크림색 고양이 + 분홍 리본), 화면 위에 따로 떠 있는 칸(.petwalk)이라 본문(.view)엔 효과 없음 · pointer-events none · 폭 안 넓어짐(overflow hidden) */
  /* 먹이주머니 상태(2026-11-20) — 아래 '먹이주머니 · 동물 레벨업' 참고 */
  var PETS = [], PF = null, PF_LS = "ptnote:" + RT_SLUG + ":pet", PF_T = 0, PF_ON = false, PF_SV = false, PF_LV = [120, 500];
  try { PF = JSON.parse(localStorage.getItem(PF_LS) || "null"); } catch (e) {}
  var PET_OFF_K = "ptnote:" + RT_SLUG + ":petoff";   /* 2026-11-20 "이 시스템이 싫은 사람은 펫 집어넣기 옵션" — 켜면 동물·주머니 탭이 안 보임(먹이는 계속 모임) */
  function petOff() { try { return localStorage.getItem(PET_OFF_K) === "1"; } catch (e) { return false; } }
  function petOffSet(on) {
    try { if (on) localStorage.setItem(PET_OFF_K, "1"); else localStorage.removeItem(PET_OFF_K); } catch (e) {}
    document.documentElement.classList.toggle("pet-off", !!on);
    if (on) pfClose(); else if (M.pet && !COACH_MODE) setTimeout(pvPop, 600);
  }
  if (petOff()) document.documentElement.classList.add("pet-off");
  var PF_VIS = !M.pet;   /* pet 없는 회원 = 찾아오는 동물(2026-11-20) 대상 */
  if (PF_VIS && PF && PF.vp) M.pet = PF.vp;
  function petNight() { var h = new Date().getHours(); return h < 6; }   /* 밤 12시~새벽 6시 = 자는 시간 (2026-11-18) */
  function petSpawn(PET, F) {   /* F = 토롱이 친구 설정(2026-11-18), 없으면 주인공 */
    if (!F && (!PX[PET] || PETS.some(function (q) { return q.id === "main"; }))) return;
    if (!F) document.documentElement.setAttribute("data-pet", PET);   /* bunny = 김지수님 토롱이가 깡충깡충(2026-11-16) — 테마 그림 base.svg 그대로, 탭 위 빼꼼 그림은 숨김 */
    var wrap = document.createElement("div"); wrap.className = "petwalk"; wrap.setAttribute("aria-hidden", "true");
    if (F) wrap.innerHTML = '<div class="pet' + (PET === "bunny" ? " hop" : "") + ' sit fr fr-' + F.id + '">' + frSvg(F) + '</div>';
    else if (PET === "bunny") wrap.innerHTML = '<div class="pet hop sit">' + pfDeco(BNY_SVG, "main_b") + '</div>';
    else wrap.innerHTML = '<div class="pet sit pv-' + PET + '">' + pfDeco(petSvgOf(PET), PX[PET].key) + '</div>';
    document.body.appendChild(wrap);
    var pet = wrap.firstChild, x = F ? 70 + Math.random() * 190 : 70, HMS = (F && F.hop) || 420, dir = 1, tm = 0, W = PET === "bunny" ? 48 : 52, HOP = PET === "bunny", FLIP = true;
    pet.insertAdjacentHTML("beforeend", '<span class="pzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span><span class="pshd" aria-hidden="true"></span><span class="prub" aria-hidden="true"><i></i></span>');
    if (petNight()) { pet.classList.add("sleep"); }
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function place(ms, ease) { pet.style.transitionDuration = ms + "ms"; pet.style.transitionTimingFunction = ease || ""; pet.style.transform = "translateX(" + x + "px) scaleX(" + (FLIP ? dir : 1) + ")"; }
    pet.style.setProperty("--hop", HMS / 1000 + "s");
    place(0);
    /* 2026-12-12 장동욱 시안 1번 "부드럽게 걷고 돌아서기" — 출발·멈출 때 속도가 붙었다 줄고(ease), 방향 바꿀 땐 몸을 돌림(scaleX가 0을 지나며 0.23초), 깡충 폭도 조금씩 다르게 */
    function face(d, cb) {
      if (!FLIP || d === dir || still) { dir = d; place(0); cb(); return; }
      dir = d; place(230, "cubic-bezier(.4,0,.2,1)"); tm = setTimeout(cb, 240);
    }
    function moveTo(to, fast, done) {
      var max = Math.max(20, wrap.clientWidth - W - 8); to = Math.max(0, Math.min(max, to));
      if (Math.abs(to - x) < 3) { done(); return; }
      face(to > x ? 1 : -1, function () {
        if (HOP) {   /* 토끼는 미끄러지듯 걷지 않고 한 번에 한 칸씩 폴짝폴짝 — 첫·마지막 깡충은 작게, 사이 쉼은 조금씩 다르게 */
          var H = fast ? Math.min(HMS, 300) : HMS, tot = to - x, n = Math.max(fast ? 1 : 2, Math.round(Math.abs(tot) / (fast ? 44 : 42))), w = [], sw = 0, i = 0;
          for (var k = 0; k < n; k++) { w.push(n > 2 && (k === 0 || k === n - 1) ? .7 : fast ? 1 : .85 + Math.random() * .35); sw += w[k]; }
          pet.style.setProperty("--hop", H / 1000 + "s"); pet.classList.remove("sit");
          (function hop() {
            if (i >= n) { pet.classList.add("sit"); pet.style.setProperty("--hop", HMS / 1000 + "s"); done(); return; }
            x += tot * w[i++] / sw; pet.classList.remove("jump"); void pet.offsetWidth; pet.classList.add("jump"); place(H, "cubic-bezier(.3,.1,.5,1)");
            tm = setTimeout(function () { pet.classList.remove("jump"); tm = setTimeout(hop, fast ? 50 : 70 + Math.random() * 130); }, H);
          })();
          return;
        }
        var ms = Math.round(Math.abs(to - x) * (fast ? 9 : ((F && F.spd) || 26) * 1.1)); x = to;
        pet.classList.remove("sit"); pet.classList.add("walk"); if (fast) pet.classList.add("run");
        requestAnimationFrame(function () { requestAnimationFrame(function () { place(ms, fast ? "cubic-bezier(.3,0,.3,1)" : "cubic-bezier(.42,0,.36,1)"); }); });
        tm = setTimeout(function () { pet.classList.remove("walk", "run"); pet.classList.add("sit"); done(); }, ms + 80);
      });
    }
    /* 2026-12-12 시안 2번 "쉴 때 하는 행동" — 토끼 모양: 코 킁킁·귀 손질·몸 털기·두 발로 두리번·기지개·꾸벅 / 네 발 동물(고양이·뭉치·너굴이·곰곰이·달달이): 기지개·세수·하품·꼬리 살랑·꾸벅. 졸졸이·회색이는 하품·꾸벅 위주 */
    var IDLE = HOP ? [["sniff", 1150], ["groom", 1550], ["shake", 950], ["stand", 1850], ["stretch", 1450], ["nod", 2200]] : [["stretch", 1550], ["groomc", 1750], ["yawn", 1450], ["swish", 1800], ["nod", 2200]];
    if (F && /sleepy|c-gray/.test(F.id)) IDLE = HOP ? [["nod", 2600], ["stretch", 1450], ["sniff", 1150]] : [["nod", 2600], ["yawn", 1450], ["stretch", 1550]];
    var atm = 0;
    function clearAct() { clearTimeout(atm); pet.className = pet.className.replace(/(^|\s)(a-[a-z]+|still|slit|rub|purr|flop)(?=\s|$)/g, " ").replace(/\s+/g, " ").trim(); }
    function doAct(name, ms, done) {
      var four = !HOP && name === "stretch";   /* 네 발 동물 기지개는 선 자세로 */
      if (name === "nod") pet.classList.add("slit");
      if (four) { pet.classList.remove("sit"); pet.classList.add("walk", "still"); }
      if (name === "shake") setTimeout(dust, 250);
      pet.classList.add("a-" + name);
      atm = setTimeout(function () { pet.classList.remove("a-" + name, "slit", "still"); if (four) { pet.classList.remove("walk"); pet.classList.add("sit"); } if (done) done(); }, ms);
    }
    function dust() { for (var i = 0; i < 6; i++) { var d = fx("pdust", "", (Math.random() - .5) * 30, pet.getBoundingClientRect().height - 4, 700); d.style.setProperty("--dx", ((Math.random() - .5) * 46) + "px"); d.style.setProperty("--dy", (-4 - Math.random() * 16) + "px"); } }
    function next() {
      if (petNight()) { if (!pet.classList.contains("sleep")) { clearAct(); pet.classList.remove("walk", "jump"); pet.classList.add("sit", "sleep"); dir = 1; place(0); } tm = setTimeout(next, 60000); return; }
      pet.classList.remove("sleep");
      if (still || document.hidden) { tm = setTimeout(next, 4000); return; }
      if (Math.random() < .4) { var a = IDLE[Math.floor(Math.random() * IDLE.length)]; doAct(a[0], a[1], function () { tm = setTimeout(next, 1400 + Math.random() * 2600); }); return; }
      var max = Math.max(20, wrap.clientWidth - W - 8), lo = Math.min(phLo(), max - 20), to = lo + Math.random() * (max - lo);   /* 펫 집이 있으면 왼쪽 끝(집 자리)은 비움 */
      if (Math.abs(to - x) < 60) to = x < max / 2 ? max - Math.random() * 30 : lo + Math.random() * 30;
      moveTo(to, false, function () { tm = setTimeout(next, ((F && F.rest) || (HOP ? 3000 : 3500)) + Math.random() * (HOP ? 5500 : 6000)); });
    }
    /* 2026-11-17 장동욱 "만지면 좋아하거나 밥을 먹는다던지" — 동물을 누르면 멈춰서 반응: 쓰담쓰담(하트·웃는 눈) → 밥 먹기(당근·생선 냠냠) → 한마디(말풍선) 순서로 돌아가며.
       반응 그림(.petfx)은 화면 위 따로 떠 있는 칸이라 본문엔 영향 없음, 동물 몸만 눌림(.pet pointer-events auto) */
    var tapN = 0, busy = 0, HOME = false;
    var X = PX[PET] || PX.bunny, FOOD = X.ico(), LINES = X.lines;
    function fx(cls, html, dx, dy, ms) {
      var r = pet.getBoundingClientRect(), e = document.createElement("div");
      e.className = "petfx " + cls; e.innerHTML = html;
      e.style.left = (r.left + r.width / 2 + (dx || 0)) + "px"; e.style.top = (r.top + (dy || 0)) + "px";
      document.body.appendChild(e); setTimeout(function () { e.remove(); }, ms || 1600); return e;
    }
    function bubble(t, ms) { fx("pbub", esc(t), 0, -12, ms || 1900); }
    function hearts(n) { for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { fx("pheart", "♥", [-W / 2 - 4, W / 2 + 4, -W / 2 + 6][i % 3], 18 + (i % 3) * 4, 1300); }, i * 140); })(i); }
    function freeze() {
      clearTimeout(tm);
      try { var mt = new DOMMatrix(getComputedStyle(pet).transform); x = mt.m41; } catch (e) {}
      clearAct(); pet.classList.remove("walk", "jump"); pet.classList.add("sit"); place(0);
    }
    function react() {
      if (busy) { hearts(1); return; }
      busy = 1; freeze();
      var n = tapN++, R = F ? F.tap(n) : { k: n % 3 }, kind = R.k, end = 1800, cls = [];
      if (pet.classList.contains("sleep")) {   /* 자는 중(밤 12시~6시): 깨면 잠꼬대·"얼른 자요" 하고 다시 쿨쿨 */
        var SL = X.sl;
        pet.classList.add("wake"); bubble(SL[n % SL.length], 2000);
        setTimeout(function () { pet.classList.remove("wake"); busy = 0; }, 1600); return;
      }
      if (kind === 0) {   /* 쓰담쓰담 → 웃는 눈 + 하트 */
        cls = R.happy === false ? ["pat"] : ["happy", "pat"]; if (R.h !== 0) hearts(R.h || 3);
        bubble(R.say || X.pat);
      } else if (kind === 1) {   /* 밥 먹기 → 앞에 음식, 세 입에 냠냠 */
        end = 2600; cls = ["eat"];
        var f = fx("pfood", FOOD, (FLIP ? dir : 1) * 24, 20, 2400);
        bubble(R.say || X.eat, 2300);
        setTimeout(function () { f.classList.add("bite1"); }, 700); setTimeout(function () { f.classList.add("bite2"); }, 1300); setTimeout(function () { f.classList.add("gone"); }, 1900);
        setTimeout(function () { pet.classList.add("happy"); hearts(2); }, 2000);
      } else if (kind === 2) {   /* 한마디 → 폴짝 */
        cls = ["pethi"];  /* 2026-11-22 "hi"는 다크모드 .hi(홈 칸) 바탕이 붙어 박스가 생겨 이름 바꿈 */ bubble(R.say || LINES[Math.floor(Math.random() * LINES.length)], 2100);
      } else {   /* 도망(수줍이) → 반대쪽 끝으로 쪼르르 */
        cls = ["shy"]; end = 1500; bubble(R.say, 1400);
        setTimeout(function () { var mx = Math.max(20, wrap.clientWidth - W - 8); dir = x < mx / 2 ? 1 : -1; x = dir > 0 ? mx : 8; place(650); }, 300);
      }
      if (R.blush) cls.push("blush");
      cls.forEach(function (c) { pet.classList.add(c); });
      try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
      setTimeout(function () { pet.classList.remove("happy", "pat", "eat", "pethi", "shy", "blush"); busy = 0; tm = setTimeout(next, 1500 + Math.random() * 2500); }, end);
    }
    /* 꾹(0.6초) 누르면 친구 도감 — 2026-12-11 펫 집: 꾹 누른 채 집으로 끌어 놓으면 집에 들어감(phGrab), 제자리에서 떼면 도감 그대로 */
    /* 2026-12-12 시안 4번 "문질러 쓰다듬기" — 동물 위를 손가락으로 좌우로 문지르면 머리 위 하트 게이지가 차고(하트 퐁퐁), 가득 차면 토끼 모양은 녹아내리듯 벌러덩, 네 발 동물은 몸을 떨며 좋아함(말은 동물·친구마다) */
    var RUBV = 0, RUBF = 0, rubT = 0, rubD = 0, rubAcc = 0;
    var RUBL = { shy: "히잉… 좋아…", grumpy: "…흥, 좋긴 하네.", sleepy: "스르르… zZ", muscle: "근육 마사지 최고!", "c-black": "…좋긴 하다냥.", "c-pink": "냐앙… 좋아…", "c-gray": "골골… zZ" };
    function rubBar() { var b = pet.querySelector(".prub i"); if (b) b.style.transform = "scaleX(" + (RUBV / 100) + ")"; pet.classList.toggle("rubon", RUBV > 0); }
    function rubStart() {
      if (RUBF || pet.classList.contains("sleep") || (busy && busy !== 2)) return false;
      clearInterval(rubD); clearTimeout(rubT); busy = 2; freeze(); pet.classList.add("rub", "happy"); return true;
    }
    function rubAdd(d) {
      if (busy !== 2 || RUBF) return;
      RUBV = Math.min(100, RUBV + d * .32); rubAcc += d; rubBar();
      if (rubAcc > 34) { rubAcc = 0; hearts(1); }
      if (RUBV >= 100) {
        RUBF = 1; pet.classList.remove("rub"); hearts(4); pet.classList.add(HOP ? "flop" : "purr");
        bubble((F && RUBL[F.id]) || X.rub, 2400); try { navigator.vibrate && navigator.vibrate([12, 40, 12]); } catch (e) {}
        rubT = setTimeout(function () { pet.classList.remove("flop", "purr", "happy"); RUBF = 0; RUBV = 0; rubBar(); busy = 0; tm = setTimeout(next, 1500); }, 2600);
      }
    }
    function rubEnd() {
      if (busy !== 2 || RUBF) return;
      rubT = setTimeout(function () { pet.classList.remove("rub", "happy"); }, 300);
      rubD = setInterval(function () { RUBV = Math.max(0, RUBV - 4); rubBar(); if (!RUBV) clearInterval(rubD); }, 120);
      busy = 0; clearTimeout(tm); tm = setTimeout(next, 1800);
    }
    (function () { var lt = 0, sx = 0, sy = 0, g = null, rb = null, eat = 0;   /* 2026-12-11 "꾹 눌러도 안 집어져" — 폰은 터치 이벤트로(포인터는 길게 누르면 폰이 취소해 버림), 마우스·펜만 포인터 */
      function start(x, y) { rb = { lx: x, acc: 0, on: false }; sx = x; sy = y; g = null; clearTimeout(lt); lt = setTimeout(function () { lt = -1; g = phOn() ? phGrab(Q, sx, sy) : null; if (!g) frDex(); }, 500); }
      function move(x, y) {
        if (lt > 0 && Math.abs(x - sx) + Math.abs(y - sy) > 14) { clearTimeout(lt); lt = 0; }
        if (g) { g.move(x, y); return; }
        if (rb && lt !== -1) { var d = Math.abs(x - rb.lx); rb.lx = x; rb.acc += d; if (!rb.on && rb.acc > 22) { if (lt > 0) { clearTimeout(lt); lt = 0; } rb.on = rubStart(); if (rb.on) eat = 1; } if (rb.on) rubAdd(d); }
      }
      function rubOff() { if (rb && rb.on) rubEnd(); rb = null; }
      function end(x, y) { rubOff(); if (lt > 0) { clearTimeout(lt); lt = 0; } if (g) { var gg = g; g = null; gg.drop(x, y); } }
      function cancel() { rubOff(); if (lt > 0) { clearTimeout(lt); lt = 0; } if (g) { var gg = g; g = null; gg.cancel(); } }
      pet.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (t) start(t.clientX, t.clientY); }, { passive: true });
      pet.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (g || lt === -1 || (rb && rb.on)) e.preventDefault(); if (t) move(t.clientX, t.clientY); }, { passive: false });
      pet.addEventListener("touchend", function (e) { var t = e.changedTouches[0]; if (g || lt === -1 || (rb && rb.on)) e.preventDefault(); end(t ? t.clientX : sx, t ? t.clientY : sy); });
      pet.addEventListener("touchcancel", cancel);
      pet.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      function mouse(e) { return e.pointerType === "mouse" || e.pointerType === "pen"; }
      pet.addEventListener("pointerdown", function (e) { if (!mouse(e)) return; start(e.clientX, e.clientY); if (phOn()) try { pet.setPointerCapture(e.pointerId); } catch (x) {} });
      pet.addEventListener("pointermove", function (e) { if (mouse(e)) move(e.clientX, e.clientY); });
      pet.addEventListener("pointerup", function (e) { if (mouse(e)) end(e.clientX, e.clientY); });
      pet.addEventListener("pointercancel", function (e) { if (mouse(e)) cancel(); });
      pet.addEventListener("pointerleave", function (e) { if (mouse(e) && !g) { if (lt > 0) { clearTimeout(lt); lt = 0; } rubOff(); } });
      pet.addEventListener("click", function (e) { if (lt === -1 || eat) { lt = 0; eat = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      pet.addEventListener("pointerdown", function () { eat = 0; }, true); })();
    pet.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); react(); });
    /* 먹이주머니(2026-11-20): 동물 목록에 올림 — 레벨 치장(dress)·먹이 보고 달려가 먹기(goEat) */
    var PI = PFI[F ? F.id : X.key] || PFI.main_b;
    pet.insertAdjacentHTML("beforeend", '<span class="plv" aria-hidden="true">' + PI.fx.map(function (c) { return '<i>' + c + '</i>'; }).join("") + '</span>');
    pet.style.setProperty("--pfc", PI.c);
    var Q = { id: F ? F.id : "main", name: F ? F.name : X.qn, el: pet, wrap: wrap,
      svg: function () { return F ? frSvg(F) : pfDeco(petSvgOf(PET), X.key); },
      busy: function () { return !!busy; },
      hold: function (on) { clearTimeout(tm); if (on) { busy = 1; freeze(); } else { busy = 0; tm = setTimeout(next, 1200); } },   /* 펫 집(2026-12-11): 꾹 들어 올린 동안 멈춤 */
      home: function (on) { HOME = !!on; clearTimeout(tm); if (on) { busy = 1; wrap.style.display = "none"; } else { wrap.style.display = ""; busy = 0; x = Math.max(8, phLo() - 34); dir = 1; place(0); tm = setTimeout(next, 600); } },
      isHome: function () { return HOME; },
      /* 2026-12-12 시안 5·6·7번(공놀이·친구 인사·같이 운동) — 01-pet.js(toyThrow·frMeet·petWorkout)가 부름 */
      free: function () { return !busy && !HOME && wrap.isConnected && !pet.classList.contains("sleep") && !petNight() && !document.documentElement.classList.contains("pet-off"); },
      kind: function () { return F ? F.id : "main"; },
      getX: function () { try { var mt = new DOMMatrix(getComputedStyle(pet).transform); return mt.m41; } catch (e) { return x; } }, W: W,
      walkTo: function (tx, fast, cb) { busy = 3; freeze(); pet.classList.remove("happy"); moveTo(tx, fast, cb || function () {}); },
      face: function (d, cb) { face(d, cb || function () {}); },
      act: function (n, ms, cb) { doAct(n, ms, cb); },
      say: function (t, ms) { bubble(t, ms); }, hearts: function (n) { hearts(n); },
      happy: function (on) { pet.classList.toggle("happy", !!on); },
      rel: function (ms) { busy = 0; clearTimeout(tm); tm = setTimeout(next, ms || 1800 + Math.random() * 2000); },
      squat: function (t) { if (!Q.free()) return; busy = 3; freeze(); if (t) bubble(t, 900); doAct("squat", 640, function () { Q.rel(1500); }); },
      cheer: function (main) {
        if (!Q.free()) return; busy = 3; freeze(); pet.classList.add("happy"); hearts(3);
        if (main) { bubble(X.done || "오늘 운동 끝! 최고예요!", 2300); var C = ["#FF5C8A", "#FFB800", "#5CC8FF", "#7BD389", "#B48CFF"];
          for (var i = 0; i < 24; i++) { var c = fx("pcf", "", (Math.random() - .5) * 20, 6, 1800); c.style.background = C[i % 5]; c.style.setProperty("--dx", ((Math.random() - .5) * 300) + "px"); c.style.setProperty("--dy", (-40 + Math.random() * 90) + "px"); c.style.animationDelay = (Math.random() * .25) + "s"; } }
        doAct("cheer", 1520, function () { pet.classList.remove("happy"); Q.rel(1800); });
      },
      /* 2026-12-13 장동욱 "두 마리 이상 있으면 서로 공 찰려고" — 공놀이는 01-pet.js ballGame이 지휘, 펫은 쫓아가기·차기만 */
      chase: function (bx, arrived, slot) {   /* 공(왼쪽 bx, 폭 20) 옆으로 달려가서 공 쪽을 봄 → arrived(d). slot 1·2… = 뒤에 줄 서서 기다리는 자리(겹치지 않게, 2026-12-13) */
        busy = 3; freeze(); pet.classList.remove("happy");
        var d = bx + 10 > x + W / 2 ? 1 : -1, off = (slot || 0) * (W * .85 + 6);
        moveTo(d > 0 ? bx - W + 10 - off : bx + 16 + off, true, function () { face(bx + 10 > x + W / 2 ? 1 : -1, function () { arrived(dir); }); });
      },
      kick: function (cb, quick) {   /* 냥이·네 발은 엉덩이 씰룩 후 덮치기(quick이면 바로), 토끼 모양은 코로 톡 → cb()가 공을 굴림 */
        busy = 3; clearTimeout(tm); clearAct();
        if (HOP) { doAct("nudge", 500); tm = setTimeout(cb, 220); }
        else if (quick) { doAct("pounce", 450); tm = setTimeout(cb, 200); }
        else doAct("crouch", 820, function () { doAct("pounce", 450); tm = setTimeout(cb, 240); });
      },
      stop: function () { if (busy === 3) freeze(); },
      playing: function () { return busy === 3 && !HOME && wrap.isConnected; },
      getDir: function () { return dir; },
      dress: function () { var lv = pfLv(Q.id); pet.classList.remove("lv2", "lv3"); if (lv > 1) pet.classList.add("lv" + lv); },
      goEat: function (gx, n, pile) {
        busy = 1; freeze(); pet.classList.remove("sleep", "wake", "happy", "pat", "pethi", "shy");
        var mx = Math.max(20, wrap.clientWidth - W - 8);
        dir = gx > x + W / 2 ? 1 : -1;
        var tx = Math.max(0, Math.min(mx, dir > 0 ? gx - W * .8 : gx - W * .2));
        bubble(X.go, 1000);
        function eat() {
          dir = gx > x + W / 2 ? 1 : -1; place(0);
          pet.classList.remove("walk", "jump", "run"); pet.classList.add("sit", "eat", "pfeat");
          var T = Math.min(5200, 1500 + n * 130), sp = pile.querySelectorAll("span"), lab = pile.querySelector("b"), left = n;
          var bite = setInterval(function () {
            left = Math.max(0, left - Math.max(1, Math.round(n / 8)));
            if (lab) lab.textContent = left > 1 ? "×" + left : "";
            var keep = Math.ceil(sp.length * left / n); for (var i = keep; i < sp.length; i++) sp[i].classList.add("gone");
          }, T / 8);
          tm = setTimeout(function () {
            clearInterval(bite); pile.classList.add("bye"); setTimeout(function () { pile.remove(); }, 400);
            pet.classList.remove("eat", "pfeat"); pet.classList.add("happy"); hearts(3);
            var old = pfLv(Q.id); PF.xp = PF.xp || {}; PF.xp[Q.id] = (PF.xp[Q.id] || 0) + n; pfSave(true);
            var lv = pfLv(Q.id), xp = PF.xp[Q.id];
            if (lv > old) { Q.dress(); fx("pflvfx", "LEVEL UP!", 0, -16, 1800); setTimeout(function () { pfLevelUp(Q, lv); }, 900); }
            else bubble(lv < 3 ? "냠냠! 레벨업까지 " + (PF_LV[lv - 1] - xp) + "개" : X.full, 2000);
            try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
            tm = setTimeout(function () { pet.classList.remove("happy"); pet.style.setProperty("--hop", HMS / 1000 + "s"); busy = 0; tm = setTimeout(next, 2500); }, 1800);
          }, T);
        }
        if (Math.abs(tx - x) < 4) { tm = setTimeout(eat, 200); return; }
        if (HOP) {   /* 토끼는 빠르게 폴짝폴짝 */
          var hn = Math.max(1, Math.round(Math.abs(tx - x) / 44)), st = (tx - x) / hn, HF = Math.min(HMS, 300);
          pet.style.setProperty("--hop", HF / 1000 + "s"); pet.classList.remove("sit");
          (function hop() {
            if (hn-- <= 0) { pet.classList.add("sit"); eat(); return; }
            x += st; pet.classList.remove("jump"); void pet.offsetWidth; pet.classList.add("jump"); place(HF);
            tm = setTimeout(function () { pet.classList.remove("jump"); tm = setTimeout(hop, 60); }, HF);
          })();
        } else {   /* 고양이는 우다다 */
          var ms = Math.abs(tx - x) * 9; x = tx;
          pet.classList.remove("sit"); pet.classList.add("walk", "run");
          requestAnimationFrame(function () { requestAnimationFrame(function () { place(ms); }); });
          tm = setTimeout(eat, ms + 60);
        }
      } };
    PETS.push(Q); Q.dress();
    if (phOn() && phIsIn(Q.id)) { Q.home(true); phDraw(); }
    wrap.removeAttribute("aria-hidden"); pet.setAttribute("role", "button"); pet.setAttribute("aria-label", (F ? F.name : X.lab) + " 쓰다듬기");
    tm = setTimeout(next, F ? 900 + Math.random() * 3000 : 2500);
    window.addEventListener("resize", function () { var max = Math.max(20, wrap.clientWidth - W - 8); if (x > max) { x = max; place(0); } });
  }
  /* ---- 꾹 눌러 지우기 (2026-12-18 장동욱 "지울 때 실수 방지로 롱프레스 + 애니메이션" → 시안 C 번짐)
     data-hold 단 버튼: 1초 꾹 누르면 그 버튼을 대신 click(원래 지우기 코드가 그대로 돎) · 짧게 누른 클릭은 막고 알림 · 꾹 뒤 손 뗄 때 클릭도 막음.
     coach-tqqnlh/index.html에도 같은 코드가 있음(고치면 둘 다) */
  function holdDel(msg) {
    var HOLD = 1000, el = null, tm = 0;
    function off(b, back) { clearTimeout(tm); if (!b) return; b.classList.remove("hd-on"); if (back) b.classList.add("hd-back"); }
    document.addEventListener("pointerdown", function (e) {
      var b = e.target.closest && e.target.closest("[data-hold]"); if (!b || b.disabled || (e.button && e.button !== 0)) return;
      var r = b.getBoundingClientRect(); b.style.setProperty("--hx", (e.clientX - r.left) + "px"); b.style.setProperty("--hy", (e.clientY - r.top) + "px");
      off(el); el = b; b.classList.remove("hd-back", "hd-done", "hd-nudge"); void b.offsetWidth; b.classList.add("hd-on");
      tm = setTimeout(function () {
        if (el !== b) return; el = null; b.classList.remove("hd-on"); b.classList.add("hd-done"); b._hdSup = 1;
        try { navigator.vibrate && navigator.vibrate(30); } catch (x) {}
        b._hdOk = 1; b.click();
        setTimeout(function () { b.classList.remove("hd-done"); }, 700);
      }, HOLD);
    });
    function up() { if (el) { off(el, true); el = null; } }
    ["pointerup", "pointercancel"].forEach(function (ev) { document.addEventListener(ev, up); });
    document.addEventListener("pointermove", function (e) { if (el && !el.contains(document.elementFromPoint(e.clientX, e.clientY))) up(); });
    window.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-hold]"); if (!b) return;
      if (b._hdOk) { b._hdOk = 0; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (b._hdSup) { b._hdSup = 0; return; }
      b.classList.remove("hd-nudge"); void b.offsetWidth; b.classList.add("hd-nudge");
      msg("꾹 1초 눌러야 지워져요");
    }, true);
    document.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest("[data-hold]")) e.preventDefault(); });
  }
  holdDel(function (t) { try { attToast(t); } catch (e) {} });

  /* ---- 2026-12-19 빠른 저장(장동욱 "네 가지 다" 4번) — 창고 kv_set이 끊겨서 실패하면 버리지 않고 폰에 보관(KVQ) →
     인터넷 돌아올 때(online)·앱으로 돌아올 때·20초 뒤 다시 보냄. 창고에서 받을 때는 보관 중인 칸이 이김(kvqOverlay). 루틴 저장·사진은 여기 안 씀 */
  var KVQ_LS = "ptnote:" + RT_SLUG + ":kvq", KVQ = {}, KVQ_T = 0, KVQ_BUSY = false;
  try { KVQ = JSON.parse(localStorage.getItem(KVQ_LS) || "null") || {}; } catch (e) { KVQ = {}; }
  function kvqKeep() { try { if (Object.keys(KVQ).length) localStorage.setItem(KVQ_LS, JSON.stringify(KVQ)); else localStorage.removeItem(KVQ_LS); } catch (e) {} }
  function kvPut(k, v) {
    if (!ATT_API) return;
    delete KVQ[k]; kvqKeep();
    rtPost({ a: "kv_set", k: k, v: v }).catch(function () { KVQ[k] = v; kvqKeep(); kvqLater(); });
  }
  function kvqLater() { clearTimeout(KVQ_T); KVQ_T = setTimeout(kvFlush, 20000); }
  function kvFlush() {
    var ks = Object.keys(KVQ); if (!ATT_API || KVQ_BUSY || !ks.length) return;
    KVQ_BUSY = true;
    var k = ks[0], v = KVQ[k];
    rtPost({ a: "kv_set", k: k, v: v }).then(function () {
      KVQ_BUSY = false; if (KVQ[k] === v) delete KVQ[k]; kvqKeep(); kvFlush();
    }).catch(function () { KVQ_BUSY = false; kvqLater(); });
  }
  function kvqOverlay(kv) { if (kv && typeof kv === "object") for (var k in KVQ) kv[k] = KVQ[k]; }

  /* ---- 2026-12-19 스와이프(장동욱 "네 가지 다" 1번, 시안 _tools/test/gx-sian.html) — 운동 시작 세트 줄(.w2s-set) · 운동 탭 종목 카드(.w2c/.ex 안 .exchk)
     → 오른쪽으로 밀면 완료, 끝난 걸 ← 왼쪽으로 밀면 풀기. 실제 동작은 그 체크 버튼을 대신 click(원래 코드 그대로). 지우기는 안 함(꾹 누르기 holdDel 유지).
     화면 가장자리 24px에서 시작하면 무시(아이폰 뒤로 가기) · 루틴 고치는 중(RT_EDIT)엔 카드 끔(회원 고치기 카드 왼쪽 밀기 w2mCard와 안 겹치게) */
  var GX = null, GX_SUP = 0, GX_TH = 72;
  function gxTarget(t) {
    if (!t.closest) return null;
    var r = t.closest(".w2s-set"), b = r && r.querySelector("[data-w2set]");
    if (b) return { el: r, btn: b, set: 1 };
    if (RT_EDIT || document.documentElement.classList.contains("rts-open")) return null;
    var c = t.closest(".w2c, .ex"); b = c && c.querySelector(".exchk[data-chk]");
    return b ? { el: c, btn: b } : null;
  }
  function gxClear(el) { el.classList.remove("gx-mv", "gx-r", "gx-l", "gx-hot"); el.classList.add("gx-back"); el.style.removeProperty("--gx"); el.style.removeProperty("--gxo"); setTimeout(function () { el.classList.remove("gx-back"); }, 320); }
  document.addEventListener("pointerdown", function (e) {
    GX = null;
    if ((e.button && e.button !== 0) || e.clientX < 24 || e.clientX > window.innerWidth - 24) return;
    if (e.target.closest && e.target.closest("input, textarea, select, video, a, [data-hold], [data-w2fix]")) return;
    var T = gxTarget(e.target); if (!T) return;
    GX = { T: T, x0: e.clientX, y0: e.clientY, dx: 0, lock: 0, id: e.pointerId, on: T.btn.getAttribute("aria-pressed") === "true" };
  });
  document.addEventListener("pointermove", function (e) {
    var S = GX; if (!S || e.pointerId !== S.id) return;
    var mx = e.clientX - S.x0, my = e.clientY - S.y0, el = S.T.el;
    if (!S.lock) { if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.3) S.lock = 1; else { if (Math.abs(my) > 10) GX = null; return; } }
    if ((mx > 0 && S.on) || (mx < 0 && !S.on)) mx *= 0.15;   /* 할 일 없는 쪽은 살짝만 */
    S.dx = Math.max(-150, Math.min(150, mx));
    el.classList.add("gx-mv"); el.classList.toggle("gx-r", S.dx > 0); el.classList.toggle("gx-l", S.dx < 0);
    var hot = (S.dx > GX_TH && !S.on) || (S.dx < -GX_TH && S.on);
    if (hot && !el.classList.contains("gx-hot")) { try { navigator.vibrate && navigator.vibrate(8); } catch (x) {} }
    el.classList.toggle("gx-hot", hot);
    el.style.setProperty("--gx", S.dx.toFixed(1) + "px"); el.style.setProperty("--gxo", Math.min(1, Math.abs(S.dx) / GX_TH).toFixed(2));
  });
  function gxUp(e) {
    var S = GX; if (!S || e.pointerId !== S.id) return; GX = null;
    if (!S.lock) return;
    GX_SUP = Date.now(); gxClear(S.T.el);
    if ((S.dx > GX_TH && !S.on) || (S.dx < -GX_TH && S.on)) S.T.btn.click();
  }
  document.addEventListener("pointerup", gxUp); document.addEventListener("pointercancel", gxUp);
  window.addEventListener("click", function (e) {   /* 민 뒤 손 뗄 때 카드 눌림(자세히 열기) 막기 — 위 btn.click()은 isTrusted가 아니라 통과 */
    if (e.isTrusted && Date.now() - GX_SUP < 350 && e.target.closest && e.target.closest(".w2s-set, .w2c, .ex")) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* 2026-12-18 스켈레톤(시안 A 빛 지나가기) — 창고에서 불러오는 동안 "불러오는 중…" 글자 대신 회색 뼈대. CSS는 style.css .sk 블록 */
  function skB(w, h, x) { return '<i class="sk' + (x ? ' ' + x : '') + '" style="width:' + w + ';height:' + h + 'px"></i>'; }
  function skRows(n, round) {   /* 동그라미(또는 네모) + 두 줄 + 오른쪽 작은 알약 */
    var h = "";
    for (var i = 0; i < n; i++) h += '<div class="sk-card sk-row">' + skB("52px", 52, round ? "c" : "r") + '<div class="sk-col">' + skB("45%", 14) + skB("75%", 11) + '</div>' + skB("44px", 22, "p") + '</div>';
    return h;
  }
  function skInbody() {
    var t = "";
    for (var i = 0; i < 3; i++) t += '<div class="sk-tile">' + skB("60%", 11) + skB("85%", 24) + skB("45%", 10) + '</div>';
    return '<div class="panel ibpanel sk-box" aria-busy="true"><span class="sk-sr">기록을 불러오는 중이에요</span>' +
      '<div class="sk-row" style="justify-content:space-between">' + skB("110px", 16) + skB("70px", 12) + '</div>' +
      '<div class="sk-g3">' + t + '</div>' + skB("100%", 130, "r") + '</div>';
  }
  /* ---------------- 마이크로 인터랙션 (2026-12-19 장동욱 "마이크로 인터랙션도 이용해보자", 시안 6곳 전부)
     세트 체크(08 w2Session mx-just) · 쉬는 시간 링(08 mx-ring·mx-hot·mx-go) · 종목 불꽃(05 mxBurst·mx-sq) · 운동 끝 축하(08 mxFinish)
     · 숫자 굴러가기(아래 .w2-st 버튼 듣기 — 숫자 위/아래로 굴러감 + "+2.5" 떠오름) · 저장 알림(02 attToast mx-ok). CSS는 style.css "마이크로 인터랙션" 블록.
     폰 설정 '동작 줄이기'면 전부 꺼짐. */
  function mxRM() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function mxRe(el, c) { if (!el || mxRM()) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
  function mxBurst(el) {   /* 누른 동그라미 주위로 작은 불꽃 8개 (본문 밖 body에 붙임 — 다시 그려도 끊기지 않게) */
    if (!el || mxRM()) return;
    var r = el.getBoundingClientRect(); if (!r.width) return;
    var w = document.createElement("div"); w.className = "mx-burst"; w.setAttribute("aria-hidden", "true");
    w.style.left = Math.round(r.left + r.width / 2) + "px"; w.style.top = Math.round(r.top + r.height / 2) + "px";
    var h = ""; for (var i = 0; i < 8; i++) h += '<i style="--r:' + (i * 45) + 'deg"></i>';
    w.innerHTML = h; document.body.appendChild(w);
    setTimeout(function () { w.remove(); }, 800);
  }
  function mxFinish(ov) {   /* 운동 끝 화면: 체크 그리기·숫자 0부터·최고 기록 빛·색종이 */
    if (!ov || mxRM()) return;
    ov.classList.add("mx-fin");
    setTimeout(function () { ov.classList.remove("mx-fin"); }, 2600);
    Array.prototype.forEach.call(ov.querySelectorAll(".w2f-st b"), function (b) {
      var tn = b.firstChild; if (!tn || tn.nodeType !== 3) return;
      var to = parseInt(tn.nodeValue, 10); if (!(to > 0)) return;
      tn.nodeValue = "0"; var t0 = Date.now() + 350;
      (function tick() {
        if (!tn.parentNode) return;
        var k = Math.min(1, Math.max(0, (Date.now() - t0) / 900)), e = 1 - Math.pow(1 - k, 3);
        tn.nodeValue = String(Math.round(to * e));
        if (k < 1) requestAnimationFrame(tick);
      })();
    });
    var cf = document.createElement("div"); cf.className = "mx-cf"; cf.setAttribute("aria-hidden", "true");
    var cols = ["var(--seal)", "#FFB020", "#2E8B57", "#3B82F6", "#FFD24A", "#FF7AA2"], h = "";
    for (var i = 0; i < 26; i++) h += '<i style="left:' + ((i * 37) % 96 + 2) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (((i * 7) % 12) * 0.05 + 0.2).toFixed(2) + 's;animation-duration:' + (1.6 + (i % 5) * 0.18).toFixed(2) + 's"></i>';
    cf.innerHTML = h; ov.appendChild(cf);
    setTimeout(function () { cf.remove(); }, 3400);
  }
  var MX_ST = null;   /* 숫자 칸(.w2-st) −/+ 누르기 전 값 */
  function mxStVal(btn) { var st = btn && btn.closest && btn.closest(".w2-st"), v = st && st.querySelector("input, b"); if (!v) return null; var n = parseFloat(String(v.tagName === "INPUT" ? v.value : v.textContent).replace(",", ".")); return isNaN(n) ? 0 : n; }
  function mxStSel(btn) { var a = ["data-w2e", "data-w2a", "data-i", "data-j"], q = "button"; a.forEach(function (k) { var v = btn.getAttribute(k); if (v != null) q += "[" + k + '="' + String(v).replace(/"/g, "") + '"]'; }); return q; }
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".w2-st button"); MX_ST = b ? { q: mxStSel(b), v: mxStVal(b) } : null;
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".w2-st button"); if (!b || mxRM()) return;
    var q = mxStSel(b), old = MX_ST && MX_ST.q === q ? MX_ST.v : mxStVal(b); MX_ST = null;
    setTimeout(function () {
      var nb = document.querySelector(q) || (b.isConnected ? b : null); if (!nb) return;
      var nv = mxStVal(nb), st = nb.closest(".w2-st"), el = st && st.querySelector("input, b");
      if (nv == null || old == null || nv === old || !el) return;
      var up = nv > old; el.classList.remove("bump");
      mxRe(el, up ? "mx-ru" : "mx-rd");
      var r = el.getBoundingClientRect(), f = document.createElement("div"), d = Math.round((nv - old) * 10) / 10;
      f.className = "mx-fly"; f.setAttribute("aria-hidden", "true"); f.textContent = (d > 0 ? "+" : "−") + Math.abs(d);
      f.style.left = Math.round(r.left + r.width / 2) + "px"; f.style.top = Math.round(r.top - 14) + "px";
      document.body.appendChild(f); setTimeout(function () { f.remove(); }, 800);
    }, 0);
  }, true);

