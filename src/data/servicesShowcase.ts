// Content for the Services landing page: "Did you know?" cards and
// life-moment groups. Every "Did you know?" card cites the law or official
// programme it comes from — keep it that way when adding new ones.

export interface Source {
  label: string;
  url: string;
}

export interface DidYouKnow {
  id: string;
  /** Short tag shown above the headline, e.g. the law. */
  tag: string;
  title: string;
  body: string;
  /** Where to go or what to bring, in one line. */
  howTo: string;
  sources: Source[];
  /** Shows a Free tag. */
  free?: boolean;
}

export const DID_YOU_KNOW: DidYouKnow[] = [
  {
    id: 'first-job',
    free: true,
    tag: 'RA 11261',
    title: 'Getting your first job? Your papers are free.',
    body: 'First-time jobseekers pay no government fees for documents like barangay, police and NBI clearances, a PSA birth certificate, a TIN or a UMID. You can use this once.',
    howTo:
      'Get a barangay certificate saying it’s your first job. Ask the Caloocan PESO if an office still charges you.',
    sources: [
      {
        label: 'Republic Act 11261',
        url: 'https://lawphil.net/statutes/repacts/ra2019/ra_11261_2019.html',
      },
    ],
  },
  {
    id: 'solo-parent',
    tag: 'RA 11861',
    title: 'Solo parent? You may get ₱1,000 a month.',
    body: 'Solo parents earning minimum wage or less can get a monthly cash subsidy. Those earning up to ₱250,000 a year get 10% off and no VAT on baby items.',
    howTo: 'Apply for a Solo Parent ID at the city social welfare office.',
    sources: [
      {
        label: 'Republic Act 11861',
        url: 'https://lawphil.net/statutes/repacts/ra2022/ra_11861_2022.html',
      },
      {
        label: 'DBM summary',
        url: 'https://www.dbm.gov.ph/index.php/featured-articles-and-stories/3365-benefits-of-the-expanded-solo-parent-welfare-act',
      },
    ],
  },
  {
    id: 'aics',
    tag: 'DSWD AICS',
    title: 'Hospital bill or funeral you can’t cover?',
    body: 'DSWD’s Assistance to Individuals in Crisis Situations gives emergency help for medical, burial, transport and school costs. It’s open to anyone in a crisis, not only the poorest families.',
    howTo:
      'Bring a valid ID and the bill or document for your need to a DSWD office or the city social welfare office.',
    sources: [{ label: 'DSWD AICS', url: 'https://aics.dswd.gov.ph/' }],
  },
  {
    id: 'barangay-justice',
    free: true,
    tag: 'Katarungang Pambarangay',
    title: 'Problem with a neighbour? Settle it free at the barangay.',
    body: 'Most disputes between people living in the same city go to the barangay first for free mediation, before any court case.',
    howTo: 'Go to your barangay hall and ask to file a complaint (reklamo).',
    sources: [
      {
        label: 'Local Government Code (RA 7160)',
        url: 'https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html',
      },
    ],
  },
  {
    id: 'senior-pwd',
    tag: 'RA 9994 · RA 10754',
    title: 'Seniors and PWDs: 20% off and no VAT.',
    body: 'With a senior citizen or PWD ID you get 20% off and no VAT on medicine, many medical services, restaurant meals and public transport fares.',
    howTo:
      'Seniors apply at the Office of Senior Citizens Affairs (OSCA); PWDs at the city PWD affairs office.',
    sources: [
      {
        label: 'RA 9994 (seniors)',
        url: 'https://lawphil.net/statutes/repacts/ra2010/ra_9994_2010.html',
      },
      {
        label: 'RA 10754 (PWDs)',
        url: 'https://lawphil.net/statutes/repacts/ra2016/ra_10754_2016.html',
      },
    ],
  },
  {
    id: 'health-center',
    free: true,
    tag: 'Barangay health centres',
    title: 'Check-ups and basic medicines are free.',
    body: 'Barangay health centres give free consultations, basic medicines, vaccines for children and prenatal check-ups.',
    howTo:
      'Walk in to your barangay health centre. You get a patient record on your first visit.',
    sources: [
      {
        label: 'Our health guide',
        url: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
      },
    ],
  },
];

export interface MomentItem {
  label: string;
  /** A guide on this site. */
  to?: string;
  /** A "Did you know?" card on this page. */
  card?: string;
}

export interface LifeMoment {
  id: string;
  title: string;
  blurb: string;
  image: string;
  /** CSS object-position for the photo. */
  focus?: string;
  credit: { author: string; license: string; source: string };
  items: MomentItem[];
}

const g = (category: string, slug: string) => `/services/${category}/${slug}`;

