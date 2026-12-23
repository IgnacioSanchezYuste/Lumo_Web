// Comprueba la web compilada en Chromium. Uso: npm run check -- [carpeta de capturas, o - para no hacerlas] [bloque…]
// Los bloques son independientes y corren de tres en tres.
import { createRequire } from 'node:module'
import { preview, createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const [folder, ...only] = process.argv.slice(2)
const dir = folder === '-' ? '' : folder
if (dir) await mkdir(dir, { recursive: true })

const server = await preview({ base: '/milo/', preview: { port: 4188, host: '127.0.0.1' } })
const url = server.resolvedUrls.local[0]
// Vite lee las variables al crear cada servidor de desarrollo.
async function develop(port, env) {
  process.env.NODE_ENV = 'development'
  Object.assign(process.env, env)
  const dev = await createServer({
    server: { host: '127.0.0.1', port },
    cacheDir: 'node_modules/.vite-check-' + port,
    logLevel: 'error',
  })
  for (const key of Object.keys(env)) delete process.env[key]
  await dev.listen()
  return dev
}
const list = 'https://example.test/lista?origen=web'
const devs = {
  success: await develop(5190, { VITE_RESERVATION_MOCK: 'success' }),
  error: await develop(5191, { VITE_RESERVATION_MOCK: 'error' }),
  open: await develop(5192, {
    VITE_WAITLIST_URL: list,
    VITE_CONTACT_URL: 'https://example.test/contacto',
    VITE_PRIVACY_URL: 'https://example.test/privacidad',
    VITE_LEGAL_URL: 'http://inseguro.test',
    VITE_RESERVATIONS_OPEN: 'true',
  }),
}
const at = (name) => devs[name].resolvedUrls.local[0]
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
async function open(options = {}, address = url, { watch = true, lang, setup } = {}) {
  const p = await browser.newPage(options)
  if (watch) {
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (m) => m.type() === 'error' && issues.push(m.text()))
    p.on('response', (r) => r.status() >= 400 && issues.push(r.url()))
  }
  if (lang) await p.addInitScript((l) => localStorage.setItem('milo.lang', l), lang)
  await setup?.(p)
  await p.goto(address, { waitUntil: 'domcontentloaded' })
  return p
}
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true }
const desktop = { viewport: { width: 1440, height: 900 } }
const visit = async (p, section, wait = 500) => {
  await p.locator(section).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await p.waitForTimeout(wait)
}
const pose = (p, slot) => p.locator(slot + ' canvas').evaluate((c) => JSON.parse(c.dataset.key)[0])
const ready = (p, slot) => p.waitForSelector(slot + '.ready', { timeout: 20000 })
const saveData = (p) =>
  p.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }))
const sections = ['hero', 'pregunta', 'viaje', 'avisos', 'modelos', 'app', 'dentro', 'necesitas', 'historia', 'everywhere', 'planes', 'faq', 'avisame']

