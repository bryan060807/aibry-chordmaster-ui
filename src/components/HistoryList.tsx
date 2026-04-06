import React, { useState, useEffect } from 'react'

interface HistoryItem {
  id: string
  track_title: string
  created_at: string
}

interface Props {
  apiUrl: string
  onSelectTrack: (id: string) => void
  darkMode?: boolean
}

export default function HistoryList({ apiUrl, onSelectTrack }: Props) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(apiUrl)
        if (!response.ok) {
          throw new Error(`History request failed with ${response.status}`)
        }

        const data = await response.json() as HistoryItem[]
        setHistory(data)
      } catch (e) {
        console.error('history error', e)
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [apiUrl])

  if (loading) return <p>Loading history...</p>

  return (
    <div>
      {history.map(item => (
        <div key={item.id} onClick={() => onSelectTrack(item.id)}>
          {item.track_title}
        </div>
      ))}
    </div>
  )
}
