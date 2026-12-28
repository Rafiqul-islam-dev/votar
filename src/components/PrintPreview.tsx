import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Download, Printer, X } from 'lucide-react';
import { Voter } from '../types';
import { toBn } from '../services/voterService';
import { Candidate, hasCandidateInfo } from '../services/candidate';
import { downloadSlip } from '../services/downloadSlip';
import VoterSlip from './VoterSlip';

/** A4 কাগজের এক পাতায় ২ কলাম; প্রার্থীর অংশ থাকলে স্লিপ লম্বা হয়, তাই এক সারি কম */
const SLIPS_PER_PAGE = { plain: 8, withCandidate: 6 };

type Action = { type: 'print' } | { type: 'png'; voter: Voter };

interface PrintPreviewProps {
  voters: Voter[];
  candidate: Candidate;
  onClose: () => void;
}

export default function PrintPreview({ voters, candidate, onClose }: PrintPreviewProps) {
  const printButton = useRef<HTMLButtonElement>(null);
  const slips = useRef(new Map<string, HTMLDivElement>());
  const hasInfo = hasCandidateInfo(candidate);
  const [withCandidate, setWithCandidate] = useState(hasInfo);
  /** প্রার্থীর তথ্যসহ কিনা, সেই উত্তরের অপেক্ষায় থাকা কাজ */
  const [pending, setPending] = useState<Action | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const shownCandidate = withCandidate && hasInfo ? candidate : undefined;
  const perPage = shownCandidate ? SLIPS_PER_PAGE.withCandidate : SLIPS_PER_PAGE.plain;
  const pageCount = Math.ceil(voters.length / perPage);
  const pages = Array.from({ length: pageCount }, (_, i) => voters.slice(i * perPage, (i + 1) * perPage));

  const perform = async (action: Action) => {
    setError('');
    // মার্কার ছবি আঁকা শেষ না হলে প্রিন্টে বাদ পড়তে পারে
    await Promise.all([...document.querySelectorAll<HTMLImageElement>('#print-preview .slip img')].map((img) => img.decode().catch(() => {})));

    if (action.type === 'print') {
      window.print();
      return;
    }
    const node = slips.current.get(action.voter.voter_no);
    if (!node) return;
    setBusy(action.voter.voter_no);
    try {
      await downloadSlip(node, action.voter);
    } catch (e) {
      console.error('Slip download failed:', e);
      setError('PNG তৈরি করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setBusy('');
    }
  };

  // প্রার্থীর তথ্য সেট করা থাকলে তবেই জিজ্ঞেস করা হয়
  const request = (action: Action) => (hasInfo ? setPending(action) : perform(action));

  const answer = (include: boolean) => {
    const action = pending;
    if (!action) return;
    flushSync(() => {
      setWithCandidate(include);
      setPending(null);
    });
    perform(action);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pending) setPending(null);
      else onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, pending]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    printButton.current?.focus();
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return createPortal(
    <div id="print-preview" role="dialog" aria-modal="true" aria-label="ভোটার স্লিপ" className="fixed inset-0 z-50 flex flex-col bg-slate-900/80">
      <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-3 shadow-md">
        <span className="text-sm font-semibold">
          {toBn(voters.length)}টি স্লিপ · {toBn(pageCount)} পাতা (A4)
        </span>
        <span className="flex gap-2">
          <button
            ref={printButton}
            type="button"
            onClick={() => request({ type: 'print' })}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Printer size={16} />
            প্রিন্ট
          </button>
          {voters.length === 1 && (
            <button
              type="button"
              onClick={() => request({ type: 'png', voter: voters[0] })}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              <Download size={16} />
              {busy ? 'তৈরি হচ্ছে...' : 'PNG'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </span>
      </div>

      <div className="print-pages flex-1 overflow-auto p-2 sm:p-4">
        {error && (
          <p role="alert" className="no-print mx-auto mb-3 max-w-2xl rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        {pages.map((page, i) => (
          <div key={i} className="print-page mx-auto mb-4 flex w-fit flex-col gap-[3mm] md:grid md:grid-cols-2">
            {page.map((voter) => (
              <div key={voter.voter_no} className="slip-item flex flex-col gap-1">
                {/* PNG বানানোর জন্য শুধু স্লিপটুকু ধরা হয় */}
                <div
                  ref={(node) => {
                    if (node) slips.current.set(voter.voter_no, node);
                    else slips.current.delete(voter.voter_no);
                  }}
                >
                  <VoterSlip voter={voter} candidate={shownCandidate} />
                </div>
                {voters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => request({ type: 'png', voter })}
                    disabled={Boolean(busy)}
                    className="no-print inline-flex items-center justify-center gap-1.5 rounded-lg bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                  >
                    <Download size={14} />
                    {busy === voter.voter_no ? 'তৈরি হচ্ছে...' : 'PNG ডাউনলোড'}
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {pending && (
        <div className="no-print fixed inset-0 z-10 flex items-center justify-center bg-slate-900/60 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="ask-title" className="animate-rise w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl">
            <h2 id="ask-title" className="text-lg font-bold">
              প্রার্থীর তথ্যসহ {pending.type === 'print' ? 'প্রিন্ট' : 'ডাউনলোড'} করবেন?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {[candidate.name, candidate.symbol && `মার্কা: ${candidate.symbol}`].filter(Boolean).join(' · ')}
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => answer(true)}
                className="rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-800"
              >
                হ্যাঁ, প্রার্থীর তথ্যসহ
              </button>
              <button
                type="button"
                onClick={() => answer(false)}
                className="rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                না, প্রার্থীর তথ্য ছাড়া
              </button>
              <button type="button" onClick={() => setPending(null)} className="py-2 text-sm font-semibold text-slate-500">
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
