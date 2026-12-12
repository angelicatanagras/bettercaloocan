// City government directory for the Government page.
//
// Councilors: winners of the May 2025 election, from OpenHalalan
// (data/processed/winners_2025.csv, built from COMELEC results; ODbL v1.0,
// https://doi.org/10.5281/zenodo.17783099). Names are as they appeared on
// the ballot. Listed alphabetically by surname, without parties, to keep the
// page non-partisan.
//
// Office numbers: only numbers already cited in this site's service guides
// (City Government of Caloocan official directory).

export const TERM = '2025–2028';

export const COUNCIL_SOURCE = {
  label: 'OpenHalalan 2025 results (COMELEC data), ODbL',
  url: 'https://github.com/RobertRLeung/OpenHalalan',
};

export interface CouncilDistrict {
  district: 1 | 2 | 3;
  barangays: number;
  area: string;
  councilors: string[];
}

export const COUNCIL: CouncilDistrict[] = [
  {
    district: 1,
    barangays: 64,
    area: 'Parts of South and North Caloocan',
    councilors: [
      'Topet Adalem',
      'Leah Bacolod',
      'Marjorie Barretto',
      'Alex Caralde',
      'Mining Faustino',
      'Vince Hernandez',
      'Enteng Malapitan',
      'Kaye Nubla',
    ],
  },
  {
    district: 2,
    barangays: 118,
    area: 'South Caloocan',
    councilors: [
      'James Abel',
      'Kuya Lanz Almeda',
      'Ken Doc Ed Aruelo',
      'Cons Asistio',
      'Carol Cunanan',
      'Arnold Divina',
      'Alexander Mangasar',
      'Atty. Charm Quimpo',
    ],
  },
  {
    district: 3,
    barangays: 11,
    area: 'North Caloocan',
    councilors: [
      'Win Abel',
      'May Africa',
      'Tess Ceralde',
      'Walastik Domingo',
      'King Echiverri',
      'Onet Henson',
      'Alou Nubla',
      'Bullet Prado',
    ],
  },
];

export interface Office {
  name: string;
  short?: string;
  callFor: string;
  phones: { label?: string; number: string; tel?: string }[];
  email?: string;
  guide?: { label: string; to: string };
}

export interface OfficeGroup {
  id: string;
  title: string;
  icon: 'Briefcase' | 'HeartPulse' | 'Leaf' | 'Megaphone';
  tone: 'emerald' | 'sky' | 'teal' | 'amber';
  offices: Office[];
}

export const TRUNKLINE = { number: '8288-8811', tel: '+63282888811' };

export const OFFICE_GROUPS: OfficeGroup[] = [
  {
    id: 'business',
    title: 'Business and jobs',
    icon: 'Briefcase',
    tone: 'emerald',
    offices: [
      {
        name: 'Business Permit and Licensing Office',
        short: 'BPLO',
        callFor: 'Mayor’s permits, renewals and business taxes',
        phones: [
          { number: '5336-5692', tel: '+63253365692' },
          { number: '5336-5708', tel: '+63253365708' },
        ],
        email: 'bplo@caloocancity.gov.ph',
        guide: {
          label: 'Renew your permit',
          to: '/services/business/renew-permits-and-pay-local-business-taxes',
        },
      },
      {
        name: 'Public Employment Service Department',
        short: 'PESD',
        callFor: 'Job fairs, SPES student jobs and referrals',
        phones: [
          { number: '5336-5704', tel: '+63253365704' },
          { number: '5310-2701', tel: '+63253102701' },
        ],
        guide: {
          label: 'Student jobs (SPES)',
          to: '/services/education/access-educational-support-programs-from-the-lgu',
        },
      },
      {
        name: 'City Economic Development and Investment Promotions Office',
        callFor: 'Investing and business promotion in the city',
        phones: [{ label: 'Trunkline', number: '8288-8811 ext. 2307' }],
      },
    ],
  },
  {
    id: 'health',
    title: 'Health and safety',
    icon: 'HeartPulse',
    tone: 'sky',
    offices: [
      {
        name: 'Caloocan City Medical Center',
        short: 'CCMC',
        callFor: 'The city’s main hospital, with a 24/7 ER',
        phones: [
          { number: '5310-0308', tel: '+63253100308' },
          { label: 'ER', number: '5310-1463', tel: '+63253101463' },
        ],
        guide: {
          label: 'Going to the hospital',
          to: '/services/health-services/go-to-the-local-hospital-for-treatment-or-confinement',
        },
      },
      {
        name: 'Caloocan City Police Department',
        callFor: 'Police matters and public safety',
        phones: [{ number: '5310-6528', tel: '+63253106528' }],
      },
    ],
  },
  {
    id: 'environment',
    title: 'Garbage and environment',
    icon: 'Leaf',
    tone: 'teal',
    offices: [
      {
        name: 'City Environmental Management Department',
        short: 'CEMD',
        callFor: 'Garbage collection, special pickups and illegal dumping',
        phones: [
          { label: 'Trunkline', number: '8288-8811 ext. 2275' },
          { label: 'Sangandaan', number: '5310-6537', tel: '+63253106537' },
        ],
        guide: {
          label: 'Report illegal dumping',
          to: '/services/garbage-waste-disposal/report-illegal-dumping-or-waste-management-violations',
        },
      },
    ],
  },
  {
    id: 'info',
    title: 'Information, culture and tourism',
    icon: 'Megaphone',
    tone: 'amber',
    offices: [
      {
        name: 'Public Affairs and Information Division',
        callFor: 'City announcements and general concerns',
        phones: [{ label: 'Trunkline', number: '8288-8811 ext. 2230' }],
      },
      {
        name: 'Cultural Affairs and Tourism Office',
        short: 'CATO',
        callFor: 'Festivals, heritage and tourism events',
        phones: [{ number: '5336-5593', tel: '+63253365593' }],
        guide: {
          label: 'Join trade fairs',
          to: '/services/business/join-trade-fairs-business-expos-or-tourism-promotions',
        },
      },
    ],
  },
];
