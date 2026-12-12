// Caloocan City FY2025 Annual Budget, as reported in public sources.
// Mirrors the figures in content/government/reports-and-statistics/budget.md;
// update both together. Only offices named in public reporting are listed —
// the rest of the budget has not been itemized publicly.

export interface CityBudgetOffice {
  name: string;
  amount: number;
}

export const CITY_BUDGET = {
  fiscalYear: 2025,
  total: 10_756_000_000,
  approved: 'October 17, 2024',
  offices: [
    { name: 'City Health Department', amount: 1_150_000_000 },
    {
      name: 'City Environmental Management Department',
      amount: 1_110_000_000,
    },
    { name: 'Caloocan City Medical Center', amount: 746_800_000 },
    { name: 'Office of the City Mayor', amount: 445_000_000 },
    {
      name: 'Caloocan City North Medical Center (Camarin)',
      amount: 442_900_000,
    },
    { name: 'University of Caloocan City', amount: 309_300_000 },
    { name: 'Office of the Vice Mayor', amount: 30_700_000 },
  ] satisfies CityBudgetOffice[],
  sources: [
    {
      label: 'Tribune — Caloocan earmarks 2025 budget',
      url: 'https://tribune.net.ph/2024/10/22/caloocan-earmarks-2025-budget',
    },
    {
      label: 'Politiko — VM Karina Teh turns over the 2025 budget ordinance',
      url: 'https://metromanila.politiko.com.ph/2024/10/17/vice-mayor-karina-teh-turns-over-caloocans-2025-budget-ordinance-to-mayor-along-malapitan/headlines/',
    },
  ],
};
