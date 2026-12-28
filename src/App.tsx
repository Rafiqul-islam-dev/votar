import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ArrowDown, CheckCircle2, Printer, Settings, Vote } from 'lucide-react';
import { Filters, SearchCriteria, Voter } from './types';
import { loadVoters, searchVoters, toBn, VoterData } from './services/voterService';
import AreaFilter from './components/AreaFilter';
import SearchForm from './components/SearchForm';
import VoterCard from './components/VoterCard';
import EmptyState from './components/EmptyState';
import PrintPreview from './components/PrintPreview';
import CandidateSettings from './components/CandidateSettings';
import { hasCandidateInfo, loadCandidate } from './services/candidate';

const PAGE_SIZE = 24;
/** এর বেশি স্লিপ একসাথে প্রিন্ট করতে গেলে আগে জিজ্ঞেস করা হয় */
const BULK_PRINT_WARNING = 200;
const NO_CRITERIA: SearchCriteria = { name: '', father_name: '', mother_name: '', date_of_birth: '', voter_no: '' };
const NO_FILTERS: Filters = { area: '', gender: '' };

export default function App() {
  const [data, setData] = useState<VoterData | null>(null);
  const [failed, setFailed] = useState(false);
  const [criteria, setCriteria] = useState(NO_CRITERIA);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [printList, setPrintList] = useState<Voter[] | null>(null);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [candidate, setCandidate] = useState(loadCandidate);
  const [editingCandidate, setEditingCandidate] = useState(false);

  // ফলাফল পর্দার বাইরে থাকলে নিচে ভাসমান বাটন দেখানো হয়
  useEffect(() => {
    const section = document.getElementById('results');
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setResultsVisible(entry.isIntersecting), {
      rootMargin: '0px 0px -180px 0px',
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [data]);

  useEffect(() => {
    loadVoters().then(setData, (error) => {
      console.error('Voter data failed to load:', error);
      setFailed(true);
    });
  }, []);

  const deferredCriteria = useDeferredValue(criteria);
  const results = useMemo(
    () => (data ? searchVoters(data, deferredCriteria, filters) : []),
    [data, deferredCriteria, filters],
  );
  const hasSearched = Boolean(filters.area || filters.gender || Object.values(deferredCriteria).some((v) => v.trim()));

  const showResults = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const printAll = () => {
    if (
      results.length > BULK_PRINT_WARNING &&
      !window.confirm(`${toBn(results.length)}টি স্লিপ প্রিন্টের জন্য তৈরি করবেন?`)
    ) return;
    setPrintList(results);
  };
  const closePrint = useCallback(() => setPrintList(null), []);
  const closeSettings = useCallback(() => setEditingCandidate(false), []);
  const changeCriteria = (next: SearchCriteria) => {
    setCriteria(next);
    setLimit(PAGE_SIZE);
  };
  const changeFilters = (next: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setLimit(PAGE_SIZE);
  };
  const reset = () => {
    setCriteria(NO_CRITERIA);
    setFilters(NO_FILTERS);
    setLimit(PAGE_SIZE);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-4 pt-8 pb-20 text-center text-white sm:pt-12 sm:pb-24">
        <div className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full bg-rose-500/20" />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Vote size={14} />
            চূড়ান্ত ভোটার তালিকা · ২১/১২/২০২৬
          </span>
          <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">১নং ওয়ার্ড ভোটার তথ্য অনুসন্ধান</h1>
          <p className="mt-2 text-sm text-emerald-100 sm:text-base">
            গাভারামচন্দ্রপুর ইউনিয়ন · ঝালকাঠী সদর, ঝালকাঠী
          </p>
          <button
            type="button"
            onClick={() => setEditingCandidate(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold transition hover:bg-white/20"
          >
            {hasCandidateInfo(candidate) ? <CheckCircle2 size={16} /> : <Settings size={16} />}
            {hasCandidateInfo(candidate) ? 'প্রার্থীর তথ্য সেট করা আছে' : 'প্রার্থীর তথ্য সেট করুন'}
          </button>
        </div>
      </header>

      <main className="relative mx-auto -mt-12 w-full max-w-5xl flex-1 space-y-4 px-3 pb-10 sm:px-5">
        {failed && (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center text-rose-700">
            ভোটার তথ্য লোড হয়নি। পেজটি আবার লোড করুন।
          </p>
        )}

        {!data && !failed && (
          <div role="status" className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
            <p className="mt-3 font-semibold text-slate-500">ভোটার তথ্য লোড হচ্ছে...</p>
          </div>
        )}

        {data && (
          <>
            <AreaFilter areas={data.areas} selected={filters.area} onSelect={(area) => changeFilters({ area })} />

            <SearchForm
              criteria={criteria}
              gender={filters.gender}
              onChange={changeCriteria}
              onGenderChange={(gender) => changeFilters({ gender })}
              onReset={reset}
              resultCount={hasSearched ? results.length : null}
              onShowResults={showResults}
            />

            <section id="results" className="scroll-mt-4 space-y-4">
              {results.length === 0 ? (
                <EmptyState hasSearched={hasSearched} />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <p role="status" className="text-sm font-semibold text-slate-600">
                      মোট <span className="text-lg font-bold text-emerald-700">{toBn(results.length)}</span> জন ভোটার
                      পাওয়া গেছে
                    </p>
                    <button
                      type="button"
                      onClick={printAll}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                    >
                      <Printer size={16} />
                      সব স্লিপ প্রিন্ট ({toBn(results.length)})
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {results.slice(0, limit).map((voter) => (
                      <VoterCard key={voter.voter_no} voter={voter} onPrint={(v) => setPrintList([v])} />
                    ))}
                  </div>
                  {results.length > limit && (
                    <button
                      type="button"
                      onClick={() => setLimit((n) => n + PAGE_SIZE)}
                      className="mx-auto block rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-emerald-800 active:scale-95"
                    >
                      আরও দেখুন ({toBn(results.length - limit)} জন বাকি)
                    </button>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </main>

      {hasSearched && !resultsVisible && (
        <button
          type="button"
          onClick={showResults}
          className="animate-rise fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold whitespace-nowrap text-white shadow-xl"
        >
          {results.length ? `${toBn(results.length)} জনের ফলাফল নিচে` : 'কোনো ভোটার পাওয়া যায়নি'}
          <ArrowDown size={16} className="animate-bounce" />
        </button>
      )}

      {printList && <PrintPreview voters={printList} candidate={candidate} onClose={closePrint} />}
      {editingCandidate && <CandidateSettings candidate={candidate} onSaved={setCandidate} onClose={closeSettings} />}

      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
        © ২০২৬ সর্বস্বত্ব সংরক্ষিত। এই সিস্টেমটি তৈরি করেছেন{' '}
        <a
          href="https://www.facebook.com/rafiqulislamsohelme/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-emerald-700 hover:underline"
        >
          সোহেল
        </a>
      </footer>
    </div>
  );
}
