import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Candidate, NO_CANDIDATE, saveCandidate } from '../services/candidate';
import CandidateForm from './CandidateForm';

interface CandidateSettingsProps {
  candidate: Candidate;
  onSaved: (candidate: Candidate) => void;
  onClose: () => void;
}

export default function CandidateSettings({ candidate, onSaved, onClose }: CandidateSettingsProps) {
  const [draft, setDraft] = useState(candidate);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const save = () => {
    if (!saveCandidate(draft)) {
      setError('সেভ করা যায়নি। ব্রাউজারের storage বন্ধ বা ভরা থাকতে পারে।');
      return;
    }
    onSaved(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-slate-900/70 p-3">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="candidate-title"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="animate-rise my-auto w-full max-w-xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="candidate-title" className="text-lg font-bold">প্রার্থীর তথ্য</h2>
            <p className="text-sm text-slate-500">একবার সেভ করলে এই ডিভাইসে প্রতিবার স্লিপে ব্যবহার করা যাবে।</p>
          </div>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="rounded-lg p-2 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="mt-4">
          <CandidateForm candidate={draft} onChange={(changes) => setDraft((prev) => ({ ...prev, ...changes }))} />
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setDraft(NO_CANDIDATE)}
            className="rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            সব মুছুন
          </button>
          <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
            সেভ করুন
          </button>
        </div>
      </form>
    </div>
  );
}
