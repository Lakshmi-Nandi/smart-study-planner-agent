import React, { useState, useCallback } from 'react';
import { FileUploader } from './components/FileUploader';
import { StudyPreferences } from './components/StudyPreferences';
import { StudyPlanDisplay } from './components/StudyPlanDisplay';
import { generateStudyPlan, StudyPlan } from './services/studyPlannerService';
import { BrainCircuit, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [dailyCapacity, setDailyCapacity] = useState<number>(3);
  const [examDate, setExamDate] = useState<string>('');
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const hasApiKey = !!process.env.GEMINI_API_KEY;

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result?.toString().split(',')[1];
        if (base64String) resolve(base64String);
        else reject(new Error('Failed to convert file to base64'));
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleGeneratePlan = async () => {
    if (!file || !examDate) {
      setError('Please upload a syllabus and select an exam date.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const base64 = await fileToBase64(file);
      const currentDate = new Date().toISOString().split('T')[0];
      const mimeType = file.type || 'application/pdf';

      if (mimeType !== 'application/pdf') {
        throw new Error('Unsupported file type. Please upload a PDF syllabus.');
      }

      const plan = await generateStudyPlan(
        base64,
        file.name,
        mimeType,
        dailyCapacity,
        examDate,
        currentDate
      );
      
      setStudyPlan(plan);
    } catch (err: any) {
      console.error('Study Plan Error:', err);
      const errorMessage = err?.message || '';
      if (errorMessage.includes('Gemini API key is missing')) {
        setError('Gemini API key is missing. Please click the Settings (gear icon) -> Secrets and add GEMINI_API_KEY.');
      } else if (errorMessage.includes('API key') || errorMessage.includes('401') || errorMessage.includes('403')) {
        setError('The Gemini API key appears to be invalid. Please verify it in Settings -> Secrets.');
      } else if (errorMessage.includes('Unsupported file type')) {
        setError('Unsupported file type. Please upload a PDF syllabus only.');
      } else if (errorMessage.includes('safety')) {
        setError('The document was flagged by safety filters. Please try another file.');
      } else {
        setError('Failed to analyze syllabus. Please ensure the file is a readable PDF and try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setStudyPlan(null);
    setFile(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-white selection:text-black">
      {/* Visual background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-150" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-12 lg:py-24">
        <header className="mb-16 flex flex-col items-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(255,255,255,0.2)]"
          >
            <BrainCircuit className="w-10 h-10 text-black" />
          </motion.div>
          <div className="text-center space-y-4">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
              Smart <br />
              <span className="text-neutral-500">Planner</span>
            </h1>
            <p className="text-neutral-400 font-mono text-sm uppercase tracking-[0.3em] font-medium">
              Syllabus Analysis • Precise Scheduling
            </p>
          </div>
        </header>

        <main className="space-y-12">
          {!hasApiKey && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-6 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-200 text-sm space-y-4"
            >
              <div className="flex items-center gap-3 font-bold text-amber-400">
                <AlertCircle className="w-5 h-5" />
                Missing Gemini API Key
              </div>
              <p className="leading-relaxed">
                This application requires a Gemini API key to function. To set it up:
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-2 text-xs font-mono">
                <li>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="underline hover:text-white">aistudio.google.com</a> to get a key.</li>
                <li>Click the <span className="font-bold text-white">Settings</span> (gear icon) in the top-right of this screen.</li>
                <li>Go to <span className="font-bold text-white">Secrets</span> and add a new secret named <code className="bg-black px-1 rounded text-white">GEMINI_API_KEY</code>.</li>
              </ol>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {!studyPlan ? (
              <motion.div 
                key="setup"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="space-y-10"
              >
                <section className="space-y-4 bg-neutral-900/40 p-8 rounded-2xl border border-neutral-800 backdrop-blur-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <BookOpen className="w-5 h-5 text-neutral-500" />
                    <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-500">Step 1: Resource Upload</h2>
                  </div>
                  <FileUploader onFileSelect={handleFileSelect} selectedFile={file} />
                </section>

                <section className="space-y-4 bg-neutral-900/40 p-8 rounded-2xl border border-neutral-800 backdrop-blur-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <RefreshCw className="w-5 h-5 text-neutral-500" />
                    <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-500">Step 2: Constraints & Goals</h2>
                  </div>
                  <StudyPreferences 
                    dailyCapacity={dailyCapacity}
                    onDailyCapacityChange={setDailyCapacity}
                    examDate={examDate}
                    onExamDateChange={setExamDate}
                    onSubmit={handleGeneratePlan}
                    isProcessing={isProcessing}
                    disabled={!file || !examDate}
                  />
                </section>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    {error}
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="plan"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="space-y-8"
              >
                <div className="flex justify-end">
                  <button 
                    onClick={reset}
                    className="text-xs font-mono uppercase tracking-widest text-neutral-500 hover:text-white transition-colors flex items-center gap-2 group"
                  >
                    <RefreshCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" /> Start Over
                  </button>
                </div>
                <StudyPlanDisplay plan={studyPlan} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-24 pt-8 border-t border-neutral-900 text-center">
          <p className="text-neutral-600 font-mono text-xs uppercase tracking-widest">
            AI-Powered Academic Optimization • 2026
          </p>
        </footer>
      </div>
    </div>
  );
}
