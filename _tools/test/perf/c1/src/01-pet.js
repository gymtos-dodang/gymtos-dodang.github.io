  /* ---- 토롱이 친구들 (2026-11-18 장동욱 "각자 고유의 성격을 가진 토롱이들, 랜덤으로 나오는 날도 안 나오는 날도" + "약간 까칠한 토롱이도")
     주인공 토롱이(pet:"bunny") 회원만. 날마다(날짜+회원 주소로 정해짐) 0~2마리, 하루 동안은 같은 친구. 처음 만나면 "새 친구 발견!" + 도감(꾹 누르기) */
  var BNY_SVG = '<svg class="b-all" viewBox="0 -6 64 68" width="48" height="51"><g class="b-body"><circle cx="11" cy="44" r="5.2" fill="#fff" stroke="#B8325A" stroke-width="1.5"/><ellipse class="b-foot" cx="20" cy="56" rx="9" ry="3.8" fill="#FFE8EE" stroke="#B8325A" stroke-width="1.5"/><ellipse cx="25" cy="45" rx="14.5" ry="11.5" fill="#FFE8EE" stroke="#B8325A" stroke-width="1.5"/><!--B0--><g class="lvx lv-bag"><path d="M21.4 38.6Q24.4 49.6 34.4 50.9" fill="none" stroke="#C98A12" stroke-width="1.9" stroke-linecap="round"/><g transform="rotate(-16 17 43)"><rect x="10.8" y="36.6" width="12.4" height="13" rx="4.6" fill="#FFD15C" stroke="#B8325A" stroke-width="1.3"/><path d="M11.2 41.4q5.8 2.6 11.6 0" fill="none" stroke="#B8325A" stroke-width="1"/><rect x="13.4" y="43.6" width="7.2" height="4.4" rx="1.8" fill="#FFE9A8" stroke="#B8325A" stroke-width=".9"/><path d="M17 45.1c-.7-.8-1.9-.2-1.3.7l1.3 1.1 1.3-1.1c.6-.9-.6-1.5-1.3-.7z" fill="#FF6F91"/><path d="M13.2 38.6q1.6-.8 3.2 0" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".75"/></g></g><ellipse class="b-paw" cx="38" cy="56" rx="4.6" ry="3.4" fill="#FFE8EE" stroke="#B8325A" stroke-width="1.5"/><!--B--></g><g class="b-ears"><g transform="translate(11.2 1.2) scale(.48)"><ellipse cx="45" cy="17" rx="9" ry="20" transform="rotate(-12 45 17)" fill="#FFE8EE" stroke="#B8325A" stroke-width="3"/><ellipse cx="45" cy="19" rx="4" ry="13" transform="rotate(-12 45 19)" fill="#F7A9BC"/><path d="M68 36 C66 20 72 5 81 6 C90 7 106 16 104 27 C102 34 92 31 84 27 C81 31 79 35 77 37 Z" fill="#FFE8EE" stroke="#B8325A" stroke-width="3" stroke-linejoin="round"/><path d="M74 30 C73 20 77 12 82 12 C88 13 97 19 97 24 C93 25 87 22 82 20 C79 23 77 27 76 31 Z" fill="#F7A9BC"/></g></g><g class="b-head"><g transform="translate(11.2 1.2) scale(.48)"><ellipse cx="60" cy="60" rx="34" ry="30" fill="#FFE8EE" stroke="#B8325A" stroke-width="3"/><path d="M27 50 Q60 34 93 50 L92 58 Q60 43 28 58 Z" fill="#D6204F" stroke="#B8325A" stroke-width="2" stroke-linejoin="round"/><g class="b-eyes"><ellipse cx="47" cy="65" rx="5.4" ry="7" fill="#4A2030"/><circle cx="49" cy="62" r="2.1" fill="#fff"/><circle cx="45.4" cy="67.6" r="1" fill="#fff"/><ellipse cx="73" cy="65" rx="5.4" ry="7" fill="#4A2030"/><circle cx="75" cy="62" r="2.1" fill="#fff"/><circle cx="71.4" cy="67.6" r="1" fill="#fff"/></g><g class="b-sleep"><path d="M40 64.5q7 6 14 0M66 64.5q7 6 14 0" fill="none" stroke="#4A2030" stroke-width="3.2" stroke-linecap="round"/></g><g class="b-slit"><path d="M40 66.2q7 1.6 14 0M66 66.2q7 1.6 14 0" fill="none" stroke="#4A2030" stroke-width="3.6" stroke-linecap="round"/><path d="M38.5 62.5q8.5 -2 17 0M64.5 62.5q8.5 -2 17 0" fill="none" stroke="#4A2030" stroke-width="1.6" stroke-linecap="round" opacity=".55"/></g><g class="b-happy"><path d="M41 67q6-8 12 0M67 67q6-8 12 0" fill="none" stroke="#4A2030" stroke-width="3.4" stroke-linecap="round"/></g><ellipse cx="37" cy="76" rx="6.5" ry="4" fill="#FF8FA8" opacity=".8"/><ellipse cx="83" cy="76" rx="6.5" ry="4" fill="#FF8FA8" opacity=".8"/><ellipse class="b-yawn" cx="60" cy="77" rx="5" ry="6.5" fill="#B8325A"/><path class="b-mouth" d="M56 73 Q58 76 60 73 Q62 76 64 73" fill="none" stroke="#B8325A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g><!--H--></g></svg>';
  var FR = [
    { id: "muscle", name: "근육이", desc: "덤벨을 놓지 않는 운동광. 쉬는 시간에도 한 세트 더!", fur: "#ECECF1", line: "#5A5A66", band: "#2B2B33",
      acc: '',
      tap: function (n) { return [{ k: 2, say: "한 세트 더!" }, { k: 0, say: "근육 만져 볼래요? 💪", h: 2 }, { k: 2, say: "근육은 배신 안 해!" }][n % 3]; } },
    { id: "sleepy", name: "졸졸이", desc: "언제나 5분만 더… 느릿느릿 꾸벅꾸벅 조는 잠꾸러기.", fur: "#E1EEFB", line: "#4C6E9A", band: "#7FA8E0", hop: 640, rest: 6500,
      acc: '<text class="zz" x="50" y="8" font-size="10" font-weight="900" fill="#4C6E9A">z</text><text class="zz z2" x="56" y="1" font-size="7" font-weight="900" fill="#4C6E9A">z</text>',
      tap: function (n) { return { k: 0, happy: false, h: 1, say: ["으음… 5분만…", "졸려요… zZ", "어? 벌써 운동 가요?"][n % 3] }; } },
    { id: "bolt", name: "번개", desc: "가만히 있질 못하는 스피드광. 유산소가 제일 좋아!", fur: "#FFF3C2", line: "#A9810C", band: "#FF8A00", hop: 290, rest: 700,
      acc: '<path class="acc" d="M24.5 37.5l-4.2 7.2h4.1l-2.9 7.1 8.2-9.3h-4.2l3.1-5z" fill="#FFB300" stroke="#A9810C" stroke-width=".8" stroke-linejoin="round"/>',
      tap: function (n) { return { k: 2, say: ["유산소 가자!", "더 빨리! 더 빨리!", "심박수 올려~!"][n % 3] }; } },
    { id: "foodie", name: "냠냠이", desc: "볼이 빵빵한 먹보. 단백질은 절대 안 거른다.", fur: "#FFE6CF", line: "#BF6129", band: "#FF7A45",
      acc: '<circle cx="28.6" cy="37.8" r="3.9" fill="#FF9F80" opacity=".8"/><circle cx="51.2" cy="37.8" r="3.9" fill="#FF9F80" opacity=".8"/>',
      tap: function (n) { return n % 2 ? { k: 2, say: "단백질 챙겼어요?" } : { k: 1, say: "단백질 냠냠!" }; } },
    { id: "shy", name: "수줍이", desc: "부끄럼쟁이. 누르면 화들짝 놀라 도망가요.", fur: "#F1E6FB", line: "#7D5BA6", band: "#C9A6F0",
      acc: '<circle cx="28.6" cy="37.8" r="3.6" fill="#FF8FB1" opacity=".85"/><circle cx="51.2" cy="37.8" r="3.6" fill="#FF8FB1" opacity=".85"/>',
      tap: function (n) { return { k: 3, say: ["부, 부끄러워…", "히익!", "…아, 안녕"][n % 3] }; } },
    { id: "grumpy", name: "까칠이", desc: "툴툴대는 츤데레. 자꾸 만지면… 사실 챙겨 줘요.", fur: "#D5DAF0", line: "#2E3A6B", band: "#2E3A6B",
      acc: '<path d="M29.4 27.6l7 2.6M50.6 27.6l-7 2.6" stroke="#2E3A6B" stroke-width="1.7" stroke-linecap="round"/><g class="gblush"><circle cx="28.6" cy="37.8" r="3.6" fill="#FF7A9A" opacity=".9"/><circle cx="51.2" cy="37.8" r="3.6" fill="#FF7A9A" opacity=".9"/></g>',
      tap: function (n) { return n % 5 < 3 ? { k: 2, say: ["…뭐.", "만지지 마.", "흥."][n % 5] } : { k: 0, happy: false, h: 1, blush: 1, say: n % 5 === 3 ? "…그래도 오늘 운동은 했지?" : "…잘했네. 흥." }; } }
  ];
  var CAT_SVG = '<svg viewBox="0 0 64 48" width="52" height="39"><g class="p-walk"><path class="p-tail" d="M12 30 C4 28 3 18 8 14" fill="none" stroke="#F3D9B8" stroke-width="4.5" stroke-linecap="round"/><g class="p-legs"><g class="lg a"><path d="M16 30c-.6 4-.4 7 .3 10.5h4.4c.7-3.5.9-6.5.3-10.5z" fill="#EBCBA4"/><ellipse cx="19.2" cy="42.3" rx="3.3" ry="2.3" fill="#fff"/></g><g class="lg b"><path d="M22 30c-.6 4-.4 7 .3 10.5h4.4c.7-3.5.9-6.5.3-10.5z" fill="#FFF3E2"/><ellipse cx="25.2" cy="42.3" rx="3.3" ry="2.3" fill="#fff"/></g><g class="lg b"><path d="M36 30c-.6 4-.4 7 .3 10.5h4.4c.7-3.5.9-6.5.3-10.5z" fill="#EBCBA4"/><ellipse cx="39.2" cy="42.3" rx="3.3" ry="2.3" fill="#fff"/></g><g class="lg a"><path d="M42 30c-.6 4-.4 7 .3 10.5h4.4c.7-3.5.9-6.5.3-10.5z" fill="#FFF3E2"/><ellipse cx="45.2" cy="42.3" rx="3.3" ry="2.3" fill="#fff"/></g></g><ellipse cx="30" cy="30" rx="18" ry="9.5" fill="#FFF3E2"/><path d="M20 22.5c5-2.5 13-2.5 18 0" fill="none" stroke="#F3D9B8" stroke-width="3" stroke-linecap="round"/><g class="lvx lv-bag"><path d="M23.4 24.6v7M31.4 24.6v7" stroke="#C98A12" stroke-width="1.3" stroke-linecap="round"/><rect x="20.6" y="15.4" width="13" height="9.6" rx="3.6" fill="#FFD15C" stroke="#C98A12" stroke-width="1.2"/><rect x="23" y="19.4" width="8.2" height="4.2" rx="1.8" fill="#FFE9A8" stroke="#C98A12" stroke-width=".9"/><path d="M27.1 20.8c-.8-.9-2.1-.2-1.5.8l1.5 1.3 1.5-1.3c.6-1-.7-1.7-1.5-.8z" fill="#FF6F91"/></g><!--W--></g><g class="p-sit"><path class="p-tail" d="M16 42 C6 42 4 34 9 30" fill="none" stroke="#F3D9B8" stroke-width="4.5" stroke-linecap="round"/><path d="M16 44c0-14 6-21 15-21s15 7 15 21z" fill="#FFF3E2"/><ellipse cx="36" cy="43.5" rx="4" ry="2.5" fill="#fff"/><ellipse cx="45" cy="43.5" rx="4" ry="2.5" fill="#fff"/><g class="lvx lv-bag"><rect x="13.6" y="29" width="11" height="11" rx="3.6" fill="#FFD15C" stroke="#C98A12" stroke-width="1.2"/><rect x="15.6" y="33.6" width="7" height="4.4" rx="1.8" fill="#FFE9A8" stroke="#C98A12" stroke-width=".9"/><path d="M19.1 35c-.8-.9-2.1-.2-1.5.8l1.5 1.3 1.5-1.3c.6-1-.7-1.7-1.5-.8z" fill="#FF6F91"/><path d="M24.4 31.4q4 1 6.4 4" fill="none" stroke="#C98A12" stroke-width="1.2" stroke-linecap="round"/></g><!--S--></g><g class="p-head"><path d="M35 11l2-9 7 5z" fill="#FFF3E2"/><path d="M50 7l7-5 1 9z" fill="#FFF3E2"/><path d="M37.5 8.5l1-4 3.2 2.3z" fill="#F7B6C6"/><path d="M52.5 6.8l3.2-2.3.5 4z" fill="#F7B6C6"/><ellipse cx="46.5" cy="17" rx="12.5" ry="10.5" fill="#FFF3E2"/><path d="M40 7.5c2 2 4 2.5 6.500 2.500" fill="none" stroke="#F3D9B8" stroke-width="2.4" stroke-linecap="round"/><g class="p-eyes"><ellipse cx="42" cy="16.500" rx="1.7" ry="2.2" fill="#3A2E2E"/><ellipse cx="51.500" cy="16.500" rx="1.7" ry="2.2" fill="#3A2E2E"/></g><g class="p-sleep"><path d="M40.1 16q1.9 2 3.8 0M49.6 16q1.9 2 3.8 0" fill="none" stroke="#3A2E2E" stroke-width="1.1" stroke-linecap="round"/></g><g class="p-slit"><path d="M40.1 16.9q1.9 .5 3.8 0M49.6 16.9q1.9 .5 3.8 0" fill="none" stroke="#3A2E2E" stroke-width="1.3" stroke-linecap="round"/></g><g class="p-happy"><path d="M40 17.4q2-2.6 4 0M49.5 17.4q2-2.6 4 0" fill="none" stroke="#3A2E2E" stroke-width="1.3" stroke-linecap="round"/></g><ellipse cx="38.800" cy="20.500" rx="2.4" ry="1.500" fill="#F9B9C8" opacity=".8"/><ellipse cx="54.800" cy="20.500" rx="2.4" ry="1.500" fill="#F9B9C8" opacity=".8"/><path d="M46 19.300l.9 1 .9-1z" fill="#E98AA2"/><path d="M44.800 21.600q1.050 1.100 2.100 0q1.050 1.100 2.100 0" fill="none" stroke="#3A2E2E" stroke-width=".9" stroke-linecap="round"/><path d="M40.500 26.200l-4-2.200v4.400zM42.500 26.200l4-2.200v4.400z" fill="#D6204F"/><circle cx="41.500" cy="26.200" r="1.500" fill="#B8173F"/><ellipse class="p-yawn" cx="46.6" cy="22.6" rx="1.9" ry="2.5" fill="#B8325A"/><ellipse class="p-paw" cx="44" cy="29" rx="3" ry="2.6" fill="#FFF3E2" stroke="#EBCBA4" stroke-width=".6"/><!--H--></g></svg>';
  /* 2026-11-20 찾아오는 동물(장동욱 "강아지·라쿤·곰·수달 추가, 랜덤 지급 — 바로 말고 어느 정도 출석하고 열심히 하면 '강아지가 찾아왔어요!'", 고양이·토끼는 유정·지수 전용이라 뺌).
     pet 없는 회원: 먹이주머니 기준선부터 활동 점수(배지 4·인바디 3·출석 2·종목 ✓ 2) PV_N점 + 출석 PV_A일이 쌓이면 4마리 중 하나가 랜덤으로 찾아옴 → PF.vp에 저장(창고 mw:<주소>:pet).
     그림은 고양이 뼈대(CAT_SVG)에 귀·얼굴·꼬리·색만 바꿔 씀(mkPetSvg) → 걷기·앉기·반응·치장(W·S·H 칸) 그대로 동작. */
  var PV_T = ["dog", "raccoon", "bear", "otter"], PV_N = 60, PV_A = 3;
  function pvIco(vb, r, d, w0) { return function (w) { w = w || w0; return '<svg viewBox="' + vb + '" width="' + w + '" height="' + Math.round(w * r) + '">' + d + '</svg>'; }; }
  var PX = {
    bunny: { qn: "토롱이", lab: "토롱이", food: "당근", pat: "헤헤 좋아요!", eat: "당근 냠냠!", go: "당근이다!", full: "배불러요! ♡", rub: "녹아내려요~", toy: "재밌어요! 또 해요!", done: "오늘 운동 끝! 최고예요!", key: "main_b",
      lines: ["오늘도 운동 가자!", "깡충! 같이 뛰자!", "물 많이 마셔요!", "스트레칭 잊지 마요!", "최고예요! ♡", "근육아 자라라~"],
      sl: ["쿨쿨… zZ", "흐암… 지금 몇 시예요? 얼른 자요!", "음냐… 근육은 잘 때 자라요…", "쉿… 내일 운동하려면 자야 해요"],
      ico: pvIco("0 0 40 40", 1, '<path d="M14 13c-3-6-1-10 2-11 1 3 0 6-1 8M17 12c0-6 4-9 7-8-1 3-3 6-5 8M18 13c3-4 8-5 10-3-2 2-6 4-9 4" fill="#5DBB63" stroke="#3E8E45" stroke-width="1.2" stroke-linejoin="round"/><path d="M13 14c4-4 10-3 11 2L12 37c-2 2-5 0-4-3z" fill="#FF8A3D" stroke="#D9601E" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 21l4 1M11 27l4 1M10 32l3 .8" stroke="#D9601E" stroke-width="1.4" stroke-linecap="round"/>', 26) },
    cat: { qn: "냥이", lab: "고양이", food: "생선", pat: "골골골~ 좋아냥", eat: "생선 냠냠!", go: "생선이다냥!", full: "배부르다냥 ♡", rub: "골골골골…", toy: "재밌다냥!", done: "오늘 운동 끝이다냥! 최고냥!", key: "main_c",
      lines: ["냥~ 오늘도 화이팅!", "쓰담쓰담 좋아냥", "물 마셨냥?", "운동 끝나면 꿀잠냥", "멋지다냥 ♡", "스트레칭도 하자냥"],
      sl: ["쿨쿨… zZ", "흐암… 지금 몇 시냥? 얼른 자라냥", "음냐… 생선… 냠…", "쉿… 내일 운동하려면 자야 한다냥"],
      ico: pvIco("0 0 44 30", .68, '<path d="M6 15c6-10 22-12 30 0-8 12-24 10-30 0z" fill="#8EC5E8" stroke="#4E8DB8" stroke-width="1.6"/><path d="M36 15l7-7v14z" fill="#8EC5E8" stroke="#4E8DB8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="13" cy="13" r="1.8" fill="#24324A"/><path d="M20 9c2 4 2 8 0 12M25 9c2 4 2 8 0 12" fill="none" stroke="#4E8DB8" stroke-width="1.2" stroke-linecap="round"/>', 30) },
    dog: { qn: "뭉치", lab: "뭉치", kind: "강아지", food: "뼈다귀", pat: "헥헥 좋아멍!", eat: "뼈다귀 냠냠!", go: "뼈다귀다멍!", full: "배부르다멍 ♡", rub: "헥헥! 너무 좋아멍!", toy: "또 던져 줘멍!", done: "오늘 운동 끝이다멍! 최고멍!", key: "main_dog",
      desc: "꼬리를 살랑살랑 흔드는 황금빛 강아지. 산책이랑 공놀이가 제일 좋아!",
      lines: ["오늘도 운동 가자멍!", "꼬리 살랑살랑~ 최고멍!", "물 많이 마셨멍?", "스트레칭 같이 하자멍!", "멋져요! ♡", "근육 쑥쑥 자라라멍~"],
      sl: ["쿨쿨… zZ", "흐암… 지금 몇 시멍? 얼른 자요!", "음냐… 뼈다귀… 냠…", "쉿… 내일 운동하려면 자야 한다멍"],
      ico: pvIco("0 0 44 26", .6, '<g fill="#B98A52"><rect x="8" y="9.4" width="28" height="7.2" rx="3.6"/><circle cx="8.6" cy="8.6" r="5.2"/><circle cx="8.6" cy="17.4" r="5.2"/><circle cx="35.4" cy="8.6" r="5.2"/><circle cx="35.4" cy="17.4" r="5.2"/></g><g fill="#FFF3DC"><rect x="8" y="10.6" width="28" height="4.8" rx="2.4"/><circle cx="8.6" cy="8.6" r="3.8"/><circle cx="8.6" cy="17.4" r="3.8"/><circle cx="35.4" cy="8.6" r="3.8"/><circle cx="35.4" cy="17.4" r="3.8"/></g>', 30) },
    raccoon: { qn: "너굴이", lab: "너굴이", kind: "라쿤", food: "사과", pat: "너굴너굴~ 좋아!", eat: "사과 냠냠!", go: "사과다! 씻어 먹어야지!", full: "배부르다 너굴 ♡", rub: "너굴너굴~ 시원해!", toy: "공 굴리기 최고!", done: "오늘 운동 해치웠다! 최고!", key: "main_rac",
      desc: "눈가에 까만 가면을 쓴 장난꾸러기 라쿤. 먹기 전엔 꼭 손을 씻어요.",
      lines: ["오늘 운동도 몰래몰래 해치우자!", "너굴너굴~ 기분 최고!", "물 마셨어요? 난 사과 씻는 중!", "스트레칭은 꼼꼼하게!", "오늘도 멋져요 ♡", "근육은 내가 지켜 줄게!"],
      sl: ["쿨쿨… zZ", "흐암… 밤엔 원래 내가 노는 시간인데… 얼른 자요!", "음냐… 사과… 씻어야지…", "쉿… 내일 운동하려면 자야 해요"],
      ico: pvIco("0 0 40 40", 1, '<path d="M20 12c-4-3-13-2-13 9 0 10 7 16 13 13 6 3 13-3 13-13 0-11-9-12-13-9z" fill="#FF5A5F" stroke="#C0303A" stroke-width="1.6"/><path d="M20 12c0-3 1-6 3-7" stroke="#7A4A22" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M22.5 8.5c3-3.4 7.5-3.4 9.5-1.2-2.4 3-6.6 3.2-9.5 1.2z" fill="#5DBB63" stroke="#3E8E45" stroke-width="1"/><ellipse cx="13.5" cy="19" rx="2" ry="3.2" fill="#FFFFFF" opacity=".55"/>', 26) },
    bear: { qn: "곰곰이", lab: "곰곰이", kind: "곰", food: "꿀", pat: "포근포근 좋다곰!", eat: "꿀 냠냠!", go: "꿀이다곰!", full: "배부르다곰 ♡", rub: "포근포근~ 좋다곰", toy: "공놀이 재밌다곰!", done: "오늘 운동 끝이다곰! 최고곰!", key: "main_bear",
      desc: "힘세고 포근한 갈색 곰. 꿀 한 숟갈이면 기운이 펄펄!",
      lines: ["오늘도 힘내자곰!", "곰처럼 튼튼해지자!", "물 많이 마셨곰?", "스트레칭은 천천히곰~", "최고다곰 ♡", "근육 키워서 겨울잠 준비곰!"],
      sl: ["쿨쿨… zZ", "흐암… 겨울잠 자는 중이곰… 얼른 자요!", "음냐… 꿀… 달다…", "쉿… 내일 운동하려면 자야 한다곰"],
      ico: pvIco("0 0 40 40", 1, '<rect x="11" y="5" width="18" height="6.4" rx="2.2" fill="#B9773A" stroke="#7A4A22" stroke-width="1.4"/><path d="M9.6 14.4c0-2.2 1.8-3.4 4-3.4h12.8c2.2 0 4 1.2 4 3.4V30c0 4-3 6.4-6.4 6.4h-8c-3.4 0-6.4-2.4-6.4-6.4z" fill="#FFB52E" stroke="#C87A10" stroke-width="1.6"/><path d="M10.4 14.6h19.2v3c-1.6 0-1.8 4-3.6 4s-1.4-3-3-3-1.8 5-3.8 5-1.8-4.2-3.6-4.2-1.8 2-5.2 1.2z" fill="#FFE08A"/><ellipse cx="15" cy="27" rx="1.8" ry="3.4" fill="#FFFFFF" opacity=".45"/>', 26) },
    otter: { qn: "달달이", lab: "달달이", kind: "수달", food: "조개", pat: "꺄르르 좋아달!", eat: "조개 톡톡 냠냠!", go: "조개다달!", full: "배부르다달 ♡", rub: "꺄르르~ 간지러워달!", toy: "데굴데굴 재밌달!", done: "오늘 운동 끝이달! 최고달!", key: "main_ott",
      desc: "물놀이를 좋아하는 수달. 배 위에 조개를 올리고 톡톡 깨 먹어요.",
      lines: ["오늘도 첨벙첨벙 운동 가자!", "헤엄치듯 가볍게~", "물 많이 마셨달?", "스트레칭 쭉쭉 하자달!", "멋져요 ♡", "조개 깨는 힘은 근력에서!"],
      sl: ["쿨쿨… zZ", "흐암… 물 위에 둥둥… 얼른 자요!", "음냐… 조개… 톡톡…", "쉿… 내일 운동하려면 자야 한다달"],
      ico: pvIco("0 0 40 36", .9, '<path d="M20 30L6 18C6 9 13 4 20 4s14 5 14 14z" fill="#FFB8C6" stroke="#D96A86" stroke-width="1.6" stroke-linejoin="round"/><path d="M20 30L13.5 6.5M20 30V4.4M20 30l6.5-23.5M20 30L8.4 12M20 30l11.6-18" stroke="#D96A86" stroke-width="1.1"/><path d="M15 29.6h10l-2 3.4h-6z" fill="#FFB8C6" stroke="#D96A86" stroke-width="1.3" stroke-linejoin="round"/>', 28) }
  };
  function petX() { return PX[M.pet] || PX.bunny; }
  function jo(w, a, b) { var c = (w || "").charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); }
  /* 고양이 뼈대에서 바꿀 조각 */
  var PVS = {
    ears: '<path d="M35 11l2-9 7 5z" fill="#FFF3E2"/><path d="M50 7l7-5 1 9z" fill="#FFF3E2"/><path d="M37.5 8.5l1-4 3.2 2.3z" fill="#F7B6C6"/><path d="M52.5 6.8l3.2-2.3.5 4z" fill="#F7B6C6"/>',
    head: '<ellipse cx="46.5" cy="17" rx="12.5" ry="10.5" fill="#FFF3E2"/>',
    brow: '<path d="M40 7.5c2 2 4 2.5 6.500 2.500" fill="none" stroke="#F3D9B8" stroke-width="2.4" stroke-linecap="round"/>',
    nose: '<path d="M46 19.300l.9 1 .9-1z" fill="#E98AA2"/>',
    bow: '<path d="M40.500 26.200l-4-2.200v4.400zM42.500 26.200l4-2.200v4.400z" fill="#D6204F"/><circle cx="41.500" cy="26.200" r="1.500" fill="#B8173F"/>',
    tw: '<path class="p-tail" d="M12 30 C4 28 3 18 8 14" fill="none" stroke="#F3D9B8" stroke-width="4.5" stroke-linecap="round"/>',
    ts: '<path class="p-tail" d="M16 42 C6 42 4 34 9 30" fill="none" stroke="#F3D9B8" stroke-width="4.5" stroke-linecap="round"/>'
  };
  var NOSE = '<ellipse cx="46.9" cy="19.6" rx="1.9" ry="1.3" fill="#2E2426"/><ellipse cx="46.4" cy="19.2" rx=".6" ry=".35" fill="#FFFFFF" opacity=".7"/>';
  var PVD = {   /* fur 몸·stripe 등 무늬·leg 뒷다리·foot 발 · ears(머리 뒤)·post(머리 위)·brow·nose·bow·tw/ts 꼬리 */
    dog: { fur: "#F6DDB2", stripe: "#E0B074", leg: "#EBC892", foot: "#FFF8EC", ears: "",
      post: '<path d="M37 9.6c-4.4-.4-7.4 3.8-7 9.6.2 3.2 2.8 4.8 4.8 3 1.8-1.8 2.6-6.4 3.6-10.6z" fill="#B97F4A"/><path d="M56 9.6c4.4-.4 7.4 3.8 7 9.6-.2 3.2-2.8 4.8-4.8 3-1.8-1.8-2.6-6.4-3.6-10.6z" fill="#B97F4A"/><ellipse cx="46.6" cy="21.2" rx="5.4" ry="3.8" fill="#FFF8EC"/><ellipse cx="51.6" cy="14.6" rx="3.6" ry="3.2" fill="#E8B87C" opacity=".55"/>',
      brow: "", nose: NOSE, bow: '<g class="pv-collar"><path d="M36.6 25.4q9.9 4.6 19.8 0" fill="none" stroke="#E1141E" stroke-width="2.2" stroke-linecap="round"/><circle cx="46.5" cy="28.6" r="1.6" fill="#FFCF3F" stroke="#B8860B" stroke-width=".6"/></g>',
      tw: '<path class="p-tail" d="M12 28 C7 26 6.5 20 9.5 16" fill="none" stroke="#E0B074" stroke-width="4" stroke-linecap="round"/>',
      ts: '<path class="p-tail" d="M16 42 C9.5 41.5 8.5 36.5 11 32.5" fill="none" stroke="#E0B074" stroke-width="4" stroke-linecap="round"/>' },
    raccoon: { fur: "#BDB7B3", stripe: "#8E8784", leg: "#4E4749", foot: "#3E3839",
      ears: '<path d="M35.4 11.6c-.8-4.4 1.2-8 4.6-8.8 1.8 2.2 2.4 5 1.8 7.4z" fill="#BDB7B3" stroke="#4E4749" stroke-width=".9"/><path d="M57.6 11.6c.8-4.4-1.2-8-4.6-8.8-1.8 2.2-2.4 5-1.8 7.4z" fill="#BDB7B3" stroke="#4E4749" stroke-width=".9"/><path d="M37.2 10.2c-.2-2.6.8-4.6 2.4-5.4.8 1.4 1.1 2.8.9 4.2z" fill="#F4F0EC"/><path d="M55.8 10.2c.2-2.6-.8-4.6-2.4-5.4-.8 1.4-1.1 2.8-.9 4.2z" fill="#F4F0EC"/>',
      post: '<path d="M37.4 12.6q4.6-2.4 8.2.6 1-.6 1.8 0 3.6-3 8.2-.6" fill="none" stroke="#F4F0EC" stroke-width="1.6" stroke-linecap="round"/><path d="M36.6 15.6c0-2.4 2.8-3.6 5.4-3.2 2 .3 3.4 1.4 4.5 2.4 1.1-1 2.5-2.1 4.5-2.4 2.6-.4 5.4.8 5.4 3.2 0 2.6-2.6 4-5.2 3.6-2-.3-3.6-1.4-4.7-2.4-1.1 1-2.7 2.1-4.7 2.4-2.6.4-5.2-1-5.2-3.6z" fill="#5A5254"/><ellipse cx="46.6" cy="21.4" rx="5" ry="3.4" fill="#F4F0EC"/>',
      brow: '<path d="M46.5 7v4" stroke="#6E6668" stroke-width="2" stroke-linecap="round"/>', nose: NOSE, bow: "", eye: "#140F10", lid: "#FFFFFF",
      tw: '<g class="p-tail"><path d="M12 30 C4 28 2.4 19.5 6.4 14.6" fill="none" stroke="#BDB7B3" stroke-width="6" stroke-linecap="round"/><path d="M12 30 C4 28 2.4 19.5 6.4 14.6" fill="none" stroke="#4E4749" stroke-width="6.2" stroke-dasharray="3.2 3.4"/></g>',
      ts: '<g class="p-tail"><path d="M16 42 C6 42 3.6 33.6 8.4 29.4" fill="none" stroke="#BDB7B3" stroke-width="6" stroke-linecap="round"/><path d="M16 42 C6 42 3.6 33.6 8.4 29.4" fill="none" stroke="#4E4749" stroke-width="6.2" stroke-dasharray="3.2 3.4"/></g>' },
    bear: { fur: "#B5845A", stripe: "#9A6B44", leg: "#966A42", foot: "#E9CDA8",
      ears: '<circle cx="37.4" cy="8.8" r="4.8" fill="#B5845A"/><circle cx="55.6" cy="8.8" r="4.8" fill="#B5845A"/><circle cx="37.6" cy="9" r="2.5" fill="#E7B49A"/><circle cx="55.4" cy="9" r="2.5" fill="#E7B49A"/>',
      post: '<ellipse cx="46.6" cy="21.2" rx="5.6" ry="4" fill="#ECD3B0"/>', brow: "", nose: NOSE, bow: "", eye: "#241A1A",
      tw: '<path class="p-tail" d="M12.6 27.4 C10.4 27.6 9.6 25.2 11 23.6" fill="none" stroke="#B5845A" stroke-width="5" stroke-linecap="round"/>',
      ts: '<path class="p-tail" d="M16.6 42 C13.8 42.2 12.8 39.6 14.4 38" fill="none" stroke="#B5845A" stroke-width="5" stroke-linecap="round"/>' },
    otter: { fur: "#A0714F", stripe: "#86593A", leg: "#7E553A", foot: "#6A4630",
      ears: '<circle cx="36.4" cy="12" r="2.6" fill="#86593A"/><circle cx="56.6" cy="12" r="2.6" fill="#86593A"/>',
      post: '<path d="M35.2 19.6c1.4 5 6 7.8 11.3 7.8s9.9-2.8 11.3-7.8c-3.4 1-6.6-.4-11.3-.4s-7.9 1.4-11.3.4z" fill="#EBD6BC"/><ellipse cx="46.6" cy="21" rx="4.4" ry="2.8" fill="#F6E8D6"/><path d="M41.4 21.2l-4.4-.8M41.4 22.6l-4.2.6M51.8 21.2l4.4-.8M51.8 22.6l4.2.6" stroke="#6A4630" stroke-width=".55" stroke-linecap="round"/>',
      brow: "", nose: NOSE, bow: "",
      tw: '<path class="p-tail" d="M13 31 C7.5 32 3.6 33.6 1 36.6" fill="none" stroke="#86593A" stroke-width="5" stroke-linecap="round"/>',
      ts: '<path class="p-tail" d="M17 43 C11 44.4 6.6 44.2 3.6 42" fill="none" stroke="#86593A" stroke-width="5" stroke-linecap="round"/>' }
  };
  function mkPetSvg(t) {
    var D = PVD[t]; if (!D) return CAT_SVG;
    var s = CAT_SVG.replace("<svg ", '<svg class="pv-' + t + '" ')
      .replace(/#FFF3E2/g, "%FUR%").replace(/#F3D9B8/g, "%STR%").replace(/#EBCBA4/g, "%LEG%").replace(/fill="#fff"\/>/g, 'fill="%FOOT%"/>');
    function u(x) { return x.replace(/#FFF3E2/g, "%FUR%").replace(/#F3D9B8/g, "%STR%").replace(/#EBCBA4/g, "%LEG%"); }
    s = s.replace(u(PVS.ears), D.ears).replace(u(PVS.head), u(PVS.head) + D.post).replace(u(PVS.brow), D.brow).replace(PVS.nose, D.nose).replace(PVS.bow, D.bow)
      .replace(u(PVS.tw), D.tw).replace(u(PVS.ts), D.ts);
    if (D.eye) s = s.replace(/(<g class="p-eyes">.*?<\/g>)/, function (m) { return m.replace(/#3A2E2E/g, D.eye); });
    if (D.lid) s = s.replace(/(<g class="p-(sleep|slit|happy)">.*?<\/g>)/g, function (m) { return m.replace(/#3A2E2E/g, D.lid); });
    return s.replace(/%FUR%/g, D.fur).replace(/%STR%/g, D.stripe).replace(/%LEG%/g, D.leg).replace(/%FOOT%/g, D.foot);
  }
  function petSvgOf(t) { return t === "bunny" ? BNY_SVG : t === "cat" ? CAT_SVG : mkPetSvg(t); }
  /* 찾아왔어요! 창 */
  function pvPop() {
    var X = petX(); if (!PX[M.pet] || !X.kind || petOff()) return;
    try { if (localStorage.getItem("ptnote:" + RT_SLUG + ":pv") === M.pet) return; } catch (e) {}
    if (document.querySelector(".frpop-bg, .rtsheet-bg, .bgpop-wrap, .npop, .tour, .pfbag")) { setTimeout(pvPop, 1500); return; }
    try { localStorage.setItem("ptnote:" + RT_SLUG + ":pv", M.pet); } catch (e) {}
    var bg = document.createElement("div"); bg.className = "frpop-bg pvpop";
    bg.innerHTML = '<div class="frpop"><small>두근두근! 누가 왔어요</small><div class="frpop-pic">' + pfDeco(petSvgOf(M.pet), X.key) + '</div><b>' + esc(jo(X.kind, "이", "가")) + ' 찾아왔어요!</b>' +
      '<p>이름은 <strong>' + esc(X.qn) + '</strong>! ' + esc(X.desc) + '<br>열심히 운동한 선물이에요. 먹이주머니에 ' + esc(X.food) + ' 10개를 넣어 뒀어요 — 꾹 눌러 뿌려 주면 달려와서 먹어요!</p>' +
      '<div class="frpop-b"><button type="button" class="rtb fill" data-ok>반가워!</button></div></div>';
    document.body.appendChild(bg);
    bg.addEventListener("click", function (e) { if (e.target === bg || e.target.closest("[data-ok]")) bg.remove(); });
  }
  function pvArrive(t, fromServer) {   /* 동물이 찾아옴 — 화면에 등장 + 주머니 버튼 + 창 */
    if (!t || !PX[t] || PETS.some(function (q) { return q.id === "main"; })) return;
    M.pet = t; petSpawn(t, null); PETS.forEach(function (p) { p.dress(); }); pfBtn(); pfBtnDraw();
    if (!COACH_MODE) setTimeout(pvPop, fromServer ? 1500 : 2200);
  }
  function pvCheck() {   /* 기준선부터 점수·출석이 쌓였는지 */
    if (!PF_VIS || !PF || PF.vp || PF.b0 == null || COACH_MODE) return;
    if (pfEarned(PF) - PF.b0 < PV_N || (PF.am || 0) - (PF.a0 || 0) < PV_A) return;
    PF.vp = PV_T[Math.floor(Math.random() * PV_T.length)];
    PF.sp = Math.max(0, pfEarned(PF) - PF.b0 - 10);   /* 주머니엔 선물 10개부터 */
    pfSave(true); pvArrive(PF.vp);
  }
  /* 2026-11-18 유정님 고양이 친구들 (pet:"cat") — 고양이 그림(CAT_SVG)을 색만 바꿈: 털 fur·무늬 stripe·다리 leg·리본 band·눈 eye */
  FR.forEach(function (F) { F.pet = "bunny"; });
  FR.push(
    { pet: "cat", id: "c-cheese", name: "치즈", desc: "주황 줄무늬 먹보냥. 생선 냄새엔 못 참아.", fur: "#FFD9AE", stripe: "#EE9A4E", leg: "#EDB27A", band: "#2FA36B",
      tap: function (n) { return n % 2 ? { k: 2, say: "단백질은 생선이 최고냥!" } : { k: 1, say: "생선 냠냠냥!" }; } },
    { pet: "cat", id: "c-black", name: "까망이", desc: "시크한 검은 고양이. 툴툴대지만 사실 다정해.", fur: "#3B3B46", stripe: "#2B2B33", leg: "#30303A", band: "#C9A227", eye: "#FFD54A",
      tap: function (n) { return n % 5 < 3 ? { k: 2, say: ["…냥.", "귀찮다냥.", "만지지 마라냥."][n % 5] } : { k: 0, happy: false, h: 1, say: n % 5 === 3 ? "…오늘 운동은 했냥?" : "…쓰다듬어도 된다냥. 잠깐만." }; } },
    { pet: "cat", id: "c-gray", name: "회색이", desc: "늘 졸린 회색 고양이. 해바라기하며 꾸벅꾸벅.", fur: "#D3DBE6", stripe: "#AEBBCC", leg: "#B9C5D4", band: "#7FA8E0", spd: 46, rest: 7000,
      tap: function (n) { return { k: 0, happy: false, h: 1, say: ["으냥… 5분만…", "졸리다냥… zZ", "어? 벌써 운동이냥?"][n % 3] }; } },
    { pet: "cat", id: "c-calico", name: "삼색이", desc: "장난꾸러기 삼색 고양이. 우다다 달리기 선수!", fur: "#EFE6DA", stripe: "#F0A057", leg: "#4A4A52", band: "#FF5C8A", spd: 13, rest: 900,
      tap: function (n) { return { k: 2, say: ["우다다다! 놀자냥!", "유산소 가자냥!", "잡아 봐라냥~"][n % 3] }; } },
    { pet: "cat", id: "c-pink", name: "수줍냥", desc: "부끄럼 많은 분홍 고양이. 누르면 후다닥 숨어요.", fur: "#FBE3EC", stripe: "#F0B8CC", leg: "#EFC3D3", band: "#B98AE0",
      tap: function (n) { return { k: 3, say: ["냐, 냥…!", "히익냥!", "…아, 안녕냥"][n % 3] }; } }
  );
  /* 2026-11-18 "애들마다 컨셉 표정, 졸린 애들은 실눈" — 친구별 얼굴 소품(그림 위에 겹침) */
  var FACE = {
    muscle: '<path d="M29.8 27.6l6.6 -1.6M50.2 27.6l-6.6 -1.6" stroke="#2B2B33" stroke-width="1.9" stroke-linecap="round"/><path d="M42.6 36.2q1.6 1 3 -.6" fill="none" stroke="#2B2B33" stroke-width=".9" stroke-linecap="round"/>',
    bolt: '<path d="M24 22l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z M56.5 20l.8 1.9 1.9.8 -1.9.8 -.8 1.9 -.8 -1.9 -1.9 -.8 1.9 -.8z" fill="#FFB300"/><path d="M37.6 36.4q2.4 3.6 4.8 0z" fill="#8A2E2E"/>',
    foodie: '<path d="M43.2 37.4q.9 2.6 0 3.4q-1 -.8 0 -3.4z" fill="#8FD3FF" stroke="#4E9BC8" stroke-width=".5"/>',
    shy: '<path d="M53.5 22.5q1.6 2.6 0 3.6q-1.6 -1 0 -3.6z" fill="#A8DDF7" stroke="#5FA9CF" stroke-width=".5"/><path d="M37.6 37.4q1.2 -.9 2.4 0q1.2 .9 2.4 0" fill="none" stroke="#7D5BA6" stroke-width=".9" stroke-linecap="round"/>',
    grumpy: '<path d="M37.4 38.2q2.6 -2 5.2 0" fill="none" stroke="#2E3A6B" stroke-width="1.2" stroke-linecap="round"/>',
    "c-black": '<path d="M39.6 12.8l3.8 1.4M53.8 12.8l-3.8 1.4" stroke="#B9B9C6" stroke-width="1" stroke-linecap="round"/>',
    "c-cheese": '<path d="M47.6 22.4q.7 2 0 2.7q-.8 -.6 0 -2.7z" fill="#8FD3FF" stroke="#4E9BC8" stroke-width=".4"/>',
    "c-calico": '<path d="M36 8l.7 1.6 1.6.7 -1.6.7 -.7 1.6 -.7 -1.6 -1.6 -.7 1.6 -.7z M58 9l.6 1.3 1.3.6 -1.3.6 -.6 1.3 -.6 -1.3 -1.3 -.6 1.3 -.6z" fill="#FFB300"/>',
    "c-pink": '<path d="M56.5 10q1.2 2 0 2.8q-1.2 -.8 0 -2.8z" fill="#A8DDF7" stroke="#5FA9CF" stroke-width=".4"/><ellipse cx="38.8" cy="20.5" rx="2.6" ry="1.6" fill="#FF8FB1"/><ellipse cx="54.8" cy="20.5" rx="2.6" ry="1.6" fill="#FF8FB1"/>'
  };
  FR.forEach(function (F) { F.acc = (F.acc || "") + (FACE[F.id] || ""); });
  var PFI = {"main_b": {"bag": null, "B0": [["lv2o", "<rect x=\"32.6\" y=\"55.1\" width=\"10.8\" height=\"1.9\" rx=\".95\" fill=\"#AEB4BE\"/><rect x=\"29.6\" y=\"52.4\" width=\"3.8\" height=\"7.4\" rx=\"1.4\" fill=\"#5B6170\" stroke=\"#B8325A\" stroke-width=\"1\"/><rect x=\"42.6\" y=\"52.4\" width=\"3.8\" height=\"7.4\" rx=\"1.4\" fill=\"#5B6170\" stroke=\"#B8325A\" stroke-width=\"1\"/><path d=\"M30.6 53.8v2.4M43.6 53.8v2.4\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" opacity=\".6\"/>"], ["lv3o", "<rect x=\"24\" y=\"54.6\" width=\"28\" height=\"2.6\" rx=\"1.3\" fill=\"#C9CED6\" stroke=\"#B8325A\" stroke-width=\".7\"/><rect x=\"19.4\" y=\"47.8\" width=\"5.2\" height=\"15.2\" rx=\"1.8\" fill=\"#2B2E37\" stroke=\"#C8921A\" stroke-width=\"1\"/><rect x=\"24.4\" y=\"50.2\" width=\"3.4\" height=\"10.4\" rx=\"1.3\" fill=\"#2B2E37\" stroke=\"#C8921A\" stroke-width=\".9\"/><rect x=\"48.2\" y=\"50.2\" width=\"3.4\" height=\"10.4\" rx=\"1.3\" fill=\"#2B2E37\" stroke=\"#C8921A\" stroke-width=\".9\"/><rect x=\"51.4\" y=\"47.8\" width=\"5.2\" height=\"15.2\" rx=\"1.8\" fill=\"#2B2E37\" stroke=\"#C8921A\" stroke-width=\"1\"/><path d=\"M20.8 49.6v4M52.8 49.6v4\" stroke=\"#FFE7A0\" stroke-width=\".8\" stroke-linecap=\"round\"/>"]], "H": [["lv3o", "<g transform=\"rotate(-8 40 14)\"><path d=\"M33.6 17.6l-1.2-7.2 4 3.3 3.6-5.2 3.6 5.2 4-3.3-1.2 7.2q-6.4-1.6-12.8 0z\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\"1\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"15\" r=\"1.4\" fill=\"#FF5C8A\" stroke=\"#C8921A\" stroke-width=\".5\"/><circle cx=\"32.4\" cy=\"10.2\" r=\".9\" fill=\"#FFF2B0\"/><circle cx=\"40\" cy=\"8.2\" r=\".9\" fill=\"#FFF2B0\"/><circle cx=\"47.6\" cy=\"10.2\" r=\".9\" fill=\"#FFF2B0\"/><path d=\"M35.2 13.6l.6 2\" stroke=\"#FFF2B0\" stroke-width=\".8\" stroke-linecap=\"round\"/></g>"]], "fx": ["✦", "✦", "✧"], "c": "#FFCF3F", "t2": "귀여운 가방이랑 작은 덤벨이 생겼어요!", "t3": "큰 덤벨 · 반짝이 왕관! 최고 레벨이에요"}, "main_c": {"bag": ["#FF8FB1", "#C2185B", "#FFD3E1"], "W": [["lv2o", "<rect x=\"22\" y=\"13.4\" width=\"10.4\" height=\"1.5\" rx=\".75\" fill=\"#9AA0AA\"/><rect x=\"20.4\" y=\"11.4\" width=\"2.6\" height=\"5.4\" rx=\"1\" fill=\"#3B3F4A\"/><rect x=\"31.4\" y=\"11.4\" width=\"2.6\" height=\"5.4\" rx=\"1\" fill=\"#3B3F4A\"/>"], ["lv3o", "<rect x=\"15\" y=\"12.6\" width=\"24\" height=\"2.2\" rx=\"1.1\" fill=\"#B8BEC8\"/><rect x=\"10.6\" y=\"7\" width=\"4.6\" height=\"13.4\" rx=\"1.5\" fill=\"#2B2E37\" stroke=\"#FFCF3F\" stroke-width=\".8\"/><rect x=\"15.2\" y=\"8.8\" width=\"3\" height=\"9.8\" rx=\"1.1\" fill=\"#2B2E37\" stroke=\"#FFCF3F\" stroke-width=\".7\"/><rect x=\"35.8\" y=\"8.8\" width=\"3\" height=\"9.8\" rx=\"1.1\" fill=\"#2B2E37\" stroke=\"#FFCF3F\" stroke-width=\".7\"/><rect x=\"38.8\" y=\"7\" width=\"4.6\" height=\"13.4\" rx=\"1.5\" fill=\"#2B2E37\" stroke=\"#FFCF3F\" stroke-width=\".8\"/>"]], "S": [["lv2o", "<rect x=\"50\" y=\"42.4\" width=\"9.6\" height=\"1.5\" rx=\".75\" fill=\"#9AA0AA\"/><rect x=\"48.4\" y=\"40.2\" width=\"2.6\" height=\"5.8\" rx=\"1\" fill=\"#3B3F4A\"/><rect x=\"58.6\" y=\"40.2\" width=\"2.6\" height=\"5.8\" rx=\"1\" fill=\"#3B3F4A\"/>"], ["lv3o", "<rect x=\"47.4\" y=\"41.8\" width=\"15.6\" height=\"2.2\" rx=\"1.1\" fill=\"#B8BEC8\"/><rect x=\"43.8\" y=\"36.8\" width=\"4.2\" height=\"11.8\" rx=\"1.4\" fill=\"#2B2E37\" stroke=\"#FFCF3F\" stroke-width=\".8\"/><rect x=\"62.4\" y=\"36.8\" width=\"4.2\" height=\"11.8\" rx=\"1.4\" fill=\"#2B2E37\" stroke=\"#FFCF3F\" stroke-width=\".8\"/>"]], "H": [["lv3o", "<path d=\"M42.4 9.2l-.7-4.8 2.5 2 2.1-3.5 2.1 3.5 2.5-2-.7 4.8z\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\".8\" stroke-linejoin=\"round\"/><circle cx=\"46.3\" cy=\"7.4\" r=\".9\" fill=\"#FF5C8A\"/>"]], "fx": ["✦", "✦", "✧"], "c": "#FFCF3F", "t2": "분홍 가방이랑 작은 덤벨이 생겼어요!", "t3": "큰 덤벨 · 반짝이 왕관! 최고 레벨이에요"}, "muscle": {"bag": ["#5A5A66", "#1F1F26", "#9A9AA6"], "fx": ["🔥", "💪", "🔥"], "c": "#FF7A1A", "t2": "리프팅 벨트를 찼어요! 한 세트 더!", "t3": "금빛 챔피언 벨트 + 불꽃! 근육은 배신 안 해!", "B0": [["all", "<rect x=\"31.4\" y=\"55\" width=\"13.2\" height=\"2.1\" rx=\"1\" fill=\"#8A8F99\" stroke=\"#B8325A\" stroke-width=\".6\"/><rect x=\"27.6\" y=\"51.4\" width=\"4.4\" height=\"9.4\" rx=\"1.5\" fill=\"#2B2B33\" stroke=\"#B8325A\" stroke-width=\"1\"/><rect x=\"44\" y=\"51.4\" width=\"4.4\" height=\"9.4\" rx=\"1.5\" fill=\"#2B2B33\" stroke=\"#B8325A\" stroke-width=\"1\"/><path d=\"M28.8 53v3M45.2 53v3\" stroke=\"#fff\" stroke-width=\".7\" stroke-linecap=\"round\" opacity=\".5\"/>"], ["lv2o", "<path d=\"M10.6 45.6Q25 52.6 39.4 45.6L39.6 50Q25 57.4 10.8 50z\" fill=\"#2B2B33\" stroke=\"#B8325A\" stroke-width=\"1\"/><rect x=\"28.6\" y=\"48\" width=\"5\" height=\"5.2\" rx=\"1\" fill=\"none\" stroke=\"#C0C4CC\" stroke-width=\"1.3\"/><path d=\"M14 48.6q11 4.2 22 0\" fill=\"none\" stroke=\"#55555F\" stroke-width=\".6\" stroke-dasharray=\"1.2 1\"/>"], ["lv3o", "<path d=\"M10.4 44.8Q25 52 39.6 44.8L39.8 50.6Q25 58.4 10.6 50.6z\" fill=\"#C62828\" stroke=\"#B8325A\" stroke-width=\"1\"/><path d=\"M12 48.6q13 5.6 26 0\" fill=\"none\" stroke=\"#FFCF3F\" stroke-width=\".7\" stroke-dasharray=\"1.4 1\"/><ellipse cx=\"30.4\" cy=\"50.4\" rx=\"6.2\" ry=\"4.8\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\"1\"/><ellipse cx=\"30.4\" cy=\"50.4\" rx=\"4.2\" ry=\"3.1\" fill=\"none\" stroke=\"#C8921A\" stroke-width=\".6\"/><path d=\"M30.4 47.8l.8 1.7 1.8.2-1.3 1.2.4 1.8-1.7-.9-1.7.9.4-1.8-1.3-1.2 1.8-.2z\" fill=\"#E1141E\"/>"]]}, "sleepy": {"bag": ["#A9C8F2", "#4C6E9A", "#DCEBFF"], "H": [["lv2o", "<path d=\"M29.2 22.4Q40 14.4 50.8 22.4L50.2 25.4Q40 17.8 29.8 25.4z\" fill=\"#C9B8F5\" stroke=\"#B8325A\" stroke-width=\"1\"/><path d=\"M33.6 21.4q1.8 1.4 3.6 0M42.8 21.4q1.8 1.4 3.6 0\" fill=\"none\" stroke=\"#4A3A8A\" stroke-width=\".9\" stroke-linecap=\"round\"/>"], ["lv3o", "<path d=\"M26.4 22C27 10 37 4 47 5.6c8 1.2 13.6 6.4 14.6 14-3-3.2-6.6-4.2-9.2-3 1.2 1.8 1.6 3.4 1.6 5Q40 11.8 26.4 22z\" fill=\"#6F8FE0\" stroke=\"#B8325A\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M31.6 14.6q7-4.4 15.4-3.4M36.2 9.2q5.4-2.6 11.6-1.4\" fill=\"none\" stroke=\"#FFE066\" stroke-width=\"1.3\" stroke-linecap=\"round\"/><path d=\"M45 13.4l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z\" fill=\"#FFE066\"/><path d=\"M24.8 22.6Q40 11.4 55.2 22.6L54.4 25.6Q40 15 25.6 25.6z\" fill=\"#fff\" stroke=\"#B8325A\" stroke-width=\"1\"/><circle cx=\"61.6\" cy=\"20.8\" r=\"3\" fill=\"#fff\" stroke=\"#B8325A\" stroke-width=\"1\"/>"]], "fx": ["☾", "★", "z"], "c": "#8FA8FF", "t2": "수면 안대가 생겼어요… 5분만 더…", "t3": "별 달린 나이트캡! 꿀잠 챔피언이에요 zZ"}, "bolt": {"bag": ["#FF8A00", "#B35E00", "#FFD08A"], "H": [["lv2p", "<path d=\"M24.4 25Q40 15.6 55.6 25\" fill=\"none\" stroke=\"#2B2B33\" stroke-width=\"1.7\"/><circle cx=\"34.6\" cy=\"21.4\" r=\"3.7\" fill=\"#8FE3FF\" stroke=\"#B8325A\" stroke-width=\"1.1\"/><circle cx=\"45.4\" cy=\"21.4\" r=\"3.7\" fill=\"#8FE3FF\" stroke=\"#B8325A\" stroke-width=\"1.1\"/><path d=\"M38.3 21.2h3.4\" stroke=\"#B8325A\" stroke-width=\"1.1\"/><path d=\"M33 20.2l1.6-1.2M43.8 20.2l1.6-1.2\" stroke=\"#fff\" stroke-width=\"1\" stroke-linecap=\"round\"/>"]], "B": [["lv3o", "<path d=\"M34.6 41.6l5 7.8 5-7.8\" fill=\"none\" stroke=\"#2F6FE0\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><circle cx=\"39.6\" cy=\"51.4\" r=\"4\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\"1\"/><path d=\"M39.6 49.2l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z\" fill=\"#C8921A\"/>"]], "fx": ["⚡", "✦", "⚡"], "c": "#FFD000", "t2": "스포츠 고글 장착! 더 빨리 뛰자!", "t3": "금메달 + 번개 효과! 스피드 1등!"}, "foodie": {"bag": ["#FF9A5C", "#BF6129", "#FFD9BF"], "H": [["lv3o", "<path d=\"M29.2 18.8C26.6 13.4 30 9.6 34 10.4c.6-5 7-6.4 9.6-2.8 3.4-3 9.8-.6 9 4.4 3 1.6 1.8 6-1.4 6.6Q40 14.2 29.2 18.8z\" fill=\"#fff\" stroke=\"#B8325A\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M36 12.4q.8 2.6 0 4.8M44.4 11.8q.8 2.6 0 4.6\" fill=\"none\" stroke=\"#E2E2EA\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M28.6 18.6Q40 13.8 51.4 18.6L51 22.2Q40 17.6 29 22.2z\" fill=\"#fff\" stroke=\"#B8325A\" stroke-width=\"1\"/>"]], "fx": ["🍗", "♥", "🥚"], "c": "#FF9A5C", "t2": "프로틴 쉐이커가 생겼어요! 단백질 냠냠!", "t3": "셰프 모자! 단백질 요리왕이에요", "B0": [["lv2p", "<rect x=\"33.8\" y=\"45.6\" width=\"6.4\" height=\"10.6\" rx=\"1.8\" fill=\"#fff\" stroke=\"#B8325A\" stroke-width=\"1\"/><rect x=\"34.7\" y=\"49.6\" width=\"4.6\" height=\"5.6\" rx=\"1\" fill=\"#C89466\"/><rect x=\"33.2\" y=\"43.6\" width=\"7.6\" height=\"2.8\" rx=\"1.1\" fill=\"#FF7A45\" stroke=\"#B8325A\" stroke-width=\".9\"/><path d=\"M35 47.2v1.6\" stroke=\"#E6E6EE\" stroke-width=\".8\" stroke-linecap=\"round\"/>"]]}, "shy": {"bag": ["#C9A6F0", "#7D5BA6", "#EBDDFB"], "H": [["lv2p", "<circle cx=\"51.4\" cy=\"18.1\" r=\"1.6\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"53.6\" cy=\"19.7\" r=\"1.6\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"52.7\" cy=\"22.3\" r=\"1.6\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"50.1\" cy=\"22.3\" r=\"1.6\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"49.2\" cy=\"19.7\" r=\"1.6\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"51.4\" cy=\"20.4\" r=\"1.1\" fill=\"#FFE066\"/>"], ["lv3o", "<path d=\"M25.6 24.4Q40 12 54.6 22.8\" fill=\"none\" stroke=\"#6BBF6B\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M31 17.6q-2.6-.6-3.2 1.6 2.4.6 3.2-1.6zM43.6 14.4q1.4-2.2 3.6-1.2-1.4 2.2-3.6 1.2z\" fill=\"#7FD07F\" stroke=\"#4E9B4E\" stroke-width=\".4\"/><circle cx=\"28.4\" cy=\"19.8\" r=\"1.4\" fill=\"#FFB3D1\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"30.3\" cy=\"21.2\" r=\"1.4\" fill=\"#FFB3D1\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"29.5\" cy=\"23.4\" r=\"1.4\" fill=\"#FFB3D1\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"27.3\" cy=\"23.4\" r=\"1.4\" fill=\"#FFB3D1\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"26.5\" cy=\"21.2\" r=\"1.4\" fill=\"#FFB3D1\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"28.4\" cy=\"21.8\" r=\"1.0\" fill=\"#FFE066\"/><circle cx=\"34.2\" cy=\"15.5\" r=\"1.5\" fill=\"#C9A6F0\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"36.2\" cy=\"16.9\" r=\"1.5\" fill=\"#C9A6F0\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"35.4\" cy=\"19.3\" r=\"1.5\" fill=\"#C9A6F0\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"33.0\" cy=\"19.3\" r=\"1.5\" fill=\"#C9A6F0\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"32.2\" cy=\"16.9\" r=\"1.5\" fill=\"#C9A6F0\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"34.2\" cy=\"17.6\" r=\"1.1\" fill=\"#FFE066\"/><circle cx=\"40.6\" cy=\"13.5\" r=\"1.5\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"42.6\" cy=\"14.9\" r=\"1.5\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"41.8\" cy=\"17.3\" r=\"1.5\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"39.4\" cy=\"17.3\" r=\"1.5\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"38.6\" cy=\"14.9\" r=\"1.5\" fill=\"#FF9EC4\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"40.6\" cy=\"15.6\" r=\"1.1\" fill=\"#FFE066\"/><circle cx=\"46.6\" cy=\"14.4\" r=\"1.4\" fill=\"#FFD1E3\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"48.5\" cy=\"15.8\" r=\"1.4\" fill=\"#FFD1E3\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"47.7\" cy=\"18.0\" r=\"1.4\" fill=\"#FFD1E3\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"45.5\" cy=\"18.0\" r=\"1.4\" fill=\"#FFD1E3\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"44.7\" cy=\"15.8\" r=\"1.4\" fill=\"#FFD1E3\" stroke=\"#B8325A\" stroke-width=\".45\"/><circle cx=\"46.6\" cy=\"16.4\" r=\"1.0\" fill=\"#FFE066\"/>"]], "fx": ["✿", "♥", "✿"], "c": "#FF9EC4", "t2": "꽃 머리핀… 어, 어울려요?", "t3": "꽃 화관을 썼어요! 꽃잎이 흩날려요"}, "grumpy": {"bag": ["#2E3A6B", "#151C3A", "#7C88B8"], "H": [["lv2p", "<path d=\"M24.4 31.4C22.6 17 32 12.6 40 12.6s17.4 4.4 15.6 18.8\" fill=\"none\" stroke=\"#3A3F55\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M27 22.4q3.6-6.8 13-7.6\" fill=\"none\" stroke=\"#8C93AD\" stroke-width=\".8\" stroke-linecap=\"round\"/><ellipse cx=\"24.2\" cy=\"32.6\" rx=\"3.7\" ry=\"5.3\" fill=\"#D94A4A\" stroke=\"#B8325A\" stroke-width=\"1.1\"/><ellipse cx=\"55.8\" cy=\"32.6\" rx=\"3.7\" ry=\"5.3\" fill=\"#D94A4A\" stroke=\"#B8325A\" stroke-width=\"1.1\"/><ellipse cx=\"23.4\" cy=\"31\" rx=\"1\" ry=\"1.8\" fill=\"#fff\" opacity=\".55\"/><ellipse cx=\"55\" cy=\"31\" rx=\"1\" ry=\"1.8\" fill=\"#fff\" opacity=\".55\"/>"], ["lv3o", "<ellipse cx=\"24.2\" cy=\"32.6\" rx=\"3.7\" ry=\"5.3\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\"1.1\"/><ellipse cx=\"55.8\" cy=\"32.6\" rx=\"3.7\" ry=\"5.3\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\"1.1\"/><ellipse cx=\"23.4\" cy=\"31\" rx=\"1\" ry=\"1.8\" fill=\"#fff\" opacity=\".7\"/><ellipse cx=\"55\" cy=\"31\" rx=\"1\" ry=\"1.8\" fill=\"#fff\" opacity=\".7\"/>"]], "B": [["lv3o", "<path d=\"M31 43q9 9 18 0\" fill=\"none\" stroke=\"#FFCF3F\" stroke-width=\"1.9\" stroke-dasharray=\"1.7 .8\"/><circle cx=\"40\" cy=\"48.6\" r=\"2.8\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\".9\"/><path d=\"M39 47.6h2l-2 2h2\" fill=\"none\" stroke=\"#C8921A\" stroke-width=\".7\"/>"]], "fx": ["✦", "✧", "✦"], "c": "#9C7BFF", "t2": "…헤드폰. 말 걸지 마. 흥.", "t3": "금빛 헤드폰에 금 체인까지. …칭찬해도 돼. 흥."}, "c-cheese": {"bag": ["#5BC08A", "#2F7D57", "#C9EEDA"], "H": [["lv2p", "<path d=\"M42.4 25.2q4.6-1 9.2 0 0 6-4.6 6.2-4.6-.2-4.6-6.2z\" fill=\"#fff\" stroke=\"#EE9A4E\" stroke-width=\".8\"/><path d=\"M44.6 28.2q1.6-1.6 3.4 0-1.8 1.6-3.4 0zM48 28.2l1.4-1v2z\" fill=\"#8EC5E8\"/>"], ["lv3o", "<path d=\"M39.6 9q-1-4.6 2.4-5.4Q43 -.6 47 .4q4-.8 4.6 3.4 3.4.8 1.8 5.2z\" fill=\"#fff\" stroke=\"#D98A3A\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M39.4 8.6q7-2 14 0V11q-7-2-14 0z\" fill=\"#fff\" stroke=\"#D98A3A\" stroke-width=\".8\"/>"]], "fx": ["🐟", "♥", "🐟"], "c": "#FFB15C", "t2": "생선 턱받이를 했다냥! 냠냠 준비 완료", "t3": "셰프 모자! 생선 요리왕이다냥"}, "c-black": {"bag": ["#C9A227", "#7A6114", "#F1E1A0"], "H": [["lv2p", "<path d=\"M38.6 14.6h6.8l-.5 3.2q-2.9 1.6-5.8 0zM48.1 14.6h6.8l-.5 3.2q-2.9 1.6-5.8 0z\" fill=\"#0B0D14\" stroke=\"#C0C4CC\" stroke-width=\".6\"/><path d=\"M45.4 15.2h2.7\" stroke=\"#C0C4CC\" stroke-width=\".8\"/>"], ["lv3o", "<path d=\"M38.8 8.6q7.7-2 15.4 0l-.4 1.4q-7.3-1.8-14.6 0z\" fill=\"#1B1E2B\" stroke=\"#C0C4CC\" stroke-width=\".6\"/><path d=\"M42.6 8.2V-1.4h8V8.2q-4-1-8 0z\" fill=\"#1B1E2B\" stroke=\"#C0C4CC\" stroke-width=\".6\"/><path d=\"M42.6 5.2q4-.8 8 0v1.6q-4-.8-8 0z\" fill=\"#C9A227\"/>"]], "fx": ["☾", "✧", "✦"], "c": "#DDE3EE", "t2": "…선글라스. 시크하다냥.", "t3": "실크햇까지. …멋있다고 해도 된다냥."}, "c-gray": {"bag": ["#7FA8E0", "#3F5F94", "#D4E3F7"], "H": [["lv2o", "<path d=\"M39.6 10.4q6.9-2.2 13.8 0l-.4 2.6q-6.5-2-13 0z\" fill=\"#B9A7F2\" stroke=\"#6F5BB5\" stroke-width=\".7\"/><path d=\"M42 11.6q1.2 1 2.4 0M48.6 11.6q1.2 1 2.4 0\" fill=\"none\" stroke=\"#4A3A8A\" stroke-width=\".7\" stroke-linecap=\"round\"/>"], ["lv3o", "<path d=\"M39.6 9.4C41 2 48-1.5 55 1c3.4 1.4 5.4 4 6 6.6-2.6-1.8-5.4-1.6-7.4-.2.4.8.4 1.4 0 2Q46.5 6.8 39.6 9.4z\" fill=\"#5C7FD6\" stroke=\"#2F4A99\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M44 5.2q4-2 9-1\" fill=\"none\" stroke=\"#FFE066\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M38.6 9.6q7.9-3 15.8 0l-.4 2.2q-7.5-2.6-15 0z\" fill=\"#fff\" stroke=\"#2F4A99\" stroke-width=\".7\"/><circle cx=\"61\" cy=\"7.6\" r=\"2.2\" fill=\"#fff\" stroke=\"#2F4A99\" stroke-width=\".7\"/>"]], "fx": ["☾", "z", "★"], "c": "#8FA8FF", "t2": "수면 안대… 졸리다냥…", "t3": "나이트캡! 꿀잠 챔피언이다냥 zZ"}, "c-calico": {"bag": ["#FF5C8A", "#B3264F", "#FFC7D6"], "H": [["lv2p", "<path d=\"M35.2 10.6q11.3-4.8 22.6 0l-.4 2.8q-10.9-4.6-21.8 0z\" fill=\"#2F6FE0\" stroke=\"#1A4BA8\" stroke-width=\".6\"/><path d=\"M36.4 11.6q10.1-4 20.2 0\" fill=\"none\" stroke=\"#fff\" stroke-width=\".6\"/>"], ["lv3o", "<path d=\"M45 25.4l4 4.4 4-4.4\" fill=\"none\" stroke=\"#2F6FE0\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"49\" cy=\"31.4\" r=\"2.9\" fill=\"#FFCF3F\" stroke=\"#C8921A\" stroke-width=\".8\"/><path d=\"M49 29.9l.5 1 1.1.2-.8.7.2 1.1-1-.5-1 .5.2-1.1-.8-.7 1.1-.2z\" fill=\"#C8921A\"/>"]], "fx": ["⚡", "✦", "⚡"], "c": "#FFD000", "t2": "땀밴드 장착! 우다다 달리자냥!", "t3": "금메달이다냥! 달리기 1등!"}, "c-pink": {"bag": ["#B98AE0", "#6E4A99", "#E6D6F5"], "H": [["lv2p", "<circle cx=\"56.8\" cy=\"9.2\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"55.7\" cy=\"10.7\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"53.9\" cy=\"10.2\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"53.9\" cy=\"8.2\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"55.7\" cy=\"7.7\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"55.2\" cy=\"9.2\" r=\"0.8\" fill=\"#FFE066\"/>"], ["lv3o", "<path d=\"M36 11.2Q46.5 3.8 57 10.4\" fill=\"none\" stroke=\"#6BBF6B\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><circle cx=\"39.9\" cy=\"9.6\" r=\"1.1\" fill=\"#FFB3D1\"/><circle cx=\"38.9\" cy=\"11.1\" r=\"1.1\" fill=\"#FFB3D1\"/><circle cx=\"37.2\" cy=\"10.5\" r=\"1.1\" fill=\"#FFB3D1\"/><circle cx=\"37.2\" cy=\"8.7\" r=\"1.1\" fill=\"#FFB3D1\"/><circle cx=\"38.9\" cy=\"8.1\" r=\"1.1\" fill=\"#FFB3D1\"/><circle cx=\"38.4\" cy=\"9.6\" r=\"0.7\" fill=\"#FFE066\"/><circle cx=\"44.4\" cy=\"7.0\" r=\"1.1\" fill=\"#C9A6F0\"/><circle cx=\"43.3\" cy=\"8.5\" r=\"1.1\" fill=\"#C9A6F0\"/><circle cx=\"41.5\" cy=\"8.0\" r=\"1.1\" fill=\"#C9A6F0\"/><circle cx=\"41.5\" cy=\"6.0\" r=\"1.1\" fill=\"#C9A6F0\"/><circle cx=\"43.3\" cy=\"5.5\" r=\"1.1\" fill=\"#C9A6F0\"/><circle cx=\"42.8\" cy=\"7.0\" r=\"0.8\" fill=\"#FFE066\"/><circle cx=\"49.2\" cy=\"5.8\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"48.1\" cy=\"7.3\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"46.3\" cy=\"6.8\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"46.3\" cy=\"4.8\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"48.1\" cy=\"4.3\" r=\"1.1\" fill=\"#FF9EC4\"/><circle cx=\"47.6\" cy=\"5.8\" r=\"0.8\" fill=\"#FFE066\"/><circle cx=\"53.4\" cy=\"6.6\" r=\"1.0\" fill=\"#FFD1E3\"/><circle cx=\"52.4\" cy=\"8.0\" r=\"1.0\" fill=\"#FFD1E3\"/><circle cx=\"50.8\" cy=\"7.4\" r=\"1.0\" fill=\"#FFD1E3\"/><circle cx=\"50.8\" cy=\"5.8\" r=\"1.0\" fill=\"#FFD1E3\"/><circle cx=\"52.4\" cy=\"5.2\" r=\"1.0\" fill=\"#FFD1E3\"/><circle cx=\"52.0\" cy=\"6.6\" r=\"0.7\" fill=\"#FFE066\"/>"]], "fx": ["✿", "♥", "✿"], "c": "#FF9EC4", "t2": "꽃핀… 어, 어울리냥?", "t3": "꽃 화관이다냥! 꽃잎이 흩날려요"}};
  /* 찾아오는 동물 치장(2026-11-20 2차 "장신구가 싼티나는데 센스있게") — 쨍한 원색·굵은 테두리 대신 차분한 색·얇은 선·금빛 포인트·하이라이트
     뭉치 버건디 체크 스카프→+트위드 헌팅캡 · 곰곰이 꿀색 니트 목도리→+금 왕관(살짝 기울임)+꿀벌 · 너굴이 차콜 니트 비니→네이비 베레모+금 외눈안경+벨벳 보타이 · 달달이 세일러 스카프→+마린 캡틴 모자 */
  PFI.main_dog = { bag: ["#C9A27A", "#7A5638", "#EEDDC6"], H: [
    ["lv2p", '<path d="M36.8 24.6c3 2.6 6.4 3.6 9.7 3.6s6.7-1 9.7-3.6l.6 2.2c-3.1 2.8-6.6 3.9-10.3 3.9s-7.2-1.1-10.3-3.9z" fill="#7A1F2B"/><path d="M39.6 26.6v2.4M43.2 27.8v2.4M47 28.2v2.4M50.6 27.8v2.4M54 26.4v2.4" stroke="#24304D" stroke-width=".55" opacity=".75"/><path d="M37.4 25.9c3 2.4 6.1 3.4 9.1 3.4s6.1-1 9.1-3.4" fill="none" stroke="#D9B26A" stroke-width=".35"/><path d="M51.9 29.6l-1.9 5.2 2.4-.5.4-4.6zM53.1 29.4l2 4.8-2.5.1-.3-4.6z" fill="#6A1A25"/><path d="M50.2 34.5l.3.6M51.2 34.3l.2.6M54.4 34l.2.6M55.2 33.8l.3.5" stroke="#D9B26A" stroke-width=".35" stroke-linecap="round"/><ellipse cx="52.6" cy="29.4" rx="1.5" ry="1.2" fill="#8E2734"/>'],
    ["lv3o", '<path d="M36.4 11.4c-.3-4.2 4.4-7 10.4-7 6.2 0 10.7 2.6 10.7 5.8 0 1-.5 1.8-1.4 2.2q-9.6-2.6-19.2.6c-.3-.5-.5-1-.5-1.6z" fill="#B8946A" stroke="#7A5C3C" stroke-width=".55"/><path d="M38.4 9.6q8-2.6 16.6-.6M39.4 7.4q7-2.2 14-.6" fill="none" stroke="#7A5C3C" stroke-width=".4" stroke-dasharray=".6 .9" opacity=".7"/><path d="M40 7.2q4-2.4 9-2.2" fill="none" stroke="#E6CFA8" stroke-width=".7" stroke-linecap="round" opacity=".8"/><path d="M55.4 11q3.9.3 5.8 2.2-.5.9-1.8.8-2.2-.9-4.8-1.3z" fill="#8E6E4A" stroke="#6A4F33" stroke-width=".45" stroke-linejoin="round"/><circle cx="46.8" cy="4.5" r=".7" fill="#7A5C3C"/>']],
    fx: ["✦", "·", "✧"], c: "#E7C58A", t2: "체크 스카프 둘렀어요. 산책 갈 준비 완료멍!", t3: "트위드 헌팅캡까지! 동네 산책왕이멍 ✦" };
  PFI.main_bear = { bag: ["#8DB27A", "#4E6B3E", "#DCE8D2"], H: [
    ["lv2p", '<path d="M36.2 23.8c3 2.9 6.6 4 10.3 4s7.3-1.1 10.3-4l.4 3.4c-3.1 2.8-6.8 4-10.7 4s-7.6-1.2-10.7-4z" fill="#C98F3E"/><path d="M36.5 25.6c3 2.7 6.6 3.8 10 3.8s7-1.1 10-3.8" fill="none" stroke="#F1DFB6" stroke-width=".7"/><path d="M38 25.4l.8 1.6M40.4 26.8l.6 1.7M43 27.7l.4 1.8M45.8 28.1v1.8M48.6 27.9l-.3 1.8M51.2 27.2l-.5 1.7M53.6 26l-.7 1.7M55.6 24.6l-.8 1.6" stroke="#A8732C" stroke-width=".45" stroke-linecap="round"/><path d="M39.4 27.4l-1.2 6.8h3.4l.7-6.4z" fill="#BF8536"/><path d="M38.7 30.9h3" stroke="#F1DFB6" stroke-width=".8"/><path d="M38.5 34.2v1M39.4 34.2v1M40.3 34.2v1M41.2 34.2v1" stroke="#BF8536" stroke-width=".5" stroke-linecap="round"/>'],
    ["lv3o", '<g transform="rotate(-10 46.3 7)"><path d="M42.2 8.4l-.6-4.4 2.2 1.9 2.5-3.3 2.5 3.3 2.2-1.9-.6 4.4z" fill="#F0C75A" stroke="#A87A12" stroke-width=".5" stroke-linejoin="round"/><path d="M42 8.2h8.6l-.3 1.4h-8z" fill="#D9A93A" stroke="#A87A12" stroke-width=".45"/><path d="M42.8 8.8h7" stroke="#FFF1B8" stroke-width=".35"/><circle cx="41.6" cy="4" r=".5" fill="#FFF6DC"/><circle cx="46.3" cy="2.6" r=".55" fill="#FFF6DC"/><circle cx="51" cy="4" r=".5" fill="#FFF6DC"/><circle cx="46.3" cy="8.9" r=".55" fill="#2E8B6A"/></g><g class="acc"><path d="M57.4 9q2-.4 2.8-2.2" fill="none" stroke="#C9A24A" stroke-width=".4" stroke-dasharray=".5 .7"/><ellipse cx="61" cy="3.9" rx="1.3" ry=".8" fill="#FFFFFF" opacity=".75" stroke="#B9C6D3" stroke-width=".3"/><ellipse cx="62.4" cy="3.8" rx="1.2" ry=".75" fill="#FFFFFF" opacity=".75" stroke="#B9C6D3" stroke-width=".3"/><ellipse cx="61.8" cy="5.6" rx="2.1" ry="1.5" fill="#F5C542"/><path d="M61.2 4.3q.5 1.3 0 2.6M62.4 4.3q.4 1.3 0 2.6" fill="none" stroke="#3A2E2E" stroke-width=".55"/><circle cx="63.4" cy="5.3" r=".3" fill="#3A2E2E"/></g>']],
    fx: ["✦", "✿", "✧"], c: "#F0C75A", t2: "포근한 꿀색 목도리! 겨울잠도 따뜻하곰~", t3: "작은 금 왕관에 꿀벌 친구까지. 숲속 왕이곰 ✦" };
  PFI.main_rac = { bag: ["#8C8FA6", "#4A4D63", "#E0E1EA"], H: [
    ["lv2o", '<path d="M37.6 10.8c-.6-2.2-.2-4.6 1.4-6.4 1.8-2 4.6-2.8 7.6-2.6 4.4.2 8 2.6 8.8 6.4l.2 2.4z" fill="#3C4250"/><path d="M40 6q3-2.6 7.6-2.8" fill="none" stroke="#596276" stroke-width=".8" stroke-linecap="round"/><path d="M36.8 10.4q9.8-2.2 19.4 0l-.2 2.6q-9.5-2.2-19 0z" fill="#2C313C"/><path d="M38.4 10.2v2.4M40.2 9.9v2.4M42 9.7v2.4M43.8 9.6v2.4M45.6 9.5v2.4M47.4 9.5v2.4M49.2 9.6v2.4M51 9.7v2.4M52.8 9.9v2.4M54.6 10.2v2.4" stroke="#465065" stroke-width=".4"/><rect x="50.6" y="10.5" width="2.8" height="1.7" rx=".35" fill="#C49A6C"/>'],
    ["lv3o", '<path d="M37 9.4c-.6-3.2 3.4-5.8 9.4-6 6.6-.2 11.4 2.2 11.2 5.2-.1 1.2-1.2 1.8-2.6 1.6-5.6-1-11.4-1-16.2.6-1 .3-1.6-.4-1.8-1.4z" fill="#1F2A44"/><path d="M37.6 9.9q9-2.2 18.2-.2" fill="none" stroke="#141C30" stroke-width=".8"/><path d="M40.4 6q4-2 9.6-1.8" fill="none" stroke="#34416A" stroke-width=".9" stroke-linecap="round"/><path d="M46.4 3.5l.2-1.4" stroke="#1F2A44" stroke-width="1.1" stroke-linecap="round"/><path d="M46.5 27.7l-4.1-2.2q-.8 2.2 0 4.4zM46.5 27.7l4.1-2.2q.8 2.2 0 4.4z" fill="#6E1424"/><path d="M43.4 26.6l1.8.9M43.4 28.8l1.8-.9M49.6 26.6l-1.8.9M49.6 28.8l-1.8-.9" stroke="#8E2A3C" stroke-width=".35"/><rect x="45.6" y="26.8" width="1.8" height="1.8" rx=".5" fill="#8E1D32"/>']],
    fx: ["✦", "♦", "✧"], c: "#D4AF37", t2: "차콜 니트 비니. 오늘도 몰래 운동하러 간다 너굴~", t3: "네이비 베레모에 벨벳 보타이. 신사 너굴이 등장 ✦" };
  PFI.main_ott = { bag: ["#7FA7C9", "#3A5D7E", "#DCE8F3"], H: [
    ["lv2p", '<path d="M37 24.8c3 2.4 6.2 3.4 9.5 3.4s6.5-1 9.5-3.4l-.8 2.6c-2.6 2-5.6 3-8.7 3s-6.1-1-8.7-3z" fill="#1E2F5C"/><path d="M37.6 25.9c2.8 2.1 5.8 3 8.9 3s6.1-.9 8.9-3" fill="none" stroke="#FFFFFF" stroke-width=".5"/><path d="M45.7 30.4l-1 3.4 1.8-.6zM47.3 30.4l1 3.4-1.8-.6z" fill="#B21E2C"/><ellipse cx="46.5" cy="29.8" rx="1.4" ry="1.1" fill="#C8202F"/>'],
    ["lv3o", '<path d="M36.6 10.6c.2-3.6 4.6-5.8 9.9-5.8s9.7 2.2 9.9 5.8z" fill="#F7F7F2" stroke="#C9CBD2" stroke-width=".5"/><path d="M39.2 7.6q3.6-1.8 7.6-1.6" fill="none" stroke="#FFFFFF" stroke-width=".8" stroke-linecap="round"/><path d="M36.4 10.2q10.1-1.2 20.2 0l-.1 2.4q-10-1.2-20 0z" fill="#1E2F5C"/><path d="M37.6 12q8.9-1 17.8 0" fill="none" stroke="#D4AF37" stroke-width=".45"/><path d="M48.6 12.4q5.4-.4 9.4 1.6-1.6 1.4-4.4 1.2-3-.4-5-2.8z" fill="#15171C"/><path d="M51 13q3-.2 5.4.8" fill="none" stroke="#5A6070" stroke-width=".4" stroke-linecap="round"/><ellipse cx="46.5" cy="11.1" rx="1.5" ry="1.05" fill="#D4AF37" stroke="#9C7A1E" stroke-width=".3"/><path d="M46.5 10.5v1.3M45.9 11.5q.6.6 1.2 0" fill="none" stroke="#1E2F5C" stroke-width=".3" stroke-linecap="round"/>']],
    fx: ["✦", "◦", "✧"], c: "#9CC9EA", t2: "세일러 스카프 매고 출항 준비 완료달~", t3: "캡틴 모자까지! 달달이 선장님 등장 ✦" };
  /* 레벨 치장 채우기 — 그림 안 빈칸(<!--B0--> 몸 앞 · <!--B--> 몸 위 · <!--H--> 머리 · <!--W--> 고양이 선 몸 · <!--S--> 고양이 앉은 몸)에 동물별 치장, 가방은 모양 같고 색만 다름
     lv2o = Lv.2에만 · lv2p = Lv.2부터 계속 · lv3o = Lv.3부터 (2026-11-20 "애들 컨셉에 맞게 치장, 가방은 동일(색만 다르게)") */
  function pfDeco(svg, id) {
    var P = PFI[id] || {};
    if (P.bag) svg = svg.replace(/#FFD15C/g, P.bag[0]).replace(/#C98A12/g, P.bag[1]).replace(/#FFE9A8/g, P.bag[2]);
    ["B0", "B", "H", "W", "S"].forEach(function (k) {
      svg = svg.replace("<!--" + k + "-->", (P[k] || []).map(function (x) { return x[0] === "all" ? '<g class="acc">' + x[1] + '</g>' : '<g class="lvx ' + x[0] + '">' + x[1] + '</g>'; }).join(""));
    });
    return svg;
  }
  function pfKey(id) { return id === "main" ? petX().key : id; }
  function frSvg(F) {   /* 토롱이 친구는 치장을 먼저 넣고 색을 바꿈 → 치장 테두리가 그 친구 선 색을 따라감(2026-11-20 "붙여넣은 느낌, 자연스럽게") */
    return F.pet === "cat" ? pfDeco(frSvg0(F), F.id) : frSvg0(F, pfDeco(BNY_SVG, F.id));
  }
  function frSvg0(F, BS) {
    if (F.pet === "cat") return CAT_SVG.replace("<svg ", '<svg class="frs-' + F.id + '" ').replace(/#FFF3E2/g, F.fur).replace(/#F3D9B8/g, F.stripe).replace(/#EBCBA4/g, F.leg)
      .replace(/#D6204F/g, F.band).replace(/#B8173F/g, F.band).replace(/#3A2E2E/g, F.eye || "#3A2E2E").replace("</svg>", (F.acc || "") + "</svg>");
    return (BS || BNY_SVG).replace('<svg class="b-all"', '<svg class="b-all frs-' + F.id + '"').replace(/#FFE8EE/g, F.fur).replace(/#B8325A/g, F.line).replace(/#D6204F/g, F.band).replace("</svg>", F.acc + "</svg>");
  }
  function frSeen() { try { return JSON.parse(localStorage.getItem("ptnote:" + RT_SLUG + ":fr") || "[]"); } catch (e) { return []; } }
  function frDex() {
    if (!FR.some(function (F) { return F.pet === M.pet; })) {   /* 찾아온 동물(친구 없음) — 내 동물 카드 */
      var X = petX(), q = PETS.filter(function (p) { return p.id === "main"; })[0], lv = pfLv("main");
      rtSheet(X.qn + " (" + X.kind + ")", '<div class="frdex pvdex"><div class="frd"><div class="frd-pic">' + (q ? q.svg() : "") + '</div><b>' + esc(X.qn) + (lv > 1 ? ' <em class="frd-lv">Lv.' + lv + '</em>' : '') + '</b><small>' + esc(X.desc) + '</small></div></div>' +
        '<p class="rts-note">좋아하는 먹이: ' + esc(X.food) + ' · 운동할수록 먹이주머니에 모여요</p>', function () {}, false);
      return;
    }
    var seen = frSeen(), L = FR.filter(function (F) { return F.pet === M.pet; }), got = L.filter(function (F) { return seen.indexOf(F.id) >= 0; }).length;
    var body = '<p class="rts-note">날마다 다른 친구가 놀러 와요 · 만난 친구 ' + got + '/' + L.length + '</p><div class="frdex">' + L.map(function (F) {
      var ok = seen.indexOf(F.id) >= 0;
      return '<div class="frd' + (ok ? '' : ' unk') + '"><div class="frd-pic">' + frSvg(F) + '</div><b>' + (ok ? esc(F.name) + (pfLv(F.id) > 1 ? ' <em class="frd-lv">Lv.' + pfLv(F.id) + '</em>' : '') : '???') + '</b><small>' + (ok ? esc(F.desc) : '아직 못 만났어요') + '</small></div>';
    }).join("") + '</div>';
    rtSheet(M.pet === "cat" ? "고양이 친구 도감" : "토롱이 친구 도감", body, function () {}, false);
  }
  function frFound(F) {
    var seen = frSeen(); if (seen.indexOf(F.id) >= 0) return;
    if (document.querySelector(".frpop-bg, .rtsheet-bg, .bgpop-wrap, .npop, .tour")) { setTimeout(function () { frFound(F); }, 1200); return; }   /* 다른 창이 떠 있으면 닫힌 뒤에 */
    seen.push(F.id); try { localStorage.setItem("ptnote:" + RT_SLUG + ":fr", JSON.stringify(seen)); } catch (e) {}
    var bg = document.createElement("div"); bg.className = "frpop-bg";
    bg.innerHTML = '<div class="frpop"><small>새 친구 발견!</small><div class="frpop-pic">' + frSvg(F) + '</div><b>' + esc(F.name) + '</b><p>' + esc(F.desc) + '</p>' +
      '<div class="frpop-b"><button type="button" class="rtb" data-dex>친구 도감</button><button type="button" class="rtb fill" data-ok>반가워!</button></div></div>';
    document.body.appendChild(bg);
    bg.addEventListener("click", function (e) { if (e.target === bg || e.target.closest("[data-ok]")) bg.remove(); else if (e.target.closest("[data-dex]")) { bg.remove(); frDex(); } });
  }
  petSpawn(M.pet, null);
  (function () {   /* 2026-11-21 "먹이창고 더 빠르게" — 주머니 탭도 펫과 같은 순간에(선생님 폰·체험 링크는 뒤에서 따로) */
    var co = false, dm = TRY || /[?&]demo\b/.test(location.search);
    try { co = !!(sessionStorage.getItem("ptcoach") || localStorage.getItem("ptcoach")); dm = dm || !!sessionStorage.getItem("ptdemo"); } catch (e) {}
    if (PX[M.pet] && !co && !dm && !(PF_VIS && !(PF && PF.vp))) pfBtn();
  })();
  if (M.pet === "bunny" || M.pet === "cat") (function () {
    var seed = 0, str = ymd(new Date()) + RT_SLUG;
    for (var i = 0; i < str.length; i++) seed = (seed * 31 + str.charCodeAt(i)) >>> 0;
    function rnd() { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) / 16777216; }
    var cnt = Math.floor(rnd() * 3), pool = FR.filter(function (F) { return F.pet === M.pet; }), today = [];
    while (today.length < cnt) today.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    today.forEach(function (F, j) { setTimeout(function () { petSpawn(M.pet, F); setTimeout(function () { frFound(F); }, 2500); }, j * 200); });   /* 2026-11-21 "한번에 뜨게" — 기다리지 않고 바로 */
  })();
  /* ===== 먹이주머니 · 동물 레벨업 (2026-11-20 장동욱 "배지 얻으면 4개, 루틴 한 종목 체크·출석 2개, 인바디 3개 등 활동하면 당근·생선을 줌 →
     옆 작은 버튼 누르면 먹이주머니 → 꾹 누르면 모았던 당근이 나오고 지정 토끼한테 뿌리면 달려가서 먹음 → 많이 먹으면 레벨업, 치장이 달라짐(가방·덤벨·특수효과),
     레벨은 3까지 오래 걸리게, 고양이도 마찬가지")
     pet:"bunny"(당근)·"cat"(생선) 회원만. 번 개수 = 2×출석일 + 2×✓한 종목(날짜별 가장 많았던 수) + 4×받은 배지 + 3×인바디 기록 — 모두 '가장 많았던 값'으로만 셈(✓ 풀었다 다시 해도 안 늘어남)
     처음 켤 때 지금까지 한 건 기준선(b0)으로 잡고 선물 10개. 저장 localStorage + 창고 mw:<주소>:pet(폰 바꿔도 이어짐, 값마다 큰 쪽으로 합침). 선생님 폰·체험은 주머니 없음.
     레벨: 그 동물이 먹은 개수 PF_LV(120 → Lv.2 가방+작은 덤벨, 500 → Lv.3 큰 덤벨+왕관+반짝이) — 동물마다 따로(주인공 main, 친구는 친구 id) */
  function pfLv(id) { var n = (PF && PF.xp && PF.xp[id]) || 0; return n >= PF_LV[1] ? 3 : n >= PF_LV[0] ? 2 : 1; }
  function pfFood() { return petX().food; }
  function pfIcon(w) { return petX().ico(w); }
  function pfNow() {   /* 지금 기록으로 센 값 — 출석일 수·배지 수·인바디 수, ✓는 최근 14일 날짜별 개수 */
    var a = 0, b = 0, i = 0, d = {};
    try { a = attLoad().length; } catch (e) {}
    try { b = badgeList().filter(function (x) { return x.on; }).length; } catch (e) {}
    try { i = (ibData || []).length; } catch (e) {}
    var cut = new Date(); cut.setDate(cut.getDate() - 14); cut = ymd(cut);
    try { var o = (LG && LG.d) || {}; for (var k in o) if (k >= cut && Array.isArray(o[k])) d[k] = o[k].length; } catch (e) {}
    var md = [], wk = false, t = ymd(new Date());
    try { if (Array.isArray(ML)) ML.forEach(function (r) { if (r && r.d && md.indexOf(r.d) < 0) md.push(r.d); }); md.sort(); } catch (e) {}
    try { var dd = dayByKey(todayKey()), its = (dd && dd.items) || []; wk = its.length > 0 && its.every(function (x) { return lgDone(x.name, t); }); } catch (e) {}
    var wf = ""; try { wf = pfWeekFull(); } catch (e) {}
    return { a: a, b: b, i: i, d: d, cut: cut, md: md, wk: wk, t: t, wf: wf };
  }
  /* 2026-12-01 장동욱 "회원님마다 정해진 이번 주 루틴날 다 출석하면 먹이 40개" — 기존 규칙에 더함.
     이번 주(월~일) 운동하는 날(옮긴 요일 반영)을 빠짐없이 출석하면 그 주 월요일 날짜를 돌려줌, 아니면 "".
     순환 루틴은 이번 주 출석한 날 수가 DAY 개수(최대 7) 이상이면. 주마다 1번(wb 횟수·ww 받은 주) */
  function pfWeekFull() {
    var t = new Date(), mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7);
    var att = attLoad(), st = startDate(), plan = 0, got = 0, miss = false;
    for (var i = 0; i < 7; i++) {
      var d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      if (st && d < st) continue;
      var on = attHas(att, ymd(d));
      if (ROT) { if (on) got++; continue; }
      if (isWorkoutDay(d)) { plan++; if (!on) miss = true; }
    }
    if (ROT) { var need = Math.min(7, rotDays().length); return need > 0 && got >= need ? ymd(mon) : ""; }
    return plan > 0 && !miss ? ymd(mon) : "";
  }
  /* 2026-11-27 장동욱 먹이 규칙 바꿈: 종목 ✓ 1개당 1개(예전 2개) · 펌핑이 누르면 1개(하루 1번, pk·pl) · 식단 기록한 날 4개(하루 1번, mm·md) · 오늘 운동 다 끝낸 날 4개(wc·wl)
     ✓ 계수를 바꿔도 지금 가진 먹이가 줄지 않게 r2 표시가 없는 기록은 pfMig가 기준선 b0를 ✓ 수만큼 내림. 날짜 칸(md·wl)은 r2d(바꾼 날)부터만 셈 */
  function pfEarned(o) { var s = 0, k; for (k in (o.cd || {})) s += o.cd[k]; return 2 * (o.am || 0) + ((o.cb || 0) + s) + 4 * (o.bm || 0) + 3 * (o.im || 0) + (o.pk || 0) + 4 * (o.mm || 0) + 4 * (o.wc || 0) + 40 * (o.wb || 0) + (o.dk || 0); }
  function pfMig(o) {
    if (!o || typeof o !== "object" || o.b0 == null || o.r2) return o;
    var s = o.cb || 0, k; for (k in (o.cd || {})) s += o.cd[k];
    o.b0 -= s; o.r2 = 1; o.r2d = o.r2d || ymd(new Date()); return o;
  }
  pfMig(PF);
  /* 2026-12-02 장동욱 "가끔 펌핑이 터치하면 당근 드랍하는 이벤트" — 누를 때 20% 확률로 먹이 1~3개를 떨어뜨리고 가까운 동물이 달려가 먹음(하루 2번까지).
     dk 지금까지 떨어뜨린 개수(번 먹이에 더함) · dl 마지막 날 · dn 그날 횟수. 먹을 동물이 없으면(다 바쁨·집에 들어감) 주머니로 */
  var PF_DROP = { p: 0.2, day: 2, max: 3 };
  function pfPumpDrop(fab) {
    if (!PF_ON || !PF || COACH_MODE || DEMO || TRY || (PF_VIS && !PF.vp)) return;
    var t = ymd(new Date()), dn = (PF.dl || "") === t ? (PF.dn || 0) : 0;
    if (dn >= PF_DROP.day || Math.random() >= PF_DROP.p) return;
    var n = 1 + Math.floor(Math.random() * PF_DROP.max), F = pfFood();
    PF.dk = (PF.dk || 0) + n; PF.dl = t; PF.dn = dn + 1; pfSave(true); pfBtnDraw();
    var free = !document.documentElement.classList.contains("pet-off") && PETS.some(function (q) { return q.wrap.isConnected && !q.busy(); });
    if (!free || !fab) { pfGain(n, "펌핑이가 " + F + " " + n + "개 떨어뜨렸어요! 주머니에 넣었어요"); return; }
    var r = fab.getBoundingClientRect();
    pfGain(0, "앗! 펌핑이가 " + F + " " + n + "개 떨어뜨렸어요 😈");
    try { navigator.vibrate && navigator.vibrate(12); } catch (x) {}
    pfThrow(r.left + r.width / 2, r.top + r.height / 2, n);
  }
  function pfPumpTap(fab) {   /* 펌핑이 누르면 먹이 1개 — 하루 1번 (이미 받은 날은 가끔 드랍) */
    if (!PF_ON || !PF || COACH_MODE || DEMO || TRY) return;
    var t = ymd(new Date()); if ((PF.pl || "") >= t) { pfPumpDrop(fab); return; }
    var before = pfStock(); PF.pl = t; PF.pk = (PF.pk || 0) + 1; pfSave(true);
    if (PF_VIS && !PF.vp) return;
    var got = pfStock() - before; if (got > 0) pfGain(got, "펌핑이가 " + pfFood() + " 1개 줬어요! 😈"); pfBtnDraw();
  }
  function pfStock() { return PF ? Math.max(0, pfEarned(PF) - (PF.b0 || 0) - (PF.sp || 0) - (PF.hs || 0) + (PF.hg || 0)) : 0; }   /* hs 집 가구에 쓴 개수 · hg 먹이 밭에서 받은 개수 (2026-12-11 펫 집) */
  function pfSave(push) {
    if (!PF) return; PF.at = Date.now();
    try { localStorage.setItem(PF_LS, JSON.stringify(PF)); } catch (e) {}
    if (!push || DEMO || TRY || COACH_MODE || !ATT_API) return;
    clearTimeout(PF_T); PF_T = setTimeout(function () { kvPut("mw:" + SLUG + ":pet", PF); }, 2000);
  }
  function pfScan(quiet) {   /* 새로 한 활동이 있으면 먹이 추가 (+n 떠오름) */
    if (!PF_ON || !PF) return;
    var n = pfNow(), before = pfStock(), ch = false, k;
    if (n.a > (PF.am || 0)) { PF.am = n.a; ch = true; }
    if (n.b > (PF.bm || 0)) { PF.bm = n.b; ch = true; }
    if (n.i > (PF.im || 0)) { PF.im = n.i; ch = true; }
    PF.cd = PF.cd || {};
    for (k in PF.cd) if (k < n.cut) { PF.cb = (PF.cb || 0) + PF.cd[k]; delete PF.cd[k]; ch = true; }   /* 14일 지난 날은 합계로 접음 */
    for (k in n.d) if (n.d[k] > (PF.cd[k] || 0)) { PF.cd[k] = n.d[k]; ch = true; }
    if (!PF.r2) pfMig(PF);
    n.md.forEach(function (d) { if (d >= (PF.r2d || n.t) && d > (PF.md || "") && d <= n.t) { PF.mm = (PF.mm || 0) + 1; PF.md = d; ch = true; } });   /* 식단 기록한 날 */
    if (n.wk && (PF.wl || "") < n.t) { PF.wc = (PF.wc || 0) + 1; PF.wl = n.t; ch = true; }   /* 오늘 운동 다 끝낸 날 */
    var wkb = false; if (n.wf && (PF.ww || "") < n.wf) { PF.wb = (PF.wb || 0) + 1; PF.ww = n.wf; ch = true; wkb = true; }   /* 이번 주 루틴날 다 출석 +40 */
    if (PF_VIS && !PF.vp) { if (ch) pfSave(true); pvCheck(); return; }
    if (!ch) return;
    pfSave(true);
    var got = pfStock() - before;
    if (got > 0 && !quiet) { if (wkb) pfGain(got, "이번 주 루틴 다 출석! " + pfFood() + " " + got + "개 🎉"); else pfGain(got); }
    pfBtnDraw();
  }
  function pfStart() {   /* 창고 기록을 받은 뒤 한 번 — 처음이면 지금까지 한 건 기준선, 선물 10개 */
    if (PF_ON || !(M.pet === "bunny" || M.pet === "cat" || PF_VIS) || DEMO || TRY || COACH_MODE) return;
    PF_ON = true;
    if (!PF || typeof PF !== "object" || PF.b0 == null) {
      var n = pfNow(); PF = { am: n.a, bm: n.b, im: n.i, cb: 0, cd: n.d, sp: 0, xp: (PF && PF.xp) || {}, at: 0, r2: 1, r2d: n.t };
      if (PF_VIS) { PF.b0 = pfEarned(PF); PF.a0 = n.a; pfSave(true); }   /* 찾아오는 동물: 지금부터 쌓이는 활동으로 셈(선물은 찾아올 때) */
      else { PF.b0 = pfEarned(PF) - 10; pfSave(true);
        setTimeout(function () { pfGain(10, pfFood() + " 10개 선물! 운동하면 더 모여요"); }, 2500); }
    }
    if (PF_VIS && !PF.vp) { pfScan(true); setInterval(function () { if (!document.hidden) pfScan(!PF.vp); }, 4000); return; }   /* 아직 안 찾아옴 — 버튼 없이 조용히 셈 */
    PETS.forEach(function (p) { p.dress(); });
    pfBtn(); pfScan(true);
    setInterval(function () { if (!document.hidden) pfScan(); }, 4000);
  }
  function pfServer(kv) {
    if (!(M.pet === "bunny" || M.pet === "cat" || PF_VIS) || DEMO || TRY) return;
    var v = kv && kv["mw:" + SLUG + ":pet"];
    pfMig(v);
    if (COACH_MODE) { if (v && v.b0 != null) { PF = v; PETS.forEach(function (p) { p.dress(); }); } if (PF_VIS) { if (PF && PF.vp) pvArrive(PF.vp, 1); return; } pfBtn(); pfBtnDraw(); return; }   /* 선생님 폰: 주머니는 보기만(2026-11-20 "보기만") — 회원님 먹이 개수·레벨, 저장·뿌리기 없음 */
    if (v && typeof v === "object" && v.b0 != null) {
      if (!PF || PF.b0 == null) PF = JSON.parse(JSON.stringify(v));
      else {   /* 두 폰 기록 합치기 — 값마다 큰 쪽 */
        var o = PF, k, more = false;
        pfMig(o);
        ["pl", "md", "wl", "ww", "dl", "hl"].forEach(function (f) { if ((v[f] || "") > (o[f] || "")) o[f] = v[f]; else if ((o[f] || "") > (v[f] || "")) more = true; });
        if (v.r2d && (!o.r2d || v.r2d < o.r2d)) o.r2d = v.r2d;
        ["am", "bm", "im", "cb", "sp", "pk", "mm", "wc", "wb", "dk", "dn", "hs", "hg", "hv"].forEach(function (f) { if ((v[f] || 0) > (o[f] || 0)) o[f] = v[f]; else if ((o[f] || 0) > (v[f] || 0)) more = true; });
        if ((v.b0 || 0) > (o.b0 || 0)) o.b0 = v.b0; else if (o.b0 > v.b0) more = true;
        o.cd = o.cd || {}; o.xp = o.xp || {};
        for (k in (v.cd || {})) if (v.cd[k] > (o.cd[k] || 0)) o.cd[k] = v.cd[k];
        for (k in o.cd) if (!(v.cd || {})[k] || o.cd[k] > v.cd[k]) more = true;
        for (k in (v.xp || {})) if (v.xp[k] > (o.xp[k] || 0)) o.xp[k] = v.xp[k];
        for (k in o.xp) if (!(v.xp || {})[k] || o.xp[k] > v.xp[k]) more = true;
        o.ho = o.ho || {}; for (k in (v.ho || {})) if (!o.ho[k]) o.ho[k] = 1; for (k in o.ho) if (!(v.ho || {})[k]) more = true;   /* 펫 집: 산 가구는 합치고, 놓은 자리는 최근에 바꾼 쪽 */
        if ((v.ht || 0) > (o.ht || 0)) { o.hp = v.hp || {}; o.ht = v.ht; } else if ((o.ht || 0) > (v.ht || 0)) more = true;
        if (v.vp && !o.vp) { o.vp = v.vp; if (v.a0 != null) o.a0 = v.a0; } else if (o.vp && !v.vp) more = true;   /* 찾아온 동물은 먼저 온 쪽 */
        if (o.a0 == null && v.a0 != null) o.a0 = v.a0;
        pfSave(more);
      }
      try { localStorage.setItem(PF_LS, JSON.stringify(PF)); } catch (e) {}
      if (PF_VIS && PF.vp) pvArrive(PF.vp, 1);
      PETS.forEach(function (p) { p.dress(); });
      pfBtnDraw();
    }
    else if (PF && PF.b0 != null) pfSave(true);
    if (!PF_SV) { PF_SV = true; var w = 0; (function go() { if (ibReady === null && w++ < 8) { setTimeout(go, 1000); return; } pfStart(); })(); }
  }
  /* ---- 주머니 버튼 · 주머니 창 */
  function pfBtn() {
    if (document.querySelector(".pfbtn")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "pfbtn"; b.setAttribute("aria-label", "먹이주머니 열기");
    document.body.appendChild(b); pfBtnDraw(); setTimeout(phInit, 0);
    var sx = null, sw = false;   /* 2026-12-02 "열고 옆으로 다시 슬라이드하면 닫히는 구조" — 탭을 누르거나 왼쪽으로 밀면 열림, 창을 오른쪽으로 밀면 닫힘 */
    b.addEventListener("pointerdown", function (e) { sx = e.clientX; sw = false; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
    b.addEventListener("pointermove", function (e) { if (sx == null || sw || e.clientX - sx > -12) return; sw = true; if (!document.querySelector(".pfbag")) pfOpen(); });
    ["pointerup", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, function () { sx = null; setTimeout(function () { sw = false; }, 350); }); });
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (sw) { sw = false; return; } if (document.querySelector(".pfbag")) pfClose(); else pfOpen(); });
  }
  function pfBtnDraw() {
    phDraw();
    var b = document.querySelector(".pfbtn"); if (!b) return;
    var n = pfStock();
    b.innerHTML = '<svg viewBox="0 0 40 40" width="17" height="17" aria-hidden="true"><path d="M13 12c2-3 12-3 14 0" fill="none" stroke="#7A4A22" stroke-width="2.4" stroke-linecap="round"/><path d="M12 13c-6 6-7 20 8 21 15-1 14-15 8-21z" fill="#E7B477" stroke="#7A4A22" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 15.5c4 2 9 2 13 0" fill="none" stroke="#7A4A22" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="25" r="4.2" fill="#FFCF3F" stroke="#7A4A22" stroke-width="1.3"/></svg>' +
      '<b class="pfn' + (n ? '' : ' z') + '">' + (n > 999 ? "999+" : n) + '</b>';
  }
  function pfGain(n, msg) {
    var b = document.querySelector(".pfbtn"); if (!b) return;
    b.classList.remove("wig"); void b.offsetWidth; b.classList.add("wig");
    var r = b.getBoundingClientRect(), e = document.createElement("div");
    e.className = "pfplus"; e.innerHTML = (n ? pfIcon(18) + '<b>+' + n + '</b>' : '') + (msg ? '<small>' + esc(msg) + '</small>' : '');
    e.style.right = (window.innerWidth - r.right) + "px"; e.style.top = (r.top - 8) + "px";
    document.body.appendChild(e); setTimeout(function () { e.remove(); }, msg ? 3200 : 1700);
  }
  function pfClose() { var p = document.querySelector(".pfbag"); if (p) { p.classList.add("out"); setTimeout(function () { p.remove(); }, 130); } }
  function pfSwipe(p) {   /* 창을 오른쪽(화면 끝 쪽)으로 밀면 손가락 따라가다 닫힘 — 조금만 밀면 제자리. 먹이 칸(꾹 눌러 뿌리기)은 건드리지 않음 */
    var id = null, sx = 0, sy = 0, dx = 0, drag = false, t0 = 0;
    p.addEventListener("pointerdown", function (e) { if (e.target.closest(".pf-food:not(.empty):not(.coach)")) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; drag = false; t0 = Date.now(); });
    p.addEventListener("pointermove", function (e) {
      if (e.pointerId !== id) return; dx = e.clientX - sx;
      if (!drag) { if (dx > 10 && dx > Math.abs(e.clientY - sy) * 1.2) { drag = true; p.classList.add("swp"); try { p.setPointerCapture(id); } catch (x) {} } else return; }
      p.style.transform = "translateX(" + Math.max(0, dx) + "px)";
    });
    function end() {
      if (id == null) return; id = null; if (!drag) return; drag = false;
      if (dx > 70 || (dx > 28 && Date.now() - t0 < 260)) { p.style.transition = "transform .14s ease, opacity .14s ease"; p.style.transform = "translateX(105%)"; p.style.opacity = "0"; setTimeout(function () { p.remove(); }, 150); }
      else { p.style.transition = "transform .16s ease"; p.style.transform = "translateX(0)"; setTimeout(function () { p.style.transition = ""; }, 180); }
    }
    p.addEventListener("pointerup", end); p.addEventListener("pointercancel", end);
  }
  function pfOpen() {   /* 2026-11-21 "먹이창고 더 빠르게" — 계산(pfScan: 배지·출석 다시 셈)은 창이 뜬 뒤에 */
    var p = document.createElement("div"); p.className = "pfbag";
    var n = pfStock(), F = pfFood(), list = PETS.map(function (q) {
      var lv = pfLv(q.id), xp = ((PF && PF.xp) || {})[q.id] || 0, lo = lv === 1 ? 0 : lv === 2 ? PF_LV[0] : PF_LV[1], hi = lv === 1 ? PF_LV[0] : PF_LV[1];
      return '<div class="pf-row"><b>' + esc(q.name) + '</b><span class="pf-lv l' + lv + '">Lv.' + lv + '</span>' +
        (lv < 3 ? '<i class="pf-bar"><i style="width:' + Math.min(100, Math.round((xp - lo) / (hi - lo) * 100)) + '%"></i></i><small>' + (hi - xp) + '개 더</small>' : '<small class="max">최고 레벨 ✨</small>') + '</div>';
    }).join("");
    p.innerHTML = '<div class="pf-top"><b>먹이주머니 <small>👉 옆으로 밀면 닫혀요</small></b><button type="button" class="pf-x" aria-label="닫기">✕</button></div>' +
      '<div class="pf-food' + (n && !COACH_MODE ? '' : ' empty') + (COACH_MODE ? ' coach' : '') + '">' + pfIcon(44) + '<b>' + (COACH_MODE ? '회원님 ' : '') + F + ' ' + n + '개</b><small>' + (COACH_MODE ? (PF ? '선생님 폰은 보기만 돼요 · 먹이는 회원님 폰에서' : '회원님이 아직 주머니를 안 열었어요') : n ? '꾹 누른 채로 끌어서 ' + petX().lab + '한테 뿌려요' : '운동하면 ' + jo(F, '이', '가') + ' 모여요!') + '</small></div>' +
      (COACH_MODE ? '' : '<div class="pf-toy">' + TOY_SVG(30) + '<span><b>공 놀이' + (ballSt().s === "out" ? ' <i>밖에 있어요</i>' : ballSt().s === "home" ? ' <i>집에 있어요</i>' : '') + '</b><small>꾹 끌어서 던지면 다 같이 쫓아가 놀아요 · 바닥 공 꾹 = 집 안에서 놀기</small></span></div>') +
      '<div class="pf-how"><span>🏆 이번 주 루틴 완주 +40</span><span>🏅 배지 +4</span><span>📸 식단 기록 +4</span><span>🏁 오늘 운동 완료 +4</span><span>📊 인바디 +3</span><span>✅ 출석 +2</span><span>💪 종목 ✓ +1</span><span>😈 펌핑이 +1 (하루 1번)</span><span>🎁 깜짝 드랍 +1~3</span></div>' +
      (list ? '<div class="pf-pets">' + list + '</div>' : '') +
      '<p class="pf-note">많이 먹으면 레벨업! 친구마다 다른 치장이 생겨요</p>' +
      (COACH_MODE ? '' : '<button type="button" class="pf-hide">🏠 펫 집에 들여보내기 <small>⚙️ 설정에서 다시 꺼내요</small></button>');
    document.body.appendChild(p);
    p.querySelector(".pf-x").addEventListener("click", pfClose);
    pfSwipe(p);
    var hb = p.querySelector(".pf-hide"); if (hb) hb.addEventListener("click", function () { petOffSet(true); });
    setTimeout(function () { document.addEventListener("pointerdown", function off(e) { if (!p.isConnected) { document.removeEventListener("pointerdown", off, true); return; } if (!e.target.closest(".pfbag, .pfbtn")) { pfClose(); document.removeEventListener("pointerdown", off, true); } }, true); }, 0);
    if (!COACH_MODE) { pfHold(p.querySelector(".pf-food"), p); toyHold(p.querySelector(".pf-toy"), p); }
    if (!COACH_MODE) setTimeout(function () { var b0 = pfStock(); pfScan(true); var n2 = pfStock();
      if (n2 !== b0 && p.isConnected) { var fb = p.querySelector(".pf-food > b"); if (fb) fb.textContent = F + " " + n2 + "개"; p.querySelector(".pf-food").classList.toggle("empty", !n2); pfBtnDraw(); } }, 260);
  }
  /* 꾹 누르면 주머니에서 먹이가 하나씩 천천히 쏟아져 손가락을 따라옴(최대 10개) → 놓은 자리에 떨어지고 가장 가까운 동물이 달려가서 먹음 */
  function pfHold(el, bag) {
    var hand = null, cnt = 0, tmr = 0, sx = 0, sy = 0, lx = 0, ly = 0, on = false;
    function draw() { if (hand) hand.innerHTML = pfIcon(34) + '<b>' + cnt + '</b>'; }
    function pos() { if (hand) { hand.style.left = lx + "px"; hand.style.top = ly + "px"; } }
    el.addEventListener("pointerdown", function (e) {
      var st = pfStock();
      if (!st) { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); return; }
      if (!PETS.length) return;
      e.preventDefault(); on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {}
      sx = lx = e.clientX; sy = ly = e.clientY; cnt = 1;
      hand = document.createElement("div"); hand.className = "pfhand"; document.body.appendChild(hand); draw(); pos();
      var max = Math.min(st, 10), step = 420;   /* 2026-11-22 "누르니까 먹이 한번에 주던데" → 천천히 일정하게(0.42초에 1개, 빨라지지 않음), 최대 10개 */
      (function pour() { tmr = setTimeout(function () { if (!on || cnt >= max) return; cnt++; draw(); hand.classList.remove("bump"); void hand.offsetWidth; hand.classList.add("bump"); try { navigator.vibrate && navigator.vibrate(6); } catch (x) {} pour(); }, step); })();
    });
    el.addEventListener("pointermove", function (e) {
      if (!on) return; lx = e.clientX; ly = e.clientY; pos();
      if (Math.abs(lx - sx) + Math.abs(ly - sy) > 24) bag.classList.add("drag");
    });
    function up(e) {
      if (!on) return; on = false; clearTimeout(tmr);
      if (e && e.type === "pointercancel") { if (hand) hand.remove(); hand = null; bag.classList.remove("drag"); return; }
      var h = hand; hand = null; if (h) h.remove();
      pfClose(); pfThrow(lx, ly, cnt);
    }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function pfThrow(cx, cy, n) {
    if (!n || n > pfStock()) return;
    var best = null, bd = 1e9;
    PETS.forEach(function (q) { if (!q.wrap.isConnected || q.busy()) return; var r = q.el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx); if (d < bd) { bd = d; best = q; } });
    if (!best) { pfGain(0, PETS.some(function (q) { return q.isHome && q.isHome(); }) ? "다들 집에서 쉬는 중이에요! 집 문을 열어 줘요" : "다들 먹는 중이에요! 조금 있다 줘요"); return; }
    PF.sp = (PF.sp || 0) + n; pfSave(true); pfBtnDraw();
    var wr = best.wrap.getBoundingClientRect(), gx = Math.max(wr.left + 14, Math.min(wr.right - 14, cx)), gy = wr.bottom - 4;
    var pile = document.createElement("div"); pile.className = "pfpile";
    var k = Math.min(n, 6), html = "";
    for (var i = 0; i < k; i++) html += '<span style="--dx:' + ((i - (k - 1) / 2) * 7) + 'px;--r:' + ((i * 47) % 70 - 35) + 'deg">' + pfIcon(18) + '</span>';
    pile.innerHTML = html + (n > 1 ? '<b>×' + n + '</b>' : '');
    pile.style.left = gx + "px"; pile.style.top = gy + "px"; pile.style.setProperty("--fy", Math.min(0, cy - gy) + "px");
    document.body.appendChild(pile);
    requestAnimationFrame(function () { requestAnimationFrame(function () { pile.classList.add("land"); }); });
    setTimeout(function () { best.goEat(gx - wr.left, n, pile); }, 420);
  }
  /* ===== 2026-12-12 장동욱 시안 5번 "장난감 공놀이"(모든 펫) — 주머니 창의 공을 꾹 끌어 놓은 자리(그냥 누르면 가운데)로 던짐 → 가장 가까운 안 바쁜 동물이 3번 쫓아가 툭(냥이·네 발 동물은 엉덩이 씰룩 후 덮치기, 토끼 모양은 코로 톡) → "재밌다!". 먹이·저장 없음 */
  /* ===== 2026-12-13 장동욱 "같이 두 마리 이상 있으면 서로 공 찰려고 하고, 공 꾹 눌러서 집으로 보내거나 다시 공 눌러서 회수"
     - 공은 놀고 나서도 바닥에 남음(이 폰만 기억 ptnote:<주소>:ball = {s:"out",x:비율} / {s:"home"} / {s:"bag"})
     - 안 바쁜 펫이 다 같이 쫓아가서 먼저 닿은 펫이 참(냥이·네 발은 씰룩하는 사이 다른 펫이 가로채기도 함) → 많이 찬 펫이 "이겼다!"
     - 바닥 공 누르기 = 툭 굴려서 다시 놀기(옆으로 밀면 그쪽으로) · 꾹(0.5초) = 데굴데굴 집으로 쏙(집 없으면 주머니로) · 집 옆 공 누르기 = 다시 꺼내서 놀기
     - 공이 밖에 있으면 가끔(25초마다 30%) 펫들이 알아서 가지고 놂 · 먹이·창고 저장 없음 */
  var BALL_K = "ptnote:" + RT_SLUG + ":ball", BG = null;
  var BL = M.pet === "cat" ? { mine: ["내 거다냥!", "비켜라냥!", "내 차례냥!"], steal: ["냥냥 가로채기!", "슝냥!"], miss: ["냥?!", "앗냥!"], kick: ["냥!", "톡!", "냥냥 펀치!"], win: ["내가 이겼다냥!", "내가 최고다냥!"], lose: ["다음엔 내가냥!", "흥, 봐준 거다냥.", "헥헥…냥"] }
    : { mine: ["내 거야!", "내가 찰래!", "비켜 비켜~", "내 차례!"], steal: ["가로채기!", "슝!", "내 거다!"], miss: ["앗!", "어라?", "에잇!"], kick: ["톡!", "얍!", "슛!", "뻥!"], win: ["내가 이겼다!", "내가 최고!"], lose: ["다음엔 내가!", "흥, 봐줬어!", "헥헥…"] };
  function blPick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ballSt() { try { return JSON.parse(localStorage.getItem(BALL_K) || "null") || { s: "bag" }; } catch (e) { return { s: "bag" }; } }
  function ballSet(o) { try { localStorage.setItem(BALL_K, JSON.stringify(o)); } catch (e) {} }
  function ballBox() { var w = document.querySelector(".petwalk"); return w ? w.getBoundingClientRect() : null; }
  function ballLo() { return phOn() ? 60 : 4; }   /* 집 자리(왼쪽 끝)는 비움 */
  function ballMax() { var r = ballBox(); return r ? Math.max(ballLo() + 20, r.width - 24) : 300; }
  function ballEl() { return document.querySelector(".pfball"); }
  function ballPos(b) { var r = ballBox(); if (!r || !b) return; b.style.left = (r.left + b._x) + "px"; b.style.top = (r.bottom - 22) + "px"; }
  function ballMake(bx, fy) {
    var old = ballEl(); if (old) old.remove();
    var r = ballBox(); if (!r) return null;
    var b = document.createElement("div"); b.className = "pfball"; b.innerHTML = TOY_SVG(20);
    b.setAttribute("role", "button"); b.setAttribute("aria-label", "공 — 누르면 굴리기, 꾹 누르면 집으로");
    b._x = Math.max(ballLo(), Math.min(ballMax(), bx)); b._r = 0; ballPos(b);
    if (fy == null) b.classList.add("rest"); else b.style.setProperty("--fy", fy + "px");
    document.body.appendChild(b); ballTouch(b); ballSet({ s: "out", x: b._x / Math.max(1, r.width) }); phDraw();
    return b;
  }
  function ballMove(b, nx, ms) {   /* 데굴데굴 — 벽에 닿으면 통 튕김 */
    var r = ballBox(); if (!r || !b) return;
    var lo = ballLo(), mx = ballMax();
    if (nx < lo) nx = lo + (lo - nx) * .5; if (nx > mx) nx = mx - (nx - mx) * .5;
    nx = Math.max(lo, Math.min(mx, nx));
    b._r += (nx - b._x) * 5.7; b._x = nx;   /* 공 둘레 63px = 한 바퀴 */
    var ez = "cubic-bezier(.2,.7,.3,1)", sv = b.firstChild;
    b.style.transition = ms ? "left " + ms + "ms " + ez : "none"; ballPos(b);
    if (sv) { sv.style.transition = ms ? "transform " + ms + "ms " + ez : "none"; sv.style.transform = "rotate(" + b._r + "deg)"; }
    ballSet({ s: "out", x: nx / Math.max(1, r.width) });
  }
  function ballTouch(b) {
    var lt = 0, sx = 0, on = false, long = false;
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation(); on = true; long = false; sx = e.clientX;
      try { b.setPointerCapture(e.pointerId); } catch (x) {}
      b.classList.remove("press"); void b.offsetWidth; b.classList.add("press");
      lt = setTimeout(function () { long = true; b.classList.remove("press"); ballHome(b); }, 520);
    });
    b.addEventListener("pointermove", function (e) { if (on && Math.abs(e.clientX - sx) > 16) { clearTimeout(lt); b.classList.remove("press"); } });
    function up(e) { if (!on) return; on = false; clearTimeout(lt); b.classList.remove("press"); if (long || e.type === "pointercancel") return; ballTap(b, e.clientX - sx); }
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }
  function ballTap(b, dx) {   /* 툭 — 옆으로 밀었으면 그쪽으로, 그냥 누르면 펫 없는 쪽으로 */
    var d = Math.abs(dx) > 12 ? (dx > 0 ? 1 : -1) : 0;
    if (!d) { var near = null, nd = 1e9; PETS.forEach(function (q) { if (!q.wrap.isConnected) return; var dd = Math.abs(q.getX() + q.W / 2 - b._x); if (dd < nd) { nd = dd; near = q; } }); d = near && near.getX() + near.W / 2 > b._x ? -1 : 1; }
    ballMove(b, b._x + d * (70 + Math.min(120, Math.abs(dx))), 650);
    try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
    setTimeout(function () { ballGame(); }, 200);
  }
  function ballStop() {
    var G = BG; BG = null; if (!G) return; G.seq++;
    G.P.forEach(function (q) { if (q.playing()) { q.stop(); q.rel(1400 + Math.random() * 900); } });
  }
  function ballHome(b) {   /* 꾹 → 데굴데굴 집으로 쏙 (집이 없으면 주머니로) */
    ballStop();
    var hb = document.querySelector(".phouse");
    try { navigator.vibrate && navigator.vibrate(15); } catch (x) {}
    if (hb && !COACH_MODE) {
      var r = ballBox(), hr = hb.getBoundingClientRect(), tx = r ? hr.left + hr.width / 2 - 10 - r.left : 18, dist = Math.abs(b._x - tx);
      var ms = Math.round(Math.min(1300, 300 + dist * 2.4)), sv = b.firstChild;
      b._r -= dist * 5.7; b._x = tx; b.style.pointerEvents = "none";
      b.style.transition = "left " + ms + "ms cubic-bezier(.4,0,.6,1)"; ballPos(b);
      if (sv) { sv.style.transition = "transform " + ms + "ms cubic-bezier(.4,0,.6,1)"; sv.style.transform = "rotate(" + b._r + "deg)"; }
      ballSet({ s: "home" });
      setTimeout(function () { b.classList.add("in"); hb.classList.add("open"); }, ms);
      setTimeout(function () { b.remove(); phDraw(); phPuff(hb, "공 쏙!"); if (document.querySelector(".phroom")) phRender(); }, ms + 380);
      return;
    }
    ballSet({ s: "bag" }); b.classList.add("bye"); setTimeout(function () { b.remove(); }, 420); pfGain(0, "공을 주머니에 넣었어요");
  }
  function ballOut(quiet) {   /* 집 옆 공 누르기 → 집에서 데굴데굴 나와서 다 같이 놀기 */
    var hb = document.querySelector(".phouse"), r = ballBox(); if (!r) return;
    var x0 = hb ? hb.getBoundingClientRect().right - r.left - 14 : ballLo();
    var b = ballMake(x0, 0); if (!b) return;
    b._x = x0; ballPos(b); b.classList.add("out");
    try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
    requestAnimationFrame(function () { requestAnimationFrame(function () { ballMove(b, x0 + 110 + Math.random() * 90, 800); }); });
    setTimeout(function () { ballGame(quiet); }, 450);
  }
  function TOY_SVG(w) { return '<svg viewBox="0 0 20 20" width="' + w + '" height="' + w + '" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#FF8FB0" stroke="#C2456E" stroke-width="1.4"/><path d="M1.5 9.5q8.5 3.5 17 0M10 1v18" stroke="#fff" stroke-width="1.6" fill="none"/></svg>'; }
  function toyHold(el, bag) {
    if (!el) return; var on = false, sx = 0, sy = 0, lx = 0, ly = 0, h = null;
    el.addEventListener("pointerdown", function (e) { if (!PETS.length) return; e.preventDefault(); on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} sx = lx = e.clientX; sy = ly = e.clientY;
      h = document.createElement("div"); h.className = "pfhand"; h.innerHTML = TOY_SVG(30); h.style.left = lx + "px"; h.style.top = ly + "px"; document.body.appendChild(h); });
    el.addEventListener("pointermove", function (e) { if (!on) return; lx = e.clientX; ly = e.clientY; if (h) { h.style.left = lx + "px"; h.style.top = ly + "px"; } if (Math.abs(lx - sx) + Math.abs(ly - sy) > 24) bag.classList.add("drag"); });
    function up(e) { if (!on) return; on = false; if (h) h.remove(); h = null; if (e.type === "pointercancel") { bag.classList.remove("drag"); return; }
      var moved = Math.abs(lx - sx) + Math.abs(ly - sy) > 24; pfClose(); toyThrow(moved ? lx : innerWidth / 2, moved ? ly : innerHeight - 140); }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function toyThrow(cx, cy) {   /* 주머니에서 던지기 — 공이 밖·집에 있어도 그 공을 꺼내 던짐(공은 하나) */
    var r = ballBox(); if (!r) return;
    ballStop();
    var b = ballMake(cx - r.left - 10, Math.min(0, cy - r.bottom)); if (!b) return;
    setTimeout(function () { ballGame(); }, 420);
  }
  /* 공놀이 판 — 안 바쁜 펫(최대 4마리)이 다 같이 쫓아감. 한 마리면 3번, 여럿이면 3+마리 수(최대 8번) 차고 끝 */
  function ballGame(auto) {
    var b = ballEl(); if (!b) return;
    if (BG) { BG.left = Math.max(BG.left, 2); BG.go(); return; }   /* 노는 중에 공을 또 굴리면 이어서 */
    var L = PETS.filter(function (q) { return q.free(); });
    if (!L.length) { if (!auto) pfGain(0, PETS.some(function (q) { return q.isHome && q.isHome(); }) && !PETS.some(function (q) { return !(q.isHome && q.isHome()); }) ? "다들 집에서 쉬는 중이에요! 집 문을 열어 줘요" : petNight() ? "다들 자는 중이에요 쉿!" : "다들 바빠요! 조금 있다 굴려요"); return; }
    L.sort(function (p, q) { return Math.abs(p.getX() + p.W / 2 - b._x) - Math.abs(q.getX() + q.W / 2 - b._x); });
    L = L.slice(0, auto ? 3 : 4);
    var n = L.length, G = BG = { P: L, k: {}, left: auto ? (n === 1 ? 2 : 2 + n) : (n === 1 ? 3 : Math.min(8, 3 + n)), seq: 0, claim: null };
    function alive() { return G.P.filter(function (q) { return q.playing(); }); }
    function go() {
      if (BG !== G) return;
      var b2 = ballEl(); if (!b2) { ballStop(); return; }
      var s = ++G.seq; G.claim = null;
      var A = G.started ? alive() : G.P; G.started = true;
      if (!A.length) { BG = null; return; }
      /* 2026-12-13 "세 마리서 차니까 애들이 겹친다" — 공 양쪽에 한 마리씩만 공 옆, 나머지는 그 뒤로 줄 서서 기다림 */
      var cx = b2._x + 10, sides = { l: [], r: [] };
      A.forEach(function (q) { (q.getX() + q.W / 2 < cx ? sides.l : sides.r).push(q); });
      sides.l.sort(function (p, q) { return q.getX() - p.getX(); }); sides.r.sort(function (p, q) { return p.getX() - q.getX(); });
      var slot = {}; sides.l.forEach(function (q, i) { slot[q.id] = i; }); sides.r.forEach(function (q, i) { slot[q.id] = i; });
      A.forEach(function (q, i) {
        setTimeout(function () {
          if (s !== G.seq || !(q.playing() || q.free())) return;
          q.chase(b2._x, function () { arrive(q, s, slot[q.id]); }, slot[q.id]);
        }, i ? 90 + Math.random() * 260 : 0);
      });
    }
    G.go = go;
    function arrive(q, s, sl) {
      if (s !== G.seq || !q.playing() || BG !== G) return;
      if (sl > 0) { if (Math.random() < .3) q.say(blPick(BL.mine), 800); return; }   /* 줄 선 펫은 공이 굴러가면 다시 쫓아감 */
      var c = G.claim;
      if (c && c.q !== q) {
        if (!c.quick && Math.random() < .3) {   /* 씰룩하는 사이 가로채기 */
          G.claim = { q: q, quick: true }; c.q.say(blPick(BL.miss), 900);
          q.say(blPick(BL.steal), 800); q.kick(function () { if (G.claim && G.claim.q === q) hit(q, s); }, true); return;
        }
        if (Math.random() < .4) q.say(blPick(BL.mine), 800); return;   /* 기다렸다가 공이 굴러가면 다시 쫓아감 */
      }
      if (c) return;
      G.claim = { q: q, quick: false };
      if (alive().length > 1 && Math.random() < .45) q.say(blPick(BL.mine), 700);
      q.kick(function () { if (G.claim && G.claim.q === q) hit(q, s); }, false);
    }
    function hit(q, s) {
      var b2 = ballEl(); if (s !== G.seq || !b2 || BG !== G) return;
      G.claim = { q: q, quick: true, done: true };
      G.k[q.id] = (G.k[q.id] || 0) + 1; G.left--;
      q.say(blPick(BL.kick), 700);
      ballMove(b2, b2._x + q.getDir() * (80 + Math.random() * 90), 700);
      try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
      if (G.left <= 0) { G.seq++; setTimeout(end, 820); return; }
      setTimeout(go, 360 + Math.random() * 220);
    }
    function end() {
      if (BG !== G) return; BG = null;
      var P = alive(); if (!P.length) return;
      var X = PX[M.pet] || PX.bunny, ids = Object.keys(G.k);
      if (P.length === 1 || ids.length < 2) P.forEach(function (q) { q.happy(1); q.hearts(3); q.say(X.toy || "재밌어요!", 1700); });
      else {
        var top = Math.max.apply(null, P.map(function (q) { return G.k[q.id] || 0; })), W1 = P.filter(function (q) { return (G.k[q.id] || 0) === top; });
        P.forEach(function (q) {
          if (W1.length === 1 && q === W1[0]) { q.happy(1); q.hearts(3); q.say(blPick(BL.win) + " ×" + top, 1900); }
          else if (W1.length > 1 && W1.indexOf(q) >= 0) { q.happy(1); q.hearts(2); q.say("비겼다!", 1500); }
          else setTimeout(function () { q.say(blPick(BL.lose), 1500); }, 350);
        });
      }
      setTimeout(function () { P.forEach(function (q) { q.happy(0); if (q.playing()) q.rel(2000 + Math.random() * 1500); }); }, 1800);
    }
    go();
  }
  function ballInit() {   /* 다시 들어오면 공을 놓아 둔 자리에 */
    if (COACH_MODE || DEMO || TRY || ballEl() || !PETS.length) return;
    var st = ballSt(), r = ballBox(); if (st.s !== "out" || !r) return;
    ballMake((st.x || .5) * r.width);
  }
  setTimeout(function () { if (PX[M.pet] && !COACH_MODE && !DEMO && !TRY) { setTimeout(ballInit, 900);
    window.addEventListener("resize", function () { var b = ballEl(); if (b) { b.style.transition = "none"; b._x = Math.max(ballLo(), Math.min(ballMax(), b._x)); ballPos(b); } });
    setInterval(function () { if (!ballEl() || BG || document.hidden || petNight() || Math.random() > .3 || document.querySelector(".pfbag, .frpop-bg, .rtsheet-bg, .tour, .phroom-bg")) return; try { ballGame(true); } catch (e) {} }, 25000); } }, 0);
  /* ===== 시안 6번 "친구끼리 인사·술래잡기"(친구가 있는 토롱이·냥이) — 30초마다 반쯤 확률로 안 바쁜 두 마리가 가까이 와서 코 인사(하트) →
     보통은 술래잡기 두 바퀴 / 수줍이·수줍냥은 코 인사 후 도망 / 까칠이·까망이는 고개 휙 "흥." / 졸졸이·회색이는 하품만 */
  function frMeet() {
    if (document.hidden || petNight() || document.querySelector(".pfbag, .frpop-bg, .rtsheet-bg, .tour, .phroom-bg")) return;
    var L = PETS.filter(function (q) { return q.free(); }); if (L.length < 2) return;
    L.sort(function () { return Math.random() - .5; });
    var A = L[0], B = L[1]; if (A.getX() > B.getX()) { var t = A; A = B; B = t; }
    var cat = M.pet === "cat", T = function (b, c) { return cat ? c : b; };
    var mx = Math.max(60, A.wrap.clientWidth - 60), mid = Math.max(A.W + 10, Math.min(mx, (A.getX() + B.getX() + A.W) / 2)), n = 0;
    function both() { if (++n < 2) return; A.face(1, function () { B.face(-1, greet); }); }
    A.walkTo(mid - A.W - 1, false, both); B.walkTo(mid + 3, false, both);
    function greet() {
      A.act("boop", 700); B.act("boop", 700); setTimeout(function () { A.hearts(1); }, 350);
      var ka = A.kind(), kb = B.kind(), shy = /^(shy|c-pink)$/, grump = /^(grumpy|c-black)$/, slp = /^(sleepy|c-gray)$/;
      setTimeout(function () {
        if (shy.test(kb) || shy.test(ka)) { var S = shy.test(kb) ? B : A, O = S === B ? A : B; S.say(T("부, 부끄러워…!", "냐, 냥…!"), 1300); O.say(T("어? 가 버렸네", "어? 가 버렸다냥"), 1500);
          S.walkTo(S === B ? 9999 : 0, true, function () { S.rel(); }); setTimeout(function () { O.rel(); }, 1600); return; }
        if (grump.test(kb) || grump.test(ka)) { var G = grump.test(kb) ? B : A, O2 = G === B ? A : B; G.face(G === B ? 1 : -1, function () { G.say(T("흥.", "흥이다냥."), 1400); });
          setTimeout(function () { O2.say("…", 1000); }, 700); setTimeout(function () { G.rel(); O2.rel(); }, 1800); return; }
        if (slp.test(kb) || slp.test(ka)) { var Z = slp.test(kb) ? B : A, O3 = Z === B ? A : B; Z.act("yawn", 1450); Z.say(T("하아암… 졸려…", "하아암… 졸리다냥…"), 1500);
          setTimeout(function () { O3.say(T("같이 쉬자~", "같이 쉬자냥~"), 1300); }, 900); setTimeout(function () { Z.rel(); O3.rel(); }, 2300); return; }
        A.say(T("안녕!", "안녕냥!"), 1200); setTimeout(function () { B.say(T("놀자! 잡아 봐라~", "놀자냥! 잡아 봐라냥~"), 1300); }, 500);
        setTimeout(function () { tag(0); }, 1300);
      }, 800);
    }
    function tag(lap) {   /* B가 도망, A가 뒤쫓기 두 바퀴 */
      var right = lap % 2 === 1, edge = right ? 9999 : 0, k = 0;
      function done() { if (++k < 2) return;
        if (lap < 1) { tag(lap + 1); return; }
        A.face(right ? 1 : -1, function () {}); B.face(right ? -1 : 1, function () {});
        A.happy(1); B.happy(1); A.hearts(2); B.hearts(2); setTimeout(function () { A.happy(0); B.happy(0); A.rel(); B.rel(); }, 1500); }
      B.walkTo(edge, true, done); setTimeout(function () { var bw = B.wrap.clientWidth - B.W - 8; A.walkTo(right ? bw - A.W - 6 : B.W + 6, true, done); }, 380);
    }
  }
  if (M.pet === "bunny" || M.pet === "cat") setInterval(function () { if (Math.random() < .5) try { frMeet(); } catch (e) {} }, 30000);
  /* ===== 시안 7번 "같이 운동해요"(모든 펫) — 오늘 종목 ✓하면 펫도 스쿼트 한 개(하나! 둘!), 오늘 운동을 다 끝내면 색종이 + 축하 점프. lgToggle(05)이 부름 */
  function petWorkout() {
    if (!PETS.length) return;
    var t = ymd(new Date()), cnt = ((LG && LG.d && LG.d[t]) || []).length, all = false;
    try { var dd = dayByKey(todayKey()), its = (dd && dd.items) || []; all = its.length > 0 && its.every(function (x) { return lgDone(x.name, t); }); } catch (e) {}
    var L = PETS.filter(function (q) { return q.free(); }); if (!L.length) return;
    var NUM = ["하나!", "둘!", "셋!", "넷!", "다섯!", "여섯!", "일곱!", "여덟!", "아홉!", "열!"];
    L.forEach(function (q, i) { setTimeout(function () { if (all) q.cheer(i === 0); else q.squat(i === 0 ? NUM[Math.max(0, cnt - 1) % 10] : ""); }, i * 160); });
  }
  /* 레벨업 창 — 새 치장을 크게 보여 줌 */
  function pfLevelUp(q, lv) {
    var PI = PFI[pfKey(q.id)] || PFI.main_b, say = lv === 3 ? PI.t3 : PI.t2;
    var bg = document.createElement("div"); bg.className = "frpop-bg pflvup";
    bg.innerHTML = '<div class="frpop"><small>LEVEL UP! Lv.' + lv + '</small><div style="--pfc:' + PI.c + '" class="frpop-pic pet lv' + lv + (M.pet === "bunny" ? " hop sit" : " sit") + '">' + q.svg() + (lv === 3 ? '<span class="plv">' + PI.fx.map(function (c) { return '<i>' + c + '</i>'; }).join("") + '</span>' : '') + '</div><b>' + esc(q.name) + '</b><p>' + say + '</p>' +
      '<div class="frpop-b"><button type="button" class="rtb fill" data-ok>최고야!</button></div></div>';
    document.body.appendChild(bg);
    bg.addEventListener("click", function (e) { if (e.target === bg || e.target.closest("[data-ok]")) bg.remove(); });
  }
  setTimeout(function () { if (PX[M.pet] && !DEMO && !TRY && !COACH_MODE && !(PF_VIS && !(PF && PF.vp))) pfBtn(); }, 0);   /* 2026-11-21 "펫이랑 먹이창 너무 늦게 뜬다, 한번에" — 주머니 탭은 창고 응답 기다리지 않고 바로(DEMO·COACH_MODE가 정해진 뒤 · 개수는 이 폰 기록, 응답 오면 맞춰짐) */
  setTimeout(function () { if (M.pet === "bunny" || M.pet === "cat" || PF_VIS) { if (!ATT_API) pfServer(null); setTimeout(function () { if (!PF_SV) pfServer(null); }, 12000); } }, 0);
  /* ===== 펫 집 꾸미기 (2026-12-11 장동욱 "펫 하단에 작은 집 — 펫 꾹 눌러 집어넣기, 집 누르면 확대·꾸미기(당근 팔아서), 당근 채집기·침대·옷장" → 시안 캔버스 "펫 집 꾸미기 시안"
     "동물집처럼, 인간집이랑 섞어" · "다른 펫들도 컨셉에 맞춰서" · "문 만들어서 내보내기")
     - 줄 왼쪽 끝 작은 집(.phwrap > .phouse) — 동물마다 모양(TH: 토롱이 풀 언덕 굴집·냥이 상자 둥지·뭉치 개집·너굴이 나무 구멍·곰곰이 동굴·달달이 통나무 둥지)
     - 펫 꾹(0.6초) 누른 채 집으로 끌어 놓기 = 들어감(phGrab → Q.home), 꾹 누르고 제자리에서 떼면 도감(예전 그대로)
     - 집 누르기 = 집 안(phOpen): 가구 놓기·꾸미기(옮기기·뒤집기·창고로)·가구 상점(먹이로 삼: PF.hs), 문 누르기 = 산책(밖으로)
     - 먹이 밭(prod): 하루 3개, 최대 9개 쌓임(PF.hl 마지막 받은 날·PF.hg 받은 합계) · PF.hv 밭 단계 Lv.2(100개: 하루 5·최대 15)·Lv.3(200개: 하루 8·최대 24), 단계마다 모양 바뀜(PH_PS) — 주머니 개수 = pfEarned - b0 - sp - hs + hg
     - 저장: PF.ho 산 가구 · PF.hp 자리 [x,y,뒤집기] · PF.ht 바꾼 시각(창고 합치기 때 최신 쪽) · 집 안 펫은 이 폰만(localStorage ptnote:<주소>:phin) */
  var PH_IN_K = "ptnote:" + RT_SLUG + ":phin", PH_UPD = 0, PH_WN = 0, PH_K = 1, PH_EDIT = false, PH_VIEW = "room", PH_BUY = null, PH_PP = {}, PH_TM = [], PH_LK = "ptnote:" + RT_SLUG + ":phlamp";
  function phLampOn() { try { return localStorage.getItem(PH_LK) !== "0"; } catch (e) { return true; } }
  function phOn() { return !!document.querySelector(".phouse"); }
  function phLo() { return document.documentElement.classList.contains("ph-on") ? 62 : 8; }
  function phInMap() { try { return JSON.parse(localStorage.getItem(PH_IN_K) || "{}") || {}; } catch (e) { return {}; } }
  function phIsIn(id) { if (COACH_MODE || DEMO || TRY) return false; var m = phInMap(), v = m[id]; return !!v && (id === "main" || v === ymd(new Date())); }
  function phSetIn(id, on) { var m = phInMap(); if (on) m[id] = ymd(new Date()); else delete m[id]; try { localStorage.setItem(PH_IN_K, JSON.stringify(m)); } catch (e) {} }
  function phDays(a, b) { return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5); }
  function phReady() { if (!PF || !PF.ho || !PF.ho.prod) return 0; var t = ymd(new Date()), L = PH_PL[phPLv() - 1]; return Math.max(0, Math.min(L.m, L.d * phDays(PF.hl || t, t))); }
  function phNightSky() { var h = new Date().getHours(); return h >= 19 || h < 6; }
  /* --- 그림 --- */
  function phWin(n) {
    var cid = "phw" + (++PH_WN);   /* 창밖 그림은 동그란 창 안으로만(clipPath) — 2026-12-11 "창문에 삐져나온 배경" */
    return '<svg viewBox="0 0 92 92" width="92" height="92"><defs><clipPath id="' + cid + '"><circle cx="46" cy="46" r="40"/></clipPath></defs><g clip-path="url(#' + cid + ')"><circle cx="46" cy="46" r="40" fill="' + (n ? '#22305A' : '#BFE3FA') + '"/>' + (n ? '<path d="M70 20a10 10 0 1 0 6 18 8 8 0 1 1-6-18z" fill="#F6E7A6"/><circle cx="24" cy="24" r="1.3" fill="#fff"/><circle cx="40" cy="16" r="1" fill="#fff"/><circle cx="58" cy="40" r="1.1" fill="#fff"/>' : '<circle cx="66" cy="28" r="7" fill="#FFD15C"/>') +
      '<path d="M8 64c10-6 20-6 30-2s24 4 46-2v22H8z" fill="' + (n ? '#3E5A3A' : '#8FC46E') + '"/><path d="M14 66l2-8 2 8M30 64l2-9 2 9M60 64l2-8 2 8M74 63l2-7 2 7" stroke="#4E8A3A" stroke-width="1.4" fill="none"/></g><circle cx="46" cy="46" r="40" fill="none" stroke="#8C5A33" stroke-width="7"/><circle cx="46" cy="46" r="43.5" fill="none" stroke="#5E3A1E" stroke-width="1.6"/><path d="M46 6v80M6 46h80" stroke="#8C5A33" stroke-width="3"/></svg>';
  }
  var PH_SV = {
    bed: function (T) { return '<svg viewBox="0 0 120 70" width="120" height="70"><path d="M10 28c6 4 14 1 20 4M88 26c6 2 14 0 22 4M20 24l-4-8M98 24l5-8M60 22l1-9" stroke="#D9B45A" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M6 30h108c0 22-20 36-54 36S6 52 6 30z" fill="#C9935F" stroke="#7A4A26" stroke-width="2"/><path d="M14 40c30 6 62 6 92 0M20 50c26 5 54 5 80 0M30 34l-6 26M50 34l-4 30M70 34l4 30M90 34l6 26" stroke="#7A4A26" stroke-width="1.2" fill="none" opacity=".55"/><path d="M8 30c10-8 30-10 52-10s42 2 52 10z" fill="#F2D98A" stroke="#C9A54A" stroke-width="1.6"/><path d="M44 26h60c0 6-4 8-10 8H50c-4 0-6-3-6-8z" fill="' + T.acc + '" stroke="#7A4A26" stroke-width="1.4"/><ellipse cx="28" cy="25" rx="11" ry="5.5" fill="#FFF7EE" stroke="#7A4A26" stroke-width="1.4"/></svg>'; },
    ward: function () { return '<svg viewBox="0 0 70 104" width="70" height="104"><path d="M50 8c4-6 10-6 12-2-4 0-7 2-8 6" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.3"/><path d="M6 14v80c0 5 4 8 9 8h40c5 0 9-3 9-8V14z" fill="#A8744A" stroke="#6E4322" stroke-width="2"/><ellipse cx="35" cy="14" rx="29" ry="9" fill="#E8C597" stroke="#6E4322" stroke-width="2"/><ellipse cx="35" cy="14" rx="18" ry="5" fill="none" stroke="#B88A5A" stroke-width="1.3"/><path d="M12 30c2 20 0 40 3 64M58 30c-2 20 0 40-3 64" stroke="#6E4322" stroke-width="1.2" fill="none" opacity=".55"/><path d="M20 96V52a15 15 0 0 1 30 0v44z" fill="#C9935F" stroke="#6E4322" stroke-width="1.8"/><path d="M35 38v58" stroke="#6E4322" stroke-width="1.2"/><circle cx="31" cy="70" r="1.8" fill="#6E4322"/><circle cx="39" cy="70" r="1.8" fill="#6E4322"/></svg>'; },
    rug: function (T) { return '<svg viewBox="0 0 150 40" width="150" height="40"><path d="M8 22C20 6 52 2 75 4s54 4 67 18c-12 14-44 16-67 16S20 36 8 22z" fill="#A9D88E" stroke="#5E9A4A" stroke-width="2"/><path d="M14 22h122M40 22l-10-8M40 22l-10 8M70 22l-10-9M70 22l-10 9M100 22l-10-8M100 22l-10 8" stroke="#5E9A4A" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>'; },
    win: function () { return phWin(phNightSky()); },
    lamp: function (T) { return '<svg viewBox="0 0 44 62" width="44" height="62"><ellipse class="lglow" cx="22" cy="20" rx="24" ry="20" fill="#FFE9A8" opacity=".45"/><path d="M19 30h6l2 28h-10z" fill="#FFF7EE" stroke="#A65438" stroke-width="1.6"/><path d="M3 28C3 14 12 6 22 6s19 8 19 22z" fill="' + T.acc + '" stroke="#5E2A3A" stroke-width="1.8"/><circle cx="14" cy="18" r="3" fill="#fff"/><circle cx="27" cy="13" r="2.4" fill="#fff"/><circle cx="31" cy="22" r="2" fill="#fff"/><ellipse cx="22" cy="59" rx="10" ry="3" fill="#8C5A33"/></svg>'; },
    rack: function (T) { return '<svg viewBox="0 0 90 60" width="90" height="60"><rect x="10" y="44" width="8" height="14" rx="2" fill="#8C5A33" stroke="#5E3A1E" stroke-width="1.6"/><rect x="72" y="44" width="8" height="14" rx="2" fill="#8C5A33" stroke="#5E3A1E" stroke-width="1.6"/><rect x="4" y="34" width="82" height="14" rx="7" fill="#B77A4B" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="80" cy="41" rx="5" ry="6.5" fill="#E8C597" stroke="#5E3A1E" stroke-width="1.6"/><rect x="12" y="20" width="7" height="14" rx="2" fill="' + T.acc + '"/><rect x="33" y="20" width="7" height="14" rx="2" fill="' + T.acc + '"/><path d="M19 27h14" stroke="#9AA0AA" stroke-width="2.4"/><rect x="48" y="24" width="6" height="10" rx="2" fill="#2E2E34"/><rect x="66" y="24" width="6" height="10" rx="2" fill="#2E2E34"/><path d="M54 29h12" stroke="#9AA0AA" stroke-width="2.2"/></svg>'; }
  };
  /* 먹이 밭 단계(2026-12-11 장동욱 "먹이 밭 구매하면 레벨2 레벨3 업그레이드, 외형도 단계마다") — d 하루 개수, m 최대 쌓임, p 키우는 값 */
  var PH_PL = [{ d: 3, m: 9 }, { d: 5, m: 15, p: 100 }, { d: 8, m: 24, p: 200 }];
  function phPLv() { return Math.max(1, Math.min(3, (PF && PF.hv) || 1)); }
  function phSpk(x, y, s) { return '<path class="ph-spk" transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3z" fill="#FFF3B0" stroke="#E0A800" stroke-width=".8"/>'; }
  var PH_IT = {   /* 열매 하나(x,y 자리, g 황금) */
    bunny: function (x, y, g) { return '<path d="M' + (x - 3) + ' ' + y + 'c-2-7 1-12 4-13 1 4 0 8-2 11M' + (x + 1) + ' ' + y + 'c1-7 6-9 9-8-2 4-4 7-7 9" fill="#5DBB63" stroke="#3E8E45" stroke-width="1.3" stroke-linejoin="round"/><circle cx="' + x + '" cy="' + (y + 2) + '" r="' + (g ? 5.2 : 4.5) + '" fill="' + (g ? '#F6C64A' : '#FF8A3D') + '" stroke="' + (g ? '#B8860B' : '#D9601E') + '" stroke-width="1.4"/>' + (g ? '<circle cx="' + (x - 1.6) + '" cy="' + (y + .4) + '" r="1.3" fill="#fff"/>' : ''); },
    cat: function (x, y, g) { return '<g transform="translate(' + x + ',' + y + ')"><path d="M0 8c4-7 14-8 20 0-6 8-16 7-20 0zM20 8l6-5v10z" fill="' + (g ? '#F6C64A' : '#8EC5E8') + '" stroke="' + (g ? '#B8860B' : '#4E8DB8') + '" stroke-width="1.4"/><circle cx="5" cy="7" r="1.1" fill="#2E2E34"/></g>'; },
    dog: function (x, y, g, r) { var f = g ? '#F6C64A' : '#FFF7EE', s = g ? '#B8860B' : '#9A8A70', c = function (a, b) { return '<circle cx="' + a + '" cy="' + b + '" r="3" fill="' + f + '" stroke="' + s + '" stroke-width="1.2"/>'; };
      return '<g transform="translate(' + x + ',' + y + ') rotate(' + (r || 0) + ')"><rect x="-10" y="-2.5" width="20" height="5" rx="2" fill="' + f + '" stroke="' + s + '" stroke-width="1.2"/>' + c(-10, -3) + c(-10, 3) + c(10, -3) + c(10, 3) + '</g>'; },
    raccoon: function (x, y, g) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (g ? 6 : 5) + '" fill="' + (g ? '#F6C64A' : '#E2483D') + '" stroke="' + (g ? '#B8860B' : '#A62A22') + '" stroke-width="1.2"/><path d="M' + x + ' ' + (y - 5) + 'l1-3" stroke="#7A4A26" stroke-width="1.2"/>'; },
    bear: function (x, y, g) { return '<path d="M' + x + ' ' + y + 'c0 ' + (g ? 6 : 4) + ' ' + (g ? 6 : 4) + ' ' + (g ? 6 : 4) + ' ' + (g ? 6 : 4) + ' 0l-' + (g ? 3 : 2) + '-' + (g ? 7 : 5) + 'z" fill="' + (g ? '#FFD84A' : '#F2B01E') + '" stroke="' + (g ? '#B8860B' : 'none') + '" stroke-width="1"/>'; },
    otter: function (x, y, g) { return g ? '<g transform="translate(' + x + ',' + y + ')"><path d="M-9 2C-9-9 9-9 9 2z" fill="#F8D7C2" stroke="#B87A5A" stroke-width="1.2"/><path d="M-9 2C-7 8 7 8 9 2z" fill="#F0C2A8" stroke="#B87A5A" stroke-width="1.2"/><circle cx="0" cy="1" r="3.6" fill="#FFF3B0" stroke="#E0A800" stroke-width="1"/></g>' :
      '<path transform="translate(' + x + ',' + y + ')" d="M-7 4C-7-4 7-4 7 4z" fill="#F8D7C2" stroke="#B87A5A" stroke-width="1.2"/><path transform="translate(' + x + ',' + y + ')" d="M-3 3-4-1M0 3V-2M3 3l1-4" stroke="#B87A5A" stroke-width=".8"/>'; }
  };
  /* 동물마다 단계별 [가로, 세로, 뒤 그림, 앞 그림, 열매 자리 — 마지막 칸이 Lv.3 황금 열매] */
  function phHive(x, y, s) { return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><path d="M35 0v8" stroke="#7A4A26" stroke-width="2"/><path d="M35 8c16 0 24 10 24 24S50 58 35 58 11 46 11 32 19 8 35 8z" fill="#F6C64A" stroke="#B8860B" stroke-width="2"/><path d="M14 22h42M11 32h48M14 42h42M20 51h30" stroke="#B8860B" stroke-width="1.6"/><ellipse cx="35" cy="40" rx="5" ry="4" fill="#5E3A1E"/></g>'; }
  function phBee(x, y) { return '<g transform="translate(' + x + ',' + y + ')"><circle r="3" fill="#F6C64A" stroke="#2E2E34" stroke-width="1"/><path d="M-1-3v6M1.2-2.6v5.2" stroke="#2E2E34" stroke-width=".9"/><path d="M-2-3c-2-3 2-4 2-1M2-3c2-3-2-4-2-1" stroke="#9DB4E0" stroke-width="1" fill="#DDE8F8"/></g>'; }
  function phStraw(x, y, k) { return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')"><path d="M0 0l3-13 3 10 3-14 3 14 3-11 3 14z" fill="#E8C66A" stroke="#B8923A" stroke-width="1.1" stroke-linejoin="round"/><path d="M4-6l2 5M11-8l1 7" stroke="#B8923A" stroke-width=".8"/></g>'; }
  function phPeb(a) { return '<g fill="#E9E2D6" stroke="#9A8A70" stroke-width="1">' + a.map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5" ry="3"/>'; }).join("") + '</g>'; }
  function phMush(x, y, k) { return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')"><path d="M4 6h3v8H4z" fill="#FFF7EE" stroke="#A65438" stroke-width="1"/><path d="M0 7C0 0 11 0 11 7z" fill="#D6204F" stroke="#7A2A40" stroke-width="1.1"/><circle cx="4" cy="4" r="1" fill="#fff"/><circle cx="8" cy="5" r=".8" fill="#fff"/></g>'; }
  function phFlw(x, y, c) { return '<g transform="translate(' + x + ',' + y + ')"><circle cx="-2" cy="0" r="2" fill="' + c + '"/><circle cx="2" cy="0" r="2" fill="' + c + '"/><circle cx="0" cy="-2" r="2" fill="' + c + '"/><circle cx="0" cy="2" r="2" fill="' + c + '"/><circle r="1.2" fill="#F6C64A"/></g>'; }
  function phAcorn(x, y, g) { return '<g transform="translate(' + x + ',' + y + ')"><path d="M0 4c0 9 18 9 18 0z" fill="#B77A4B" stroke="#5E3A1E" stroke-width="1.3"/><path d="M2 8h14" stroke="#5E3A1E" stroke-width=".8" stroke-dasharray="2 2"/><ellipse cx="9" cy="4" rx="9" ry="2.8" fill="#7EC3E3" stroke="' + (g ? '#B8860B' : '#5E3A1E') + '" stroke-width="' + (g ? 2 : 1.2) + '"/><path d="M5 3.5c2-1 4-1 6 0" stroke="#fff" stroke-width=".8" fill="none"/></g>'; }
  var PH_PS = {
    bunny: [
      [90, 50, '<ellipse cx="45" cy="34" rx="42" ry="14" fill="#8C5A33" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="45" cy="31" rx="36" ry="9" fill="#A8744A"/>', '', [[23, 30], [45, 30], [67, 30]]],
      [110, 60, phStraw(2, 34, 1) + phStraw(90, 34, 1) + '<ellipse cx="55" cy="42" rx="52" ry="16" fill="#8C5A33" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="55" cy="39" rx="45" ry="10" fill="#A8744A"/><path d="M18 42c14 3 60 3 74 0" stroke="#8C5A33" stroke-width="1.6" fill="none" opacity=".6"/>',
        phPeb([[12, 51], [30, 56], [50, 58], [70, 57]]) + phMush(2, 40, 1) + phAcorn(88, 44, 0), [[20, 37], [37, 34], [55, 37], [72, 34], [88, 37]]],
      [130, 70, '<path d="M46 0h38l18 46H28z" fill="#FFF3B0" opacity=".5"/><path d="M56 0h18l8 40H48z" fill="#FFF9D6" opacity=".6"/>' + phStraw(0, 40, 1.25) + phStraw(108, 40, 1.25) + '<g transform="translate(18,12)"><path d="M6 8v28" stroke="#7A4A26" stroke-width="2.4"/><path d="M0 0h12l-6 13z" fill="#FF8A3D" stroke="#D9601E" stroke-width="1.2"/><path d="M4 0c-1-4 1-6 2-6 0 2 0 4 0 6M7 0c1-3 3-4 5-3" stroke="#3E8E45" stroke-width="1.3" fill="none"/></g><ellipse cx="65" cy="50" rx="62" ry="18" fill="#8C5A33" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="65" cy="47" rx="54" ry="12" fill="#A8744A"/><path d="M18 50c16 4 78 4 94 0" stroke="#8C5A33" stroke-width="1.6" fill="none" opacity=".6"/>',
        phPeb([[16, 60], [36, 65], [58, 67], [80, 67], [100, 64]]) + phFlw(26, 64, '#FF8AB0') + phFlw(69, 68, '#FFF7EE') + phFlw(92, 67, '#FF8AB0') + phMush(0, 46, 1.2) + phMush(14, 52, .9) + phAcorn(106, 52, 1) + phSpk(30, 6) + phSpk(120, 12, .8) + phSpk(66, 4, .9),
        [[24, 45], [38, 41], [52, 45], [80, 45], [94, 41], [108, 45], [65, 42]]]
    ],
    cat: [
      [90, 56, '<path d="M74 4 86 2" stroke="#7A4A26" stroke-width="2"/><path d="M76 4C70 10 66 30 66 30" stroke="#7A4A26" stroke-width="2.4" fill="none"/>', '<path d="M10 26h66l-6 26H16z" fill="#D9B45A" stroke="#8C6A2A" stroke-width="2" stroke-linejoin="round"/><path d="M14 34h58M16 42h54M26 26l-2 26M42 26v26M58 26l2 26" stroke="#8C6A2A" stroke-width="1.2" opacity=".6"/>', [[20, 16], [38, 12], [56, 16]]],
      [108, 62, '<path d="M90 4 104 2" stroke="#7A4A26" stroke-width="2"/><path d="M92 4C86 12 82 34 82 34" stroke="#7A4A26" stroke-width="2.4" fill="none"/><path d="M104 2v10" stroke="#9AA0AA" stroke-width=".8"/><circle cx="104" cy="14" r="2.6" fill="#F6C64A" stroke="#B8860B" stroke-width="1"/>',
        '<path d="M8 30h80l-7 30H15z" fill="#D9B45A" stroke="#8C6A2A" stroke-width="2" stroke-linejoin="round"/><path d="M12 38h72M14 46h68M14 54h64M26 30l-2 30M48 30v30M70 30l2 30" stroke="#8C6A2A" stroke-width="1.2" opacity=".6"/><path d="M42 40c-8-7-12 2-4 4-7 3-2 10 4 3zM54 40c8-7 12 2 4 4 7 3 2 10-4 3z" fill="#E7899F" stroke="#B85A7A" stroke-width="1.2"/><circle cx="48" cy="44" r="3" fill="#E7899F" stroke="#B85A7A" stroke-width="1.2"/>',
        [[10, 20], [28, 16], [46, 20], [62, 18], [34, 6]]],
      [126, 68, '<path d="M104 4 120 2" stroke="#7A4A26" stroke-width="2"/><path d="M106 4C100 14 96 38 96 38" stroke="#7A4A26" stroke-width="2.6" fill="none"/><path d="M120 2v14" stroke="#9AA0AA" stroke-width=".8"/><path d="M117 16h6v5h-6z" fill="#D64545"/><path d="M117 21h6v4h-6z" fill="#FFF7EE" stroke="#9A8A70" stroke-width=".6"/>',
        '<path d="M6 34h96l-8 32H14z" fill="#D9B45A" stroke="#8C6A2A" stroke-width="2" stroke-linejoin="round"/><path d="M12 50h84M14 58h80M28 34l-2 32M54 34v32M80 34l2 32" stroke="#8C6A2A" stroke-width="1.2" opacity=".6"/><path d="M7 40h94" stroke="#F6C64A" stroke-width="5"/><path d="M7 40h94" stroke="#B8860B" stroke-width="1" stroke-dasharray="2 6"/><path d="M48 46c-8-7-12 2-4 4-7 3-2 10 4 3zM60 46c8-7 12 2 4 4 7 3 2 10-4 3z" fill="#E7899F" stroke="#B85A7A" stroke-width="1.2"/><circle cx="54" cy="50" r="3" fill="#E7899F" stroke="#B85A7A" stroke-width="1.2"/>' + phSpk(8, 10) + phSpk(118, 40, .8) + phSpk(88, 6, .9),
        [[8, 24], [26, 20], [44, 24], [62, 22], [78, 24], [18, 10], [42, 8]]]
    ],
    dog: [
      [90, 50, '<ellipse cx="45" cy="34" rx="42" ry="14" fill="#8C5A33" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="45" cy="32" rx="30" ry="8" fill="#5E3A1E"/>', '<path d="M70 18l8-12M74 8h8" stroke="#7A7A82" stroke-width="2.4" stroke-linecap="round"/><path d="M68 18c4 2 8 2 10-2l-4-4z" fill="#9AA0AA"/>', [[22, 14, -30], [38, 19, 0], [54, 14, 30]]],
      [108, 58, '<ellipse cx="54" cy="40" rx="50" ry="16" fill="#8C5A33" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="54" cy="38" rx="36" ry="9" fill="#5E3A1E"/>',
        '<g fill="#BFC3CC" stroke="#5B6170" stroke-width="1"><ellipse cx="12" cy="44" rx="6" ry="4"/><ellipse cx="30" cy="52" rx="6" ry="4"/><ellipse cx="54" cy="55" rx="6" ry="4"/><ellipse cx="78" cy="52" rx="6" ry="4"/><ellipse cx="96" cy="44" rx="6" ry="4"/></g><path d="M92 26l6-20" stroke="#D64545" stroke-width="3" stroke-linecap="round"/><path d="M95 4h8" stroke="#D64545" stroke-width="3" stroke-linecap="round"/><path d="M88 26c4 4 10 4 12 0l-5-6z" fill="#9AA0AA" stroke="#5B6170" stroke-width="1"/>',
        [[30, 22, -30], [46, 27, 0], [62, 22, 30], [76, 27, -15], [46, 14, 10]]],
      [126, 66, '<path d="M12 6v36" stroke="#7A4A26" stroke-width="2.4"/><path d="M13 7h18l-4 6 4 6H13z" fill="#D64545" stroke="#8C2A2A" stroke-width="1.2"/><path d="M18 10l6 6M24 10l-6 6" stroke="#FFF7EE" stroke-width="1.4"/><ellipse cx="66" cy="46" rx="58" ry="18" fill="#8C5A33" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="66" cy="44" rx="42" ry="11" fill="#5E3A1E"/>',
        '<path d="M10 48c20 20 92 20 112 0" stroke="#C9935F" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M10 48c20 20 92 20 112 0" stroke="#7A4A26" stroke-width="1" fill="none" stroke-dasharray="1 9"/><path d="M110 30l6-22" stroke="#D64545" stroke-width="3" stroke-linecap="round"/><path d="M113 6h8" stroke="#D64545" stroke-width="3" stroke-linecap="round"/><path d="M106 30c4 4 10 4 12 0l-5-6z" fill="#F6C64A" stroke="#B8860B" stroke-width="1"/>' + phSpk(40, 8) + phSpk(98, 14, .8) + phSpk(70, 6, .9),
        [[36, 30, -30], [52, 35, 0], [80, 35, 15], [94, 30, 30], [44, 20, 15], [86, 20, -15], [66, 26, 0]]]
    ],
    raccoon: [
      [84, 70, '<path d="M42 34v18" stroke="#7A4A26" stroke-width="4"/><circle cx="42" cy="20" r="20" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/>', '<path d="M26 50h32l-4 18H30z" fill="#C9935F" stroke="#7A4A26" stroke-width="1.8" stroke-linejoin="round"/>', [[32, 20], [50, 22], [42, 10]]],
      [96, 78, '<path d="M48 40v20" stroke="#7A4A26" stroke-width="5"/><circle cx="30" cy="32" r="13" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><circle cx="66" cy="32" r="13" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><circle cx="48" cy="24" r="22" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><path d="M36 14c4-4 10-5 14-4" stroke="#9EDB9A" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
        '<path d="M28 58h40l-4 18H32z" fill="#C9935F" stroke="#7A4A26" stroke-width="1.8" stroke-linejoin="round"/><path d="M29 63h38" stroke="#5B6FA8" stroke-width="3"/>', [[36, 20], [56, 16], [46, 33], [64, 30], [28, 34]]],
      [110, 86, '<path d="M55 44v24" stroke="#7A4A26" stroke-width="6"/><path d="M55 56l-10-8M55 52l9-7" stroke="#7A4A26" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="38" r="15" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><circle cx="78" cy="38" r="15" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><circle cx="55" cy="28" r="26" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><path d="M40 14c5-5 12-6 18-5" stroke="#9EDB9A" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
        '<path d="M32 66h46l-5 18H37z" fill="#F6C64A" stroke="#B8860B" stroke-width="1.8" stroke-linejoin="round"/><path d="M33 71h44" stroke="#5B6FA8" stroke-width="3"/><path d="M48 76h14" stroke="#B8860B" stroke-width="1.4"/>' + phSpk(8, 12) + phSpk(102, 16, .8) + phSpk(56, 4, .9),
        [[40, 20], [70, 18], [74, 36], [44, 40], [26, 38], [86, 42], [56, 28]]]
    ],
    bear: [
      [70, 70, phHive(0, 0, 1), '<circle cx="58" cy="14" r="3" fill="#F6C64A" stroke="#2E2E34" stroke-width="1"/><path d="M56 11c-2-3 2-4 2-1M60 11c2-3-2-4-2-1" stroke="#9DB4E0" stroke-width="1" fill="#DDE8F8"/>', [[24, 60], [36, 60], [48, 60]]],
      [96, 78, phHive(2, 30, .55) + phHive(26, 0, 1), '<g stroke="#3E8E45" stroke-width="1.4"><path d="M8 76v-8M16 76v-6M88 76v-8"/></g><circle cx="8" cy="66" r="3" fill="#FF8AB0"/><circle cx="16" cy="68" r="2.6" fill="#FFF7EE"/><circle cx="88" cy="66" r="3" fill="#FF8AB0"/>' + phBee(86, 12),
        [[48, 60], [56, 62], [64, 60], [72, 62], [60, 68]]],
      [110, 86, phHive(30, 0, 1),
        '<g transform="translate(4,46)"><rect x="0" y="8" width="28" height="30" rx="7" fill="#F6C64A" stroke="#B8860B" stroke-width="1.8"/><rect x="-1" y="2" width="30" height="8" rx="3" fill="#A86E10" stroke="#6E4A0A" stroke-width="1.2"/><path d="M4 10c0 6 3 6 3 0" fill="#F2B01E"/><rect x="6" y="18" width="16" height="10" rx="2" fill="#FFF7EE"/><path d="M14 20v6M11 23h6" stroke="#C98A12" stroke-width="1.4"/></g>' + phBee(98, 14) + phBee(18, 30) + phSpk(104, 34, .8) + phSpk(30, 8) + phSpk(70, 4, .9),
        [[54, 60], [62, 62], [70, 60], [78, 62], [56, 70], [74, 70], [64, 68]]]
    ],
    otter: [
      [90, 50, '<ellipse cx="45" cy="32" rx="42" ry="15" fill="#8C8A7A" stroke="#5E5A4A" stroke-width="2"/><ellipse cx="45" cy="30" rx="34" ry="10" fill="#7EC3E3"/><path d="M22 30c4-2 8-2 12 0M54 34c4-2 8-2 12 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>', '', [[24, 24], [42, 27], [60, 24]]],
      [108, 58, '<path d="M8 36c-2-10 2-18 0-26M14 36c2-8-2-14 1-22" stroke="#3E8E45" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="38" rx="50" ry="17" fill="#8C8A7A" stroke="#5E5A4A" stroke-width="2"/><ellipse cx="54" cy="36" rx="42" ry="11" fill="#7EC3E3"/><path d="M26 36c4-2 8-2 12 0M66 40c4-2 8-2 12 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>',
        '<g fill="#BFC3CC" stroke="#5B6170" stroke-width="1"><ellipse cx="10" cy="44" rx="6" ry="4"/><ellipse cx="32" cy="53" rx="6" ry="4"/><ellipse cx="76" cy="53" rx="6" ry="4"/><ellipse cx="98" cy="44" rx="6" ry="4"/></g>', [[24, 31], [40, 34], [56, 31], [72, 34], [88, 31]]],
      [126, 66, '<path d="M98 4h20v30h-20z" fill="#9AA0AA" stroke="#5B6170" stroke-width="1.8" rx="4"/><path d="M104 30c0-8 2-14 0-22M110 30c0-8 2-14 0-22" stroke="#BFE3FA" stroke-width="3" stroke-linecap="round"/><path d="M8 40c-2-12 2-22 0-32M15 40c2-10-2-16 1-26" stroke="#3E8E45" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="63" cy="44" rx="59" ry="19" fill="#8C8A7A" stroke="#5E5A4A" stroke-width="2"/><ellipse cx="63" cy="42" rx="50" ry="13" fill="#7EC3E3"/><path d="M28 44c4-2 8-2 12 0M78 48c4-2 8-2 12 0M96 36c3-2 6-2 9 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>',
        '<g fill="#BFC3CC" stroke="#5B6170" stroke-width="1"><ellipse cx="10" cy="52" rx="6" ry="4"/><ellipse cx="34" cy="61" rx="6" ry="4"/><ellipse cx="90" cy="61" rx="6" ry="4"/><ellipse cx="116" cy="52" rx="6" ry="4"/></g>' + phSpk(30, 10) + phSpk(122, 40, .8) + phSpk(62, 8, .9),
        [[24, 38], [40, 42], [56, 38], [74, 42], [90, 38], [104, 44], [62, 30]]]
    ]
  };
  /* 먹이 밭 그림 — t 동물, n 남은 개수, lv 단계(없으면 지금 단계) */
  function phProdSvg(t, n, lv) {
    lv = lv || phPLv();
    var P = (PH_PS[t] || PH_PS.bunny)[lv - 1], it = PH_IT[t] || PH_IT.bunny, sl = P[4], cap = PH_PL[lv - 1].m,
      k = n <= 0 ? 0 : Math.max(1, Math.min(sl.length, Math.ceil(n / cap * sl.length))), s = "", i, g;
    for (i = 0; i < k; i++) { g = lv === 3 && i === sl.length - 1; s += it(sl[i][0], sl[i][1], g, sl[i][2]); }
    if (!k && t === "bunny") s = sl.map(function (p) { return '<path d="M' + (p[0] - 2) + ' ' + (p[1] + 1) + 'h4" stroke="#5E3A1E" stroke-width="2" stroke-linecap="round"/>'; }).join("");
    return '<svg viewBox="0 0 ' + P[0] + ' ' + P[1] + '" width="' + P[0] + '" height="' + P[1] + '">' + P[2] + s + P[3] + '</svg>';
  }
  var PH_SIG = {
    bunny: ['당근 쿠션 소파', '토롱이가 낮잠 자는 자리', '<svg viewBox="0 0 110 60" width="110" height="60"><path d="M6 40c0-14 20-20 50-20s48 6 48 20-12 18-50 18S6 54 6 40z" fill="#FF8A3D" stroke="#D9601E" stroke-width="2"/><path d="M30 26l4 30M54 22v34M78 24l-3 32" stroke="#D9601E" stroke-width="1.4" opacity=".6"/><path d="M98 26c8-10 10-18 6-22-4 2-6 8-8 14M100 28c10-4 14-10 12-14-4 0-8 4-12 10" fill="#5DBB63" stroke="#3E8E45" stroke-width="1.4"/></svg>'],
    cat: ['캣타워', '냥이가 꼭대기에서 망을 봐요', '<svg viewBox="0 0 80 110" width="80" height="110"><rect x="34" y="30" width="10" height="76" fill="#E2C99A" stroke="#8C6A3A" stroke-width="1.6"/><path d="M34 40h10M34 52h10M34 64h10M34 76h10M34 88h10" stroke="#B99A62" stroke-width="1.2"/><rect x="4" y="100" width="72" height="8" rx="3" fill="#B77A4B" stroke="#5E3A1E" stroke-width="1.6"/><rect x="20" y="18" width="46" height="14" rx="5" fill="#C9935F" stroke="#5E3A1E" stroke-width="1.6"/><path d="M24 18c4-8 34-8 38 0" fill="#8C5A9A" stroke="#5E3A6A" stroke-width="1.4"/><rect x="6" y="60" width="28" height="9" rx="4" fill="#C9935F" stroke="#5E3A1E" stroke-width="1.4"/><circle cx="58" cy="72" r="4" fill="#FF8A8A" stroke="#B85A5A" stroke-width="1.2"/><path d="M58 32v36" stroke="#5E3A1E" stroke-width="1"/></svg>'],
    dog: ['공 바구니', '뭉치가 공을 물고 와요', '<svg viewBox="0 0 80 60" width="80" height="60"><circle cx="24" cy="22" r="10" fill="#E2483D" stroke="#A62A22" stroke-width="1.6"/><circle cx="44" cy="18" r="10" fill="#F6C64A" stroke="#B8860B" stroke-width="1.6"/><circle cx="58" cy="26" r="9" fill="#5BA3D9" stroke="#2E6EA0" stroke-width="1.6"/><path d="M8 28h64l-6 30H14z" fill="#C9935F" stroke="#7A4A26" stroke-width="2" stroke-linejoin="round"/><path d="M12 38h56M14 48h52" stroke="#7A4A26" stroke-width="1.2" opacity=".55"/></svg>'],
    raccoon: ['반짝이 보물상자', '너굴이가 모은 반짝이들', '<svg viewBox="0 0 80 64" width="80" height="64"><path d="M14 18l6-8M40 12V2M62 16l6-8" stroke="#F6C64A" stroke-width="2" stroke-linecap="round"/><path d="M8 30c0-12 10-18 32-18s32 6 32 18z" fill="#A8744A" stroke="#5E3A1E" stroke-width="2"/><rect x="8" y="30" width="64" height="30" rx="3" fill="#C9935F" stroke="#5E3A1E" stroke-width="2"/><path d="M8 30h64M24 30v30M56 30v30" stroke="#F6C64A" stroke-width="3"/><rect x="35" y="34" width="10" height="10" rx="2" fill="#F6C64A" stroke="#B8860B" stroke-width="1.4"/></svg>'],
    bear: ['통나무 바벨', '곰곰이의 3대 운동 기구', '<svg viewBox="0 0 120 50" width="120" height="50"><path d="M20 30h80" stroke="#9AA0AA" stroke-width="4"/><rect x="6" y="10" width="16" height="36" rx="7" fill="#A8744A" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="14" cy="28" rx="5" ry="12" fill="#E8C597" stroke="#5E3A1E" stroke-width="1.4"/><rect x="98" y="10" width="16" height="36" rx="7" fill="#A8744A" stroke="#5E3A1E" stroke-width="2"/><ellipse cx="106" cy="28" rx="5" ry="12" fill="#E8C597" stroke="#5E3A1E" stroke-width="1.4"/><path d="M40 46h40" stroke="#7A4A26" stroke-width="4" stroke-linecap="round"/></svg>'],
    otter: ['조개 미끄럼틀', '달달이가 쭈욱 미끄러져요', '<svg viewBox="0 0 100 80" width="100" height="80"><path d="M14 20v58M30 20v58" stroke="#8C5A33" stroke-width="4"/><path d="M12 30h20M12 44h20M12 58h20" stroke="#8C5A33" stroke-width="3"/><path d="M30 20c20 0 30 30 62 54h-8C58 54 44 30 30 30z" fill="#7EC3E3" stroke="#3E7FA0" stroke-width="2"/><path d="M10 20C10 10 34 10 34 20z" fill="#F8D7C2" stroke="#B87A5A" stroke-width="1.6"/></svg>']
  };
  var TH = {   /* 동물마다 집 컨셉 — t 이름, o 바깥 작은 집, bg 집 안 배경(390×400), door 문(52×94), acc 포인트 색 */
    bunny: { t: "토롱이네 굴집", acc: "#D6204F", prod: ["당근 밭", "굴 바닥에 하루 당근 3개가 자라요"],
      o: '<svg viewBox="0 0 56 46" width="56" height="46"><path d="M2 44C2 22 14 8 28 8s26 14 26 36z" fill="#9BCB7A" stroke="#4E8A3A" stroke-width="2"/><path d="M8 30c3-2 5-2 7 0M40 22c3-2 5-2 7 0" stroke="#4E8A3A" stroke-width="1.4" fill="none" stroke-linecap="round"/><rect x="34" y="2" width="5" height="11" rx="1.5" fill="#B77A4B" stroke="#7A4A26" stroke-width="1.4"/><path d="M19 44V33a9 9 0 0 1 18 0v11z" fill="#D6204F" stroke="#7A2A40" stroke-width="1.8"/><circle cx="32" cy="37" r="1.3" fill="#FFF7EE"/><circle cx="12" cy="26" r="4.2" fill="#FFE9A8" stroke="#7A4A26" stroke-width="1.5"/><circle cx="24" cy="12" r="2.4" fill="#fff" stroke="#E7899F" stroke-width="1"/></svg>',
      bg: function (n) { return '<path d="M14 400V190C14 88 96 22 195 22s181 66 181 168v210z" fill="#FBEBD6"/><path d="M14 400V190C14 88 96 22 195 22s181 66 181 168v210" fill="none" stroke="#C9935F" stroke-width="10"/><path d="M100 30c2 14-4 22 2 30M150 23c-2 10 4 16-1 24M260 26c3 12-3 18 2 26" stroke="#9A6A40" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M18 262h354v138H18z" fill="#F2DCA0"/><path d="M30 290l14-4M80 300l16 3M140 284l14-5M210 296l15 4M270 286l14-4M330 300l14 3M60 340l14-4M120 360l16 3M190 344l14-5M250 366l15 4M320 344l14-4" stroke="#D9B45A" stroke-width="2" stroke-linecap="round"/>'; }, out: "#B88A5E" },
    cat: { t: "냥이네 상자 둥지", acc: "#E7899F", prod: ["생선 바구니", "하루 생선 3마리가 바구니에 모여요"],
      o: '<svg viewBox="0 0 56 46" width="56" height="46"><path d="M8 18l6-14 8 12M34 16l8-12 6 14" fill="#E2B877" stroke="#8C6A3A" stroke-width="1.8" stroke-linejoin="round"/><rect x="6" y="16" width="44" height="28" rx="3" fill="#E8C99A" stroke="#8C6A3A" stroke-width="2"/><path d="M6 16l-4 6M50 16l4 6" stroke="#8C6A3A" stroke-width="2" stroke-linecap="round"/><circle cx="28" cy="32" r="8" fill="#5E3A1E"/><path d="M12 24h8M36 24h8" stroke="#B99A62" stroke-width="1.4"/><circle cx="44" cy="40" r="2" fill="#E7899F"/></svg>',
      bg: function () { return '<rect x="0" y="0" width="390" height="400" fill="#E8C99A"/><path d="M0 0h390v30H0z" fill="#D9B47E"/><path d="M0 30l40 20M390 30l-40 20" stroke="#B99A62" stroke-width="3"/><path d="M60 60h270M60 120h270M60 180h270" stroke="#D9B47E" stroke-width="2" stroke-dasharray="10 8"/><path d="M0 262h390v138H0z" fill="#F4D9DE"/><path d="M0 262h390" stroke="#B99A62" stroke-width="4"/><path d="M0 300h390M0 340h390M0 380h390M40 262v138M120 262v138M200 262v138M280 262v138M360 262v138" stroke="#EBB9C4" stroke-width="2"/>'; }, out: "#B99A62" },
    dog: { t: "뭉치네 개집", acc: "#D64545", prod: ["뼈다귀 구덩이", "하루 뼈다귀 3개를 파낼 수 있어요"],
      o: '<svg viewBox="0 0 56 46" width="56" height="46"><path d="M4 22 28 4l24 18" fill="#D64545" stroke="#8C2A2A" stroke-width="2" stroke-linejoin="round"/><path d="M8 20v24h40V20" fill="#E2B877" stroke="#8C5A33" stroke-width="2"/><path d="M16 26v18M24 26v18M32 26v18M40 26v18" stroke="#C9935F" stroke-width="1.2"/><path d="M20 44V34a8 8 0 0 1 16 0v10z" fill="#3A2A22"/><rect x="20" y="14" width="16" height="6" rx="2" fill="#FFF7EE" stroke="#9A8A70" stroke-width="1"/></svg>',
      bg: function () { return '<rect x="0" y="0" width="390" height="400" fill="#E2B877"/><path d="M0 0l195 70L390 0" fill="#C9935F"/><path d="M0 0l195 70L390 0" fill="none" stroke="#8C5A33" stroke-width="8"/><path d="M48 60v202M96 74v188M144 84v178M246 84v178M294 74v188M342 60v202" stroke="#C9935F" stroke-width="2.4"/><path d="M0 262h390v138H0z" fill="#F2DCA0"/><path d="M0 262h390" stroke="#8C5A33" stroke-width="5"/><path d="M40 300l14-4M110 320l16 3M190 290l14-5M260 330l15 4M330 300l14-4M70 360l14-4M220 370l15 4" stroke="#D9B45A" stroke-width="2" stroke-linecap="round"/>'; }, out: "#8C5A33" },
    raccoon: { t: "너굴이네 나무 구멍", acc: "#5B6FA8", prod: ["사과나무 화분", "하루 사과 3개가 열려요"],
      o: '<svg viewBox="0 0 56 46" width="56" height="46"><path d="M10 44V14h36v30z" fill="#A8744A" stroke="#5E3A1E" stroke-width="2"/><circle cx="28" cy="10" r="13" fill="#6BC27A" stroke="#3E8E45" stroke-width="1.8"/><circle cx="18" cy="14" r="8" fill="#7FCB8A" stroke="#3E8E45" stroke-width="1.5"/><circle cx="38" cy="14" r="8" fill="#7FCB8A" stroke="#3E8E45" stroke-width="1.5"/><ellipse cx="28" cy="34" rx="8" ry="10" fill="#3A2A22" stroke="#5E3A1E" stroke-width="1.6"/><path d="M14 22c2 6 0 14 2 20M42 22c-2 6 0 14-2 20" stroke="#5E3A1E" stroke-width="1.2" fill="none"/><circle cx="36" cy="8" r="2.4" fill="#E2483D"/></svg>',
      bg: function () { return '<rect x="0" y="0" width="390" height="400" fill="#6E4322"/><path d="M20 400V170C20 80 100 20 195 20s175 60 175 150v230z" fill="#D9A877"/><path d="M60 120c40-20 80-24 135-24s95 4 135 24M44 180c50-24 100-30 151-30s101 6 151 30" stroke="#C08A58" stroke-width="2.4" fill="none"/><path d="M20 400V170C20 80 100 20 195 20s175 60 175 150v230" fill="none" stroke="#5E3A1E" stroke-width="8"/><path d="M24 262h342v138H24z" fill="#C9935F"/><path d="M60 290c6-6 12-6 18 0M150 320c6-6 12-6 18 0M260 296c6-6 12-6 18 0M100 360c6-6 12-6 18 0M300 350c6-6 12-6 18 0" stroke="#D96A3A" stroke-width="3" fill="none" stroke-linecap="round"/>'; }, out: "#5E3A1E" },
    bear: { t: "곰곰이네 동굴", acc: "#C98A12", prod: ["꿀 벌집", "하루 꿀 3방울이 똑똑 떨어져요"],
      o: '<svg viewBox="0 0 56 46" width="56" height="46"><path d="M2 44C2 20 14 6 28 6s26 14 26 38z" fill="#9AA0AA" stroke="#5B6170" stroke-width="2"/><path d="M10 26c4-4 8-2 10 0M36 16c4-4 8-2 10 2M40 32c3-3 6-2 8 0" stroke="#5B6170" stroke-width="1.6" fill="none"/><path d="M16 44V32a12 12 0 0 1 24 0v12z" fill="#2E2A2C"/><path d="M42 40c0-4 8-4 8 0v4h-8z" fill="#F6C64A" stroke="#B8860B" stroke-width="1.3"/><path d="M6 44c4-4 8-4 10 0M44 44c2-3 6-3 8 0" stroke="#6BC27A" stroke-width="2" fill="none"/></svg>',
      bg: function () { return '<rect x="0" y="0" width="390" height="400" fill="#5B6170"/><path d="M10 400V180C10 84 92 18 195 18s185 66 185 162v220z" fill="#BFC3CC"/><path d="M60 80c16-8 30-6 40 4M280 70c16-4 30 2 36 14M40 180c14-6 26-4 34 6M320 190c14-6 26-2 30 8M180 40c12-4 24 0 30 8" stroke="#9AA0AA" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 400V180C10 84 92 18 195 18s185 66 185 162v220" fill="none" stroke="#4A4E58" stroke-width="10"/><path d="M14 262h362v138H14z" fill="#8FB57A"/><path d="M40 290c4-6 8-6 12 0M120 320c4-6 8-6 12 0M210 290c4-6 8-6 12 0M290 330c4-6 8-6 12 0M80 370c4-6 8-6 12 0M250 372c4-6 8-6 12 0" stroke="#5E8A56" stroke-width="2.4" fill="none"/>'; }, out: "#4A4E58" },
    otter: { t: "달달이네 통나무 둥지", acc: "#3E7FA0", prod: ["조개 웅덩이", "하루 조개 3개가 떠밀려 와요"],
      o: '<svg viewBox="0 0 56 46" width="56" height="46"><path d="M0 44h56" stroke="#7EC3E3" stroke-width="5"/><path d="M4 40C4 18 14 6 28 6s24 12 24 34z" fill="#A8744A" stroke="#5E3A1E" stroke-width="2"/><path d="M8 30l40-6M6 38l44-4M12 18l32 4M20 10l18 6" stroke="#5E3A1E" stroke-width="2" stroke-linecap="round"/><path d="M20 40v-8a8 8 0 0 1 16 0v8z" fill="#3A2A22"/><path d="M2 44c4-3 8-3 12 0s8 3 12 0 8-3 12 0 8 3 12 0" stroke="#fff" stroke-width="1.3" fill="none"/></svg>',
      bg: function () { return '<rect x="0" y="0" width="390" height="400" fill="#7A4A26"/><path d="M10 400V190C10 90 90 22 195 22s185 68 185 168v210z" fill="#E8C597"/><path d="M40 150l90-40M260 110l90 40M80 80l60 20M250 100l60-20M30 220l330-10" stroke="#B88A5A" stroke-width="7" stroke-linecap="round"/><path d="M10 400V190C10 90 90 22 195 22s185 68 185 168v210" fill="none" stroke="#5E3A1E" stroke-width="10"/><path d="M14 262h362v138H14z" fill="#D9A877"/><path d="M14 300h362M14 340h362M14 380h362" stroke="#B88A5A" stroke-width="2"/><path d="M14 380h362v20H14z" fill="#7EC3E3"/><path d="M20 386c8-4 16-4 24 0s16 4 24 0 16-4 24 0 16 4 24 0 16-4 24 0 16 4 24 0" stroke="#fff" stroke-width="2" fill="none"/>'; }, out: "#5E3A1E" }
  };
  function phT() { return TH[M.pet] || TH.bunny; }
  /* 가구 목록 — id, 이름, 설명, 값, 기본 자리[x,y] */
  function phCat() {
    var T = phT(), sig = PH_SIG[M.pet] || PH_SIG.bunny;
    return [
      { id: "prod", n: T.prod[0], d: T.prod[1], p: 60, at: [160, 300] },
      { id: "lamp", n: "버섯 램프", d: "굴 안이 은은하게 밝아져요", p: 30, at: [206, 198] },
      { id: "rug", n: "클로버 잎 러그", d: "바닥이 포근해져요", p: 40, at: [40, 340] },
      { id: "win", n: "동그란 구멍 창", d: "낮엔 해, 밤엔 달이 떠요", p: 50, at: [150, 44] },
      { id: "bed", n: "짚 둥지 침대", d: "집에 들어온 펫이 여기서 쉬어요", p: 80, at: [82, 206] },
      { id: "sig", n: sig[0], d: sig[1], p: 90, at: [16, 290] },
      { id: "ward", n: "그루터기 옷장", d: "누르면 치장 도감이 열려요", p: 100, at: [306, 158] },
      { id: "rack", n: "통나무 덤벨 거치대", d: "펫이 가끔 와서 운동해요", p: 120, at: [270, 330] }
    ];
  }
  function phSvg(id, T, full) {
    if (id === "prod") return phProdSvg(M.pet, full ? 99 : phReady());
    if (id === "sig") return (PH_SIG[M.pet] || PH_SIG.bunny)[2];
    return PH_SV[id] ? PH_SV[id](T) : "";
  }
  /* --- 바깥 작은 집 --- */
  function phInit() {
    if (document.querySelector(".phwrap") || !PX[M.pet] || DEMO || TRY) return;
    var w = document.createElement("div"); w.className = "phwrap";
    w.innerHTML = '<button type="button" class="phouse" aria-label="' + esc(phT().t) + ' 들어가기"></button>';
    document.body.appendChild(w); document.documentElement.classList.add("ph-on");
    w.firstChild.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (e.target.closest && e.target.closest(".ph-ball")) { ballOut(); return; } phOpen(); });   /* 2026-12-13 집 옆 공 = 다시 꺼내기 */
    PETS.forEach(function (q) { if (phIsIn(q.id) && q.home) q.home(true); });
    phDraw();
  }
  function phDraw() {
    var b = document.querySelector(".phouse"); if (!b) return;
    var inN = PETS.filter(function (q) { return q.isHome && q.isHome(); }).length, r = COACH_MODE ? 0 : phReady();
    b.innerHTML = phT().o + (inN ? '<span class="ph-zz" aria-hidden="true">z<i>z</i></span>' : '') + (r >= 3 ? '<b class="ph-dot">' + r + '</b>' : '') + (!COACH_MODE && !ballEl() && ballSt().s === "home" ? '<i class="ph-ball" role="button" aria-label="공 꺼내기">' + TOY_SVG(17) + '</i>' : '');
  }
  /* 펫 꾹 → 집으로 끌기 (00-core petSpawn에서 부름) */
  function phGrab(Q, x0, y0) {
    var hb = document.querySelector(".phouse"); if (!hb || COACH_MODE) return null;
    Q.hold(true);
    var g = document.createElement("div"); g.className = "phghost"; g.innerHTML = Q.svg();
    document.body.appendChild(g); Q.el.classList.add("phheld");
    var moved = 0;
    function at(x, y) { g.style.left = x + "px"; g.style.top = y + "px"; }
    function over(x, y) { var r = hb.getBoundingClientRect(); return x > r.left - 26 && x < r.right + 26 && y > r.top - 40 && y < r.bottom + 26; }
    at(x0, y0);
    try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
    function end() { g.remove(); Q.el.classList.remove("phheld"); hb.classList.remove("hot"); }
    return {
      move: function (x, y) { moved = Math.max(moved, Math.hypot(x - x0, y - y0)); at(x, y); hb.classList.toggle("hot", over(x, y)); },
      drop: function (x, y) {
        if (over(x, y)) {
          var r = hb.getBoundingClientRect(); g.classList.add("in"); at(r.left + r.width / 2, r.top + r.height * .78);   /* 2026-12-11 "넣어지는 효과도 살짝" — 폴짝 뛰어 문으로 쏙 + 집 출렁 + 반짝 */
          hb.classList.add("open");
          setTimeout(function () { end(); phPut(Q, true); phPuff(hb, "쏙!"); }, 420); return;
        }
        end(); Q.hold(false); if (moved < 14) frDex();
      },
      cancel: function () { end(); Q.hold(false); }
    };
  }
  function phPuff(hb, say) {   /* 집 위에 작은 반짝이 + 말풍선 */
    if (!hb) return; var r = hb.getBoundingClientRect(), e = document.createElement("div"); e.className = "phpuff";
    e.style.left = (r.left + r.width / 2) + "px"; e.style.top = (r.top + 6) + "px";
    e.innerHTML = '<i>✦</i><i>♥</i><i>✦</i><i>·</i>' + (say ? '<b>' + esc(say) + '</b>' : '');
    document.body.appendChild(e); setTimeout(function () { e.remove(); hb.classList.remove("open"); }, 1100);
    try { navigator.vibrate && navigator.vibrate([10, 40, 10]); } catch (x) {}
  }
  function phPut(Q, on, quiet) {
    phSetIn(Q.id, on); Q.home(on); phDraw();
    if (!on && !quiet) { Q.el.classList.remove("phout"); void Q.el.offsetWidth; Q.el.classList.add("phout"); setTimeout(function () { Q.el.classList.remove("phout"); }, 700); }
    if (!quiet) { var hb = document.querySelector(".phouse"); if (hb) { hb.classList.remove("wig"); void hb.offsetWidth; hb.classList.add("wig"); } }
  }
  /* --- 집 안 --- */
  function phData() {   /* 처음 집에 들어오면 짚 둥지 침대 하나는 선물 */
    if (!PF.ho) { PF.ho = { bed: 1 }; PF.hp = PF.hp || {}; PF.hp.bed = [82, 206, 0]; PF.ht = Date.now(); pfSave(true); }
    PF.ho = PF.ho || {}; PF.hp = PF.hp || {}; return PF;
  }
  function phSaveLayout() { PF.ht = Date.now(); pfSave(true); }
  function phOpen() {
    if (!PF || document.querySelector(".phroom-bg")) return;
    pfClose(); phData(); PH_EDIT = false; PH_VIEW = "room"; PH_BUY = null;
    var bg = document.createElement("div"); bg.className = "phroom-bg";
    bg.innerHTML = '<div class="phroom" role="dialog" aria-label="' + esc(phT().t) + '"></div>';
    document.body.appendChild(bg);
    bg.addEventListener("click", function (e) { if (e.target === bg) phClose(); });
    phRender();
  }
  function phClose() { phStop(); var b = document.querySelector(".phroom-bg"); if (b) { b.classList.add("out"); setTimeout(function () { b.remove(); }, 160); } phDraw(); }
  function phHomePets() { return PETS.filter(function (q) { return q.isHome && q.isHome(); }); }
  function phRender() {
    var box = document.querySelector(".phroom"); if (!box) return;
    phStop();
    var T = phT(), X = petX(), cat = phCat(), own = PF.ho || {}, pos = PF.hp || {}, n = pfStock(), RO = COACH_MODE;
    var placed = cat.filter(function (c) { return own[c.id] && pos[c.id]; }), home = phHomePets(), night = petNight();
    var h = '<div class="ph-top"><button type="button" class="ph-x" data-ph="close" aria-label="닫기"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' +
      '<div class="ph-tt"><b>' + esc(T.t) + '</b><small>가구 ' + Object.keys(own).length + '개' + (RO ? ' · 보기만' : '') + '</small></div>' +
      '<div class="ph-food">' + pfIcon(18) + '<b>' + n + '</b></div></div>';
    /* 장면 */
    var eve = phNightSky() && !PH_EDIT, lampAt = own.lamp && pos.lamp, lampOn = phLampOn();   /* 2026-12-11 "저녁 되면 램프" — 저녁 7시~새벽 6시 방이 어두워지고 버섯 램프 주변만 은은하게 */
    h += '<div class="ph-sw"><div class="ph-scene' + (PH_EDIT ? ' edit' : '') + (eve ? ' eve' : '') + (night ? ' late' : '') + '" style="--k:' + PH_K + '"><svg class="ph-bg" viewBox="0 0 390 400" width="390" height="400" aria-hidden="true"><rect width="390" height="400" fill="' + T.out + '"/>' + T.bg(phNightSky()) + '</svg>';
    h += '<button type="button" class="ph-door" data-ph="door" aria-label="문 — 펫 산책 보내기"><svg viewBox="0 0 52 94" width="52" height="94" aria-hidden="true"><path d="M2 94V26a24 24 0 0 1 48 0v68z" fill="#A8744A" stroke="#5E3A1E" stroke-width="2.4"/><path d="M8 94V28a18 18 0 0 1 36 0v66z" fill="#C9935F" stroke="#5E3A1E" stroke-width="1.4"/><path d="M26 10v84M8 50h36" stroke="#5E3A1E" stroke-width="1.2" opacity=".5"/><circle cx="38" cy="60" r="2.6" fill="#F6C64A" stroke="#8C6A2A" stroke-width="1"/><circle cx="26" cy="30" r="6" fill="#BFE3FA" stroke="#5E3A1E" stroke-width="1.6"/></svg></button>';
    placed.forEach(function (c) {
      var p = pos[c.id];
      h += '<div class="ph-it ph-' + c.id + (p[2] ? ' flip' : '') + (c.id === "lamp" && !lampOn ? ' off' : '') + (c.id === "prod" && phReady() ? ' ready' : '') + (c.id === "prod" && PH_UPD ? ' lvup' : '') + '" data-it="' + c.id + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px">' + phSvg(c.id, T) +
        (c.id === "prod" && phReady() && !RO ? '<span class="ph-bub">' + esc(X.food) + ' ' + phReady() + '개 받기</span>' : '') +
        (c.id === "prod" && phPLv() > 1 ? '<span class="ph-lvb">Lv.' + phPLv() + '</span>' : '') +
        (PH_EDIT ? '<button type="button" class="ph-rm" data-rm="' + c.id + '" aria-label="' + esc(c.n) + ' 창고로">×</button>' : '') + '</div>';
    });
    var bed = own.bed && pos.bed;
    home.forEach(function (q, i) {   /* 2026-12-11 "자는 것보단 돌아다니거나 노는 게" — 낮엔 바닥을 돌아다니며 놀고, 밤(12시~6시)만 침대에서 쿨쿨 */
      var bn = M.pet === "bunny", ph = bn ? 51 : 39, k = bed ? i - 1 : i, onBed = night && bed && i === 0, pp = !night && PH_PP[q.id],
        px = onBed ? pos.bed[0] + 34 : pp ? pp[0] : night ? 46 + k * 56 : 96 + i * 64, py = onBed ? pos.bed[1] + (bn ? 32 : 42) - ph : pp ? pp[1] : (bn ? 374 : 384) - ph;
      h += '<button type="button" class="ph-pet pet sit' + (M.pet === "bunny" ? " hop" : "") + (night ? " sleep" : "") + ' lv' + pfLv(q.id) + '" data-pet="' + esc(q.id) + '" style="left:' + px + 'px;top:' + py + 'px;--pfc:' + ((PFI[pfKey(q.id)] || PFI.main_b).c) + '" aria-label="' + esc(q.name) + ' 쓰다듬기">' + q.svg() + '</button>';
    });
    if (!PH_EDIT && !COACH_MODE && ballSt().s === "home" && !ballEl()) { var bp = rbPos(); h += '<button type="button" class="ph-ballin" style="left:' + bp[0] + 'px;top:' + bp[1] + 'px" aria-label="공 — 누르면 차기, 꾹 누르면 밖으로">' + TOY_SVG(22) + '</button>'; }   /* 2026-12-13 "집 안에서도 차고 놀기" */
    if (eve) {
      var dk = night ? .56 : .42, glow = lampAt && lampOn ? 'radial-gradient(circle ' + (night ? 95 : 135) + 'px at ' + (pos.lamp[0] + 22) + 'px ' + (pos.lamp[1] + 22) + 'px, rgba(255,214,140,.16) 0, rgba(255,200,120,.06) 45%, rgba(26,18,42,' + dk + ') 100%)' : 'rgba(26,18,42,' + dk + ')';
      h += '<div class="ph-dim" style="background:' + glow + '"></div>';
    }
    h += '</div></div>';
    /* 아래 */
    if (PH_VIEW === "shop") h += phShopHtml(cat, own, n);
    else if (PH_EDIT) {
      var tray = cat.filter(function (c) { return own[c.id] && !pos[c.id]; });
      h += '<div class="ph-low"><p class="ph-tip">가구를 꾹 눌러 옮기고, 두 번 톡톡 누르면 뒤집어요</p><small class="ph-sub">창고에 있는 가구</small><div class="ph-tray">' +
        (tray.length ? tray.map(function (c) { return '<button type="button" class="ph-tr" data-put="' + c.id + '" aria-label="' + esc(c.n) + ' 놓기"><span>' + phSvg(c.id, T) + '</span><small>' + esc(c.n) + '</small></button>'; }).join("") : '<p class="ph-none">다 놓았어요. 상점에서 더 살 수 있어요.</p>') +
        '</div><button type="button" class="rtb fill ph-done" data-ph="done">다 됐어요</button></div>';
    } else {
      var info;
      if (!own.prod) info = '<b>' + esc(jo(T.prod[0], "을", "를")) + ' 들이면</b><span>' + esc(T.prod[1]) + '. 가구 상점에서 살 수 있어요.</span>';
      else if (phReady()) info = '<b>' + esc(T.prod[0]) + ' Lv.' + phPLv() + '에 ' + esc(X.food) + ' ' + phReady() + '개가 있어요</b><span>눌러서 주머니에 넣어요. 하루 ' + PH_PL[phPLv() - 1].d + '개씩, 최대 ' + PH_PL[phPLv() - 1].m + '개까지 쌓여요.</span>';
      else info = '<b>오늘 ' + esc(jo(X.food, "은", "는")) + ' 다 받았어요</b><span>' + esc(T.prod[0]) + ' Lv.' + phPLv() + ' · 내일 또 ' + PH_PL[phPLv() - 1].d + '개가 생겨요.</span>';
      h += '<div class="ph-low">' + (RO ? '<p class="ph-tip">선생님 폰은 구경만 할 수 있어요</p>' :
        '<div class="ph-btns"><button type="button" class="rtb" data-ph="edit">꾸미기</button><button type="button" class="rtb fill" data-ph="shop">가구 상점</button><button type="button" class="rtb" data-ph="door">' + (home.length ? '산책 가기' : '다 같이 들어오기') + '</button></div>' +
        '<div class="ph-info">' + pfIcon(28) + '<div>' + info + '</div></div>' + (own.prod ? phUpBtn(n, 0) : '')) +
        '<p class="ph-tip">' + (home.length ? esc(home.map(function (q) { return q.name; }).join(", ")) + (night ? " 쿨쿨 자는 중이에요." : " 집에서 노는 중이에요. 꾹 눌러 문으로 끌면 산책 나가요.") + (eve && lampAt ? " 버섯 램프를 누르면 불을 켜고 꺼요." : "") : "밖에서 펫을 꾹 누른 채 집으로 끌어 오면 여기서 놀아요.") + '</p></div>';
    }
    box.innerHTML = h;
    var sw = box.querySelector(".ph-sw"); PH_K = Math.min(1.25, (sw.clientWidth || 390) / 390);
    box.querySelector(".ph-scene").style.setProperty("--k", PH_K); sw.style.height = (400 * PH_K) + "px";
    phBind(box);
    RBG = null; var rb = box.querySelector(".ph-ballin"); if (rb) rbBind(rb);
    if (!night && !PH_EDIT) Array.prototype.forEach.call(box.querySelectorAll(".ph-pet"), phRoam);
  }
  /* 2026-12-11 집 안에서 돌아다니며 놀기 — 바닥(발 y 330~386) 안에서 걷기/깡충·놀기(♪)·쉬기를 번갈아 */
  function phStop() { PH_TM.forEach(clearTimeout); PH_TM = []; }
  function phLater(f, ms) { PH_TM.push(setTimeout(f, ms)); }
  function phSay(el, t) { var s = document.createElement("span"); s.className = "ph-say"; s.textContent = t; el.appendChild(s); setTimeout(function () { s.remove(); }, 1500); }
  function phRoam(el) {
    var id = el.getAttribute("data-pet"), bn = M.pet === "bunny", ph = bn ? 51 : 39, SAY = ["♪", "♥", "♪", "!", "✦", "♫"];
    function play(then) { el.classList.remove("walk"); el.classList.add("sit", "play"); phSay(el, SAY[Math.floor(Math.random() * SAY.length)]); phLater(function () { el.classList.remove("play"); then(); }, 1550); }
    function step() {
      if (!el.isConnected) return;
      if (el.classList.contains("held") || el.classList.contains("ballg")) return phLater(step, 800);
      var r = Math.random();
      if (r < .3 && document.querySelector(".ph-ballin") && !RBG) { rbGame(true); if (el.classList.contains("ballg")) return phLater(step, 800); }
      if (r < .2) return phLater(step, 1400 + Math.random() * 2200);
      if (r < .38) return play(function () { phLater(step, 600 + Math.random() * 900); });
      var x0 = parseFloat(el.style.left), y0 = parseFloat(el.style.top),
        tx = Math.round(78 + Math.random() * 250), ty = Math.round(330 + Math.random() * 56 - ph),
        ms = Math.round(Math.max(600, Math.hypot(tx - x0, ty - y0) / (bn ? 80 : 60) * 1000));
      el.classList.toggle("lft", tx < x0); el.classList.remove("sit", "play"); el.classList.add("walk");
      el.style.setProperty("--ms", ms + "ms"); el.style.left = tx + "px"; el.style.top = ty + "px"; PH_PP[id] = [tx, ty];
      phLater(function () { el.classList.remove("walk"); el.classList.add("sit"); if (Math.random() < .45) play(function () { phLater(step, 900 + Math.random() * 1600); }); else phLater(step, 1200 + Math.random() * 2400); }, ms + 60);
    }
    phLater(step, 400 + Math.random() * 1200);
  }
  /* ===== 2026-12-13 장동욱 "집 안에서도 차고 놀기" — 공을 꾹 눌러 집에 보내면 집 안 바닥에 공이 있음.
     집에 있는 펫이 다 같이 쫓아가서 먼저 닿은 펫이 차고(뒤 펫은 줄 서기), 3+마리 수(최대 8)번 → 많이 찬 펫 "이겼다!". 가끔 알아서도 놂(phRoam 30%).
     공 누르기 = 차기 · 꾹(0.5초) = 문으로 데굴데굴 → 밖으로(밖 펫들이 이어서 놂). 밤(12~6시)엔 펫이 자서 안 놂. 공 자리는 이 폰만(ball.rx·ry) */
  var RBG = null, RB_X0 = 70, RB_X1 = 338, RB_F0 = 334, RB_F1 = 384;   /* 공 왼쪽 x 범위, 공 바닥(발) y 범위 — 방 바닥 */
  function rbPos() { var st = ballSt(); return [st.rx != null ? st.rx : 230, st.ry != null ? st.ry : 356 - 22]; }
  function rbSave(x, y) { ballSet({ s: "home", rx: Math.round(x), ry: Math.round(y) }); }
  function rbMove(b, nx, nfy, ms) {   /* nfy = 공 바닥 y — 벽에 닿으면 통 튕김 */
    var x0 = parseFloat(b.style.left), y0 = parseFloat(b.style.top);
    if (nx < RB_X0) nx = RB_X0 + (RB_X0 - nx) * .5; if (nx > RB_X1) nx = RB_X1 - (nx - RB_X1) * .5;
    if (nfy < RB_F0) nfy = RB_F0 + (RB_F0 - nfy) * .5; if (nfy > RB_F1) nfy = RB_F1 - (nfy - RB_F1) * .5;
    nx = Math.max(RB_X0, Math.min(RB_X1, nx)); nfy = Math.max(RB_F0, Math.min(RB_F1, nfy));
    var ny = nfy - 22, rot = (b._r || 0) + (nx - x0) * 5.2 + (ny - y0) * 2; b._r = rot;
    b.style.transition = ms ? "left " + ms + "ms cubic-bezier(.2,.7,.3,1), top " + ms + "ms cubic-bezier(.2,.7,.3,1)" : "none";
    b.style.left = nx + "px"; b.style.top = ny + "px";
    var sv = b.firstChild; if (sv) { sv.style.transition = ms ? "transform " + ms + "ms cubic-bezier(.2,.7,.3,1)" : "none"; sv.style.transform = "rotate(" + rot + "deg)"; }
    rbSave(nx, ny);
  }
  function rbBind(b) {
    var lt = 0, sx = 0, sy = 0, on = false, long = false;
    b.addEventListener("pointerdown", function (e) { if (COACH_MODE) return; e.preventDefault(); e.stopPropagation(); on = true; long = false; sx = e.clientX; sy = e.clientY;
      try { b.setPointerCapture(e.pointerId); } catch (x) {}
      b.classList.remove("press"); void b.offsetWidth; b.classList.add("press");
      lt = setTimeout(function () { long = true; b.classList.remove("press"); rbOut(b); }, 520); });
    b.addEventListener("pointermove", function (e) { if (on && Math.hypot(e.clientX - sx, e.clientY - sy) > 16) { clearTimeout(lt); b.classList.remove("press"); } });
    function up(e) {
      if (!on) return; on = false; clearTimeout(lt); b.classList.remove("press"); if (long || e.type === "pointercancel") return;
      var dx = e.clientX - sx, dy = e.clientY - sy, far = Math.hypot(dx, dy) > 14, ang = far ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      rbMove(b, parseFloat(b.style.left) + Math.cos(ang) * 95, parseFloat(b.style.top) + 22 + Math.sin(ang) * 40, 650);
      try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
      phLater(function () { if (RBG) RBG.go(); else rbGame(false); }, 200);
    }
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }
  function rbStop() { var G = RBG; RBG = null; if (!G) return; G.seq++; G.P.forEach(function (el) { el.classList.remove("ballg", "walk", "play"); el.classList.add("sit"); }); }
  function rbOut(b) {   /* 꾹 → 문으로 데굴데굴 → 밖으로 */
    rbStop(); b.style.pointerEvents = "none";
    try { navigator.vibrate && navigator.vibrate(15); } catch (x) {}
    var door = document.querySelector(".ph-door");
    b.style.transition = "left .7s cubic-bezier(.4,0,.6,1), top .7s cubic-bezier(.4,0,.6,1)"; b.style.left = "40px"; b.style.top = "240px";
    var sv = b.firstChild; if (sv) { sv.style.transition = "transform .7s"; sv.style.transform = "rotate(" + ((b._r || 0) - 900) + "deg)"; }
    if (door) door.classList.add("open");
    setTimeout(function () { b.classList.add("in"); }, 650);
    setTimeout(function () { b.remove(); if (door) door.classList.remove("open"); ballSet({ s: "bag" }); phToast("공을 밖으로 보냈어요"); ballOut(true); }, 1000);
  }
  function rbGame(auto) {
    var box = document.querySelector(".phroom"), b = box && box.querySelector(".ph-ballin"); if (!b || petNight() || PH_EDIT) return;
    if (RBG) { RBG.go(); return; }
    var bn = M.pet === "bunny", PH = bn ? 51 : 39;
    var L = Array.prototype.filter.call(box.querySelectorAll(".ph-pet"), function (el) { return !el.classList.contains("held") && !el.classList.contains("sleep"); });
    if (!L.length) { if (!auto) phToast("펫을 집에 들이면 같이 공을 차요"); return; }
    if (auto) L = L.slice(0, 1 + Math.floor(Math.random() * L.length));
    var n = L.length, G = RBG = { P: L, k: {}, left: auto ? (n === 1 ? 2 : 2 + n) : (n === 1 ? 3 : Math.min(8, 3 + n)), seq: 0, claim: null };
    L.forEach(function (el) { el.classList.add("ballg"); });
    function alive() { return G.P.filter(function (el) { return el.isConnected && !el.classList.contains("held"); }); }
    function cx(el) { return parseFloat(el.style.left) + 26; }
    function go() {
      if (RBG !== G || !b.isConnected) return;
      var s = ++G.seq; G.claim = null;
      var A = alive(); G.P.forEach(function (el) { if (A.indexOf(el) < 0) el.classList.remove("ballg"); }); if (!A.length) { RBG = null; return; }
      var bx = parseFloat(b.style.left), fy = parseFloat(b.style.top) + 22, mid = bx + 11, sides = { l: [], r: [] };
      A.forEach(function (el) { (cx(el) < mid ? sides.l : sides.r).push(el); });
      sides.l.sort(function (p, q) { return cx(q) - cx(p); }); sides.r.sort(function (p, q) { return cx(p) - cx(q); });
      [sides.l, sides.r].forEach(function (side, si) {
        side.forEach(function (el, i) {
          var left = si === 0, tx = left ? bx - 52 + 10 - i * 50 : bx + 12 + i * 50, ty = fy - PH + (i ? (i % 2 ? -10 : 8) : 0);
          tx = Math.max(20, Math.min(350, tx)); ty = Math.max(RB_F0 - PH - 6, Math.min(RB_F1 - PH + 4, ty));
          var x0 = parseFloat(el.style.left), y0 = parseFloat(el.style.top), ms = Math.round(Math.max(260, Math.hypot(tx - x0, ty - y0) / (bn ? 160 : 140) * 1000));
          el.classList.toggle("lft", !left); el.classList.remove("sit", "play"); el.classList.add("walk");
          el.style.setProperty("--ms", ms + "ms"); el.style.left = tx + "px"; el.style.top = ty + "px"; PH_PP[el.getAttribute("data-pet")] = [tx, ty];
          phLater(function () { if (s !== G.seq) return; el.classList.remove("walk"); el.classList.add("sit"); arrive(el, s, i, left ? 1 : -1); }, ms + 40 + (i ? 0 : Math.random() * 120));
        });
      });
    }
    G.go = go;
    function arrive(el, s, sl, d) {
      if (s !== G.seq || RBG !== G || el.classList.contains("held")) return;
      if (sl > 0 || G.claim) { if (Math.random() < .3) phSay(el, blPick(BL.mine)); return; }
      G.claim = el; el.classList.add("play");
      phLater(function () {
        el.classList.remove("play"); if (s !== G.seq || G.claim !== el || !b.isConnected) return;
        var id = el.getAttribute("data-pet"); G.k[id] = (G.k[id] || 0) + 1; G.left--; phSay(el, blPick(BL.kick));
        rbMove(b, parseFloat(b.style.left) + d * (70 + Math.random() * 80), parseFloat(b.style.top) + 22 + (Math.random() - .5) * 60, 650);
        try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
        if (G.left <= 0) { G.seq++; phLater(end, 800); return; }
        phLater(go, 360 + Math.random() * 220);
      }, 300);
    }
    function end() {
      if (RBG !== G) return; RBG = null;
      var A = alive(), ids = Object.keys(G.k);
      A.forEach(function (el) { el.classList.remove("ballg"); });
      if (A.length < 2 || ids.length < 2) { A.forEach(function (el) { phSay(el, "♥"); el.classList.add("phpat"); }); return; }
      var top = Math.max.apply(null, A.map(function (el) { return G.k[el.getAttribute("data-pet")] || 0; })), W1 = A.filter(function (el) { return (G.k[el.getAttribute("data-pet")] || 0) === top; });
      A.forEach(function (el) { if (W1.length === 1 && el === W1[0]) { phSay(el, blPick(BL.win)); el.classList.remove("phpat"); void el.offsetWidth; el.classList.add("phpat"); } else if (W1.length > 1 && W1.indexOf(el) >= 0) phSay(el, "비겼다!"); else phLater(function () { phSay(el, blPick(BL.lose)); }, 350); });
    }
    go();
  }
  /* 2026-12-11 "안에서도 집어서 밖으로 보낼 수 있게" — 집 안 펫 꾹(0.45초) → 문(또는 방 바깥)으로 끌면 혼자 산책, 바닥에 놓으면 그 자리로 */
  function phPetHold(el) {
    var id = el.getAttribute("data-pet"), Q = PETS.filter(function (q) { return q.id === id; })[0]; if (!Q) return;
    var lt = 0, sx = 0, sy = 0, g = null, door = null;
    function overDoor(x, y) {
      var d = document.querySelector(".ph-door"), rm = document.querySelector(".phroom"); if (!d) return false;
      var r = d.getBoundingClientRect(), b = rm && rm.getBoundingClientRect();
      return (x > r.left - 24 && x < r.right + 24 && y > r.top - 24 && y < r.bottom + 24) || (b && (y < b.top || x < b.left || x > b.right));
    }
    function grab() {
      g = document.createElement("div"); g.className = "phghost"; g.innerHTML = Q.svg(); document.body.appendChild(g);
      g.style.left = sx + "px"; g.style.top = sy + "px"; el.classList.add("held"); el.classList.remove("walk", "play");
      door = document.querySelector(".ph-door");
      try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
    }
    function move(x, y) {
      if (lt > 0 && Math.hypot(x - sx, y - sy) > 12) { clearTimeout(lt); lt = 0; }
      if (!g) return; g.style.left = x + "px"; g.style.top = y + "px"; if (door) door.classList.toggle("hot", overDoor(x, y));
    }
    function drop(x, y) {
      var gg = g; g = null; if (door) door.classList.remove("hot");
      if (overDoor(x, y)) {
        var r = door.getBoundingClientRect(); door.classList.add("open"); gg.classList.add("in"); gg.style.left = (r.left + r.width / 2) + "px"; gg.style.top = (r.top + r.height * .6) + "px";
        setTimeout(function () {
          gg.remove(); delete PH_PP[id]; phPut(Q, false, true); Q.el.classList.add("phout"); setTimeout(function () { Q.el.classList.remove("phout"); }, 700);
          phRender(); phToast(Q.name + " 산책 나갔어요!");
        }, 450);
        return;
      }
      gg.remove(); el.classList.remove("held");
      var sc = document.querySelector(".ph-scene"); if (!sc) return;
      var s = sc.getBoundingClientRect(), bn = M.pet === "bunny", ph = bn ? 51 : 39,
        nx = Math.round(Math.max(70, Math.min(330, (x - s.left) / PH_K - 26))), ny = Math.round(Math.max(330 - ph, Math.min(386 - ph, (y - s.top) / PH_K - ph * .6)));
      el.style.setProperty("--ms", "0ms"); el.style.left = nx + "px"; el.style.top = ny + "px"; PH_PP[id] = [nx, ny];
      el.classList.remove("phpat"); void el.offsetWidth; el.classList.add("phpat");
    }
    function start(x, y) { if (g) return; sx = x; sy = y; clearTimeout(lt); lt = setTimeout(function () { lt = -1; grab(); }, 450); }
    function end(x, y) { if (lt > 0) { clearTimeout(lt); lt = 0; } if (g) drop(x, y); }
    el.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (e.touches.length === 1) start(t.clientX, t.clientY); }, { passive: true });
    el.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (g || lt === -1) e.preventDefault(); move(t.clientX, t.clientY); }, { passive: false });
    el.addEventListener("touchend", function (e) { var t = e.changedTouches[0]; end(t.clientX, t.clientY); });
    el.addEventListener("touchcancel", function () { if (lt > 0) clearTimeout(lt); lt = 0; if (g) { g.remove(); g = null; el.classList.remove("held"); if (door) door.classList.remove("hot"); } });
    el.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") return; start(e.clientX, e.clientY);
      function mv(ev) { move(ev.clientX, ev.clientY); } function up(ev) { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); end(ev.clientX, ev.clientY); }
      document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); });
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    el.addEventListener("click", function (e) { if (lt === -1) { lt = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function phShopHtml(cat, own, n) {
    return '<div class="ph-low ph-shop"><div class="ph-sh"><b>가구 상점</b><button type="button" class="rtb" data-ph="room">닫기</button></div><div class="ph-grid">' +
      cat.map(function (c) {
        var have = own[c.id], btn;
        if (have && c.id === "prod" && phPLv() < 3) return '<div class="ph-card ph-cup"><div class="ph-pic">' + phProdSvg(M.pet, 99, phPLv() + 1) + '</div><b>' + esc(c.n) + ' <em>Lv.' + phPLv() + ' → Lv.' + (phPLv() + 1) + '</em></b><small>하루 ' + PH_PL[phPLv() - 1].d + '개 → ' + PH_PL[phPLv()].d + '개, 최대 ' + PH_PL[phPLv() - 1].m + '개 → ' + PH_PL[phPLv()].m + '개</small>' + phUpBtn(n, 1) + '</div>';
        if (have) btn = '<span class="ph-own">' + (c.id === "prod" ? 'Lv.3 다 키웠어요' : '가지고 있어요') + '</span>';
        else if (COACH_MODE) btn = '<span class="ph-own">' + c.p + '개</span>';
        else if (n < c.p) btn = '<button type="button" class="ph-buy" disabled>' + pfIcon(15) + (c.p - n) + '개 더 모아요</button>';
        else btn = '<button type="button" class="ph-buy' + (PH_BUY === c.id ? ' sure' : '') + '" data-buy="' + c.id + '">' + pfIcon(15) + (PH_BUY === c.id ? '한 번 더 누르면 사요' : c.p + '개로 사기') + '</button>';
        return '<div class="ph-card"><div class="ph-pic">' + phSvg(c.id, phT(), 1) + '</div><b>' + esc(c.n) + '</b><small>' + esc(c.d) + '</small>' + btn + '</div>';
      }).join("") + '</div></div>';
  }
  function phBind(box) {
    box.onclick = function (e) {
      var a = e.target.closest("[data-ph],[data-buy],[data-up],[data-put],[data-rm],[data-pet],[data-it]"); if (!a) return;
      var k = a.getAttribute("data-ph");
      if (k === "close") return phClose();
      if (COACH_MODE) return;
      if (k === "edit") { PH_EDIT = true; PH_VIEW = "room"; return phRender(); }
      if (k === "done") { PH_EDIT = false; return phRender(); }
      if (k === "shop") { PH_VIEW = "shop"; PH_EDIT = false; PH_BUY = null; return phRender(); }
      if (k === "room") { PH_VIEW = "room"; return phRender(); }
      if (k === "door") return phDoor();
      if (a.hasAttribute("data-buy")) return phBuy(a.getAttribute("data-buy"));
      if (a.hasAttribute("data-up")) return phUp();
      if (a.hasAttribute("data-put")) { var c = phCat().filter(function (x) { return x.id === a.getAttribute("data-put"); })[0]; if (c) { PF.hp[c.id] = [c.at[0], c.at[1], 0]; phSaveLayout(); phRender(); } return; }
      if (a.hasAttribute("data-rm")) { delete PF.hp[a.getAttribute("data-rm")]; phSaveLayout(); return phRender(); }
      if (a.hasAttribute("data-pet")) { a.classList.remove("phpat"); void a.offsetWidth; a.classList.add("phpat"); return; }
      if (PH_EDIT) return;
      var it = a.getAttribute("data-it");
      if (it === "prod") phHarvest(a);
      else if (it === "ward") frDex();
      else if (it === "lamp") { var on = !phLampOn(); try { localStorage.setItem(PH_LK, on ? "1" : "0"); } catch (x) {} phRender(); phToast(on ? "버섯 램프를 켰어요" : "버섯 램프를 껐어요"); }
    };
    if (PH_EDIT) Array.prototype.forEach.call(box.querySelectorAll(".ph-it"), phDragBind);
    else if (!COACH_MODE) Array.prototype.forEach.call(box.querySelectorAll(".ph-pet"), phPetHold);
  }
  function phDragBind(el) {
    var id = el.getAttribute("data-it"), sx, sy, ox, oy, on = false, mv = 0, last = 0;
    el.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".ph-rm")) return;
      on = true; mv = 0; sx = e.clientX; sy = e.clientY; ox = parseFloat(el.style.left); oy = parseFloat(el.style.top);
      el.classList.add("drag"); try { el.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.addEventListener("pointermove", function (e) {
      if (!on) return;
      var dx = (e.clientX - sx) / PH_K, dy = (e.clientY - sy) / PH_K; mv = Math.max(mv, Math.abs(dx) + Math.abs(dy));
      el.style.left = Math.max(-20, Math.min(390 - el.offsetWidth + 20, ox + dx)) + "px"; el.style.top = Math.max(0, Math.min(400 - el.offsetHeight, oy + dy)) + "px";
    });
    function up() {
      if (!on) return; on = false; el.classList.remove("drag");
      var p = PF.hp[id] || [0, 0, 0];
      if (mv < 6) { var t = Date.now(); if (t - last < 340) { p[2] = p[2] ? 0 : 1; el.classList.toggle("flip", !!p[2]); last = 0; } else last = t; }
      else { p[0] = Math.round(parseFloat(el.style.left)); p[1] = Math.round(parseFloat(el.style.top)); }
      PF.hp[id] = p; phSaveLayout();
    }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function phBuy(id) {
    var c = phCat().filter(function (x) { return x.id === id; })[0]; if (!c || (PF.ho || {})[id]) return;
    if (PH_BUY !== id) { PH_BUY = id; return phRender(); }
    if (pfStock() < c.p) return;
    phData(); PF.hs = (PF.hs || 0) + c.p; PF.ho[id] = 1; PF.hp[id] = [c.at[0], c.at[1], 0];
    if (id === "prod") { var y = new Date(); y.setDate(y.getDate() - 1); PF.hl = ymd(y); }   /* 산 날 바로 3개 */
    PH_BUY = null; PH_VIEW = "room"; phSaveLayout(); pfBtnDraw();
    phRender(); phToast(c.n + " 들였어요!");
  }
  function phHarvest(el) {
    var r = phReady(); if (!r) { phToast("내일 또 생겨요"); return; }
    PF.hg = (PF.hg || 0) + r; PF.hl = ymd(new Date()); pfSave(true);
    pfBtnDraw(); pfGain(r, phT().prod[0] + "에서 " + pfFood() + " " + r + "개!"); phRender();
  }
  /* 2026-12-11 먹이 밭 키우기 — 두 번 눌러 확정(가구 사기와 같은 방식), 쌓인 열매는 먼저 받고 키움 */
  function phUpBtn(n, card) {
    var lv = phPLv(); if (lv >= 3 || COACH_MODE) return "";
    var L = PH_PL[lv], nm = phT().prod[0];
    if (n < L.p) return '<button type="button" class="ph-buy ph-upb" disabled>' + pfIcon(15) + (card ? '' : 'Lv.' + (lv + 1) + ' 키우기 · ') + (L.p - n) + '개 더 모아요</button>';
    return '<button type="button" class="ph-buy ph-upb' + (PH_BUY === "up" ? ' sure' : '') + '" data-up="1">' + pfIcon(15) + (PH_BUY === "up" ? '한 번 더 누르면 키워요' : (card ? L.p + '개로 키우기' : esc(nm) + ' 키우기 → Lv.' + (lv + 1) + ' · ' + L.p + '개')) + '</button>';
  }
  function phUp() {
    var lv = phPLv(); if (lv >= 3 || !PF.ho || !PF.ho.prod) return;
    var L = PH_PL[lv]; if (PH_BUY !== "up") { PH_BUY = "up"; return phRender(); }
    if (pfStock() < L.p) return;
    var r = phReady(); if (r) { PF.hg = (PF.hg || 0) + r; PF.hl = ymd(new Date()); }
    PF.hs = (PF.hs || 0) + L.p; PF.hv = lv + 1; PH_BUY = null; PH_VIEW = "room"; PF.ht = Date.now(); pfSave(true); pfBtnDraw();
    PH_UPD = 1; phRender(); PH_UPD = 0;
    phToast(jo(phT().prod[0], "이", "가") + " Lv." + (lv + 1) + "가 됐어요!" + (r ? " " + pfFood() + " " + r + "개도 받았어요" : ""));
  }
  function phDoor() {
    var home = phHomePets();
    if (home.length) {
      var d = document.querySelector(".ph-door"); if (d) d.classList.add("open");
      Array.prototype.forEach.call(document.querySelectorAll(".ph-pet"), function (p) { p.classList.add("bye"); });
      setTimeout(function () { home.forEach(function (q) { phPut(q, false, true); q.el.classList.add("phout"); setTimeout(function () { q.el.classList.remove("phout"); }, 700); }); phRender(); phToast(home.map(function (q) { return q.name; }).join(", ") + " 산책 나갔어요!"); }, 520);
    } else {
      var out = PETS.filter(function (q) { return q.home && !q.isHome() && q.wrap.isConnected; });
      out.forEach(function (q) { phPut(q, true, true); }); phRender();
    }
  }
  function phToast(t) {
    var box = document.querySelector(".phroom"); if (!box) return;
    var e = document.createElement("div"); e.className = "ph-toast"; e.textContent = t; box.appendChild(e);
    setTimeout(function () { e.remove(); }, 1800);
  }
  function skinDeco() {   /* 토롱이 그림을 정해진 칸에 하나씩 (이미 있으면 그대로) — 누르기·글자에는 영향 없음(pointer-events none) */
    if (!SKIN) return;
    var T = BASE + "theme/" + SKIN + "/";
    function put(sel, cls, file) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        var f = typeof file === "function" ? file(el) : file, old = el.querySelector(":scope > .bny");
        if (old && old.getAttribute("data-f") === f) return;
        if (old) old.remove();
        var im = document.createElement("img"); im.className = "bny " + cls; im.src = T + f; im.alt = ""; im.setAttribute("aria-hidden", "true"); im.setAttribute("data-f", f);
        el.appendChild(im);
      });
    }
    put(".stamp", "bny-stamp", function (el) { return el.classList.contains("on") ? "cheer.svg" : "stamp.svg"; });
    put(".thero", "bny-lift", "lift.svg");
    put(".tabs", "bny-peek", "peek.svg");
    put(".hero", "bny-hero", "base.svg");
  }
  if (SKIN) {
    var skinT = 0;
    new MutationObserver(function () { if (!skinT) skinT = requestAnimationFrame(function () { skinT = 0; skinDeco(); }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }

  var DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var DAY_KO = { mon: "월", tue: "화", wed: "수", thu: "목", fri: "금", sat: "토", sun: "일" };
  var KO_KEY = { "월": "mon", "화": "tue", "수": "wed", "목": "thu", "금": "fri", "토": "sat", "일": "sun" };
  /* "기억해요!" 문구 — 루틴일지 꼬리말(build_log.js FOOTER_MSGS) 23개와 똑같이 (2026-11-04 장동욱 요청)
     + PT 노트에만 있던 복습지용 3개(맨 아래) */
  var QUOTES = [
    "PT는 1시간, 변화는 나머지 시간에 만들어져요",
    "수업은 방향을, 개인운동은 결과를 만듭니다",
    "혼자 하는 1세트가 몸을 바꿉니다",
    "오늘 채운 한 줄이 다음 달 몸이 됩니다",
    "트레이너는 길을 알려주고, 걷는 건 회원님입니다",
    "꾸준함은 재능을 이깁니다. 오늘도 일지대로!",
    "결과는 수업 날이 아니라, 혼자 운동한 날 쌓여요",
    "주 2회 수업 + 개인운동 = 진짜 변화",
    "수업 없는 날도 회원님의 몸은 기다리고 있어요",
    "혼자 하는 운동까지가 PT입니다",
    "일지대로 한 하루하루가 모여 결과가 됩니다",
    "주에 두 번으론 택도 없다!",
    "헬스장이 무섭나요? 회원님의 몸 상태가 무섭나요?",
    "지난달이랑 똑같은 몸, 괜찮으세요?",
    "핑계는 근육이 안 붙어요",
    "일주일은 168시간, PT는 그중 2시간입니다",
    "잔소리 들을 바에 나와라!",
    "회원님의 최고의 동기부여는 회원님의 미래의 모습입니다",
    "변화를 원한다면 변화의 과정을 두려워하지 마세요",
    "체중계 숫자보다 거울 속 모습을 믿으세요",
    "굶는 다이어트는 끝나고, 습관은 남습니다",
    "주사는 살을 빼주지만, 습관은 만들어주지 않아요",
    "체중은 약으로 줄여도, 근육은 운동으로만 붙어요",
    // PT 노트 전용 (복습지)
    "무게보다 자세가 먼저예요",
    "복습한 자세만 내 것이 됩니다",
    "꾸준함은 재능을 이깁니다. 오늘도 복습한 대로!"
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var CHECK = '<span class="ic ok"><svg aria-hidden="true"><use href="#i-check"/></svg></span>';
  var XIC = '<span class="ic no"><svg aria-hidden="true"><use href="#i-x"/></svg></span>';
  /* 2026-12-11 개편 시안 적용 7단계(복습지 한 장·식단·몸 변화·운동 사전·공지) — 초록 ✓ / 빨강 X 동그라미 줄(.g5-r) */
  var G5OK = '<i class="g5-i ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg></i>';
  var G5NO = '<i class="g5-i no" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></i>';
  function g5Row(ic, t, d, lab) { return '<div class="g5-r">' + ic + '<div>' + (lab ? '<small class="g5-lab ' + (ic === G5NO ? 'no' : 'ok') + '">' + esc(lab) + '</small>' : '') + (t ? '<b>' + esc(t) + '</b>' : '') + (d ? '<p>' + esc(d) + '</p>' : '') + '</div></div>'; }
  function g5Top(t, sub) { return '<div class="w2-top"><h1>' + esc(t) + '</h1>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>'; }
  function g5Key(lab, txt, more) { return '<div class="panel g5-key"><small>' + esc(lab) + '</small>' + (txt ? '<p>' + esc(txt) + '</p>' : '') + (more || '') + '</div>'; }
  var view = document.getElementById("view");
  /* 아래 탭 (회원 페이지 공통 — 여기서 그림) */
  /* 2026-11-11 앱 화면(시안 A "라이트 네이티브"): 아래 탭 5개 — 목표·몸변화·공지는 '나' 탭(위 칸 전환)과 오른쪽 위 종으로 */
  var TABS = [
    ["home", "홈", '<path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" stroke-linejoin="round"/>'],
    ["routine", "운동", '<path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11" stroke-linecap="round"/>'],
    ["diet", "식단", '<circle cx="13" cy="13" r="6.5"/><path d="M4 4v6M6.5 4v6M4 7h2.5M5.2 10v10" stroke-linecap="round"/>'],
    ["log", "기록", '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3.5h6v3H9z" stroke-linejoin="round"/><path d="m9 13 2 2 4-4.5" stroke-linecap="round" stroke-linejoin="round"/>'],
    ["me", "나", '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6" stroke-linecap="round"/>', "goal"]
  ];
  /* 2026-11-14 장동욱 "루틴이랑 복습지 합치고, 기록 탭" — 운동(루틴 | 자세 복습지 전환칸) · 기록(오늘 한 운동·첫날 vs 오늘·근육 지도·인바디) */
  function tabOf(t) { return t === "forms" ? "routine" : /^(body|log)$/.test(t) ? "log" : /^(goal|notice)$/.test(t) ? "me" : t; }
  /* 2026-11-06 몸변화 탭 (인바디) — 그룹 PT 페이지(이름에 ·)·inbody:false 회원은 탭 없음 */
  if (/·/.test(M.name || "") || M.inbody === false) TABS = TABS.filter(function (t) { return t[0] !== "body"; });
  var COACH_MODE = false;
  /* PT 안내서 "실제로 보기"로 들어왔으면 (2026-11-06, 상담 손님에게 선생님 폰으로 보여주는 중):
     이름은 가운데 글자를 O로 가리고, 위 막대에 "← PT 안내서" 버튼. 새 공지 팝업은 안 띄움 */
  var DEMO = null;
  try { DEMO = sessionStorage.getItem("ptdemo"); } catch (e) {}
  if (DEMO && !/^\/coach-[a-z0-9]+\/(guide|intro)\.html#p\d+$/.test(DEMO)) DEMO = null;
  /* 소개 슬라이드 링크(주소 끝 ?demo)로 열어도 이름을 가림 — 돌아가기 버튼은 없음 */
  var DEMO_BACK = DEMO;
  if (!DEMO && /[?&]demo\b/.test(location.search)) DEMO = "link";
  if (DEMO) {
    var REAL = String(M.name || "").split("·").map(function (p) { return p.trim(); }).filter(function (p) { return p.length > 1; });
    var maskName = function (p) { return p.length === 2 ? p.charAt(0) + "O" : p.charAt(0) + new Array(p.length - 1).join("O") + p.charAt(p.length - 1); };
    var hideReal = function (t) { REAL.forEach(function (n) { t = t.split(n).join(maskName(n)); }); return t; };
    M._real = M.name;
    M.name = hideReal(M.name);
    if (M.diet && typeof M.diet === "object" && M.diet.member) M.diet.member = hideReal(M.diet.member);
    document.title = hideReal(document.title);
    var barName = document.querySelector(".bar-in span");
    if (barName) barName.textContent = hideReal(barName.textContent);
    /* 공지 제목 같은 데 섞인 이름도 화면에 그려질 때마다 가림 */
    var viewEl = document.getElementById("view");
    if (viewEl && window.MutationObserver) {
      var scrub = function () {
        var w = document.createTreeWalker(viewEl, NodeFilter.SHOW_TEXT, null), n;
        while ((n = w.nextNode())) { var t = hideReal(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
      };
      new MutationObserver(scrub).observe(viewEl, { childList: true, subtree: true, characterData: true });
    }
  }
  /* 선생님 페이지에서 들어왔으면 위 막대에 "← 회원 목록" 버튼 (선생님 휴대폰에만 보임) */
  try {
    var coachPath = sessionStorage.getItem("ptcoach") || localStorage.getItem("ptcoach");
    if (coachPath && !TRY) COACH_MODE = true;
    var barIn = document.querySelector(".bar-in");
    if (DEMO_BACK && barIn) {
      var gb = document.createElement("a");
      gb.href = DEMO_BACK; gb.className = "coachback"; gb.textContent = "← PT 안내서";
      barIn.insertBefore(gb, barIn.children[1] || null);
    } else if (coachPath && barIn && /^\/coach-[a-z0-9]+\/$/.test(coachPath) && window.self === window.top) {   /* 아이패드 선생님 페이지 오른쪽 칸(iframe) 안에선 안 붙임 */
      var cb = document.createElement("a");
      cb.href = coachPath; cb.className = "coachback"; cb.textContent = "← 회원 목록";
      cb.addEventListener("click", function () { try { sessionStorage.setItem("vtdir", "back"); } catch (e) {} });
      barIn.insertBefore(cb, barIn.children[1] || null);
    }
  } catch (e) {}
  var tabsIn = document.querySelector(".tabs-in");
  if (tabsIn) {
    tabsIn.innerHTML = TABS.map(function (t) {
      return '<a href="#' + (t[3] || t[0]) + '" data-tab="' + t[0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' + t[2] + '</svg>' + t[1] + '</a>';
    }).join("");
    tabsIn.style.gridTemplateColumns = "repeat(" + TABS.length + ", 1fr)";
  }
  (function () {   /* 위 막대 오른쪽: 공지 종(새 공지면 빨간 점) + 내 이름 동그라미(→ 나 탭) */
    var bi = document.querySelector(".bar-in");
    if (!bi || bi.querySelector(".bar-r")) return;
    var nm = String(M.name || "").split("·")[0].trim(), ini = /·/.test(M.name || "") ? "함께" : (nm.length >= 3 ? nm.slice(1) : nm);
    var r = document.createElement("div"); r.className = "bar-r";
    r.innerHTML = '<a class="bell" href="#notice" aria-label="선생님 공지"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 1 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15.5 6 9"/><path d="M10 21h4"/></svg></a>' +
      '<button type="button" class="gear" id="gearBtn" aria-label="설정" aria-haspopup="menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>' +
      '<a class="ava" href="#goal" aria-label="나의 목표 · 출석">' + esc(ini) + '</a>';
    bi.appendChild(r);
  })();
  function wkSeg(cur) {   /* 2026-11-14 '운동' 탭 위 전환 칸: 루틴 / 자세 복습지 */
    var nNew = (M.forms || []).filter(function (f) { return formNew(f); }).length;
    return '<nav class="meseg wkseg" aria-label="운동">' +
      '<a href="#routine"' + (cur === "routine" ? ' aria-current="page"' : '') + '>루틴</a>' +
      '<a href="#forms"' + (cur === "forms" ? ' aria-current="page"' : '') + '>자세 복습지' + (nNew ? ' <i class="wk-new">NEW</i>' : (M.forms || []).length ? ' <small>' + M.forms.length + '</small>' : '') + '</a></nav>';
  }
  function meSeg(cur) {   /* '나' 탭 위 전환 칸: 목표·출석 / 몸변화 / 공지 */
    var L = [["goal", "목표 · 출석"], ["notice", "공지"]];   /* 몸변화는 2026-11-14 기록 탭으로 */
    return '<nav class="meseg" aria-label="나의 기록">' + L.map(function (x) {
      return '<a href="#' + x[0] + '"' + (x[0] === cur ? ' aria-current="page"' : '') + '>' + x[1] + '</a>';
    }).join("") + '</nav>';
  }


  /* 순환 루틴 (2026-11-04 임애란님, 교대근무라 쉬는 요일이 매주 다름): routine.rotation = true
     → 요일 대신 DAY 1~N 순서대로. 주소 #routine-d1 … / 오늘 할 차례 = 순환 시작일부터 출석 체크한 날 수 ÷ N 의 나머지 */
  var ROT = !!(M.routine && M.routine.rotation);
  function rotDays() { return (M.routine && M.routine.days) || []; }
  function rotKeys() { return rotDays().map(function (_, i) { return "d" + (i + 1); }); }
  function isRotKey(k) { return ROT && /^d\d+$/.test(k) && !!rotDays()[+k.slice(1) - 1]; }
  function dayName(k) { return isRotKey(k) ? "DAY " + k.slice(1) : DAY_KO[k] + "요일"; }
  function turnKey() {
    var n = rotDays().length; if (!n) return "d1";
    var since = (M.routine.rotation_start || "2000-01-01"), today = ymd(new Date());
    var done = attLoad().filter(function (k) { return k >= since && k < today; }).length;
    return "d" + (done % n + 1);
  }
  function todayKey() { return ROT ? turnKey() : DAY_KEYS[new Date().getDay()]; }
  /* 이번 주 요일 옮기기 (2026-11-14 장동욱 "그날 못 나오면 상단 루틴 꾹 눌러서 옮기기 — A안, 쉬는 날 갑자기 나와도 넣을 수 있게")
     창고 저장소 mw:<주소>:mv = { w: 이번 주 월요일, m: { 요일: 가져온 요일 | "-"(이번 주 쉼) }, at } — 다음 주 월요일이면 저절로 원래대로 */
  var MV_LS = null, MV = null;
  function mvGet() { if (MV_LS === null) { MV_LS = "ptnote:" + SLUG + ":mv"; try { MV = JSON.parse(localStorage.getItem(MV_LS) || "null"); } catch (e) {} } return MV; }
  function wkMon(d) {
    if (!d) {   /* 이번 주 월요일은 하루에 한 번만 계산(2027-01-02 최적화 — 한 화면에 수천 번 불렸음) */
      var t = Date.now(), c = wkMon.c; if (c && t >= c[0] && t < c[1]) return c[2];
      var n = new Date(t), y = n.getFullYear(), m = n.getMonth(), q = n.getDate(), v = wkMon(n);
      wkMon.c = [new Date(y, m, q).getTime(), new Date(y, m, q + 1).getTime(), v]; return v;
    }
    return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7));
  }
  function mvMap() { mvGet(); return (!ROT && MV && MV.w === wkMon() && MV.m) || {}; }
  function dayByKey(k) {   /* 2026-11-28 오늘만 바꾼 종목(TSW, 종목 사전 '기구 사용 중이에요') 적용 */
    var d = dayByKey0(k), s = d && !RT_EDIT && d.items && tswMap(k);
    if (!s) return d;
    var o = {}; for (var x in d) o[x] = d[x];
    o.items = d.items.map(function (it) { var to = s[it.name]; if (!to) return it; var n = {}; for (var y in it) n[y] = it[y]; n.name = to; n.swapFrom = it.name; delete n.form; delete n.en; delete n.tip; return n; });
    return o;
  }
  function dayByKey0(k) {
    var raw = dayByKeyRaw(k);
    if (ROT || RT_EDIT || isRotKey(k)) return raw;
    var src = mvMap()[k];
    if (!src) return raw;
    if (src === "-") return { day: DAY_KO[k], part: "이번 주 쉼", en: "", rest: true, mvSkip: 1 };
    var sd = mvSnapDay(k, src) || dayByKeyRaw(src); if (!sd) return raw;
    var o = {}; for (var x in sd) o[x] = sd[x];
    o.day = DAY_KO[k]; o.mvFrom = src; return o;
  }
  /* 2026-12-19 옮긴 날은 옮길 때 떠 둔 루틴(MV.s, 08 mvSnap) — 같은 물건을 계속 돌려줘야 ✓·숫자 고치기가 그 종목을 알아봄 */
  var MV_SC = null;
  function mvSnapDay(k, src) {
    var s = MV && MV.s && MV.s[k]; if (!s || !s.items) return null;
    if (!MV_SC || MV_SC.mv !== MV) MV_SC = { mv: MV, d: {} };
    if (!MV_SC.d[k]) {
      var d = JSON.parse(JSON.stringify(s));
      (d.items || []).forEach(function (it) { try { Object.defineProperty(it, "_rk", { value: src, enumerable: false }); } catch (e) {} });
      MV_SC.d[k] = d;
    }
    return MV_SC.d[k];
  }
  function dayAt(dt) { var k = DAY_KEYS[dt.getDay()]; return wkMon(dt) === wkMon() ? dayByKey(k) : dayByKeyRaw(k); }
  function dayByKeyRaw(k) {
    if (isRotKey(k)) return rotDays()[+k.slice(1) - 1];
    var days = (M.routine && M.routine.days) || [];
    for (var i = 0; i < days.length; i++) if (KO_KEY[days[i].day] === k) return days[i];
    return null;
  }
  function findForm(id) {
    for (var i = 0; i < M.forms.length; i++) if (M.forms[i].id === id) return M.forms[i];
    /* 2026-11-24 복습지를 새 영상으로 최신화하면 예전 주소(#form-예전id)도 새 복습지로 — data.js old_ids */
    for (i = 0; i < M.forms.length; i++) if (M.forms[i].old_ids && M.forms[i].old_ids.indexOf(id) >= 0) return M.forms[i];
    return null;
  }
  /* 루틴 종목 → 자세 복습지 (2026-11-10): form을 정해 뒀으면 그것, 아니면 이름이 같은(띄어쓰기 무시) 가장 최근 복습지를 자동 연결.
     그래서 복습지를 새로 올리기만 해도 선생님이 폰에서 고친 루틴 카드에 "▶ 자세 복습지 보기"가 붙음. form:"-" = 연결 안 함 */
  function fnorm(s) { return String(s || "").replace(/[\s·()\-]/g, "").toLowerCase(); }
  function itemForm(it) {
    if (!it || it.form === "-") return null;
    var f = it.form && findForm(it.form);
    if (f) return f;
    var n = fnorm(it.name); return (n && formIx().n[n]) || null;
  }
  function formIx() {   /* 이름 → 복습지 찾아보기 표(먼저 나온 복습지가 이김). 복습지 목록이 바뀌면 다시 만듦 — 2027-01-02 최적화(전엔 종목마다 전체를 훑음) */
    var F = M.forms || [], c = formIx.c, k = F.length + "|" + (F[0] && F[0].id) + "|" + (F.length && F[F.length - 1].id);
    if (c && c.F === F && c.k === k) return c;
    c = formIx.c = { F: F, k: k, n: Object.create(null), x: null };
    F.forEach(function (fm) {   /* 복습지 also:[다른 이름] — 루틴 이름이 조금 달라도 연결 (예: 리버스 펙덱 플라이 ↔ 리버스 펙덱) */
      [fm.exercise].concat(fm.also || []).forEach(function (x) { var q = fnorm(x); if (q && !c.n[q]) c.n[q] = fm; });
    });
    return c;
  }
  function remember() {
    var q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    return '<div class="remember"><svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="17" fill="var(--primary)"/>' +
      '<rect x="7" y="13" width="4" height="8" rx="1.2" fill="#fff"/><rect x="23" y="13" width="4" height="8" rx="1.2" fill="#fff"/>' +
      '<rect x="11" y="15.5" width="12" height="3" rx="1" fill="#FF4F57"/></svg><div><small>기억해요!</small><p>' + esc(q) + '</p></div></div>' +
      '<footer class="foot"><span>' + esc(BRN) + '</span><span>PERSONAL TRAINING</span></footer>';
  }
  function head(num, title, sub, more) {
    return '<div class="head">' + (num ? '<span class="num">' + num + '</span>' : '') + '<h2>' + esc(title) + '</h2>' +
      (sub ? '<p>' + esc(sub) + '</p>' : '') + (more || '') + '</div>';
  }
  function tagChip(tag) {
    if (!tag) return "";
    var cls = tag === "메인" ? "main" : tag === "워밍업" ? "warm" : tag === "선행" ? "pre" : tag === "드랍" ? "drop" : "";
    return '<span class="tagc ' + cls + '">' + esc(tag) + '</span>';
  }


