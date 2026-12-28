import { Area, Filters, SearchCriteria, Voter } from '../types';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export const toBn = (value: string | number) => String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

const toEn = (value: string) => value.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

/** বানানের ছোটখাটো পার্থক্য (ি/ী, ু/ূ, "মোঃ"/"মো.") যেন সার্চে বাধা না দেয় */
const normalizeText = (value: string) =>
  value
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200C\u200D]/g, '')
    .replace(/ী/g, 'ি')
    .replace(/ূ/g, 'ু')
    .replace(/[ঃ:.,()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const normalizeDate = (value: string) => toEn(value).replace(/[.\-\s]+/g, '/').replace(/^\/|\/$/g, '');

const normalizeNumber = (value: string) => toEn(value).replace(/\D/g, '');

/** লেখা প্রতিটি শব্দ থাকতে হবে, যে কোনো ক্রমে */
const matchesWords = (haystack: string, query: string) =>
  query.split(' ').every((word) => haystack.includes(word));

interface Entry {
  voter: Voter;
  name: string;
  father: string;
  mother: string;
}

export interface VoterData {
  entries: Entry[];
  areas: Area[];
}

let cache: Promise<VoterData> | null = null;

export function loadVoters(): Promise<VoterData> {
  cache ??= import('../data/voters.json').then(({ default: data }) => {
    const voters = data as Voter[];
    const areas = new Map<string, Area>();

    const entries = voters.map((voter) => {
      let area = areas.get(voter.area_code);
      if (!area) {
        area = { code: voter.area_code, name: voter.area_name, total: 0, male: 0, female: 0 };
        areas.set(area.code, area);
      }
      area.total++;
      if (voter.gender === 'মহিলা') area.female++;
      else area.male++;

      return {
        voter,
        name: normalizeText(voter.name),
        father: normalizeText(voter.father_name),
        mother: normalizeText(voter.mother_name),
      };
    });

    return { entries, areas: [...areas.values()].sort((a, b) => a.code.localeCompare(b.code)) };
  });
  return cache;
}

export function searchVoters(data: VoterData, criteria: SearchCriteria, { area, gender }: Filters): Voter[] {
  const name = normalizeText(criteria.name);
  const father = normalizeText(criteria.father_name);
  const mother = normalizeText(criteria.mother_name);
  const dob = normalizeDate(criteria.date_of_birth);
  const voterNo = normalizeNumber(criteria.voter_no);

  // কিছু না বাছলে পুরো তালিকা দেখানো হয় না
  if (!name && !father && !mother && !dob && !voterNo && !area && !gender) return [];

  return data.entries
    .filter(
      (e) =>
        (!area || e.voter.area_code === area) &&
        (!gender || e.voter.gender === gender) &&
        (!name || matchesWords(e.name, name)) &&
        (!father || matchesWords(e.father, father)) &&
        (!mother || matchesWords(e.mother, mother)) &&
        (!dob || e.voter.date_of_birth.includes(dob)) &&
        (!voterNo || e.voter.voter_no.includes(voterNo)),
    )
    .map((e) => e.voter);
}
