/* 3D 뱃지 만지기 (2026-12-26 "애플 피트니스 뱃지처럼 터치하고 움직일 수 있게") — three.js 묶음. 원본 _src/badge3d.js, 묶는 법 _tools/badge3d/README.md
   window.Badge3D.open({ url, on, back:[줄…], img, card }) → { close } : 뱃지 창 안 그림 자리에 같은 크기·각도로 올라감. 움직일 때만 그림(배터리) */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, PMREMGenerator, PlaneGeometry, SphereGeometry, BufferAttribute, Color, CanvasTexture, Quaternion, Vector3, BackSide, SRGBColorSpace, NeutralToneMapping, ShaderMaterial } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
const MET = { gold: [[1, .70, .27], .17], silver: [[.86, .89, .95], .16], plat: [[.72, .90, 1], .12] };
const FOV = 2 * Math.atan(18 / 132), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
const TILT = new Quaternion().setFromAxisAngle(Y, 11 * Math.PI / 180).multiply(new Quaternion().setFromAxisAngle(X, -15 * Math.PI / 180));
function env(r) {   /* 렌더할 때 쓴 조명과 같은 자리의 빛 */
  const s = new Scene();
  s.add(new Mesh(new SphereGeometry(20, 32, 24), new ShaderMaterial({ side: BackSide, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 p;void main(){float t=p.y*.5+.5;vec3 c=mix(vec3(.04,.04,.055),vec3(.14,.14,.18),smoothstep(0.,.45,t));c=mix(c,vec3(.55,.57,.64),smoothstep(.45,.62,t));c=mix(c,vec3(.8,.82,.86),smoothstep(.62,1.,t));gl_FragColor=vec4(c*.8,1.);}" })));
  [[-2.6, 3.2, 4.2, 2.6, 1.5, 15], [3.6, .6, 3.2, .8, 3.4, 8], [-.6, -3.4, 3, 3, .8, 3.5], [0, 0, 6, 1.1, 1.1, 2.5], [2.5, 3, -4, 3, 1.2, 9], [-3.5, 0, -3, .8, 3, 5]].forEach(a => {
    const m = new Mesh(new PlaneGeometry(a[3], a[4]), new MeshBasicMaterial({ color: new Color(a[5], a[5], a[5]), side: 2 })); m.position.set(a[0], a[1], a[2]); m.lookAt(0, 0, 0); s.add(m);
  });
  const g = new PMREMGenerator(r), t = g.fromScene(s, .012); g.dispose(); return t.texture;
}
const PAT = ["sin(a*48.)", "sin(r*95.)", "sin(a*36.+r*16.)", "sin(a*24.+r*18.)*sin(a*24.-r*18.)", "sin((p.x+p.y)*42.)*sin((p.x-p.y)*42.)", "sin(r*70.+sin(a*12.)*2.4)"];
function enamel(d, on) {
  const m = new MeshPhysicalMaterial({ metalness: on ? .72 : .5, roughness: .3, clearcoat: 1, clearcoatRoughness: .04 }), c1 = new Color(on ? d.c1 : "#8C9098"), c2 = new Color(on ? d.c2 : "#4E525A");
  m.onBeforeCompile = s => {
    s.uniforms.k1 = { value: c1 }; s.uniforms.k2 = { value: c2 };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;uniform vec3 k1,k2;uniform mat3 normalMatrix;float bh(vec2 p){float r=length(p),a=atan(p.y,p.x);return " + PAT[d.pat] + ";}")
      .replace("#include <color_fragment>", "diffuseColor.rgb=mix(k1,k2,clamp((length(vO.xy)-.12)/.76,0.,1.));")
      .replace("#include <normal_fragment_maps>", "{float e=.004;vec2 g=vec2(bh(vO.xy+vec2(e,0.))-bh(vO.xy-vec2(e,0.)),bh(vO.xy+vec2(0.,e))-bh(vO.xy-vec2(0.,e)))/(2.*e);g*=.0062;g/=max(1.,length(g)/.5);normal=normalize(normalMatrix*normalize(vec3(-g,1.)));}");
  };
  return m;
}
const BK = { gold: ["#F6D27A", "#D9A441", "#FFE9AE"], silver: ["#D5DAE3", "#A9B0BD", "#F4F6FA"], plat: ["#C3E2F2", "#8FBCD4", "#EEF9FF"], off: ["#8E929A", "#6F737B", "#A6AAB2"] };
function backTex(lines, on, mk) {
  const c = document.createElement("canvas"); c.width = c.height = 640; const x = c.getContext("2d");
  x.textAlign = "center"; x.textBaseline = "middle"; const F = '"Pretendard K", "Apple SD Gothic Neo", sans-serif';
  const C = BK[on ? mk : "off"], g = x.createConicGradient ? x.createConicGradient(.6, 320, 320) : x.createLinearGradient(0, 0, 640, 640);   /* 빗질한 금속 결 */
  [0, .12, .25, .38, .5, .62, .75, .88, 1].forEach((v, i) => g.addColorStop(v, i % 4 === 0 ? C[0] : i % 4 === 2 ? C[2] : C[1]));
  x.beginPath(); x.arc(320, 320, 316, 0, 7); x.fillStyle = g; x.fill();
  const put = (dy, col) => {
    x.fillStyle = x.strokeStyle = col; x.lineWidth = 5;
    x.beginPath(); x.arc(320, 320 + dy, 300, 0, 7); x.stroke();
    lines.forEach(l => { let z = l.z; do { x.font = l.w + " " + z + "px " + F; z -= 2; } while (x.measureText(l.t).width > l.m && z > 14); x.fillText(l.t, 320, l.y + dy); });
  };
  put(2.5, on ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.3)"); put(-1, on ? "rgba(48,26,4,.95)" : "rgba(28,30,34,.9)");
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
let R = null, ENV = null, CUR = null;
async function open(o) {
  const [g, d] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(o.url), fetch(o.url.replace(".glb", ".json")).then(r => r.json())]);
  if (document.fonts && document.fonts.load) try { await Promise.race([document.fonts.load('700 40px "Pretendard K"', "가"), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  if (o.gone && o.gone()) return null;
  if (CUR) CUR.close();
  if (!R) { R = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); R.toneMapping = NeutralToneMapping; R.toneMappingExposure = 1; R.outputColorSpace = SRGBColorSpace; ENV = env(R); R.domElement.addEventListener("webglcontextlost", () => { if (R) R.lost = 1; }); }
  const S = new Scene(), M = new Group(), I = new Group(); S.environment = ENV; S.add(M); M.add(I); I.position.z = -.06;
  const on = o.on, mk = MET[d.mk], met = (rough, col) => new MeshStandardMaterial({ metalness: 1, roughness: (on ? mk[1] : .42) + rough, color: new Color().setRGB(...(col || (on ? mk[0] : [.50, .52, .56]))) });
  const mats = { rim: met(0), icon: met(.06), fill: met(d.c1 === "#FFFAEC" ? .05 : .22), ink: on ? met(.02, [.035, .03, .045]) : met(.05, [.3, .31, .34]), enamel: enamel(d, on) };
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(q => {
    if (!q.isMesh) return; const G = q.geometry;
    for (const k of ["position", "normal"]) { const a = G.attributes[k]; if (!a) continue; const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); } G.setAttribute(k, new BufferAttribute(f, 3)); }
    G.applyMatrix4(q.matrixWorld); let n = q.name; while (!mats[n] && q.parent && n !== q.parent.name) n = q.parent.name || "icon"; I.add(new Mesh(G, mats[n] || mats.icon));
  });
  const bk = new Mesh(new PlaneGeometry(1.6 * d.r, 1.6 * d.r), new MeshStandardMaterial({ map: backTex(o.back, on, d.mk), transparent: true, metalness: .25, roughness: .42, polygonOffset: true, polygonOffsetFactor: -4 })); bk.rotation.y = Math.PI; bk.position.set(0, d.sh === "shield" ? .06 : 0, -.119); I.add(bk);
  const W = 320, r0 = o.img.getBoundingClientRect(), cr = o.card.getBoundingClientRect(), cam = new PerspectiveCamera(2 * Math.atan(Math.tan(FOV / 2) * W / r0.width) * 180 / Math.PI, 1, .1, 30); cam.position.z = 8;
  R.setPixelRatio(Math.min(3, window.devicePixelRatio || 1)); R.setSize(W, W);
  const cv = R.domElement; cv.className = "b3-cv"; cv.style.left = (r0.left - cr.left + r0.width / 2 - W / 2) + "px"; cv.style.top = (r0.top - cr.top + r0.height / 2 - W / 2) + "px"; o.card.appendChild(cv);
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let yaw = calm ? 0 : -.55, pit = calm ? 0 : .12, vy = 0, vp = 0, drag = null, dead = false, raf = 0, last = 0;
  const q1 = new Quaternion(), q2 = new Quaternion();
  function paint() { q1.setFromAxisAngle(X, pit); q2.setFromAxisAngle(Y, yaw); M.quaternion.copy(q1).multiply(q2).multiply(TILT); R.render(S, cam); }
  function tick(t) {
    raf = 0; if (dead) return; const dt = Math.min(.032, last ? (t - last) / 1000 : .016); last = t; let go = !!drag;
    if (!drag) {
      const ty = Math.round((yaw + vy * .18) / Math.PI) * Math.PI;   /* 앞면이나 뒷면에서 멈춤 */
      if (Math.abs(vy) > 5) { vy *= Math.exp(-1.5 * dt); yaw += vy * dt; } else { vy += ((ty - yaw) * 42 - vy * 7.5) * dt; yaw += vy * dt; }
      vp += (-pit * 55 - vp * 9) * dt; pit += vp * dt;
      go = Math.abs(vy) > .004 || Math.abs(vp) > .004 || Math.abs(ty - yaw) > .001 || Math.abs(pit) > .001; if (!go) { yaw = ty; pit = 0; vy = vp = 0; }
    }
    paint(); if (go) raf = requestAnimationFrame(tick); else last = 0;
  }
  function wake() { if (!raf && !dead) raf = requestAnimationFrame(tick); }
  const dn = e => { const b = cv.getBoundingClientRect(); if (Math.hypot(e.clientX - b.left - W / 2, e.clientY - b.top - W / 2) > r0.width * .62) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; vy = vp = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (o.touched) o.touched(); wake(); e.preventDefault(); };
  const mv = e => { if (!drag) return; const k = 2.1 / (r0.width / 2), dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k, h = Math.max(.004, (e.timeStamp - drag.t) / 1000); yaw += dx; pit += dy * Math.max(.12, 1 - Math.pow(Math.abs(pit) / 1.35, 3)); vy = vy * .4 + dx / h * .6; vp = vp * .4 + dy / h * .6; drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; };
  const up = e => { if (!drag) return; if (e.timeStamp - drag.t > 90) vy = vp = 0; vy = Math.max(-26, Math.min(26, vy)); vp = Math.max(-9, Math.min(9, vp)); drag = null; wake(); };
  cv.addEventListener("pointerdown", dn); cv.addEventListener("pointermove", mv); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  const stop = e => e.preventDefault(); cv.addEventListener("touchstart", stop, { passive: false });
  paint(); o.img.style.visibility = "hidden"; if (o.ready) o.ready(); wake();
  return CUR = { close() { if (dead) return; dead = true; cancelAnimationFrame(raf); [["pointerdown", dn], ["pointermove", mv], ["pointerup", up], ["pointercancel", up], ["touchstart", stop]].forEach(a => cv.removeEventListener(a[0], a[1])); I.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); if (R && R.lost) { R.dispose(); R = null; } }, get state() { return { yaw, pit, vy }; } };
}
window.Badge3D = { open };
