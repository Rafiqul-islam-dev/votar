import { Voter } from '../types';
import { toBn } from '../services/voterService';
import { Candidate } from '../services/candidate';

interface VoterSlipProps {
  voter: Voter;
  /** না দিলে প্রার্থীর অংশ ছাড়া স্লিপ হবে */
  candidate?: Candidate;
}

export default function VoterSlip({ voter, candidate }: VoterSlipProps) {
  const rows = [
    ['নাম', voter.name],
    ['পিতা', voter.father_name],
    ['মাতা', voter.mother_name],
    ['জন্ম তারিখ', voter.date_of_birth],
    ['ঠিকানা', voter.address],
    ['ভোটার এলাকা', `${voter.area_name} (${toBn(voter.area_code)})`],
  ];

  return (
    <div className="slip flex flex-col overflow-hidden rounded-lg border-2 border-slate-900 bg-white text-slate-900">
      <div className="flex items-center justify-between gap-2 border-b-2 border-slate-900 bg-emerald-800 px-3 py-1 text-white">
        <div className="min-w-0 leading-tight">
          <div className="text-[15px] font-bold">ভোটার স্লিপ</div>
          <div className="text-[10px]">১নং ওয়ার্ড, গাভারামচন্দ্রপুর ইউনিয়ন, ঝালকাঠী সদর</div>
        </div>
        <div className="shrink-0 rounded bg-white px-2.5 text-center leading-tight text-slate-900">
          <div className="text-[9px] font-semibold whitespace-nowrap">ক্রমিক নং</div>
          <div className="text-lg font-bold">{toBn(voter.serial_no)}</div>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2 border-b border-dashed border-slate-500 px-3 py-1">
        <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold">ভোটার নং</span>
        <span className="text-[17px] font-bold tracking-[0.12em]">{voter.voter_no}</span>
        <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold">{voter.gender}</span>
      </div>

      <dl className="grid flex-1 grid-cols-[auto_1fr] content-start gap-x-2 px-3 py-1 text-[11.5px] leading-[1.45]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-600">{label}</dt>
            <dd className="font-semibold break-words">: {value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex items-end justify-between gap-2 border-t border-slate-900 px-3 py-1 text-[10px]">
        <span className="flex flex-1 items-end gap-1">
          ভোটকেন্দ্র: <span className="flex-1 border-b border-dotted border-slate-500" />
        </span>
        <span className="shrink-0 whitespace-nowrap text-slate-600">এটি পরিচয়পত্র নয়</span>
      </div>

      {candidate && (
        <div className="flex items-center gap-2 border-t-2 border-slate-900 bg-amber-50 px-3 py-1.5">
          {candidate.symbolImage && (
            <img src={candidate.symbolImage} alt={candidate.symbol || 'মার্কা'} className="h-12 w-12 shrink-0 object-contain" />
          )}
          <div className="min-w-0 flex-1 leading-tight break-words">
            <div className="text-[15px] font-bold">{candidate.name}</div>
            <div className="text-[11px] font-medium">{candidate.area}</div>
          </div>
          {candidate.symbol.trim() && (
            <div className="max-w-[40%] shrink-0 rounded-md bg-slate-900 px-2.5 py-0.5 text-center leading-tight break-words text-white">
              <div className="text-[9px]">মার্কা</div>
              <div className="text-[14px] font-bold">{candidate.symbol}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
