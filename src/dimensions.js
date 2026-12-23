import { names, views } from './content.js'

// Frente, perfil y trasera ortográficos. Cada imagen ocupa 124 mm y el suelo es y=42.
// Cotas nominales de comprobaciones.json y de la base de cada versión.
const dimensions = {
  milo: { height: 80.6, baseDepth: 42, bodyDepth: 34.9 },
  portatil: { height: 84.4, baseDepth: 44, bodyDepth: 21 },
}

export function renderDimensions(id, t) {
  const { height, baseDepth, bodyDepth } = dimensions[id]
  const mm = (n) => n.toLocaleString(document.documentElement.lang) + ' mm'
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