const blocks = {}
for (const width of [320, 360, 390, 768, 1024, 1440])
  blocks['ancho ' + width] = async () => {
    const small = width < 700
    const p = await open({ viewport: { width, height: small ? 844 : 900 }, hasTouch: small }, url, { setup: saveData })
    for (const lang of ['en', 'es']) {
      await p.locator('[data-lang=' + lang + ']').click()
      assert.equal(await p.getAttribute('html', 'lang'), lang)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      const header = await p.locator('header').evaluate((el) => el.offsetHeight)
      assert.ok(header <= 74, 'cabecera de una fila: ' + header)
      // Al llegar por un enlace, ningún título queda debajo de la cabecera ni se sale de la pantalla.
      for (const id of [...sections, 'hola', 'precio']) {
        const box = await p.evaluate((id) => {
          document.getElementById(id).scrollIntoView({ behavior: 'instant' })
          const host = document.getElementById(id).closest('section')
          const r = host.querySelector('h1,h2').getBoundingClientRect()
          return [r.top, r.left, r.right, document.querySelector('header').getBoundingClientRect().bottom]
        }, id)
        assert.ok(box[0] >= box[3] && box[1] >= 0 && box[2] <= width, id + ' ' + box)
      }
      const cut = await p.evaluate(() =>
        [...document.querySelectorAll('main :is(h1,h2,h3,p,button,a,li,td,th,summary):not(#compare thead *),footer a')]
          .filter((el) => el.offsetParent && el.textContent.trim() && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline')
          .map((el) => el.textContent.slice(0, 40)),
      )
      assert.deepEqual(cut, [], 'texto cortado')
    }
    if (width === 390) {
      const height = await p.evaluate(() => document.documentElement.scrollHeight)
      console.log('  alto en móvil:', height)
      assert.ok(height <= 11800, 'la página móvil vuelve a crecer: ' + height)
    }
    await p.close()
  }

blocks.idiomas = async () => {
  const p = await open(desktop, url, { setup: saveData })
  const read = () =>
    p.evaluate(() => {
      const found = []
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) {
        const text = walk.currentNode.data.trim()
        if (text && !walk.currentNode.parentElement.closest('script,style,template')) found.push(text)
      }
      for (const el of document.querySelectorAll('[aria-label],[alt]')) found.push(el.getAttribute('aria-label') || el.alt)
      return found
    })
  await p.click('[data-lang=es]')
  const spanish = await read()
  await p.click('[data-lang=en]')
  const english = new Set(await read())
  const fixed = /^(Milo|Milo Everywhere|No|Hyperfocus|· Toledo|hyperfocus\.es|Bluetooth|USB-C|Base|Individual|10°|ES|EN|Español|English|×|·|Ignacio y Máximo|[-\d ×Ø.,:·]+( mm| min| km)?)?$/
  assert.deepEqual([...new Set(spanish)].filter((text) => english.has(text) && !fixed.test(text)), [])
  assert.match(await p.title(), /co-pilot/)
  assert.match(await p.getAttribute('meta[name=description]', 'content'), /Prototype/)
  await p.close()
}

blocks.carga = async () => {
  // El 3D, los modelos y el vídeo quedan fuera de la carga inicial.
  const p = await open(phone)
  await ready(p, '#heroMilo')
  const [loaded, files] = await p.evaluate(() => [
    performance.getEntriesByType('navigation')[0].loadEventStart,
    performance.getEntriesByType('resource').map((r) => [new URL(r.name).pathname, r.startTime]),
  ])
  const start = (pattern) => files.filter(([path]) => pattern.test(path)).map(([, time]) => time)
  const heavy = start(/\/scene-|\.glb$/)
  assert.ok(loaded > 0 && heavy.length >= 2)
  for (const time of heavy) assert.ok(time >= loaded, time + ' < ' + loaded)
  assert.equal(start(/\.mp4$/).length, 0)
  // Cada fuente se pide una sola vez: la precarga apunta al mismo archivo que el CSS.
  assert.equal(start(/\.woff2$/).length, 2)
  await p.close()
}
blocks.enlaces = async () => {
  // Cada enlace lleva a algún sitio, con y sin variables.
  const inspect = (p) =>
    p.evaluate(() =>
      [...document.querySelectorAll('a')].map((a) => {
        const raw = a.getAttribute('href') || ''
        return [a.textContent.trim(), raw, raw.startsWith('#') ? !!document.getElementById(raw.slice(1)) : raw.startsWith('https://')]
      }),
    )
  const p = await open(phone, url, { setup: saveData })
  for (const [text, href, ok] of await inspect(p)) assert.ok(ok, text + ' → ' + href)
  assert.deepEqual(await p.locator('[data-cta]').allTextContents(), ['Pregúntale algo', 'Pregúntale algo'])
  assert.match(await p.innerText('#avisame'), /Aún no hemos abierto la lista/)
  assert.equal(await p.locator('#cart, #links a').count(), 0)
  assert.doesNotMatch(await p.innerText('body'), /\b[12] €|reserva/i)
  await p.locator('#hero [data-cta]').tap()
  await p.waitForFunction(() => location.hash === '#pregunta')
  // Los enlaces antiguos llegan a su sección. La ficha se abre sola.
  for (const [old, now] of [['ficha', 'modelos'], ['hola', 'pregunta'], ['precio', 'avisame']]) {
    const q = await open(phone, url + '#' + old, { setup: saveData })
    await q.waitForTimeout(500)
    const [host, top] = await q.evaluate((id) => {
      const el = document.getElementById(id)
      return [el.closest('section').id, el.getBoundingClientRect().top]
    }, old)
    assert.equal(host, now)
    assert.ok(top > -80 && top < 700, old + ' ' + top)
    if (old === 'ficha') assert.ok(await q.locator('#views img').first().isVisible())
    await q.close()
  }
  await p.close()
  const o = await open(desktop, at('open'), { setup: saveData })
  for (const [text, href, ok] of await inspect(o)) assert.ok(ok, text + ' → ' + href)
  assert.deepEqual(await o.locator('[data-cta]').allTextContents(), ['Avísame cuando salga', 'Avísame cuando salga'])
  assert.deepEqual(
    await o.locator('.cta:not([type=submit])').evaluateAll((links) => links.map((a) => a.href)),
    [list, list, list],
  )
  assert.match(await o.innerText('#hero'), /Pregúntale algo ↓/)
  assert.doesNotMatch(await o.innerText('#avisame'), /Aún no hemos abierto/)
  // El enlace legal sin HTTPS no se publica.
  assert.deepEqual(await o.locator('#links a').allTextContents(), ['Privacidad', 'Contacto'])
  await o.close()
}

