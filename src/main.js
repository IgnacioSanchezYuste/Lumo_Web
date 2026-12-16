import { Vector3 } from 'three';
import './style.css';
import Lenis from 'lenis';
import { svg, TRIP, STEPS, STEP_AT, FACES, APPS, FAQ, EN, COMPARE, FEATURES, SPECS, VIEWS } from './content.js';
import { drawFace } from './faces.js';
import { createStage } from './scene.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrowQ = matchMedia('(max-width: 860px)');
const touchQ = matchMedia('(hover: none) and (pointer: coarse)');
const inlineNow = () => narrowQ.matches || touchQ.matches; // ver «dónde va Milo»
const base = import.meta.env.BASE_URL;

// Configuración del despliegue (ver README): si faltan, el formulario funciona en modo demo
const CFG = {
  brevo: import.meta.env.VITE_BREVO_FORM_URL || '',
  stripe: import.meta.env.VITE_STRIPE_LINK || '',
};

/* ---------------- idioma ---------------- */
let lang = 'es';
const L = o => (typeof o === 'string' ? o : (o && (o[lang] ?? o.es)) || '');
const ES = {}; $$('[data-i]').forEach(e => { ES[e.dataset.i] ??= e.innerHTML; });
const ES_EXTRA = { you: 'Tú', hi3: 'Tu nombre', sh4: 'Copiado', vs4: 'El asistente del móvil' };
const T = k => lang === 'en' ? (EN[k] ?? ES[k] ?? ES_EXTRA[k]) : (ES[k] ?? ES_EXTRA[k]);
const quote = t => lang === 'en' ? `“${t}”` : `«${t}»`;

