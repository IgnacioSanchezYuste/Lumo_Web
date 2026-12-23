// Monta public/app/demo.mp4 y sus subtítulos en inglés: node scripts/demo.mjs
// Usa grabaciones reales del móvil (scripts/clips, sin barra de estado) y las capturas de public/app.
// Necesita Chromium de Playwright y ffmpeg en el PATH. Si cambia la duración, actualiza index.html y check.mjs.
import { chromium } from 'playwright-core'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
// Segundos, imagen o grabación, título, texto y subtítulo. `from` y `speed` recortan y aceleran la grabación.
const scenes = [
  { s: 3.5, title: 'A Milo le hablas en el coche', body: 'Pulsa su botón naranja. Lo oyes por los altavoces del coche.', en: 'You talk to Milo in the car. Press the orange button and listen through the car speakers.' },
  { s: 5, clip: 'mapa', from: 0.6, speed: 1.5, title: '¿Dónde está el coche?', body: 'Míralo en el mapa y síguelo por el camino.', en: 'Where’s the car? Find it on the map and follow it along the way.' },
  { s: 5, clip: 'motor', from: 2, speed: 1, title: 'El motor, en directo', body: 'Depósito, autonomía y temperatura. Con lector OBD.', en: 'Live engine data: fuel, range and temperature. Needs an OBD reader.' },
  { s: 3.5, image: 'gastos', title: 'ITV y gastos', body: 'Milo te avisa un mes antes.', en: 'Inspections and expenses. Milo reminds you a month ahead.' },
  { s: 8, clip: 'viajes', from: 0, speed: 1.35, title: 'Cada viaje, apuntado', body: 'La ruta, el tiempo, el consumo y la velocidad.', en: 'Every trip is logged: route, time, fuel use and speed.' },
  { s: 3.5, image: 'recados', title: '«Al llegar a casa…»', body: 'Pídeselo en el coche. Aquí tienes la lista.', en: '“When I get home…” Ask in the car and see the list here.' },
  { s: 3.5, image: 'familia', title: 'Con tu familia', body: 'Decide quién conduce y quién solo mira.', en: 'Bring your family. Decide who drives and who can only look.' },
  { s: 3.5, image: 'mensajes', title: 'Escribe al coche', body: 'Milo lee el mensaje en voz alta a quien conduce.', en: 'Text the car. Milo reads the message out to the driver.' },
  { s: 4, clip: 'avisos', from: 0, speed: 1, title: '¿Han llegado ya?', body: 'Llegadas, salidas, velocidad o poca gasolina.', en: 'Are they there yet? Arrivals, departures, speed or low fuel.' },
  { s: 4, image: 'caracter', title: 'Milo, a tu gusto', body: 'Elige su voz, su carácter y cómo te llama.', en: 'Milo, your way. Choose the voice, personality and what Milo calls you.' },
  { s: 3.5, image: 'conducir', title: 'Que hable lo justo', body: 'Sonidos, radares y modo sobrio.', en: 'Just enough talking: sounds, speed cameras and plain mode.' },
]
const fps = 30
const total = scenes.reduce((sum, { s }) => sum + s, 0)
const [W, H] = [960, 1200]
const phone = { x: 412, y: 74, w: 504, h: 1036 }

