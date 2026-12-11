import { useEffect } from 'react';

import { EMPTY_REPORT, isStarted, type Report } from '@/lib/report';
import { KEYS, removeStored, useStored } from '@/lib/storage';

// Before multiple reports existed, the single report lived under KEYS.report. It keeps that key as id "legacy".
const LEGACY_ID = 'legacy';

export const reportKey = (id: string) => (id === LEGACY_ID ? KEYS.report : `${KEYS.report}:${id}`);

export function newReportId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Ids of all reports, newest first. `null` until loaded. */
export function useReportIds() {
  const [ids, setIds, idsReady] = useStored<string[] | null>(KEYS.reportIds, null);
  const [legacy, , legacyReady] = useStored<Report>(KEYS.report, EMPTY_REPORT);

  // First launch after the update: adopt the old single report.
  useEffect(() => {
    if (idsReady && legacyReady && ids === null) setIds(isStarted(legacy) ? [LEGACY_ID] : []);
  }, [ids, idsReady, legacy, legacyReady, setIds]);

  return [idsReady && legacyReady ? (ids ?? []) : null, setIds] as const;
}

/** Each report is stored under its own key, so photos don't pile into one oversized AsyncStorage entry. */
export function useReport(id: string) {
  return useStored<Report>(reportKey(id), EMPTY_REPORT);
}

export function deleteReport(id: string, setIds: (next: (prev: string[] | null) => string[]) => void) {
  setIds((prev) => (prev ?? []).filter((x) => x !== id));
  removeStored(reportKey(id), EMPTY_REPORT);
}
