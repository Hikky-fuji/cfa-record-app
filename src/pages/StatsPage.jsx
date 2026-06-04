import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area, Legend,
} from 'recharts'
import { useData } from '../context/DataContext'
import {
  getSubjectStats,
  getConfidenceTrend,
  getOverallStats,
  CONFIDENCE,
} from '../utils/helpers'

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tt-label">{label}</p>
      <p className="tt-val">{payload[0].value}%</p>
      <p className="tt-sub">{payload[0].payload.correct}/{payload[0].payload.total}問</p>
    </div>
  )
}

const TrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tt-label">週: {label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="tt-val">
          {CONFIDENCE[p.dataKey]?.emoji} {CONFIDENCE[p.dataKey]?.label}: {p.value}問
        </p>
      ))}
    </div>
  )
}

export default function StatsPage() {
  const { data } = useData()
  const sessions = data.sessions ?? []
  const stats = getOverallStats(sessions)
  const subjectStats = getSubjectStats(sessions)
  const trend = getConfidenceTrend(sessions)
  const weakSubjects = [...subjectStats].slice(0, 5)

  const barColor = (rate) =>
    rate >= 70 ? '#3b82f6' : rate >= 50 ? '#f59e0b' : '#ef4444'

  if (sessions.length === 0) {
    return (
      <div className="page">
        <h1 className="page-title">統計</h1>
        <div className="empty-state">記録がありません。記録入力から問題の結果を記録してください。</div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="page-title">統計</h1>

      {/* Overall summary */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-val">{sessions.length}</div>
          <div className="stat-lbl">記録セッション数</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats.total}</div>
          <div className="stat-lbl">総問題数</div>
        </div>
        <div className="stat-card">
          <div
            className="stat-val"
            style={{
              color: stats.accuracy == null ? '#9ca3af'
                : stats.accuracy >= 70 ? '#2563eb'
                : stats.accuracy >= 50 ? '#d97706'
                : '#dc2626',
            }}
          >
            {stats.accuracy != null ? `${stats.accuracy}%` : '—'}
          </div>
          <div className="stat-lbl">総合正答率</div>
        </div>
        <div className="stat-card stat-card-danger">
          <div className="stat-val">{stats.lowConfidence}</div>
          <div className="stat-lbl">🔴 自信度・低</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats.studyDays}</div>
          <div className="stat-lbl">学習日数</div>
        </div>
      </div>

      {/* Subject accuracy bar chart */}
      {subjectStats.length > 0 && (
        <div className="chart-card">
          <h2 className="chart-title">科目別正答率</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={subjectStats}
              layout="vertical"
              margin={{ top: 4, right: 60, left: 120, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={v => `${v}%`}
                tick={{ fontSize: 11, fill: '#718096' }}
              />
              <YAxis
                type="category"
                dataKey="subject"
                tick={{ fontSize: 12, fill: '#4a5568' }}
                width={110}
              />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="accuracy" name="正答率" radius={[0, 4, 4, 0]} barSize={22}>
                {subjectStats.map((entry, i) => (
                  <Cell key={i} fill={barColor(entry.accuracy)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <span className="leg"><span className="leg-dot" style={{ background: '#3b82f6' }} />70%以上</span>
            <span className="leg"><span className="leg-dot" style={{ background: '#f59e0b' }} />50〜69%</span>
            <span className="leg"><span className="leg-dot" style={{ background: '#ef4444' }} />50%未満</span>
          </div>
        </div>
      )}

      {/* Confidence trend */}
      {trend.length >= 2 && (
        <div className="chart-card">
          <h2 className="chart-title">自信度の推移（週別）</h2>
          <p className="chart-sub">各週の自信度別問題数の変化</p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <defs>
                <linearGradient id="gLow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="gMed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="gHigh" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10, fill: '#718096' }}
                angle={-20}
                textAnchor="end"
              />
              <YAxis tick={{ fontSize: 11, fill: '#718096' }} />
              <Tooltip content={<TrendTooltip />} />
              <Legend
                formatter={val => `${CONFIDENCE[val]?.emoji} ${CONFIDENCE[val]?.label}`}
                wrapperStyle={{ fontSize: 12 }}
              />
              <Area type="monotone" dataKey="low"    name="low"    stroke="#ef4444" fill="url(#gLow)" strokeWidth={2} />
              <Area type="monotone" dataKey="medium" name="medium" stroke="#f59e0b" fill="url(#gMed)" strokeWidth={2} />
              <Area type="monotone" dataKey="high"   name="high"   stroke="#3b82f6" fill="url(#gHigh)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Weak subject ranking */}
      <div className="chart-card">
        <h2 className="chart-title">弱点科目ランキング</h2>
        <p className="chart-sub">正答率が低い順</p>
        {weakSubjects.length === 0 ? (
          <p className="empty-text">データなし</p>
        ) : (
          <div className="ranking-list">
            {weakSubjects.map((s, i) => (
              <div key={s.subject} className="rank-row">
                <span className={`rank-num rank-${i + 1}`}>{i + 1}</span>
                <span className="rank-subject">{s.subject}</span>
                <div className="rank-bar-wrap">
                  <div
                    className="rank-bar"
                    style={{
                      width: `${s.accuracy}%`,
                      background: barColor(s.accuracy),
                    }}
                  />
                </div>
                <span className="rank-pct">{s.accuracy}%</span>
                <span className="rank-detail">({s.correct}/{s.total}問)</span>
                {s.low > 0 && (
                  <span className="rank-low">🔴×{s.low}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
