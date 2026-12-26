import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: 'Invalid request ID.' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data: reqRow, error: fetchErr } = await supabase
      .from('service_requests')
      .select('id, user_id, status')
      .eq('id', id)
      .maybeSingle();

    if (fetchErr || !reqRow) {
      return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
    }

    if (reqRow.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const closedStatuses = new Set(['completed', 'cancelled', 'rejected', 'hardware_referred']);
    if (closedStatuses.has(reqRow.status)) {
      return NextResponse.json({
        ok: true,
        status: reqRow.status,
        alreadyClosed: true,
      });
    }

    if (reqRow.status !== 'submitted' && reqRow.status !== 'quoted') {
      return NextResponse.json(
        {
          error: 'This request cannot be closed in its current status.',
          currentStatus: reqRow.status,
        },
        { status: 409 }
      );
    }

    const { error: updErr } = await supabase
      .from('service_requests')
      .update({
        status: 'cancelled',
        resolution_note: 'Closed by user.',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .in('status', ['submitted', 'quoted']);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, status: 'cancelled' });
  } catch {
    return NextResponse.json({ error: 'Could not close request.' }, { status: 500 });
  }
}

