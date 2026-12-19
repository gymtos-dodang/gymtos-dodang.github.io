# 창고(Apps Script) 저장소 · 배포

> CLAUDE.md에서 옮겨 온 자세한 규칙(2026-11-16, 토큰 아끼기). 이 작업을 할 때 이 파일을 먼저 읽을 것.

## 창고 범용 저장소 (2026-11-11 장동욱 "배포 귀찮다" → 앞으로 창고 재배포 줄이기)
- 시트 "저장소" 탭(이름·값(JSON)·기록시각). 새 기능의 저장은 되도록 이걸로 — Apps Script 코드를 안 바꾸면 재배포 필요 없음.
- 이름 규칙: `pub:all:…`(모든 회원 노트가 받음) · `pub:m:<회원주소>:…`(그 회원 노트가 받음) → 읽기 누구나, 쓰기 선생님 열쇠 / `mw:<회원주소>:…` = 회원 폰도 쓰기 가능(4KB 이하, 그 회원 주소로만) / 그 밖(`coach:…` 등) = 선생님 열쇠로만 읽기·쓰기(선생님 메모 같은 비공개).
- 회원 노트: 출석 GET 응답에 `kv`(pub:all:* + pub:m:<회원>:* + mw:<회원>:*). 선생님: POST kv_get {key, prefix} / kv_set {key?, k, v} 또는 {items:{k:v}} (v=null 지움, 한 번에 50개까지, 값 40KB까지).

## 창고 껍데기 — 폰에서도 창고 고치기 (2026-12-19 장동욱 "폰에서도 창고 고칠 수 있게", 버전 26)
- 편집기 Code.gs = `_tools/store_loader.gs`(껍데기)만. 껍데기가 GitHub main의 `_tools/attendance_apps_script.gs`를 받아 `new Function`으로 돌림(캐시 120초).
- **창고 고치기 = attendance_apps_script.gs 고쳐서 main에 푸시 → 끝.** 편집기·배포 필요 없음. 반영까지 2~5분(raw 캐시 + 120초). 푸시 전 `node -e "new Function(require('fs').readFileSync('_tools/attendance_apps_script.gs','utf8'))"`로 문법 확인. 고칠 때마다 맨 위 `STORE_VER` 올리고, 반영 확인은 `?a=ver`.
- 안전장치: 받은 코드가 문법 오류거나 GitHub가 안 되면 마지막 정상 코드(스크립트 속성 SRC0~SRCn, SRCAT=받은 시각)로 돎. 실행 중 오류(문법 말고)는 못 막으니 바꾼 기능은 실제로 호출해 확인.
- 껍데기가 밖으로 내보내는 함수는 doGet·doPost·backupNow뿐. 트리거·편집기에서 직접 돌릴 함수를 새로 만들면 껍데기 SRC_EXPORTS_와 래퍼 함수도 추가(이때만 편집기 배포).
- 새 구글 서비스(GmailApp 등)를 쓰면 권한이 없음 → 껍데기 `srcScopes_()`에 한 줄 추가·저장·새 버전 배포·장동욱 "권한 검토"(이때만 컴퓨터 필요).
- 클라우드 세션은 script.google.com에 직접 못 붙음(프록시 403) — 확인은 장동욱 Chrome의 github.io 탭이나 회원 화면으로.
- 되돌리기: 편집기 배포 관리에서 버전 25(껍데기 전 마지막 통짜 코드)로 바꾸면 예전 방식.

## 창고 배포는 Claude가 (2026-11-11 장동욱 "배포 귀찮다, 권한 주면 너가 해")
- 장동욱 컴퓨터의 Claude 앱 내장 브라우저(built-in browser)에 구글 로그인돼 있음 → Claude가 직접 배포. 사용자에게 붙여넣기·배포를 시키지 말 것.
- 순서: 내장 브라우저로 Apps Script 프로젝트 "PT노트" 편집기 열기 https://script.google.com/home/projects/1r2_6XDT0aNK_H-hTDpQHkSNHsczGIKMX2wJ6G2JMC_IcbZL5F_6gfO1T/edit → javascript로 `monaco.editor.getModels()[0].pushEditOperations([], [{range: md.getFullModelRange(), text: CODE}], ()=>null)` (CODE = _tools/attendance_apps_script.gs 내용, JSON 문자열로) → 저장 아이콘 → 배포 ▾ → 배포 관리 → 연필 → 버전 "새 버전" → 배포. 배포 ID(AKfycbwtjTpk…)는 그대로라 사이트 주소 안 바꿔도 됨.
- 확인: github.io 탭에서 fetch(ATT_API+"?m=jihun-g9kgdo") 응답 키(ok·days·routine·bnotices·kv). 컴퓨터가 꺼져 있거나 로그인이 풀렸으면 그때만 장동욱에게 부탁.

