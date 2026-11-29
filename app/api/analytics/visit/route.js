import { createServerSupabaseClient } from '@/lib/supabase/server';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request) {
  try {
    const body = await request.json();
    const visitorId = String(body?.visitorId || '');
    const path = String(body?.path || '');
    if (!UUID.test(visitorId) || !path.startsWith('/') || path.length > 500 || path.startsWith('/admin') || path.startsWith('/api/')) {
      return Response.json({ ok: false }, { status: 400 });
    }
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from('site_visits').insert({ visitor_id: visitorId, path });
    if (error) return Response.json({ ok: false }, { status: 503 });
    return Response.json({ ok: true }, { status: 202 });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
