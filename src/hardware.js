import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/*
  Componentes reales del copiloto, con las medidas de hardware/modelos-3d/v2/copiloto_cad_v2.py (mm).
  Dos marcos, los mismos del CAD:
    head  -> centro de la cabeza en el origen, la pantalla mira a -Y, Z arriba (luego se inclina 15°)
    world -> suelo de la base en Z=0, el conductor en -Y
*/
export const P = {
  HA: 31.5, HB: 24.5, faceCut: 14.3, faceWall: 3.0, boardD: 48.96, boardDepth: 10.4,
  bossR: 26.6, postR: 21.0, ringY1: 1.6, headZb: -27.5,
  btnY: 10.0, btnTilt: 10.0, sw: 12.0, swBody: 3.5, swAct: 3.8,
  topAcc: [[-13, 5], [13, 5]], podY: 8.0, podZ: -1.0, podMagOff: 8.5,
  neckMag: [[-18, -10], [18, -10], [-18, 11], [18, 11]], neckBottom: 15.0, magD: 10, magT: 3,
  headScrew: [[-11, 3], [11, 3]], pogo: [13, 6, 6], usbBoard: [15, 11, 6], baseL: 48, baseWall: 2.4, basePlate: 2,
  tilt: 15 * Math.PI / 180, center: [0, 2.7, 53],
};
const BOARD_Y0 = -P.faceCut + P.faceWall, BOARD_Y1 = BOARD_Y0 + P.boardDepth;
const surfZ = (x, y) => P.HA * Math.sqrt(Math.max(0, 1 - (x / P.HA) ** 2 - (y / P.HB) ** 2));
const surfN = p => new THREE.Vector3(p.x / P.HA ** 2, p.y / P.HB ** 2, p.z / P.HA ** 2).normalize();

// pasa un punto del marco cabeza al del mundo
export function headToWorld(x, y, z) {
  return new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(1, 0, 0), -P.tilt).add(new THREE.Vector3(...P.center));
}