- 창고 주소(ATT_API)는 assets/site.js·app.js·coach-tqqnlh/index.html에 있음 — 바꾸면 전부. 선생님 열쇠는 저장소에 넣지 말 것(RT_KEY_HASH 지문만).
- 지금 쓰는 저장소 키: `mw:<주소>:log`(운동 기록) · `mw:<주소>:mv`(요일 옮기기) · `mw:<주소>:diet`(내 식단 짜기) · `pub:m:<주소>:growth`(처음 무게) · `pub:m:<주소>:member`(폰에서 만든 회원) · `pub:m:roster-list:members`(공개 회원 목록) · `pub:all:rank`(출석 순위) · `coach:members` · `coach:memo:<주소>` · `mw:<주소>:ask`(펌핑이: 쌤께 남긴 질문) · `pub:m:<주소>:ans`(쌤 답장) · `coach:ask:<주소>`(답장 사본, 선생님 페이지용).
- kv_get은 `suffix`도 받음(2026-11-26, 이름 끝으로 거름 — 예전 배포는 무시하고 prefix 전체를 보내므로 받는 쪽에서 한 번 더 거를 것).


- 먹은 기록(2026-11-20): 시트 "식단기록" 탭(회원주소·이름·날짜·끼니·음식 JSON·kcal·사진ID·작은사진·기록ID·기록시각·쓴사람·메모·선생님한마디) + 드라이브 "PT노트 식단 사진". 사진 자동 분석 meal_ai는 스크립트 속성 `AI_KEY`(mi:<키> = Mistral 무료·Pixtral Large · gsk_… = Groq 무료 · cf:<계정ID>:<토큰> = Cloudflare 무료 · sk-ant… = Claude · AIza… = Gemini, 쉼표로 여러 개 = 앞에서부터, 막히면 다음 것), `AI_MODEL`(선택)로 동작, 회원 한 명 6시간에 20장까지. 열쇠는 Apps Script 프로젝트 설정에만.

- 2026-11-20 권한 사고: 창고 스크립트가 드라이브·문서·외부 연결 권한을 허용받지 못한 채 배포돼 결과지 읽기(inbody_ocr)가 처음부터 "권한이 없습니다"로 실패했음. 새 서비스(UrlFetchApp·Drive·DocumentApp 등)를 쓰는 코드를 넣으면 배포 후 꼭 실제 POST로 확인 — 권한 오류면 편집기에서 그 서비스를 쓰는 임시 함수를 ▷실행 → "승인 필요" 창의 "권한 검토"는 **장동욱이 직접 눌러야 함**(내장 브라우저는 Claude 클릭으로 팝업을 안 열어 줌) · 체크박스가 나오면 "모두 선택". 끝나면 임시 함수 지우고 저장.
- AI_KEY(2026-11-21): 장동욱 구글 계정 AI Studio에서 Gemini 무료 열쇠 "PT노트 인바디" 만듦 — 새 열쇠는 `AQ.`로 시작해서 aiText_가 `^AIza|^AQ\.`를 Gemini로 보고 x-goog-api-key 헤더로 보냄(창고 버전 14 — 모델은 gemini-flash-latest부터, 404면 오류가 알려 주는 모델로 자동 재시도. 2.5-flash는 새 사용자에게 막힘). 열쇠 값은 스크립트 속성에 장동욱이 직접 붙여 넣음(Claude는 열쇠를 칸에 입력하지 않음 — 내장 브라우저 붙여넣기도 안 됨). 열쇠가 없으면 결과지 읽기는 드라이브 OCR(부정확)로 동작. inbody_ocr 응답 `ai` = ok / nokey / 오류 글자 — 안 읽힐 땐 이걸 먼저 볼 것. 테스트 사진 `_tools/test/inbody_sample.jpg`(가짜 결과지, 정답 w72.9·smm32.4·bfm15.6·pbf21.4·bmi24.6·bmr1630·h172·2026-11-15) — github.io 탭에서 fetch해 POST하면 됨.
- PDF 결과지(2026-11-21): 전엔 PDF는 AI 건너뛰고 드라이브 OCR만 → 숫자 엉망. 이제 PDF도 Gemini(application/pdf)·Claude(document)로 읽음. Mistral·Groq·Cloudflare 열쇠는 PDF 못 읽어 다음 열쇠로 넘어감.
- 2026-11-21 버전 16: Gemini 503(사람 많음)·429면 1.5초 쉬고 다음 모델(2.5-flash → flash-lite-latest). PDF 테스트(_tools/test/inbody_sample.pdf) 8개 모두 맞음, 단 Gemini 붐빌 땐 78초 걸림.
- 2026-11-22 속도(버전 17): Gemini 생각 끄기(thinkingBudget 0, 못 받는 모델이면 빼고 다시) + 503이면 쉬지 않고 바로 다음 모델. → PDF 5.6초·사진 8.7초, 8개 모두 맞음.
- 2026-11-24 AI 읽기 고장: Gemini가 thinkingConfig(생각 끄기)를 "400 invalid argument"(think라는 글자 없이)로 거절해 사진·PDF 모두 AI 실패 → 드라이브 OCR로 넘어가 숫자가 엉망. 이제 400이면 무조건 생각 끄기 빼고 다시 보냄(버전 18). "숫자 이상해" 하면 먼저 응답 ai 값부터 볼 것.
- 2026-11-26 버전 19: 눈바디(a=eye·eye_add·eye_img·eye_del, 출석 응답 eye:1)만 배포. 시험 주소 zz-test-eye로 올리기→목록→큰 사진→지우기 모두 됨(드라이브 권한 그대로 씀). **펌핑이(pump·pump_log·pumpAi_)는 아직 배포 안 함** — 편집기 코드에는 눈바디만 넣었고 펌핑이 부분은 빠져 있음(편집기 길이 ≠ 저장소 길이). 다음에 저장소 코드를 통째로 붙이면 펌핑이도 같이 나가니, 그때는 장동욱에게 먼저 확인. 편집기에서 `new Function`은 막혀 있어(Trusted Types) 문법 확인은 monaco.editor.getModelMarkers로.
- 2026-11-26 버전 20: 장동욱 "펌핑이도 배포 가자" → 저장소 코드 통째로 붙여 펌핑이(pump·pump_log)까지 배포. 이제 편집기 = 저장소(38638자). 시험 주소 zz-test-pump로 질문 1개 → 6.4초에 답·표정(lift)·남은 14개 확인(시트 "펌핑이질문"에 시험 줄 1개 남음). 회원 화면은 아직 숨김 — `assets/site.js`에 `pump: true`를 넣어야 보임(장동욱 확인 뒤에).

