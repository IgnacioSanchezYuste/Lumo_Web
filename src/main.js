import { Vector3 } from 'three';
import './style.css';
import Lenis from 'lenis';
import { svg, STEPS, STEP_AT, FACES, APPS, FAQ, EN, TRIP } from './content.js';
import { drawFace } from './faces.js';
import { createStage } from './scene.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrowQ = matchMedia('(max-width: 860px)');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Configuración del despliegue (ver README): si faltan, el formulario funciona en modo demo
const CFG = {
  brevo: import.meta.env.VITE_BREVO_FORM_URL || '',
  stripe: import.meta.env.VITE_STRIPE_LINK || '',
};

/* ---------------- idioma ---------------- */
let lang = 'es';
const L = o => (o && (o[lang] ?? o.es)) || '';
const ES = {}; $$('[data-i]').forEach(e => { ES[e.dataset.i] ??= e.innerHTML; });
const ES_EXTRA = { you: 'Tú', hi3: 'Tu nombre', sh4: 'Copiado' };
const T = k => lang === 'en' ? (EN[k] ?? ES[k] ?? ES_EXTRA[k]) : (ES[k] ?? ES_EXTRA[k]);

function setLang(l) {
  lang = l; document.documentElement.lang = l;
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  $$('[data-i]').forEach(e => { const v = T(e.dataset.i); if (v) e.innerHTML = v; });
  $('#em').placeholder = l === 'en' ? 'you@email.com' : 'tu@email.com';
  $('#nm').placeholder = T('hi3');
  renderDynamic(); updateGo(); lastTrip = -2;
  try { localStorage.setItem('milo-lang', l); } catch { }
}
$$('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.l));

/* ---------------- contenido dinámico ---------------- */
let pickedFace = 'base';
function renderDynamic() {
  $('#prog').innerHTML = STEPS.map(() => '<i></i>').join('');
  $('#steps').innerHTML = STEPS.map(s => `<li><b>${L(s.t)}</b><span>${L(s.d)}</span></li>`).join('');
  $('#faces').innerHTML = FACES.map(f => `<button data-f="${f.k}" aria-pressed="${f.k === pickedFace}"><canvas width="168" height="168"></canvas>${L(f.n)}</button>`).join('');
  $('#apps').innerHTML = APPS.map(a => `<div class="app">${svg(a.i)}<b>${a.t}</b><small>${L(a.d)}</small></div>`).join('');
  $('#qs').innerHTML = FAQ.map(f => `<details><summary>${L(f.q)}</summary><p>${L(f.a)}</p></details>`).join('');
  $('#say').textContent = L(FACES.find(f => f.k === pickedFace).s);
  $$('#faces button').forEach(b => b.onclick = () => {
    pickedFace = b.dataset.f; greet = 0;
    $$('#faces button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#say').textContent = L(FACES.find(f => f.k === pickedFace).s);
  });
  tagsEl.innerHTML = Object.keys(TAGS).map(k => `<div data-t="${k}">${esc(L(TAGS[k]))}</div>`).join('');
}
const TAGS = {
  tapa_inferior_base: { es: 'Tapa con cinta adhesiva', en: 'Adhesive base plate' }, base: { es: 'Base con imán y USB-C', en: 'Magnetic base, USB-C' },
  cuello: { es: 'Cuello inclinado', en: 'Tilted neck' }, capsula_der: { es: 'Cápsula con imán', en: 'Magnetic pod' },
  tapa_trasera: { es: 'Tapa trasera y rejilla', en: 'Back cover and grille' }, tapa_boton: { es: 'Botón', en: 'Button' },
  placa: { es: 'Pantalla AMOLED, micros y GPS', en: 'AMOLED, mics and GPS' },
};
const NAMES = Object.assign({}, TAGS, {
  cabeza: { es: 'Cabeza', en: 'Head' }, aro_interior: { es: 'Aro interior', en: 'Inner ring' }, luz_base: { es: 'Luz naranja', en: 'Orange light' },
  capsula_izq: TAGS.capsula_der, franja_izq: { es: 'Franja naranja', en: 'Orange stripe' }, franja_der: { es: 'Franja naranja', en: 'Orange stripe' },
  altavoz: { es: 'Altavoz', en: 'Speaker' }, oreja_izquierda: { es: 'Orejas', en: 'Ears' }, oreja_derecha: { es: 'Orejas', en: 'Ears' }, gorro: { es: 'Gorro', en: 'Hat' },
});
const tagsEl = $('#tags');

/* ---------------- escena ---------------- */
const faceCanvas = document.createElement('canvas'); faceCanvas.width = faceCanvas.height = 512;
const fctx = faceCanvas.getContext('2d');
const lowPower = narrowQ.matches || (navigator.hardwareConcurrency || 8) <= 4;
const stage = createStage($('#gl'), faceCanvas, { lowPower });
const lfc = $('#lfc').getContext('2d');
let loaded = false, introT = 0;
const base = import.meta.env.BASE_URL;
stage.load(base + 'milo.glb', p => { $('#lbar').style.width = (p * 100).toFixed(0) + '%'; })
  .then(() => { $('#lbar').style.width = '100%'; setTimeout(() => { $('#loader').classList.add('done'); loaded = true; introT = performance.now(); }, 350); })
  .catch(e => { console.error(e); $('#loader').classList.add('done'); });

/* ---------------- entrada del puntero ---------------- */
const ptr = { x: innerWidth / 2, y: innerHeight / 2, has: false };
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.has = true; }, { passive: true });
let drag = 0, dragV = 0, dragging = false, lastX = 0;
const hero = $('#hero');
hero.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; dragging = true; lastX = e.clientX; hero.setPointerCapture(e.pointerId); });
hero.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; drag += dx * .012; dragV = dx * .012; });
const endDrag = () => { dragging = false; };
hero.addEventListener('pointerup', endDrag); hero.addEventListener('pointercancel', endDrag);

