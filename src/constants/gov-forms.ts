import type { IconName } from '@/components/ui';
import type { Tone } from '@/constants/theme';

/**
 * Registry of official Government of Nepal services the app links to.
 * We never replicate or auto-submit a government form — each entry opens the real
 * official page so OTP, login, dropdowns, uploads and validation stay with the government.
 *
 * type:
 *  - 'online'  fillable/submittable on the site        → embedded WebView (/gov-form)
 *  - 'portal'  needs login/appointment/account         → system browser (reliable auth & downloads)
 *  - 'pdf'     a form to download, print and submit     → system browser
 *  - 'info'    official guidance / requirements page    → system browser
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
};

export type GovCategory = {
  id: string;
  title: string;
  titleNe: string;
  icon: IconName;
  tone: Tone;
  forms: GovForm[];
};

/** Forms that are filled in-app; others open in the system browser. */
export const isEmbeddable = (f: GovForm) => f.type === 'online';

export const GOV_CATEGORIES: GovCategory[] = [
  {
    id: 'complaints',
    title: 'Complaints & safety',
    titleNe: 'उजुरी तथा सुरक्षा',
    icon: 'shield-alert',
    tone: 'red',
    forms: [
      {
        id: 'police-complaint',
        title: 'Police complaint / grievance',
        titleNe: 'उजुरी तथा गुनासो',
        note: 'File a complaint with Nepal Police. A one-time code is sent to your phone.',
        url: 'https://nepalpolice.gov.np/ne/ujuri-gunaso-form/',
        type: 'online',
        icon: 'file-document-edit-outline',
        tone: 'red',
        owner: 'Nepal Police',
      },
    ],
  },
  {
    id: 'citizenship',
    title: 'Citizenship & identity',
    titleNe: 'नागरिकता तथा परिचय',
    icon: 'card-account-details-outline',
    tone: 'blue',
    forms: [
      // Genuinely online: National ID pre-enrollment + appointment (biometrics still in person).
      {
        id: 'nid-enroll',
        title: 'National ID — register online',
        titleNe: 'राष्ट्रिय परिचयपत्र पूर्व-दर्ता',
        note: 'Fill your details online and book a DAO appointment. The real online service.',
        url: 'https://enrollment.donidcr.gov.np/PreEnrollment/',
        type: 'portal',
        icon: 'card-account-details',
        tone: 'blue',
        owner: 'Dept. of National ID & Civil Registration',
      },
      {
        id: 'nid-status',
        title: 'National ID — status & download',
        titleNe: 'परिचयपत्र स्थिति / eNID',
        note: 'Check your NIN, track status and download your eNID.',
        url: 'https://citizenportal.donidcr.gov.np/ne',
        type: 'portal',
        icon: 'card-search-outline',
        tone: 'blue',
        owner: 'Dept. of National ID & Civil Registration',
      },
      {
        id: 'nagarik-app',
        title: 'Nagarik App',
        titleNe: 'नागरिक एप',
        note: 'Government super-app: NID, PAN, voter card, certificates and more.',
        url: 'https://nagarikapp.gov.np/',
        type: 'info',
        icon: 'cellphone-key',
        tone: 'purple',
        owner: 'National IT Centre',
      },
      {
        id: 'vital-registration',
        title: 'Birth / marriage / death registration',
        titleNe: 'घटना दर्ता',
        note: 'Register vital events online (civil registration).',
        url: 'https://online.donidcr.gov.np/',
        type: 'portal',
        icon: 'certificate-outline',
        tone: 'teal',
        owner: 'Dept. of National ID & Civil Registration',
      },
      // Citizenship certificate itself is NOT online anywhere — in-person at the DAO, PDF forms only.
      {
        id: 'citizenship-certificate',
        title: 'Citizenship certificate',
        titleNe: 'नागरिकता प्रमाणपत्र',
        note: 'Applied in person at your District Administration Office (DAO). Opens the Home Ministry site to find your district office and download its form.',
        url: 'https://moha.gov.np/',
        type: 'info',
        icon: 'file-certificate-outline',
        tone: 'blue',
        owner: 'Ministry of Home Affairs / DAO',
      },
      {
        id: 'citizenship-copy',
        title: 'Citizenship copy / duplicate',
        titleNe: 'नागरिकता प्रतिलिपि',
        note: 'Download the form, then submit in person at your DAO. (Example: Kathmandu — other districts are similar.)',
        url: 'https://daokathmandu.moha.gov.np/post/na-gara-kata-pa-rata-l-pa-fa-ra-ma',
        type: 'pdf',
        icon: 'file-document-outline',
        tone: 'amber',
        owner: 'District Administration Office (MoHA)',
      },
    ],
  },
];