- 2026-11-26 Mistral 열쇠 추가: AI_KEY = Gemini(AQ.),mi:Mistral 순서(Groq는 사람 확인 체크가 안 돼 보류). meal_ai 시험용 {only:'mi:'}(그 앞글자 열쇠만 씀), 답 ai.by = 실제로 쓴 열쇠 앞 3글자. 시험 사진 _tools/test/meal_sample.jpg.
- 2026-11-26 결론: Mistral은 API 켜려면 카드 등록 필요(Pay-as-you-go) → 안 씀, Groq는 사람 확인 체크 막힘 → 안 씀. 식단·인바디 AI는 Gemini 하나로(시험: 음식 4개·약 6초). AI_KEY 뒤 mi: 열쇠는 402로 실패하고 넘어가므로 둬도 무해. 예비가 필요하면 다음엔 Cloudflare(cf:).
- 2026-11-30 배포 관리 버전 드롭다운에서 "새 버전"은 좌표 말고 드롭다운을 연 뒤 `find "새 버전"` ref로 클릭(좌표로 눌렀다가 옛 버전 21이 배포된 적 있음 → 바로 다시 새 버전 23 배포). 이 창 크기는 800×450이었음: 배포 ▾ (648,14) · 배포 관리 (666,79) · 연필 (591,87) · 드롭다운 (450,130) · 배포/완료 (606,393).
- 2026-12-07 버전 24: 회원님도 루틴 고치기 — routine_save가 열쇠 없이 와도 `pub:m:<회원>:rtperm {on:1}`이면 저장(rec.by="m", 공지는 예전 것 유지), 권한 없으면 error "perm". 배포 직후 몇 초는 옛 코드가 답함(처음엔 "key", 8초 뒤 "perm"). 새 저장소 키 `pub:m:<주소>:rtperm`.
- 2026-12-16 버전 26: 눈바디 길 막음(eye*→"gone", GET 응답 eye 대신 log2:1) · log_op {m, ops:[{d, set:[[종목,kg,세트]], del:[종목]}], f} → 잠근 채 달별 칸 mw:<주소>:log:YYYY-MM(45KB까지)에 끼워 넣고 예전 mw:<주소>:log의 d는 달별로 옮김, 답 kv=기록 칸들 · routine_save {prev}: 지금 rev(없으면 at)와 다르면 {ok:false,error:'stale',routine} · rec.rev=Date.now() · backupMaybe_(doGet 첫머리, 스크립트 속성 BK·BKF, 편집기에서 backupNow 실행도 됨).