blocks.menu = async () => {
  const p = await open(phone, url, { setup: saveData })
  const menu = p.locator('#menu')
  assert.equal(await menu.isVisible(), false)
  await p.locator('#menuButton').tap()
  assert.ok(await menu.isVisible())
  assert.equal(await p.getAttribute('#menuButton', 'aria-expanded'), 'true')
  await p.keyboard.press('Escape')
  assert.equal(await menu.isVisible(), false)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'menuButton')
  await p.keyboard.press('Enter')
  await p.locator('#menu a[href="#planes"]').tap()
  assert.equal(await menu.isVisible(), false)
  assert.equal(await p.evaluate(() => location.hash), '#planes')
  await p.close()
}

blocks.demo = async () => {
  const p = await open(desktop)
  await p.keyboard.press('Tab')
  assert.ok(await p.evaluate(() => document.activeElement.matches('.skip:focus-visible')))
  await ready(p, '#heroPortatil')
  // Portada: girar con ratón y teclado; el botón naranja abre la demo.
  const box = await p.locator('#heroMilo').boundingBox()
  await p.mouse.move(box.x + 60, box.y + box.height * 0.6)
  await p.mouse.down()
  await p.mouse.move(box.x + 200, box.y + box.height * 0.6, { steps: 4 })
  await p.mouse.up()
  await p.waitForTimeout(200)
  assert.ok((await pose(p, '#heroMilo')).turn > 1)
  await p.locator('#heroMilo').press('Home')
  await p.locator('#heroMilo .push').click()
  await p.waitForFunction(() => document.querySelector('#reply').textContent.startsWith('Ruta a casa'), null, { timeout: 9000 })
  assert.equal(await p.innerText('#heard'), 'Llévame a casa')
  await visit(p, '#pregunta')
  await ready(p, '#hello')
  assert.equal((await pose(p, '#hello')).face, 'habla')
  await p.waitForFunction(() => JSON.parse(document.querySelector('#hello canvas').dataset.key)[0].face === 'base', null, { timeout: 6000 })
  const seen = []
  await p.locator('.ask').nth(1).focus()
  await p.keyboard.press('Enter')
  for (let i = 0; i < 40 && seen.at(-1) !== 'habla'; i++) {
    const { face } = await pose(p, '#hello')
    if (seen.at(-1) !== face) seen.push(face)
    await p.waitForTimeout(100)
  }
  assert.deepEqual(seen.filter((face) => face !== 'base'), ['escucha', 'piensa', 'habla'])
  assert.match(await p.innerText('#reply'), /Ana/)
  assert.equal(await p.getAttribute('#reply', 'aria-live'), 'polite')
  // El botón del robot pasa a la frase siguiente y se hunde.
  const sunk = await p.evaluate(async () => {
    document.querySelector('#hello .push').click()
    let most = 0
    for (const end = performance.now() + 450; performance.now() < end; await new Promise(requestAnimationFrame))
      most = Math.max(most, JSON.parse(document.querySelector('#hello canvas').dataset.key)[0].press)
    return most
  })
  assert.ok(sunk > 0.3, 'el botón no se hunde: ' + sunk)
  assert.equal(await p.innerText('#heard'), '¿Dónde echo gasolina barata?')
  // Extras plegados.
  await p.locator('#dress summary').click()
  await p.locator('[data-extra=oreja]').click()
  await p.waitForTimeout(200)
  assert.equal((await pose(p, '#hello')).accessory, 'oreja')
  await p.fill('#name', 'Sara')
  await p.waitForTimeout(250)
  assert.match(await p.innerText('#reply'), /Hola, Sara/)
  assert.equal((await pose(p, '#hello')).face, 'saludo')
  await p.close()
}

