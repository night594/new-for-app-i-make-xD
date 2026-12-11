import React from 'react';
import { Check } from 'lucide-react';
import { LEARNING_STAGES } from '../shared/systemPrompt.ts';
import type { LearningStageId } from '../shared/types.ts';

interface StageTrackerProps {
  currentStage: LearningStageId;
  onSelectStage: (stage: LearningStageId) => void;
  suggestedStage?: LearningStageId | null;
}

export const StageTracker: React.FC<StageTrackerProps> = ({
  currentStage,
  onSelectStage,
  suggestedStage,
}) => {
  const activeStage = LEARNING_STAGES.find((s) => s.id === currentStage) || LEARNING_STAGES[0];

  return (
    <section
      aria-label="Flexible Writing Workflow Stages"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111C22]"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Writing Journey · Stage {activeStage.id} of 8
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {activeStage.title} ({activeStage.vietnamese}) — {activeStage.shortDesc}
          </p>
        </div>
        <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
          Flexible pace · You are in control
        </span>
      </div>

      {/* Horizontal scroll on mobile, clean 4-col grid on tablet/desktop */}
      <div className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible">
        {LEARNING_STAGES.map((stage) => {
          const isActive = stage.id === currentStage;
          const isCompleted = stage.id < currentStage;
          const isSuggested = suggestedStage === stage.id && !isActive;

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`group relative flex min-h-[48px] min-w-[148px] shrink-0 flex-col justify-between rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 sm:min-w-0 ${
                isActive
                  ? 'border-cyan-700 bg-cyan-50/90 text-slate-900 dark:border-cyan-500 dark:bg-cyan-950/60 dark:text-slate-100'
                  : isSuggested
                  ? 'border-amber-600/60 bg-amber-50/60 text-slate-800 hover:border-amber-600 dark:border-amber-500/60 dark:bg-amber-950/30 dark:text-slate-200'
                  : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-cyan-700/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300 dark:hover:border-cyan-600/50 dark:hover:bg-slate-900'
              }`}
              aria-current={isActive ? 'step' : undefined}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`font-mono-num text-[11px] font-semibold ${
                    isActive
                      ? 'text-cyan-800 dark:text-cyan-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  0{stage.id}
                </span>
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                ) : isSuggested ? (
                  <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Suggested
                  </span>
                ) : null}
              </div>
              <div className="mt-1">
                <div className="truncate text-xs font-semibold leading-tight">
                  {stage.title}
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {stage.vietnamese}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
