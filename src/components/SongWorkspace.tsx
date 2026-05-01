import React from 'react'
import { ArrowRight, Disc3, LibraryBig, Music4, Printer, Save, Sparkles } from 'lucide-react'
import ChordPanel from './ChordPanel'
import type { SongRecord } from '../lib/songbook'
import { extractChordTokens, formatSongDate, getCoverageLabel, getScaleNotes } from '../lib/songbook'

type WorkspaceMode = 'library' | 'draft' | 'demo'

interface Props {
  song: SongRecord | null
  mode: WorkspaceMode | null
  loading: boolean
  saving: boolean
  error: string | null
  onLoadDemo: () => void
  onPrint: () => void
  onStartDraft: () => void
  onSave: () => void
  onChange: (patch: Partial<SongRecord>) => void
}

function InfoCard({
  label,
  value,
  description,
}: {
  label: string
  value: string
  description: string
}) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">{label}</p>
      <p className="mt-3 text-lg font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p>
    </div>
  )
}

function sourceLabel(mode: WorkspaceMode | null) {
  if (mode === 'draft') return 'Chart draft'
  if (mode === 'demo') return 'Example chart'
  if (mode === 'library') return 'Saved library song'
  return 'Workspace'
}

export default function SongWorkspace({
  song,
  mode,
  loading,
  saving,
  error,
  onLoadDemo,
  onPrint,
  onStartDraft,
  onSave,
  onChange,
}: Props) {
  if (loading) {
    return (
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-48 rounded-full bg-white/10" />
          <div className="h-16 rounded-[1.5rem] bg-white/10" />
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-28 rounded-[1.5rem] bg-white/10" />
            <div className="h-28 rounded-[1.5rem] bg-white/10" />
            <div className="h-28 rounded-[1.5rem] bg-white/10" />
          </div>
          <div className="h-64 rounded-[1.5rem] bg-white/10" />
        </div>
      </section>
    )
  }

  if (!song) {
    return (
      <section className="rounded-[2rem] border border-dashed border-white/12 bg-white/[0.03] p-8">
        <div className="max-w-3xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-[1.5rem] bg-emerald-500/12 text-emerald-300">
            <LibraryBig size={26} />
          </div>
          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">Open a song chart</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-300">
            Select a saved song from the library or start a new chart. ChordMaster keeps the song metadata, readable chart views, and chord shapes together in one workspace.
          </p>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <button
              type="button"
              onClick={onStartDraft}
              className="rounded-[1.75rem] border border-emerald-400/30 bg-emerald-500/10 p-5 text-left transition hover:bg-emerald-500/15"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">Start a new song</p>
              <p className="mt-3 text-xl font-semibold text-white">Open a blank chart</p>
              <p className="mt-2 text-sm leading-6 text-emerald-50/80">
                Create a workspace for title, key, tempo, lyrics, and chords, then save it directly to the shared library.
              </p>
            </button>

            <button
              type="button"
              onClick={onLoadDemo}
              className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 text-left transition hover:bg-white/[0.06]"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-400">Open example chart</p>
              <p className="mt-3 text-xl font-semibold text-white">Load sample arrangement</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Review a fully populated chart layout without writing sample rows into the shared library.
              </p>
            </button>
          </div>

          {error && (
            <div className="mt-6 rounded-[1.5rem] border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
              {error}
            </div>
          )}
        </div>
      </section>
    )
  }

  const uniqueChords = extractChordTokens(song.chord_sheet_pro, song.chord_sheet_beg)
  const scaleNotes = getScaleNotes(song.musical_key)
  const createdAt = formatSongDate(song.created_at)
  const activityDate = formatSongDate(song.last_accessed)
  const chartCount = Number(song.has_pro_sheet) + Number(song.has_beginner_sheet)
  const actionLabel = mode === 'library' ? 'Save changes' : 'Save to library'

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.24)]">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-300">
                {sourceLabel(mode)}
              </span>
              {createdAt && (
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-500">
                  Created {createdAt}
                </span>
              )}
              {activityDate && (
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-500">
                  Viewed {activityDate}
                </span>
              )}
            </div>

            <label className="mt-5 block">
              <span className="sr-only">Song title</span>
              <input
                type="text"
                value={song.track_title}
                onChange={(event) => onChange({ track_title: event.target.value })}
                className="w-full bg-transparent text-3xl font-semibold tracking-tight text-white outline-none placeholder:text-zinc-500 sm:text-4xl"
                placeholder="Song title"
              />
            </label>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-300">
              Edit the song metadata and chart text here. The preview panels below keep both chart variants readable while you work.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.08]"
            >
              <Sparkles size={16} />
              Demo flow
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.08]"
            >
              <Printer size={16} />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Save size={16} />
              {saving ? 'Saving...' : actionLabel}
            </button>
          </div>
        </div>

        {mode === 'draft' && song.source_file_name && (
          <div className="mt-5 rounded-[1.5rem] border border-amber-400/20 bg-amber-500/10 p-4 text-sm leading-6 text-amber-50/90">
            Imported from <span className="font-semibold">{song.source_file_name}</span>. Use this workspace to turn the reference into a saved chart in the shared library.
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-[1.5rem] border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
            {error}
          </div>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        <InfoCard
          label="Coverage"
          value={getCoverageLabel(song)}
          description={`This song currently has ${chartCount} saved chart${chartCount === 1 ? '' : 's'} available in the workspace.`}
        />
        <InfoCard
          label="Key and scale"
          value={song.musical_key || 'Set the key'}
          description={
            scaleNotes.length > 0 ? scaleNotes.join(' • ') : 'Add a key to generate a simple scale reference for guitar reading.'
          }
        />
        <InfoCard
          label="Tempo"
          value={song.bpm ? `${song.bpm} BPM` : 'Tempo pending'}
          description="Tempo is stored with the song so operators can line up arrangements with the source recording."
        />
        <InfoCard
          label="Chord map"
          value={uniqueChords.length > 0 ? `${uniqueChords.length} unique chords` : 'No chords parsed yet'}
          description={
            uniqueChords.length > 0
              ? uniqueChords.join(' • ')
              : 'Populate either chart and ChordMaster will extract a reference chord list for quick browsing.'
          }
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr_0.9fr]">
        <label className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Musical key</span>
          <input
            type="text"
            value={song.musical_key || ''}
            onChange={(event) => onChange({ musical_key: event.target.value || null })}
            placeholder="G, Em, Bb..."
            className="mt-3 w-full rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-emerald-400/50"
          />
        </label>

        <label className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Tempo</span>
          <input
            type="number"
            min={0}
            value={song.bpm ?? ''}
            onChange={(event) =>
              onChange({
                bpm: event.target.value ? Number(event.target.value) : null,
              })
            }
            placeholder="92"
            className="mt-3 w-full rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-emerald-400/50"
          />
        </label>

        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Reference</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-zinc-300">
            <p className="inline-flex items-center gap-2">
              <Disc3 size={16} className="text-zinc-500" />
              {song.file_size_mb ? `${song.file_size_mb.toFixed(2)} MB audio reference` : 'No audio file attached'}
            </p>
            <p className="inline-flex items-center gap-2">
              <Music4 size={16} className="text-zinc-500" />
              {song.source_file_name || 'Manual chart entry'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <label className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Performance chart</p>
              <p className="mt-1 text-sm text-zinc-300">Keep the full progression and lyric phrasing aligned for active use.</p>
            </div>
            <ArrowRight size={16} className="text-zinc-500" />
          </div>
          <textarea
            value={song.chord_sheet_pro}
            onChange={(event) =>
              onChange({
                chord_sheet_pro: event.target.value,
                has_pro_sheet: event.target.value.trim().length > 0,
                chord_preview: event.target.value.trim() || song.chord_sheet_beg.trim() || null,
              })
            }
            placeholder="[Verse]
G                D/F#
Write chords above the lyric line"
            className="mt-4 h-72 w-full rounded-[1.5rem] border border-white/10 bg-black/10 px-4 py-4 font-mono text-sm leading-7 text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-emerald-400/50"
          />
        </label>

        <label className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Beginner chart</p>
              <p className="mt-1 text-sm text-zinc-300">Simplify voicings and keep the arrangement easy to follow.</p>
            </div>
            <ArrowRight size={16} className="text-zinc-500" />
          </div>
          <textarea
            value={song.chord_sheet_beg}
            onChange={(event) =>
              onChange({
                chord_sheet_beg: event.target.value,
                has_beginner_sheet: event.target.value.trim().length > 0,
                chord_preview: song.chord_sheet_pro.trim() || event.target.value.trim() || null,
              })
            }
            placeholder="[Chorus]
G                D
Use simpler voicings for the same lyric line"
            className="mt-4 h-72 w-full rounded-[1.5rem] border border-white/10 bg-black/10 px-4 py-4 font-mono text-sm leading-7 text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-amber-400/50"
          />
        </label>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Readable output</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">Charts ready for browsing</h3>
          </div>
          <p className="max-w-xl text-sm leading-6 text-zinc-400">
            Use the editor above to update the source text. The preview below keeps the chord shapes, progression, and lyric layout in a form players can actually use.
          </p>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <ChordPanel
            title="Performance chart"
            content={song.chord_sheet_pro}
            type="pro"
            darkMode
            emptyMessage="Add the full performance arrangement to render chord shapes and lyrics here."
          />
          <ChordPanel
            title="Beginner chart"
            content={song.chord_sheet_beg}
            type="beg"
            darkMode
            emptyMessage="Add a simplified chart for players who need an easier progression view."
          />
        </div>
      </div>
    </section>
  )
}
