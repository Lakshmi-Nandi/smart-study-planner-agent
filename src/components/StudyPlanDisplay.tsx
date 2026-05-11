import React, { useState } from 'react';
import { StudyPlan } from '../services/studyPlannerService';
import { Calendar as CalendarIcon, Clock, ChevronDown, ChevronRight, CheckCircle, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudyPlanDisplayProps {
  plan: StudyPlan;
}

export const StudyPlanDisplay: React.FC<StudyPlanDisplayProps> = ({ plan }) => {
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set([plan.daily_schedule[0]?.date]));

  const toggleDate = (date: string) => {
    const next = new Set(expandedDates);
    if (next.has(date)) {
      next.delete(date);
    } else {
      next.add(date);
    }
    setExpandedDates(next);
  };

  const handleDownload = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(plan, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", `study_plan_${plan.plan_metadata.document_name}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tighter">Your Smart Study Plan</h2>
          <p className="text-neutral-400 font-mono text-sm mt-1 uppercase tracking-widest">
            {plan.plan_metadata.document_name} • Generated on {plan.plan_metadata.generated_on}
          </p>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg text-sm transition-colors border border-neutral-700"
        >
          <Download className="w-4 h-4" /> Export JSON
        </button>
      </div>

      <div className="space-y-4">
        {plan.daily_schedule.map((day, idx) => {
          const isExpanded = expandedDates.has(day.date);
          const dateObj = new Date(day.date);
          const formattedDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'long', 
            day: 'numeric' 
          });

          return (
            <div 
              key={day.date} 
              className={`border rounded-xl transition-all duration-300 overflow-hidden
                ${isExpanded ? 'border-neutral-700 bg-neutral-900/80 shadow-2xl' : 'border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900/60'}
              `}
            >
              <button 
                onClick={() => toggleDate(day.date)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 flex flex-col items-center justify-center rounded-lg border
                    ${isExpanded ? 'bg-white text-black border-white' : 'bg-neutral-800 text-neutral-400 border-neutral-700'}
                  `}>
                    <span className="text-xs font-bold leading-none">{dateObj.toLocaleDateString('en-US', { month: 'short' })}</span>
                    <span className="text-xl font-black leading-none">{dateObj.getDate()}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{formattedDate}</h3>
                    <p className="text-neutral-500 text-xs font-mono uppercase tracking-widest flex items-center gap-2">
                      <Clock className="w-3 h-3" /> {day.hours_required.toFixed(1)} Hours Scheduled
                    </p>
                  </div>
                </div>
                <div className="text-neutral-500">
                  {isExpanded ? <ChevronDown className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                    <div className="p-4 pt-0 border-t border-neutral-800/50 space-y-3">
                      {day.tasks.map((task, tidx) => (
                        <div key={tidx} className="group flex items-start gap-3 p-4 bg-neutral-950/50 rounded-lg border border-neutral-800 hover:border-neutral-700 transition-colors">
                          <CheckCircle className="w-5 h-5 text-neutral-700 group-hover:text-green-500 transition-colors mt-1 shrink-0" />
                          <div className="flex-1">
                            <div className="flex justify-between items-center gap-2 mb-1">
                              <h4 className="font-bold text-neutral-100">{task.title}</h4>
                              <span className="text-[10px] font-mono bg-neutral-800 px-2 py-0.5 rounded text-neutral-400 uppercase">
                                {task.minutes}m
                              </span>
                            </div>
                            <p className="text-sm text-neutral-400 leading-relaxed italic">
                              {task.details}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
