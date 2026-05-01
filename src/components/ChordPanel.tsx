import React, { useMemo, useState } from 'react'
import { Check, Copy, GraduationCap, Music2 } from 'lucide-react'
import ChordDiagram from './ChordDiagram'

interface ChordPanelProps {
  title: string
  content: string
  type: 'pro' | 'beg'
  darkMode: boolean
  emptyMessage?: string
}

const CHORD_PATTERN =
  /\b[A-G](?:b|#)?(?:maj|min|m|dim|aug|sus|add|no)?(?:[0-9]+)?(?:\([^)]+\))?(?:\/[A-G](?:b|#)?)?\b/g

export default function ChordPanel({
  title,
  content,
  type,
  darkMode,
  emptyMessage = 'No chord sheet saved yet.',
}: ChordPanelProps) {
  const [copied, setCopied] = useState(false)
  const trimmedContent = content.trim()

  const uniqueChords = useMemo(() => {
    const matches = trimmedContent.match(CHORD_PATTERN) || []
    return Array.from(new Set(matches))
  }, [trimmedContent])

  const handleCopy = async () => {
    if (!trimmedContent) return
    await navigator.clipboard.writeText(trimmedContent)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const panelClass = darkMode
    ? 'border-white/10 bg-zinc-950/70 text-zinc-200'
    : 'border-zinc-200 bg-white text-zinc-700'
  const accentClass =
    type === 'pro'
      ? 'bg-emerald-500/12 text-emerald-200'
      : 'bg-amber-500/12 text-amber-200'
  const label = type === 'pro' ? 'Performance chart' : 'Beginner chart'

  return (
    <div
      className={`flex h-full flex-col overflow-hidden rounded-[2rem] border shadow-[0_18px_50px_rgba(0,0,0,0.22)] transition ${panelClass} print:border-none print:shadow-none print:bg-white`}
    >
      <div
        className={`flex items-center justify-between border-b px-6 py-5 ${
          darkMode ? 'border-white/10 bg-white/[0.02]' : 'border-zinc-100 bg-zinc-50/50'
        } print:hidden`}
      >
        <div className="flex items-center gap-3">
          <div className={`rounded-2xl p-2.5 ${accentClass}`}>
            {type === 'pro' ? <Music2 size={18} /> : <GraduationCap size={18} />}
          </div>
          <div>
            <h3 className={`text-lg font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-zinc-900'}`}>
              {title}
            </h3>
            <p className="mt-1 text-xs uppercase tracking-[0.24em] text-zinc-500">{label}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!trimmedContent}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
            trimmedContent
              ? darkMode
                ? 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
              : 'cursor-not-allowed border-white/5 bg-white/[0.02] text-zinc-500'
          }`}
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex flex-wrap gap-3 border-b border-dashed border-white/10 pb-5 print:pb-4">
          {uniqueChords.map((chord) => (
            <ChordDiagram key={chord} name={chord} size="md" />
          ))}
          {uniqueChords.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
              {emptyMessage}
            </div>
          )}
        </div>

        <div className="flex-1 rounded-[1.5rem] border border-white/8 bg-black/10 p-5">
          {trimmedContent ? (
            <pre
              className={`whitespace-pre-wrap font-mono text-sm leading-7 ${
                darkMode ? 'text-zinc-200' : 'text-zinc-700'
              } print:text-xs print:text-black`}
            >
              {trimmedContent}
            </pre>
          ) : (
            <p className="text-sm leading-7 text-zinc-400">{emptyMessage}</p>
          )}
        </div>
      </div>
    </div>
  )
}
