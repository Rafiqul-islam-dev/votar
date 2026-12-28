import { SearchX, UserSearch } from 'lucide-react';

export default function EmptyState({ hasSearched }: { hasSearched: boolean }) {
  const Icon = hasSearched ? SearchX : UserSearch;

  return (
    <div className="animate-rise rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Icon size={30} />
      </span>
      <h2 className="mt-4 text-lg font-bold">{hasSearched ? 'কোনো ভোটার পাওয়া যায়নি' : 'ভোটার খুঁজুন'}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        {hasSearched
          ? 'নামের শুধু একটি অংশ লিখে দেখুন, অথবা "সব এলাকা" বেছে নিন।'
          : 'ওপরে একটি ভোটার এলাকা বাছুন, অথবা নাম, পিতা-মাতার নাম, জন্ম তারিখ বা ভোটার নম্বর লিখুন।'}
      </p>
    </div>
  );
}
