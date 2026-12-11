import { esc, page } from '@/lib/pdf';

export type Report = {
  name: string;
  age: string;
  gender: string;
  phone: string;
  photo?: string;
  lastSeenWhen: string;
  lastSeenWhere: string;
  travel: string;
  meeting: string;
  height: string;
  build: string;
  clothing: string;
  marks: string;
  medical: string;
  online: string;
  notes: string;
  reporterName: string;
  reporterRelation: string;
  reporterPhone: string;
  updatedAt?: string;
  createdAt?: string;
  /** Set when the person has been found; the report is kept for the record. */
  foundAt?: string;
  /** When the online complaint was opened with Nepal Police (the family submits it themselves). */
  policeSubmittedAt?: string;
  /** Registration number (दर्ता नं.) the police gave. */
  registrationNo?: string;
  /** Station or office that registered it. */
  policeStation?: string;
  /** When each next step was marked done (see components/report-steps). */
  steps?: Partial<Record<'police' | 'share', string>>;
};

export type Reporter = Pick<Report, 'reporterName' | 'reporterRelation' | 'reporterPhone'>;

export const EMPTY_REPORT: Report = {
  name: '',
  age: '',
  gender: '',
  phone: '',
  lastSeenWhen: '',
  lastSeenWhere: '',
  travel: '',
  meeting: '',
  height: '',
  build: '',
  clothing: '',
  marks: '',
  medical: '',
  online: '',
  notes: '',
  reporterName: '',
  reporterRelation: '',
  reporterPhone: '',
};

type TextKey = Exclude<
  keyof Report,
  | 'photo'
  | 'updatedAt'
  | 'createdAt'
  | 'foundAt'
  | 'policeSubmittedAt'
  | 'registrationNo'
  | 'policeStation'
  | 'steps'
>;

export const SECTIONS: { title: string; fields: [TextKey, string][] }[] = [
  {
    title: 'Missing person',
    fields: [
      ['name', 'Full name'],
      ['age', 'Age'],
      ['gender', 'Gender'],
      ['phone', 'Their phone'],
      ['height', 'Height'],
      ['build', 'Build'],
      ['clothing', 'Clothing when last seen'],
      ['marks', 'Distinguishing marks'],
      ['medical', 'Medical conditions'],
    ],
  },
  {
    title: 'Last seen',
    fields: [
      ['lastSeenWhen', 'When'],
      ['lastSeenWhere', 'Where'],
      ['travel', 'Travel details'],
      ['meeting', 'Meeting / with whom'],
      ['online', 'Social media'],
      ['notes', 'Other information'],
    ],
  },
  {
    title: 'Reported by',
    fields: [
      ['reporterName', 'Name'],
      ['reporterRelation', 'Relationship'],
      ['reporterPhone', 'Phone'],
    ],
  },
];

const ESSENTIAL: [TextKey, string][] = [
  ['name', 'name'],
  ['lastSeenWhen', 'when last seen'],
  ['lastSeenWhere', 'where last seen'],
  ['reporterPhone', 'your phone number'],
];

export function missingEssentials(r: Report) {
  const m = ESSENTIAL.filter(([k]) => !r[k].trim()).map(([, label]) => label);
  if (!r.photo) m.push('photo');
  return m;
}

export function completeness(r: Report) {
  const keys = SECTIONS.flatMap((s) => s.fields.map(([k]) => k));
  const filled = keys.filter((k) => r[k].trim()).length + (r.photo ? 3 : 0);
  return Math.min(1, filled / (keys.length * 0.7 + 3));
}

export function isStarted(r: Report) {
  return !!(r.name || r.lastSeenWhere || r.photo);
}

