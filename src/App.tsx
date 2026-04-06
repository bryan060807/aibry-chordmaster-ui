import React from 'react'
import ChordSearch from './components/ChordSearch'
import HistoryList from './components/HistoryList'
import { chordmasterApiUrl } from './lib/auth'

export default function App() {
  return (
    <div style={{ padding: 20 }}>
      <h1>ChordMaster</h1>

      <ChordSearch />

      <h2 style={{ marginTop: 30 }}>History</h2>
      <HistoryList
        darkMode={true}
        onSelectTrack={(id) => console.log('select track', id)}
        apiUrl={`${chordmasterApiUrl}/api/songs`}
      />
    </div>
  )
}
