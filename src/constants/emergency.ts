// ⚠ VERIFY every number against official sources (nepalpolice.gov.np, opmcm.gov.np, nwc.gov.np)
// before each release. A wrong emergency number is dangerous.

import type { IconName } from '@/components/ui';
import type { Tone } from '@/constants/theme';

export type Hotline = { number: string; name: string; nameNe: string; note: string; icon: IconName; tone: Tone };

export const POLICE_EMERGENCY = '100';

export const HOTLINES: Hotline[] = [
  { number: '100', name: 'Nepal Police emergency', nameNe: 'प्रहरी आपतकालीन', note: '24/7, free', icon: 'police-badge', tone: 'blue' },
  { number: '1145', name: 'National Women Commission helpline', nameNe: 'राष्ट्रिय महिला आयोग', note: 'Violence against women', icon: 'human-female', tone: 'purple' },
  { number: '1098', name: 'Child helpline', nameNe: 'बाल हेल्पलाइन', note: 'Children at risk', icon: 'human-child', tone: 'amber' },
  { number: '102', name: 'Ambulance', nameNe: 'एम्बुलेन्स', note: 'Medical emergency', icon: 'ambulance', tone: 'red' },
  { number: '1111', name: 'Hello Sarkar (government grievance)', nameNe: 'हेलो सरकार', note: 'Complain if police do not act', icon: 'bullhorn', tone: 'teal' },
];

/** Where to go, in order, when a missing-person complaint is not acted on. */
export const ESCALATION_STEPS = [
  {
    title: 'Ask for a registration number',
    body: 'Ask the station to register the complaint and give you its number (दर्ता नम्बर). Note the officer’s name and rank in the log.',
  },
  {
    title: 'Go to the District Police Office (जिल्ला प्रहरी कार्यालय)',
    body: 'If the station delays or refuses, go to the District Police Office for that district with your printed report and this log.',
  },
  {
    title: 'Contact the police office where the person may be',
    body: 'If the person travelled (e.g. to Kathmandu), report to police there too, and tell each office that the other has been informed.',
  },
  {
    title: 'Call Hello Sarkar — 1111',
    body: 'Government grievance line. Tell them a missing-person complaint is not being acted on and give the station name and time.',
  },
  {
    title: 'Provincial Police Office / Police Headquarters',
    body: 'Escalate to the Provincial Police Office or Police Headquarters, Naxal. Bring the timestamped log.',
  },
  {
    title: 'National Human Rights Commission (NHRC)',
    body: 'If you believe police negligence put a life at risk, you can file a complaint with the NHRC.',
  },
];

export const RIGHTS: { title: string; body: string; icon: IconName; tone: Tone }[] = [
  {
    title: 'You do not have to wait 24 hours',
    body: 'There is no rule that you must wait before reporting a person missing. If someone may be in danger, report immediately.',
    icon: 'timer-off-outline',
    tone: 'red',
  },
  {
    title: 'Police should register your complaint',
    body: 'You can ask for the complaint to be registered and for its registration number. Keep a copy.',
    icon: 'file-document-check-outline',
    tone: 'blue',
  },
  {
    title: 'Bring a written report — or hand over this app’s PDF',
    body: 'If you are asked for a written application, the Missing Person report from this app contains the details police need.',
    icon: 'file-pdf-box',
    tone: 'purple',
  },
  {
    title: 'You can report from any police office',
    body: 'Report where you are and where the person was last seen. Ask officers to coordinate between districts.',
    icon: 'map-marker-multiple-outline',
    tone: 'teal',
  },
  {
    title: 'Write everything down',
    body: 'Record who you spoke to, when, and what they said. Use the Log tab. It helps if you need to escalate or complain later.',
    icon: 'clipboard-text-clock-outline',
    tone: 'amber',
  },
];