blocks.quieto = async () => {
  // Movimiento reducido: contesta sin animar y «Por dentro» no fija la pantalla.
  const p = await open({ ...desktop, reducedMotion: 'reduce' })
  await visit(p, '#pregunta')
  await ready(p, '#hello')
  await p.locator('.ask').nth(2).click()
  await p.waitForTimeout(200)
  assert.match(await p.innerText('#reply'), /dos kilómetros/)
  const before = await pose(p, '#hello')
  assert.deepEqual([before.face, before.time], ['habla', 1])
  await visit(p, '#dentro')
  assert.equal(await p.locator('.pin').evaluate((el) => getComputedStyle(el).position), 'static')
  await p.locator('#parts button').nth(2).click()
  await p.waitForTimeout(250)
  assert.equal((await pose(p, '#exploded')).step, 2)
  await visit(p, '#modelos')
  await p.locator('#lift').click()
  await p.waitForTimeout(200)
  assert.equal((await pose(p, '#modelPortatil')).lift, 1)
  await p.close()
}

blocks.avisos = async () => {
  const p = await open(phone)
  await visit(p, '#avisos')
  await ready(p, '#alertMilo')
  const faces = []
  for (const card of await p.locator('.card').all()) {
    await card.tap()
    await p.waitForTimeout(120)
    assert.equal(await card.getAttribute('aria-pressed'), 'true')
    assert.equal(await p.innerText('#alertSays'), await card.locator('q').textContent())
    faces.push(await card.locator('canvas').evaluate((c) => c.dataset.key.replace(/[\d.]+$/, '')))
  }
  assert.deepEqual(faces, ['aviso', 'habla', 'habla', 'aviso', 'contento', 'sorpresa'])
  assert.match(await p.innerText('#avisos .note'), /pueden fallar/)
  await p.close()
}

blocks.modelos = async () => {
  const p = await open(desktop)
  assert.equal(await p.locator('[data-model]').count(), 2)
  await visit(p, '#modelos')
  await ready(p, '#modelPortatil')
  // Con ratón, arrastrar hacia arriba lo separa.
  const box = await p.locator('#modelPortatil').boundingBox()
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.mouse.down()
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 120, { steps: 5 })
  await p.mouse.up()
  await p.waitForTimeout(900)
  assert.equal((await pose(p, '#modelPortatil')).lift, 1)
  assert.equal(await p.innerText('#lift'), 'Volver a ponerlo')
  await p.locator('#lift').press('Enter')
  await p.waitForTimeout(900)
  assert.equal((await pose(p, '#modelPortatil')).lift, 0)
  // Un selector para toda la página, también tras recargar.
  await p.click('[data-model=portatil]')
  for (const [section, slot] of [['#pregunta', '#hello'], ['#viaje', '#road'], ['#avisos', '#alertMilo'], ['#dentro', '#exploded']]) {
    await visit(p, section, 300)
    await ready(p, slot)
    assert.equal((await pose(p, slot)).id, 'portatil')
  }
  assert.equal(await p.locator('#extras').isVisible(), false)
  await p.locator('#ficha summary').click()
  assert.match(await p.innerText('#metrics'), /84,4 mm/)
  assert.match(await p.innerText('#compare'), /80,6 mm[\s\S]*84,4 mm/)
  assert.match(await p.getAttribute('#scale svg', 'aria-label'), /150 × 72 mm/)
  await p.reload()
  assert.equal(await p.getAttribute('[data-model=portatil]', 'aria-pressed'), 'true')
  await p.click('[data-model=milo]')
  await p.locator('#ficha summary').click()
  assert.match(await p.innerText('#metrics'), /80,6 mm/)
  await p.close()
  // Con el dedo, arrastrar en vertical mueve la página.
  const q = await open(phone)
  await visit(q, '#modelos')
  assert.equal(await q.locator('#modelPortatil').evaluate((el) => getComputedStyle(el).touchAction), 'pan-y pinch-zoom')
  await ready(q, '#modelPortatil')
  await q.locator('#lift').tap()
  await q.waitForTimeout(900)
  assert.equal((await pose(q, '#modelPortatil')).lift, 1)
  await q.close()
}

