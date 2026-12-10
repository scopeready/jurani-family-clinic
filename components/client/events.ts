'use client';
export type ReqOpts = { visit?: string; provider?: string; patientStatus?: 'new' | 'returning'; step?: number };
export const openRequest = (o: ReqOpts = {}) => window.dispatchEvent(new CustomEvent('jc:request', { detail: o }));
export const openChat = () => window.dispatchEvent(new CustomEvent('jc:chat'));
export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};

/** The next n clinic weekdays (Las Vegas time) as labels like "Thu, Dec 10", with "Today" / "Tomorrow". */
export function nextClinicDays(n = 8, openDays = [1, 2, 3, 4, 5]) {
  const tz = 'America/Los_Angeles';
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: tz }));
  const out: { key: string; short: string; label: string }[] = [];
  for (let i = 0; out.length < n && i < 21; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    if (!openDays.includes(d.getDay())) continue;
    const label = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const short = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    out.push({ key: label, short, label });
  }
  return out;
}