export function buildReportHtml(r: Report) {
  const rows = SECTIONS.map(
    (s) =>
      `<tr><th colspan="2" style="background:#e6ecf5">${esc(s.title)}</th></tr>` +
      s.fields.map(([k, label]) => `<tr><th>${esc(label)}</th><td>${esc(r[k]) || '—'}</td></tr>`).join(''),
  ).join('');
  const photo = r.photo ? `<img class="photo" src="data:image/jpeg;base64,${r.photo}"/>` : '';
  return page(
    'Missing person report',
    `<h1>MISSING PERSON REPORT — हराइरहेको व्यक्तिको विवरण</h1>
     <div class="sub">Prepared ${esc(new Date().toLocaleString('en-GB'))}</div>
     <div class="urgent">This person may be in immediate danger. Please register this complaint now, give the family a
     registration number, and coordinate with police where the person was last seen.</div>
     ${photo}
     <table>${rows}</table>
     <p class="sub" style="margin-top:16px">Registration no. (दर्ता नं.): ${esc(r.registrationNo ?? '') || '____________'} &nbsp; Station: ${esc(r.policeStation ?? '') || '____________'} &nbsp; Received by: ____________ &nbsp; Signature/stamp: ____________</p>`,
  );
}

/** Short text for WhatsApp / Viber / Facebook posts. */
export function buildReportText(r: Report) {
  const line = (label: string, v: string) => (v.trim() ? `${label}: ${v.trim()}\n` : '');
  return (
    `🚨 MISSING / हराइरहेको\n\n` +
    line('Name', r.name) +
    line('Age', r.age) +
    line('Gender', r.gender) +
    line('Last seen', [r.lastSeenWhen, r.lastSeenWhere].filter(Boolean).join(' — ')) +
    line('Clothing', r.clothing) +
    line('Description', [r.height, r.build, r.marks].filter(Boolean).join(', ')) +
    `\nIf you have seen this person, call police on 100` +
    (r.reporterPhone ? ` or the family on ${r.reporterPhone}` : '') +
    `.\nPlease share.`
  );
}

/** Essentials the police complaint form needs: the form requires the complainant's name and phone. */
export function missingForPolice(r: Report) {
  const need: [TextKey, string][] = [
    ['name', 'missing person\'s name'],
    ['lastSeenWhen', 'when last seen'],
    ['lastSeenWhere', 'where last seen'],
    ['reporterName', 'your name'],
    ['reporterPhone', 'your phone number'],
  ];
  return need.filter(([k]) => !r[k].trim()).map(([, label]) => label);
}

/** Subject and body for the Nepal Police online complaint form (उजुरी तथा गुनासो). */
export function buildPoliceComplaint(r: Report) {
  const v = (s: string) => s.trim();
  const person = [v(r.name), v(r.age) && `${v(r.age)} yrs / वर्ष`, v(r.gender)].filter(Boolean).join(', ');
  const details = SECTIONS.slice(0, 2)
    .flatMap((s) => s.fields)
    .filter(([k]) => v(r[k]))
    .map(([k, label]) => `- ${label}: ${v(r[k])}`)
    .join('\n');
  const reporter = [v(r.reporterName), v(r.reporterRelation), v(r.reporterPhone)].filter(Boolean).join(', ');
  const messages =
    `श्रीमान् प्रहरी प्रमुखज्यू,\n\n` +
    `मेरो ${v(r.reporterRelation) || 'परिवारको सदस्य'} ${v(r.name)} ${v(r.lastSeenWhen)} देखि हराइरहेको हुनाले तत्काल खोजी गरिदिनुहुन तथा उजुरी दर्ता गरी दर्ता नम्बर उपलब्ध गराइदिनुहुन अनुरोध गर्दछु।\n` +
    `I request that you register this missing-person complaint, give me the registration number, and start the search urgently.\n\n` +
    `Missing person / हराएको व्यक्ति: ${person}\n` +
    `Last seen / अन्तिम पटक देखिएको: ${[v(r.lastSeenWhen), v(r.lastSeenWhere)].filter(Boolean).join(' — ')}\n\n` +
    `${details}\n\n` +
    `Reported by / उजुरीकर्ता: ${reporter}`;
  return { subject: `हराइरहेको व्यक्ति / Missing person: ${v(r.name)}`, messages };
}
