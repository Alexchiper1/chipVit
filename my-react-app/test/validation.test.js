import test from 'node:test'
import assert from 'node:assert/strict'
import { validMeasurements, validDonationLink } from '../src/utils/validation.js'

test('adult profiles require finite positive measurements', () => {
  const valid = { age: '18', height: '175', weight: '70.5' }
  assert.ok(validMeasurements(valid))
  for (const patch of [{ age: 17 }, { age: 121 }, { age: 19.5 }, { height: '' }, { weight: -1 }, { height: Infinity }]) {
    assert.equal(validMeasurements({ ...valid, ...patch }), false)
  }
})

test('only allow approved donation destinations, with test mode restricted to development', () => {
  assert.ok(validDonationLink('https://buy.stripe.com/example'))
  assert.ok(validDonationLink('https://buy.stripe.com/test_example', true))
  assert.ok(validDonationLink('https://www.paypal.com/donate/?example'))
  for (const url of [undefined, 'http://paypal.me/example', 'https://buy.stripe.com.evil.example/a', 'https://buy.stripe.com/test_example', 'https://buy.stripe.com/%74est_example', 'https://www.paypal.com/other']) {
    assert.equal(validDonationLink(url), false)
  }
})
