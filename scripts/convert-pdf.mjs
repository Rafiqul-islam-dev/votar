// doc/ ফোল্ডারের ভোটার তালিকা PDF থেকে src/data/voters.json তৈরি করে।
// চালানোর নিয়ম:  npm run data
//
// নির্বাচন কমিশনের PDF-এ যুক্তাক্ষরের Unicode map থাকে না, তাই সাধারণ
// text extraction ভাঙা আসে। এখানে content stream থেকে glyph ID পড়ে
// নিচের GLYPHS টেবিল দিয়ে সঠিক বাংলা লেখা তৈরি করা হয়।
import fs from 'node:fs';
import zlib from 'node:zlib';

const DOC_DIR = new URL('../doc/', import.meta.url);
const OUT_FILE = new URL('../src/data/voters.json', import.meta.url);

const GLYPHS = {
  0: '', 135: 'ল্', 140: 'ন্', 142: 'ফ্', 203: '্য', 206: '<R>', 207: 'ে', 208: 'ৈ', 209: 'ক্ক', 212: 'ক্স',
  215: 'ক্ত', 216: 'ক্র', 217: 'ক্ষ', 218: 'ক্ষ্ম', 224: 'গ্ধ', 229: 'গ্র', 232: 'ঙ্ক', 234: 'ঙ্গ', 238: 'চ্চ',
  239: 'চ্ছ', 245: 'জ্জ', 251: 'ঞ্চ', 253: 'ঞ্জ', 255: 'ট্ট', 259: 'ড্র', 270: 'ত্ব', 272: 'ত্ন', 275: 'ত্ত',
  276: 'ত্র', 279: 'দ্দ', 281: 'দ্র', 284: 'দ্ধ', 290: 'ন্ত', 292: 'ন্দ', 293: 'ন্ম', 294: 'ন্ধ', 295: 'ন্দ্র',
  296: 'ন্ন', 297: 'ন্স', 303: 'ন্য', 304: 'প্ত', 305: 'প্ল', 306: 'প্প', 307: 'প্ন', 308: 'প্র', 313: 'জ',
  314: 'ব্দ', 316: 'ব্ব', 317: 'ব্র', 322: 'ম্প', 324: 'ম্ব', 325: 'ম্ভ', 326: 'ম্র', 327: 'ম্ম', 331: 'ল্ট',
  332: 'ল্ল', 336: 'ল্প', 344: 'শ্র', 345: 'শ্য', 347: 'শ্ব', 349: 'ষ্ণ', 350: 'ষ্ট', 353: 'ষ্প', 354: 'ষ্ট্র',
  358: 'স্ক', 360: 'স্ট', 361: 'স্ত', 363: 'স্ন', 364: 'স্প', 366: 'স্ব', 367: 'স্ম', 369: 'স্ত্র', 381: 'গু',
  383: 'নু', 384: 'সু', 385: 'রু', 386: 'রূ', 387: 'দু', 388: 'শু', 389: 'হৃ', 390: 'হু', 398: 'স্তু',
  399: 'ন্দু', 419: 'কু',
};

const unknownGlyphs = new Set();
const isConsonant = (s = '') => /^[\u0995-\u09B9\u09CE\u09DC-\u09DF]/.test(s);
const PRE_VOWELS = new Set(['\u09BF', '\u09C7', '\u09C8']); // ি ে ৈ