export const LIFE_MOMENTS: LifeMoment[] = [
  {
    id: 'sick',
    title: 'When someone gets sick',
    blurb: 'Free check-ups, medicines and the two city hospitals.',
    image: '/images/services/health.jpg',
    focus: '50% 40%',
    credit: {
      author: 'SwarmCheng',
      license: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Buildings_Barangays_of_Caloocan_01.jpg',
    },
    items: [
      {
        label: 'Free check-ups, medicines and vaccines',
        to: g(
          'health-services',
          'get-free-check-ups-basic-medicines-and-vaccines'
        ),
      },
      {
        label: 'Going to a city hospital',
        to: g(
          'health-services',
          'go-to-the-local-hospital-for-treatment-or-confinement'
        ),
      },
      {
        label: 'Prenatal care and baby vaccines',
        to: g('health-services', 'access-maternal-care-and-child-immunization'),
      },
      { label: 'Help with a hospital bill', card: 'aics' },
    ],
  },
  {
    id: 'school',
    title: 'Sending kids to school',
    blurb: 'Daycare, scholarships and school support from the city.',
    image: '/images/services/school.jpg',
    focus: '50% 55%',
    credit: {
      author: 'Gdfrdymldo1999',
      license: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Gregoria_de_Jesus_Elementary_School_Caloocan_26.jpg',
    },
    items: [
      {
        label: 'Daycare and preschool',
        to: g(
          'education',
          'enroll-children-in-lgu-daycare-or-preschool-programs'
        ),
      },
      {
        label: 'City scholarships',
        to: g('education', 'apply-for-local-scholarships'),
      },
      {
        label: 'School support programmes',
        to: g('education', 'access-educational-support-programs-from-the-lgu'),
      },
    ],
  },
  {
    id: 'business',
    title: 'Starting a business',
    blurb: 'Permits, taxes and renting a market stall.',
    image: '/images/services/business.jpg',
    focus: '50% 70%',
    credit: {
      author: 'Ralff Nestor Nacor',
      license: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Bagong_Silang_Public_Market,_Caloocan,_Mar_2025_(1).jpg',
    },
    items: [
      {
        label: 'Barangay clearance and business permit',
        to: g(
          'business',
          'apply-for-barangay-clearance-and-mayors-business-permits'
        ),
      },
      {
        label: 'Renewing permits and paying taxes',
        to: g('business', 'renew-permits-and-pay-local-business-taxes'),
      },
      {
        label: 'Renting a stall in a public market',
        to: g('business', 'rent-stalls-in-public-markets'),
      },
    ],
  },
  {
    id: 'work',
    title: 'Looking for work',
    blurb: 'Free papers for a first job, and training.',
    image: '/images/services/work.jpg',
    focus: '60% 60%',
    credit: {
      author: 'Ralff Nestor Nacor',
      license: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Bonifacio_Monument_%26_Jeepneys,_Caloocan,_May_2026.jpg',
    },
    items: [
      { label: 'Free documents for your first job', card: 'first-job' },
      { label: 'Livelihood and skills training' },
      {
        label: 'Working for yourself: getting a permit',
        to: g(
          'business',
          'apply-for-barangay-clearance-and-mayors-business-permits'
        ),
      },
    ],
  },
  {
    id: 'ids',
    title: 'IDs and benefits',
    blurb: 'Senior, PWD and solo parent IDs, and emergency aid.',
    image: '/images/services/ids.jpg',
    focus: '50% 40%',
    credit: {
      author: 'Ralff Nestor Nacor',
      license: 'CC BY-SA 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Caloocan_City_Hall,_Mar_2026.jpg',
    },
    items: [
      { label: 'Senior citizen and PWD discounts', card: 'senior-pwd' },
      { label: 'Solo parent ID and monthly subsidy', card: 'solo-parent' },
      { label: 'Emergency cash help (AICS)', card: 'aics' },
      { label: 'Applying for a senior, PWD or solo parent ID' },
    ],
  },
  {
    id: 'street',
    title: 'Your street and barangay',
    blurb: 'Garbage, reporting problems and settling disputes.',
    image: '/images/services/street.jpg',
    focus: '50% 60%',
    credit: {
      author: 'P1898',
      license: 'CC BY 4.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Caloocan_4th_Avenue,_Barangay_117.jpg',
    },
    items: [
      {
        label: 'Garbage collection schedule',
        to: g(
          'garbage-waste-disposal',
          'check-garbage-collection-schedules-and-request-pickup'
        ),
      },
      {
        label: 'Reporting illegal dumping',
        to: g(
          'garbage-waste-disposal',
          'report-illegal-dumping-or-waste-management-violations'
        ),
      },
      { label: 'Settling a dispute at the barangay', card: 'barangay-justice' },
      { label: 'Reporting a damaged road or drainage' },
    ],
  },
];

/** Situations offered as quick links at the top of the page. */
export const QUICK_PICKS: { label: string; target: string }[] = [
  { label: 'Someone is sick', target: 'sick' },
  { label: 'Enrolling a child', target: 'school' },
  { label: 'Starting a business', target: 'business' },
  { label: 'Looking for work', target: 'work' },
  { label: 'Turning 60', target: 'senior-pwd' },
  { label: 'Solo parent', target: 'solo-parent' },
  { label: 'Problem with a neighbour', target: 'barangay-justice' },
];
