import React, { useRef } from 'react'
import { motion } from 'motion/react'
import { Download } from 'lucide-react'

export const CHORD_DB: Record<string, number[]> = {
  G: [3, 2, 0, 0, 0, 3],
  C: [-1, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  Em: [0, 2, 2, 0, 0, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  F: [1, 3, 3, 2, 1, 1],
  Cadd9: [-1, 3, 2, 0, 3, 3],
  Em7: [0, 2, 2, 0, 3, 3],
  'D/F#': [2, -1, 0, 2, 3, 2],
  Bb: [-1, 1, 3, 3, 3, 1],
  Bm: [-1, 2, 4, 4, 3, 2],
  E5: [0, 2, 2, -1, -1, -1],
  F5: [1, 3, 3, -1, -1, -1],
  'F#5': [2, 4, 4, -1, -1, -1],
  G5: [3, 5, 5, -1, -1, -1],
  Ab5: [4, 6, 6, -1, -1, -1],
  A5: [-1, 0, 2, 2, -1, -1],
  Bb5: [-1, 1, 3, 3, -1, -1],
  B5: [-1, 2, 4, 4, -1, -1],
  C5: [-1, 3, 5, 5, -1, -1],
  Db5: [-1, 4, 6, 6, -1, -1],
  D5: [-1, 5, 7, 7, -1, -1],
  Eb5: [-1, 6, 8, 8, -1, -1],
  'F#dim': [-1, -1, 4, 5, 7, -1],
  'Bb#5': [-1, 1, 4, 3, -1, -1],
  'E(b9)': [0, 2, 3, 1, 0, 0],
  'Aadd9(no5)': [-1, 0, 7, 6, 0, 0],
}

function getDiagramWindow(frets: number[]) {
  const pressedFrets = frets.filter((fret) => fret > 0)
  const startFret = pressedFrets.length > 0 && Math.min(...pressedFrets) > 1 ? Math.min(...pressedFrets) : 1
  return { startFret, fretCount: 5 }
}

export default function ChordDiagram({
  name,
  size = 'md',
}: {
  name: string
  size?: 'md' | 'lg' | 'xl'
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const frets = CHORD_DB[name] || CHORD_DB[name.split('/')[0]] || null

  if (!frets) return null

  const isXL = size === 'xl'
  const dimensions = {
    md: { width: 88, height: 118, boxClass: 'w-24 px-3 py-4', titleClass: 'text-sm' },
    lg: { width: 108, height: 138, boxClass: 'w-28 px-4 py-5', titleClass: 'text-base' },
    xl: { width: 160, height: 206, boxClass: 'w-full max-w-[280px] px-5 py-5', titleClass: 'text-3xl' },
  }[size]

  const { startFret, fretCount } = getDiagramWindow(frets)
  const stringXs = [10, 18, 26, 34, 42, 50]
  const topY = 18
  const fretSpacing = 12
  const bottomY = topY + fretSpacing * fretCount
  const viewBox = '0 0 62 92'

  const downloadImage = () => {
    if (!svgRef.current) return

    const svgData = new XMLSerializer().serializeToString(svgRef.current)
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    const image = new Image()

    image.onload = () => {
      canvas.width = isXL ? 420 : 220
      canvas.height = isXL ? 520 : 280

      if (!context) return

      context.fillStyle = '#09090b'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      const link = document.createElement('a')
      link.download = `ChordMaster_${name}_Chord.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    }

    image.src = `data:image/svg+xml;base64,${btoa(svgData)}`
  }

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className={`group relative flex flex-col items-center gap-4 rounded-[1.75rem] border border-white/10 bg-zinc-950/80 shadow-[0_14px_40px_rgba(0,0,0,0.28)] ${dimensions.boxClass}`}
    >
      {isXL && (
        <button
          type="button"
          onClick={downloadImage}
          className="absolute right-4 top-4 rounded-full bg-emerald-500/10 p-2 text-emerald-300 transition hover:bg-emerald-500 hover:text-white md:opacity-0 md:group-hover:opacity-100"
        >
          <Download size={16} />
        </button>
      )}

      <span className={`font-semibold tracking-tight text-emerald-300 ${dimensions.titleClass}`}>
        {name}
      </span>

      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} viewBox={viewBox} className="overflow-visible text-white">
        {Array.from({ length: fretCount + 1 }).map((_, index) => {
          const y = topY + index * fretSpacing
          const isNut = startFret === 1 && index === 0

          return (
            <line
              key={`fret-${index}`}
              x1="10"
              y1={y}
              x2="50"
              y2={y}
              stroke="currentColor"
              strokeWidth={isNut ? 4 : 1.8}
              className={isNut ? 'text-zinc-300' : 'text-zinc-700'}
            />
          )
        })}

        {stringXs.map((x) => (
          <line
            key={`string-${x}`}
            x1={x}
            y1={topY}
            x2={x}
            y2={bottomY}
            stroke="currentColor"
            strokeWidth="1.8"
            className="text-zinc-700"
          />
        ))}

        {startFret > 1 && (
          <text x="55" y="28" fontSize="8" className="fill-zinc-400 font-semibold">
            {startFret}fr
          </text>
        )}

        {frets.map((fret, index) => {
          const x = stringXs[index]

          if (fret === -1) {
            return (
              <text
                key={`marker-${index}`}
                x={x}
                y="10"
                fontSize="10"
                textAnchor="middle"
                className="fill-red-400 font-semibold"
              >
                x
              </text>
            )
          }

          if (fret === 0) {
            return (
              <circle
                key={`marker-${index}`}
                cx={x}
                cy="8"
                r="3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="text-emerald-300"
              />
            )
          }

          const relativeFret = fret - startFret
          const cy = topY + relativeFret * fretSpacing + fretSpacing / 2

          return (
            <circle
              key={`marker-${index}`}
              cx={x}
              cy={cy}
              r="4.2"
              className="fill-emerald-400"
            />
          )
        })}
      </svg>
    </motion.div>
  )
}
