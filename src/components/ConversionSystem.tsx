import React, { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Download, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export function FileUploader({ onFileSelect, isProcessing }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      onFileSelect(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative flex-1 group transition-all duration-300",
        isProcessing ? "opacity-50 pointer-events-none" : "cursor-pointer"
      )}
    >
      <input
        type="file"
        accept=".pdf"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        disabled={isProcessing}
      />
      
      <div className={cn(
        "absolute inset-0 border-2 border-black rounded-3xl flex flex-col items-center justify-center bg-white transition-all",
        isDragging ? "shadow-none translate-x-1 translate-y-1 bg-zinc-50" : "shadow-[12px_12px_0px_0px_rgba(0,0,0,0.05)]"
      )}>
        <div className="mb-6 flex gap-1">
          <div className="w-4 h-4 bg-black rounded-full"></div>
          <div className={cn("w-4 h-4 rounded-full transition-colors", isProcessing ? "bg-black animate-pulse" : "bg-zinc-200")}></div>
          <div className="w-4 h-4 bg-zinc-200 rounded-full"></div>
        </div>

        <h3 className="text-2xl font-bold uppercase mb-2">Drop PDF Document</h3>
        <p className="text-zinc-400 font-mono text-sm uppercase">OR CLICK TO BROWSE LOCAL FILES</p>
        
        <div className="mt-12 flex gap-12 text-center">
          <div>
            <span className="block text-xs font-bold text-zinc-400 uppercase tracking-tighter">Max Size</span>
            <span className="text-lg font-bold">50MB</span>
          </div>
          <div className="w-px h-10 bg-zinc-200"></div>
          <div>
            <span className="block text-xs font-bold text-zinc-400 uppercase tracking-tighter">Layout</span>
            <span className="text-lg font-bold">Preserved</span>
          </div>
          <div className="w-px h-10 bg-zinc-200"></div>
          <div>
            <span className="block text-xs font-bold text-zinc-400 uppercase tracking-tighter">Security</span>
            <span className="text-lg font-bold">AES-256</span>
          </div>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-zinc-100 rounded-2xl -z-10"></div>
      <div className="absolute -top-4 -left-4 w-12 h-12 border border-zinc-200 rounded-full -z-10"></div>
    </div>
  );
}

interface ProcessStateProps {
  progress: number;
  status: 'idle' | 'processing' | 'completed' | 'error';
  fileName?: string;
  onDownload?: () => void;
  onReset?: () => void;
  error?: string;
}

export function ConversionStatus({ progress, status, fileName, onDownload, onReset, error }: ProcessStateProps) {
  return (
    <AnimatePresence mode="wait">
      {status !== 'idle' && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className={cn(
            "p-6 border-b border-zinc-200 transition-colors",
            status === 'error' ? "bg-red-50" : "bg-white"
          )}
        >
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="min-w-0">
                <h4 className="text-sm font-bold uppercase truncate pr-4 text-zinc-900">
                  {fileName || "Document"}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn(
                    "text-[10px] font-mono uppercase tracking-widest",
                    status === 'processing' ? "text-zinc-400" :
                    status === 'completed' ? "text-green-600" :
                    "text-red-600"
                  )}>
                    {status === 'processing' && 'Processing'}
                    {status === 'completed' && 'Completed'}
                    {status === 'error' && 'Failed'}
                  </span>
                </div>
              </div>
              
              {status === 'completed' && onDownload && (
                <button
                  onClick={onDownload}
                  className="p-2 bg-black text-white rounded-full hover:bg-zinc-800 transition-colors shadow-sm"
                  title="Download PPTX"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div className="w-full h-1 bg-zinc-100">
                <motion.div
                  className="bg-black h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono opacity-50 uppercase tracking-widest">
                <span>{status === 'processing' ? `${Math.round(progress)}%` : status}</span>
                <span>Output: PPTX</span>
              </div>
            </div>

            {error && (
              <p className="text-[10px] text-red-500 font-mono mt-1">{error}</p>
            )}

            {(status === 'completed' || status === 'error') && onReset && (
              <button
                onClick={onReset}
                className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-black transition-colors"
              >
                Clear Entry
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
