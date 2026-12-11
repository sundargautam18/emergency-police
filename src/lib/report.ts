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

type TextKey = Exclude<keyof Report, 'photo' | 'updatedAt' | 'createdAt' | 'foundAt'>;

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
     <p class="sub" style="margin-top:16px">Registration no. (दर्ता नं.): ____________ &nbsp; Received by: ____________ &nbsp; Signature/stamp: ____________</p>`,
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
