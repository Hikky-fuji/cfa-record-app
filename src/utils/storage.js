const KEY = 'cfa_record_v1'

export const loadData = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { sessions: [] }
    return JSON.parse(raw)
  } catch {
    return { sessions: [] }
  }
}

export const saveData = (data) => {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export const exportData = () => {
  const data = loadData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `cfa_record_${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export const importData = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        if (!Array.isArray(data.sessions)) throw new Error('Invalid format')
        saveData(data)
        resolve(data)
      } catch {
        reject(new Error('JSONファイルの形式が正しくありません'))
      }
    }
    reader.onerror = () => reject(new Error('ファイルの読み込みに失敗しました'))
    reader.readAsText(file)
  })
}