function setLang(l) {
  lang = l; document.documentElement.lang = l;
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  $$('[data-i]').forEach(e => { const v = T(e.dataset.i); if (v) e.innerHTML = v; });
  $('#em').placeholder = l === 'en' ? 'you@email.com' : 'tu@email.com';
  $('#nm').placeholder = T('hi3');
  renderDynamic(); updateGo();
  try { localStorage.setItem('milo-lang', l); } catch { }
}
$$('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.l));

/* ---------------- contenido dinámico ---------------- */
// cada vista es una caja de 110 × 112 mm, con el suelo a 98 mm del borde de arriba
const dim = ([ax, a, b, at, txt]) => ax === 'h'
  ? `<path d="M${a} ${-at}H${b}M${a} ${-at - 2}v4M${b} ${-at - 2}v4"/><text x="${(a + b) / 2}" y="${-at + 6}" text-anchor="middle">${txt} mm</text>`
  : `<path d="M${at} ${-a}V${-b}M${at - 2} ${-a}h4M${at - 2} ${-b}h4"/><text transform="translate(${at - 2.5} ${-(a + b) / 2}) rotate(-90)" text-anchor="middle">${txt} mm</text>`;

let pickedFace = 'base', tripEls = [], stepEls = [], progEls = [], faceEls = [];
function renderDynamic() {
  $('#trip').innerHTML = TRIP.map(s => `<li><canvas width="168" height="168" aria-hidden="true"></canvas><p class="when"><b>${s.h}</b> ${L(s.t)}</p>${s.you ? `<p class="you"><b>${T('you')}:</b> ${quote(L(s.you))}</p>` : ''}<blockquote>${quote(L(s.q))}</blockquote><p class="why">${L(s.n)}</p></li>`).join('');
  $('#prog').innerHTML = STEPS.map(() => '<i></i>').join('');
  $('#steps').innerHTML = STEPS.map(s => `<li><b>${L(s.t)}</b><span>${L(s.d)}</span></li>`).join('');
  $('#faces').innerHTML = FACES.map(f => `<button data-f="${f.k}" aria-pressed="${f.k === pickedFace}"><canvas width="168" height="168" aria-hidden="true"></canvas>${L(f.n)}</button>`).join('');
  $('#apps').innerHTML = APPS.map(a => `<div><dt>${L(a.t)}</dt><dd>${L(a.d)}</dd></div>`).join('');
  $('#cmp').innerHTML = `<div class="cr hd" role="row"><span role="columnheader"></span><b role="columnheader">Milo</b><b role="columnheader">${T('vs4')}</b></div>` + COMPARE.map(c => `<div class="cr" role="row"><h3 role="rowheader">${L(c.r)}</h3><p role="cell">${L(c.m)}</p><p role="cell" data-h="${T('vs4')}">${L(c.a)}</p></div>`).join('');
  $('#feats').innerHTML = FEATURES.map(f => `<article class="feat"><h3>${svg(f.i)}${L(f.t)}</h3><ul>${f.l.map(x => `<li>${L(x)}</li>`).join('')}</ul></article>`).join('');
  $('#specs').innerHTML = SPECS.map(([a, b]) => `<div><dt>${L(a)}</dt><dd>${L(b)}</dd></div>`).join('');
  $('#views').innerHTML = VIEWS.map(v => `<figure><div class="vw"><img src="${base}vistas/${v.k}.webp" alt="Milo, ${L(v.t).toLowerCase()}" width="1100" height="1120" loading="lazy"><svg viewBox="-55 -98 110 112" aria-hidden="true">${v.dims.map(dim).join('')}</svg></div><figcaption>${L(v.t)}</figcaption></figure>`).join('');
  $('#qs').innerHTML = FAQ.map(f => `<details><summary>${L(f.q)}</summary><p>${L(f.a)}</p></details>`).join('');
  $('#say').textContent = L(FACES.find(f => f.k === pickedFace).s);
  tripEls = $$('#trip li'); stepEls = $$('#steps li'); progEls = $$('#prog i'); faceEls = $$('#faces canvas');
  $$('#faces button').forEach(b => b.onclick = () => {
    pickedFace = b.dataset.f; greet = 0;
    $$('#faces button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#say').textContent = L(FACES.find(f => f.k === pickedFace).s);
  });
  tagsEl.innerHTML = ['tapa_boton', 'placa', 'tapa_trasera', 'capsula_izq', 'cuello', 'base', 'placa_usb'].map(k => `<div data-t="${k}">${L(NAMES[k] || TAGS[k])}</div>`).join('');
  tagEls = $$('div', tagsEl);
}
const TAGS = {
  tapa_inferior_base: { es: 'Tapa con cinta adhesiva', en: 'Adhesive base plate' }, base: { es: 'Base de tela, imanes y pogo', en: 'Fabric base, magnets and pogo' },
  placa_usb: { es: 'Placa USB-C de paso', en: 'USB-C breakout board' }, cuello: { es: 'Cuello inclinado', en: 'Tilted neck' },
  capsula_der: { es: 'Cápsula con imán', en: 'Magnetic pod' }, tapa_trasera: { es: 'Tapa trasera', en: 'Back cover' },
  tapa_boton: { es: 'Botón naranja', en: 'Orange button' }, pulsador: { es: 'Pulsador táctil', en: 'Tactile switch' },
  placa: { es: 'Pantalla AMOLED, micros, IMU y GPS', en: 'AMOLED, mics, IMU and GPS' }, antena_gps: { es: 'Antena GPS', en: 'GPS antenna' },
  cable_usb: { es: 'Cable USB-C acodado', en: 'Right-angle USB-C cable' },
};
const NAMES = Object.assign({}, TAGS, {
  cabeza: { es: 'Cabeza', en: 'Head' }, aro_interior: { es: 'Aro interior', en: 'Inner ring' }, luz_base: TAGS.base,
  capsula_izq: TAGS.capsula_der, franja_izq: TAGS.capsula_der, franja_der: TAGS.capsula_der,
  oreja_izquierda: { es: 'Orejas', en: 'Ears' }, oreja_derecha: { es: 'Orejas', en: 'Ears' }, gorro: { es: 'Gorro', en: 'Hat' },
  imanes_cabeza: { es: 'Imanes de neodimio 6 × 2', en: 'Neodymium magnets 6 × 2' }, imanes_capsula_izq: { es: 'Imanes de neodimio 6 × 2', en: 'Neodymium magnets 6 × 2' }, imanes_capsula_der: { es: 'Imanes de neodimio 6 × 2', en: 'Neodymium magnets 6 × 2' },
  imanes_cuello: { es: 'Imanes de neodimio 10 × 3', en: 'Neodymium magnets 10 × 3' }, imanes_base: { es: 'Imanes de neodimio 10 × 3', en: 'Neodymium magnets 10 × 3' },
  pogo_macho: { es: 'Conector pogo magnético (macho)', en: 'Magnetic pogo connector (male)' }, pogo_hembra: { es: 'Conector pogo magnético (hembra)', en: 'Magnetic pogo connector (female)' },
  insertos: { es: 'Insertos M2 de latón', en: 'Brass M2 inserts' },
});
const tagsEl = $('#tags'); let tagEls = [];

/* ---------------- escena ---------------- */
const faceCanvas = document.createElement('canvas'); faceCanvas.width = faceCanvas.height = 512;
const fctx = faceCanvas.getContext('2d');
const lowPower = inlineNow() || (navigator.hardwareConcurrency || 8) <= 4;
const gl = $('#gl');
const stage = createStage(gl, faceCanvas, { lowPower });
let loaded = false, introT = 0;
stage.load(base + 'milo.glb').then(() => { loaded = true; introT = performance.now(); }).catch(e => console.error(e));

/* ---------------- puntero ---------------- */
const ptr = { x: innerWidth / 2, y: innerHeight / 2, has: false };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.has = true; }, { passive: true });
let drag = 0, dragV = 0, dragY = 0, dragYV = 0, dragging = false, lastX = 0, lastY = 0;
for (const el of $$('.scn .slot')) {
  el.addEventListener('pointerdown', e => { dragging = true; if (e.pointerType === 'mouse') document.body.classList.add('dragging'); lastX = e.clientX; lastY = e.clientY; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    drag += dx * .012; dragV = dx * .012;
    if (e.pointerType === 'mouse') { dragY = clamp(dragY + dy * .008, -.5, .9); dragYV = dy * .008; }
  });
  const stop = () => { dragging = false; document.body.classList.remove('dragging'); };
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
}

