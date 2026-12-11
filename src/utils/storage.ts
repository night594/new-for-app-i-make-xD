import { WELCOME_MESSAGE } from '../shared/systemPrompt.ts';
import type {
  AppPersistedState,
  ChatMessage,
  IdeaBoardData,
  LearningRecords,
  VocabularyItem,
  WritingSession,
} from '../shared/types.ts';

export const STORAGE_KEY = 'study_with_ai_socratic_v1';

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyIdeaBoard(): IdeaBoardData {
  return {
    topic: [],
    mainOpinion: [],
    reason1: [],
    reason2: [],
    examples: [],
    perspectives: [],
    finalMessage: [],
  };
}

export function createEmptyLearningRecords(): LearningRecords {
  return {
    completedSessionsCount: 0,
    totalDraftsSubmitted: 0,
    totalRevisionsSubmitted: 0,
    completedVocabPractices: 0,
    observedStrengths: [],
    recurringDifficulties: [],
    repeatedBasicWords: {},
    skillsEvidence: {},
    misusedVocabulary: [],
    collocationsToPractice: [],
    reusedVocabulary: [],
  };
}

export function createWelcomeMessage(): ChatMessage {
  return {
    id: createId('msg'),
    role: 'assistant',
    content: WELCOME_MESSAGE,
    timestamp: new Date().toISOString(),
    isWelcome: true,
  };
}

export function createNewSession(topic = ''): WritingSession {
  const now = new Date().toISOString();
  const ideaBoard = createEmptyIdeaBoard();
  if (topic.trim()) {
    ideaBoard.topic.push({
      id: createId('idea'),
      text: topic.trim(),
      createdAt: now,
    });
  }
  return {
    id: createId('sess'),
    title: topic.trim() ? topic.trim() : 'Untitled Writing Session',
    topic: topic.trim(),
    createdAt: now,
    updatedAt: now,
    currentStage: 1,
    messages: [createWelcomeMessage()],
    ideaBoard,
    currentDraft: '',
    draftVersions: [],
    timerSecondsRemaining: 15 * 60,
    completed: false,
  };
}

export function createInitialAppState(): AppPersistedState {
  const firstSession = createNewSession();
  return {
    version: 1,
    theme: 'light',
    activeSessionId: firstSession.id,
    sessions: [firstSession],
    vocabularyBank: [],
    learningRecords: createEmptyLearningRecords(),
  };
}

