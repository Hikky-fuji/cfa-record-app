import { SUBJECTS, CONFIDENCE } from '../utils/helpers'

export const defaultFilters = {
  subject: '',
  mock: '',
  module: '',
  confidence: '',
  correct: '',
  hasIncorrect: false,
}

export default function FilterBar({ filters, onChange, mockNames = [] }) {
  const set = (key, val) => onChange({ ...filters, [key]: val })

  return (
    <div className="filter-bar">
      <div className="filter-row">
        <div className="filter-group">
          <label className="filter-label">科目</label>
          <select
            className="filter-select"
            value={filters.subject}
            onChange={e => set('subject', e.target.value)}
          >
            <option value="">すべて</option>
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Mock</label>
          <select
            className="filter-select"
            value={filters.mock}
            onChange={e => set('mock', e.target.value)}
          >
            <option value="">すべて</option>
            {mockNames.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Module</label>
          <input
            type="text"
            className="filter-input"
            placeholder="Module検索..."
            value={filters.module}
            onChange={e => set('module', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">自信度</label>
          <div className="toggle-group">
            <button
              className={`toggle-btn ${filters.confidence === '' ? 'active' : ''}`}
              onClick={() => set('confidence', '')}
            >
              すべて
            </button>
            {Object.entries(CONFIDENCE).map(([key, val]) => (
              <button
                key={key}
                className={`toggle-btn ${filters.confidence === key ? 'active' : ''}`}
                onClick={() => set('confidence', key)}
              >
                {val.emoji} {val.label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">結果</label>
          <div className="toggle-group">
            {[['', 'すべて'], ['correct', '○のみ'], ['incorrect', '×のみ']].map(([v, l]) => (
              <button
                key={v}
                className={`toggle-btn ${filters.correct === v ? 'active' : ''}`}
                onClick={() => set('correct', v)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group filter-group-check">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={filters.hasIncorrect}
              onChange={e => set('hasIncorrect', e.target.checked)}
            />
            不正解を含むのみ
          </label>
        </div>

        <button
          className="btn-ghost btn-sm reset-btn"
          onClick={() => onChange(defaultFilters)}
        >
          リセット
        </button>
      </div>
    </div>
  )
}
