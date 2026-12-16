import { useEffect, useId, useRef, useState } from 'react';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { db } from '../store/db';
import { useNotes } from '../store/hooks';

/** Private per-day note, saved on this device only (debounced). */
export function NoteEditor({ day, label }: { day: number; label?: string }) {
  const t = useT();
  const id = useId();
  const notes = useNotes();
  const stored = notes.find((n) => n.day === day)?.text ?? '';
  const [text, setText] = useState(stored);
  const [saved, setSaved] = useState(false);
  const dirty = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!dirty.current) setText(stored);
  }, [stored]);

  const save = (v: string) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      const trimmed = v.slice(0, 5000);
      if (trimmed.trim()) await db.notes.put({ day, text: trimmed, updatedAt: new Date().toISOString() });
      else await db.notes.delete(day);
      dirty.current = false;
      setSaved(true);
    }, 500);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label ?? t(UI.complete.note)}
      </label>
      <textarea
        id={id}
        value={text}
        maxLength={5000}
        rows={3}
        placeholder={t(UI.complete.notePlaceholder)}
        onChange={(e) => {
          dirty.current = true;
          setSaved(false);
          setText(e.target.value);
          save(e.target.value);
        }}
        className="w-full resize-y rounded-[var(--radius-control)] border border-line bg-bg px-3 py-2.5 text-[0.95rem] placeholder:text-muted"
      />
      <p className="mt-1 h-5 text-xs text-muted" aria-live="polite">
        {saved ? t(UI.common.saved) : ''}
      </p>
    </div>
  );
}
