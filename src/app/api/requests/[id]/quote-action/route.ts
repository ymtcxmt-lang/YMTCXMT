import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const actionSchema = z.object({
  action: z.enum(['accept', 'reject']),
});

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

    const parsed = actionSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
    }

    if (parsed.data.action === 'accept') {
      const { data, error } = await supabase.rpc('accept_quote', { p_request_id: id });
      if (error) {
        const isLowBalance = error.message.toLowerCase().includes('insufficient');
        return NextResponse.json(
          { error: error.message, lowBalance: isLowBalance },
          { status: isLowBalance ? 402 : 400 }
        );
      }
      return NextResponse.json({ ok: true, request: data });
    }

    // Reject quote (owner only, RLS enforced)
    const { error } = await supabase
      .from('service_requests')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id)
      .eq('status', 'quoted');

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

