import React, { useState, useEffect } from 'react'

interface HistoryItem {
  id: string
  track_title: string
  created_at: string | null
}

interface Props {
  apiUrl: string
  onSelectTrack: (id: string) => void
  darkMode?: boolean
}

function normalizeHistoryItem(item: unknown): HistoryItem | null {
  if (!item || typeof item !== 'object') return null

  const record = item as Record<string, unknown>
  const id = record.id

  if (typeof id !== 'string' && typeof id !== 'number') return null

  const title =
    typeof record.track_title === 'string' && record.track_title.trim()
      ? record.track_title
      : 'Untitled song'

  return {
    id: String(id),
    track_title: title,
    created_at: typeof record.created_at === 'string' ? record.created_at : null,
  }
}

function formatCreatedAt(value: string | null) {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export default function HistoryList({ apiUrl, onSelectTrack, darkMode = false }: Props) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setError(null)
        const response = await fetch(apiUrl)
        if (!response.ok) {
          throw new Error(`History request failed with ${response.status}`)
        }

        const data: unknown = await response.json()
        if (!Array.isArray(data)) {
          throw new Error('History response was not an array')
        }

        setHistory(data.map(normalizeHistoryItem).filter((item): item is HistoryItem => Boolean(item)))
      } catch (e) {
        console.error('history error', e)
        setError(e instanceof Error ? e.message : 'Failed to load history')
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [apiUrl])

  const mutedText = darkMode ? 'text-zinc-500' : 'text-zinc-500'
  const panelClass = darkMode
    ? 'border-zinc-800 bg-zinc-900/60 text-zinc-300'
    : 'border-zinc-200 bg-white text-zinc-700'

  if (loading) return <p className={`text-sm ${mutedText}`}>Loading history...</p>

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
        {error}
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className={`rounded-lg border px-4 py-6 text-sm ${panelClass}`}>
        No saved songs yet.
      </div>
    )
  }

  return (
    <div className="divide-y divide-zinc-800 overflow-hidden rounded-lg border border-zinc-800">
      {history.map(item => {
        const createdAt = formatCreatedAt(item.created_at)

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTrack(item.id)}
            className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-sm transition-colors ${
              darkMode ? 'bg-zinc-900/60 hover:bg-zinc-900' : 'bg-white hover:bg-zinc-50'
            }`}
          >
            <span className={darkMode ? 'font-medium text-zinc-100' : 'font-medium text-zinc-900'}>
              {item.track_title}
            </span>
            {createdAt && (
              <span className={`shrink-0 text-xs ${mutedText}`}>
                {createdAt}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
