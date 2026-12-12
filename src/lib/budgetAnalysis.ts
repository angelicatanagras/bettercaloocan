/**
 * Groups FY2027 national projects for the Budget dashboard: by type of work,
 * by barangay and by legislative district. The source data has no location
 * or category fields, so both are read from project titles. Anything a title
 * does not say is reported as "not stated", never guessed.
 */
import { BARANGAYS } from '../data/barangays';
import type { NationalProject } from './budgetApi';

export const PROJECT_TYPES = [
  'Roads & drainage',
  'Flood control',
  'Buildings & covered courts',
  'Health centres',
  'Other',
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const DISTRICT_LABELS = [
  '1st District',
  '2nd District',
  '3rd District',
  'More than one district',
  'Not stated in title',
] as const;
export type DistrictLabel = (typeof DISTRICT_LABELS)[number];

export interface AnalyzedProject extends NationalProject {
  type: ProjectType;
  /** Barangays named in the title, e.g. ["171"], ["34", "35"], ["176-C"]. */
  barangays: string[];
  district: DistrictLabel;
}

export function projectType(p: NationalProject): ProjectType {
  if (p.dataset === 'hfep') return 'Health centres';
  const t = p.title.toLowerCase();
  // "floof" is a typo that appears in the source document.
  if (/flood|floof|retarding pool/.test(t)) return 'Flood control';
  if (/multi-purpose|covered court|sports complex/.test(t)) {
    return 'Buildings & covered courts';
  }
  if (/road|drainage|culvert|pathwalk|reblocking/.test(t)) {
    return 'Roads & drainage';
  }
  return 'Other';
}

const BARANGAY_RUN =
  /barangays?\.?\s*((?:(?:\d{1,3}(?:\s*-?\s*[a-f](?![a-z]))?|[a-f](?![a-z]))(?:\s*(?:,|and|&)\s*)?)+)/gi;
const BARANGAY_ID =
  /(\d{1,3})(?:\s*-?\s*([a-f])(?![a-z]))?|\b([a-f])(?![a-z])/gi;

/**
 * Barangay numbers named after the word "Barangay" in a title, e.g.
 * "Barangay 34 and 35" -> ["34", "35"], "Barangay 176 a & B" ->
 * ["176-A", "176-B"].
 */
export function parseBarangays(title: string): string[] {
  const found = new Set<string>();
  for (const run of title.matchAll(BARANGAY_RUN)) {
    let lastNumber: string | null = null;
    for (const id of run[1].matchAll(BARANGAY_ID)) {
      if (id[1]) {
        lastNumber = id[1];
        found.add(id[2] ? `${id[1]}-${id[2].toUpperCase()}` : id[1]);
      } else if (id[3] && lastNumber) {
        found.add(`${lastNumber}-${id[3].toUpperCase()}`);
      }
    }
  }
  return [...found];
}

const districtByNumber = new Map<string, 1 | 2 | 3>(
  BARANGAYS.map(b => [b.number.split('-')[0], b.district])
);

const DISTRICT_NAMES: Record<1 | 2 | 3, DistrictLabel> = {
  1: '1st District',
  2: '2nd District',
  3: '3rd District',
};

export function districtOf(barangays: string[]): DistrictLabel {
  const districts = new Set(
    barangays
      .map(b => districtByNumber.get(b.split('-')[0]))
      .filter((d): d is 1 | 2 | 3 => d !== undefined)
  );
  if (districts.size === 0) return 'Not stated in title';
  if (districts.size > 1) return 'More than one district';
  return DISTRICT_NAMES[[...districts][0]];
}

export function analyzeProjects(
  projects: NationalProject[]
): AnalyzedProject[] {
  return projects.map(p => {
    const barangays = parseBarangays(p.title);
    return {
      ...p,
      type: projectType(p),
      barangays,
      district: districtOf(barangays),
    };
  });
}

export type Measure = 'house' | 'nep' | 'count';

export function measureOf(p: NationalProject, measure: Measure): number {
  if (measure === 'count') return 1;
  return (measure === 'house' ? p.hgab3_php : p.nep_php) ?? 0;
}

export interface Group {
  key: string;
  count: number;
  nep: number;
  house: number;
}

/** Sums projects per key. A project with several keys counts in each. */
export function groupBy(
  projects: AnalyzedProject[],
  keysOf: (p: AnalyzedProject) => string[]
): Group[] {
  const groups = new Map<string, Group>();
  for (const p of projects) {
    for (const key of keysOf(p)) {
      const g = groups.get(key) ?? { key, count: 0, nep: 0, house: 0 };
      g.count += 1;
      g.nep += p.nep_php ?? 0;
      g.house += p.hgab3_php ?? 0;
      groups.set(key, g);
    }
  }
  return [...groups.values()];
}

export function groupValue(g: Group, measure: Measure): number {
  return measure === 'count' ? g.count : measure === 'house' ? g.house : g.nep;
}
