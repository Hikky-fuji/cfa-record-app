import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import FilterBar, { defaultFilters } from '../components/FilterBar'
import SessionCard from '../components/SessionCard'
import { filterSessions, getMockNames } from '../utils/helpers'

export default function ListPage() {
  const { data } = useData()
  const navigate = useNavigate()
  const [filters, setFilters] = useState(defaultFilters)

  const sessions = data.sessions ?? []
  const mockNames = useMemo(() => getMockNames(sessions), [sessions])

  const sorted = useMemo(
    () => [...sessions].sort((a, b) => {
      if (a.date !== b.date) return b.date?.localeCompare(a.date) ?? 0
      return 0
    }),
    [sessions],
  )

  const filtered = useMemo(
    () => filterSessions(sorted, filters),
    [sorted, filters],
  )

  const quickFilter = (key, val) => setFilters({ ...defaultFilters, [key]: val })

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">記録一覧</h1>
        <button className="btn-primary" onClick={() => navigate('/record')}>
          ＋ 記録入力
        </button>
      </div>

      {/* Quick filter buttons */}
      <div className="quick-filters">
        <button
          className={`qf-btn ${filters.confidence === 'low' ? 'active-low' : ''}`}
          onClick={() => filters.confidence === 'low' ? setFilters(defaultFilters) : quickFilter('confidence', 'low')}
        >
          🔴 自信度・低のみ
        </button>
        <button
          className={`qf-btn ${filters.correct === 'incorrect' ? 'active-bad' : ''}`}
          onClick={() => filters.correct === 'incorrect' ? setFilters(defaultFilters) : quickFilter('correct', 'incorrect')}
        >
          × 不正解のみ
        </button>
        <button
          className={`qf-btn ${filters.hasIncorrect ? 'active-bad' : ''}`}
          onClick={() => setFilters(f => ({ ...f, hasIncorrect: !f.hasIncorrect }))}
        >
          ⚠ 不正解を含む
        </button>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        mockNames={mockNames}
      />

      <div className="list-meta">
        <span className="count-label">
          {filtered.length} 件表示 / 全{sessions.length}件
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          {sessions.length === 0
            ? (
              <>
                <p>まだ記録がありません。</p>
                <button className="btn-primary" onClick={() => navigate('/record')}>
                  記録を入力する
                </button>
              </>
            )
            : <p>フィルター条件に一致する記録がありません。</p>
          }
        </div>
      ) : (
        <div className="session-list">
          {filtered.map(s => (
            <SessionCard key={s.id} session={s} />
          ))}
        </div>
      )}
    </div>
  )
}
