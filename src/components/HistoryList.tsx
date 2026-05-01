import React from 'react'
import { Clock3, RefreshCw } from 'lucide-react'
import type { SongSummary } from '../lib/songbook'
import { firstPreviewLine, formatSongDate } from '../lib/songbook'

interface Props {
  items: SongSummary[]
  loading: boolean
  error: string | null
  selectedId: string | null
  onSelectTrack: (id: string) => void
  onRefresh: () => void
}

function SongBadge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode
  tone?: 'neutral' | 'emerald' | 'amber'
}) {
  const toneClass =
    tone === 'emerald'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
      : tone === 'amber'
        ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
        : 'border-white/10 bg-white/5 text-zinc-300'

  return (
    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${toneClass}`}>
      {children}
    </span>
  )
}

export default function HistoryList({
  items,
  loading,
  error,
  selectedId,
  onSelectTrack,
  onRefresh,
}: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-3xl border border-white/8 bg-white/[0.04] px-4 py-4"
          >
            <div className="h-4 w-2/3 rounded-full bg-white/10" />
            <div className="mt-3 h-3 w-1/2 rounded-full bg-white/10" />
            <div className="mt-4 flex gap-2">
              <div className="h-6 w-20 rounded-full bg-white/10" />
              <div className="h-6 w-16 rounded-full bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
        <p className="font-semibold">Library unavailable</p>
        <p className="mt-1 text-red-100/80">{error}</p>
        <button
          type="button"
          onClick={onRefresh}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-50 transition hover:bg-red-400/20"
        >
          <RefreshCw size={14} />
          Retry
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-300">
        <p className="font-semibold text-white">Shared library is empty</p>
        <p className="mt-2 text-zinc-400">
          The API is reachable, but there are no saved songs in the backend right now. Start a chart in the editor and save it to publish the first library entry.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const preview = firstPreviewLine(item.chord_preview)
        const activityDate = formatSongDate(item.last_accessed || item.created_at)
        const isSelected = item.id === selectedId

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTrack(item.id)}
            className={`w-full rounded-3xl border px-4 py-4 text-left transition ${
              isSelected
                ? 'border-emerald-400/60 bg-emerald-500/12 shadow-[0_0_0_1px_rgba(16,185,129,0.18)]'
                : 'border-white/8 bg-white/[0.04] hover:border-white/15 hover:bg-white/[0.06]'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-white">{item.track_title}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.24em] text-zinc-500">
                  {item.musical_key || 'Key pending'}
                  {item.bpm ? ` • ${item.bpm} BPM` : ' • Tempo pending'}
                </p>
              </div>
              {activityDate && (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-zinc-500">
                  <Clock3 size={13} />
                  {activityDate}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <SongBadge tone={item.has_pro_sheet ? 'emerald' : 'neutral'}>
                {item.has_pro_sheet ? 'Performance chart' : 'No performance chart'}
              </SongBadge>
              <SongBadge tone={item.has_beginner_sheet ? 'amber' : 'neutral'}>
                {item.has_beginner_sheet ? 'Beginner chart' : 'No beginner chart'}
              </SongBadge>
            </div>

            <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-300">
              {preview || 'No chord or lyric preview saved yet.'}
            </p>
          </button>
        )
      })}
    </div>
  )
}
