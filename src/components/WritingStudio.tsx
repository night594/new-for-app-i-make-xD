import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  History,
  Pause,
  Play,
  RotateCcw,
  Send,
  Edit3,
} from 'lucide-react';
import type { DraftVersion } from '../shared/types.ts';
import { triggerFileDownload } from '../utils/storage.ts';
import { SafeMarkdown } from './SafeMarkdown.tsx';

interface WritingStudioProps {
  topic: string;
  draft: string;
  draftVersions: DraftVersion[];
  timerSecondsRemaining: number;
  independentMode: boolean;
  isSubmitting: boolean;
  onChangeDraft: (text: string) => void;
  onUpdateTimer: (seconds: number) => void;
  onToggleIndependentMode: () => void;
  onSubmitDraft: (isRevision: boolean) => void;
}

export function countDraftWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const WritingStudio: React.FC<WritingStudioProps> = ({
  topic,
  draft,
  draftVersions,
  timerSecondsRemaining,
  independentMode,
  isSubmitting,
  onChangeDraft,
  onUpdateTimer,
  onToggleIndependentMode,
  onSubmitDraft,
}) => {
  const [timerRunning, setTimerRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const wordCount = countDraftWords(draft);
  const hasSubmittedBefore = draftVersions.length > 0;

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      onUpdateTimer(Math.max(0, timerSecondsRemaining - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timerSecondsRemaining, onUpdateTimer]);

  useEffect(() => {
    if (timerRunning && timerSecondsRemaining <= 0) {
      setTimerRunning(false);
    }
  }, [timerRunning, timerSecondsRemaining]);

  const getWordStatus = () => {
    if (wordCount === 0) {
      return {
        label: 'Not started',
        tone: 'text-slate-600 dark:text-slate-400',
      };
    }
    if (wordCount < 120) {
      return {
        label: 'Below target (120–150)',
        tone: 'text-amber-700 dark:text-amber-300',
      };
    }
    if (wordCount <= 150) {
      return {
        label: 'Target achieved',
        tone: 'text-emerald-700 dark:text-emerald-400',
      };
    }
    return {
      label: 'Above target (120–150)',
      tone: 'text-amber-700 dark:text-amber-300',
    };
  };

  const wordStatus = getWordStatus();

  const handleCopyDraft = async () => {
    if (!draft.trim()) return;
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadDraft = () => {
    const content = [
      `Study with AI — Independent Writing Draft`,
      `Topic: ${topic || 'Not specified'}`,
      `Word Count: ${wordCount} words`,
      `Saved: ${new Date().toLocaleString()}`,
      ``,
      draft,
    ].join('\n');
    triggerFileDownload('my-english-paragraph-draft.txt', content, 'text/plain;charset=utf-8');
  };

  const handleReviseFocus = () => {
    textareaRef.current?.focus();
    textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const latestSubmitted = draftVersions[draftVersions.length - 1];

  return (
    <section
      id="writing-studio"
      aria-label="Independent Writing Studio"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-[#111C22]"
    >
      {/* Header & Mode Toggle */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Independent Writing — Your Ideas, Your Words
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Write a coherent 120–150 word paragraph independently. Drafts auto-save locally.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleIndependentMode}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            independentMode
              ? 'border-cyan-700 bg-cyan-700 text-white hover:bg-cyan-800'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-700/50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200'
          }`}
        >
          {independentMode ? (
            <>
              <Eye className="h-4 w-4" aria-hidden="true" />
              Leave Focus Mode (Show Coach)
            </>
          ) : (
            <>
              <EyeOff className="h-4 w-4" aria-hidden="true" />
              Independent Writing Mode
            </>
          )}
        </button>
      </div>

      {/* Metrics & Timer Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F6FAFA] px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Words: </span>
            <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-slate-100">
              {wordCount}
            </span>
          </div>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            |
          </span>
          <span className={`font-medium ${wordStatus.tone}`}>{wordStatus.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-label="15-minute writing timer"
            className="font-mono-num rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#111C22] dark:text-slate-100"
          >
            {formatTimer(timerSecondsRemaining)}
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111C22] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {timerRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Start
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              onUpdateTimer(15 * 60);
            }}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111C22] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Editor */}
      <label htmlFor="independent-draft-editor" className="sr-only">
        Write your 120 to 150 word English paragraph
      </label>
      <textarea
        id="independent-draft-editor"
        ref={textareaRef}
        rows={8}
        value={draft}
        onChange={(e) => onChangeDraft(e.target.value)}
        placeholder="Write your paragraph here in your own words. You can submit an unfinished draft anytime if you need diagnostic feedback..."
        className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none sm:text-[15px] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-500"
      />

      {/* Action Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting || !draft.trim()}
            onClick={() => onSubmitDraft(false)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit Draft
          </button>

          {hasSubmittedBefore && (
            <>
              <button
                type="button"
                onClick={handleReviseFocus}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Revise Draft
              </button>
              <button
                type="button"
                disabled={isSubmitting || !draft.trim()}
                onClick={() => onSubmitDraft(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Resubmit Draft
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={handleCopyDraft}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy My Draft
              </>
            )}
          </button>
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={handleDownloadDraft}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download My Draft
          </button>
          {hasSubmittedBefore && (
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-cyan-800 hover:bg-cyan-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-300 dark:hover:bg-slate-800"
            >
              <History className="h-4 w-4" aria-hidden="true" />
              Revisions ({draftVersions.length})
            </button>
          )}
        </div>
      </div>

      {/* Latest Diagnostic Feedback Summary & Revision History */}
      {latestSubmitted?.feedback && (
        <div className="mt-4 rounded-xl border border-cyan-200 bg-[#F6FAFA] p-4 dark:border-cyan-900/70 dark:bg-slate-900/60">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Latest Diagnostic Feedback · Draft v{latestSubmitted.versionNumber}
            </h3>
            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
              {latestSubmitted.wordCount} words
            </span>
          </div>
          {latestSubmitted.feedbackMarkdown && (
            <SafeMarkdown content={latestSubmitted.feedbackMarkdown} />
          )}
        </div>
      )}

      {showHistory && draftVersions.length > 0 && (
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Submitted Draft &amp; Revision Archive
          </h3>
          {[...draftVersions].reverse().map((ver) => (
            <div
              key={ver.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Draft Version {ver.versionNumber}
                </span>
                <span className="font-mono-num text-slate-500 dark:text-slate-400">
                  {ver.wordCount} words · {new Date(ver.submittedAt).toLocaleString()}
                </span>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-300">
                {ver.text}
              </p>
              <button
                type="button"
                onClick={() => onChangeDraft(ver.text)}
                className="mt-2 inline-flex min-h-[34px] items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-cyan-800 hover:bg-cyan-50 dark:border-slate-700 dark:bg-[#111C22] dark:text-cyan-300"
              >
                Load into Editor
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
