import { createContext, useContext, useState, useCallback } from 'react'
import { loadData, saveData } from '../utils/storage'
import { v4 as uuidv4 } from 'uuid'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [data, setData] = useState(() => loadData())

  const persist = useCallback((newData) => {
    setData(newData)
    saveData(newData)
  }, [])

  const addSession = useCallback((fields) => {
    const session = {
      id: uuidv4(),
      mock: fields.mock ?? '',
      vignette_number: fields.vignette_number ?? 1,
      subject: fields.subject ?? 'Ethics',
      module: fields.module ?? '',
      date: fields.date ?? new Date().toISOString().slice(0, 10),
      questions: fields.questions ?? [],
    }
    const newData = { ...data, sessions: [...(data.sessions ?? []), session] }
    persist(newData)
    return session.id
  }, [data, persist])

  const updateSession = useCallback((id, fields) => {
    persist({
      ...data,
      sessions: (data.sessions ?? []).map(s => s.id === id ? { ...s, ...fields } : s),
    })
  }, [data, persist])

  const deleteSession = useCallback((id) => {
    persist({ ...data, sessions: (data.sessions ?? []).filter(s => s.id !== id) })
  }, [data, persist])

  const replaceData = useCallback((newData) => {
    persist(newData)
  }, [persist])

  return (
    <DataContext.Provider value={{ data, addSession, updateSession, deleteSession, replaceData }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => useContext(DataContext)
