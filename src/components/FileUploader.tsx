import React, { useState } from 'react'
import { AlertCircle, AudioLines, UploadCloud } from 'lucide-react'

interface FileUploaderProps {
  onFileSelect: (file: File) => void
  isProcessing: boolean
}

export default function FileUploader({ onFileSelect, isProcessing }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null)

  const handleFile = (file: File) => {
    const fileName = (file?.name || '').toLowerCase().trim()
    const hasValidExtension =
      fileName.endsWith('.wav') ||
      fileName.endsWith('.mp3') ||
      fileName.endsWith('.m4a')

    if (!hasValidExtension) {
      setError('Use an MP3, WAV, or M4A file to start a song draft.')
      return
    }

    setError(null)
    setSelectedFileName(file.name)
    onFileSelect(file)
  }

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          const droppedFile = event.dataTransfer.files?.[0]
          if (droppedFile) handleFile(droppedFile)
        }}
        className={`relative overflow-hidden rounded-[2rem] border border-dashed p-6 transition ${
          isDragging
            ? 'border-emerald-400/60 bg-emerald-500/10'
            : 'border-white/12 bg-white/[0.04]'
        } ${isProcessing ? 'pointer-events-none opacity-60' : 'hover:border-white/20 hover:bg-white/[0.06]'}`}
      >
        <input
          type="file"
          accept=".mp3,.wav,.m4a,audio/*"
          onChange={(event) => {
            const selectedFile = event.target.files?.[0]
            if (selectedFile) handleFile(selectedFile)
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          disabled={isProcessing}
        />

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isProcessing ? 'bg-emerald-500/20 text-emerald-200' : 'bg-white/8 text-zinc-200'
              }`}
            >
              {isProcessing ? <AudioLines size={22} /> : <UploadCloud size={22} />}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-400">
                Import audio reference
              </p>
              <p className="mt-1 text-lg font-semibold text-white">
                {isProcessing
                  ? `Analyzing ${selectedFileName || 'audio reference'}`
                  : selectedFileName || 'Drop a track or click to start charting'}
              </p>
            </div>
          </div>

          <p className="max-w-xl text-sm leading-6 text-zinc-300">
            {isProcessing
              ? 'Gemini is transcribing the audio into performance and beginner charts. The draft will stay in the workspace so you can review it before saving.'
              : 'Use the track name as a starting point, chart the lyrics and chords in the workspace, then save the finished arrangement to the shared library.'}
          </p>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              MP3
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              WAV
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              M4A
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              Save to library
            </span>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 flex items-center gap-2 text-sm text-red-200">
          <AlertCircle size={14} />
          {error}
        </p>
      )}
    </div>
  )
}
