/** স্লিপে ছাপানোর জন্য প্রার্থীর তথ্য। শুধু এই ব্রাউজারে সেভ থাকে। */
export interface Candidate {
  name: string;
  area: string;
  symbol: string;
  /** মার্কার ছবি, data URL */
  symbolImage: string;
}

const STORAGE_KEY = 'votar.candidate';
export const NO_CANDIDATE: Candidate = { name: '', area: '', symbol: '', symbolImage: '' };

export const hasCandidateInfo = (c: Candidate) => Boolean(c.name.trim() || c.area.trim() || c.symbol.trim() || c.symbolImage);

export function loadCandidate(): Candidate {
  try {
    return { ...NO_CANDIDATE, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return NO_CANDIDATE;
  }
}

/** সেভ হলে true */
export function saveCandidate(candidate: Candidate): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(candidate));
    return true;
  } catch (error) {
    console.error('Candidate info could not be saved:', error);
    return false;
  }
}

/** বড় ছবি ছোট করে নেয়, যাতে ব্রাউজারে সেভ করা যায় */
export async function readSymbolImage(file: File, maxSize = 300): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}
