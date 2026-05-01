import { GoogleGenAI, Type } from '@google/genai'
import React, { useEffect, useMemo, useState } from 'react'
import { Activity, Database, Guitar, Plus, RefreshCw } from 'lucide-react'
import ChordSearch from './components/ChordSearch'
import FileUploader from './components/FileUploader'
import HistoryList from './components/HistoryList'
import SongWorkspace from './components/SongWorkspace'
import { fetchJson, healthApiUrl, songsApiUrl } from './lib/auth'
import {
  createDraftSong,
  demoSong,
  firstPreviewLine,
  type SongRecord,
  type SongSummary,
  normalizeSongRecord,
  normalizeSongSummary,
} from './lib/songbook'

type WorkspaceMode = 'library' | 'draft' | 'demo'
interface TranscriptionResult {
  key: string
  bpm: number
  professional: string
  beginner: string
}
const transcriptionPrompt = [
  'ACT AS A PROFESSIONAL SHEET MUSIC TRANSCRIBER. DO NOT provide descriptions or prose.',
  'TASK: Deconstruct this audio into a LINEAR CHORD SHEET.',
  'STRICT FORMATTING RULES:',
  '1. NO PARAGRAPHS. Every line must follow the [Chord] over [Lyric] vertical alignment.',
  '2. Every 4 beats (one measure) must be a new line.',
  '3. Place Power Chords (E5, F5, G5, A5) in brackets exactly above the word where the change occurs.',
  '4. Use [Tag] headers for sections: [Intro], [Verse], [Chorus], [Bridge], [Outro].',
  '5. Use monospace-friendly spacing to align chords with lyrics correctly.',
  'JSON REQUIREMENT: Return ONLY valid JSON matching the schema.',
].join(' ')

function createBlankDraft() {
  return createDraftSong({
    track_title: 'Untitled song',
    chord_sheet_pro: '',
    chord_sheet_beg: '',
    chord_preview: null,
  })
}

function createDraftFromFile(file: File) {
  const fileNameWithoutExtension = file.name.replace(/\.[^.]+$/, '')
  return createDraftSong({
    track_title: fileNameWithoutExtension || 'Imported song',
    file_size_mb: Number((file.size / 1024 / 1024).toFixed(2)),
    source_file_name: file.name,
    chord_sheet_pro: `[Verse]\n${fileNameWithoutExtension || 'New song'}\n`,
    chord_sheet_beg: '',
    chord_preview: fileNameWithoutExtension || 'Imported song',
  })
}

async function transcribeAudioFile(file: File): Promise<TranscriptionResult> {
  const apiKey = process.env.GEMINI_API_KEY || ''
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not available in this build. Rebuild the UI with the key present to enable audio transcription.',
    )
  }

  const ai = new GoogleGenAI({ apiKey })
  let uploadResult = await ai.files.upload({
    file,
    config: {
      mimeType: file.type || 'audio/mpeg',
    },
  })

  while (uploadResult.state === 'PROCESSING') {
    await new Promise((resolve) => window.setTimeout(resolve, 3000))
    uploadResult = await ai.files.get({ name: uploadResult.name! })
  }

  if (!uploadResult.uri || !uploadResult.mimeType) {
    throw new Error('Gemini did not return a usable uploaded audio file.')
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: [
      {
        fileData: {
          fileUri: uploadResult.uri,
          mimeType: uploadResult.mimeType,
        },
      },
      transcriptionPrompt,
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          key: { type: Type.STRING },
          bpm: { type: Type.NUMBER },
          professional: { type: Type.STRING },
          beginner: { type: Type.STRING },
        },
        required: ['key', 'bpm', 'professional', 'beginner'],
      },
    },
  })

  if (!response.text) {
    throw new Error('Gemini returned an empty transcription response.')
  }

  const parsed = JSON.parse(response.text) as Partial<TranscriptionResult>
  const professional = typeof parsed.professional === 'string' ? parsed.professional.trim() : ''
  const beginner = typeof parsed.beginner === 'string' ? parsed.beginner.trim() : ''
  const bpm = Number(parsed.bpm)

  if (!professional && !beginner) {
    throw new Error('Gemini returned a transcription without any chart text.')
  }

  return {
    key: typeof parsed.key === 'string' ? parsed.key.trim() : '',
    bpm: Number.isFinite(bpm) ? Math.max(0, Math.round(bpm)) : 0,
    professional,
    beginner,
  }
}

