import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Guitar, Search, X } from 'lucide-react'
import ChordDiagram, { CHORD_DB } from './ChordDiagram'

interface ChordSearchProps {
  darkMode?: boolean
}

export default function ChordSearch({ darkMode = true }: ChordSearchProps) {
  const [query, setQuery] = useState('')

  const results = useMemo(
    () =>
      query
        ? Object.keys(CHORD_DB).filter((chordName) =>
            chordName.toLowerCase().includes(query.toLowerCase()),
          )
        : [],
    [query],
  )

  const handleClose = () => setQuery('')

  return (
    <div className="relative">
      <div className="group relative">
        <Search
          className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${
            darkMode
              ? 'text-zinc-500 group-focus-within:text-emerald-400'
              : 'text-zinc-400 group-focus-within:text-emerald-600'
          }`}
        />
        <input
          type="text"
          placeholder="Search chord shapes"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={`w-52 rounded-full border py-2.5 pl-10 pr-10 text-sm outline-none transition-all sm:w-72 sm:focus:w-80 ${
            darkMode
              ? 'border-white/10 bg-white/[0.05] text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              : 'border-zinc-200 bg-zinc-100 text-zinc-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors hover:text-emerald-400"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {query && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              className={`fixed inset-x-0 bottom-0 z-[100] flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-[2.25rem] border-t shadow-[0_-20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:absolute md:right-0 md:top-full md:mt-4 md:max-h-[600px] md:w-[560px] md:rounded-[2rem] md:border ${
                darkMode ? 'border-white/10 bg-zinc-950/95' : 'border-zinc-200 bg-white/95'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b px-6 py-5 ${
                  darkMode ? 'border-white/10' : 'border-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
                    <Guitar size={20} />
                  </div>
                  <div>
                    <h2 className={`text-sm font-semibold uppercase tracking-[0.24em] ${darkMode ? 'text-white' : 'text-zinc-900'}`}>
                      Chord reference
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      {results.length} matching {results.length === 1 ? 'shape' : 'shapes'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className={`rounded-full p-2 transition-colors ${
                    darkMode
                      ? 'bg-white/[0.06] text-zinc-400 hover:bg-white/[0.1] hover:text-white'
                      : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="overflow-y-auto p-6">
                {results.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 pb-10 sm:grid-cols-2 md:pb-0">
                    {results.map((chordName) => (
                      <div key={chordName} className="flex justify-center">
                        <ChordDiagram name={chordName} size="xl" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center text-zinc-400">
                    <Search className="mx-auto mb-4" size={30} />
                    <p className="text-base font-medium text-white">No chord shapes found</p>
                    <p className="mt-2 text-sm text-zinc-400">Try a different chord name such as `G`, `Em7`, or `D/F#`.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
