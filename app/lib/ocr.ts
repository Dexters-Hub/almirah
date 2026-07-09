import Tesseract from "tesseract.js";

// On-device OCR. The image is read and processed entirely in the browser;
// only the (cached-after-first-use) OCR model is fetched from a CDN. The
// document itself never leaves the device.
export interface OcrResult {
  dates: string[]; // ISO yyyy-mm-dd, sorted ascending
  number?: string;
  text: string;
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};
const pad = (n: number) => String(n).padStart(2, "0");

function iso(y: number, m: number, d: number): string | null {
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

function extractDates(text: string): string[] {
  const out = new Set<string>();
  // yyyy-mm-dd
  for (const m of text.matchAll(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/g)) {
    const v = iso(+m[1], +m[2], +m[3]); if (v) out.add(v);
  }
  // dd-mm-yyyy or dd/mm/yyyy
  for (const m of text.matchAll(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/g)) {
    const y = +m[3] < 100 ? 2000 + +m[3] : +m[3];
    const v = iso(y, +m[2], +m[1]); if (v) out.add(v);
  }
  // dd Mon yyyy
  for (const m of text.matchAll(/\b(\d{1,2})\s*([A-Za-z]{3,9})\.?,?\s*(\d{4})\b/g)) {
    const mon = MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (mon) { const v = iso(+m[3], mon, +m[1]); if (v) out.add(v); }
  }
  return [...out].sort();
}

function extractNumber(text: string): string | undefined {
  const t = text.toUpperCase();
  const pan = t.match(/\b[A-Z]{5}\d{4}[A-Z]\b/);
  if (pan) return pan[0];
  const aadhaar = t.match(/\b\d{4}\s?\d{4}\s?\d{4}\b/);
  if (aadhaar) return aadhaar[0].replace(/\s+/g, " ").trim();
  const passport = t.match(/\b[A-PR-WY][0-9]{7}\b/);
  if (passport) return passport[0];
  return undefined;
}

export async function scanImage(file: File | Blob): Promise<OcrResult> {
  const { data } = await Tesseract.recognize(file, "eng");
  const text = data.text || "";
  return { dates: extractDates(text), number: extractNumber(text), text };
}
