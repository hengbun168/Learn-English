'use client';

import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  FileText,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { AppData } from '@/types';
import { STORAGE_KEY, parseImportedData, serializeBackup } from '@/lib/storage';
import { getDateKey } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Notice } from '@/components/ui/primitives';
import { SettingsSection, inputClass } from './SettingsShared';

function summarize(data: AppData) {
  return [
    { label: 'Lessons completed', value: Object.keys(data.progress.completedLessons).length },
    { label: 'Quiz attempts', value: data.quizzes.history.length },
    { label: 'Certificates', value: data.quizzes.certificates.length },
    { label: 'Words marked learned', value: Object.keys(data.vocabulary.learned).length },
    { label: 'Custom dictionary entries', value: data.translator.customEntries.length },
    { label: 'Translation history items', value: data.translator.history.length },
  ];
}

export function BackupPanel() {
  const { data, replaceData, resetData } = useAcademy();
  const { success, error: toastError, info } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importText, setImportText] = useState('');
  const [fileName, setFileName] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const handleExport = () => {
    try {
      const blob = new Blob([serializeBackup(data)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `fonzy-english-academy-backup-${getDateKey()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      success('Backup downloaded. Keep the JSON file somewhere safe.');
    } catch {
      toastError('Could not create the backup file in this browser.');
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toastError('That file is larger than 5 MB and does not look like a Fonzy backup.');
      return;
    }
    try {
      const text = await file.text();
      if (!text.trim()) {
        toastError('That file is empty.');
        return;
      }
      setImportText(text);
      setFileName(file.name);
      setPendingImport(null);
      setImportError(null);
      info(`Loaded “${file.name}”. Select “Review import” to validate it.`);
    } catch {
      toastError('Could not read that file. Try pasting the backup text instead.');
    }
  };

  const handleValidate = () => {
    if (!importText.trim()) {
      toastError('Choose a backup file or paste backup JSON first.');
      return;
    }
    const parsed = parseImportedData(importText);
    if (!parsed.ok) {
      setImportError(parsed.error);
      setPendingImport(null);
      toastError(parsed.error);
      return;
    }
    setImportError(null);
    setPendingImport(parsed.data);
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    replaceData(pendingImport);
    setPendingImport(null);
    setImportText('');
    setFileName('');
    setImportError(null);
    success('Backup restored. Your learning data and settings have been replaced.');
  };

  const handleReset = () => {
    resetData();
    setResetOpen(false);
    success('Learning progress reset. Your settings and preferences were kept.');
  };

  return (
    <SettingsSection
      icon={<Database className="h-5 w-5" aria-hidden="true" />}
      title="Your data, backup & reset"
      description={`Everything is stored only in this browser under LocalStorage key “${STORAGE_KEY}”. There is no account, server or cloud sync, so export a backup before clearing browser data or changing devices.`}
    >
      <Notice tone="info">
        <span className="font-semibold">Device-only storage.</span> Progress does not sync between browsers or phones. Backup files are plain JSON — anyone who opens one can read your learning history and display name.
      </Notice>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-soft/40 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Download className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Export backup
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            Download one JSON file with your progress, quiz history, certificates, vocabulary, translator entries and settings.
          </p>
          <Button className="mt-4" variant="primary" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download backup (.json)
          </Button>
        </div>
        <div className="rounded-2xl border border-line bg-soft/40 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Upload className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Import backup
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            Restore from a backup file or pasted JSON. Importing replaces <span className="font-semibold text-ink">all</span> current data, including settings.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="sr-only"
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <Button className="mt-4" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <FileText className="h-4 w-4" aria-hidden="true" />
            Choose backup file
          </Button>
          {fileName && <p className="mt-2 truncate text-xs text-muted">Loaded: {fileName}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="backup-json" className="mb-1.5 block text-sm font-semibold text-ink">
          Or paste backup JSON
        </label>
        <textarea
          id="backup-json"
          value={importText}
          onChange={(event) => {
            setImportText(event.target.value);
            setImportError(null);
            setFileName('');
          }}
          rows={5}
          spellCheck={false}
          placeholder='{"version":1,"settings":{...}}'
          className={`${inputClass} font-mono text-xs leading-5`}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleValidate} disabled={!importText.trim()}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Review import
          </Button>
          {importText && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setImportText('');
                setFileName('');
                setImportError(null);
              }}
            >
              Clear
            </Button>
          )}
          <span className="text-xs text-muted">Nothing changes until you confirm the import.</span>
        </div>
        {importError && (
          <div className="mt-3">
            <Notice tone="danger">{importError}</Notice>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900 dark:bg-rose-950/30">
        <h3 className="flex items-center gap-2 text-sm font-bold text-rose-800 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          Reset learning progress
        </h3>
        <p className="mt-1.5 text-xs leading-5 text-rose-800/80 dark:text-rose-200/80">
          This clears lessons, quiz history, certificates, vocabulary progress, flashcard schedule, writing/listening/reading records, translator history, custom entries and custom lists. Your settings and preferences are kept. This cannot be undone unless you exported a backup.
        </p>
        <Button className="mt-4" variant="danger" size="sm" onClick={() => setResetOpen(true)}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset progress…
        </Button>
      </div>

      <Modal
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        title="Confirm backup import"
        description="Check what is inside this backup before replacing your current data."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingImport(null)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmImport}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Replace my data
            </Button>
          </>
        }
      >
        {pendingImport && (
          <div className="space-y-4">
            <Notice tone="warn">
              Importing replaces <span className="font-bold">all</span> current progress, history and settings in this browser. It cannot be undone from inside the app.
            </Notice>
            <dl className="grid gap-2 sm:grid-cols-2">
              {summarize(pendingImport).map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl bg-soft px-3.5 py-2.5 text-sm">
                  <dt className="text-muted">{item.label}</dt>
                  <dd className="font-bold text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs leading-5 text-muted">
              Schema version {pendingImport.version}. Display name: {pendingImport.settings.displayName.trim() || 'not set'} · Daily goal: {pendingImport.settings.dailyGoalMinutes} minutes.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all learning progress?"
        description="Your settings stay, but your learning records in this browser will be permanently cleared."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Keep my progress
            </Button>
            <Button variant="danger" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Yes, reset progress
            </Button>
          </>
        }
      >
        <ul className="list-inside list-disc space-y-1.5 text-sm leading-6 text-muted">
          <li>Lesson completion, saved lesson steps, streak and study time</li>
          <li>Quiz history, best scores and locally issued certificates</li>
          <li>Vocabulary favorites, learned/difficult marks, flashcard schedule and custom lists</li>
          <li>Translator history and your custom dictionary entries</li>
          <li>Grammar, reading, listening, speaking and writing records</li>
        </ul>
      </Modal>
    </SettingsSection>
  );
}
