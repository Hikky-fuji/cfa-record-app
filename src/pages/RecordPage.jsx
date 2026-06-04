import { useState, useMemo, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { SUBJECTS, CONFIDENCE, getMockNames } from '../utils/helpers'

const blankQ = (n) => ({ number: n, correct: null, confidence: '', memo: '' })

export default function RecordPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, addSession, updateSession } = useData()
  const isEdit = !!id

  const existing = id ? (data.sessions ?? []).find(s => s.id === id) : null
  const today = new Date().toISOString().slice(0, 10)

  const [mock, setMock] = useState('')
  const [vignetteNum, setVignetteNum] = useState('')
  const [subject, setSubject] = useState('Ethics')
  const [module, setModule] = useState('')
  const [date, setDate] = useState(today)
  const [qCount, setQCount] = useState(4)
  const [questions, setQuestions] = useState(() => Array.from({ length: 4 }, (_, i) => blankQ(i + 1)))

  useEffect(() => {
    if (existing) {
      setMock(existing.mock ?? '')
      setVignetteNum(String(existing.vignette_number ?? ''))
      setSubject(existing.subject ?? 'Ethics')
      setModule(existing.module ?? '')
      setDate(existing.date ?? today)
      const qs = existing.questions ?? []
      setQCount(qs.length || 4)
      setQuestions(qs.map(q => ({ ...q, memo: q.memo ?? '' })))
    }
  }, [id])

  const mockNames = useMemo(() => getMockNames(data.sessions ?? []), [data.sessions])

  const setCount = (n) => {
    setQCount(n)
    setQuestions(prev => {
      if (n > prev.length) {
        return [...prev, ...Array.from({ length: n - prev.length }, (_, i) => blankQ(prev.length + i + 1))]
      }
      return prev.slice(0, n)
    })
  }

  const upd = (idx, key, val) =>
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [key]: val } : q))

  const canSave =
    mock.trim() &&
    vignetteNum &&
    parseInt(vignetteNum) > 0 &&
    questions.every(q => q.correct !== null && q.confidence !== '')

  const handleSave = () => {
    if (!canSave) return
    const payload = {
      mock: mock.trim(),
      vignette_number: parseInt(vignetteNum),
      subject,
      module: module.trim(),
      date,
      questions: questions.map(q => ({
        number: q.number,
        correct: q.correct,
        confidence: q.confidence,
        memo: q.memo.trim(),
      })),
    }
    if (isEdit) {
      updateSession(id, payload)
      navigate(`/detail/${id}`)
    } else {
      const newId = addSession(payload)
      navigate(`/detail/${newId}`)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{isEdit ? '記録を編集' : '記録入力'}</h1>
      </div>

      <div className="record-layout">
        {/* ── Session info ── */}
        <div className="form-card">
          <div className="form-section-title">セッション情報</div>
          <div className="info-grid">
            <div className="form-group span-2">
              <label className="form-label">Mock名 <span className="req">*</span></label>
              <input
                list="mock-list"
                className="form-input"
                value={mock}
                onChange={e => setMock(e.target.value)}
                placeholder="例: Mock 4 Session 1"
                autoFocus
              />
              <datalist id="mock-list">
                {mockNames.map(m => <option key={m} value={m} />)}
              </datalist>
            </div>

            <div className="form-group">
              <label className="form-label">Vignette番号 <span className="req">*</span></label>
              <input
                type="number"
                className="form-input w-short"
                value={vignetteNum}
                onChange={e => setVignetteNum(e.target.value)}
                min={1}
                max={99}
                placeholder="例: 3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">日付</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">科目 <span className="req">*</span></label>
              <select
                className="form-select"
                value={subject}
                onChange={e => setSubject(e.target.value)}
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Module / Reading</label>
              <input
                type="text"
                className="form-input"
                value={module}
                onChange={e => setModule(e.target.value)}
                placeholder="例: Module 2"
              />
            </div>

            {!isEdit && (
              <div className="form-group span-2">
                <label className="form-label">問題数</label>
                <div className="toggle-group">
                  {[2, 3, 4].map(n => (
                    <button
                      key={n}
                      className={`toggle-btn ${qCount === n ? 'active' : ''}`}
                      onClick={() => setCount(n)}
                    >
                      {n}問
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Questions ── */}
        <div className="form-card">
          <div className="form-section-title">問題記録</div>
          <div className="q-hint">正誤と自信度をクリックして選択してください</div>
          <div className="q-table">
            <div className="q-table-head">
              <span>問題</span>
              <span>正解 / 不正解</span>
              <span>自信度</span>
              <span>メモ（任意）</span>
            </div>
            {questions.map((q, idx) => (
              <div key={q.number} className={`q-row ${q.correct === null || q.confidence === '' ? 'q-row-empty' : 'q-row-done'}`}>
                <span className="q-num-cell">Q{q.number}</span>

                <div className="result-cell">
                  <button
                    className={`result-btn rb-correct ${q.correct === true ? 'sel' : ''}`}
                    onClick={() => upd(idx, 'correct', true)}
                  >
                    ○
                  </button>
                  <button
                    className={`result-btn rb-incorrect ${q.correct === false ? 'sel' : ''}`}
                    onClick={() => upd(idx, 'correct', false)}
                  >
                    ×
                  </button>
                </div>

                <div className="conf-cell">
                  {Object.entries(CONFIDENCE).map(([key, val]) => (
                    <button
                      key={key}
                      className={`conf-btn ${q.confidence === key ? 'sel' : ''}`}
                      style={q.confidence === key
                        ? { background: val.bg, borderColor: val.border, color: val.color }
                        : {}}
                      onClick={() => upd(idx, 'confidence', key)}
                      title={`${val.emoji} ${val.label}`}
                    >
                      {val.emoji}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  className="memo-cell-input"
                  value={q.memo}
                  onChange={e => upd(idx, 'memo', e.target.value)}
                  placeholder="メモ..."
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="form-footer">
          {!canSave && (
            <span className="save-hint">Mock名・Vignette番号・全問の正誤と自信度を入力してください</span>
          )}
          <div className="footer-actions">
            <button className="btn-ghost" onClick={() => navigate(-1)}>キャンセル</button>
            <button
              className="btn-primary btn-lg"
              onClick={handleSave}
              disabled={!canSave}
            >
              {isEdit ? '変更を保存' : '保存する'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
