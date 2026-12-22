# 자세 복습지 올리기 · 미디어 만들기

> CLAUDE.md에서 옮겨 온 자세한 규칙(2026-11-16, 토큰 아끼기). 이 작업을 할 때 이 파일을 먼저 읽을 것.

## 복습지 올리기 — "영상 + 이름 한 단어" (2026-11-13 장동욱 "쉽고 간편하게" → "ㅇㅋ")
- 장동욱은 영상 + 회원 이름 한 단어("지훈" / 여러 명이면 "지훈, 수지, 혜영" 영상 순서대로)만 보냄. 피드백 한마디가 붙을 수도 있음("지훈, 팔꿈치 고정 잘함" → 잘한 점·KEY POINT에 그대로 반영).
- **(2026-11-13 변경) 올리기 전에 검수 먼저**: 영상을 보고 "영상 순서 · 회원 이름 · 종목 이름" 표를 장동욱에게 먼저 보여 주고 확인("ㅇㅋ")받은 뒤에 미디어·data.js 작업 → 커밋·푸시. 도당점 종목 목록에 없는 기구·이름이면 특히 꼭 확인 (2026-11-13 케이블 체스트 프레스를 리버스 플라이로, 뉴텍 엠토처 시티드 로우를 다른 이름으로 잘못 올린 일 때문).
- **확인받은 뒤엔 끝까지**: 영상 프레임을 보고 종목을 직접 알아봄(도당점 종목 이름 = app.js RT_CAT·메모리 gym-equipment 기준) → 그 종목의 예전 복습지(모든 회원 data.js forms에서 같은 exercise)와 영상 자세로 문구 작성 → 아래 '미디어 만들기'대로 영상·그림·해부도 → data.js forms 맨 위 + part는 가슴/등/어깨/팔/하체/엉덩이/복근 글자 넣기 → notices 맨 위 공지 → 커밋·푸시 → 회원 링크(`…/m/<주소>/#form-<id>`)만 전달. 루틴은 건드리지 않아도 자동 연결(itemForm), 이름이 다르면 also로.
- (옛 규칙 "헷갈릴 때만 확인"은 위 검수 규칙으로 바뀜) 이름이 여러 회원과 겹치면(예: 같은 이름) 그것만 확인. 폰에서 만든 회원(n…주소)이면 '정식 노트로 옮기기' 먼저.

## 기구 사진첩 · 관절 인식 (2026-11-16 장동욱 "기구 사진첩 + 관절 인식 세팅하자")
- **기구 사진첩** `_tools/equipment/`: `python3 _tools/equip_album.py`가 모든 회원 복습지(+ m/dyn/forms.js)의 step1.jpg(없으면 poster.jpg)를 종목 이름별로 모아 `album.json` + 부위별 한 장 `sheet-<가슴|등|어깨|팔|하체|엉덩이>.jpg` + 전체 `sheet-all.jpg`를 만듦. 새 영상의 기구가 헷갈리면 그 부위 시트 **한 장만** Read해서 대조(전에 기구 이름을 잘못 올린 일 때문). 장동욱이 찍은 기구 사진은 `_tools/equipment/photos/<종목 이름>/`에 넣으면 맨 앞에 들어감. 복습지를 올린 뒤 커밋 전에 다시 돌려 최신화.
- **관절 인식** `python3 _tools/pose.py in.mov --out /tmp/pose [--flip]`: YOLO11n-pose(onnxruntime, 모델은 처음에 GitHub에서 /tmp/pose_model/로 받음 12MB — 저장소엔 안 넣음)로 관절 17개 → 가장 크게 움직인 관절 각도/손 이동으로 반복을 나누고 **T1(시작 자세)·T2(힘주기 시작)·T3(돌아오기 시작)**·반복 수·템포(힘주기/돌아오기 초)를 `pose.json`에, 뼈대 그린 확인 시트 `pose_sheet.jpg`(T1~T3 노란 테두리 + 아래 그래프)를 냄. 썸네일 시트 대신 이 시트를 봄.
  - 시작 자세는 "오래 머무는 쪽"으로 자동 → 틀리면 `--start big|small`(관절 펴진 쪽/굽힌 쪽), 기준이 엉뚱하면 `--joint 팔꿈치|어깨|골반|무릎|손목앞뒤|손목높이`. 옆에서 찍은 펙덱·플라이처럼 앞뒤로 손이 움직이는 종목은 `--joint 손목앞뒤`가 잘 맞음(테스트: 조혜영 펙덱).
  - 템포·가동범위는 잘한 점 문구 근거로만 씀(숫자를 회원 화면에 그대로 넣지 않음).
  - **2026-11-18 바꿈 — 관절 인식은 보조로만**(지수님 11-17 4개 중 3개 장면이 거꾸로·짧게 나옴: 아웃타이·이너타이는 관절 각도가 거의 안 변해 시작을 거꾸로 잡음, 레그프레스는 누워서 비스듬히 찍혀 무릎을 못 따라감). 장면은 **썸네일 시트를 보고 직접** 고름. pose.py는 팔꿈치·무릎이 크게 접히는 종목(컬·프레스·로우·풀다운·스쿼트)에서만 참고하고 시트와 맞춰 봄. 아웃타이·이너타이·레그프레스·핵프레스·킥백처럼 벌리기/누운 자세 종목은 pose.py 안 씀. step2·step3 클립이 각 단계 이름(예: 내리기/밀기, 모으기/벌리기)과 같은 방향인지, 가동범위 전체(끝→끝)가 담기는지 시트에서 확인.

