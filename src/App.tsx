import { useState, useRef } from 'react';
import { FileUploader, ConversionStatus } from './components/ConversionSystem';
import { PdfToPptxConverter } from './services/PdfToPptxConverter';
import { PdfToDocxConverter } from './services/PdfToDocxConverter';
import { ConverterRegistry, FileType } from './services/types';
import { Layers, Globe, Zap, ShieldCheck, ChevronDown, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Register standard converters
ConverterRegistry.register(new PdfToPptxConverter());
ConverterRegistry.register(new PdfToDocxConverter());

export default function App() {
  const [status, setStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string>();
  const [error, setError] = useState<string>();
  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<FileType>('pptx');
  const convertedBlob = useRef<Blob | null>(null);

  const startConversion = async (file: File, format: FileType) => {
    const converter = ConverterRegistry.getConverter(file, format);
    if (!converter) {
      setStatus('error');
      setError(`Converter for ${format} not found. Please ensure it is registered.`);
      return;
    }

    setTargetFormat(format);
    setFileName(file.name);
    setStatus('processing');
    setProgress(0);
    setError(undefined);

    try {
      const result = await converter.convert(file, {
        onProgress: (p) => setProgress(p),
        targetFormat: format
      });
      convertedBlob.current = result;
      setStatus('completed');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during conversion');
    }
  };

  const handleDownload = () => {
    if (!convertedBlob.current || !fileName) return;
    
    const url = URL.createObjectURL(convertedBlob.current);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.replace(/\.pdf$/i, '') + '.' + targetFormat;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setStatus('idle');
    setProgress(0);
    setFileName(undefined);
    setError(undefined);
    setStagedFile(null);
    convertedBlob.current = null;
  };

  return (
    <div className="bg-zinc-50 w-full min-h-screen text-zinc-900 font-sans flex flex-col overflow-hidden selection:bg-black selection:text-white">
      {/* Header Navigation */}
      <header className="flex justify-between items-center px-12 py-8 border-b border-zinc-200 bg-white">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black flex items-center justify-center rounded-sm">
            <div className="w-3 h-3 bg-white rotate-45"></div>
          </div>
          <span className="font-bold tracking-tighter text-xl uppercase">Modulo.Convert</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium uppercase tracking-widest">
          <a href="#" className="border-b-2 border-black pb-1">Tools</a>
          <a href="#" className="text-zinc-400 hover:text-black transition-colors">Batch</a>
          <a href="#" className="text-zinc-400 hover:text-black transition-colors">API</a>
        </nav>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest hidden sm:block">v2.04_Stable</span>
          <button className="px-6 py-2 bg-black text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors">
            Upgrade
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 grid grid-cols-12 gap-0 overflow-hidden">
        {/* Sidebar / Queue */}
        <aside className="col-span-12 md:col-span-3 border-r border-zinc-200 bg-white p-8 flex flex-col overflow-y-auto">
          <div className="flex justify-between items-end mb-10">
            <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Session Queue</h2>
            <span className="text-[10px] font-mono">{status !== 'idle' ? '01' : '00'} / 10 MAX</span>
          </div>
          
          <div className="flex-1 space-y-0">
            <ConversionStatus 
              progress={progress} 
              status={status} 
              fileName={fileName} 
              onDownload={handleDownload}
              onReset={handleReset}
              error={error}
            />
            {status === 'idle' && (
              <div className="py-20 text-center">
                <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest">No active tasks</p>
              </div>
            )}
          </div>

          <div className="mt-auto pt-12">
            <div className="p-4 bg-zinc-50 border border-dashed border-zinc-300 rounded-lg">
              <p className="text-xs leading-relaxed text-zinc-500">
                <span className="font-bold block text-zinc-900 mb-1 uppercase tracking-tighter">Modular Architecture</span>
                Our engine is currently optimized for PDF to PPT. New modules can be hot-swapped via the extension manager.
              </p>
            </div>
          </div>
        </aside>

        {/* Conversion Zone */}
        <section className="col-span-12 md:col-span-9 p-8 md:p-12 flex flex-col overflow-y-auto">
          <div className="mb-12 flex flex-col md:flex-row justify-between items-start gap-8">
            <div>
              <h1 className="text-6xl md:text-8xl font-black leading-none mb-6 italic tracking-tighter uppercase">
                Convert<br/>Anything.
              </h1>
              <p className="text-zinc-500 max-w-sm text-lg leading-snug">
                A lightweight document pipeline. Drop your file and select your desired output format to begin.
              </p>
            </div>
            
            <div className="flex gap-6 items-center">
              <div className="text-right">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400">System State</span>
                <span className={cn("text-3xl font-bold font-mono uppercase", status === 'idle' ? "text-green-600" : "text-zinc-900")}>
                  {status === 'idle' ? 'Ready' : status}
                </span>
              </div>
              <div className="w-16 h-16 bg-black flex items-center justify-center rounded-full shadow-lg">
                <Zap className="w-8 h-8 text-white fill-current" />
              </div>
            </div>
          </div>

          {/* Drop Zone Area */}
          <div className="flex-1 min-h-[400px] flex flex-col gap-8">
            <AnimatePresence mode="wait">
              {!stagedFile ? (
                <motion.div
                  key="uploader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col"
                >
                  <FileUploader onFileSelect={(f) => setStagedFile(f)} isProcessing={status === 'processing'} />
                </motion.div>
              ) : (
                <motion.div
                  key="staged"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex-1 flex flex-col border-2 border-black rounded-3xl bg-white shadow-[12px_12px_0px_0px_rgba(0,0,0,0.05)] p-12 items-center justify-center text-center"
                >
                  <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mb-6">
                    <FileText className="w-8 h-8 text-black" />
                  </div>
                  <h3 className="text-2xl font-bold uppercase mb-2 truncate max-w-md">{stagedFile.name}</h3>
                  <p className="text-zinc-400 font-mono text-sm uppercase mb-12">Select conversion target</p>

                  <div className="grid grid-cols-2 gap-6 w-full max-w-md">
                    <button
                      onClick={() => startConversion(stagedFile, 'pptx')}
                      disabled={status === 'processing'}
                      className="p-6 border-2 border-black rounded-2xl font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all disabled:opacity-50 flex flex-col items-center gap-3 group"
                    >
                      <Layers className="w-6 h-6" />
                      Convert to PPTX
                    </button>
                    <button
                      onClick={() => startConversion(stagedFile, 'docx')}
                      disabled={status === 'processing'}
                      className="p-6 border-2 border-black rounded-2xl font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all disabled:opacity-50 flex flex-col items-center gap-3 group"
                    >
                      <FileText className="w-6 h-6" />
                      Convert to Docx
                    </button>
                  </div>
                  
                  <button
                    onClick={() => setStagedFile(null)}
                    className="mt-12 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-black transition-colors"
                  >
                    Change File
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer Status */}
          <div className="mt-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className={cn("w-2 h-2 rounded-full", status === 'error' ? "bg-red-500" : "bg-green-500")}></span> 
                {status === 'error' ? 'System Error' : 'System Ready'}
              </span>
              <span>Core_v2.04_REL</span>
            </div>
            <div className="flex gap-8">
              <a href="#" className="hover:text-black transition-colors">Terms</a>
              <a href="#" className="hover:text-black transition-colors">Privacy</a>
              <span className="text-black font-bold cursor-pointer">Upgrade to Pro</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
