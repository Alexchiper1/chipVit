import test from 'node:test'
import assert from 'node:assert/strict'
import { authErrorMessage, CONNECTION_ERROR } from '../src/utils/authErrors.js'

test('network and DNS errors show recovery guidance without claiming account deletion', () => {
  for (const message of ['Failed to fetch', 'Network request failed', 'ERR_NAME_NOT_RESOLVED', 'Connection timed out']) {
    assert.equal(authErrorMessage(new Error(message)), CONNECTION_ERROR)
  }
})

test('actionable authentication errors are preserved', () => {
  assert.equal(authErrorMessage(new Error('Invalid login credentials')), 'Invalid login credentials')
  assert.equal(authErrorMessage(new Error('Email not confirmed')), 'Email not confirmed')
})
