import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const lerp = (a, b, k) => a + (b - a) * k;

export function createStage(canvas, faceCanvas, { lowPower = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.5 : 1.75));
  renderer.setClearColor(0x0B0D10, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0B0D10).multiplyScalar(3.5);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 6000);
  camera.position.set(0, 0, 330);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .42;

  const key = new THREE.DirectionalLight(0xffffff, 1.25); key.position.set(-140, 170, 210); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9FBCD9, 2); rim.position.set(200, 80, -180); scene.add(rim);
  const warm = new THREE.PointLight(0xFF5A36, 0, 420, 2); warm.position.set(0, -70, 70); scene.add(warm);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .5, .97);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- Milo ---------- */
  const root = new THREE.Group(), spin = new THREE.Group(), world = new THREE.Group();
  world.rotation.x = -Math.PI / 2; world.position.y = -48;
  spin.add(world); root.add(spin); scene.add(root);

  const M = {
    shell: new THREE.MeshPhysicalMaterial({ color: 0xF2F5F8, roughness: .48, clearcoat: .3, clearcoatRoughness: .45, sheen: .25 }),
    grey: new THREE.MeshStandardMaterial({ color: 0x5C636B, roughness: .55 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2B2F33, roughness: .95 }),
    or: new THREE.MeshPhysicalMaterial({ color: 0xFF5A36, roughness: .35, clearcoat: .5 }),
    glow: new THREE.MeshStandardMaterial({ color: 0xFF5A36, emissive: 0xFF5A36, emissiveIntensity: 0 }),
    inner: new THREE.MeshStandardMaterial({ color: 0x8A9199, roughness: .7 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x15181C, roughness: .4, metalness: .3 }),
    green: new THREE.MeshStandardMaterial({ color: 0x0E2A1E, roughness: .5 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xC9A24A, roughness: .3, metalness: 1 }),
    acc: new THREE.MeshPhysicalMaterial({ color: 0xFF5A36, roughness: .7, sheen: 1, sheenColor: new THREE.Color(0xffb199) }),
    hat: new THREE.MeshPhysicalMaterial({ color: 0x9FBCD9, roughness: .9, sheen: 1, sheenColor: new THREE.Color(0xffffff) }),
  };
  const MAT = { cabeza: 'shell', tapa_trasera: 'shell', cuello: 'shell', aro_interior: 'inner', tapa_boton: 'or', capsula_izq: 'grey', capsula_der: 'grey', franja_izq: 'glow', franja_der: 'glow', base: 'dark', tapa_inferior_base: 'dark', luz_base: 'glow', oreja_izquierda: 'acc', oreja_derecha: 'acc', gorro: 'hat' };

  const TILT = 15 * Math.PI / 180;
  const UP = new THREE.Vector3(0, 0, 1), FRONT = new THREE.Vector3(0, -Math.cos(TILT), Math.sin(TILT)), BACK = FRONT.clone().negate(), X = new THREE.Vector3(1, 0, 0);
  const vec = (...a) => a.reduce((s, [d, k]) => s.addScaledVector(d, k), new THREE.Vector3());
  const HEAD = new Set(['cabeza', 'tapa_trasera', 'aro_interior', 'tapa_boton', 'capsula_izq', 'capsula_der', 'franja_izq', 'franja_der', 'oreja_izquierda', 'oreja_derecha', 'gorro', 'placa', 'altavoz']);
  const EXP = {
    tapa_inferior_base: { d: vec([UP, -38]), w: [.07, .2] },
    luz_base: { d: vec([FRONT, 26], [UP, -14]), w: [.07, .2] },
    base: { d: vec([UP, -18]), w: [.07, .2] },
    capsula_izq: { d: vec([X, -26]), w: [.34, .46] }, capsula_der: { d: vec([X, 26]), w: [.34, .46] },
    franja_izq: { d: vec([X, -40]), w: [.36, .48] }, franja_der: { d: vec([X, 40]), w: [.36, .48] },
    tapa_trasera: { d: vec([BACK, 42]), w: [.48, .6] }, tapa_boton: { d: vec([UP, 30], [BACK, 4]), w: [.48, .6] },
    altavoz: { d: vec([BACK, 24]), w: [.5, .62] },
    aro_interior: { d: vec([FRONT, 26]), w: [.62, .74] }, placa: { d: vec([FRONT, 52]), w: [.62, .74] },
  };
  const LIFT = { d: vec([UP, 26]), w: [.2, .32] };

  const faceTex = new THREE.CanvasTexture(faceCanvas); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const parts = {}; const pickables = [];
  let ready = false;

  // sombra de contacto
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  { const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.position.z = -.5; world.add(shadow);

  function headPivot() { const p = new THREE.Group(); p.position.set(0, 2.7, 53); p.rotation.x = -TILT; return p; }
  function addInternals() {
    // pantalla, placa y altavoz: no están en el CAD v2, son formas sencillas en el marco de la cabeza
    const mk = (name, center, build) => {
      const pivot = new THREE.Group(), inner = headPivot(); build(inner); pivot.add(inner); world.add(pivot);
      inner.updateMatrix(); parts[name] = { obj: pivot, center: center.clone().applyMatrix4(inner.matrix) };
      inner.traverse(o => { if (o.isMesh && o.userData.pick !== false) { o.userData.part = name; pickables.push(o); } });
    };
    mk('placa', new THREE.Vector3(0, -10, 0), g => {
      const scr = new THREE.Mesh(new THREE.CircleGeometry(22.6, 96), new THREE.MeshBasicMaterial({ map: faceTex, toneMapped: false }));
      scr.position.y = -11.6; scr.rotation.x = Math.PI / 2; g.add(scr);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(24.4, 24.4, 1.2, 96), M.pcb.clone()); glass.position.y = -10.9; g.add(glass);
      const pcb = new THREE.Mesh(new THREE.CylinderGeometry(24.4, 24.4, 1.6, 96), M.green.clone()); pcb.position.y = -8.6; g.add(pcb);
      [[-9, -6.8, 8, 9, 2], [8, -6.8, -4, 12, 2.4], [-2, -6.8, -12, 7, 1.6]].forEach(([x, y, z, s, h]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), M.pcb.clone()); c.position.set(x, y, z); g.add(c); });
      const gps = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 10), M.gold.clone()); gps.position.set(10, -6.6, 9); g.add(gps);
    });
    mk('altavoz', new THREE.Vector3(0, 12, -2), g => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(30, 8, 20), M.pcb.clone()); s.position.set(0, 12, -2); g.add(s);
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 1, 48), M.gold.clone()); cone.position.set(0, 16.2, -2); g.add(cone);
    });
  }

  function load(url, onProgress) {
    return new Promise((res, rej) => {
      const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
      loader.load(url, gltf => {
        gltf.scene.updateMatrixWorld(true);
        const meshes = []; gltf.scene.traverse(o => o.isMesh && meshes.push(o));
        for (const o of meshes) {
          let name = o.name, p = o; while (p && !MAT[name]) { p = p.parent; name = p?.name; }
          if (!MAT[name]) name = o.name.replace(/_\d+$/, '');
          let geo = o.geometry.clone();
          for (const k of Object.keys(geo.attributes)) if (k !== 'position') geo.deleteAttribute(k);
          if (geo.attributes.position.normalized || geo.attributes.position.array.constructor !== Float32Array) {
            const a = geo.attributes.position, f = new Float32Array(a.count * 3);
            for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); }
            geo.setAttribute('position', new THREE.BufferAttribute(f, 3));
          }
          geo.applyMatrix4(o.matrixWorld);
          geo = toCreasedNormals(geo, .5);
          const mesh = new THREE.Mesh(geo, M[MAT[name] || 'shell'].clone());
          mesh.userData.part = name; pickables.push(mesh);
          const pivot = new THREE.Group(); pivot.add(mesh); world.add(pivot);
          geo.computeBoundingBox();
          parts[name] = { obj: pivot, center: geo.boundingBox.getCenter(new THREE.Vector3()) };
        }
        addInternals();
        for (const n of ['oreja_izquierda', 'oreja_derecha', 'gorro']) if (parts[n]) parts[n].obj.visible = false;
        ready = true; res();
      }, e => onProgress && e.total && onProgress(e.loaded / e.total), rej);
    });
  }

  /* ---------- carretera de noche ---------- */
  const road = new THREE.Group(); road.visible = false; scene.add(road);
  const LEN = 4200, ROAD_Y = -78;
  const roadMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uOff: { value: 0 }, uA: { value: 0 }, uWarn: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 vUv; varying float vD; uniform float uOff,uA,uWarn;
      void main(){
        float x=vUv.x-.5; float z=vUv.y*${LEN.toFixed(1)}+uOff;
        vec3 c=vec3(.045,.05,.058);
        c+=vec3(.012)*fract(sin(dot(floor(vUv*vec2(300.,4000.)),vec2(12.9898,78.233)))*43758.5453);
        float dash=step(fract(z/90.),.45)*(1.-smoothstep(.006,.011,abs(x)));
        c=mix(c,vec3(1.,.353,.212)*1.6,dash);
        float edge=(1.-smoothstep(.006,.012,abs(abs(x)-.44)));
        c=mix(c,vec3(.75,.78,.82),edge*.85);
        float lane=step(fract(z/60.),.4)*(1.-smoothstep(.004,.008,abs(abs(x)-.22)))*.35;
        c=mix(c,vec3(.8),lane);
        c=mix(c,c+vec3(.25,.06,.02),uWarn*.6);
        float fade=1.-smoothstep(500.,${(LEN * .85).toFixed(1)},vD);
        float side=1.-smoothstep(.47,.5,abs(x));
        gl_FragColor=vec4(c,uA*fade*side);
      }`
  });
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(220, LEN, 1, 1), roadMat);
  roadMesh.rotation.x = -Math.PI / 2; roadMesh.position.set(0, ROAD_Y, 300 - LEN / 2); road.add(roadMesh);

  // farolas, coches y cielo
  const N = 26, SP = 160;
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFFC79A).multiplyScalar(2.2), transparent: true, toneMapped: false });
  const poleMat = new THREE.MeshBasicMaterial({ color: 0x1A1E23, transparent: true });
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(1.9, 12, 8), lampMat, N * 2);
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(.9, .9, 120, 6), poleMat, N * 2);
  road.add(lamps, poles);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(2.2, 10, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false }), 8);
  const tail = new THREE.InstancedMesh(new THREE.SphereGeometry(2, 10, 6), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, toneMapped: false }), 6);
  road.add(head, tail);
  const skyC = document.createElement('canvas'); skyC.width = 4; skyC.height = 256;
  { const g = skyC.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0B0D10'); gr.addColorStop(.62, '#151B26'); gr.addColorStop(.8, '#3A2A2A'); gr.addColorStop(.86, '#0B0D10'); gr.addColorStop(1, '#0B0D10'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }
  const skyTex = new THREE.CanvasTexture(skyC); skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(9000, 3200), new THREE.MeshBasicMaterial({ map: skyTex, transparent: true, depthWrite: false }));
  sky.position.set(0, 520, -3600); road.add(sky);
  const tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3();
  let roadOff = 0;
  function layoutRoad(a) {
    const wrap = z => ((z % (N * SP)) + N * SP) % (N * SP);
    for (let i = 0; i < N; i++) {
      const z = 300 - wrap(i * SP + roadOff * 1);
      for (let s = 0; s < 2; s++) {
        const x = s ? 118 : -118, k = i * 2 + s;
        tmpM.makeTranslation(x * .92, ROAD_Y + 118, z); lamps.setMatrixAt(k, tmpM);
        tmpM.makeTranslation(x, ROAD_Y + 60, z); poles.setMatrixAt(k, tmpM);
      }
    }
    lamps.instanceMatrix.needsUpdate = poles.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 4; i++) { // coches de frente, carril izquierdo
      const z = 300 - wrap(i * 1050 - roadOff * 2.4 + 300);
      for (let s = 0; s < 2; s++) { tmpM.makeTranslation(-52 + (s ? 9 : -9), ROAD_Y + 6, z); head.setMatrixAt(i * 2 + s, tmpM); }
    }
    head.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 3; i++) { // coches delante, mismo sentido
      const z = -700 - i * 900 + Math.sin(roadOff * .002 + i) * 120;
      for (let s = 0; s < 2; s++) { tmpM.makeTranslation(48 + (s ? 9 : -9) + i * 6, ROAD_Y + 7, z); tail.setMatrixAt(i * 2 + s, tmpM); }
    }
    tail.instanceMatrix.needsUpdate = true;
    lampMat.opacity = poleMat.opacity = head.material.opacity = tail.material.opacity = sky.material.opacity = a;
  }

  /* ---------- polvo flotante ---------- */
  const dustN = 380, dg = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) { dp[i * 3] = (Math.random() - .5) * 700; dp[i * 3 + 1] = (Math.random() - .5) * 420; dp[i * 3 + 2] = (Math.random() - .5) * 300 - 60; }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9FBCD9, size: 1.6, transparent: true, opacity: .5, depthWrite: false }));
  scene.add(dust);

  /* ---------- interacción ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null;
  function pick(px, py) {
    if (!ready) return null;
    ndc.set(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables.filter(m => m.visible && m.parent?.visible !== false), false)[0];
    return hit ? hit.object.userData.part : null;
  }
  function setHover(name) {
    if (name === hovered) return;
    hovered = name;
    for (const m of pickables) {
      const on = name && m.userData.part === name;
      if (m.material.emissive && m.material !== undefined && !['franja_izq', 'franja_der', 'luz_base'].includes(m.userData.part)) {
        m.material.emissive.set(on ? 0x9FBCD9 : 0x000000); m.material.emissiveIntensity = on ? .35 : 1;
      }
    }
  }

  /* ---------- bucle ---------- */
  const cur = { x: .2, y: 0, s: .5, ry: -2.6, rx: .1, ex: 0, road: 0, camY: 0 };
  const tmp = new THREE.Vector3();
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  function frame(dt, t, S) {
    // S: {x,y,s,ry,rx, explode, exOn, road, speed, warn, acc, intro, glow}
    const k = S.instant ? 1 : 1 - Math.pow(.0008, dt);
    cur.x = lerp(cur.x, S.x, k); cur.y = lerp(cur.y, S.y, k); cur.s = lerp(cur.s, S.s, k);
    cur.ry = lerp(cur.ry, S.ry, k); cur.rx = lerp(cur.rx, S.rx, k);
    cur.ex = lerp(cur.ex, S.exOn ? 1 : 0, 1 - Math.pow(.002, dt));
    cur.road = lerp(cur.road, S.road, 1 - Math.pow(.01, dt));

    const vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z, vw = vh * camera.aspect;
    root.position.set(cur.x * vw, cur.y * vh + (S.bob ? Math.sin(t * 1.1) * 1.4 : 0), 0);
    root.scale.setScalar(cur.s * Math.min(1, vh / 150));
    spin.rotation.set(cur.rx, cur.ry, 0);

    if (ready) {
      const show = (n, on) => parts[n] && (parts[n].obj.visible = on);
      show('oreja_izquierda', S.acc.orejas); show('oreja_derecha', S.acc.orejas); show('gorro', S.acc.gorro);
      for (const n of ['capsula_izq', 'capsula_der', 'franja_izq', 'franja_der']) show(n, S.acc.capsulas);
      const ep = S.explode, g = ep < .88 ? 1 : 1 - ease(clamp((ep - .88) / .1));
      const lift = ease(clamp((ep - LIFT.w[0]) / (LIFT.w[1] - LIFT.w[0]))) * g * cur.ex;
      for (const [n, p] of Object.entries(parts)) {
        const e = EXP[n];
        const a = e ? ease(clamp((ep - e.w[0]) / (e.w[1] - e.w[0]))) * g * cur.ex : 0;
        tmp.set(0, 0, 0); if (e) tmp.addScaledVector(e.d, a); if (HEAD.has(n)) tmp.addScaledVector(LIFT.d, lift);
        p.obj.position.lerp(tmp, 1 - Math.pow(.0005, dt));
      }
    }
    const glow = S.glow;
    for (const m of pickables) if (['franja_izq', 'franja_der', 'luz_base'].includes(m.userData.part)) m.material.emissiveIntensity = 2.4 * glow;
    warm.intensity = 7000 * glow;
    faceTex.needsUpdate = true;

    // carretera
    road.visible = cur.road > .01;
    if (road.visible) {
      roadOff += dt * (S.speed || 0) * 6;
      roadMat.uniforms.uOff.value = roadOff; roadMat.uniforms.uA.value = cur.road;
      roadMat.uniforms.uWarn.value = lerp(roadMat.uniforms.uWarn.value, S.warn ? 1 : 0, 1 - Math.pow(.05, dt));
      layoutRoad(cur.road);
    }
    shadow.material.opacity = 1 - cur.road;
    dust.material.opacity = .45 * (1 - cur.road);
    dust.rotation.y = t * .01; dust.position.y = Math.sin(t * .2) * 6;
    // cámara algo más baja en el viaje, como desde el asiento
    cur.camY = lerp(cur.camY, S.road ? 18 : 0, 1 - Math.pow(.05, dt));
    camera.position.y = cur.camY; camera.lookAt(0, cur.camY * .6, 0);

    composer.render();
  }

  function project(name, out) {
    const p = parts[name]; if (!p) return false;
    out.copy(p.center); p.obj.localToWorld(out); out.project(camera);
    return out.z < 1;
  }

  return { load, frame, pick, setHover, project, get ready() { return ready; }, parts };
}