// PDF-এ অক্ষর থাকে দেখার ক্রমে; এখানে Unicode-এর ক্রমে সাজানো হয়
function decode(glyphs, cmap) {
  const tokens = glyphs.map((g) => {
    const t = GLYPHS[g] ?? cmap.get(g);
    if (t === undefined) unknownGlyphs.add(g);
    return t ?? '\uFFFD';
  });
  const out = [];
  let pre = '';
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (PRE_VOWELS.has(token)) { pre += token; continue; }
    if (token === '<R>') {
      for (let k = out.length - 1; k >= 0; k--) {
        if (isConsonant(out[k])) { out[k] = 'র্' + out[k]; break; }
      }
      continue;
    }
    let cluster = token;
    while (cluster.endsWith('\u09CD') && isConsonant(tokens[i + 1])) cluster += tokens[++i];
    if (!isConsonant(cluster)) { out.push(cluster); continue; }
    while (['\u09CD', '্য', '\u09BC'].includes(tokens[i + 1])) {
      const next = tokens[++i];
      cluster += next;
      if (next === '\u09CD' && i + 1 < tokens.length) cluster += tokens[++i];
    }
    if (tokens[i + 1] === '<R>') { cluster = 'র্' + cluster; i++; }
    out.push(cluster + pre);
    pre = '';
  }
  return (out.join('') + pre)
    .replace(/\u09C7\u09BE/g, '\u09CB') // ে + া = ো
    .replace(/\u09C7\u09D7/g, '\u09CC') // ে + ৗ = ৌ
    .replace(/\u0981([\u09BE-\u09CC])/g, '$1\u0981') // চঁা -> চাঁ
    .normalize('NFC');
}

function readStreams(file) {
  const buf = fs.readFileSync(file);
  const raw = buf.toString('latin1');
  const re = /stream\r?\n/g;
  const streams = [];
  let m;
  while ((m = re.exec(raw))) {
    const start = m.index + m[0].length;
    const end = raw.indexOf('endstream', start);
    let data = buf.subarray(start, end);
    try { data = zlib.inflateSync(data); } catch { /* not compressed */ }
    streams.push(data.toString('latin1'));
    re.lastIndex = end + 9;
  }
  return streams;
}

function readCmap(streams) {
  const map = new Map();
  for (const text of streams.filter((s) => s.includes('begincmap'))) {
    for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const [, from, to, uni] of block[1].matchAll(/<([0-9a-f]{4})><([0-9a-f]{4})><([0-9a-f]+)>/gi)) {
        const codes = uni.match(/.{4}/g).map((h) => parseInt(h, 16));
        for (let g = parseInt(from, 16), n = 0; g <= parseInt(to, 16); g++, n++) {
          map.set(g, String.fromCharCode(...codes.slice(0, -1), codes.at(-1) + n));
        }
      }
    }
    for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const [, g, uni] of block[1].matchAll(/<([0-9a-f]{4})><([0-9a-f]+)>/gi)) {
        map.set(parseInt(g, 16), String.fromCharCode(...uni.match(/.{4}/g).map((h) => parseInt(h, 16))));
      }
    }
  }
  return map;
}