function createDraftFromTranscription(file: File, transcription: TranscriptionResult) {
  const baseDraft = createDraftFromFile(file)
  const chordSheetPro = transcription.professional || baseDraft.chord_sheet_pro
  const chordSheetBeg = transcription.beginner
  const chordPreview =
    firstPreviewLine(chordSheetPro || chordSheetBeg) || baseDraft.track_title

  return createDraftSong({
    ...baseDraft,
    musical_key: transcription.key || null,
    bpm: transcription.bpm > 0 ? transcription.bpm : null,
    chord_sheet_pro: chordSheetPro,
    chord_sheet_beg: chordSheetBeg,
    chord_preview: chordPreview,
    has_pro_sheet: chordSheetPro.trim().length > 0,
    has_beginner_sheet: chordSheetBeg.trim().length > 0,
  })
}

export default function App() {
  const [songs, setSongs] = useState<SongSummary[]>([])
  const [songsLoading, setSongsLoading] = useState(true)
  const [songsError, setSongsError] = useState<string | null>(null)
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null)
  const [workspaceSong, setWorkspaceSong] = useState<SongRecord | null>(null)
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode | null>(null)
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [workspaceError, setWorkspaceError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [importStatus, setImportStatus] = useState<string | null>(null)
  const [libraryQuery, setLibraryQuery] = useState('')
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null)

  const filteredSongs = useMemo(() => {
    const query = libraryQuery.trim().toLowerCase()
    if (!query) return songs

    return songs.filter((song) => {
      const haystack = [song.track_title, song.musical_key, song.chord_preview]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [libraryQuery, songs])

  const chartedSongsCount = useMemo(
    () => songs.filter((song) => song.has_pro_sheet || song.has_beginner_sheet).length,
    [songs],
  )

  const statusLabel = useMemo(() => {
    if (apiHealthy === false) return 'API offline'
    if (isTranscribing) return 'Transcribing audio'
    if (songsLoading) return 'Loading library'
    if (songs.length > 0) return 'Library active'
    if (workspaceMode === 'draft' || workspaceMode === 'demo') return 'Editor ready'
    return 'Shared library empty'
  }, [apiHealthy, isTranscribing, songs.length, songsLoading, workspaceMode])

  useEffect(() => {
    let active = true

    const runHealthCheck = async () => {
      try {
        await fetchJson(healthApiUrl)
        if (active) setApiHealthy(true)
      } catch {
        if (active) setApiHealthy(false)
      }
    }

    void runHealthCheck()
    const intervalId = window.setInterval(() => {
      void runHealthCheck()
    }, 30000)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  const loadSongs = async () => {
    try {
      setSongsLoading(true)
      setSongsError(null)

      const payload = await fetchJson(songsApiUrl)
      if (!Array.isArray(payload)) {
        throw new Error('Song library response was not an array')
      }

      setSongs(payload.map(normalizeSongSummary).filter((song): song is SongSummary => Boolean(song)))
    } catch (error) {
      console.error('songs error', error)
      setSongsError(error instanceof Error ? error.message : 'Failed to load song library')
    } finally {
      setSongsLoading(false)
    }
  }

  useEffect(() => {
    void loadSongs()
  }, [])

  const handleSelectSong = async (id: string) => {
    try {
      setSelectedSongId(id)
      setImportStatus(null)
      setWorkspaceMode('library')
      setWorkspaceLoading(true)
      setWorkspaceError(null)
      setWorkspaceSong(null)

      const payload = normalizeSongRecord(await fetchJson(`${songsApiUrl}/${id}`))
      if (!payload) {
        throw new Error('Song payload could not be parsed')
      }

      setWorkspaceSong(payload)
      void loadSongs()
    } catch (error) {
      console.error('song detail error', error)
      setWorkspaceSong(null)
      setWorkspaceError(error instanceof Error ? error.message : 'Failed to load song')
    } finally {
      setWorkspaceLoading(false)
    }
  }

  const handleStartDraft = () => {
    setSelectedSongId(null)
    setImportStatus(null)
    setWorkspaceError(null)
    setWorkspaceMode('draft')
    setWorkspaceSong(createBlankDraft())
  }

  const handleFileSelect = async (file: File) => {
    const baseDraft = createDraftFromFile(file)

    setSelectedSongId(null)
    setImportStatus(`Importing ${file.name} into the workspace...`)
    setWorkspaceError(null)
    setWorkspaceMode('draft')
    setWorkspaceSong(baseDraft)

    try {
      setIsTranscribing(true)
      const transcription = await transcribeAudioFile(file)
      setWorkspaceSong(createDraftFromTranscription(file, transcription))
      setImportStatus(
        `Transcription loaded from ${file.name}. Review the draft, then save it to the shared library.`,
      )
    } catch (error) {
      console.error('audio transcription error', error)
      setImportStatus(`Loaded ${file.name} as a draft. Audio transcription was unavailable.`)
      setWorkspaceError(
        error instanceof Error ? error.message : 'Failed to transcribe audio',
      )
    } finally {
      setIsTranscribing(false)
    }
  }

  const handleLoadDemo = () => {
    setSelectedSongId(null)
    setImportStatus(null)
    setWorkspaceError(null)
    setWorkspaceMode('demo')
    setWorkspaceSong(createDraftSong(demoSong))
  }

  const handleWorkspaceChange = (patch: Partial<SongRecord>) => {
    setWorkspaceSong((current) => {
      if (!current) return current

      const nextSong = { ...current, ...patch }
      nextSong.has_pro_sheet = nextSong.chord_sheet_pro.trim().length > 0
      nextSong.has_beginner_sheet = nextSong.chord_sheet_beg.trim().length > 0
      nextSong.chord_preview =
        nextSong.chord_sheet_pro.trim() || nextSong.chord_sheet_beg.trim() || nextSong.track_title

      return nextSong
    })
  }

  const handleSaveSong = async () => {
    if (!workspaceSong) return

    try {
      setIsSaving(true)
      setWorkspaceError(null)

      const payload = {
        track_title: workspaceSong.track_title.trim() || 'Untitled song',
        musical_key: workspaceSong.musical_key?.trim() || null,
        bpm: workspaceSong.bpm ?? null,
        chord_sheet_pro: workspaceSong.chord_sheet_pro,
        chord_sheet_beg: workspaceSong.chord_sheet_beg,
        file_size_mb: workspaceSong.file_size_mb ?? null,
        project_tag: workspaceSong.project_tag || 'AIBRY_ChordMaster',
      }

      const method =
        workspaceMode === 'library' && workspaceSong.id && !workspaceSong.id.startsWith('draft-')
          ? 'PUT'
          : 'POST'
      const targetUrl =
        method === 'PUT' ? `${songsApiUrl}/${workspaceSong.id}` : songsApiUrl

      const savedSong = normalizeSongRecord(
        await fetchJson(targetUrl, {
          method,
          body: JSON.stringify(payload),
        }),
      )

      if (!savedSong) {
        throw new Error('Saved song payload could not be parsed')
      }

      setWorkspaceMode('library')
      setWorkspaceSong(savedSong)
      setSelectedSongId(savedSong.id)
      await loadSongs()
    } catch (error) {
      console.error('save song error', error)
      setWorkspaceError(error instanceof Error ? error.message : 'Failed to save song')
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    if (songsLoading || workspaceLoading) return
    if (selectedSongId || workspaceSong) return

    if (songs.length > 0) {
      void handleSelectSong(songs[0].id)
      return
    }

    setWorkspaceMode('draft')
    setWorkspaceSong(createBlankDraft())
  }, [selectedSongId, songs, songsLoading, workspaceLoading, workspaceSong])

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-10%] top-[-8%] h-72 w-72 rounded-full bg-emerald-500/14 blur-3xl" />
        <div className="absolute right-[-12%] top-[10%] h-96 w-96 rounded-full bg-sky-500/8 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[20%] h-80 w-80 rounded-full bg-amber-500/8 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-5 py-6 sm:px-8 sm:py-8">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] px-6 py-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)]">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-300">
                  <Guitar size={14} />
                  ChordMaster
                </span>
                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] ${
                    apiHealthy === true
                      ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-100'
                      : apiHealthy === false
                        ? 'border-red-400/30 bg-red-500/12 text-red-100'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400'
                  }`}
                >
                  API {apiHealthy === true ? 'connected' : apiHealthy === false ? 'offline' : 'checking'}
                </span>
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Browse, edit, and save chord charts.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-300">
                Open saved songs from the Fedora-backed library, keep performance and beginner charts in sync, and use the chord reference without changing the current Windows and Fedora deployment split.
              </p>
            </div>

            <div className="flex flex-col gap-4 xl:items-end">
              <ChordSearch darkMode />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Library</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{songs.length}</p>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Charted</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{chartedSongsCount}</p>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Status</p>
                  <p className="mt-2 text-lg font-semibold text-white">{statusLabel}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.18)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">New song</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Create or import</h2>
                </div>
                <button
                  type="button"
                  onClick={handleStartDraft}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-white/[0.08]"
                >
                  <Plus size={14} />
                  Blank song
                </button>
              </div>

              <div className="mt-5">
                <FileUploader
                  onFileSelect={(file) => {
                    void handleFileSelect(file)
                  }}
                  isProcessing={isTranscribing}
                />
                {importStatus && (
                  <p
                    className={`mt-4 text-sm leading-6 ${
                      isTranscribing ? 'text-emerald-200' : 'text-zinc-300'
                    }`}
                  >
                    {importStatus}
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.18)]">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Library</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Shared library</h2>
                </div>
                <button
                  type="button"
                  onClick={() => void loadSongs()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-white/[0.08]"
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              </div>

              <div className="mt-5 rounded-[1.5rem] border border-white/8 bg-black/10 p-4">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Filter songs</span>
                  <input
                    type="text"
                    value={libraryQuery}
                    onChange={(event) => setLibraryQuery(event.target.value)}
                    placeholder="Search title, key, or preview"
                    className="mt-3 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-emerald-400/50"
                  />
                </label>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">
                      <Database size={14} />
                      Songs loaded
                    </p>
                    <p className="mt-2 text-xl font-semibold text-white">{filteredSongs.length}</p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">
                      <Activity size={14} />
                      Ready charts
                    </p>
                    <p className="mt-2 text-xl font-semibold text-white">{chartedSongsCount}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <HistoryList
                  items={filteredSongs}
                  loading={songsLoading}
                  error={songsError}
                  selectedId={selectedSongId}
                  onSelectTrack={(id) => void handleSelectSong(id)}
                  onRefresh={() => void loadSongs()}
                />
              </div>
            </section>
          </aside>

          <section className="space-y-6">
            <SongWorkspace
              song={workspaceSong}
              mode={workspaceMode}
              loading={workspaceLoading}
              saving={isSaving}
              error={workspaceError}
              onLoadDemo={handleLoadDemo}
              onPrint={() => window.print()}
              onStartDraft={handleStartDraft}
              onSave={() => void handleSaveSong()}
              onChange={handleWorkspaceChange}
            />
          </section>
        </div>
      </div>
    </main>
  )
}
