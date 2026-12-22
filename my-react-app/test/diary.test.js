import test from 'node:test'
import assert from 'node:assert/strict'
import { eraseDiary, exportDiary } from '../src/utils/diary.js'

test('export and withdrawal are scoped to this diary', () => {
  class Storage {
    getItem(k) { return this[k] }
    removeItem(k) { delete this[k] }
  }
  const storage = Object.assign(new Storage(), {
    chipvit_browser_state_v1: 'diary', chipvit_browser_custom_barcode_products_v1: 'food',
    simplevit_state_v1: 'legacy', unrelated: 'other'
  })
  const data = JSON.parse(exportDiary(storage, { days: { today: {} }, token: 'secret' }))
  assert.deepEqual(data.days, { today: {} })
  assert.equal(data.token, undefined)
  assert.deepEqual(Object.values(data.stored), ['diary', 'food'])
  eraseDiary(storage)
  assert.deepEqual(Object.keys(storage), ['simplevit_state_v1', 'unrelated'])
})