export function loadAppState(): AppPersistedState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialAppState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppPersistedState>;
    return normalizeImportedState(parsed);
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppPersistedState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function normalizeImportedState(raw: unknown): AppPersistedState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure.');
  }
  const obj = raw as Partial<AppPersistedState>;
  if (!Array.isArray(obj.sessions) || obj.sessions.length === 0) {
    throw new Error('Missing sessions array in data.');
  }

  const sessions: WritingSession[] = obj.sessions.map((s) => ({
    id: typeof s.id === 'string' && s.id ? s.id : createId('sess'),
    title: typeof s.title === 'string' && s.title ? s.title : 'Untitled Writing Session',
    topic: typeof s.topic === 'string' ? s.topic : '',
    createdAt: typeof s.createdAt === 'string' ? s.createdAt : new Date().toISOString(),
    updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : new Date().toISOString(),
    currentStage:
      typeof s.currentStage === 'number' && s.currentStage >= 1 && s.currentStage <= 8
        ? s.currentStage
        : 1,
    messages:
      Array.isArray(s.messages) && s.messages.length > 0
        ? s.messages
        : [createWelcomeMessage()],
    ideaBoard: {
      ...createEmptyIdeaBoard(),
      ...(s.ideaBoard && typeof s.ideaBoard === 'object' ? s.ideaBoard : {}),
    },
    currentDraft: typeof s.currentDraft === 'string' ? s.currentDraft : '',
    draftVersions: Array.isArray(s.draftVersions) ? s.draftVersions : [],
    timerSecondsRemaining:
      typeof s.timerSecondsRemaining === 'number' && s.timerSecondsRemaining >= 0
        ? s.timerSecondsRemaining
        : 15 * 60,
    completed: Boolean(s.completed),
  }));

  const activeSessionId =
    typeof obj.activeSessionId === 'string' && sessions.some((s) => s.id === obj.activeSessionId)
      ? obj.activeSessionId
      : sessions[0].id;

  const vocabularyBank: VocabularyItem[] = Array.isArray(obj.vocabularyBank)
    ? obj.vocabularyBank.filter((v) => v && typeof v.word === 'string')
    : [];

  const learningRecords: LearningRecords = {
    ...createEmptyLearningRecords(),
    ...(obj.learningRecords && typeof obj.learningRecords === 'object' ? obj.learningRecords : {}),
  };

  return {
    version: 1,
    theme: obj.theme === 'dark' ? 'dark' : 'light',
    activeSessionId,
    sessions,
    vocabularyBank,
    learningRecords,
  };
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSessionAsMarkdown(session: WritingSession): string {
  const lines: string[] = [];
  lines.push(`# Study with AI — Writing Session`);
  lines.push(`- **Topic:** ${session.topic || 'Not specified'}`);
  lines.push(`- **Stage:** ${session.currentStage}/8`);
  lines.push(`- **Date:** ${new Date(session.createdAt).toLocaleString()}`);
  lines.push('');

  lines.push(`## My Idea Board`);
  const board = session.ideaBoard;
  const labels: Array<[keyof IdeaBoardData, string]> = [
    ['topic', 'My Writing Topic'],
    ['mainOpinion', 'My Main Opinion'],
    ['reason1', 'Supporting Reason 1'],
    ['reason2', 'Supporting Reason 2'],
    ['examples', 'Examples and Details'],
    ['perspectives', 'Alternative Perspectives'],
    ['finalMessage', 'My Final Message'],
  ];
  for (const [key, label] of labels) {
    const items = board[key] || [];
    lines.push(`### ${label}`);
    if (items.length === 0) {
      lines.push(`_None recorded_`);
    } else {
      items.forEach((i) => lines.push(`- ${i.text}`));
    }
    lines.push('');
  }

  lines.push(`## Current Draft`);
  lines.push(session.currentDraft.trim() || '_No draft written yet._');
  lines.push('');

  if (session.draftVersions.length > 0) {
    lines.push(`## Draft & Revision History`);
    session.draftVersions.forEach((dv) => {
      lines.push(`### Version ${dv.versionNumber} (${dv.wordCount} words — ${new Date(dv.submittedAt).toLocaleString()})`);
      lines.push(dv.text);
      if (dv.feedbackMarkdown) {
        lines.push('');
        lines.push(`#### Diagnostic Feedback`);
        lines.push(dv.feedbackMarkdown);
      }
      lines.push('');
    });
  }

  lines.push(`## Coaching Dialogue`);
  session.messages.forEach((m) => {
    lines.push(`**${m.role === 'user' ? 'Student' : 'AI Coach'}:**`);
    lines.push(m.content);
    lines.push('');
  });

  return lines.join('\n');
}

export function exportVocabularyAsCsv(vocab: VocabularyItem[]): string {
  const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
  const header = [
    'Word / Phrase',
    'Vietnamese Meaning',
    'Part of Speech',
    'Status',
    'Usage Explanation',
    'Common Collocation',
    'Example Sentence',
    'Practiced Count',
    'Topic',
  ].join(',');

  const rows = vocab.map((v) =>
    [
      escapeCsv(v.word),
      escapeCsv(v.vietnameseMeaning),
      escapeCsv(v.partOfSpeech),
      escapeCsv(v.status),
      escapeCsv(v.usageExplanation),
      escapeCsv(v.collocation),
      escapeCsv(v.exampleSentence),
      String(v.practicedCount || 0),
      escapeCsv(v.topic || ''),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