/* ---------------- scroll ---------------- */
let lenis = null;
if (!reduce && !inlineNow()) { lenis = new Lenis({ lerp: .14, smoothWheel: true }); }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
  e.preventDefault(); lenis ? lenis.scrollTo(el, { offset: id === '#hero' ? 0 : -64 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}));
function progressOf(el) { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); }

/* ---------------- dónde va Milo ----------------
   Cada sección .scn tiene un hueco (.slot). Milo se coloca en el hueco de la sección activa, de pie sobre su
   borde de abajo. Dos formas de pintarlo:
   - Escritorio: un canvas fijo a pantalla completa. Al cambiar de sección se desliza del hueco viejo al nuevo.
   - Móvil y pantallas táctiles: el scroll lo mueve el navegador sin esperar a JavaScript, y un canvas fijo iría
     siempre por detrás, a saltitos. Por eso cada hueco lleva su propio canvas 2D, que se mueve con la página.
   fit: milímetros de alto y de ancho que tienen que caber en el hueco. */
const SCN = $$('.scn').map(el => ({ el, m: el.dataset.m, slot: $('.slot', el) }));
const POSE = {
  hero: { ry: -.38, rx: .07, fit: [92, 74] }, que: { ry: .5, rx: .05, fit: [92, 74] }, viaje: { ry: -.42, rx: .05, fit: [92, 74] },
  hola: { ry: -.2, rx: .04, fit: [92, 74] }, dentro: { ry: -1.3, rx: .12, fit: [182, 128], center: true }, tuyo: { ry: .38, rx: .06, fit: [112, 78] },
  fin: { ry: -.3, rx: .06, fit: [92, 74] },
};
const FLOOR = 48; // del centro de giro al suelo, en mm
let active = SCN[0], shown = null; const off = { x: 0, y: 0, u: 1 };
function placeAt(s) {
  const r = s.slot.getBoundingClientRect(); if (!r.width || !r.height) return null;
  const p = POSE[s.m], u = Math.min(r.height / p.fit[0], r.width / p.fit[1]);
  return { x: r.left + r.width / 2, y: p.center ? r.top + r.height / 2 : r.bottom - FLOOR * u, u };
}

