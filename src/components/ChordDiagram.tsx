import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Download } from 'lucide-react';

export const CHORD_DB: Record<string, number[]> = {
  // --- Standard Chords ---
  "G": [3, 2, 0, 0, 0, 3], "C": [-1, 3, 2, 0, 1, 0], "D": [-1, -1, 0, 2, 3, 2],
  "Em": [0, 2, 2, 0, 0, 0], "Am": [-1, 0, 2, 2, 1, 0], "F": [1, 3, 3, 2, 1, 1],
  "Cadd9": [-1, 3, 2, 0, 3, 3], "Em7": [0, 2, 2, 0, 3, 3], "D/F#": [2, -1, 0, 2, 3, 2],
  "Bb": [-1, 1, 3, 3, 3, 1], "Bm": [-1, 2, 4, 4, 3, 2],

  // --- AIBRY INDUSTRIAL POWER CHORDS (5 Chords) ---
  "E5": [0, 2, 2, -1, -1, -1],
  "F5": [1, 3, 3, -1, -1, -1],
  "F#5": [2, 4, 4, -1, -1, -1],
  "G5": [3, 5, 5, -1, -1, -1],
  "Ab5": [4, 6, 6, -1, -1, -1],
  "A5": [-1, 0, 2, 2, -1, -1],
  "Bb5": [-1, 1, 3, 3, -1, -1],
  "B5": [-1, 2, 4, 4, -1, -1],
  "C5": [-1, 3, 5, 5, -1, -1],
  "Db5": [-1, 4, 6, 6, -1, -1],
  "D5": [-1, 5, 7, 7, -1, -1],
  "Eb5": [-1, 6, 8, 8, -1, -1],

  // --- DISSONANT / TRAP-METAL TENSION ---
  "F#dim": [-1, -1, 4, 5, 7, -1],
  "Bb#5": [-1, 1, 4, 3, -1, -1],
  "E(b9)": [0, 2, 3, 1, 0, 0],
  "Aadd9(no5)": [-1, 0, 7, 6, 0, 0]
};

export default function ChordDiagram({ name, size = "md" }: { name: string, size?: "md" | "lg" | "xl" }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const frets = CHORD_DB[name] || CHORD_DB[name.split('/')[0]] || null;
  if (!frets) return null;

  const isXL = size === "xl";
  const dimensions = {
    md: { w: 60, h: 70, box: "w-24" },
    lg: { w: 100, h: 120, box: "w-32" },
    xl: { w: 180, h: 220, box: "w-full sm:w-64" }
  }[size];

  const downloadImage = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = isXL ? 400 : 200;
      canvas.height = isXL ? 500 : 250;
      if (ctx) {
        ctx.fillStyle = "#09090b"; // Dark zinc-950 background for PNG
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const link = document.createElement("a");
        link.download = `AIBRY_${name}_Chord.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <motion.div 
      whileTap={{ scale: 0.95 }}
      className={`relative group flex flex-col items-center gap-4 p-6 bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl ${dimensions.box}`}
    >
      {isXL && (
        <button 
          onClick={downloadImage}
          className="absolute top-4 right-4 p-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white rounded-full transition-all md:opacity-0 group-hover:opacity-100"
        >
          <Download size={18} />
        </button>
      )}
      
      <span className={`font-black text-emerald-400 uppercase tracking-tighter ${isXL ? 'text-4xl' : 'text-sm'}`}>
        {name}
      </span>
      
      <svg ref={svgRef} width={dimensions.w} height={dimensions.h} viewBox="0 0 50 70" className="overflow-visible">
        {/* Nut (Top Bar) */}
        <line x1="5" y1="10" x2="45" y2="10" stroke="currentColor" strokeWidth="4" className="text-zinc-400" />
        
        {/* Frets (Horizontal) */}
        {[22, 34, 46, 58, 70].map(y => (
          <line key={y} x1="5" y1={y} x2="45" y2={y} stroke="currentColor" strokeWidth="2" className="text-zinc-700" />
        ))}
        
        {/* Strings (Vertical) */}
        {[5, 13, 21, 29, 37, 45].map(x => (
          <line key={x} x1={x} y1="10" x2={x} y2="70" stroke="currentColor" strokeWidth="2" className="text-zinc-700" />
        ))}
        
        {/* Chord Markers */}
        {frets.map((fret, i) => {
          const x = 5 + i * 8;
          // Muted string
          if (fret === -1) return <text key={i} x={x} y="6" fontSize="12" textAnchor="middle" className="fill-red-500 font-bold">×</text>;
          // Open string
          if (fret === 0) return <circle key={i} cx={x} cy="5" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-500" />;
          // Fingered note
          return <circle key={i} cx={x} cy={10 + (fret * 12) - 6} r="5" className="fill-emerald-400" />;
        })}
      </svg>
    </motion.div>
  );
}