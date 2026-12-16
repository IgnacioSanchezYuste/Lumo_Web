import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { makeKit, P as HW } from './hardware.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const lerp = (a, b, k) => a + (b - a) * k;

/* Rugosidad de impresión 3D sin texturas: perturba la normal con ruido en el espacio del objeto.
   `freq` en ciclos por mm; `amp` pequeña para el PETG/ASA mate, grande para la piel difusa de la base. */
function grainy(mat, freq, amp) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uF = { value: freq }; sh.uniforms.uAmp = { value: amp };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vVX; varying vec3 vVY; varying vec3 vVZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position; vVX=normalMatrix[0]; vVY=normalMatrix[1]; vVZ=normalMatrix[2];');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uF,uAmp; varying vec3 vOP,vVX,vVY,vVZ;
        float gh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float gn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
          return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float gf(vec3 p){ return gn(p)*.65+gn(p*2.3+7.)*.35; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 p=vOP*uF; float e=.3, n0=gf(p);
          vec3 g=vec3(gf(p+vec3(e,0,0))-n0,gf(p+vec3(0,e,0))-n0,gf(p+vec3(0,0,e))-n0)/e;
          vec3 gv=g.x*vVX+g.y*vVY+g.z*vVZ; gv-=dot(gv,normal)*normal; normal=normalize(normal-uAmp*gv); }`);
  };
  mat.customProgramCacheKey = () => 'grainy';
  return mat;
}

export function createStage(canvas, faceCanvas, { lowPower = false } = {}) {
  // fondo transparente: el color lo pone cada sección de la página, por detrás del canvas
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.75 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; // respeta los colores de marca
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !lowPower; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 1, 1, 6000);
  camera.position.set(0, 0, 460);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environment = envTex; scene.environmentIntensity = .45;
  const BASE = import.meta.env.BASE_URL;
  const envReady = new RGBELoader().loadAsync(BASE + 'assets/hdr/studio_1k.hdr').then(t => {
    t.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(t).texture; scene.environmentIntensity = .8; t.dispose();
    for (const m of Object.values(K)) if (m.envMap) m.envMap = scene.environment;
  }).catch(e => console.error(e));

  // luz de día por el parabrisas: principal cálida alta, contraluz frío y un relleno leve
  const key = new THREE.DirectionalLight(0xFFFAF2, 1.5); key.position.set(-150, 210, 190);
  key.castShadow = !lowPower; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 50, far: 700 });
  key.shadow.bias = -.0004; key.shadow.normalBias = .5; key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xC9DAEA, .9); rim.position.set(200, 90, -160); scene.add(rim);

  /* ---------- Milo ---------- */
  const root = new THREE.Group(), spin = new THREE.Group(), world = new THREE.Group();
  world.rotation.x = -Math.PI / 2; world.position.y = -48;
  spin.add(world); root.add(spin); scene.add(root);

  // piezas impresas: mates, sin brillo de plástico
  const std = (o, f, a) => () => grainy(new THREE.MeshStandardMaterial(o), f, a);
  const F = {
    shell: std({ color: 0xE3E1DB, roughness: .68, metalness: 0 }, 1.5, .05),
    grey: std({ color: 0x5A6068, roughness: .72 }, 1.5, .06),
    dark: std({ color: 0x43484E, roughness: .85 }, 1.5, .08),
    fabric: std({ color: 0x565C64, roughness: .97 }, 1.35, .3),               // piel difusa (fuzzy skin) de la base
    or: std({ color: 0xFF5A36, roughness: .55 }, 1.5, .05),
    inner: std({ color: 0x8A9199, roughness: .8 }, 1.5, .05),
    acc: std({ color: 0xFF5A36, roughness: .9 }, 2.2, .14),
    hat: std({ color: 0x9FBCD9, roughness: .95 }, 2.2, .18),
  };
  const kitMat = (o, env = 0) => { const m = new THREE.MeshStandardMaterial(o); if (env) { m.envMap = envTex; m.envMapIntensity = env; } return m; };
  const K = {
    steel: kitMat({ color: 0xC4C9CF, roughness: .28, metalness: 1 }, 1.1),
    steelDull: kitMat({ color: 0xA7ADB4, roughness: .5, metalness: .9 }, .9),
    magnet: kitMat({ color: 0xB9BEC5, roughness: .22, metalness: 1 }, 1.15),
    gold: kitMat({ color: 0xD2A94F, roughness: .3, metalness: 1 }, 1.1),
    brass: kitMat({ color: 0xB58A3C, roughness: .4, metalness: 1 }, 1),
    glass: kitMat({ color: 0x060708, roughness: .25, metalness: .1 }),
    pcb: kitMat({ color: 0x0E241B, roughness: .55, metalness: .1 }),
    pcbDark: kitMat({ color: 0x090B0C, roughness: .6 }),
    dark2: kitMat({ color: 0x1B1D20, roughness: .8 }),
    chip: kitMat({ color: 0x101214, roughness: .5, metalness: .2 }),
    rubber: kitMat({ color: 0x191A1C, roughness: .85 }),
    white: kitMat({ color: 0xDADBD6, roughness: .7 }),
    cream: kitMat({ color: 0xD8D0BC, roughness: .6 }),
  };
  const MAT = { cabeza: 'shell', tapa_trasera: 'shell', cuello: 'shell', aro_interior: 'inner', tapa_boton: 'or', capsula_izq: 'grey', capsula_der: 'grey', franja_izq: 'grey', franja_der: 'grey', base: 'fabric', tapa_inferior_base: 'dark', luz_base: 'fabric', oreja_izquierda: 'acc', oreja_derecha: 'acc', gorro: 'hat' };

  const TILT = HW.tilt;
  const X = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 0, 1);
  const hv = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(X, -TILT);
  const FRONT = hv(0, -1, 0), BACK = hv(0, 1, 0);
  const vec = (...a) => a.reduce((s, [d, k]) => s.addScaledVector(d, k), new THREE.Vector3());

  /* Despiece. d = desplazamiento final, w = tramo [ini, fin] del scroll en el que se mueve.
     Se saca en el orden real de desmontaje: tapa y base, cabeza, cápsulas, botón, tapa trasera, antena, aro y placa. */
  const EXP = {
    tapa_inferior_base: { d: vec([UP, -42]), w: [.07, .15] },
    base: { d: vec([UP, -20]), w: [.13, .21] },
    capsula_izq: { d: vec([X, -30]), w: [.38, .46] }, capsula_der: { d: vec([X, 30]), w: [.38, .46] },
    tapa_boton: { d: vec([UP, 26], [BACK, 4]), w: [.44, .52] },
    tapa_trasera: { d: vec([BACK, 90]), w: [.54, .64] },
    antena_gps: { d: vec([BACK, 58]), w: [.6, .68] },
    aro_interior: { d: vec([BACK, 52]), w: [.68, .76] },
    placa: { d: vec([BACK, 30]), w: [.72, .8] },
  };
  // piezas que viajan con otra
  const FOLLOW = { placa_usb: 'tapa_inferior_base', luz_base: 'base', imanes_base: 'base', pogo_hembra: 'base', franja_izq: 'capsula_izq', franja_der: 'capsula_der', imanes_capsula_izq: 'capsula_izq', imanes_capsula_der: 'capsula_der', pulsador: 'aro_interior' };
  for (const [a, b] of Object.entries(FOLLOW)) EXP[a] = EXP[b];
  const LIFT = { d: vec([UP, 30]), w: [.28, .36] };
  const HEAD = new Set(['cabeza', 'tapa_trasera', 'aro_interior', 'tapa_boton', 'capsula_izq', 'capsula_der', 'franja_izq', 'franja_der', 'oreja_izquierda', 'oreja_derecha', 'gorro',
    'placa', 'pulsador', 'antena_gps', 'imanes_cabeza', 'imanes_capsula_izq', 'imanes_capsula_der', 'insertos']);
  const CAPS = ['capsula_izq', 'capsula_der', 'franja_izq', 'franja_der', 'imanes_capsula_izq', 'imanes_capsula_der'];

  const faceTex = new THREE.CanvasTexture(faceCanvas); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const parts = {}; const pickables = [];
  let ready = false;

  // sombra de contacto
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  { const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(11,13,16,.62)'); gr.addColorStop(.45, 'rgba(11,13,16,.34)'); gr.addColorStop(1, 'rgba(11,13,16,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(112, 86), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.position.z = -.5; world.add(shadow);

  function headPivot() { const p = new THREE.Group(); p.position.set(...HW.center); p.rotation.x = -TILT; return p; }

  function addHardware() {
    const kit = makeKit(K);
    root.updateMatrixWorld(true);
    for (const d of kit) {
      const pivot = new THREE.Group(), inner = d.frame === 'head' ? headPivot() : new THREE.Group();
      d.build(inner, { faceTex }); pivot.add(inner); world.add(pivot); inner.updateMatrix();
      const c = new THREE.Vector3(...(d.centerHead || d.centerWorld || [0, 0, 0]));
      if (d.frame === 'head') c.applyMatrix4(inner.matrix);
      parts[d.name] = { obj: pivot, center: c };
      inner.traverse(o => {
        if (!o.isMesh) return;
        if (o.material.emissive) o.material = o.material.clone();
        if (o.userData.pick !== false) { o.userData.part = d.name; pickables.push(o); }
      });
    }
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
          const mesh = new THREE.Mesh(geo, (F[MAT[name]] || F.shell)());
          mesh.castShadow = mesh.receiveShadow = true;
          mesh.userData.part = name; pickables.push(mesh);
          const pivot = new THREE.Group(); pivot.add(mesh); world.add(pivot);
          geo.computeBoundingBox();
          parts[name] = { obj: pivot, center: geo.boundingBox.getCenter(new THREE.Vector3()) };
        }
        addHardware();
        for (const n of ['oreja_izquierda', 'oreja_derecha', 'gorro']) if (parts[n]) parts[n].obj.visible = false;
        ready = true;
        envReady.then(res);
      }, e => onProgress && e.total && onProgress(e.loaded / e.total), rej);
    });
  }

  /* ---------- interacción ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null;
  const shown = o => { for (let p = o; p && p !== world; p = p.parent) if (!p.visible) return false; return true; };
  function pick(px, py) {
    if (!ready) return null;
    ndc.set(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables.filter(shown), false)[0];
    return hit ? hit.object.userData.part : null;
  }
  function setHover(name) {
    if (name === hovered) return;
    hovered = name;
    for (const m of pickables) {
      if (!m.material.emissive) continue;
      const on = name && m.userData.part === name;
      m.material.emissive.set(on ? 0x9FBCD9 : 0x000000); m.material.emissiveIntensity = on ? .35 : 1;
    }
  }

  /* ---------- bucle ---------- */
  const pose = () => ({ ry: -2.2, rx: .06, ex: 0, shrink: 1 }), FOV = camera.fov, main = pose();
  const tmp = new THREE.Vector3();
  let vw = 0, vh = 0, bufH = 0;
  function look(w, h, fov) {
    if (w === vw && h === vh && fov === camera.fov) return;
    vw = w; vh = h; camera.fov = fov; camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  // a pantalla completa (escritorio)
  function resize() { renderer.setSize(innerWidth, innerHeight, false); bufH = innerHeight; look(innerWidth, innerHeight, FOV); }
  // búfer común para pintar trozos (móvil): cada hueco usa solo la parte que necesita
  function setBuffer(w, h) { renderer.setSize(w, h, false); bufH = h; }
  // pinta a Milo en un trozo de w × h y lo copia en el canvas 2D de su sección
  function frameTo(ctx, w, h, dt, S) {
    look(w, h, 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * h / 844) * 180 / Math.PI); // misma perspectiva para cualquier alto
    renderer.setViewport(0, 0, w, h); frame(dt, S);
    const pr = renderer.getPixelRatio(), W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H); ctx.drawImage(canvas, 0, Math.round(bufH * pr) - H, W, H, 0, 0, W, H);
  }

  /* S.cx, S.cy: centro de Milo en píxeles de la ventana. S.unit: píxeles por milímetro.
     Van sin suavizar para que Milo quede clavado a su hueco de la página al hacer scroll. */
  function frame(dt, S) {
    const cur = S.state || main;
    const k = S.instant ? 1 : 1 - Math.pow(.0008, dt);
    cur.ry = lerp(cur.ry, S.ry, k); cur.rx = lerp(cur.rx, S.rx, k);
    cur.ex = lerp(cur.ex, S.exOn ? 1 : 0, 1 - Math.pow(.002, dt));
    cur.shrink = lerp(cur.shrink, S.shrink ?? 1, k);

    const mm = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z / vh; // mundo por píxel
    root.position.set((S.cx - vw / 2) * mm, (vh / 2 - S.cy) * mm, 0);
    root.scale.setScalar(S.unit * mm * cur.shrink);
    spin.rotation.set(cur.rx, cur.ry, 0);

    if (ready) {
      const show = (n, on) => parts[n] && (parts[n].obj.visible = on);
      show('oreja_izquierda', S.acc.orejas); show('oreja_derecha', S.acc.orejas); show('gorro', S.acc.gorro);
      for (const n of CAPS) show(n, S.acc.capsulas);
      const ep = S.explode, g = ep < .88 ? 1 : 1 - ease(clamp((ep - .88) / .1));
      const lift = ease(clamp((ep - LIFT.w[0]) / (LIFT.w[1] - LIFT.w[0]))) * g * cur.ex;
      for (const [n, p] of Object.entries(parts)) {
        const e = EXP[n];
        const a = e ? ease(clamp((ep - e.w[0]) / (e.w[1] - e.w[0]))) * g * cur.ex : 0;
        tmp.set(0, 0, 0); if (e) tmp.addScaledVector(e.d, a); if (HEAD.has(n)) tmp.addScaledVector(LIFT.d, lift);
        p.obj.position.lerp(tmp, 1 - Math.pow(.0005, dt));
      }
      shadow.material.opacity = 1 - clamp(-(parts.tapa_inferior_base?.obj.position.z || 0) / 12);
    }
    faceTex.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function project(name, out) {
    const p = parts[name]; if (!p) return false;
    out.copy(p.center); p.obj.localToWorld(out); out.project(camera);
    return out.z < 1;
  }

  return { load, frame, pick, setHover, project, pose, resize, setBuffer, frameTo, pixelRatio: renderer.getPixelRatio(), get ready() { return ready; }, parts };
}
