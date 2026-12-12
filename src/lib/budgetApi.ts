/**
 * Client for the public BetterGov.PH Budget API (https://budget.bettergov.ph/docs).
 *
 * The API has no city filter, so Caloocan projects are found by searching
 * project titles for "caloocan" within NCR. The NCR filter removes
 * look-alikes elsewhere (e.g. "Barangay Caloocan, Koronadal City").
 */

const API_BASE = 'https://budget.bettergov.ph/api/v1';

export const BUDGET_SITE_URL = 'https://budget.bettergov.ph';

/** FY2027 House bill (HB 10858) datasets that list projects by location. */
export const NATIONAL_DATASETS = {
  dpwh: 'Public works (DPWH)',
  hfep: 'Health facilities (DOH HFEP)',
} as const;

export type NationalDatasetKey = keyof typeof NATIONAL_DATASETS;

export interface NationalProject {
  id: string;
  dataset: NationalDatasetKey;
  title: string;
  program: string | null;
  office: string | null;
  status_label: string | null;
  /** Amount in the National Expenditure Program (President's proposal). */
  nep_php: number | null;
  /** Amount in the House bill, third reading. */
  hgab3_php: number | null;
  url: string | null;
}

export interface NationalProjectsResult {
  projects: NationalProject[];
  total: number;
  notice: string | null;
  disclaimers: { id: string; title: string; body: string; url: string }[];
}

interface ProjectsResponse {
  meta: { total: number; notice?: string };
  disclaimers?: NationalProjectsResult['disclaimers'];
  data: { total: number; rows: Omit<NationalProject, 'dataset'>[] };
}

async function fetchDataset(
  key: NationalDatasetKey,
  signal?: AbortSignal
): Promise<NationalProjectsResult> {
  const params = new URLSearchParams({
    q: 'caloocan',
    region: 'NCR',
    limit: '500',
  });
  const res = await fetch(
    `${API_BASE}/hgab/2027/datasets/${key}/projects?${params}`,
    { signal }
  );
  if (!res.ok) {
    throw new Error(`Budget API returned ${res.status} for ${key}`);
  }
  const json: ProjectsResponse = await res.json();
  return {
    projects: json.data.rows.map(row => ({ ...row, dataset: key })),
    total: json.data.total,
    notice: json.meta.notice ?? null,
    disclaimers: json.disclaimers ?? [],
  };
}

/** Loads every FY2027 national project in Caloocan City from all datasets. */
export async function fetchCaloocanNationalProjects(
  signal?: AbortSignal
): Promise<NationalProjectsResult> {
  const keys = Object.keys(NATIONAL_DATASETS) as NationalDatasetKey[];
  const results = await Promise.all(keys.map(k => fetchDataset(k, signal)));

  const disclaimers = new Map<
    string,
    NationalProjectsResult['disclaimers'][0]
  >();
  results.forEach(r => r.disclaimers.forEach(d => disclaimers.set(d.id, d)));

  return {
    projects: results.flatMap(r => r.projects),
    total: results.reduce((sum, r) => sum + r.total, 0),
    notice: results.find(r => r.notice)?.notice ?? null,
    disclaimers: [...disclaimers.values()],
  };
}

const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
});

export function formatPeso(amount: number | null): string {
  return amount === null ? 'None' : pesoFormatter.format(amount);
}

/** Short form for summary figures, e.g. ₱2.96B or ₱885K. */
export function formatPesoShort(amount: number): string {
  if (amount >= 1e9) return `₱${(amount / 1e9).toFixed(2)}B`;
  if (amount >= 1e6) return `₱${(amount / 1e6).toFixed(1)}M`;
  if (amount >= 1e3) return `₱${Math.round(amount / 1e3)}K`;
  return `₱${amount}`;
}

let cached: Promise<NationalProjectsResult> | null = null;

/**
 * Same as fetchCaloocanNationalProjects, but shared across pages so moving
 * between the home page and the Budget page does not fetch twice. A failed
 * request is not cached.
 */
export function getCaloocanNationalProjects(): Promise<NationalProjectsResult> {
  if (!cached) {
    cached = fetchCaloocanNationalProjects().catch(err => {
      cached = null;
      throw err;
    });
  }
  return cached;
}
