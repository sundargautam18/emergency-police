import type { IconName } from '@/components/ui';
import type { Tone } from '@/constants/theme';

/**
 * Ways to get help, in the order shown for each kind of violence.
 * Only numbers and sites confirmed from official pages on 2026-12-11 are used here.
 */
export type ViolenceOption =
  | { kind: 'call'; number: string; title: string; note: string }
  | { kind: 'form'; formId: string; title: string; note: string };

export type ViolenceType = {
  id: string;
  title: string;
  titleNe: string;
  examples: string;
  icon: IconName;
  tone: Tone;
  /** Shown in red above the options when time matters. */
  urgent?: string;
  /** Practical tip for this situation. */
  tip?: string;
  options: ViolenceOption[];
};

const CALL_100: ViolenceOption = { kind: 'call', number: '100', title: 'Call police — 100', note: 'If you or someone is in danger now' };
const CALL_1145: ViolenceOption = {
  kind: 'call',
  number: '1145',
  title: 'Call Khabar Garau — 1145',
  note: 'National Women Commission. Free, 24/7, confidential',
};
const NWC_FORM: ViolenceOption = { kind: 'form', formId: 'nwc-helpline', title: 'Report online to the Women Commission', note: 'You or anyone who knows can report' };
const POLICE_FORM: ViolenceOption = { kind: 'form', formId: 'police-complaint', title: 'File a police complaint online', note: 'Nepal Police official form' };
const NHRC_FORM: ViolenceOption = { kind: 'form', formId: 'nhrc', title: 'Complain to the Human Rights Commission', note: 'Rights violations and police negligence' };
const HELLO_SARKAR: ViolenceOption = { kind: 'form', formId: 'hello-sarkar', title: 'Complain to Hello Sarkar — 1111', note: 'When an office does not act' };

export const VIOLENCE_TYPES: ViolenceType[] = [
  {
    id: 'domestic',
    title: 'Violence at home',
    titleNe: 'घरेलु हिंसा',
    examples: 'Beating, threats, locking in, taking money, by a partner or family',
    icon: 'home-alert',
    tone: 'purple',
    options: [CALL_1145, NWC_FORM, POLICE_FORM, CALL_100],
  },
  {
    id: 'sexual',
    title: 'Sexual violence or rape',
    titleNe: 'यौन हिंसा / बलात्कार',
    examples: 'Any sexual act without consent, by anyone',
    icon: 'shield-alert',
    tone: 'red',
    urgent: 'Get to safety and call 100. Go to a government hospital as soon as you can, if possible before washing or changing clothes.',
    tip: 'It is not your fault. You can bring someone you trust with you.',
    options: [CALL_100, POLICE_FORM, CALL_1145, NWC_FORM],
  },
  {
    id: 'child',
    title: 'Violence against a child',
    titleNe: 'बालबालिका विरुद्ध हिंसा',
    examples: 'Abuse, beating, child marriage, child labour',
    icon: 'human-child',
    tone: 'amber',
    urgent: 'If the child is in danger now, call 100.',
    options: [CALL_100, POLICE_FORM, CALL_1145, NWC_FORM],
  },
  {
    id: 'trafficking',
    title: 'Trafficking or forced work',
    titleNe: 'मानव बेचबिखन',
    examples: 'Taken or sold for work, sex or marriage; false job offers abroad',
    icon: 'account-arrow-right',
    tone: 'red',
    urgent: 'If someone is being moved now, call 100 with the place, vehicle and time.',
    options: [CALL_100, POLICE_FORM, CALL_1145],
  },
  {
    id: 'online',
    title: 'Online abuse or blackmail',
    titleNe: 'अनलाइन दुर्व्यवहार / ब्ल्याकमेल',
    examples: 'Threats, fake accounts, sharing private photos',
    icon: 'cellphone-message',
    tone: 'blue',
    tip: 'Take screenshots with the date and profile link. Do not delete the chat, and do not pay.',
    options: [POLICE_FORM, CALL_1145, NWC_FORM],
  },
  {
    id: 'harmful',
    title: 'Dowry, witchcraft accusation, chhaupadi',
    titleNe: 'दाइजो, बोक्सी आरोप, छाउपडी',
    examples: 'Harmful practices forced on women and girls',
    icon: 'account-cancel',
    tone: 'purple',
    options: [CALL_1145, NWC_FORM, POLICE_FORM, CALL_100],
  },
  {
    id: 'discrimination',
    title: 'Caste or other discrimination',
    titleNe: 'जातीय तथा अन्य भेदभाव',
    examples: 'Untouchability, denied entry, water or services',
    icon: 'scale-balance',
    tone: 'teal',
    options: [POLICE_FORM, NHRC_FORM, HELLO_SARKAR],
  },
  {
    id: 'inaction',
    title: 'Police did not help',
    titleNe: 'प्रहरीले सहयोग गरेन',
    examples: 'Refused to register, no action, asked for money',
    icon: 'bullhorn',
    tone: 'teal',
    tip: 'Write down the station, date and officer’s name in the Log first.',
    options: [NHRC_FORM, HELLO_SARKAR],
  },
];
