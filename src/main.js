import { controls, companion } from './motion.js'
import { renderDimensions } from './dimensions.js'
import { drawFace } from './faces.js'
import {
  names,
  pitch,
  trip,
  media,
  faces,
  responses,
  extras,
  specs,
  steps,
  stepAt,
  plans,
  faq,
} from './content.js'
import { mountCart, publicLink, models } from './reservation.js'

const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)]
let lang = 'es',
  id = 'milo',
  face = 'base',
  accessory = 'none',
  current = 0
try {
  lang = localStorage.getItem('milo.lang') === 'en' ? 'en' : 'es'
} catch {}
const t = (pair) => pair[Number(lang === 'en')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const reservation = mountCart(names, t)
id = reservation.initial
const points = [0, 0.35, 0.47, 0.6, 0.82, 1]
let greetingUntil = 0,
  reactionUntil = 0,
  tick
const inside = $('#dentro'),
  pin = $('.pin')
let manual = 0,
  stage,
  frame,
  previousStep
const schedule = () => {
  if (!frame) frame = requestAnimationFrame(paint)
}
const pressed = (button, on) => button.setAttribute('aria-pressed', String(on))
function options(parent, items, key) {
  $(parent).innerHTML = Object.keys(items)
    .map((k) => '<button data-' + key + '="' + k + '"></button>')
    .join('')
}
for (const el of all('.switch'))
  el.innerHTML = models.map((k) => '<button data-model="' + k + '"></button>').join('')
for (const el of all('.slot[id]')) {
  el.innerHTML = '<img loading="lazy" alt=""><canvas aria-hidden="true"></canvas>'
  el.tabIndex = 0
}
const motion = controls(all('.slot'), schedule, reduced)
const follow = companion($('#dock'), all('.slot[id]'), schedule, reduced)
options('#faces', faces, 'face')
for (const b of all('[data-face]'))
  b.innerHTML = '<canvas aria-hidden="true" width="116" height="116"></canvas><span></span>'

options('#extras', extras, 'extra')
options('#media', Object.fromEntries(media), 'media')
$('#trip').innerHTML = trip.map(([time]) => '<li><time>' + time + '</time><h3></h3><p></p></li>').join('')
$('#questions').innerHTML = faq.map(() => '<details><summary></summary><p></p></details>').join('')
function showMedia(index) {
  current = index
  const [file, , caption] = media[index]
  const screen = $('#screen')
  if (screen.dataset.file !== file) {
    screen.dataset.file = file
    screen.innerHTML =
      file === 'mapa'
        ? '<video width="540" height="1110" poster="./app/ambos.webp" controls playsinline preload="none" src="./app/mapa.mp4"></video>'
        : '<img loading="lazy" width="720" height="1480" src="./app/' + file + '.webp" alt="">'
  }
  const el = screen.firstChild
  if (file === 'mapa') el.setAttribute('aria-label', t(caption))
  else el.alt = t(caption)
  $('figcaption').textContent = t(caption)
  all('[data-media]').forEach((b, i) => pressed(b, i === index))
}
function select(model) {
  id = model
  reservation.select(id)
  for (const button of all('[data-model]')) {
    pressed(button, button.dataset.model === id)
    if (button.closest('.switch')) button.textContent = t(names[button.dataset.model])
  }
  $('#pitch').textContent = t(pitch[id])
  renderDimensions(id, t)
  $('#spec').textContent = t(specs[id])
  $('#dock').setAttribute('aria-label', t(['Saludar a ', 'Say hello to ']) + t(names[id]))
  $('#extras').hidden = id !== 'milo' || !$('#hello').classList.contains('ready')
  const end = $('#trip li:last-child p')
  const endings = [
    ['Milo se queda sobre su base.', 'Milo stays on its base.'],
    [
      'Retiras el Portátil y la base queda en el salpicadero.',
      'Lift off the Portable and leave its base on the dashboard.',
    ],
  ]
  end.replaceChildren(
    ...endings.map((copy, i) => {
      const span = document.createElement('span')
      span.textContent = t(trip[3][3]) + ' ' + t(copy)
      span.style.visibility = id === models[i] ? 'visible' : 'hidden'
      return span
    }),
  )
  previousStep = null
  paint()
}
function language(value) {
  const keep =
    inside.getBoundingClientRect().top <= 0 &&
    inside.getBoundingClientRect().bottom >= innerHeight &&
    !reduced.matches
  const progress = getProgress()
  lang = value
  try {
    localStorage.setItem('milo.lang', lang)
  } catch {}
  document.documentElement.lang = lang
  document.title = t([
    'Milo y Milo Portátil · Tú conduces. Milo va contigo.',
    'Milo and Milo Portable · You drive. Milo rides with you.',
  ])
  $('meta[property="og:title"]').content = document.title
  for (const el of all('meta[name=description],meta[property="og:description"]'))
    el.content = t([
      'Reserva por 1 € por unidad. Precio final pendiente. La reserva no activa una suscripción.',
      'Reserve for €1 per unit. Final price pending. No subscription starts with your reservation.',
    ])
  for (const el of all('[data-en]')) {
    el.dataset.es ??= el.textContent
    el.textContent = el.dataset[lang]
  }
  for (const b of all('[data-lang]')) pressed(b, b.dataset.lang === lang)
  for (const [selector, labels] of Object.entries({
    '#prev': ['Paso anterior', 'Previous step'],
    '#next': ['Paso siguiente', 'Next step'],
    '#rotate': ['Girar', 'Rotate'],
    progress: ['Despiece', 'Exploded view'],
    '.slot[id]': [
      'Gira con las cuatro flechas. Inicio para centrar.',
      'Rotate with the arrow keys. Press Home to reset.',
    ],
    '[data-tilt="-1"]': ['Ver desde abajo', 'View from below'],
    '[data-tilt="1"]': ['Ver desde arriba', 'View from above'],
  })) {
    for (const el of all(selector)) el.setAttribute('aria-label', t(labels))
  }
  all('#trip li').forEach((el, i) => {
    el.querySelector('h3').textContent = t(trip[i][2])
    el.querySelector('p').textContent = t(trip[i][3])
  })
  all('[data-face]').forEach((b) => (b.querySelector('span').textContent = t(faces[b.dataset.face])))
  all('[data-extra]').forEach((b) => (b.textContent = t(extras[b.dataset.extra])))
  all('[data-media]').forEach((b, i) => (b.textContent = t(media[i][1])))
  showMedia(current)
  $('#plans').innerHTML = plans
    .map(
      ([title, desc, price]) =>
        '<div><h3>' + t(title) + '</h3><span>' + t(desc) + '</span><b>' + t(price) + '</b></div>',
    )
    .join('')
  all('details').forEach((el, i) => {
    el.querySelector('summary').textContent = t(faq[i][0])
    el.querySelector('p').textContent = t(faq[i][1])
  })
  const legal = [
    [import.meta.env.VITE_LEGAL_URL, 'Aviso legal', 'Legal notice'],
    [import.meta.env.VITE_PRIVACY_URL, 'Privacidad', 'Privacy'],
    [import.meta.env.VITE_COOKIES_URL, 'Cookies', 'Cookies'],
    [import.meta.env.VITE_CONTACT_URL, 'Contacto', 'Contact'],
    [import.meta.env.VITE_TERMS_URL, 'Condiciones de reserva', 'Reservation terms'],
  ]
  $('#links').replaceChildren()
  for (const [raw, ...label] of legal) {
    const href = publicLink(raw)
    if (href) $('#links').append(Object.assign(document.createElement('a'), { href, textContent: t(label) }))
  }
  select(id)
  if (keep) scrollTo(0, inside.offsetTop + progress * (inside.offsetHeight - pin.offsetHeight))
}
function move(direction) {
  const progress = getProgress()
  const next = (direction > 0 ? points : [...points].reverse()).find(
    (x) => (x - progress) * direction > 0.003,
  )
  if (next === undefined) return
  manual = next
  if (!reduced.matches) scrollTo(0, inside.offsetTop + next * (inside.offsetHeight - pin.offsetHeight))
  schedule()
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button) return
  const d = button.dataset
  if (d.lang) language(d.lang)
  if (d.model) select(d.model)
  if (d.face) {
    face = d.face
    greetingUntil = reactionUntil = 0
  }
  if (d.extra) {
    accessory = d.extra
    greetingUntil = 0
    reactionUntil = performance.now() + 900
  }
  if (button.id === 'sayHi') greet()
  if (d.tilt || d.reset)
    motion.adjust(button.closest('#hola') ? $('#hello') : $('#exploded'), d.tilt || 'reset')
  if (d.media) showMedia(media.findIndex(([file]) => file === d.media))
  if (button.id === 'rotate') motion.adjust($('#exploded'), 'rotate')
  if (button.id === 'next' || button.id === 'prev') move(button.id === 'next' ? 1 : -1)
  schedule()
})
function greet() {
  greetingUntil = $('#name').value.trim() ? performance.now() + 6000 : 0
  if (!greetingUntil) $('#name').focus()
  schedule()
}
$('#name').onkeydown = (e) => {
  if (e.key === 'Enter') greet()
}
$('#name').oninput = greet
function getProgress() {
  return reduced.matches
    ? manual
    : Math.min(1, Math.max(0, -inside.getBoundingClientRect().top / (inside.offsetHeight - pin.offsetHeight)))
}
const tags = {
  milo: ['cabeza_delantera', 'placa', 'antena', 'base'],
  portatil: ['carcasa', 'placa', 'anillo', 'base'],
}
const labels = {
  cabeza_delantera: ['Frente', 'Front'],
  carcasa: ['Carcasa', 'Shell'],
  placa: ['Placa', 'Board'],
  antena: ['Antena', 'Antenna'],
  anillo: ['Anillo', 'Ring'],
  base: ['Base', 'Base'],
}
function paintSlot(slot, state, view) {
  const img = slot.querySelector('img'),
    canvas = slot.querySelector('canvas')
  if (state.id === 'milo' && view === 'montado') view = 'frente'
  const url = './vistas/' + state.id + '-' + view + '.webp'
  if (slot.id && img.getAttribute('src') !== url) img.src = url
  const r = slot.getBoundingClientRect()
  if (r.bottom < 0 || r.top > innerHeight) return
  Object.assign(state, motion.state(slot))
  const key = JSON.stringify([state, r.width, r.height, lang])
  if (canvas.dataset.key === key) return
  let project
  try {
    project = stage?.paint(canvas, state)
  } catch {
    stage = null
  }
  slot.classList.toggle('ready', !!project)
  if (slot.id === 'hello') $('#extras').hidden = id !== 'milo' || !project
  if (!project) {
    slot.querySelectorAll('.tag').forEach((el) => el.remove())
    delete canvas.dataset.key
    if (slot.id === 'hello') {
      canvas.width = canvas.height = 420
      drawFace(canvas.getContext('2d'), 420, state.face, state.time, state)
    }
    return
  }
  canvas.dataset.key = key
  if (!state.inside) return
  slot.querySelectorAll('.tag').forEach((el) => el.remove())
  if (state.progress >= 0.76 && state.progress < 0.88) {
    const positions = tags[id].map((name) => [name, ...project(name)]).sort((a, b) => a[1] - b[1])
    const placed = []
    positions.forEach(([name, x, y], i) => {
      const el = document.createElement('span')
      el.className = 'tag'
      el.textContent = t(labels[name])
      el.style.left = Math.max(11, Math.min(89, x)) + '%'
      el.style.top = Math.max(5, Math.min(94, y + (name === 'base' ? 0 : i % 2 ? 17 : -17))) + '%'
      slot.append(el)
      for (let attempt = 0; attempt < 5; attempt++) {
        const box = el.getBoundingClientRect()
        if (
          !placed.some(
            (b) =>
              box.left < b.right + 3 &&
              box.right > b.left - 3 &&
              box.top < b.bottom + 3 &&
              box.bottom > b.top - 3,
          )
        )
          break
        el.style.top = 10 + attempt * 19 + '%'
      }
      placed.push(el.getBoundingClientRect())
    })
  }
}
function paint(now = performance.now()) {
  clearTimeout(tick)
  cancelAnimationFrame(frame)
  frame = 0
  motion.advance(now)
  const p = getProgress()
  let index = stepAt.filter((x) => x <= p + 0.0004).length - 1
  if (index !== previousStep) {
    const [title, copy] = steps[id][index]
    $('#step').innerHTML = '<h2>' + t(title) + '</h2><p>' + t(copy) + '</p>'
    previousStep = index
  }
  $('progress').value = p
  $('#prev').disabled = p < 0.003
  $('#next').disabled = p > 0.997
  const stops = all('#trip li')
  let stop = 0
  stops.forEach((el, i) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.54) stop = i
  })
  stops.forEach((el, i) => el.classList.toggle('active', i === stop))
  const lift =
    id === 'portatil'
      ? reduced.matches
        ? Number(stop === 3)
        : Math.min(1, Math.max(0, (innerHeight * 0.55 - stops[3].getBoundingClientRect().top) / 110))
      : 0
  const text = now < greetingUntil ? $('#name').value.trim() : ''
  const reply = text
    ? t(['¡Hola, ' + text + '! ¿Nos vamos de viaje?', 'Hi, ' + text + '! Shall we go for a drive?'])
    : t(responses[face])
  if ($('#reply').textContent !== reply) $('#reply').textContent = reply
  const portrait = $('#hello')
  const preview = $('#faces').getBoundingClientRect()
  const big = portrait.getBoundingClientRect()
  const smallVisible = preview.bottom > 0 && preview.top < innerHeight
  const portraitVisible = big.bottom > 0 && big.top < innerHeight
  const animate = !reduced.matches && !document.hidden
  const time = animate ? Math.floor(now / 60) * 0.06 + 1 : 1
  const expression = text ? 'saludo' : now < reactionUntil ? 'sorpresa' : face
  all('[data-face]').forEach((b, i) => {
    pressed(b, b.dataset.face === expression)
    if (smallVisible) {
      const ctx = b.querySelector('canvas').getContext('2d')
      drawFace(ctx, 116, b.dataset.face, animate ? time + i * 0.37 : 1)
    }
  })
  all('[data-extra]').forEach((b) => pressed(b, b.dataset.extra === accessory))
  const outfit = id === 'milo' && accessory !== 'none' ? accessory : ''
  for (const model of models) {
    const hero = $('.pair [data-model=' + model + '] .slot')
    paintSlot(
      hero,
      { id: model, lift: Number(model === 'portatil'), accessory: model === id ? outfit : '' },
      'frente',
    )
  }
  paintSlot($('#road'), { id, lift, face: trip[stop][1], accessory: outfit }, lift ? 'frente' : 'montado')
  paintSlot(portrait, { id, face: expression, time, text, accessory: outfit }, 'montado')
  paintSlot(
    $('#exploded'),
    { id, inside: true, progress: p, face: p > 0.9 ? 'contento' : p > 0.62 ? 'sorpresa' : 'base' },
    p > 0.37 && p < 0.94 ? 'abierto' : 'montado',
  )
  const dock = $('#dock')
  paintSlot(dock, { id, accessory: outfit, face: 'base', docked: true }, 'montado')
  follow($('.pair [data-model=' + id + '] .slot'), now)
  if (animate && (portraitVisible || smallVisible)) tick = setTimeout(schedule, 55)
  else if (text || expression !== face)
    tick = setTimeout(schedule, Math.max(1, Math.max(greetingUntil, reactionUntil) - now + 1))
}
document.addEventListener('visibilitychange', schedule)
language(lang)
addEventListener('scroll', schedule, { passive: true })
addEventListener('resize', schedule)
reduced.addEventListener('change', schedule)
document.fonts.ready.then(schedule)
if (!navigator.connection?.saveData && window.WebGL2RenderingContext) {
  import('./scene.js')
    .then(async (module) => {
      stage = module.createStage(() => {
        stage = null
        all('.slot canvas,#dock canvas').forEach((canvas) => {
          delete canvas.dataset.key
          canvas.parentNode.classList.remove('ready')
        })
        schedule()
      })
      await Promise.allSettled(
        models.map(async (model) => {
          await stage.load(model)
          schedule()
        }),
      )
    })
    .catch(() => {})
}
