'use client';

import React, { useEffect, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { Modal } from './Modal';

export interface EditField {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea';
  options?: string[];
}

interface Props {
  isOpen: boolean;
  title: string;
  fields: EditField[];
  values: Record<string, unknown> | null;
  onClose: () => void;
  onSave: (values: Record<string, unknown>) => Promise<void>;
  onDelete?: () => Promise<void>;
}

const cls =
  'w-full bg-[#0b0e15] border border-[#252b3d] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500/70';

/** Small generic editor used by Income, Expenses and Wages. */
export const RecordEditModal: React.FC<Props> = ({ isOpen, title, fields, values, onClose, onSave, onDelete }) => {
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(values ? { ...values } : {});
    setConfirmDelete(false);
    setError('');
  }, [values, isOpen]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal isOpen={isOpen && !!values} onClose={onClose} title={title} maxWidth="lg">
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fields.map((f) => (
            <label key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2 block' : 'block'}>
              <span className="block text-[11px] font-medium text-slate-400 mb-1">{f.label}</span>
              {f.type === 'select' ? (
                <select className={cls} value={String(draft[f.key] ?? '')} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea rows={2} className={cls} value={String(draft[f.key] ?? '')} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
              ) : (
                <input
                  type={f.type || 'text'}
                  className={cls}
                  value={String(draft[f.key] ?? '')}
                  onChange={(e) => setDraft({ ...draft, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })}
                />
              )}
            </label>
          ))}
        </div>

        {error && <div className="text-xs text-rose-400">{error}</div>}

        <div className="flex items-center justify-between pt-3 border-t border-[#1d2231]">
          {onDelete ? (
            confirmDelete ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-rose-300">Delete permanently?</span>
                <button disabled={busy} onClick={() => run(onDelete)} className="px-3 py-1.5 rounded-lg bg-rose-500 text-white font-bold cursor-pointer">
                  Yes, delete
                </button>
                <button onClick={() => setConfirmDelete(false)} className="text-slate-400 hover:text-white cursor-pointer">
                  No
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )
          ) : (
            <span />
          )}
          <button
            disabled={busy}
            onClick={() => run(() => onSave(draft))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>
      </div>
    </Modal>
  );
};