blocks.dentro = async () => {
  const p = await open(desktop)
  await p.waitForSelector('#heroMilo.ready', { timeout: 20000 })
  const jump = (n) =>
    p.evaluate((n) => {
      const s = document.querySelector('#dentro')
      scrollTo({ top: scrollY + s.getBoundingClientRect().top + n * (s.offsetHeight - innerHeight), behavior: 'instant' })
    }, n)
  assert.ok(await p.evaluate(() => document.querySelector('#dentro').offsetHeight <= innerHeight * 2.05))
  for (const [n, title] of [[0, 'El botón'], [0.375, 'La cara'], [0.625, 'El GPS'], [1, 'La base'], [0.375, 'La cara'], [0, 'El botón']]) {
    await jump(n)
    await p.waitForTimeout(250)
    assert.equal(await p.innerText('#step h3'), title)
    assert.equal(await p.innerText('#parts [aria-pressed=true]'), title)
    assert.equal(await p.innerText('.tag'), title)
  }
  await p.locator('#parts button').nth(3).click()
  await p.waitForFunction(() => document.querySelector('#step h3').textContent === 'La base' && document.querySelector('.tag')?.textContent === 'La base', null, { timeout: 5000 })
  await p.close()
  const q = await open(phone)
  await visit(q, '#dentro')
  await ready(q, '#exploded')
  const y = await q.evaluate(() => scrollY)
  await q.locator('#parts button').nth(1).tap()
  await q.waitForTimeout(1500)
  assert.equal((await pose(q, '#exploded')).step, 1)
  assert.ok(Math.abs((await q.evaluate(() => scrollY)) - y) < 3)
  await q.close()
}

blocks.app = async () => {
  const p = await open({ ...desktop, viewport: { width: 1200, height: 800 } }, url, { setup: saveData, lang: 'en' })
  const click = (selector) => p.locator(selector).click({ timeout: 4000 })
  await visit(p, '#app')
  const seen = new Set()
  for (const topic of ['mapa', 'viajes', 'coche', 'voz', 'familia', 'caracter']) {
    await click('[data-media=' + topic + ']')
    const options = await p.locator('#alternatives button').all()
    for (const option of options.length ? options : [null]) {
      if (option) await option.click()
      assert.match(await p.innerText('#caption'), /Simulated data/)
      if (await p.locator('.enlarge').count()) {
        const file = await p.getAttribute('#screen img', 'src')
        seen.add(file)
        await click('.enlarge')
        await p.locator('#viewer img').evaluate((img) => img.decode())
        assert.equal(await p.getAttribute('#viewer img', 'src'), file)
        await p.keyboard.press('Escape')
      } else assert.ok(await p.locator('.example canvas, .postcard canvas').isVisible())
    }
  }
  assert.equal(seen.size, 5)
  await click('[data-media=viajes]')
  await click('#alternatives button:last-child')
  assert.match(await p.getAttribute('.postcard', 'aria-label'), /No map, streets, start or end/)
  await click('#watch')
  const video = p.locator('#viewer video')
  assert.ok(await video.isVisible())
  if (await video.evaluate((el) => el.canPlayType('video/mp4; codecs="avc1.42E01E"'))) {
    await p.waitForFunction(() => document.querySelector('#viewer video').currentTime > 0, null, { timeout: 5000 })
    assert.equal(await video.evaluate((el) => el.duration), 32)
  }
  await click('#closeViewer')
  await p.waitForSelector('#viewer video', { state: 'detached' })
  await p.evaluate(async () =>
    Promise.all([...document.images].map((img) => ((img.loading = 'eager'), img.src && img.decode()))),
  )
  await p.close()
}

