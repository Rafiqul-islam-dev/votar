import { MapPin, Users } from 'lucide-react';
import { Area } from '../types';
import { toBn } from '../services/voterService';

interface AreaFilterProps {
  areas: Area[];
  selected: string;
  onSelect: (code: string) => void;
}

export default function AreaFilter({ areas, selected, onSelect }: AreaFilterProps) {
  const total = areas.reduce((sum, a) => sum + a.total, 0);
  const options = [
    { code: '', name: 'সব এলাকা', total, detail: `${toBn(areas.length)}টি ভোটার এলাকা` },
    ...areas.map((a) => ({
      code: a.code,
      name: a.name,
      total: a.total,
      detail: `পুরুষ ${toBn(a.male)} · মহিলা ${toBn(a.female)}`,
    })),
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="radiogroup" aria-label="ভোটার এলাকা">
      {options.map((option) => {
        const active = option.code === selected;
        const Icon = option.code ? MapPin : Users;
        return (
          <button
            key={option.code || 'all'}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(option.code)}
            className={`rounded-2xl border p-3 text-left shadow-sm transition sm:p-4 ${
              active
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-emerald-600/30'
                : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md'
            }`}
          >
            <span className="flex items-center justify-between gap-2">
              <Icon size={18} className={active ? 'text-emerald-100' : 'text-emerald-600'} />
              <span className="text-xl font-bold sm:text-2xl">{toBn(option.total)}</span>
            </span>
            <span className="mt-2 block font-semibold leading-snug">{option.name}</span>
            <span className={`block text-xs ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
              {option.code && `কোড ${toBn(option.code)} · `}
              {option.detail}
            </span>
          </button>
        );
      })}
    </div>
  );
}
