import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { cart, cartVisible, checkout, publicLink, returnState } from '../src/reservation.js'

test('suggestion, edits, mixed totals and return', () => {
  const c = cart()
  c.select('portatil')
  assert.deepEqual(c.items, { milo: 0, portatil: 1 })
  for (const [m, p, n] of [
    [1, 0, 1],
    [0, 1, 2],
    [1, 1, 3],
    [2, 1, 4],
    [1, 3, 7],
    [99, 99, 297],
    [0, 0, 0],
  ]) {
    c.set('milo', m)
    c.set('portatil', p)
    c.select('milo')
    assert.equal(c.total, n)
    assert.deepEqual(cart(c.items).items, { milo: m, portatil: p })
    assert.equal(cart(c.items).total, n)
  }
})
test('invalid inputs never change quantities', () => {
  const c = cart()
  for (const value of [-1, 1.2, 100, '', ' ', '1e2', '02', NaN]) assert.equal(c.set('milo', value), false)
  assert.equal(c.total, 1)
})
test('one request, preserves query and model split, no personal data', async () => {
  const url = 'https://checkout.stripe.com/test?mock=1&mode=test'
  const requests = [],
    links = []
  const start = checkout(
    async (body) => {
      requests.push(body)
      return { url }
    },
    (link) => links.push(link),
  )
  const items = { milo: 1, portatil: 1, name: 'Demo' }
  await Promise.all([start(items, 'es'), start(items, 'es')])
  await start({ milo: 0, portatil: 0 }, 'es')
  await start({ milo: -1, portatil: 2 }, 'es')
  assert.deepEqual(requests, [{ quantities: { milo: 1, portatil: 1 }, locale: 'es' }])
  assert.deepEqual(links, [url])
})
test('network failure retry, invalid origin and disabled service', async () => {
  let count = 0
  const start = checkout(async () => {
    if (!count++) throw Error('offline')
    return { url: 'https://checkout.stripe.com.invalid/' }
  }, assert.fail)
  await assert.rejects(start(cart().items, 'en'), /offline/)
  await assert.rejects(start(cart().items, 'en'), /checkout/)
  await checkout(null, assert.fail)(cart().items, 'es')
  assert.equal(count, 2)
})
test('return URL cannot attest payment', () => {
  assert.equal(returnState('?reserva=ok'), 'check')
  assert.equal(returnState('?reserva=cancel'), 'cancel')
  assert.equal(returnState(''), '')
})
test('the cart stays hidden unless reservations open or the dev simulator is on', () => {
  assert.equal(cartVisible({}), false)
  assert.equal(cartVisible({ VITE_RESERVATIONS_OPEN: 'false' }), false)
  assert.equal(cartVisible({ VITE_RESERVATIONS_OPEN: '1' }), false)
  assert.equal(cartVisible({ VITE_RESERVATIONS_OPEN: 'true' }), true)
  assert.equal(cartVisible({ DEV: true, VITE_RESERVATION_MOCK: 'success' }), true)
  assert.equal(cartVisible({ DEV: false, VITE_RESERVATION_MOCK: 'success' }), false)
})
test('only HTTPS links without credentials are published', () => {
  for (const bad of [undefined, '', '#', 'javascript:alert(1)', 'http://example.test', 'https://a:b@example.test'])
    assert.equal(publicLink(bad), undefined)
  assert.equal(publicLink('https://example.test/legal'), 'https://example.test/legal')
})
