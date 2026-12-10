/**
 * GoHighLevel (LeadConnector API v2), server-side only.
 * The clinic does not use online self-scheduling: website, chat and text requests become a GHL contact
 * tagged "appointment-request" with a short note. A GHL workflow on that tag alerts the front office
 * (Hazell and Yvonne), who call or text the patient to confirm, and sends the 24-hour reminder once booked.
 *
 * Turn on by setting these in Vercel (never in the repo), only after the clinic's GHL sub-account has
 * the HIPAA add-on and a signed BAA:
 *   GHL_API_TOKEN    Private Integration token for the clinic's sub-account
 *   GHL_LOCATION_ID  The clinic's sub-account (location) ID
 * Verify request/response shapes against the current HighLevel API docs when connecting.
 */
const BASE = 'https://services.leadconnectorhq.com';

export function ghlConfigured() {
  return Boolean(process.env.GHL_API_TOKEN && process.env.GHL_LOCATION_ID);
}

async function ghl(path: string, init: RequestInit & { version?: string } = {}) {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.GHL_API_TOKEN}`, Version: init.version || '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`GHL ${path} ${res.status}`);
  return res.json();
}

export async function ghlAppointmentRequest(r: {
  firstName: string; lastName: string; phone: string; email?: string; tags: string[]; note: string;
}) {
  const c = await ghl('/contacts/upsert', {
    method: 'POST',
    body: JSON.stringify({ locationId: process.env.GHL_LOCATION_ID, firstName: r.firstName, lastName: r.lastName, phone: r.phone, email: r.email || undefined, source: 'Website appointment request', tags: r.tags }),
  });
  const id = c?.contact?.id;
  if (!id) throw new Error('Contact upsert failed');
  await ghl(`/contacts/${id}/notes`, { method: 'POST', body: JSON.stringify({ body: r.note }) });
  return { id: String(id) };
}
