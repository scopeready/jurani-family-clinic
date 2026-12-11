import { NextRequest, NextResponse } from 'next/server';
import { aiConfigured, chatTurn, EMERGENCY, EMERGENCY_REPLY, EMERGENCY_REPLY_ES } from '@/lib/assistant';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/** GET tells the page whether the AI assistant is switched on (otherwise it uses its built-in guided assistant). */
export async function GET() {
  return NextResponse.json({ ai: aiConfigured() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  if (!aiConfigured()) return NextResponse.json({ ai: false }, { status: 503 });
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m: any) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .slice(-16);
  if (!history.length || history[history.length - 1].role !== 'user') return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const lang = body.lang === 'es' ? 'es' : 'en';
  if (EMERGENCY.test(history[history.length - 1].content)) return NextResponse.json({ reply: lang === 'es' ? EMERGENCY_REPLY_ES : EMERGENCY_REPLY, actions: [] });
  try {
    const r = await chatTurn(history, lang);
    return NextResponse.json(r, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('chat failed', (e as Error).message); // never log message content (may contain health information)
    return NextResponse.json({ ai: false }, { status: 502 });
  }
}
