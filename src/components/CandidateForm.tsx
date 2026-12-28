import { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Candidate, readSymbolImage } from '../services/candidate';

interface CandidateFormProps {
  candidate: Candidate;
  onChange: (changes: Partial<Candidate>) => void;
}

const FIELDS = [
  { id: 'name', label: 'প্রার্থীর নাম', placeholder: 'যেমন: মোঃ আব্দুল করিম' },
  { id: 'area', label: 'এলাকা ও পদ', placeholder: 'যেমন: ১নং ওয়ার্ড, সদস্য পদপ্রার্থী' },
  { id: 'symbol', label: 'মার্কা', placeholder: 'যেমন: ফুটবল' },
] as const;

export default function CandidateForm({ candidate, onChange }: CandidateFormProps) {
  const [error, setError] = useState('');

  const pickImage = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      onChange({ symbolImage: await readSymbolImage(file) });
    } catch {
      setError('ছবিটি পড়া যায়নি। PNG বা JPG ছবি দিন।');
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {FIELDS.map((field) => (
        <label key={field.id} className="block text-sm font-semibold text-slate-600">
          {field.label}
          <input
            type="text"
            value={candidate[field.id]}
            maxLength={60}
            onChange={(e) => onChange({ [field.id]: e.target.value })}
            placeholder={field.placeholder}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base font-medium text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
          />
        </label>
      ))}

      <div className="text-sm font-semibold text-slate-600">
        মার্কার ছবি (ঐচ্ছিক)
        <div className="mt-1 flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 hover:border-emerald-500 hover:text-emerald-700">
            <ImagePlus size={18} />
            {candidate.symbolImage ? 'ছবি বদলান' : 'ছবি দিন'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                pickImage(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
          {candidate.symbolImage && (
            <>
              <img src={candidate.symbolImage} alt="মার্কা" className="h-10 w-10 object-contain" />
              <button
                type="button"
                onClick={() => onChange({ symbolImage: '' })}
                aria-label="ছবি মুছুন"
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 size={18} />
              </button>
            </>
          )}
        </div>
        {error && <p role="alert" className="mt-1 text-rose-600">{error}</p>}
      </div>
    </div>
  );
}
