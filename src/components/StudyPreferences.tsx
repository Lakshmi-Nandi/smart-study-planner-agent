import React from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

interface StudyPreferencesProps {
  dailyCapacity: number;
  examDate: string;
  onDailyCapacityChange: (val: number) => void;
  onExamDateChange: (val: string) => void;
  onSubmit: () => void;
  isProcessing: boolean;
  disabled: boolean;
}

export const StudyPreferences: React.FC<StudyPreferencesProps> = ({
  dailyCapacity,
  examDate,
  onDailyCapacityChange,
  onExamDateChange,
  onSubmit,
  isProcessing,
  disabled
}) => {
  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-mono text-neutral-500 uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-3 h-3" /> Daily Study Capacity (Hours)
          </label>
          <div className="relative">
            <input
              type="number"
              min="1"
              max="16"
              value={dailyCapacity}
              onChange={(e) => onDailyCapacityChange(Number(e.target.value))}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="e.g. 3"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">
              hrs
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-mono text-neutral-500 uppercase tracking-widest flex items-center gap-2">
            <Calendar className="w-3 h-3" /> Target Exam Date
          </label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => onExamDateChange(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-sans"
          />
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={disabled || isProcessing}
        className={`w-full group relative overflow-hidden rounded-xl bg-white px-8 py-4 text-black font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
          ${isProcessing ? 'animate-pulse' : ''}
        `}
      >
        <div className="relative z-10 flex items-center justify-center gap-2 uppercase tracking-tighter text-lg">
          {isProcessing ? 'Analyzing Syllabus...' : 'Build My Study Plan'}
          {!isProcessing && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
        </div>
      </button>
    </div>
  );
};
