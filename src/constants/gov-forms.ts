import type { IconName } from '@/components/ui';
import type { Tone } from '@/constants/theme';

/**
 * Official services for emergencies, police complaints and violence against women/children only.
 * We never replicate or auto-submit a government form — each entry opens the real
 * official page so OTP, login, dropdowns, uploads and validation stay with the government.
 *
 * Every page opens inside the app (/gov-form); its header has an "open in browser" button for
 * logins or downloads that the in-app view can't handle. `type` only sets the badge:
 *  - 'online'  fillable/submittable on the site
 *  - 'portal'  needs login/appointment/account
 *  - 'pdf'     a form to download, print and submit
 *  - 'info'    official guidance / contact page
 * Every URL was checked to load on 2026-12-11; nwchelpline.gov.np refused the check's connection.
 */
export type GovFormType = 'online' | 'portal' | 'pdf' | 'info';

export type GovForm = {
  id: string;
  title: string;
  titleNe: string;
  note: string;
  url: string;
  type: GovFormType;
  icon: IconName;
  tone: Tone;
  owner: string;
  /** Number to call from the list, digits only. */
  phone?: string;
  /** The form's field names for the person's own name and phone, filled in from "Your details". */
  fill?: { name?: string; phone?: string; subject?: string; message?: string };
  /** What the person still has to do on the page after the app fills it. */
  hint?: string;
};

export type GovCategory = {
  id: string;
  title: string;
  titleNe: string;
  icon: IconName;
  tone: Tone;
  forms: GovForm[];
};

/** Nepal Police online complaint (उजुरी तथा गुनासो). Its one-time code (OTP) goes to an email address. */
export const POLICE_COMPLAINT_URL = 'https://nepalpolice.gov.np/ne/ujuri-gunaso-form/';

export const GOV_CATEGORIES: GovCategory[] = [
  {
    id: 'police',
    title: 'Police complaint',
    titleNe: 'प्रहरी उजुरी',
    icon: 'shield-alert',
    tone: 'red',
    forms: [
      {
        id: 'police-complaint',
        title: 'Police complaint / grievance',
        titleNe: 'उजुरी तथा गुनासो',
        note: 'File a complaint online. You need an email address: the one-time code (OTP) is sent there.',
        url: POLICE_COMPLAINT_URL,
        fill: { name: 'name', phone: 'phone', subject: 'subject', message: 'messages' },
        hint: 'Choose the district, write your complaint, enter your email, tap “OTP ईमेलमा पठाउनुहोस्”, type the code, then tap पठाउनुहोस्.',
        type: 'online',
        icon: 'file-document-edit-outline',
        tone: 'red',
        owner: 'Nepal Police',
        phone: '100',
      },
    ],
  },
  {
    id: 'violence',
    title: 'Domestic & gender-based violence',
    titleNe: 'घरेलु तथा लैङ्गिक हिंसा',
    icon: 'human-female',
    tone: 'purple',
    forms: [
      {
        id: 'nwc-helpline',
        title: 'Report violence — Khabar Garau 1145',
        titleNe: 'खबर गरौं ११४५',
        note: 'Online form of the National Women Commission. Or call 1145: free, 24/7, confidential.',
        url: 'https://nwchelpline.gov.np/report-violence',
        fill: { name: 'Report[reported_by]', phone: 'Report[reporter_contact_no]', subject: 'Report[report_title]', message: 'Report[report_message]' },
        hint: 'Add your location, a title and what happened, tick the captcha, then tap पठाउनुहोस्.',
        type: 'online',
        icon: 'human-female',
        tone: 'purple',
        owner: 'National Women Commission',
        phone: '1145',
      },
      {
        id: 'nwc',
        title: 'National Women Commission',
        titleNe: 'राष्ट्रिय महिला आयोग',
        note: 'Official site, office contacts and complaint email casemanagement@nwc.gov.np.',
        url: 'https://nwc.gov.np/',
        type: 'info',
        icon: 'information-outline',
        tone: 'purple',
        owner: 'National Women Commission',
      },
    ],
  },
  {
    id: 'escalate',
    title: 'If police do not act',
    titleNe: 'प्रहरीले कारबाही नगरे',
    icon: 'bullhorn',
    tone: 'teal',
    forms: [
      {
        id: 'hello-sarkar',
        title: 'Hello Sarkar — 1111',
        titleNe: 'हेलो सरकार',
        note: 'Government grievance line. File and track a complaint online.',
        url: 'https://gunaso.opmcm.gov.np/complaints',
        type: 'online',
        icon: 'bullhorn',
        tone: 'teal',
        owner: 'Office of the Prime Minister',
        phone: '1111',
      },
      {
        id: 'nhrc',
        title: 'National Human Rights Commission',
        titleNe: 'राष्ट्रिय मानव अधिकार आयोग',
        note: 'Online complaint form. 24-hour hotline 01-5010000.',
        url: 'https://www.nhrcnepal.org/online_complaint',
        fill: { name: 'name', phone: 'phone', subject: 'subject' },
        hint: 'Fill in the remaining required fields and the captcha, then submit.',
        type: 'online',
        icon: 'scale-balance',
        tone: 'blue',
        owner: 'NHRC',
        phone: '015010000',
      },
    ],
  },
];
