export type Question = {
  id: string
  source: string
  sources: string[]
  topic: string
  question: string
  answer: string
  options: string[]
  explanation: string
}
export type Attempt = { id: string; correct: boolean; selected: string; at: number }
export type StudyData = { attempts: Attempt[]; saved: string[] }
export const emptyStudy: StudyData = { attempts: [], saved: [] }

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function latestAttempts(attempts: Attempt[]): Map<string, Attempt> {
  const latest = new Map<string, Attempt>()
  for (const attempt of attempts) latest.set(attempt.id, attempt)
  return latest
}
export function parseStudy(raw: string | null): StudyData {
  try {
    const value = JSON.parse(raw ?? 'null')
    if (!value || !Array.isArray(value.attempts) || !Array.isArray(value.saved)) return emptyStudy
    return {
      attempts: value.attempts.filter((a: Attempt) => typeof a?.id === 'string' && typeof a.correct === 'boolean' && typeof a.selected === 'string' && Number.isFinite(a.at)),
      saved: [...new Set<string>(value.saved.filter((id: unknown) => typeof id === 'string'))],
    }
  } catch { return emptyStudy }
}
export function sourceLabel(source: string): string {
  if (source.includes('생과세 족보.pdf')) return '생과세 족보 PDF'
  const week = source.match(/TalkFile_(\d+)주차/)
  if (week) return `${week[1]}주차 퀴즈`
  if (source.includes('TalkFile_퀴즈.pdf.pdf')) return 'TalkFile 퀴즈'
  if (source.startsWith('추가자료 ')) return '추가자료'
  if (source.startsWith('개념서')) return '개념서 복원'
  if (source.startsWith('B-')) return '족보모음'
  return source.slice(0, 4) + ' 기출'
}
