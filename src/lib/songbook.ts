export interface SongSummary {
  id: string
  track_title: string
  musical_key: string | null
  bpm: number | null
  created_at: string | null
  last_accessed: string | null
  file_size_mb: number | null
  chord_preview: string | null
  has_pro_sheet: boolean
  has_beginner_sheet: boolean
}

export interface SongRecord extends SongSummary {
  chord_sheet_pro: string
  chord_sheet_beg: string
  project_tag: string | null
  song_data?: unknown
  source_file_name?: string | null
}

const CHORD_REGEX =
  /\b[A-G](?:b|#)?(?:maj|min|m|dim|aug|sus|add|no)?(?:[0-9]+)?(?:\([^)]+\))?(?:\/[A-G](?:b|#)?)?\b/g

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const NOTE_ALIASES: Record<string, string> = {
  Cb: 'B',
  Db: 'C#',
  Eb: 'D#',
  Fb: 'E',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
  'E#': 'F',
  'B#': 'C',
}

function normalizeBoolean(value: unknown) {
  return value === true || value === 'true' || value === 1 || value === '1'
}

function normalizeNullableNumber(value: unknown) {
  if (value === null || value === undefined || value === '') return null

  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : null
}

function normalizeBaseSong(record: Record<string, unknown>): SongSummary | null {
  const id = record.id
  if (typeof id !== 'string' && typeof id !== 'number') return null

  const trackTitle =
    typeof record.track_title === 'string' && record.track_title.trim()
      ? record.track_title.trim()
      : 'Untitled song'

  return {
    id: String(id),
    track_title: trackTitle,
    musical_key:
      typeof record.musical_key === 'string' && record.musical_key.trim()
        ? record.musical_key.trim()
        : null,
    bpm: normalizeNullableNumber(record.bpm),
    created_at: typeof record.created_at === 'string' ? record.created_at : null,
    last_accessed: typeof record.last_accessed === 'string' ? record.last_accessed : null,
    file_size_mb: normalizeNullableNumber(record.file_size_mb),
    chord_preview:
      typeof record.chord_preview === 'string' && record.chord_preview.trim()
        ? record.chord_preview.trim()
        : null,
    has_pro_sheet: normalizeBoolean(record.has_pro_sheet),
    has_beginner_sheet: normalizeBoolean(record.has_beginner_sheet),
  }
}

export function normalizeSongSummary(item: unknown): SongSummary | null {
  if (!item || typeof item !== 'object') return null
  return normalizeBaseSong(item as Record<string, unknown>)
}

export function normalizeSongRecord(item: unknown): SongRecord | null {
  if (!item || typeof item !== 'object') return null

  const record = item as Record<string, unknown>
  const base = normalizeBaseSong(record)
  if (!base) return null

  const chordSheetPro =
    typeof record.chord_sheet_pro === 'string' ? record.chord_sheet_pro : ''
  const chordSheetBeg =
    typeof record.chord_sheet_beg === 'string' ? record.chord_sheet_beg : ''

  return {
    ...base,
    chord_sheet_pro: chordSheetPro,
    chord_sheet_beg: chordSheetBeg,
    project_tag:
      typeof record.project_tag === 'string' && record.project_tag.trim()
        ? record.project_tag.trim()
        : null,
    song_data: record.song_data,
    source_file_name:
      typeof record.source_file_name === 'string' && record.source_file_name.trim()
        ? record.source_file_name.trim()
        : null,
    chord_preview: base.chord_preview ?? firstPreviewLine(chordSheetPro || chordSheetBeg),
    has_pro_sheet: chordSheetPro.trim().length > 0 || base.has_pro_sheet,
    has_beginner_sheet: chordSheetBeg.trim().length > 0 || base.has_beginner_sheet,
  }
}

export function formatSongDate(value: string | null) {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function firstPreviewLine(value: string | null) {
  if (!value) return null

  const line = value
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .find(Boolean)

  return line ? line.slice(0, 96) : null
}

export function extractChordTokens(...contents: string[]) {
  const matches = contents.join('\n').match(CHORD_REGEX) || []
  const seen = new Set<string>()

  return matches.filter((match) => {
    if (seen.has(match)) return false
    seen.add(match)
    return true
  })
}

function normalizeKeyInput(value: string | null) {
  if (!value) return null

  const raw = value.trim()
  if (!raw) return null

  const compact = raw.replace(/\s+/g, '')
  const lower = compact.toLowerCase()
  const isMinor = lower.endsWith('m') || lower.endsWith('minor')

  const tonic = compact
    .replace(/major|minor/gi, '')
    .replace(/m$/i, '')
    .trim()

  if (!tonic) return null

  const normalizedTonic = tonic.charAt(0).toUpperCase() + tonic.slice(1)
  const canonical = NOTE_ALIASES[normalizedTonic] || normalizedTonic
  return { canonical, isMinor, prefersFlats: normalizedTonic.includes('b') }
}

export function getScaleNotes(value: string | null) {
  const key = normalizeKeyInput(value)
  if (!key) return []

  const notes = key.prefersFlats ? FLAT_NOTES : SHARP_NOTES
  const tonicIndex = SHARP_NOTES.indexOf(key.canonical)
  if (tonicIndex === -1) return []

  const pattern = key.isMinor ? [2, 1, 2, 2, 1, 2, 2] : [2, 2, 1, 2, 2, 2, 1]
  const output = [notes[tonicIndex]]
  let currentIndex = tonicIndex

  for (let index = 0; index < pattern.length - 1; index += 1) {
    currentIndex = (currentIndex + pattern[index]) % 12
    output.push(notes[currentIndex])
  }

  return output
}

export function createDraftSong(input?: Partial<SongRecord>): SongRecord {
  return {
    id: input?.id || `draft-${Date.now()}`,
    track_title: input?.track_title || 'Untitled song',
    musical_key: input?.musical_key || null,
    bpm: input?.bpm ?? null,
    created_at: input?.created_at || null,
    last_accessed: input?.last_accessed || null,
    file_size_mb: input?.file_size_mb ?? null,
    chord_preview: input?.chord_preview || null,
    has_pro_sheet: Boolean(input?.chord_sheet_pro?.trim()),
    has_beginner_sheet: Boolean(input?.chord_sheet_beg?.trim()),
    chord_sheet_pro: input?.chord_sheet_pro || '',
    chord_sheet_beg: input?.chord_sheet_beg || '',
    project_tag: input?.project_tag || 'AIBRY_ChordMaster',
    song_data: input?.song_data,
    source_file_name: input?.source_file_name || null,
  }
}

export const demoSong = createDraftSong({
  id: 'demo-song',
  track_title: 'Midnight Platform',
  musical_key: 'G',
  bpm: 92,
  chord_sheet_pro: `[Intro]
| G | D/F# | Em7 | Cadd9 |

[Verse]
G                 D/F#
Midnight platform, suitcase in my hand
Em7               Cadd9
Counting down the pulse before the band

[Pre-Chorus]
Am                Em
Hold the pocket, let the backbeat rise
C                 D
Keep the changes clean and bright

[Chorus]
G                 D/F#
Sing it simple, let the chords ring through
Em7               Cadd9
Words up front, with the harmony in view`,
  chord_sheet_beg: `[Verse]
G                 D
Midnight platform, suitcase in my hand
Em                C
Counting down the pulse before the band

[Chorus]
G                 D
Sing it simple, let the chords ring through
Em                C
Words up front, with the harmony in view`,
  chord_preview: 'G D/F# Em7 Cadd9',
  has_pro_sheet: true,
  has_beginner_sheet: true,
  project_tag: 'AIBRY_ChordMaster_Demo',
})

export function getCoverageLabel(song: SongRecord | null) {
  if (!song) return 'No chart loaded'
  if (song.has_pro_sheet && song.has_beginner_sheet) return 'Performance + beginner charts ready'
  if (song.has_pro_sheet) return 'Performance chart only'
  if (song.has_beginner_sheet) return 'Beginner chart only'
  return 'Awaiting chord sheets'
}
