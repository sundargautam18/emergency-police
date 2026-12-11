import { esc, formatTime, page } from '@/lib/pdf';

export type LogEntry = {
  id: string;
  at: string;
  how: 'In person' | 'Phone call' | 'Online form' | 'Other';
  station: string;
  officer: string;
  regNo: string;
  response: string;
};

export function since(iso: string) {
  const mins = (Date.now() - new Date(iso).getTime()) / 6e4;
  if (mins < 60) return `${Math.max(1, Math.round(mins))} min`;
  const h = mins / 60;
  if (h < 48) return `${h.toFixed(h < 10 ? 1 : 0)} hours`;
  return `${Math.round(h / 24)} days`;
}

export function buildLogHtml(entries: LogEntry[]) {
  const rows = [...entries]
    .reverse()
    .map(
      (e) =>
        `<tr><td>${esc(formatTime(e.at))}</td><td>${esc(e.how)}</td><td>${esc(e.station)}</td><td>${esc(e.officer)}</td><td>${esc(e.regNo)}</td><td>${esc(e.response)}</td></tr>`,
    )
    .join('');
  return page(
    'Police contact log',
    `<h1>Police contact log — प्रहरी सम्पर्क अभिलेख</h1>
     <div class="sub">Exported ${esc(new Date().toLocaleString('en-GB'))}. Times recorded on the reporter's phone when each entry was made.</div>
     <table><tr><th>Time</th><th>How</th><th>Station / office</th><th>Officer</th><th>Reg. no.</th><th>What they said / did</th></tr>${rows}</table>`,
  );
}
