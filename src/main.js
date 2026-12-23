import { mountShowcase } from './showcase.js'
import { controls } from './motion.js'
import { renderDimensions, renderScale } from './dimensions.js'
import { drawFace } from './faces.js'
import { drawCabin, drawRoad } from './cabin.js'
import {
  names,
  greeting,
  heard,
  asks,
  extras,
  trip,
  endings,
  alerts,
  compare,
  steps,
  plans,
  faq,
  fits,
  fitsYes,
  lights,
  ideas,
} from './content.js'
import { mountCart, publicLink, cartVisible, models } from './reservation.js'

const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)]
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}
const env = import.meta.env
const waitlist = publicLink(env.VITE_WAITLIST_URL)
const contact = publicLink(env.VITE_CONTACT_URL)
let lang = 'es',
  id = 'milo',
  accessory = 'none'
try {
  lang = localStorage.getItem('milo.lang') === 'en' ? 'en' : 'es'
} catch {}
const t = (pair) => pair[Number(lang === 'en')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Con pantalla pequeña o movimiento reducido, «Por dentro» se recorre con botones y no se fija.
const paged = matchMedia('(max-width: 900px), (max-height: 650px), (prefers-reduced-motion: reduce)')
const reservation = mountCart(names, t, cartVisible(env))
id = reservation.initial

let stage, frame, tick
const schedule = () => {
  if (!frame) frame = requestAnimationFrame(paint)
}
const pressed = (button, on) => button.setAttribute('aria-pressed', String(on))

// --- Estructura que se genera una vez
all('.cabin').forEach(drawCabin)
for (const slot of all('.slot')) {
  // Las de la portada ya vienen en el HTML, para que se vean antes de que arranque esto.
  if (!slot.firstElementChild) slot.append(el('img', { loading: 'lazy', alt: '' }))
  slot.append(el('canvas'))
  slot.lastChild.setAttribute('aria-hidden', 'true')
  slot.tabIndex = 0
  slot.setAttribute('role', 'group')
  if ('push' in slot.dataset) slot.append(el('button', { type: 'button', className: 'push', hidden: true }))
}
$('#phrases').append(...asks.map((_, i) => el('button', { type: 'button', value: i, className: 'ask' })))
$('#extras').append(
  ...Object.keys(extras).map((key) => {
    const button = el('button', { type: 'button' })
    button.dataset.extra = key
    return button
  }),
)
const mini = () => {
  const canvas = el('canvas', { width: 112, height: 112 })
  canvas.setAttribute('aria-hidden', 'true')
  return canvas
}
$('#trip').append(
  ...trip.map(([time]) =>
    el(
      'li',
      {},
      mini(),
      el('div', {}, el('time', { textContent: time }), el('h3'), el('p')),
    ),
  ),
)
$('#alerts').append(
  ...alerts.map((_, i) =>
    el('button', { type: 'button', value: i, className: 'card' }, mini(), el('b'), el('span'), el('q')),
  ),
)
$('#parts').append(...steps.milo.map((_, i) => el('button', { type: 'button', value: i })))
$('#questions').append(...faq.map(() => el('details', {}, el('summary', {}, el('span')), el('p'))))

$('#ideas').append(
  ...ideas.map(([src]) =>
    el('li', {}, el('img', { src, alt: '', loading: 'lazy', decoding: 'async' }), el('div', {}, el('h4'), el('p'))),
  ),
)
$('#fits').append(
  ...fits.map((_, i) =>
    el(
      'fieldset',
      {},
      el('legend'),
      ...['yes', 'no'].map((value) =>
        el('label', {}, el('input', { type: 'radio', name: 'fit' + i, value }), el('span')),
      ),
    ),
  ),
)

let dizzy = { until: 0 }
const motion = controls(
  all('.slot'),
  schedule,
  reduced,
  (slot, up) => {
    lifted = up
    labelLift()
  },
  (slot, until) => {
    dizzy = { slot, until }
    schedule()
  },
)
const showcase = mountShowcase(t)

// --- Portátil fuera de su base
let lifted = 0
function labelLift() {
  $('#lift').textContent = t(lifted ? ['Volver a ponerlo', 'Put it back'] : ['Quitarlo de la base', 'Lift it off'])
  pressed($('#lift'), !!lifted)
}

// --- Demo: escucha, piensa, contesta y vuelve a su cara normal
const demo = { face: 'base', index: -1, said: greeting, asked: null, timer: 0 }
let greetingUntil = 0,
  reactionUntil = 0,
  pressAt = -1e9,
  pressSlot
function ask(index) {
  clearTimeout(demo.timer)
  greetingUntil = reactionUntil = 0
  const [question, answer] = asks[index]
  Object.assign(demo, { index, asked: question, said: null, face: 'escucha' })
  const reply = () => {
    Object.assign(demo, { said: answer, face: 'habla' })
    demo.timer = setTimeout(() => {
      demo.face = 'base'
      schedule()
    }, 1500 + t(answer).length * 45)
    schedule()
  }
  if (reduced.matches) reply()
  else
    demo.timer = setTimeout(() => {
      demo.face = 'piensa'
      demo.timer = setTimeout(reply, 900)
      schedule()
    }, 950)
  schedule()
}
function press(slot) {
  pressAt = performance.now()
  pressSlot = slot
  if (slot.id !== 'hello')
    $('#pregunta').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' })
  ask((demo.index + 1) % asks.length)
}
function greet() {
  const name = $('#name').value.trim()
  greetingUntil = name ? performance.now() + 6000 : 0
  if (name) {
    clearTimeout(demo.timer)
    Object.assign(demo, { face: 'base', asked: null, said: greeting })
  }
  schedule()
}

// --- Portada: el botón cambia la luz de fuera. El salpicadero es siempre negro.
const hero = $('#hero')
hero.dataset.light = 'day'
const icons = {
  day: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/>',
  night: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
  rain: '<path d="M7 15a4.2 4.2 0 0 1 .3-8.4 5.5 5.5 0 0 1 10.5 1.3A3.6 3.6 0 0 1 17.5 15M8.5 18l-1 3M12.5 17l-1.3 4M16.5 18l-1 3"/>',
}
function labelLight() {
  const { light } = hero.dataset
  $('#light').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[light]}</svg>`
  $('#light').ariaLabel = `${t(['Luz', 'Light'])}: ${t(lights[light])}. ${t(['Cambiar', 'Change'])}`
}
$('#light').onclick = () => {
  const options = Object.keys(lights)
  hero.dataset.light = options[(options.indexOf(hero.dataset.light) + 1) % options.length]
  labelLight()
}

// --- Milo Everywhere: dos ondas cada vez que aparece el dibujo, y para.
new IntersectionObserver(([entry]) => entry.target.classList.toggle('on', entry.isIntersecting), {
  threshold: 0.5,
}).observe($('.signal'))

// --- ¿Me sirve? Explica cada «no» y, si todo es sí, recuerda que es un prototipo.
function judge() {
  const answers = fits.map((_, i) => $('#fits').elements['fit' + i].value)
  const missing = fits.filter((_, i) => answers[i] === 'no').map(([, why]) => t(why))
  $('#fitsResult').textContent =
    missing.join('\n') || (answers.every((answer) => answer === 'yes') ? t(fitsYes) : '')
}
$('#fits').onchange = judge

// --- Avisos
let alertIndex = 0

// --- Por dentro
const inside = $('#dentro'),
  pin = $('.pin')
let part = 0, // paso elegido con los botones
  shown = 0, // posición animada entre pasos
  previousPart = -1
const progress = () =>
  Math.min(
    1,
    Math.max(0, -inside.getBoundingClientRect().top / Math.max(1, inside.offsetHeight - pin.offsetHeight)),
  )
const insideAt = (n) =>
  scrollY + inside.getBoundingClientRect().top + n * (inside.offsetHeight - pin.offsetHeight)
const scrollToPart = (i) => insideAt((i + 0.5) / 4)
function choosePart(i) {
  part = i
  if (!paged.matches) scrollTo({ top: scrollToPart(i), behavior: 'smooth' })
  schedule()
}

// --- Modelo: un solo selector para toda la página
function select(model) {
  id = model
  reservation.select(id)
  for (const button of all('[data-model]')) {
    pressed(button, button.dataset.model === id)
    button.closest('article').classList.toggle('chosen', button.dataset.model === id)
  }
  renderDimensions(id, t)
  $('.closing img').src = './vistas/' + id + (id === 'milo' ? '-frente.webp' : '-montado.webp')
  $('#extras').hidden = id !== 'milo'
  $('#dressTitle').textContent = t(
    id === 'milo' ? ['Ponle orejas', 'Give Milo ears'] : ['Dile cómo te llamas', 'Tell Milo your name'],
  )
  $('#trip li:last-child p').textContent = t(trip[3][3]) + ' ' + t(endings[id])
  previousPart = -1
  paint()
}

// --- Botón principal: la lista si está abierta, la demo si no. Nunca un enlace vacío.
function labelJoin() {
  for (const link of all('[data-cta]')) {
    link.textContent = t(
      waitlist ? ['Avísame cuando salga', 'Tell me when it’s out'] : ['Pregúntale algo', 'Ask Milo something'],
    )
    link.href = waitlist || '#pregunta'
  }
  const secondary = $('[data-secondary]')
  secondary.textContent = t(
    waitlist ? ['Pregúntale algo ↓', 'Ask Milo something ↓'] : ['Ver los dos modelos ↓', 'See both models ↓'],
  )
  secondary.href = waitlist ? '#pregunta' : '#modelos'
  $('#joinTitle').textContent = t(
    waitlist
      ? ['¿Te avisamos cuando salga?', 'Shall we tell you when it’s out?']
      : ['Aún no hemos abierto la lista', 'The list isn’t open yet'],
  )
  $('#joinCopy').textContent = t(
    waitlist
      ? ['Apúntate a la lista y te escribimos cuando haya novedades.', 'Join the list and we’ll write when there’s news.']
      : ['Cuando la abramos, podrás apuntarte aquí mismo.', 'When it opens, you’ll be able to sign up right here.'],
  )
  const links = []
  if (waitlist)
    links.push(
      el('a', { className: 'cta', href: waitlist, textContent: t(['Avísame cuando salga', 'Tell me when it’s out']) }),
    )
  if (contact) links.push(el('a', { href: contact, textContent: t(['Escríbenos', 'Write to us']) }))
  if (!waitlist)
    links.push(el('a', { href: '#pregunta', textContent: t(['Mientras, pregúntale algo', 'Meanwhile, ask Milo something']) }))
  $('#join').replaceChildren(...links)
}

const title = ['Milo · El copiloto que va en tu salpicadero', 'Milo · The co-pilot that lives on your dashboard']
const description = [
  'Milo es un pequeño robot para el salpicadero. Pides rutas, gasolineras o mensajes por voz, con el móvil en el bolsillo. Prototipo en desarrollo.',
  'Milo is a little robot for your dashboard. Ask out loud for directions, petrol stations or messages, with your phone in your pocket. Prototype in development.',
]
function language(value) {
  const box = inside.getBoundingClientRect()
  const keep = box.top <= 0 && box.bottom >= innerHeight && !paged.matches
  const position = progress()
  lang = value
  try {
    localStorage.setItem('milo.lang', lang)
  } catch {}
  document.documentElement.lang = lang
  document.title = t(title)
  $('meta[property="og:title"]').content = t(title)
  for (const meta of all('meta[name=description],meta[property="og:description"]')) meta.content = t(description)
  for (const node of all('[data-en]')) {
    node.dataset.es ??= node.textContent.trim().replace(/\s+/g, ' ')
    node.textContent = node.dataset[lang]
  }
  for (const b of all('[data-lang]')) pressed(b, b.dataset.lang === lang)
  for (const [selector, labels] of Object.entries({
    'header nav': ['Principal', 'Main'],
    'footer nav': ['Pie de página', 'Footer'],
    '#menuButton': ['Menú', 'Menu'],
    '#phrases': ['Frases de ejemplo', 'Sample phrases'],
    '#parts': ['Piezas', 'Parts'],
    '.signal': [
      'Ejemplo: Milo manda señales Bluetooth, tres móviles cercanos las recogen y el tuyo enseña su última ubicación.',
      'Example: Milo sends Bluetooth signals, three nearby phones pick them up and yours shows its last known location.',
    ],
    '.slot': [
      'Modelo en 3D. Gíralo con las cuatro flechas. Inicio para centrar.',
      '3D model. Rotate with the arrow keys. Press Home to reset.',
    ],
    '.push': ['Pulsar el botón naranja y ver un ejemplo', 'Press the orange button to see an example'],
  }))
    for (const node of all(selector)) node.setAttribute('aria-label', t(labels))
  all('#phrases button').forEach((b, i) => (b.textContent = t(asks[i][0])))
  all('[data-extra]').forEach((b) => (b.textContent = t(extras[b.dataset.extra])))
  all('#trip li').forEach((li, i) => {
    li.querySelector('h3').textContent = t(trip[i][2])
    li.querySelector('p').textContent = t(trip[i][3])
  })
  all('#alerts button').forEach((b, i) => {
    const [, name, copy, says] = alerts[i]
    b.querySelector('b').textContent = t(name)
    b.querySelector('span').textContent = t(copy)
    b.querySelector('q').textContent = t(says)
  })
  all('[data-model]').forEach((b) =>
    b.replaceChildren(t(['Elegir', 'Choose']), el('span', { textContent: ' ' + t(names[b.dataset.model]) })),
  )
  $('#compare tbody').replaceChildren(
    ...compare.map(([label, ...cells]) =>
      el(
        'tr',
        { role: 'row' },
        el('th', { scope: 'row', role: 'rowheader', textContent: t(label) }),
        ...cells.map((cell) => el('td', { role: 'cell', textContent: t(cell) })),
      ),
    ),
  )
  renderScale(t)
  all('#fits fieldset').forEach((node, i) => {
    node.querySelector('legend').textContent = t(fits[i][0])
    node.querySelectorAll('span').forEach((span, no) => (span.textContent = no ? 'No' : t(['Sí', 'Yes'])))
  })
  judge()
  all('#ideas li').forEach((li, i) => {
    li.querySelector('h4').textContent = t(ideas[i][1])
    li.querySelector('p').textContent = t(ideas[i][2])
  })
  labelLight()
  labelLift()
  labelJoin()
  showcase.translate()
  $('#plans').replaceChildren(
    ...plans.map(([name, price, per, who, list]) =>
      el(
        'article',
        {},
        el('h3', { textContent: t(name) }),
        el('p', { className: 'price' }, el('b', { textContent: t(price) }), ' ' + t(per)),
        el('p', { textContent: t(who) }),
        el('ul', { className: 'ticks' }, ...list.map((line) => el('li', { textContent: t(line) }))),
      ),
    ),
  )
  all('#questions details').forEach((node, i) => {
    node.querySelector('span').textContent = t(faq[i][0])
    node.querySelector('p').textContent = t(faq[i][1])
  })
  const legal = [
    [env.VITE_LEGAL_URL, 'Aviso legal', 'Legal notice'],
    [env.VITE_PRIVACY_URL, 'Privacidad', 'Privacy'],
    [env.VITE_COOKIES_URL, 'Cookies', 'Cookies'],
    [env.VITE_CONTACT_URL, 'Contacto', 'Contact'],
    [env.VITE_TERMS_URL, 'Condiciones de reserva', 'Reservation terms'],
  ]
  $('#links').replaceChildren(
    ...legal
      .map(([raw, ...label]) => [publicLink(raw), t(label)])
      .filter(([href]) => href)
      .map(([href, textContent]) => el('a', { href, textContent })),
  )
  select(id)
  if (keep) scrollTo(0, insideAt(position))
}

// --- Entradas
function toggleMenu(open) {
  $('#menuButton').setAttribute('aria-expanded', String(open))
  $('header').classList.toggle('open', open)
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('header')) toggleMenu(false)
  if (e.target.closest('#menu a')) toggleMenu(false)
  const button = e.target.closest('button')
  if (!button) return
  const d = button.dataset
  if (button.id === 'menuButton') toggleMenu(button.getAttribute('aria-expanded') !== 'true')
  if (d.lang) language(d.lang)
  if (d.model) select(d.model)
  if (d.extra) {
    accessory = d.extra
    greetingUntil = 0
    reactionUntil = performance.now() + 900
  }
  if (button.matches('.ask')) ask(Number(button.value))
  if (button.matches('.push')) press(button.closest('.slot'))
  if (button.matches('.card')) alertIndex = Number(button.value)
  if (button.id === 'lift') motion.lift($('#modelPortatil'), Number(!lifted))
  if (button.id === 'sayHi') {
    if (!$('#name').value.trim()) $('#name').focus()
    greet()
  }
  if (button.closest('#parts')) choosePart(Number(button.value))
  schedule()
})
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !$('header').classList.contains('open')) return
  toggleMenu(false)
  $('#menuButton').focus()
})
$('#name').onkeydown = (e) => {
  if (e.key === 'Enter') greet()
}
$('#name').oninput = greet
// Los enlaces antiguos a la ficha abren las medidas.
function openTarget() {
  if (location.hash !== '#ficha') return
  $('#ficha').open = true
  $('#ficha').scrollIntoView()
}
addEventListener('hashchange', openTarget)
$('#ficha').addEventListener('toggle', schedule)

// --- Dibujo
const visible = (node) => {
  const r = node.getBoundingClientRect()
  return r.height > 0 && r.bottom > 0 && r.top < innerHeight
}
function paintSlot(slot, state, view = 'montado') {
  const img = slot.querySelector('img'),
    canvas = slot.querySelector('canvas'),
    push = slot.querySelector('.push')
  if (state.id === 'milo' && view === 'montado') view = 'frente'
  const url = './vistas/' + state.id + '-' + view + '.webp'
  if (img.getAttribute('src') !== url) img.src = url
  if (!visible(slot)) return
  Object.assign(state, motion.state(slot))
  if (state.base !== undefined) state.lift = state.base
  const now = performance.now()
  if (slot === dizzy.slot && now < dizzy.until)
    Object.assign(state, { face: 'mareo', text: '', time: reduced.matches ? 1 : Math.floor(now / 60) * 0.06 })
  const r = slot.getBoundingClientRect()
  const key = JSON.stringify([state, r.width, r.height, lang])
  if (canvas.dataset.key === key) return
  let project
  try {
    project = stage?.paint(canvas, state)
  } catch {
    stage = null
  }
  slot.classList.toggle('ready', !!project)
  slot.querySelector('.tag')?.remove()
  if (push) push.hidden = !project
  if (!project) {
    delete canvas.dataset.key
    // Sin WebGL, la demo y los avisos siguen mostrando la cara, dibujada en 2D.
    if (slot.id === 'hello' || slot.id === 'alertMilo') {
      canvas.width = canvas.height = 420
      drawFace(canvas.getContext('2d'), 420, state.face, state.time, state)
    }
    return
  }
  canvas.dataset.key = key
  if (push) {
    const [x, y] = project('tapa_boton')
    push.style.left = x + '%'
    push.style.top = y + '%'
  }
  if (state.step === undefined || Math.abs(state.step - Math.round(state.step)) > 0.12) return
  const [name, , piece] = steps[id][Math.round(state.step)]
  const [center, y] = project(piece)
  // El centro de la cara queda detrás del aro: se señala un poco a la izquierda, donde se ve la pantalla.
  const x = center - (Math.round(state.step) === 1 ? 4 : 0)
  const tag = el('span', { className: 'tag', textContent: t(name) })
  const top = Math.max(6, Math.min(94, y + (piece === 'tapa_boton' ? 0 : 15)))
  tag.style.left = Math.max(14, Math.min(86, x)) + '%'
  tag.style.top = top + '%'
  if (piece === 'tapa_boton') tag.classList.add('side')
  // La línea que une la etiqueta con su pieza.
  else tag.style.setProperty('--reach', Math.max(0, ((top - y) / 100) * r.height) + 'px')
  slot.append(tag)
}
function drawMini(canvas, face, time = 1) {
  const key = face + time
  if (canvas.dataset.key === key) return
  canvas.dataset.key = key
  drawFace(canvas.getContext('2d'), 112, face, time)
}
let lastPaint = 0
function paint(now = performance.now()) {
  clearTimeout(tick)
  cancelAnimationFrame(frame)
  frame = 0
  const dt = Math.min(64, now - lastPaint)
  lastPaint = now
  motion.advance(now)
  const animate = !reduced.matches && !document.hidden
  const time = animate ? Math.floor(now / 60) * 0.06 + 1 : 1

  // Pregúntale a Milo
  const text = now < greetingUntil ? $('#name').value.trim() : ''
  const said = text
    ? t(['¡Hola, ' + text + '! ¿Nos vamos?', 'Hi, ' + text + '! Shall we go?'])
    : t(demo.said || heard)
  if ($('#reply').textContent !== said) $('#reply').textContent = said
  $('#reply').classList.toggle('waiting', !demo.said && !text)
  $('#heard').hidden = !demo.asked || !!text
  if (demo.asked) $('#heard').textContent = t(demo.asked)
  all('#phrases button').forEach((b, i) => b.classList.toggle('on', i === demo.index && !!demo.asked))
  const outfit = id === 'milo' && accessory !== 'none' ? accessory : ''
  all('[data-extra]').forEach((b) => pressed(b, b.dataset.extra === accessory))
  const since = now - pressAt
  const pushed = since > 420 ? 0 : reduced.matches ? 1 : Math.sin((Math.PI * since) / 420)
  const pressOf = (slot) => (slot === pressSlot ? Math.round(pushed * 20) / 20 : 0)
  const expression = text ? 'saludo' : now < reactionUntil ? 'sorpresa' : demo.face

  // Un viaje con Milo
  const stops = all('#trip li')
  let stop = 0
  stops.forEach((li, i) => {
    if (li.getBoundingClientRect().top < innerHeight * 0.56) stop = i
  })
  stops.forEach((li, i) => {
    li.classList.toggle('active', i === stop)
    drawMini(li.querySelector('canvas'), trip[i][1])
  })
  $('#tripScene').dataset.stop = stop

  // Avisos
  const [alertFace, , , says] = alerts[alertIndex]
  if ($('#alertSays').textContent !== t(says)) $('#alertSays').textContent = t(says)
  const alertVisible = visible($('.watch'))
  all('#alerts button').forEach((b, i) => {
    pressed(b, i === alertIndex)
    if (alertVisible) drawMini(b.querySelector('canvas'), alerts[i][0], i === alertIndex ? time : 1)
  })

  // Por dentro
  const target = paged.matches ? part : Math.min(3, Math.max(0, progress() * 4 - 0.5))
  if (!paged.matches || reduced.matches) shown = target
  else if (shown !== target) {
    const next = shown + (target - shown) * (1 - Math.exp(-dt / 170))
    shown = Math.abs(next - target) < 0.004 ? target : next
    schedule()
  }
  const current = Math.round(target)
  if (current !== previousPart) {
    const [name, copy] = steps[id][current]
    $('#step').replaceChildren(el('h3', { textContent: t(name) }), el('p', { textContent: t(copy) }))
    all('#parts button').forEach((b, i) => {
      b.textContent = t(steps[id][i][0])
      pressed(b, i === current)
    })
    previousPart = current
    part = current
  }

  const hero = (model) => ({ id: model, accessory: model === 'milo' ? outfit : '', base: Number(model === 'portatil') })
  for (const model of models) {
    const slot = $('#hero [data-fixed=' + model + ']')
    paintSlot(slot, { ...hero(model), press: pressOf(slot) }, 'frente')
  }
  const hello = $('#hello')
  paintSlot(hello, { id, face: expression, time, text, accessory: outfit, press: pressOf(hello) })
  const off = Number(id === 'portatil' && stop === 3)
  paintSlot($('#road'), { id, base: off, face: trip[stop][1], accessory: outfit }, off ? 'frente' : 'montado')
  paintSlot($('#alertMilo'), { id, face: alertFace, time, accessory: outfit })
  paintSlot($('#modelMilo'), { id: 'milo', accessory: outfit })
  paintSlot($('#modelPortatil'), { id: 'portatil' }, lifted ? 'frente' : 'montado')
  const step = Math.round(shown * 1000) / 1000
  paintSlot($('#exploded'), { id, step }, step > 0.5 && step < 2.5 ? 'abierto' : 'montado')

  if (since < 420) schedule()
  else if (animate && (now < dizzy.until || visible(hello) || visible($('#alertMilo')) || alertVisible))
    tick = setTimeout(schedule, 55)
  else if (text || now < Math.max(reactionUntil, dizzy.until))
    tick = setTimeout(schedule, Math.max(1, Math.max(greetingUntil, reactionUntil, dizzy.until) - now + 1))
}
document.addEventListener('visibilitychange', schedule)
language(lang)
drawRoad($('main'))
openTarget()
addEventListener('scroll', schedule, { passive: true })
addEventListener('resize', schedule)
for (const query of [reduced, paged]) query.addEventListener('change', schedule)
document.fonts.ready.then(schedule)
// El 3D pesa más que el resto de la página: espera a que lo demás esté cargado.
function start3d() {
  import('./scene.js')
    .then(async (module) => {
      stage = module.createStage(() => {
        stage = null
        all('.slot canvas').forEach((canvas) => {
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
if (!navigator.connection?.saveData && window.WebGL2RenderingContext) {
  if (document.readyState === 'complete') start3d()
  else addEventListener('load', start3d, { once: true })
}