for (const mode of ['webgl', 'glb'])
  blocks['sin ' + mode] = async () => {
    const p = await open(phone, url, {
      watch: mode === 'webgl',
      setup: async (q) => {
        if (mode === 'glb') return q.route('**/*.glb', (r) => r.abort())
        await q.addInitScript(() => {
          const get = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === 'webgl2' ? null : get.call(this, type, ...args)
          }
        })
      },
    })
    await p.waitForTimeout(800)
    assert.equal(await p.locator('.ready').count(), 0)
    assert.ok(await p.locator('#heroMilo img').evaluate((img) => img.naturalWidth > 0))
    await visit(p, '#pregunta')
    await p.locator('.ask').first().tap()
    await p.waitForFunction(() => document.querySelector('#reply').textContent.startsWith('Ruta'), null, { timeout: 5000 })
    assert.ok(await p.locator('#hello canvas').isVisible())
    await visit(p, '#modelos')
    await p.locator('#lift').tap()
    await p.waitForTimeout(200)
    assert.match(await p.getAttribute('#modelPortatil img', 'src'), /portatil-frente/)
    await p.locator('[data-model=portatil]').tap()
    await visit(p, '#dentro')
    await p.locator('#parts button').nth(2).tap()
    await p.waitForTimeout(1200)
    assert.match(await p.getAttribute('#exploded img', 'src'), /portatil-abierto/)
    assert.equal(await p.innerText('#step h3'), 'El GPS')
    await p.close()
  }

for (const mode of ['success', 'error'])
  blocks['carrito ' + mode] = async () => {
    const q = await open(desktop, at(mode), { setup: saveData })
    const send = q.locator('#cart [type=submit]')
    await q.click('#rows .row:first-child button:first-of-type')
    assert.ok(await send.isDisabled())
    await q.click('#rows .row:last-child button:last-child')
    assert.equal(await q.innerText('output b'), '2 €')
    assert.equal(await send.isDisabled(), false)
    for (let i = 0; i < 2; i++) {
      await q.evaluate(() => {
        const form = document.querySelector('#cart')
        form.requestSubmit()
        form.requestSubmit()
      })
      assert.ok(await send.isDisabled())
      await q.waitForSelector('#cart [type=submit]:enabled', { timeout: 2000 })
      assert.match(await q.innerText('#status'), mode === 'error' ? /Vuelve a intentarlo/ : /Simulación local/)
    }
    await q.close()
  }
blocks['carrito abierto'] = async () => {
  const p = await open(desktop, at('open'), { setup: saveData })
  await p.click('[data-model=portatil]')
  assert.equal(await p.inputValue('#portatil'), '1')
  await p.click('#rows .row:first-child button:last-child')
  await p.click('[data-lang=en]')
  assert.equal(await p.innerText('output b'), '€3')
  // Sin servidor de cobros el botón sigue cerrado, aunque el carrito se vea.
  assert.ok(await p.isDisabled('#cart [type=submit]'))
  await p.goto(at('open') + '?reserva=cancel')
  assert.equal(await p.inputValue('#milo'), '1')
  assert.match(await p.innerText('#status'), /returned/)
  await p.goto(at('open') + '?reserva=ok')
  assert.match(await p.innerText('#status'), /cannot verify/)
  await p.close()
}

const lowContrast = (p) =>
  p.evaluate(() => {
    const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number)
    const light = ([r, g, b]) => {
      const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const mix = (top, under) => top.slice(0, 3).map((v, i) => v * (top[3] ?? 1) + under[i] * (1 - (top[3] ?? 1)))
    const back = (el) => {
      if (!el) return [242, 245, 248]
      const color = parse(getComputedStyle(el).backgroundColor)
      return (color[3] ?? 1) === 1 ? color : mix(color, back(el.parentElement))
    }
    const bad = []
    for (const el of document.querySelectorAll('body *')) {
      if (!el.offsetParent || el.closest('svg,.pair,.intro,[disabled],.hidden,.skip')) continue
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue
      const css = getComputedStyle(el)
      const under = back(el)
      const [a, b] = [light(mix(parse(css.color), under)), light(under)].sort((x, y) => y - x)
      const size = parseFloat(css.fontSize)
      const need = size >= 24 || (size >= 18.66 && css.fontWeight >= 700) ? 3 : 4.5
      const ratio = (a + 0.05) / (b + 0.05)
      if (ratio < need) bad.push(ratio.toFixed(2) + ' ' + el.textContent.trim().slice(0, 40))
    }
    return bad
  })