export function makeKit(M) {
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
  const box = (x0, x1, y0, y1, z0, z1, mat, r = 0) => {
    const g = r ? new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, Math.min(r, (x1 - x0) / 2 - .01, (y1 - y0) / 2 - .01, (z1 - z0) / 2 - .01)) : new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    const m = mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m;
  };
  const cylZ = (r, z0, z1, mat, x = 0, y = 0, seg = 28) => {
    const g = new THREE.CylinderGeometry(r, r, z1 - z0, seg); g.rotateX(Math.PI / 2);
    const m = mesh(g, mat); m.position.set(x, y, (z0 + z1) / 2); return m;
  };
  const cylY = (r, y0, y1, mat, x = 0, z = 0, seg = 40) => {
    const m = mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), mat); m.position.set(x, (y0 + y1) / 2, z); return m;
  };
  // cilindro entre dos puntos
  const cylDir = (r, a, b, mat, seg = 24) => {
    const d = b.clone().sub(a), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
    m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
  };
  const tube = (pts, r, mat) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 10, false), mat);

  // ejes: apunta la cabeza del tornillo hacia `dir`
  const aim = (g, dir) => { g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()); return g; };
  const magnet = (r, t, a, dir, nudge = 0) => { // disco centrado entre a-dir*t y a
    const m = cylZ(r, -t, 0, M.magnet, 0, 0, 24); const g = new THREE.Group(); g.add(m); aim(g, dir); g.position.copy(a).addScaledVector(dir, -nudge); return g;
  };
  const place = (g, pos, rot) => { g.position.copy(pos); if (rot) g.rotation.copy(rot); return g; };

  const defs = [];
  const add = (name, frame, build, extra = {}) => defs.push({ name, frame, build, ...extra });

  /* --- placa Waveshare ESP32-S3-Touch-AMOLED-1.75 (Ø48,96 × 10,4) --- */
  add('placa', 'head', (g, { faceTex }) => {
    const R = P.boardD / 2;
    const scr = new THREE.Mesh(new THREE.CircleGeometry(22.6, 96), new THREE.MeshBasicMaterial({ map: faceTex, toneMapped: false }));
    scr.rotation.x = Math.PI / 2; scr.position.y = BOARD_Y0 - .3; scr.userData.pick = false; g.add(scr);
    { const gl = cylY(R, BOARD_Y0, BOARD_Y0 + 1.3, M.glass, 0, 0, 96); gl.castShadow = gl.receiveShadow = false; g.add(gl); }
    g.add(cylY(R, BOARD_Y0 + 1.3, BOARD_Y0 + 2.9, M.pcb, 0, 0, 96));
    const y0 = BOARD_Y0 + 2.9, top = BOARD_Y1;
    // módulo ESP32-S3 con su antena
    g.add(box(-9, 9, y0, y0 + 3.1, -2, 14, M.steelDull, .3), box(-9, 9, y0, y0 + 1, 14, 19, M.pcbDark));
    g.add(box(-6, 6, y0 + 3.1, y0 + 3.16, 1, 9, M.dark2));
    // GPS LC76G, ranura TF, conector de batería, IMU, códec
    g.add(box(-20, -10, y0, y0 + 2.4, -10, 0, M.steelDull, .3));
    g.add(box(8, 21, y0, y0 + 1.8, -12, 3, M.steelDull, .2));
    g.add(box(11, 18, y0, y0 + 4.2, 10, 15.5, M.white, .4), box(12, 17, y0 + 4.2, y0 + 4.3, 11, 14.5, M.dark2));
    g.add(box(-17, -14, y0, y0 + 1, 8, 11, M.chip), box(-12, -8.5, y0, y0 + 1, -17, -14, M.chip), box(11, 14.5, y0, y0 + 1, -18, -15, M.chip));
    // dos micrófonos, a (±12, -21,4)
    for (const sx of [-1, 1]) { g.add(box(sx * 12 - 1.8, sx * 12 + 1.8, y0, y0 + 1, -21.4 - 1.3, -21.4 + 1.3, M.chip), cylY(.45, y0 + 1, y0 + 1.05, M.steel, sx * 12, -21.4, 12)); }
    // IPEX de la antena GPS
    g.add(box(-5.2, -3.2, y0, y0 + 1.2, -16.2, -14.4, M.steel, .2));
    // pulsadores BOOT y PWR de borde
    g.add(box(22, 25.4, y0, y0 + 1.6, -3, 0, M.chip, .3), box(22, 25.4, y0, y0 + 1.6, 3, 6, M.chip, .3));
    // USB-C de la placa y su conector acodado, bajo el borde inferior
    g.add(box(-4.5, 4.5, y0 + 1.1, y0 + 4.4, -26.5, -21.4, M.steel, .6));
    g.add(box(-6, 6, -10.5, -4, -31.5, -24.5, M.rubber, 1.4));
    g.add(box(-4.6, 4.6, -9.2, -5.3, -24.6, -22.4, M.steel, .5));
  }, { centerHead: [0, -6, 0] });

  /* --- pulsador táctil 12 × 12 × 7,3 en el soporte del aro --- */
  add('pulsador', 'head', g => {
    const y = P.btnY, p = new THREE.Vector3(0, y, surfZ(0, y));
    const k = new THREE.Group(); k.position.copy(p); k.rotation.x = -P.btnTilt * Math.PI / 180;
    const sb = -(5.2 + P.swAct + P.swBody);
    k.add(box(-6, 6, -6, 6, sb, sb + P.swBody, M.rubber, .5));
    k.add(box(-5.4, 5.4, -5.4, 5.4, sb + P.swBody, sb + P.swBody + .3, M.steel));
    k.add(cylZ(3, sb + P.swBody, sb + P.swBody + P.swAct, M.cream, 0, 0, 24));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.add(box(sx * 4.6 - .35, sx * 4.6 + .35, sy * 7.1 - .35, sy * 7.1 + .35, sb - 2.2, sb + 1, M.steel));
    g.add(k);
  }, { centerHead: [0, 8, 15] });

  /* --- antena GPS de cerámica, pegada bajo el techo (medidas aproximadas: la guía dice que falta medirla) --- */
  add('antena_gps', 'head', g => {
    const k = new THREE.Group(); k.position.set(0, 14.5, 5); k.rotation.x = -30 * Math.PI / 180;
    k.add(box(-7, 7, -7, 7, -.5, .5, M.pcb), box(-6, 6, -6, 6, .5, 3.9, M.cream, .4), box(-5, 5, -5, 5, 3.9, 3.95, M.gold));
    g.add(k);
    const a = new THREE.Vector3(-3, 12.4, 2), b = new THREE.Vector3(-4.2, -3.6, -15.3);
    g.add(tube([a, new THREE.Vector3(-3.4, 9, -2), new THREE.Vector3(-3.2, 4, -9), new THREE.Vector3(-4, -1, -13), b], .5, M.rubber));
  }, { centerHead: [0, 14, 4] });

  /* --- imanes de la cabeza: 2 arriba y 4 a los lados (6 × 2) --- */
  add('imanes_cabeza', 'head', g => {
    for (const [x, y] of P.topAcc) { const p = new THREE.Vector3(x, y, surfZ(x, y)); g.add(magnet(3, 2, p, surfN(p), .1)); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const y = P.podY, z = P.podZ + sz * P.podMagOff, x = sx * P.HA * Math.sqrt(1 - (y / P.HB) ** 2 - (z / P.HA) ** 2);
      const q = new THREE.Vector3(x, y, z), n = surfN(q); g.add(magnet(3, 2, q.addScaledVector(n, -.8), n));
    }
  }, { centerHead: [0, 6, 22] });

  // imanes dentro de cada cápsula (2 × 6 × 2)
  for (const [side, nm] of [[-1, 'izq'], [1, 'der']]) {
    add('imanes_capsula_' + nm, 'head', g => {
      for (const sz of [-1, 1]) {
        const y = P.podY, z = P.podZ + sz * P.podMagOff, x = side * P.HA * Math.sqrt(1 - (y / P.HB) ** 2 - (z / P.HA) ** 2);
        const q = new THREE.Vector3(x, y, z), n = surfN(q); g.add(magnet(3, 2, q.addScaledVector(n, 1.2), n));
      }
    }, { centerHead: [side * 31, 8, -1] });
  }

  /* --- insertos M2 de latón --- */
  add('insertos', 'head', g => {
    for (const [x, y] of P.headScrew) g.add(cylZ(1.9, P.headZb, P.headZb + 4.5, M.brass, x, y, 20));
  }, { centerHead: [0, 3, -25] });

  /* --- cuello: conector pogo macho, cable acodado e imanes de 10 × 3 --- */
  const [pl, pw, ph] = P.pogo, nb = P.neckBottom;
  const pogoBody = (g, z0, z1, pins) => {
    g.add(box(-pl / 2, pl / 2, .5 - pw / 2, .5 + pw / 2, z0, z1, M.rubber, .6));
    for (let i = 0; i < 4; i++) g.add(cylZ(.6, pins[0], pins[1], M.gold, -4.5 + i * 3, .5, 12));
  };
  add('pogo_macho', 'world', g => pogoBody(g, nb, nb + ph, [nb - .15, nb + .5]), { centerWorld: [0, .5, nb + 3] });
  add('cable_usb', 'world', g => {
    const a = headToWorld(0, -7.25, -31.5), b = new THREE.Vector3(0, .5, nb + ph);
    g.add(tube([a.clone().add(new THREE.Vector3(0, 0, -.5)), a.clone().add(new THREE.Vector3(0, 1.5, -4)), new THREE.Vector3(0, -3.5, nb + ph + 4.5), new THREE.Vector3(0, .5, nb + ph + 1.8), b.clone().add(new THREE.Vector3(0, 0, .2))], 1.1, M.rubber));
  }, { centerWorld: [0, -5, 22] });
  add('imanes_cuello', 'world', g => { for (const [x, y] of P.neckMag) g.add(cylZ(P.magD / 2, nb + .05, nb + P.magT + .05, M.magnet, x, y, 32)); }, { centerWorld: [0, 0, 16.5] });

  /* --- base: pogo hembra, imanes, placa USB-C de paso --- */
  add('pogo_hembra', 'world', g => {
    pogoBody(g, nb - ph, nb, [nb - .7, nb - .05]);
  }, { centerWorld: [0, .5, nb - 3] });
  add('imanes_base', 'world', g => { for (const [x, y] of P.neckMag) g.add(cylZ(P.magD / 2, nb - P.magT, nb, M.magnet, x, y, 32)); }, { centerWorld: [0, 0, nb - 1.5] });
  add('placa_usb', 'world', g => {
    const [bw, bl] = P.usbBoard, yB = P.baseL / 2 - P.baseWall, y0 = yB - bl, z0 = P.basePlate + .8;
    g.add(box(-bw / 2, bw / 2, y0, yB, z0, z0 + 1.6, M.pcb));
    // receptáculo USB-C 8,94 × 3,26, centrado a z = 6
    const sh = new THREE.Shape(), w = 8.94 / 2, h = 3.26 / 2, r = h;
    sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, 0, r, -Math.PI / 2, Math.PI / 2); sh.lineTo(-w + r, h); sh.absarc(-w + r, 0, r, Math.PI / 2, Math.PI * 1.5);
    const ho = new THREE.Path(), w2 = w - .28, h2 = h - .28, r2 = h2;
    ho.moveTo(-w2 + r2, -h2); ho.lineTo(w2 - r2, -h2); ho.absarc(w2 - r2, 0, r2, -Math.PI / 2, Math.PI / 2); ho.lineTo(-w2 + r2, h2); ho.absarc(-w2 + r2, 0, r2, Math.PI / 2, Math.PI * 1.5);
    sh.holes.push(ho);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 7.4, bevelEnabled: false, curveSegments: 14 });
    const shell = mesh(geo, M.steel); shell.rotation.x = -Math.PI / 2; shell.position.set(0, 14.7, 6); g.add(shell); // extruye de y=14,7 a 22,1
    // por dentro: cuerpo oscuro, lengüeta y contactos
    g.add(box(-w2, w2, 14.7, 21.4, 6 - h2, 6 + h2, M.dark2));
    g.add(box(-3.4, 3.4, 15.5, 21.9, 5.72, 6.28, M.rubber));
    g.add(box(-3.2, 3.2, 17.5, 21.9, 6.28, 6.32, M.gold), box(-3.2, 3.2, 17.5, 21.9, 5.68, 5.72, M.gold));
    // dos resistencias de 5,1 kΩ en los pines CC
    g.add(box(-3.4, -1.8, 12.2, 13, z0 + 1.6, z0 + 2.05, M.rubber), box(1.8, 3.4, 12.2, 13, z0 + 1.6, z0 + 2.05, M.rubber));
  }, { centerWorld: [0, 18, 5] });

  return defs;
}
