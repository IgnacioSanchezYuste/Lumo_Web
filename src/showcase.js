import { drawFace } from './faces.js'
import './showcase.css'

// Solo las vistas con "image" son capturas de la cuenta Demo.
const topics = [
  {
    key: 'mapa',
    icon: 'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17',
    label: ['Mapa', 'Map'],
    title: ['¿Dónde está la furgo?', 'Where’s the van?'],
    copy: [
      'Localiza los coches de tu grupo en el mapa. Selecciona uno para ver quién conduce o enviarle un mensaje. Cada Milo se vincula a un vehículo.',
      'Find your group’s cars on the map. Choose one to see who’s driving or send a message to the car. Each Milo is linked to one vehicle.',
    ],
    views: [
      {
        image: 'ambos',
        alt: [
          'Mapa de Madrid con El Golf y La Furgo y los lugares guardados.',
          'Madrid map showing El Golf, La Furgo and saved places.',
        ],
      },
    ],
  },
  {
    key: 'viajes',
    icon: 'M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 5h9a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h9',
    label: ['Viajes', 'Trips'],
    title: ['Vuelve a ver el recorrido.', 'Retrace your route.'],
    copy: [
      'Abre un viaje para ver la ruta, el tiempo y el consumo. Y si te apetece enseñarlo, comparte la postal: lleva el dibujo del camino, sin el principio ni el final.',
      'Open a trip to see its route, duration and fuel use. Want to show it off? Share the postcard: it carries the shape of the route, without the start or the end.',
    ],
    views: [
      {
        image: 'viajes',
        label: ['Historial', 'History'],
        alt: [
          'Historial de 485 viajes con filtros y resumen de consumos.',
          '485 trips with filters and a fuel summary.',
        ],
      },
      {
        image: 'detalle',
        label: ['Ver recorrido', 'See route'],
        alt: [
          'El Golf recorrió 14,1 km en 23 minutos. El mapa muestra el trayecto por tramos de velocidad.',
          'El Golf covered 14.1 km in 23 minutes. The map shows the route by speed.',
        ],
      },
      {
        postcard: true,
        label: ['Postal', 'Postcard'],
        alt: [
          'Postal de ejemplo: el dibujo del camino, 14,1 km y 23 minutos. Sin mapa, calles, principio ni final.',
          'Sample postcard: the shape of the route, 14.1 km and 23 minutes. No map, streets, start or end.',
        ],
      },
    ],
  },
  {
    key: 'coche',
    icon: 'M3 11l2-6h14l2 6v8h-3v-2H6v2H3z M3 11h18 M6 14h2 M16 14h2',
    label: ['Mi coche', 'My car'],
    title: ['¿Me queda gasolina?', 'How much fuel is left?'],
    copy: [
      'Consulta la autonomía, revisa cuándo toca la ITV y abre la ficha del motor. El nivel de combustible, las revoluciones y la temperatura dependen del coche y de un lector OBD Bluetooth compatible.',
      'Check range, see when an inspection is due and open the engine panel. Fuel level, RPM and temperature depend on your car and a compatible Bluetooth OBD reader.',
    ],
    views: [
      {
        image: 'ficha',
        label: ['Motor', 'Engine'],
        alt: [
          'El Golf indica un 29 % de depósito, 210 km de autonomía estimada y 83 grados de motor.',
          'El Golf shows 29% fuel, an estimated 210 km range and an engine temperature of 83 degrees.',
        ],
      },
      {
        image: 'inicio',
        label: ['Garaje', 'Garage'],
        alt: [
          'Inicio con dos vehículos y aviso de ITV en 16 días.',
          'Two vehicles on the home screen and an inspection reminder in 16 days.',
        ],
      },
    ],
  },
  {
    key: 'voz',
    icon: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3 M9 22h6',
    label: ['Voz', 'Voice'],
    title: ['Tú hablas. Milo te contesta.', 'You talk. Milo answers.'],
    copy: [
      'Consulta la agenda, busca dónde repostar o dicta una respuesta. Milo espera tu confirmación antes de contestar a un mensaje compatible. Elige un ejemplo.',
      'Check your calendar, find fuel or dictate a reply. Milo waits for confirmation before replying to a supported message. Pick an example.',
    ],
    views: [
      {
        label: ['Mensajes', 'Messages'],
        face: 'escucha',
        prompt: ['Dile a Ana que llego en diez minutos.', 'Tell Ana I’ll be there in ten minutes.'],
        reply: [
          'Para Ana, «Llego en diez minutos». ¿Lo envío?',
          'To Ana, “I’ll be there in ten minutes.” Send it?',
        ],
      },
      {
        label: ['Agenda', 'Calendar'],
        face: 'piensa',
        prompt: ['¿Qué tengo esta tarde?', 'What’s on this afternoon?'],
        reply: ['A las seis tienes pádel en Toledo.', 'You have padel in Toledo at six.'],
      },
      {
        label: ['Gasolina', 'Fuel'],
        face: 'habla',
        prompt: ['Busca una gasolinera abierta.', 'Find an open petrol station.'],
        reply: ['Hay una a dos kilómetros. ¿Te llevo?', 'There’s one two kilometres away. Want directions?'],
      },
    ],
  },
  {
    key: 'familia',
    icon: 'M15 20v-2a6 5 0 0 0-12 0v2 M13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM17 3a4 4 0 0 1 0 7 M17 13q5 1 5 6',
    label: ['Familia', 'Family'],
    title: ['¿Han llegado ya?', 'Are they there yet?'],
    copy: [
      'Guarda lugares y recibe avisos de entrada o salida. Quien administra el grupo invita por código y decide quién puede conducir y quién solo consulta el mapa, los viajes y los avisos.',
      'Save places and get arrival and departure alerts. The group admin invites people by code and chooses who drives and who can only see the map, trips and alerts.',
    ],
    views: [
      {
        label: ['Avisos', 'Alerts'],
        face: 'contento',
        lines: [
          ['18:22', 'El Golf ha llegado a Casa', 'El Golf arrived at Home'],
          ['18:01', 'La Furgo ha salido de Trabajo', 'La Furgo left Work'],
          ['17:46', 'Queda poca gasolina en el Golf', 'El Golf is low on fuel'],
        ],
      },
      {
        label: ['Permisos', 'Roles'],
        face: 'base',
        lines: [
          ['Lucía', 'Administra', 'Admin'],
          ['Marcos', 'Conduce', 'Driver'],
          ['Ana', 'Solo mira', 'View only'],
        ],
      },
    ],
  },
  {
    key: 'caracter',
    icon: 'M3 6h3m4 0h11 M3 12h11m4 0h3 M3 18h5m4 0h9 M10 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM12 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    label: ['Carácter', 'Personality'],
    title: ['La misma ruta, otro tono.', 'Same route, different tone.'],
    copy: [
      'Cada persona elige su apodo. El administrador puede ajustar el humor y el carácter para toda la familia. Prueba cómo cambiaría la misma respuesta.',
      'Each person chooses a nickname. The admin can adjust humour and personality for the family. Try the same reply in different styles.',
    ],
    views: [
      {
        label: ['Tranquilo', 'Calm'],
        face: 'base',
        reply: [
          'Ya casi estamos. Cuando puedas, gira a la derecha.',
          'Almost there. Take the next right when you can.',
        ],
      },
      {
        label: ['Gracioso', 'Funny'],
        face: 'contento',
        reply: [
          'A la derecha. Y esta vez sí, es la última curva.',
          'Turn right. This really is the last turn, I promise.',
        ],
      },
      {
        label: ['Sargento', 'Sergeant'],
        face: 'aviso',
        reply: ['¡Derecha en cien metros, equipo!', 'Right turn in a hundred metres, team!'],
      },
    ],
  },
]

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

