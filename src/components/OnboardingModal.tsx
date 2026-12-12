import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, Compass, PenLine, Sparkles, X } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const steps = [
    {
      icon: <Compass className="h-5 w-5 text-cyan-700 dark:text-cyan-300" aria-hidden="true" />,
      title: '1. Khám phá chủ đề',
      desc: 'Chat cùng AI để gợi mở ý tưởng thay vì chép bài mẫu.',
    },
    {
      icon: <BookOpen className="h-5 w-5 text-cyan-700 dark:text-cyan-300" aria-hidden="true" />,
      title: '2. Gom ý & Từ vựng B1–B2',
      desc: 'Lưu từ hay vào Vocabulary Bank và xếp ý trên Idea Board.',
    },
    {
      icon: <PenLine className="h-5 w-5 text-cyan-700 dark:text-cyan-300" aria-hidden="true" />,
      title: '3. Tự viết & Tự sửa bài',
      desc: 'Viết 120–150 từ và nhận phản hồi gợi mở để tự hoàn thiện.',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl sm:p-7 dark:border-slate-700/80 dark:bg-[#111C22]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hướng dẫn"
              className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mb-5 pr-8">
              <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-800 dark:text-cyan-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>MindSpark · Socratic Writing Coach</span>
              </div>
              <h2
                id="onboarding-title"
                className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              >
                Bắt đầu trong 3 bước
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                AI dẫn dắt tư duy — Bạn là người viết chính.
              </p>
            </div>

            <div className="space-y-3">
              {steps.map((step) => (
                <div
                  key={step.title}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-[#F6FAFA] p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100/80 dark:bg-cyan-950/80">
                    {step.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {step.title}
                    </div>
                    <div className="text-xs leading-snug text-slate-600 dark:text-slate-400">
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-cyan-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
            >
              <span>Bắt đầu ngay</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
