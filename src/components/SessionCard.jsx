import { useNavigate } from 'react-router-dom'
import { CONFIDENCE } from '../utils/helpers'

export default function SessionCard({ session, compact = false }) {
  const navigate = useNavigate()
  const qs = session.questions ?? []
  const correct = qs.filter(q => q.correct).length
  const accuracy = qs.length > 0 ? Math.round((correct / qs.length) * 100) : null
  const hasLow = qs.some(q => q.confidence === 'low')
  const hasIncorrect = qs.some(q => !q.correct)

  return (
    <div
      className={`session-card ${hasIncorrect ? 'has-incorrect' : ''}`}
      onClick={() => navigate(`/detail/${session.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/detail/${session.id}`)}
    >
      <div className="sc-header">
        <div className="sc-left">
          <span className="sc-mock">{session.mock}</span>
          <span className="sc-vignette">Vignette {session.vignette_number}</span>
        </div>
        <div className="sc-right">
          <span className="sc-date">{session.date}</span>
          {accuracy !== null && (
            <span className={`sc-accuracy ${accuracy >= 75 ? 'good' : accuracy >= 50 ? 'mid' : 'bad'}`}>
              {correct}/{qs.length}問
            </span>
          )}
        </div>
      </div>

      <div className="sc-meta">
        <span className="subject-badge">{session.subject}</span>
        {session.module && <span className="module-badge">{session.module}</span>}
      </div>

      {!compact && (
        <div className="sc-questions">
          {qs.map(q => (
            <span key={q.number} className="q-chip">
              <span className="q-chip-num">Q{q.number}</span>
              <span className={`q-chip-result ${q.correct ? 'correct' : 'incorrect'}`}>
                {q.correct ? '○' : '×'}
              </span>
              <span className="q-chip-conf">
                {CONFIDENCE[q.confidence]?.emoji ?? ''}
              </span>
            </span>
          ))}
          {hasLow && <span className="low-badge">🔴あり</span>}
        </div>
      )}
    </div>
  )
}