blocks.contraste = async () => {
  const p = await open(desktop, url, { setup: saveData })
  await p.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
  assert.deepEqual(await lowContrast(p), [])
  await p.close()
}
// Mide el contraste con lo que de verdad hay pintado debajo de cada texto: el salpicadero es un degradado
// y el bloque de contraste, que lee colores de fondo, no lo ve. Por eso la portada se mira aquí.
const covers = [
  [[320, 640], [390, 844], [900, 700], [1024, 600], [1280, 640], [1440, 900]],
  [[360, 740], [768, 1024], [901, 600], [1024, 768], [1280, 720], [1915, 812]],
  [[430, 932], [600, 960], [1100, 700], [1366, 768], [1536, 730], [2560, 1300]],
]
async function cover(sizes) {
  const bad = []
  const p = await open(desktop, url, { setup: saveData })
  const texts = p.locator('.intro :is(.eyebrow, h1, p, [data-secondary])')
  assert.equal(await texts.count(), 5)
  for (const [width, height] of sizes)
    for (const lang of ['es', 'en']) {
      await p.setViewportSize({ width, height })
      await p.evaluate((lang) => document.querySelector(`[data-lang=${lang}]`).click(), lang)
      for (const light of ['night', 'rain', 'day']) {
        await p.evaluate(() => document.querySelector('#light').click())
        const where = `${width}x${height} ${lang} ${light} `
        const found = await texts.evaluateAll((list) =>
          list.map((el) => {
            const range = document.createRange()
            range.selectNodeContents(el)
            const { x, y, width, height } = range.getBoundingClientRect()
            const { color, fontSize } = getComputedStyle(el)
            const box = { left: Math.round(x), top: Math.round(y + scrollY), width: Math.floor(width), height: Math.floor(height) }
            return { name: el.textContent.trim().slice(0, 20), color: color.match(/[\d.]+/g).slice(0, 3), large: parseFloat(fontSize) >= 24, box }
          }),
        )
        const lamp = await p.locator('#light').boundingBox()
        const bottom = Math.max(...found.map(({ box }) => box.top + box.height)) + 2
        const shot = await p.screenshot({
          clip: { x: 0, y: 0, width, height: bottom },
          fullPage: true,
          scale: 'css',
          style: '.intro { visibility: hidden } *, ::before { animation: none !important }',
        })
        const lum = (rgb) =>
          rgb
            .map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
        for (const { name, color, large, box } of found) {
          const { left, top } = box
          if (left < lamp.x + lamp.width && lamp.x < left + box.width && top < lamp.y + lamp.height && lamp.y < top + box.height)
            bad.push(where + name + ' pisa el botón de la luz')
          const under = await sharp(shot).extract(box).removeAlpha().raw().toBuffer()
          const ink = lum(color.map(Number))
          const ratios = []
          for (let i = 0; i < under.length; i += 21) {
            const back = lum([under[i], under[i + 1], under[i + 2]])
            ratios.push((Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05))
          }
          // Se descarta el 2 % peor: son las estrellas, de un píxel, y no tapan ninguna letra.
          const worst = ratios.sort((a, b) => a - b)[Math.floor(ratios.length * 0.02)]
          if (worst < (large ? 3 : 4.5)) bad.push(where + name + ' ' + worst.toFixed(2))
        }
      }
    }
  assert.deepEqual(bad, [])
  await p.close()
}
covers.forEach((sizes, i) => (blocks['portada' + (i + 1)] = () => cover(sizes)))
blocks.extras = async () => {
  const p = await open(desktop)
  await ready(p, '#heroMilo')
  // La luz, también con el teclado, y con la etiqueta en el idioma actual. El salpicadero no cambia.
  await p.locator('#light').focus()
  const dashboard = () => p.evaluate(() => getComputedStyle(document.querySelector('.pair'), '::before').backgroundImage)
  const black = await dashboard()
  for (const name of ['night', 'rain', 'day']) {
    await p.keyboard.press('Enter')
    assert.equal(await p.getAttribute('#hero', 'data-light'), name)
    assert.equal(await dashboard(), black)
  }
  assert.equal(await p.getAttribute('#light', 'aria-label'), 'Luz: de día. Cambiar')
  // Girarlo mucho lo marea; luego mira al frente y se le pasa. Un giro normal no.
  const face = () => p.locator('#heroMilo canvas').evaluate((c) => JSON.parse(c.dataset.key)[0])
  await p.locator('#heroMilo').focus()
  for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowRight')
  await p.waitForTimeout(150)
  assert.notEqual((await face()).face, 'mareo')
  for (let i = 0; i < 24; i++) await p.keyboard.press('ArrowRight')
  await p.waitForFunction(() => document.querySelector('#heroMilo canvas').dataset.key.includes('mareo'), null, { timeout: 3000 })
  await p.waitForFunction(
    () => {
      const { face, turn } = JSON.parse(document.querySelector('#heroMilo canvas').dataset.key)[0]
      return face !== 'mareo' && Math.abs(Math.sin(turn / 2)) < 0.15
    },
    null,
    { timeout: 6000 },
  )
  // ¿Me sirve? No promete compatibilidad ni con todo a favor.
  await p.locator('.fits summary').click()
  const say = (i, value) => p.locator('[name=fit' + i + '][value=' + value + ']').check()
  for (const i of [0, 1]) await say(i, 'yes')
  assert.equal(await p.textContent('#fitsResult'), '')
  await say(2, 'no')
  assert.match(await p.textContent('#fitsResult'), /no tiene batería/)
  await say(2, 'yes')
  assert.match(await p.textContent('#fitsResult'), /Aún tenemos que probar/)
  await p.locator('[data-lang=en]').click()
  assert.match(await p.textContent('#fitsResult'), /still need to test/)
  // La imagen del cierre sigue al modelo elegido.
  await p.locator('[data-model=portatil]').click()
  assert.match(await p.getAttribute('.closing img', 'src'), /portatil/)
  await p.close()
  const q = await open({ ...desktop, reducedMotion: 'reduce' }, url, { setup: saveData })
  for (let i = 0; i < 2; i++) await q.locator('#light').click()
  assert.equal(await q.evaluate(() => getComputedStyle(document.querySelector('#hero'), '::before').animationName), 'none')
  await q.close()
}

