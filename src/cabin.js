// Interior del coche visto desde atrás, para sentar a Milo en un salpicadero.
// Los colores vienen de variables CSS: data-light y data-stop cambian la hora del día.
// Medidas en un cuadro de 1200 × 600. Milo se apoya en y = 470.
let count = 0
const stars = [
  [220, 120],
  [330, 70],
  [410, 190],
  [505, 110],
  [700, 150],
  [820, 90],
  [905, 200],
  [980, 95],
  [640, 60],
  [300, 235],
  [870, 130],
]
export function drawCabin(holder) {
  const n = 'cabina' + count++
  holder.insertAdjacentHTML(
    'afterbegin',
    `<svg class="car" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="${n}s" x2="0" y2="1"><stop class="sky-a"/><stop class="sky-b" offset="1"/></linearGradient>
        <linearGradient id="${n}d" x2="0" y2="1"><stop stop-color="#4a5158"/><stop offset="1" stop-color="#22262a"/></linearGradient>
        <linearGradient id="${n}w" x2="0" y2="1"><stop stop-color="#3a4046"/><stop offset="1" stop-color="#121417"/></linearGradient>
      </defs>
      <rect width="1200" height="450" fill="url(#${n}s)"/>
      <g class="stars">${stars.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>
      <circle class="sun" cx="792" cy="222" r="30"/>
      <path class="far" d="M0 322C150 262 270 300 420 280S700 332 860 288s230 12 340-22v190H0Z"/>
      <path class="near" d="M0 362c200-38 330 2 520-12s380 24 680-20v130H0Z"/>
      <path class="way" d="M776 349c40 14 10 32-110 46-90 10-190 22-226 52h380c60-26 86-46 62-68-18-16-62-26-90-31Z"/>
      <path class="lane" d="M786 351c50 18 40 34-34 50-60 13-104 24-126 46"/>
      <path class="pillar" d="M0 0h196C122 110 62 262 40 446H0ZM1200 0h-196c74 110 134 262 156 446h40Z"/>
      <path class="pillar" d="M0 0h1200v18C900 38 300 38 0 18Z"/>
      <path class="pillar" d="M592 20h16v18h-16Z"/>
      <rect class="pillar" x="506" y="32" width="188" height="52" rx="24"/>
      <rect class="mirror" x="514" y="39" width="172" height="38" rx="18"/>
      <path fill="url(#${n}d)" d="M0 446c240-38 420-46 600-46s360 8 600 46v154H0Z"/>
      <path class="rim" d="M0 446c240-38 420-46 600-46s360 8 600 46"/>
      <path fill="#1a1d20" d="M0 526c300-34 900-34 1200 0v74H0Z"/>
      <path class="seam" d="M0 537c300-34 900-34 1200 0"/>
      <g class="vents"><rect x="792" y="530" width="150" height="48" rx="16"/><rect x="962" y="536" width="150" height="48" rx="16"/>
        <path d="M806 545h122M806 555h122M806 565h122M976 551h122M976 561h122M976 571h122"/></g>
      <path fill="#1d2124" d="M62 470c6-84 88-128 190-128s186 44 192 128Z"/>
      <path class="rim" d="M62 470c6-84 88-128 190-128s186 44 192 128"/>
      <path class="gauge" d="M124 446a58 58 0 0 1 104-36M276 410a58 58 0 0 1 104 36"/>
      <circle cx="252" cy="686" r="262" fill="none" stroke="url(#${n}w)" stroke-width="46"/>
      <circle class="rim" cx="252" cy="686" r="284"/>
      <path fill="#1b1e21" d="M30 640h130c30-46 154-46 184 0h130v40H30Z"/>
    </svg>`,
  )
}

// La línea de la carretera: baja por los márgenes y cruza de lado en cada cambio de sección.
export function drawRoad(main) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.classList.add('road')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = '<path/>'
  main.append(svg)
  const path = svg.firstChild
  let last = ''
  function draw() {
    const width = main.clientWidth,
      height = main.offsetHeight
    const gutter = (width - main.querySelector('.block').clientWidth) / 2
    const edge = gutter < 30 ? 7 : Math.min(gutter * 0.5, 56),
      turn = Math.max(20, Math.min(56, gutter * 0.9))
    const cuts = [...main.children].filter((el) => el.matches('section')).map((el) => el.offsetTop).slice(1)
    let right = true,
      d = `M-10 ${cuts[0]}`
    cuts.forEach((y, i) => {
      const x = right ? width - edge : edge,
        s = right ? 1 : -1,
        next = cuts[i + 1] ?? height + 80
      d += `H${x - s * turn}Q${x} ${y} ${x} ${y + turn}V${next - turn}Q${x} ${next} ${x - s * turn} ${next}`
      right = !right
    })
    if (d === last) return
    last = d
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    svg.style.height = height + 'px'
    path.setAttribute('d', d)
  }
  new ResizeObserver(draw).observe(main)
  draw()
}
