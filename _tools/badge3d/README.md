# 3D 뱃지 만들기 (2026-12-26)
assets/badge/<id>.webp 56장은 블렌더(파이썬 bpy)로 만든 그림. 새 뱃지·모양 바꾸기:
1. `python3 -m venv bv && bv/bin/pip install bpy svgelements numpy pillow`
2. `spec.js` 맨 위 BG_IC·BG_ST는 `_src/app/04-badge-musclemap-report.js`에서 그대로 옮긴 것(새 뱃지를 넣으면 같이), 숫자는 `N` 표 → `node spec.js` → spec.json
3. `render.py`의 경로 3곳(spec.json·OUT·num.ttf)을 맞추고 `bv/bin/python render.py <id,id|all> 440 44`(한 장 13초쯤)
4. PNG를 webp(quality 82)로 바꿔 assets/badge/에 넣고 04 `BG_V`를 1 올리기
숫자 글꼴 num.ttf = Barlow 800 (SIL Open Font License 1.1, https://github.com/jpt/barlow)

## 손가락으로 돌리는 3D (뱃지 창)
- 뷰어 원본 `_src/badge3d.js`(three.js) → `npm i three esbuild` 후 `npx esbuild _src/badge3d.js --bundle --minify --format=iife --target=es2020 --outfile=assets/badge3d.js`. 처음 뱃지를 누를 때만 받음
- 모델 `assets/badge/<id>.glb` + `<id>.json`(색·무늬): `GLB=1 bv/bin/python render.py <id|all>` → glb0/ → `npx gltf-transform optimize in.glb out.glb --compress meshopt --simplify true --simplify-error 0.0008 --join false --flatten false --palette false --instance false`
- 새 뱃지·모양을 바꾸면 webp·glb·json 셋 다 만들고 04 `BG_V` 1 올리기(뷰어만 고쳐도 올리기)