// প্রতিটি পেজের লেখা, অবস্থানসহ। তির্যক watermark বাদ যায়।
function readPages(streams, cmap) {
  const pages = [];
  for (const text of streams.filter((s) => />\s*Tj/.test(s))) {
    const runs = [];
    const stack = [];
    let rotated = false, font = '', x = 0, y = 0, run = null;
    const args = [];
    for (const tok of text.match(/<[0-9A-Fa-f\s]*>|\((?:\\.|[^\\)])*\)|\/[^\s/<>[\]()]+|-?\d*\.?\d+|[A-Za-z'"*]+|\[|\]/g)) {
      if (!/^[A-Za-z'"]/.test(tok)) { args.push(tok); continue; }
      if (tok === 'q') stack.push(rotated);
      else if (tok === 'Q') rotated = stack.pop();
      else if (tok === 'cm') { if (Math.abs(+args.at(-5)) > 1e-6) rotated = true; }
      else if (tok === 'BT') { x = 0; y = 0; run = null; }
      else if (tok === 'Td') { x += +args.at(-2); y += +args.at(-1); run = null; }
      else if (tok === 'Tf') font = args.at(-2);
      else if (tok === 'Tj' && font === '/F1' && !rotated && args.at(-1)[0] === '<') {
        const glyphs = args.at(-1).match(/[0-9a-f]{4}/gi)?.map((h) => parseInt(h, 16)) ?? [];
        if (run) run.glyphs.push(...glyphs);
        else runs.push((run = { x, y, glyphs }));
      }
      args.length = 0;
    }
    pages.push(runs.map((r) => ({ x: r.x, y: r.y, text: decode(r.glyphs, cmap) })));
  }
  return pages;
}

const toEnglishDigits = (s) => s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const clean = (s) => s.replace(/\s+/g, ' ').trim();

function parseVoter(block, meta) {
  const raw = clean(block);
  const m = raw.match(/^([০-৯]+)\.\s*নাম:(.*?)ভোটার নং:(.*?)পিতা:(.*?)মাতা:(.*?)পেশা:(.*?),?\s*জন্ম তারিখ:(.*?)ঠিকানা:(.*)$/);
  if (!m) throw new Error(`পড়া যায়নি (${meta.file}): ${raw}`);
  const [, serial, name, voterNo, father, mother, occupation, dob, address] = m.map(clean);
  return {
    serial_no: toEnglishDigits(serial),
    name,
    voter_no: toEnglishDigits(voterNo),
    father_name: father,
    mother_name: mother,
    date_of_birth: toEnglishDigits(dob),
    address: address.replace(/^[\s,.]+/, ''),
    gender: meta.gender,
    occupation,
    area_code: meta.areaCode,
    area_name: meta.areaName,
    raw_text: raw,
  };
}

function convert(file) {
  const streams = readStreams(new URL(file, DOC_DIR));
  const pages = readPages(streams, readCmap(streams));
  const header = pages.flat().map((r) => r.text);
  const field = (re) => clean(header.map((t) => t.match(re)?.[1]).find(Boolean) ?? '');
  const meta = {
    file,
    gender: /_female_/.test(file) ? 'মহিলা' : 'পুরুষ',
    areaName: field(/ভোটার এলাকার নাম\s*:\s*(.+)/),
    areaCode: toEnglishDigits(field(/ভোটার এলাকার নম্বর\s*:\s*([০-৯]+)/)),
  };

  const voters = [];
  let migrated = 0;
  for (const runs of pages) {
    migrated += runs.filter((r) => r.text.includes('মাইগ্রেট')).length;
    for (const start of runs.filter((r) => /^[০-৯]{3,4}\.\s*নাম:/.test(r.text))) {
      // একই কলামে, পরের ভোটারের আগ পর্যন্ত যে লাইনগুলো আছে
      const lines = runs
        .filter((r) => Math.abs(r.x - start.x) < 3 && r.y <= start.y && r.y > start.y - 76)
        .sort((a, b) => b.y - a.y);
      const next = lines.findIndex((r, i) => i > 0 && /^[০-৯]{3,4}\./.test(r.text));
      voters.push(parseVoter((next < 0 ? lines : lines.slice(0, next)).map((r) => r.text).join(' '), meta));
    }
  }

  // ফাইলের নামে ভোটার সংখ্যা লেখা থাকে, যেমন ..._male_without_photo_30_... এর আগে ..._523_
  const expected = Number(file.match(/_com_(\d+)_/)?.[1]);
  const ok = !expected || expected === voters.length;
  console.log(`${ok ? '✓' : '✗'} ${meta.areaCode} ${meta.areaName} (${meta.gender}): ${voters.length}/${expected || '?'} জন, মাইগ্রেট ${migrated}`);
  if (!ok) process.exitCode = 1;
  return voters;
}

const voters = fs.readdirSync(DOC_DIR).filter((f) => f.endsWith('.pdf')).sort().flatMap(convert);

const duplicates = voters.length - new Set(voters.map((v) => v.voter_no)).size;
if (unknownGlyphs.size) console.warn('অচেনা glyph (GLYPHS টেবিলে যোগ করুন):', [...unknownGlyphs]);
if (duplicates) console.warn('একই ভোটার নম্বর একাধিকবার:', duplicates);

if (process.exitCode || unknownGlyphs.size || !voters.length) {
  console.error('সমস্যা আছে, voters.json বদলানো হয়নি।');
  process.exitCode = 1;
} else {
  fs.writeFileSync(OUT_FILE, JSON.stringify(voters, null, 2) + '\n');
  console.log(`মোট ${voters.length} জন -> src/data/voters.json`);
}
