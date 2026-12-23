import { names, views } from './content.js'

// Frente, perfil y trasera ortográficos. Cada imagen ocupa 124 mm y el suelo es y=42.
// Cotas nominales de comprobaciones.json y de la base de cada versión.
const dimensions = {
  milo: { height: 80.6, baseDepth: 42, bodyDepth: 34.9 },
  portatil: { height: 84.4, baseDepth: 44, bodyDepth: 21 },
}

const number = (n) => n.toLocaleString(document.documentElement.lang)

// Comparación a escala: 1 unidad del dibujo es 1 mm. El móvil es genérico, de 150 × 72 mm.
const phone = { width: 72, height: 150 }
export function renderScale(t) {
  const floor = 158
  const model = (id, x) =>
    `<image href="./vistas/${id}-alzado.webp" x="${x - 62}" y="${floor - 104}" width="124" height="124"/>`
  const label = (x, height, name) =>
    `<text x="${x}" y="${floor - height - 18}">${name}</text><text class="mm" x="${x}" y="${floor - height - 6}">${number(height)} mm</text>`
  const names = [t(['Un móvil', 'A phone']), 'Milo', t(['Portátil', 'Portable'])]
  const { milo, portatil } = dimensions
  document.querySelector('#scale').innerHTML = `
    <svg viewBox="0 -18 292 180" role="img" aria-label="${t([
      `A escala: un móvil genérico de 150 × 72 mm, Milo de ${number(milo.height)} mm y Milo Portátil de ${number(portatil.height)} mm de alto.`,
      `To scale: a generic 150 × 72 mm phone, Milo at ${number(milo.height)} mm and Milo Portable at ${number(portatil.height)} mm tall.`,
    ])}">
      <path class="floor" d="M0 ${floor}H292"/>
      <rect class="handset" x="4" y="${floor - phone.height}" width="${phone.width}" height="${phone.height}" rx="10"/>
      <rect class="display" x="8" y="${floor - phone.height + 4}" width="${phone.width - 8}" height="${phone.height - 8}" rx="7"/>
      <text class="light" x="40" y="${floor - 78}">${names[0]}</text>
      <text class="light mm" x="40" y="${floor - 65}">150 × 72 mm</text>
      ${model('milo', 143)}${model('portatil', 239)}
      ${label(143, milo.height, names[1])}${label(239, portatil.height, names[2])}
    </svg>
    <figcaption>${t(['Al lado de un móvil, a escala.', 'Next to a phone, to scale.'])}</figcaption>`
}

export function renderDimensions(id, t) {
  const { height, baseDepth, bodyDepth } = dimensions[id]
  const mm = (n) => number(n) + ' mm'
  const title = t(names[id])
  document.querySelector('#specTitle').textContent = t(['Medidas de ' + title, title + ' dimensions'])
  const guides = {
    frente: `<path d="M-33 42H-48 M-33 ${42 - height}H-48 M-45 42V${42 - height} M-29 -22V-51 M29 -22V-51 M-29 -48H29"/>
      <text x="0" y="-53">58 mm</text>
      <text transform="translate(-50,0) rotate(-90)">${mm(height)}</text>`,
    perfil: `<path d="M${-baseDepth / 2} 42v10 M${baseDepth / 2} 42v10 M${-baseDepth / 2} 49h${baseDepth}"/>
      <text y="58">${mm(baseDepth)}</text>`,
    detras: '<path d="M-25 40v12 M25 40v12 M-25 49h50"/><text y="58">50 mm</text>',
  }
  document.querySelector('#views').innerHTML = Object.entries(views)
    .map(
      ([v, label]) =>
        `<figure><div><img loading="lazy" width="960" height="960" src="./vistas/${id}-${v === 'frente' ? 'alzado' : v}.webp" alt="${title} · ${t(label)}">
      <svg viewBox="-62 -62 124 124" aria-hidden="true">${guides[v]}</svg></div>
      <figcaption>${t(label)}</figcaption></figure>`,
    )
    .join('')
  const metrics = [
    [['Altura con base', 'Height with base'], mm(height)],
    [
      id === 'milo' ? ['Cabeza sin cápsulas', 'Head without pods'] : ['Cuerpo', 'Body'],
      'Ø 58 × ' + mm(bodyDepth),
    ],
    [['Base', 'Base'], '50 × ' + mm(baseDepth)],
    [['Inclinación', 'Tilt'], '10°'],
    [['Pantalla', 'Display'], t(['AMOLED de 1,75″ · 466 × 466', '1.75″ AMOLED · 466 × 466'])],
    [['Sensores', 'Sensors'], t(['GPS y acelerómetro', 'GPS and accelerometer'])],
    [['Conexión', 'Connection'], 'Bluetooth'],
    [['Alimentación', 'Power'], 'USB-C'],
  ]
  document.querySelector('#metrics').innerHTML = metrics
    .map(([k, v]) => '<div><dt>' + t(k) + '</dt><dd>' + v + '</dd></div>')
    .join('')
}
