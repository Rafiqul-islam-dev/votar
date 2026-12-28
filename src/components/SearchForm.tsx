import { ArrowDown, RotateCcw, Search } from 'lucide-react';
import { Filters, SearchCriteria } from '../types';
import { toBn } from '../services/voterService';

interface SearchFormProps {
  criteria: SearchCriteria;
  gender: Filters['gender'];
  onChange: (criteria: SearchCriteria) => void;
  onGenderChange: (gender: string) => void;
  onReset: () => void;
  /** কিছু না খুঁজলে null */
  resultCount: number | null;
  onShowResults: () => void;
}

const FIELDS: { id: keyof SearchCriteria; label: string; placeholder: string; numeric?: boolean }[] = [
  { id: 'father_name', label: 'পিতার নাম', placeholder: 'পিতার নাম লিখুন' },
  { id: 'mother_name', label: 'মাতার নাম', placeholder: 'মাতার নাম লিখুন' },
  { id: 'date_of_birth', label: 'জন্ম তারিখ বা সাল', placeholder: '15/07/1986 বা 1986', numeric: true },
  { id: 'voter_no', label: 'ভোটার নম্বর', placeholder: 'পুরো বা শেষের কয়েক সংখ্যা', numeric: true },
];

const GENDERS = [
  { value: '', label: 'সবাই' },
  { value: 'পুরুষ', label: 'পুরুষ' },
  { value: 'মহিলা', label: 'মহিলা' },
];

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15';

export default function SearchForm({ criteria, gender, onChange, onGenderChange, onReset, resultCount, onShowResults }: SearchFormProps) {
  const update = (id: keyof SearchCriteria, value: string) => onChange({ ...criteria, [id]: value });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
        onShowResults();
      }}
      className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-600">
        ভোটারের নাম
      </label>
      <div className="relative">
        <Search size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-emerald-600" />
        <input
          id="name"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={criteria.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="বাংলায় নাম লিখুন, যেমন: আব্দুল করিম"
          className={`${inputClass} pl-12 text-lg`}
        />
      </div>

      <div aria-live="polite">
        {resultCount !== null && (
          <button
            type="button"
            onClick={onShowResults}
            className={`animate-rise mt-2 flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-left font-semibold ${
              resultCount ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
          >
            <span>{resultCount ? `${toBn(resultCount)} জন ভোটার পাওয়া গেছে` : 'কোনো ভোটার পাওয়া যায়নি'}</span>
            {resultCount > 0 && (
              <span className="flex shrink-0 items-center gap-1 text-sm">
                দেখুন <ArrowDown size={16} className="animate-bounce" />
              </span>
            )}
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="mb-1.5 block text-sm font-semibold text-slate-600">
              {field.label}
            </label>
            <input
              id={field.id}
              type="text"
              autoComplete="off"
              inputMode={field.numeric ? 'text' : undefined}
              value={criteria[field.id]}
              onChange={(e) => update(field.id, e.target.value)}
              placeholder={field.placeholder}
              className={inputClass}
            />
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1" role="radiogroup" aria-label="লিঙ্গ">
          {GENDERS.map((g) => (
            <button
              key={g.label}
              type="button"
              role="radio"
              aria-checked={gender === g.value}
              onClick={() => onGenderChange(g.value)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                gender === g.value ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
        >
          <RotateCcw size={16} />
          রিসেট
        </button>
      </div>
    </form>
  );
}
