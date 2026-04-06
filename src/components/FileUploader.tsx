import React, { useState } from 'react';
import { UploadCloud, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export default function FileUploader({ onFileSelect, isProcessing }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleFile = (file: File) => {
    const fileName = (file?.name || '').toLowerCase().trim();

    const hasValidExtension =
      fileName.endsWith('.wav') ||
      fileName.endsWith('.mp3') ||
      fileName.endsWith('.m4a');

    if (!hasValidExtension) {
      setError('Invalid format. Use MP3, WAV, or M4A.');
      return;
    }

    setError(null);
    setSelectedFileName(file.name);
    onFileSelect(file);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const droppedFile = e.dataTransfer.files?.[0];
          if (droppedFile) handleFile(droppedFile);
        }}
        className={`relative border-2 border-dashed rounded-[3rem] p-16 text-center transition-all ${
          isDragging ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-800 bg-zinc-900/30'
        } ${isProcessing ? 'opacity-50 pointer-events-none' : 'hover:border-zinc-700 cursor-pointer'}`}
      >
        <input
          type="file"
          accept=".mp3,.wav,.m4a,audio/*"
          onChange={(e) => {
            const selectedFile = e.target.files?.[0];
            if (selectedFile) handleFile(selectedFile);
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isProcessing}
        />
        <div className="flex flex-col items-center gap-6 pointer-events-none">
          <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center transition-colors ${
            isProcessing ? 'bg-emerald-500/20' : 'bg-zinc-800'
          }`}>
            <UploadCloud className={`w-8 h-8 ${isProcessing ? 'animate-pulse text-emerald-500' : 'text-zinc-500'}`} />
          </div>
          <div>
            <p className={`font-black text-xl tracking-tighter uppercase ${isProcessing ? 'text-emerald-500' : 'text-zinc-200'}`}>
              {selectedFileName || 'Inject Audio Stream'}
            </p>
            <p className="text-zinc-500 text-xs font-mono tracking-widest mt-1">MP3 / WAV / M4A (MAX 100MB)</p>
          </div>
        </div>
      </div>
      {error && (
        <p className="mt-6 text-red-500 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
          <AlertCircle size={14} /> {error}
        </p>
      )}
    </div>
  );
}