## 자세 복습지 미디어 만들기 (영상 1개 기준)
- 웹 영상(2026-11-15부터 720px·crf 24, 3MB 넘으면 crf 26): `ffmpeg -i in.mov -an -vf "scale=720:-2,fps=30" -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -movflags +faststart form.mp4`
- 카톡 대비 움직이는 그림(2026-12-06부터 webp → **AVIF**, 같은 화질에 용량 1/3 이하 — webp로 되돌리지 말 것, 사이트 1GB 한도): `ffmpeg -i form.mp4 -an -vf "scale='if(gt(iw,ih),-2,540)':'if(gt(iw,ih),540,-2)',fps=15" -c:v libaom-av1 -crf 38 -cpu-used 8 -row-mt 1 form.avif` (측면·뒷모습도 side.avif·back.avif …, AVIF를 못 여는 옛 폰은 poster.jpg로 나옴)
- 아이폰 영상이 HDR(HLG, 10bit)이면 먼저 SDR로 바꾸기: `-vf "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"` (안 하면 색이 허옇게 뜸)
- poster.jpg (첫 장면 720px), step1.jpg (시작 자세 정지 화면), step2/3.avif (내리기·올리기 구간 1.8초, 288px, fps 12 — 2026-12-06부터 webp 대신 AVIF: `ffmpeg -ss T2 -t 1.8 -i in.mov -an -vf "scale=288:-2,fps=12,format=yuv420p" -c:v libaom-av1 -crf 32 -cpu-used 6 -row-mt 1 step2.avif`, data.js media도 "step2.avif" · 못 여는 옛 폰은 step1.jpg)
- anatomy.png: 만든 뒤 꼭 `pngquant --quality 85-98 --speed 1 --strip -f --ext .png anatomy.png`(2026-12-06, 1/3 크기 · 없으면 `pip install --break-system-packages pngquant-cli`) — 인체모형 v4 (`_tools/anatomy_v4.py`, 2026-11-16부터 — 부위 이름은 v3와 같음. 새 복습지를 만들면 강조 부위를 `_tools/anatomy_hl.json`에도 한 줄 추가), 주동근 PRIMARY / 보조근 SECOND
  - 로우·풀다운 계열: 앞 {biceps, forearm: SECOND} / 뒤 {lat: PRIMARY, teres_major·rhomboid·trap_mid·delt_post·forearm: SECOND}
- **2026-12-22 리뉴얼 — 새 복습지에 꼭 넣을 칸**
  - `tm: {form:[[준비 시작,끝],[2단계 시작,끝],[3단계 시작,끝]], back:[…]}` (form.mp4 기준 초. 떨어진 구간이어도 됨 — 저절로 건너뜀. 다른 각도는 없으면 통째로 이어서 나옴). 넣은 뒤 2·3단계의 시작·끝 장면 4장을 뽑아 이름과 움직임이 맞는지 꼭 봄(기존 240개 중 5개가 '내리기'인데 올리는 장면이었음).
  - `pts` 오늘의 포인트 사진 3장: `{v:"form",t:초,n:"짧은 이름",d:"설명 45자쯤",at:[[x,y]](영상 비율 0~1, 좌우 비교는 두 점),img:"p0.jpg"(360×480),c:[x,y,폭](영상에서 자른 자리, 높이는 저절로 3:4),fix:1(보완할 점),lv:카메라 기울기°}`. 없으면 good_points·fix_points가 글로 나옴.
  - **오늘의 포인트는 솔직하게**(장동욱 "솔직하게 지적해야 함"): 좌우 높이·속도 같음 같은 말은 화면에 가로줄을 긋고 확인한 뒤에만. 카메라가 기울었으면 기둥으로 기울기를 재서 빼고, 비스듬한 각도라 확인이 안 되면 쓰지 않음. 다르면 good_points에서 빼고 `fix_points:[{title,desc,tip}]`(tip = 다음에 어떻게)로. 머리 위로 든 손은 관절 인식이 자주 틀리니 눈으로 볼 것. 지적할 게 없으면 억지로 만들지 않고, 보완할 점은 올리기 전 장동욱에게 확인.
- 복습지 구성은 종이 복습지(2026-10 리메이크)와 같음: 히어로+KEY POINT → 01 영상 → 02 잘한 점 3개 → 03 자극 부위 → 04 동작 3단계 → 05 O·X. 트레이너 코멘트·숫자 타일·느낌 체크는 넣지 않음.

- 복습지 part에는 가슴/등/어깨/팔/하체/엉덩이/복근 글자를 넣을 것(부위별 보기 칩). 루틴은 건드리지 않아도 종목 이름이 같으면 자동 연결(itemForm), 다르면 복습지에 `also: ["루틴 쪽 이름"]`.
- 폰에서 만든 회원(폴더 없음)의 복습지는 `m/dyn/forms.js` window.DYN["<이름>"], 미디어 `m/dyn/<로마자>/media/form-<id>/`, dir은 / 로 시작.
- 새 종목 이름: app.js ICON_BY_NAME·RT_CAT·RT_EN·MG_RULES + exicons.js EX(비슷한 종목 복사, `_tools/exicons_sheet.html`로 확인). 도당점 종목 이름 규칙(뉴텍 시티드 로우 머신·사이드 레터럴 레이즈 머신·핵프레스 등)은 HISTORY '움직이는 운동 아이콘'.

