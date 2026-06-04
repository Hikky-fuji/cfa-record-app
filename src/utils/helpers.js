export const SUBJECTS = [
  'Ethics',
  'FSA',
  'Equity',
  'Fixed Income',
  'Derivatives',
  'Economics',
  'Quant',
  'Portfolio',
  'Alt Investments',
  'Corp Issuers',
]

export const CONFIDENCE = {
  low:    { emoji: '🔴', label: '低', color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' },
  medium: { emoji: '🟡', label: '中', color: '#d97706', bg: '#fef3c7', border: '#fcd34d' },
  high:   { emoji: '🔵', label: '高', color: '#2563eb', bg: '#dbeafe', border: '#93c5fd' },
}

export const getOverallStats = (sessions) => {
  let total = 0, correct = 0, low = 0
  sessions.forEach(s => {
    ;(s.questions ?? []).forEach(q => {
      total++
      if (q.correct) correct++
      if (q.confidence === 'low') low++
    })
  })
  const dates = new Set(sessions.map(s => s.date).filter(Boolean))
  return {
    total,
    correct,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : null,
    lowConfidence: low,
    sessionCount: sessions.length,
    studyDays: dates.size,
  }
}

export const getSubjectStats = (sessions) => {
  const map = {}
  sessions.forEach(s => {
    if (!map[s.subject]) {
      map[s.subject] = { subject: s.subject, total: 0, correct: 0, low: 0 }
    }
    ;(s.questions ?? []).forEach(q => {
      map[s.subject].total++
      if (q.correct) map[s.subject].correct++
      if (q.confidence === 'low') map[s.subject].low++
    })
  })
  return Object.values(map)
    .map(s => ({
      ...s,
      accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
}

// Weekly aggregation for confidence trend
export const getConfidenceTrend = (sessions) => {
  if (sessions.length === 0) return []
  const weekMap = {}
  sessions.forEach(s => {
    if (!s.date) return
    const d = new Date(s.date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    const mon = new Date(d)
    mon.setDate(diff)
    const weekKey = mon.toISOString().slice(0, 10)
    if (!weekMap[weekKey]) {
      weekMap[weekKey] = { week: weekKey, low: 0, medium: 0, high: 0 }
    }
    ;(s.questions ?? []).forEach(q => {
      if (q.confidence && weekMap[weekKey][q.confidence] !== undefined) {
        weekMap[weekKey][q.confidence]++
      }
    })
  })
  return Object.values(weekMap).sort((a, b) => a.week.localeCompare(b.week))
}

export const filterSessions = (sessions, filters) => {
  return sessions.filter(s => {
    if (filters.subject && s.subject !== filters.subject) return false
    if (filters.mock && !s.mock?.toLowerCase().includes(filters.mock.toLowerCase())) return false
    if (filters.module && !s.module?.toLowerCase().includes(filters.module.toLowerCase())) return false

    const qs = s.questions ?? []

    if (filters.confidence) {
      if (!qs.some(q => q.confidence === filters.confidence)) return false
    }
    if (filters.correct === 'incorrect') {
      if (!qs.some(q => !q.correct)) return false
    } else if (filters.correct === 'correct') {
      if (!qs.some(q => q.correct)) return false
    }
    if (filters.hasIncorrect) {
      if (!qs.some(q => !q.correct)) return false
    }
    return true
  })
}

export const getMockNames = (sessions) => {
  return [...new Set(sessions.map(s => s.mock).filter(Boolean))].sort()
}

export const getRecentSessions = (sessions, n = 5) => {
  return [...sessions]
    .sort((a, b) => {
      if (a.date !== b.date) return b.date?.localeCompare(a.date) ?? 0
      return 0
    })
    .slice(0, n)
}
