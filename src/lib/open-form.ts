import { router } from 'expo-router';

import { GOV_CATEGORIES, type GovForm } from '@/constants/gov-forms';
import { setPrefill } from '@/lib/prefill';
import type { Reporter } from '@/lib/report';

export const findForm = (id: string) => GOV_CATEGORIES.flatMap((c) => c.forms).find((f) => f.id === id);

/**
 * Opens an official form in the app (/gov-form) with the person's details, and optionally a subject
 * and message, typed into the fields the form has. Nothing is submitted for them.
 */
export function openGovForm(form: GovForm, me: Reporter | null, extra: { subject?: string; message?: string } = {}) {
  const values = { name: me?.reporterName, phone: me?.reporterPhone, ...extra };
  const fields: Record<string, string> = {};
  for (const key of ['name', 'phone', 'subject', 'message'] as const) {
    const field = form.fill?.[key];
    const value = values[key]?.trim();
    if (field && value) fields[field] = value;
  }
  if (form.hint || Object.keys(fields).length) setPrefill({ fields, hint: form.hint ?? '' });
  router.push({ pathname: '/gov-form', params: { url: form.url, title: form.title, owner: form.owner } });
}
