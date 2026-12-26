import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const msgSchema = z.object({
  body: z.string().trim().min(1, 'Message cannot be empty.').max(2500),
});

export async function GET(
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

    // RLS verifies viewer is request owner OR admin
    const [{ data, error }, { data: reqRow }] = await Promise.all([
      supabase
        .from('request_messages')
        .select('id, sender_id, body, created_at, profiles:sender_id (full_name, role)')
        .eq('request_id', id)
        .order('created_at', { ascending: true }),
      supabase
        .from('service_requests')
        .select('status')
        .eq('id', id)
        .maybeSingle(),
    ]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json({ messages: data || [], status: reqRow?.status || null });
  } catch {
    return NextResponse.json({ error: 'Could not load messages.' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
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

    const { data: prof } = await supabase
      .from('profiles')
      .select('role, token_balance')
      .eq('id', user.id)
      .single();

    if (prof?.role !== 'admin' && (prof?.token_balance ?? 0) <= 0) {
      return NextResponse.json(
        {
          error: 'Your wallet has 0 shares. Please buy shares to use live chat.',
          needsTokens: true,
        },
        { status: 403 }
      );
    }

    const parsed = msgSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid message.' },
        { status: 400 }
      );
    }

    // RLS verifies sender is request owner OR admin
    const { data, error } = await supabase
      .from('request_messages')
      .insert({
        request_id: id,
        sender_id: user.id,
        body: parsed.data.body,
      })
      .select('id, body, sender_id, created_at')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json({ ok: true, message: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