/* ---------------- scroll ---------------- */
let lenis = null;
if (!reduce) { lenis = new Lenis({ lerp: .1, smoothWheel: true }); }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
  e.preventDefault(); lenis ? lenis.scrollTo(el, { offset: id === '#precio' || id === '#hola' ? -70 : 0 }) : el.scrollIntoView();
}));

const secs = $$('main section');
let mode = 'hero', tripP = 0, exP = 0;
function progressOf(el) { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); }

let lastTrip = -2;
function renderTrip(p) {
  let n = -1; TRIP.forEach((m, i) => { if (p >= m.at) n = i; });
  if (n === lastTrip) return n; lastTrip = n;
  const show = TRIP.slice(Math.max(0, n - 4), n + 1);
  $('#chat').innerHTML = show.map((m, i) => {
    const who = m.who === 'milo' ? 'Milo' : m.who === 'you' ? T('you') : m.from;
    return `<div class="msg ${m.who}${m.warn ? ' warn' : ''}${i < show.length - 2 ? ' old' : ''}"><small>${esc(who)} · ${m.h}</small>${esc(L(m.q))}</div>`;
  }).join('');
  return n;
}

const STATES = {
  hero: { x: .2, y: -.01, s: 1, ry: -.35, rx: .08 },
  que: { x: .28, y: 0, s: .82, ry: .5, rx: .05 },
  viaje: { x: .3, y: -.1, s: .62, ry: -.45, rx: .02 },
  dentro: { x: .13, y: -.06, s: .82, ry: -1.1, rx: .18 },
  hola: { x: .22, y: 0, s: 1, ry: -.2, rx: .03 },
  tuyo: { x: .22, y: 0, s: 1, ry: .6, rx: .05 },
  fin: { x: 0, y: .1, s: .7, ry: 0, rx: .05 },
  off: { x: .45, y: -.3, s: .5, ry: 1.2, rx: 0 },
};
const MOBILE = {
  hero: { x: 0, y: .2, s: .62 }, que: { x: 0, y: .25, s: .5 }, viaje: { x: .24, y: .27, s: .3 }, dentro: { x: 0, y: .2, s: .5 },
  hola: { x: .3, y: .9, s: .3 }, tuyo: { x: 0, y: .27, s: .46 }, fin: { x: 0, y: .21, s: .34 }, off: { x: 0, y: .5, s: .4 },
};

