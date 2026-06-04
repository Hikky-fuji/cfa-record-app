import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import {
  getOverallStats,
  getSubjectStats,
  getRecentSessions,
  SUBJECTS,
} from '../utils/helpers'
import SessionCard from '../components/SessionCard'

export default function HomePage() {
  const { data } = useData()
  const navigate = useNavigate()
  const sessions = data.sessions ?? []
  const stats = getOverallStats(sessions)
  const subjectStats = getSubjectStats(sessions)
  const recent = getRecentSessions(sessions, 6)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">ホーム</h1>
        <button className="btn-primary" onClick={() => navigate('/record')}>
          ＋ 記録入力
        </button>
      </div>

      {/* Summary cards */}
      <div className="home-cards">
        <div className="home-card">
          <div className="home-card-value">{sessions.length}</div>
          <div className="home-card-label">記録済みセッション</div>
        </div>
        <div className="home-card">
          <div className="home-card-value">{stats.total}</div>
          <div className="home-card-label">総問題数</div>
        </div>
        <div className="home-card accent">
          <div className="home-card-value">
            {stats.accuracy != null ? `${stats.accuracy}%` : '—'}
          </div>
          <div className="home-card-label">総合正答率</div>
        </div>
        <div className="home-card danger">
          <div className="home-card-value">{stats.lowConfidence}</div>
          <div className="home-card-label">🔴 自信度・低</div>
        </div>
        <div className="home-card">
          <div className="home-card-value">{stats.studyDays}</div>
          <div className="home-card-label">学習日数</div>
        </div>
      </div>

      <div className="home-row">
        {/* Subject accuracy */}
        <div className="home-section panel">
          <div className="panel-header">
            <h2 className="panel-title">科目別正答率</h2>
            <button className="btn-link" onClick={() => navigate('/stats')}>詳細 →</button>
          </div>
          {subjectStats.length === 0 ? (
            <p className="empty-text">データがありません</p>
          ) : (
            <div className="subject-bars">
              {subjectStats.map(s => (
                <div key={s.subject} className="subj-bar-row">
                  <span className="subj-bar-label">{s.subject}</span>
                  <div className="subj-bar-track">
                    <div
                      className="subj-bar-fill"
                      style={{
                        width: `${s.accuracy}%`,
                        background: s.accuracy >= 70 ? '#3b82f6' : s.accuracy >= 50 ? '#f59e0b' : '#ef4444',
                      }}
                    />
                  </div>
                  <span className="subj-bar-pct">{s.accuracy}%</span>
                  <span className="subj-bar-count">({s.correct}/{s.total})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent sessions */}
        <div className="home-section panel">
          <div className="panel-header">
            <h2 className="panel-title">最近の記録</h2>
            <button className="btn-link" onClick={() => navigate('/list')}>すべて →</button>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state-sm">
              <p>まだ記録がありません</p>
              <button className="btn-primary" onClick={() => navigate('/record')}>
                最初の記録を入力する
              </button>
            </div>
          ) : (
            <div className="recent-list">
              {recent.map(s => (
                <SessionCard key={s.id} session={s} compact />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