function example(view, t) {
  const panel = document.createElement('div')
  panel.className = 'example'
  const face = document.createElement('canvas')
  face.width = face.height = 300
  face.setAttribute('aria-hidden', 'true')
  drawFace(face.getContext('2d'), 300, view.face, 1)
  panel.append(face)
  const add = (tag, text) => panel.append(Object.assign(document.createElement(tag), { textContent: text }))
  add('h4', t(view.label))
  if (view.lines) {
    for (const [label, ...text] of view.lines) {
      add('small', label)
      add('div', t(text))
    }
  } else {
    add('div', t(view.prompt ?? ['¿Por dónde sigo?', 'Which way now?']))
    add('b', t(view.reply))
  }
  return panel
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
    open(video, t(['Demo · Datos simulados', 'Demo in Spanish · Simulated data']))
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
    get('caption').textContent = view.image
      ? t(['Captura de la app · Datos simulados', 'App screenshot in Spanish · Simulated data'])
      : t(['Ejemplo interactivo · Datos simulados', 'Interactive example · Simulated data'])
    screen.classList.toggle('compact', view.image === 'inicio')
    if (!view.image) {
      screen.replaceChildren(view.postcard ? postcard(view, t) : example(view, t))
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
      open(img.cloneNode(), t(view.label ?? topic.label) + ' · ' + get('caption').textContent)
    screen.replaceChildren(button)
  }

  function select(next, initial = next.views[0]) {
    topic = next
    get('featureTitle').textContent = t(topic.title)
    get('featureCopy').textContent = t(topic.copy)
    for (const button of menu.children)
      button.setAttribute('aria-pressed', String(button.dataset.media === topic.key))
    variants.replaceChildren()
    if (topic.views.length > 1) {
      for (const option of topic.views) {
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = t(option.label)
        button.onclick = () => show(option)
        variants.append(button)
      }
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
