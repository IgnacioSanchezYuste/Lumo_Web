// Imagen social de 1200 × 630, con los modelos actuales. Necesita el servidor de desarrollo en localhost:5173.
import { createRequire } from 'node:module'
import sharp from 'sharp'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 })
const body = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Fredoka; src: url(/fonts/fredoka.woff2); font-weight: 300 700 }
@font-face { font-family: Atkinson; src: url(/fonts/atkinson-hyperlegible-next.woff2); font-weight: 100 900 }
* { margin: 0; box-sizing: border-box }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #0b0d10;
  background: linear-gradient(#dfeaf4, #f2f5f8 62%); font: 27px/1.4 Atkinson }
.dash { position: absolute; left: -200px; right: -200px; bottom: -70px; height: 232px; border-radius: 50% 50% 0 0 / 22% 22% 0 0;
  background: linear-gradient(#4a5159, #2b2f33 20%, #1b1e22 24%, #2b2f33 27%, #15181b) }
.road { position: absolute; left: 0; right: 0; bottom: 20px; height: 4px;
  background: repeating-linear-gradient(90deg, #ff5a36 0 26px, transparent 26px 44px) }
.text { position: absolute; left: 60px; top: 58px; width: 590px }
b { display: block; margin: 34px 0 10px; font-size: 25px }
h1 { font: 600 66px/1.02 Fredoka; letter-spacing: -.025em }
p { margin-top: 18px }
small { position: absolute; left: 60px; bottom: 46px; color: #f2f5f8; font-size: 23px }
canvas { position: absolute; width: 330px; height: 440px }
</style><div class="dash"></div><div class="road"></div>
<div class="text"><img src="/logo-light.svg" width="118" alt=""><b>Tú conduces. Milo va contigo.</b>
<h1>El copiloto que va en tu salpicadero.</h1><p>Rutas, gasolineras y mensajes por voz.<br>El móvil, en el bolsillo.</p></div>
<small>Prototipo en desarrollo · Hyperfocus, Toledo</small>
<canvas id="milo" style="left:610px;top:112px"></canvas><canvas id="portatil" style="left:868px;top:82px"></canvas>`
await p.route('http://localhost:5173/', (r) => r.fulfill({ contentType: 'text/html', body }))
await p.goto('http://localhost:5173/')
await p.evaluate(async () => {
  const stage = (await import('/src/scene.js')).createStage()
  for (const id of ['milo', 'portatil']) {
    await stage.load(id)
    stage.paint(document.getElementById(id), { id, lift: Number(id === 'portatil') })
  }
  await document.fonts.ready
})
await sharp(await p.screenshot()).resize(1200, 630).jpeg({ quality: 88 }).toFile('public/og.jpg')
await b.close()
