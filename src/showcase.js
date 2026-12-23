import { drawFace } from './faces.js'
import { topics } from './tours.js'
import './showcase.css'

// La postal que comparte la app (TripPostcard.kt): solo la forma del camino, sin mapa ni extremos.
function postcard(view, t) {
  const card = document.createElement('div')
  card.className = 'postcard'
  card.setAttribute('role', 'img')
  card.setAttribute('aria-label', t(view.alt))
  const route = 'M30 34C52 22 74 30 78 52S62 84 88 96s60-6 68 18-18 34-10 54 26 18 26 18'
  card.innerHTML = `<svg viewBox="0 0 216 200" aria-hidden="true"><path class="glow" d="${route}"/><path d="${route}"/></svg>
    <div><canvas width="190" height="190"></canvas><b>${t(['14,1 km', '14.1 km'])}</b><span>23 min</span></div>`
  drawFace(card.querySelector('canvas').getContext('2d'), 190, 'contento', 1)
  return card
}

export function mountShowcase(t) {
  const get = (id) => document.getElementById(id)
  const screen = get('screen'),
    menu = get('media'),
    variants = get('alternatives')
  const viewer = get('viewer'),
    content = get('viewerContent')
  let topic = topics[0],
    view = topic.views[0]

  function open(element, title) {
    content.replaceChildren(element)
    get('viewerTitle').textContent = title
    viewer.showModal()
    content.scrollTop = 0
  }
  get('watch').onclick = () => {
    const video = Object.assign(document.createElement('video'), {
      controls: true,
      playsInline: true,
      src: './app/demo.mp4',
      muted: true,
    })
    const subtitles = Object.assign(document.createElement('track'), {
      kind: 'subtitles',
      src: './app/demo-en.vtt',
      srclang: 'en',
      label: 'English',
      default: document.documentElement.lang === 'en',
    })
    video.append(subtitles)
    open(video, t(['La app de Milo · Datos simulados', 'Milo app in Spanish · Simulated data']))
    video.play().catch(() => {}) // Los controles siguen disponibles si se requiere otro gesto.
  }
  get('closeViewer').onclick = () => viewer.close()
  viewer.onclick = (event) => {
    if (event.target === viewer) viewer.close()
  }
  viewer.onclose = () => {
    content.querySelector('video')?.pause()
    content.replaceChildren()
  }

  function show(next) {
    view = next
    for (const [index, button] of [...variants.children].entries()) {
      button.setAttribute('aria-pressed', String(topic.views[index] === view))
    }
    get('featureTitle').textContent = t(view.title)
    get('featureCopy').textContent = t(view.copy)
    const caption = view.image
      ? t(['Captura de la app · Datos simulados', 'App screenshot in Spanish · Simulated data'])
      : t(['Ejemplo · Datos simulados', 'Example · Simulated data'])
    get('caption').textContent = (view.plan ? t(view.plan) + ' · ' : '') + caption
    if (!view.image) {
      screen.replaceChildren(postcard(view, t))
      return
    }
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'enlarge'
    button.setAttribute('aria-haspopup', 'dialog')
    const img = Object.assign(new Image(), {
      loading: 'lazy',
      src: './app/' + view.image + '.webp',
      alt: t(view.alt),
    })
    const label = t(['Ampliar captura', 'Enlarge screenshot'])
    button.setAttribute('aria-label', label + '. ' + img.alt)
    button.innerHTML =
      '<svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44"><circle cx="20" cy="20" r="8"/><path d="M26 26l7 7M16 20h8M20 16v8"/></svg>'
    button.append(img)
    button.onclick = () =>
      open(img.cloneNode(), t(view.label) + ' · ' + get('caption').textContent)
    screen.replaceChildren(button)
  }

  function select(next, initial = next.views[0]) {
    topic = next
    for (const button of menu.children)
      button.setAttribute('aria-pressed', String(button.dataset.media === topic.key))
    variants.replaceChildren()
    for (const option of topic.views) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = t(option.label)
      button.onclick = () => show(option)
      variants.append(button)
    }
    show(initial)
  }

  for (const item of topics) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.media = item.key
    button.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="${item.icon}"/></svg><span></span>`
    button.onclick = () => select(item)
    menu.append(button)
  }
  return {
    translate() {
      menu.setAttribute('aria-label', t(['Funciones de la app', 'App features']))
      get('closeViewer').setAttribute('aria-label', t(['Cerrar', 'Close']))
      topics.forEach((item, i) => {
        menu.children[i].lastChild.textContent = t(item.label)
      })
      select(topic, view)
    },
  }
}
