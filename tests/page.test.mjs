import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import * as content from '../src/content.js'

const html = await readFile('index.html', 'utf8')
const sections = [
  'hero',
  'pregunta',
  'viaje',
  'avisos',
  'modelos',
  'app',
  'dentro',
  'necesitas',
  'historia',
  'everywhere',
  'planes',
  'faq',
  'avisame',
]

test('sections keep their order and old links still land somewhere', () => {
  assert.deepEqual(
    [...html.matchAll(/<section id="([^"]+)"/g)].map(([, id]) => id),
    sections,
  )
  const inside = (id) => html.split('<section id="' + id + '"')[1].split('</section>')[0]
  assert.match(inside('pregunta'), /id="hola"/)
  assert.match(inside('modelos'), /id="ficha"/)
  assert.match(inside('avisame'), /id="precio"/)
})
test('every internal link has a target and the menu has five links at most', () => {
  for (const [, anchor] of html.matchAll(/href="#([^"]*)"/g))
    assert.ok(anchor && html.includes('id="' + anchor + '"'), anchor)
  const menu = html.match(/<nav aria-label="Principal">([\s\S]*?)<\/nav>/)[1]
  assert.ok(menu.match(/<a /g).length <= 5)
})
test('every dynamic text exists in both languages', () => {
  const walk = (value, path) => {
    if (Array.isArray(value) && value.length === 2 && value.every((v) => typeof v === 'string')) {
      assert.ok(value[0].trim() && value[1].trim(), path)
      return 1
    }
    if (!value || typeof value !== 'object') return 0
    return Object.entries(value).reduce((n, [k, v]) => n + walk(v, path + '.' + k), 0)
  }
  assert.ok(walk({ ...content }, 'content') > 90)
})
test('nothing on the page promises what the prototype cannot back up', async () => {
  const text = html + (await readFile('src/content.js', 'utf8')) + (await readFile('src/main.js', 'utf8'))
  for (const word of [/revolucionari/i, /inteligente/i, /experiencia única/i, /últimas unidades/i, /\bR2\b/])
    assert.doesNotMatch(text, word)
  assert.equal(text.match(/aún por decidir/gi).length, 1)
  assert.match(text, /No llama al 112/)
  assert.ok(content.alerts.length <= 6)
  assert.ok(content.compare.some((row) => row[2].includes('84,4 mm')))
  for (const [, price] of content.plans) assert.match(price[0], /^(5,99|20|40) €$/)
})
test('search engines and social cards get the same address and description', async () => {
  const pick = (pattern) => html.match(pattern)?.[1]
  const home = pick(/rel="canonical" href="([^"]+)"/)
  assert.match(home, /^https:\/\/.+\/$/)
  assert.equal(pick(/property="og:url" content="([^"]+)"/), home)
  assert.equal(pick(/property="og:image" content="([^"]+)"/), home + 'og.jpg')
  assert.match(await readFile('public/sitemap.xml', 'utf8'), new RegExp('<loc>' + home + '</loc>'))
  assert.match(await readFile('public/robots.txt', 'utf8'), new RegExp('Sitemap: ' + home + 'sitemap.xml'))
  const description = pick(/name="description"\s+content="([^"]+)"/)
  assert.equal(pick(/property="og:description"\s+content="([^"]+)"/), description)
  assert.ok((await readFile('src/main.js', 'utf8')).includes(description))
  // Solo la organización: sin fichas de producto, precios ni valoraciones.
  const data = JSON.parse(pick(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/))
  assert.equal(data['@type'], 'Organization')
  assert.doesNotMatch(JSON.stringify(data), /Product|Offer|price|Rating|Review/)
})
test('no id is used twice', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [])
})
test('every published file is used somewhere', async () => {
  const read = async (dir) =>
    (await Promise.all((await readdir(dir)).map((name) => readFile(dir + '/' + name, 'utf8')))).join('')
  const source = html + (await read('src'))
  const files = (await readdir('public', { recursive: true, withFileTypes: true })).filter((f) => f.isFile())
  assert.ok(files.length > 20)
  for (const { name } of files) {
    if (/^(robots\.txt|sitemap\.xml)$|LICENSE/.test(name)) continue
    const [base] = name.split('.')
    const view = base.match(/^(milo|portatil)-(frente|perfil|detras|alzado|montado|abierto)$/)
    assert.ok(view || source.includes(name) || source.includes("image: '" + base + "'") || /^(milo|portatil)\.glb$/.test(name), name)
  }
})
