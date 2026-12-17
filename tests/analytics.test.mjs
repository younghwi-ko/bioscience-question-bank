import test from 'node:test'
import assert from 'node:assert/strict'
import { isAnalyticsSite } from '../src/analytics.ts'

test('analytics is restricted to the production question bank', () => {
  assert.equal(isAnalyticsSite('younghwi-ko.github.io', '/bioscience-question-bank/'), true)
  assert.equal(isAnalyticsSite('younghwi-ko.github.io', '/bioscience-question-bank'), true)
  assert.equal(isAnalyticsSite('younghwi-ko.github.io', '/chemistry-flashcards/'), false)
  assert.equal(isAnalyticsSite('younghwi-ko.github.io', '/bioscience-question-bank-other/'), false)
  assert.equal(isAnalyticsSite('localhost', '/bioscience-question-bank/'), false)
})
