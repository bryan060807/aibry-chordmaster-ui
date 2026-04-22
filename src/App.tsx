import React from 'react'
import ChordSearch from './components/ChordSearch'
import HistoryList from './components/HistoryList'
import { chordmasterApiUrl } from './lib/auth'

export default function App() {
  const darkMode = true

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-6 sm:px-8 sm:py-10">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            ChordMaster
          </h1>

          <ChordSearch darkMode={darkMode} />
        </header>

        <section className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500">
            History
          </h2>
          <HistoryList
            darkMode={darkMode}
            onSelectTrack={(id) => console.log('select track', id)}
            apiUrl={`${chordmasterApiUrl}/api/songs`}
          />
        </section>
      </div>
    </main>
  )
}