if (dir)
  for (const width of [320, 390, 768, 1440])
    blocks['capturas ' + width] = async () => {
      const height = width < 700 ? 844 : 900
      for (const [lang, model] of [['es', 'milo'], ['es', 'portatil'], ['en', 'milo'], ['en', 'portatil']]) {
        const p = await open({ viewport: { width, height }, hasTouch: width < 700 }, url, { lang })
        await p.evaluate((model) => document.querySelector('[data-model=' + model + ']').click(), model)
        await ready(p, '#heroPortatil')
        for (const id of [...sections, 'pie']) {
          await visit(p, id === 'pie' ? 'footer' : '#' + id, 350)
          await p.screenshot({ path: join(dir, [width, lang, model, id].join('-') + '.png') })
        }
        await p.close()
      }
    }

const chosen = Object.entries(blocks).filter(([name]) => !only.length || only.some((word) => name.includes(word)))
const failed = []
const began = Date.now()
try {
  const queue = [...chosen]
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const [name, run] = queue.shift()
        const start = Date.now()
        try {
          await run()
          console.log('✓', name, ((Date.now() - start) / 1000).toFixed(1) + ' s')
        } catch (error) {
          failed.push(name)
          console.log('✗', name, error.message.slice(0, 700))
        }
      }
    }),
  )
  assert.deepEqual(issues, [], 'errores en la consola')
  assert.deepEqual(failed, [])
  console.log('OK ·', chosen.length, 'bloques ·', Math.round((Date.now() - began) / 1000), 's')
} finally {
  await browser.close()
  server.httpServer.close()
  await Promise.all(Object.values(devs).map((dev) => dev.close()))
}
