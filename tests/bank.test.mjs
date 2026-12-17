import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shuffle, latestAttempts, parseStudy, sourceLabel } from '../src/study.ts'

const bank = JSON.parse(readFileSync(new URL('../src/bank.json', import.meta.url), 'utf8'))
test('all 217 questions have unique IDs and four distinct choices', () => {
  assert.equal(bank.length, 217)
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length)
  for (const q of bank) {
    assert.equal(q.options.length, 4, q.id)
    assert.equal(new Set(q.options).size, 4, q.id)
    assert.ok(q.options.includes(q.answer), q.id)
    assert.ok(q.question && q.topic && q.source, q.id)
    assert.ok(q.sources.includes(q.source), q.id)
    assert.ok(typeof q.explanation === 'string' && q.explanation.trim().length >= 10, q.id)
  }
})
test('shuffle preserves items and does not mutate input', () => {
  const input = [1, 2, 3, 4]
  assert.deepEqual(shuffle(input, () => 0).sort(), input)
  assert.deepEqual(input, [1, 2, 3, 4])
})
test('latest answer determines wrong-note status', () => {
  const attempts = [{ id: 'a', correct: false, selected: 'x', at: 1 }, { id: 'a', correct: true, selected: 'y', at: 2 }]
  assert.equal(latestAttempts(attempts).get('a').correct, true)
})
test('invalid storage is safe to read', () => {
  assert.deepEqual(parseStudy('{'), { attempts: [], saved: [] })
  assert.deepEqual(parseStudy('{"attempts":[null],"saved":["a","a",2]}'), { attempts: [], saved: ['a'] })
  assert.equal(sourceLabel('B-1'), '족보모음')
  assert.equal(sourceLabel('추가자료 Q-1'), '추가자료')
})

test("supplemented recall topics remain available", () => {
  for (let n = 25; n <= 34; n++) assert.ok(bank.some(q => q.source === `추가자료 R-${n}`))
})