const PADX = 80, PADY = 56; // aire alrededor del hueco, para la sombra
let inline = null, bufW = 0, bufH = 0;
function setInline(on) {
  if (on === inline) return; inline = on; shown = null; bufW = bufH = 0;
  gl.style.display = on ? 'none' : '';
  for (const s of SCN) {
    s.cv?.remove(); s.cv = null;
    if (on) { s.cv = document.createElement('canvas'); s.cv.className = 'mv'; s.cv.setAttribute('aria-hidden', 'true'); s.ctx = s.cv.getContext('2d'); s.w = s.h = 0; s.state = stage.pose(); s.slot.append(s.cv); }
  }
  if (!on) stage.resize();
}
addEventListener('resize', () => { if (!inline) stage.resize(); });
// pinta el hueco de una sección; solo toca el tamaño del canvas si de verdad ha cambiado
function paintSlot(s, dt, S) {
  const r = s.slot.getBoundingClientRect(), p = POSE[s.m];
  const px = Math.round(clamp(Math.min(r.left, document.documentElement.clientWidth - r.right), 0, PADX)), w = Math.round(r.width) + px * 2, h = Math.round(r.height) + PADY * 2;
  if (w !== s.w || h !== s.h) {
    s.w = w; s.h = h; const pr = stage.pixelRatio;
    s.cv.width = Math.floor(w * pr); s.cv.height = Math.floor(h * pr);
    s.cv.style.cssText = `left:${-px}px;top:${-PADY}px;width:${w}px;height:${h}px`;
  }
  if (w > bufW || h > bufH) { bufW = Math.max(w, bufW); bufH = Math.max(h, bufH); stage.setBuffer(bufW, bufH); }
  const u = Math.min(r.height / p.fit[0], r.width / p.fit[1]);
  stage.frameTo(s.ctx, w, h, dt, { ...S, state: s.state, unit: u, cx: w / 2 + S.dx * u, cy: p.center ? h / 2 : h - PADY - FLOOR * u });
  s.cv.classList.add('on');
}

const acc = { orejas: false, gorro: false, capsulas: true };
const BARE = { orejas: false, gorro: false, capsulas: true }; // para el despiece
let accT = 0;
$$('#acc button').forEach(b => b.onclick = () => {
  const a = b.dataset.a; acc[a] = !acc[a];
  if (a === 'orejas' && acc.orejas) acc.gorro = false;
  if (a === 'gorro' && acc.gorro) acc.orejas = false;
  $$('#acc button').forEach(x => x.setAttribute('aria-pressed', acc[x.dataset.a]));
  accT = performance.now();
});

// saludo con el nombre
let greet = 0, gname = '';
$('#hf').addEventListener('submit', e => {
  e.preventDefault();
  gname = $('#nm').value.trim().slice(0, 14);
  if (!gname) { $('#nm').focus(); return; }
  greet = performance.now();
  $('#say').textContent = lang === 'en' ? `Hi, ${gname}. Shall we go for a drive?` : `Hola, ${gname}. ¿Nos vamos de viaje?`;
});

/* ---------------- formulario ---------------- */
const params = new URLSearchParams(location.search);
const refIn = (params.get('ref') || '').replace(/[^a-z0-9]/gi, '').slice(0, 12);
let myRef = ''; try { myRef = localStorage.getItem('milo-ref') || ''; } catch { }
if (!myRef) { myRef = Math.random().toString(36).slice(2, 8); try { localStorage.setItem('milo-ref', myRef); } catch { } }
function updateGo() {
  const one = $('input[name=t]:checked').value === '1';
  $('#go').textContent = one ? (lang === 'en' ? 'Reserve for €1' : 'Reservar por 1 €') : (lang === 'en' ? 'Notify me' : 'Avisarme gratis');
}
$$('input[name=t]').forEach(r => r.onchange = updateGo);
$('#f').addEventListener('submit', async e => {
  e.preventDefault();
  const em = $('#em').value.trim(), err = $('#err');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = lang === 'en' ? 'Check your email address.' : 'Revisa tu email.'; $('#em').focus(); return; }
  if (!$('#rg').checked) { err.textContent = lang === 'en' ? 'Please accept the privacy policy.' : 'Acepta la política de privacidad.'; return; }
  err.textContent = ''; $('#go').disabled = true;
  const paid = $('input[name=t]:checked').value === '1';
  if (CFG.brevo) {
    const fd = new FormData();
    fd.append('EMAIL', em); fd.append('OPT_IN', '1'); fd.append('email_address_check', ''); fd.append('locale', lang);
    fd.append('TIPO', paid ? 'reserva_1' : 'aviso'); fd.append('REF', myRef); if (refIn) fd.append('REF_DE', refIn);
    if (gname) fd.append('FIRSTNAME', gname);
    try { await fetch(CFG.brevo, { method: 'POST', body: fd, mode: 'no-cors' }); } catch { }
  }
  if (paid && CFG.stripe) {
    location.href = `${CFG.stripe}?prefilled_email=${encodeURIComponent(em)}&client_reference_id=${myRef}&locale=${lang}`;
    return;
  }
  $('#f').style.display = 'none'; $('#ok').style.display = 'block';
  $('#ref').value = location.origin + location.pathname + '?ref=' + myRef;
});
if (params.get('reserva') === 'ok') { $('#f').style.display = 'none'; $('#ok').style.display = 'block'; $('#ref').value = location.origin + location.pathname + '?ref=' + myRef; }
$('#cp').onclick = async () => { try { await navigator.clipboard.writeText($('#ref').value); $('#cp').textContent = T('sh4'); } catch { $('#ref').select(); } };