const url = async (path, type) => `data:${type};base64,${(await readFile('public/' + path)).toString('base64')}`
const fonts = {
  Fredoka: await url('fonts/fredoka.woff2', 'font/woff2'),
  Atkinson: await url('fonts/atkinson-hyperlegible-next.woff2', 'font/woff2'),
}
const logo = await url('logo-dark.svg', 'image/svg+xml')
const milo = await url('vistas/milo-frente.webp', 'image/webp')
const css = `${Object.entries(fonts)
  .map(([name, src]) => `@font-face{font-family:${name};src:url(${src});font-weight:200 800}`)
  .join('')}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:#f8fbff;font:500 33px/1.32 Atkinson}
.hole{position:absolute;left:${phone.x}px;top:${phone.y}px;width:${phone.w}px;height:${phone.h}px;border-radius:44px;box-shadow:0 0 0 7px #090e14,0 0 0 10px #8198b0,0 0 0 2000px #17222e}
.text{position:absolute;left:44px;top:300px;width:326px}h1{font:600 54px/1.06 Fredoka;margin-bottom:24px;text-wrap:balance}
.logo{position:absolute;left:44px;top:74px;width:140px}small{position:absolute;left:44px;bottom:88px;font-size:24px;color:#b4c3d1;line-height:1.35}
.intro{background:radial-gradient(circle at 50% 66%,#45586b,#17222e 62%);position:absolute;inset:0;text-align:center}
.intro .text{left:90px;top:170px;width:780px}.intro h1{font-size:74px}.intro img.milo{position:absolute;left:215px;top:440px;width:530px}`

const temp = await mkdtemp(join(tmpdir(), 'milo-demo-'))
try {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  for (const [i, { title, body }] of scenes.entries()) {
    const text = `<div class="text"><h1>${title}</h1><p>${body}</p></div><img class="logo" src="${logo}">`
    await page.setContent(
      `<style>${css}</style>` +
        (i
          ? `<div class="hole"></div>${text}<small>App para Android<br>Datos simulados</small>`
          : `<div class="intro">${text}<img class="milo" src="${milo}"><small>Prototipo</small></div>`),
    )
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode())]))
    await page.screenshot({ path: join(temp, i + '.png'), omitBackground: true })
  }
  await browser.close()

  const encode = async (i) => {
    const { s, clip, image, from = 0, speed = 1 } = scenes[i]
    const before = scenes.slice(0, i).reduce((sum, scene) => sum + scene.s, 0)
    const source = clip
      ? ['-ss', String(from), '-i', `scripts/clips/${clip}.mp4`]
      : ['-loop', '1', '-framerate', String(fps), '-i', image ? `public/app/${image}.webp` : join(temp, i + '.png')]
    const filter = [
      `color=0x17222e:s=${W}x${H}:r=${fps}[base]`,
      `[0:v]setpts=(PTS-STARTPTS)/${speed},fps=${fps},scale=${phone.w}:${phone.h}:flags=lanczos,tpad=stop_mode=clone:stop_duration=${s},fade=in:d=0.3:color=0x0b0d10[phone]`,
      `[base][phone]overlay=${phone.x}:${phone.y}[a]`,
      `[a][1:v]overlay=0:0[b]`,
      `color=0xff5a36:s=${W}x12:r=${fps}[bar]`,
      `[b][bar]overlay=x='-W+W*(${before}+t)/${total}':y=${H - 12}[v]`,
    ].join(';')
    await run('ffmpeg', [
      '-v', 'error', '-y', ...source, '-loop', '1', '-framerate', String(fps), '-i', join(temp, i + '.png'),
      '-filter_complex', filter, '-map', '[v]', '-frames:v', String(Math.round(s * fps)),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-threads', '4', '-pix_fmt', 'yuv420p', join(temp, i + '.mp4'),
    ])
  }
  // De tres en tres, para no ahogar el ordenador.
  const queue = [...scenes.keys()]
  await Promise.all([1, 2, 3].map(async () => { while (queue.length) await encode(queue.shift()) }))
  await writeFile(join(temp, 'list.txt'), scenes.map((_, i) => `file '${i}.mp4'`).join('\n'))
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', join(temp, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', 'public/app/demo.mp4'])

  const stamp = (t) => '00:00:' + t.toFixed(3).padStart(6, '0')
  let t = 0
  await writeFile(
    'public/app/demo-en.vtt',
    'WEBVTT\n\n' + scenes.map(({ s, en }) => `${stamp(t)} --> ${stamp((t += s))}\n${en}\n`).join('\n'),
  )
  console.log(total + ' s')
} finally {
  await rm(temp, { recursive: true, force: true })
}
