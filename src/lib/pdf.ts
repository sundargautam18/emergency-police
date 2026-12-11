import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export function esc(s: string | undefined) {
  return (s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br/>');
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const BASE_CSS = `
  body { font-family: -apple-system, Roboto, 'Noto Sans Devanagari', sans-serif; padding: 24px; color: #111; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  .sub { color: #555; font-size: 12px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  td, th { border: 1px solid #ccc; padding: 6px 8px; vertical-align: top; text-align: left; }
  th { background: #f3f3f3; width: 32%; }
  .photo { max-width: 220px; max-height: 260px; border: 1px solid #ccc; margin-bottom: 12px; }
  .urgent { background: #fde8e8; border: 1px solid #d92d20; padding: 8px; font-weight: bold; margin-bottom: 12px; }
`;

export function page(title: string, body: string) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${esc(title)}</title><style>${BASE_CSS}</style></head><body>${body}</body></html>`;
}

/** Render HTML to a PDF file and open the system share sheet (WhatsApp, Viber, email, print). */
let sharing: Promise<void> | null = null;

export function shareHtmlAsPdf(html: string, dialogTitle: string) {
  // A second shareAsync while one is open rejects natively ("Another share request is being processed"),
  // so reuse the in-flight share instead of starting a new one.
  sharing ??= doShare(html, dialogTitle).finally(() => {
    sharing = null;
  });
  return sharing;
}

async function doShare(html: string, dialogTitle: string) {
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    try {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle, UTI: 'com.adobe.pdf' });
      return;
    } catch (e) {
      console.warn('shareAsync failed, falling back to print dialog', e);
    }
  }
  // Print dialog still lets the user save as PDF or send it on.
  await Print.printAsync({ uri });
}