/* ---------------- bucle ---------------- */
const tagV = new Vector3(), tip = $('#tip'), okEl = $('#ok');
const visible = (el, m = 0) => { const r = el.getBoundingClientRect(); return r.bottom > -m && r.top < innerHeight + m && r.height > 0; };
// cara de Milo en cada sección
function faceOf(mode, exP, now, since) {
  switch (mode) {
    case 'hero': return since < .9 ? 'duerme' : since < 3.2 ? 'contento' : 'base';
    case 'que': return 'escucha';
    case 'viaje': return TRIP[tripI].f;
    case 'dentro': return exP > .9 ? 'contento' : exP > .62 ? 'sorpresa' : 'base';
    case 'hola': return greet && now - greet < 6000 ? 'saludo' : pickedFace;
    case 'tuyo': return accT && now - accT < 1600 ? 'sorpresa' : 'contento';
    default: return 'contento';
  }
}
// lo que necesita la escena en cada sección; dx = desplazamiento lateral en mm para centrar el despiece
function sceneOf(mode, exP, gx, gy) {
  const p = POSE[mode], d = mode === 'dentro', back = exP < .88 ? 1 : 1 - clamp((exP - .88) / .1);
  return { ry: p.ry + drag + gx * .24 + (d ? exP * .3 : 0), rx: p.rx + dragY + gy * .05, shrink: d ? 1.25 - .25 * clamp(exP / .34) * back : 1,
    dx: d ? -(narrowQ.matches ? 32 : 22) * clamp((exP - .5) / .14) * back : 0, explode: d ? exP : 0, exOn: d, acc: d ? BARE : acc, instant: reduce };
}
let last = performance.now(), tripI = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  lenis?.raf(now);
  setInline(inlineNow());
  const narrow = narrowQ.matches, mid = innerHeight * .5;

  // sección 3D activa: la que está más cerca del centro de la ventana
  let best = null, bd = Infinity;
  for (const s of SCN) { const r = s.el.getBoundingClientRect(), d = Math.max(r.top - mid, mid - r.bottom, 0); if (d < bd) { bd = d; best = s; } }
  const mode = best.m, on = visible(best.el);
  $('#top').classList.toggle('on', scrollY > 10);

  // viaje: parada activa y línea de carretera
  if (visible($('#viaje'))) {
    tripI = 0; tripEls.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .55) tripI = i; });
    tripEls.forEach((e, i) => e.classList.toggle('on', i === tripI));
    const r = $('#stops').getBoundingClientRect();
    $('#line').style.clipPath = `inset(0 0 ${(100 - clamp((innerHeight * .55 - r.top) / r.height) * 100).toFixed(1)}% 0)`;
    if (narrow) tripEls.forEach((e, i) => { const c = $('canvas', e); if (visible(c)) drawFace(c.getContext('2d'), 168, TRIP[i].f, t); });
  }

  // despiece
  const exP = progressOf($('#dentro'));
  const si = STEP_AT.reduce((a, s, i) => exP >= s ? i : a, 0);
  stepEls.forEach((e, i) => e.classList.toggle('on', i === si));
  progEls.forEach((e, i) => e.classList.toggle('on', i <= si));
  $('.hov').classList.toggle('on', exP > .08 && exP < .9);

  if (visible($('#faces'))) faceEls.forEach((c, i) => drawFace(c.getContext('2d'), 168, FACES[i].k, t + i));
  if (okEl.style.display === 'block') drawFace($('#okf').getContext('2d'), 240, 'contento', t);

  const keep = mode === 'dentro' ? 1 : .985; // desmontado, el giro se queda donde lo dejes
  if (!dragging) { drag += dragV; dragV *= .92; dragY += dragYV; dragYV *= .92; drag *= keep; dragY = clamp(dragY * keep, -.5, .9); }
  const since = loaded ? (now - introT) / 1000 : 0, hi = lang === 'en' ? `Hi, ${gname}!` : `¡Hola, ${gname}!`;

  // móvil: cada hueco a la vista se pinta en su propio canvas
  if (inline) {
    if (loaded) for (const s of SCN) if (visible(s.slot, 120)) {
      drawFace(fctx, 512, faceOf(s.m, exP, now, since), t, { text: hi, ...(s.m === 'viaje' ? { gx: -.5, gy: .1 } : {}) });
      paintSlot(s, dt, sceneOf(s.m, exP, 0, 0));
    }
    tagEls.forEach(d => { d.style.opacity = 0; }); return;
  }

  // hueco y desplazamiento entre huecos
  const pos = on ? placeAt(best) : null;
  gl.classList.toggle('on', loaded && !!pos);
  if (!pos) { shown = null; tagEls.forEach(d => { d.style.opacity = 0; }); tip.classList.remove('on'); return; }
  if (best !== active || !shown) {
    if (shown && !reduce) { off.x = shown.x - pos.x; off.y = shown.y - pos.y; off.u = shown.u / pos.u; } else { off.x = off.y = 0; off.u = 1; }
    active = best;
  }
  const fade = Math.pow(.004, dt); off.x *= fade; off.y *= fade; off.u = 1 + (off.u - 1) * fade;
  shown = { x: pos.x + off.x, y: pos.y + off.y, u: pos.u * off.u };

  const follow = ptr.has && mode !== 'dentro' && mode !== 'viaje';
  const gx = follow ? clamp((ptr.x - shown.x) / innerWidth * 2.2, -1, 1) : 0, gy = follow ? clamp((ptr.y - shown.y) / innerHeight * 2, -1, 1) : 0;
  drawFace(fctx, 512, faceOf(mode, exP, now, since), t, { text: hi, ...(mode === 'viaje' ? { gx: -.5, gy: .1 } : { gx, gy: gy * .8 }) });
  const S = sceneOf(mode, exP, gx, gy);
  stage.frame(dt, { ...S, cx: shown.x + S.dx * shown.u, cy: shown.y, unit: shown.u });

  // etiquetas y nombre de la pieza en el despiece
  const showTags = mode === 'dentro' && exP > .76 && exP < .9;
  tagEls.forEach(d => {
    const ok = showTags && stage.project(d.dataset.t, tagV);
    d.style.opacity = ok ? 1 : 0;
    if (ok) { d.style.left = ((tagV.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - tagV.y) / 2 * innerHeight) + 'px'; }
  });
  if (mode === 'dentro' && ptr.has && !showTags && !dragging) {
    const n = stage.pick(ptr.x, ptr.y); stage.setHover(n);
    if (n && NAMES[n]) { tip.textContent = L(NAMES[n]); tip.style.left = ptr.x + 'px'; tip.style.top = ptr.y + 'px'; tip.classList.add('on'); } else tip.classList.remove('on');
  } else { stage.setHover(null); tip.classList.remove('on'); }
}

/* ---------------- arranque ---------------- */
let saved = ''; try { saved = localStorage.getItem('milo-lang') || ''; } catch { }
setLang(saved || ((navigator.language || 'es').startsWith('en') ? 'en' : 'es'));
requestAnimationFrame(loop);
