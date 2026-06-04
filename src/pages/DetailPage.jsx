import { useParams, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { CONFIDENCE } from '../utils/helpers'

export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, deleteSession } = useData()

  const session = (data.sessions ?? []).find(s => s.id === id)

  if (!session) {
    return (
      <div className="page">
        <button className="back-btn" onClick={() => navigate('/list')}>← 一覧に戻る</button>
        <p>記録が見つかりません。</p>
      </div>
    )
  }

  const qs = session.questions ?? []
  const correct = qs.filter(q => q.correct).length

  const handleDelete = () => {
    if (window.confirm('この記録を削除しますか？この操作は取り消せません。')) {
      deleteSession(id)
      navigate('/list')
    }
  }

  // Find other sessions for the same Mock + Vignette number
  const relatedSessions = (data.sessions ?? [])
    .filter(s => s.id !== id && s.mock === session.mock && s.vignette_number === session.vignette_number)
    .sort((a, b) => b.date?.localeCompare(a.date) ?? 0)

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate('/list')}>← 一覧に戻る</button>

      <div className="detail-header">
        <div>
          <h1 className="detail-mock">{session.mock}</h1>
          <div className="detail-sub">
            <span className="subject-badge">{session.subject}</span>
            {session.module && <span className="module-badge">{session.module}</span>}
            <span className="detail-info">Vignette {session.vignette_number}</span>
            <span className="detail-info">{session.date}</span>
          </div>
        </div>
        <div className="detail-actions">
          <button className="btn-secondary-outline btn-sm" onClick={() => navigate(`/record/${id}`)}>
            編集
          </button>
          <button className="btn-danger btn-sm" onClick={handleDelete}>
            削除
          </button>
        </div>
      </div>

      {/* Score summary */}
      <div className="detail-score-bar">
        <span className="score-fraction">{correct} / {qs.length} 正解</span>
        <span
          className="score-pct"
          style={{
            color: correct / qs.length >= 0.75 ? '#2563eb'
              : correct / qs.length >= 0.5 ? '#d97706'
              : '#dc2626',
          }}
        >
          {qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0}%
        </span>
      </div>

      {/* Questions */}
      <div className="detail-questions">
        {qs.map(q => {
          const conf = CONFIDENCE[q.confidence]
          return (
            <div
              key={q.number}
              className={`detail-q-card ${q.correct ? 'dq-correct' : 'dq-incorrect'}`}
            >
              <div className="dq-top">
                <span className="dq-num">Q{q.number}</span>
                <span className={`dq-result ${q.correct ? 'correct' : 'incorrect'}`}>
                  {q.correct ? '○ 正解' : '× 不正解'}
                </span>
                {conf && (
                  <span
                    className="dq-conf"
                    style={{ background: conf.bg, color: conf.color, border: `1px solid ${conf.border}` }}
                  >
                    {conf.emoji} {conf.label}
                  </span>
                )}
              </div>
              {q.memo && (
                <p className="dq-memo">{q.memo}</p>
              )}
            </div>
          )
        })}
      </div>

      {/* Related sessions (same mock + vignette number) */}
      {relatedSessions.length > 0 && (
        <div className="related-section">
          <h3 className="section-title">同じVignetteの過去記録</h3>
          <div className="related-list">
            {relatedSessions.map(s => {
              const rqs = s.questions ?? []
              const rc = rqs.filter(q => q.correct).length
              return (
                <div
                  key={s.id}
                  className="related-item"
                  onClick={() => navigate(`/detail/${s.id}`)}
                >
                  <span className="related-date">{s.date}</span>
                  <span className="related-score">{rc}/{rqs.length} 正解</span>
                  <div className="related-chips">
                    {rqs.map(q => (
                      <span key={q.number} className="rc-chip">
                        <span className={q.correct ? 'correct' : 'incorrect'}>
                          {q.correct ? '○' : '×'}
                        </span>
                        <span>{CONFIDENCE[q.confidence]?.emoji ?? ''}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
