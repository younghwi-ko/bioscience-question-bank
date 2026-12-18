import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shuffle, latestAttempts, parseStudy, sourceLabel } from '../src/study.ts'

const bank = JSON.parse(readFileSync(new URL('../src/bank.json', import.meta.url), 'utf8'))
test('all 223 questions have unique IDs and four distinct choices', () => {
  assert.equal(bank.length, 223)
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

test('weekly quiz pages link to all reviewed questions', () => {
  const pages = JSON.parse(readFileSync(new URL('../data/folder-sources.json', import.meta.url), 'utf8'))
  assert.equal(Object.keys(pages).length, 15)
  for (const [page, ids] of Object.entries(pages)) {
    assert.equal(ids.length, 4, page)
    for (const id of ids) assert.ok(bank.some(q => q.id === id && q.sources.includes('추가자료 ' + page)), page + ' ' + id)
  }
  assert.equal(sourceLabel('추가자료 TalkFile_3주차 퀴즈.pdf.pdf p.1'), '3주차 퀴즈')
  assert.equal(sourceLabel('추가자료 TalkFile_퀴즈.pdf.pdf p.6'), 'TalkFile 퀴즈')
})

test('all 50 midterm and final PDF items have a linked question', () => {
  const pages = JSON.parse(readFileSync(new URL('../data/folder-pdf-sources.json', import.meta.url), 'utf8'))
  assert.equal(Object.keys(pages).length, 50)
  for (const [item, id] of Object.entries(pages)) {
    assert.ok(bank.some(q => q.id === id && q.sources.includes('추가자료 ' + item)), item)
  }
})

test('all 207 DOCX question positions have linked bank entries', () => {
  const files = JSON.parse(readFileSync(new URL('../data/folder-docx-sources.json', import.meta.url), 'utf8'))
  assert.equal(Object.values(files).flat().length, 207)
  for (const [file, ids] of Object.entries(files)) {
    ids.forEach((id, index) => {
      const source = '추가자료 ' + file + ' 문항 ' + (index + 1)
      assert.ok(bank.some(q => q.id === id && q.sources.includes(source)), source)
    })
  }
})

test('full quiz checkpoints restore every question and reject invalid progress', async () => {
  const { parseFullCheckpoint } = await import('../src/study.ts')
  const ids = bank.map(q => q.id)
  const selected = bank[0].answer
  const answer = { id: ids[0], selected, correct: true, at: 1 }
  const progress = { ids, index: 0, selected, answers: [answer] }
  assert.deepEqual(parseFullCheckpoint(JSON.stringify(progress), bank), progress)
  assert.equal(parseFullCheckpoint('{', bank), null)
  assert.equal(parseFullCheckpoint(JSON.stringify({ ...progress, ids: ids.slice(1) }), bank), null)
  assert.equal(parseFullCheckpoint(JSON.stringify({ ...progress, index: 2 }), bank), null)
  assert.equal(parseFullCheckpoint(JSON.stringify({ ...progress, selected: 'invalid' }), bank), null)
  const next = { ids, index: 1, selected: null, answers: [answer] }
  assert.deepEqual(parseFullCheckpoint(JSON.stringify(next), bank), next)
  const later = { ids, index: 42, selected: null, answers: [answer] }
  assert.deepEqual(parseFullCheckpoint(JSON.stringify(later), bank), later)
  const laterAnswer = { id: ids[42], selected: bank[42].answer, correct: true, at: 2 }
  const outOfOrder = { ids, index: 0, selected, answers: [laterAnswer, answer] }
  assert.deepEqual(parseFullCheckpoint(JSON.stringify(outOfOrder), bank), outOfOrder)
  assert.equal(parseFullCheckpoint(JSON.stringify({ ...later, answers: [answer, answer] }), bank), null)
})
