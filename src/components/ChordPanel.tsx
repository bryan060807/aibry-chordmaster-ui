import React, { useMemo, useState } from 'react';
import { Copy, Check, ShieldCheck, GraduationCap } from 'lucide-react';
import ChordDiagram from './ChordDiagram';

interface ChordPanelProps {
  title: string;
  content: string;
  type: 'pro' | 'beg';
  darkMode: boolean;
}

export default function ChordPanel({ title, content, type, darkMode }: ChordPanelProps) {
  const [copied, setCopied] = useState(false);

  const uniqueChords = useMemo(() => {
    // Regex now includes '5' to pick up Power Chords (E5, F5, etc)
    const matches = content.match(/[A-G][b#]?(m|maj|dim|aug|sus|add|7|9|11|13|5)*(\/[A-G][b#]?)?/g) || [];
    return Array.from(new Set(matches));
  }, [content]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPro = type === 'pro';

  return (
    <div className={`rounded-[2rem] border transition-all duration-500 flex flex-col overflow-hidden ${
      darkMode 
        ? 'bg-zinc-900 border-zinc-800 shadow-2xl' 
        : 'bg-white border-zinc-200 shadow-lg'
    } print:border-none print:shadow-none print:bg-white`}>
      
      <div className={`px-8 py-5 border-b flex items-center justify-between transition-colors ${
        darkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-100 bg-zinc-50/50'
      } print:hidden`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            isPro ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
          }`}>
            {isPro ? <ShieldCheck size={20} /> : <GraduationCap size={20} />}
          </div>
          <div>
            <h3 className={`font-black tracking-tight uppercase text-sm ${
              darkMode ? 'text-zinc-100' : 'text-zinc-900'
            }`}>
              {title.includes('Industrial') ? 'INDUSTRIAL' : 'MELODIC'} EDITION
            </h3>
            <div className={`h-0.5 w-full mt-1 rounded-full ${
              isPro ? 'bg-amber-500' : 'bg-emerald-500'
            } opacity-50`} />
          </div>
        </div>

        <button 
          onClick={handleCopy}
          className={`group flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
            darkMode ? 'hover:bg-zinc-800 text-zinc-500' : 'hover:bg-zinc-200 text-zinc-400'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            {copied ? 'Copied' : 'Copy'}
          </span>
          {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
        </button>
      </div>

      <div className="p-8">
        <div className="flex flex-wrap gap-3 mb-10 pb-6 border-b border-dashed border-zinc-700/30 print:mb-6 print:pb-4">
          {uniqueChords.map(chord => (
            <ChordDiagram key={chord} name={chord} size="md" />
          ))}
          {uniqueChords.length === 0 && (
            <p className="text-zinc-500 text-xs italic">Deconstruction yielded zero standard shapes.</p>
          )}
        </div>

        <div className="relative">
          <pre className={`font-mono text-sm sm:text-base leading-[2.2] whitespace-pre-wrap transition-colors ${
            darkMode ? 'text-zinc-300' : 'text-zinc-700'
          } print:text-black print:text-xs`}>
            {content}
          </pre>
        </div>
      </div>

      <div className="hidden print:block px-8 py-4 border-t border-gray-100 mt-auto text-center">
        <p className="text-[10px] text-gray-400 font-bold tracking-[0.4em] uppercase">
          AIBRY CHORDMASTER // REBAR & 808s
        </p>
      </div>
    </div>
  );
}