const acc = { orejas: false, gorro: false, capsulas: true };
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
const tagV = new Vector3();
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  lenis?.raf(now);
  const narrow = narrowQ.matches;

  // sección activa
  const mid = innerHeight * .5;
  for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { mode = s.dataset.m; break; } }
  $('#top').classList.toggle('on', scrollY > 40);
  const pr = $('#precio').getBoundingClientRect();
  $('#sticky').classList.toggle('on', scrollY > innerHeight * .8 && !(pr.top < innerHeight && pr.bottom > 0));

  // frases grandes
  const q = $('#que').getBoundingClientRect(); const qp = (innerHeight * .8 - q.top) / (q.height * .55);
  $$('#bigs span').forEach((e, i) => e.classList.toggle('on', qp > i / 3));

  // viaje
  tripP = progressOf($('#viaje'));
  const ti = renderTrip(tripP);
  const cur = TRIP[Math.max(0, ti)], nxt = TRIP[Math.min(TRIP.length - 1, ti + 1)];
  const seg = nxt === cur ? 1 : clamp((tripP - cur.at) / (nxt.at - cur.at));
  const v = ti < 0 ? 0 : Math.round(cur.v + (nxt.v - cur.v) * seg), km = ti < 0 ? 0 : (cur.km + (nxt.km - cur.km) * seg);
  $('#spd').textContent = v; $('#kmv').textContent = km.toFixed(0); $('#clock').textContent = ti < 0 ? '19:02' : cur.h;
  const warn = mode === 'viaje' && ti >= 0 && !!cur.warn && seg < .85;
  $('.spd').classList.toggle('warn', warn && v > 90);
  $('#vig').classList.toggle('on', warn);

  // despiece
  exP = progressOf($('#dentro'));
  const si = STEP_AT.reduce((a, s, i) => exP >= s ? i : a, 0);
  $$('#steps li').forEach((e, i) => e.classList.toggle('on', i === si && mode === 'dentro'));
  $$('#prog i').forEach((e, i) => e.classList.toggle('on', i <= si));
  $('.hov').classList.toggle('on', mode === 'dentro' && exP > .3 && exP < .88);

  // kickstarter
  if ($('#ks').getBoundingClientRect().top < innerHeight * .8) $('#goal').style.width = '6%';

  // estado de Milo
  const st = { ...STATES[mode] || STATES.off, ...(narrow ? MOBILE[mode] || MOBILE.off : {}) };
  if (!dragging) { drag += dragV; dragV *= .92; drag *= mode === 'hero' ? .985 : .9; }
  const gx = ptr.has ? (ptr.x / innerWidth - (.5 + st.x)) * 2.2 : Math.sin(t * .4) * .3;
  const gy = ptr.has ? (ptr.y / innerHeight - (.45 - st.y)) * 2.2 : 0;
  const follow = ['hero', 'hola', 'tuyo', 'que', 'fin'].includes(mode) && !narrow;
  let ry = st.ry + drag + (follow ? clamp(gx, -1, 1) * .28 : 0) + (mode === 'dentro' ? exP * .35 : 0) + (mode === 'tuyo' && !reduce ? Math.sin(t * .5) * .35 : 0);
  let rx = st.rx + (follow ? clamp(gy, -1, 1) * .1 : 0);
  const shrink = mode === 'dentro' ? 1 - .36 * clamp(exP / .62) * (exP < .88 ? 1 : 1 - clamp((exP - .88) / .1)) : 1;
  const since = loaded ? (now - introT) / 1000 : 0;
  if (!loaded) ry = -2.6;

  // cara
  let f = 'base', fo = { gx: follow ? gx : 0, gy: follow ? gy * .8 : 0 };
  if (mode === 'hero') f = since < 1.6 ? 'duerme' : since < 2.6 ? 'sorpresa' : since < 4.2 ? 'contento' : 'base';
  if (mode === 'que') f = ['habla', 'aviso', 'contento'][clamp($$('#bigs span.on').length - 1, 0, 2)];
  if (mode === 'viaje') { f = ti < 0 ? 'contento' : cur.f; fo = { gx: -.6, gy: .1 }; }
  if (mode === 'dentro') f = exP > .9 ? 'contento' : exP > .62 ? 'sorpresa' : 'base';
  if (mode === 'hola') f = greet && now - greet < 6000 ? 'saludo' : pickedFace;
  if (mode === 'tuyo') f = accT && now - accT < 2200 ? 'sorpresa' : 'contento';
  if (mode === 'fin') f = 'contento';
  const hiTxt = lang === 'en' ? `Hi, ${gname}!` : `¡Hola, ${gname}!`;
  drawFace(fctx, 512, f, t, { ...fo, text: hiTxt });
  if (loaded && since < 1.2) { fctx.fillStyle = `rgba(11,13,16,${1 - clamp(since / 1.1)})`; fctx.fillRect(0, 0, 512, 512); }

  stage.frame(dt, t, {
    x: st.x, y: st.y, s: st.s * shrink, ry, rx, bob: !reduce && mode !== 'dentro',
    explode: mode === 'dentro' ? exP : 0, exOn: mode === 'dentro',
    road: mode === 'viaje' ? 1 : 0, speed: mode === 'viaje' ? Math.max(v, ti < 0 ? 0 : 8) : 0, warn,
    acc, glow: loaded ? clamp((since - .2) / .8) : 0, instant: reduce,
  });

  // etiquetas y hover del despiece
  const showTags = mode === 'dentro' && exP > .76 && exP < .9;
  if (tagV) $$('#tags div').forEach(d => {
    const ok = stage.project(d.dataset.t, tagV);
    d.style.left = ((tagV.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - tagV.y) / 2 * innerHeight) + 'px';
    d.style.opacity = showTags && ok ? 1 : 0;
  });
  const tip = $('#tip');
  if (mode === 'dentro' && ptr.has && !narrow && !showTags) {
    const n = stage.pick(ptr.x, ptr.y); stage.setHover(n);
    if (n && NAMES[n]) { tip.textContent = L(NAMES[n]); tip.style.left = ptr.x + 'px'; tip.style.top = ptr.y + 'px'; tip.classList.add('on'); } else tip.classList.remove('on');
  } else { stage.setHover(null); tip.classList.remove('on'); }

  // cara del cargador, miniaturas y "ok"
  if (!loaded) drawFace(lfc, 200, 'piensa', t);
  if (mode === 'hola') $$('#faces canvas').forEach((c, i) => drawFace(c.getContext('2d'), 168, FACES[i].k, t + i));
  if ($('#ok').style.display === 'block') drawFace($('#okf').getContext('2d'), 240, 'contento', t);
}

/* ---------------- arranque ---------------- */
renderDynamic();
let saved = ''; try { saved = localStorage.getItem('milo-lang') || ''; } catch { }
setLang(saved || ((navigator.language || 'es').startsWith('en') ? 'en' : 'es'));
requestAnimationFrame(loop);
