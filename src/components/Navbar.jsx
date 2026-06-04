import { useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { exportData, importData } from '../utils/storage'

const NAV_ITEMS = [
  { path: '/',      label: 'ホーム' },
  { path: '/record', label: '記録入力' },
  { path: '/list',   label: '記録一覧' },
  { path: '/stats',  label: '統計' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { replaceData } = useData()
  const fileRef = useRef()

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const newData = await importData(file)
      replaceData(newData)
      alert('インポートが完了しました')
    } catch (err) {
      alert(err.message)
    }
    e.target.value = ''
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">📝</span>
        <span className="brand-title">CFA Level III 学習記録</span>
      </div>
      <div className="navbar-links">
        {NAV_ITEMS.map(({ path, label }) => (
          <Link
            key={path}
            to={path}
            className={`nav-link ${pathname === path ? 'active' : ''}`}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="navbar-actions">
        <button className="btn-nav" onClick={exportData}>↓ エクスポート</button>
        <button className="btn-nav" onClick={() => fileRef.current.click()}>↑ インポート</button>
        <input
          ref={fileRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
      </div>
    </nav>
  )
}
