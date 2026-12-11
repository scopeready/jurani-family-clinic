import { NextRequest, NextResponse } from 'next/server';
import { submitRequest } from '@/lib/request';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let b: any;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 }); }
  const r = await submitRequest({
    visit: String(b.visit || ''), patientStatus: b.patientStatus === 'returning' ? 'returning' : 'new',
    forWhom: b.forWhom === 'child' ? 'child' : b.forWhom === 'adult' ? 'adult' : undefined,
    provider: typeof b.provider === 'string' ? b.provider : undefined, insurance: typeof b.insurance === 'string' ? b.insurance : undefined,
    days: Array.isArray(b.days) ? b.days.map(String) : [], time: ['morning', 'afternoon'].includes(b.time) ? b.time : 'any', asap: b.asap === true,
    name: String(b.name || ''), phone: String(b.phone || ''), email: b.email ? String(b.email) : undefined,
    contactBy: b.contactBy === 'text' ? 'text' : 'call', smsConsent: b.smsConsent === true, lang: b.lang === 'es' ? 'es' : 'en',
  });
  return NextResponse.json(r, { status: r.ok ? 200 : 422, headers: { 'Cache-Control': 'no-store' } });
}
