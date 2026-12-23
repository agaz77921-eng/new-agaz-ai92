export type SubscriptionPlanCode = 'FREE' | 'BASIC' | 'PRO';

const STORAGE_KEY = 'fittgenz_ai_photo_scans';

interface DailyScanRecord {
  date: string; // YYYY-MM-DD in local time
  count: number;
}

export function getLocalCalendarDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getScanLimitForPlan(plan?: SubscriptionPlanCode): number {
  if (plan === 'PRO') return Infinity;
  if (plan === 'BASIC') return 10;
  return 3;
}

export function getScanCountToday(): number {
  const today = getLocalCalendarDateKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as DailyScanRecord;
    if (parsed && parsed.date === today && typeof parsed.count === 'number' && parsed.count >= 0) {
      return parsed.count;
    }
  } catch {
    // ignore corrupted storage
  }
  return 0;
}

export function incrementScanCountToday(): number {
  const today = getLocalCalendarDateKey();
  const current = getScanCountToday();
  const next = current + 1;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, count: next }));
  } catch {
    // ignore storage write failures
  }
  return next;
}

export function canRunPhotoScan(plan?: SubscriptionPlanCode): boolean {
  const limit = getScanLimitForPlan(plan);
  if (limit === Infinity) return true;
  return getScanCountToday() < limit;
}
