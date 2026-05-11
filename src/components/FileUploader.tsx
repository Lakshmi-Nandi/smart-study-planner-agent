import React, { useCallback, useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, selectedFile }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  }, [onFileSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 flex flex-col items-center justify-center cursor-pointer
          ${isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-neutral-800 bg-neutral-900/50 hover:bg-neutral-900/80'}
          ${selectedFile ? 'border-green-500/50 bg-green-500/5' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          className="hidden"
          accept=".pdf"
          onChange={handleFileInput}
        />
        
        {selectedFile ? (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-lg font-medium text-white mb-1">{selectedFile.name}</p>
            <p className="text-sm text-neutral-400">File uploaded successfully</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2 text-center">Upload Syllabus</h3>
            <p className="text-neutral-400 text-center mb-4">
              Drag and drop your syllabus PDF here, or click to browse
            </p>
            <div className="flex gap-4 text-xs font-mono text-neutral-500 uppercase tracking-widest">
              <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF</span>
            </div>
          </>
        )}
      </div>
      <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
        <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-200/70 leading-relaxed italic">
          Tip: Upload a PDF syllabus for the most accurate analysis. Only PDF uploads are supported currently.
        </p>
      </div>
    </div>
  );
};
