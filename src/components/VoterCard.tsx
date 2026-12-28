import { useState } from 'react';
import { Check, Copy, MapPin, Printer, Share2 } from 'lucide-react';
import { Voter } from '../types';
import { toBn } from '../services/voterService';

const describe = (voter: Voter) =>
  [
    `নাম: ${voter.name}`,
    `ভোটার নং: ${voter.voter_no}`,
    `ক্রমিক নং: ${toBn(voter.serial_no)} (${voter.gender})`,
    `পিতা: ${voter.father_name}`,
    `মাতা: ${voter.mother_name}`,
    `জন্ম তারিখ: ${voter.date_of_birth}`,
    `ভোটার এলাকা: ${voter.area_name} (${toBn(voter.area_code)})`,
    `ঠিকানা: ${voter.address}`,
  ].join('\n');

interface VoterCardProps {
  voter: Voter;
  onPrint: (voter: Voter) => void;
}

export default function VoterCard({ voter, onPrint }: VoterCardProps) {
  const [copied, setCopied] = useState(false);
  const female = voter.gender === 'মহিলা';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(describe(voter));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const share = () => {
    navigator.share({ title: `${voter.name} - ভোটার তথ্য`, text: describe(voter) }).catch(() => {});
  };

  const rows = [
    ['পিতা', voter.father_name],
    ['মাতা', voter.mother_name],
    // বাংলা "১" অস্পষ্ট দেখায়, তাই তারিখটা ইংরেজি সংখ্যায়
    ['জন্ম তারিখ', voter.date_of_birth],
    ['পেশা', voter.occupation],
    ['ঠিকানা', voter.address],
  ];

  return (
    <article className="animate-rise flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className={`h-1.5 ${female ? 'bg-rose-500' : 'bg-emerald-600'}`} />
      <div className="flex-1 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                female ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {voter.gender}
            </span>
            <h3 className="mt-1.5 text-lg font-bold leading-snug break-words text-slate-900">{voter.name}</h3>
          </div>
          <div className="shrink-0 rounded-xl bg-slate-900 px-3 py-1.5 text-center text-white">
            <span className="block text-[11px] leading-tight text-slate-300">ক্রমিক</span>
            <span className="block text-xl font-bold leading-tight">{toBn(voter.serial_no)}</span>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2">
          <span className="block text-xs text-slate-500">ভোটার নম্বর</span>
          <span className="block text-lg font-bold tracking-wider">{voter.voter_no}</span>
        </div>

        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-medium break-words">{value || '—'}</dd>
            </div>
          ))}
        </dl>
      </div>

      <button
        type="button"
        onClick={() => onPrint(voter)}
        className="mx-4 mb-3 flex items-center justify-center gap-2 rounded-xl border border-emerald-600 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white sm:mx-5"
      >
        <Printer size={16} />
        ভোটার স্লিপ (প্রিন্ট / ডাউনলোড)
      </button>

      <footer className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-1 text-xs font-semibold text-slate-600">
          <MapPin size={14} className="shrink-0 text-emerald-600" />
          <span className="truncate">
            {voter.area_name} · {toBn(voter.area_code)}
          </span>
        </span>
        <span className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={copy}
            aria-label="তথ্য কপি করুন"
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white hover:text-emerald-700"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'কপি হয়েছে' : 'কপি'}
          </button>
          {typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={share}
              aria-label="শেয়ার করুন"
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white hover:text-emerald-700"
            >
              <Share2 size={14} />
              শেয়ার
            </button>
          )}
        </span>
      </footer>
    </article>
  );
}
