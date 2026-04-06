import React, { useState, useMemo } from 'react';
import { Search, X, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ChordDiagram, { CHORD_DB } from './ChordDiagram';

interface ChordSearchProps {
  darkMode?: boolean;
}

export default function ChordSearch({ darkMode = true }: ChordSearchProps) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => 
    query ? Object.keys(CHORD_DB).filter(c => 
      c.toLowerCase().includes(query.toLowerCase())
    ) : [], 
  [query]);

  const handleClose = () => setQuery("");

  return (
    <div className="relative">
      <div className="relative group">
        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
          darkMode ? 'text-zinc-500 group-focus-within:text-emerald-500' : 'text-zinc-400 group-focus-within:text-emerald-600'
        }`} />
        <input 
          type="text" 
          placeholder="Deconstruct chord..." 
          value={query} 
          onChange={(e) => setQuery(e.target.value)}
          className={`border rounded-full py-2 pl-10 pr-10 text-sm outline-none w-40 sm:w-64 focus:w-48 sm:focus:w-80 transition-all focus:ring-2 ${
            darkMode 
              ? 'bg-zinc-900 border-zinc-800 text-white focus:border-emerald-500 focus:ring-emerald-500/20' 
              : 'bg-zinc-100 border-zinc-200 text-zinc-900 focus:border-emerald-600 focus:ring-emerald-600/10'
          }`} 
        />
        {query && (
          <button onClick={handleClose} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-emerald-500 transition-colors">
            <X size={14}/>
          </button>
        )}
      </div>

      <AnimatePresence>
        {query && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] md:hidden" />
            <motion.div 
              initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
              className={`fixed inset-x-0 bottom-0 z-[100] md:absolute md:inset-auto md:right-0 md:top-full md:mt-4 border-t md:border rounded-t-[2.5rem] md:rounded-3xl shadow-[0_-20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl w-full md:w-[550px] max-h-[85vh] md:max-h-[600px] overflow-hidden flex flex-col transition-colors duration-500 ${
                darkMode ? 'bg-zinc-950/98 border-zinc-700' : 'bg-white/98 border-zinc-200'
              }`}
            >
              <div className={`flex items-center justify-between p-6 border-b shrink-0 ${darkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-emerald-500/10' : 'bg-emerald-500/20'}`}>
                    <Music className="text-emerald-500 w-5 h-5" />
                  </div>
                  <div>
                    <h2 className={`font-black text-sm uppercase tracking-tighter ${darkMode ? 'text-white' : 'text-zinc-900'}`}>Industrial Library</h2>
                    <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">{results.length} Shapes Loaded</p>
                  </div>
                </div>
                <button onClick={handleClose} className={`p-2 rounded-full transition-colors ${darkMode ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'}`}>
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                {results.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-12 md:pb-0">
                    {results.map(c => (
                      <div key={c} className="flex justify-center"><ChordDiagram name={c} size="xl" /></div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <Search className="text-zinc-400 mx-auto mb-4" size={32} />
                    <p className="text-zinc-500 italic">No industrial shapes found for "{query}"</p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}