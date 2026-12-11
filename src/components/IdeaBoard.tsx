import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Edit2, Plus, Trash2, X } from 'lucide-react';
import { IDEA_CATEGORIES } from '../shared/systemPrompt.ts';
import type { IdeaBoardData, IdeaCategoryKey } from '../shared/types.ts';

interface IdeaBoardProps {
  ideaBoard: IdeaBoardData;
  onAddIdea: (category: IdeaCategoryKey, text: string) => void;
  onEditIdea: (category: IdeaCategoryKey, id: string, text: string) => void;
  onDeleteIdea: (category: IdeaCategoryKey, id: string) => void;
  onMoveIdea: (category: IdeaCategoryKey, id: string, direction: 'up' | 'down') => void;
}

export const IdeaBoard: React.FC<IdeaBoardProps> = ({
  ideaBoard,
  onAddIdea,
  onEditIdea,
  onDeleteIdea,
  onMoveIdea,
}) => {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleAdd = (cat: IdeaCategoryKey) => {
    const val = (inputs[cat] || '').trim();
    if (!val) return;
    onAddIdea(cat, val);
    setInputs((prev) => ({ ...prev, [cat]: '' }));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-[#F6FAFA] p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
        Organize your own thinking here. Ideas are auto-saved locally and belong strictly to you.
      </div>

      {IDEA_CATEGORIES.map((cat) => {
        const items = ideaBoard[cat.key] || [];
        return (
          <div
            key={cat.key}
            className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111C22]"
          >
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {cat.label}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {cat.vietnamese}
              </span>
            </div>

            {items.length > 0 && (
              <ul className="mb-2.5 space-y-2">
                {items.map((item, idx) => {
                  const isEditing = editingId === item.id;
                  return (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      {isEditing ? (
                        <div className="flex flex-1 flex-col gap-2">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full rounded-lg border border-cyan-700 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-slate-100"
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (editingText.trim()) {
                                  onEditIdea(cat.key, item.id, editingText.trim());
                                }
                                setEditingId(null);
                              }}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-cyan-700 px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <span className="flex-1 leading-relaxed text-slate-800 dark:text-slate-200">
                            {item.text}
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveIdea(cat.key, item.id, 'up')}
                              aria-label="Move idea up"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => onMoveIdea(cat.key, item.id, 'down')}
                              aria-label="Move idea down"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setEditingText(item.text);
                              }}
                              aria-label="Edit idea"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                              <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteIdea(cat.key, item.id)}
                              aria-label="Delete idea"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputs[cat.key] || ''}
                onChange={(e) =>
                  setInputs((prev) => ({ ...prev, [cat.key]: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAdd(cat.key);
                  }
                }}
                placeholder={cat.placeholder}
                className="min-h-[40px] w-full flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => handleAdd(cat.key)}
                disabled={!(inputs[cat.key] || '').trim()}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg bg-cyan-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-800 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
