import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const reviewSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('approve'),
    paymentId: z.string().uuid(),
    tokens: z.number().int().positive().max(1_000_000),
  }),
  z.object({
    action: z.literal('reject'),
    paymentId: z.string().uuid(),
    reason: z.string().trim().min(3, 'Rejection reason is required (min 3 chars).').max(500),
  }),
]);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: admin access required.' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    if (parsed.data.action === 'approve') {
      const { data, error } = await supabase.rpc('approve_payment', {
        p_payment_id: parsed.data.paymentId,
        p_tokens: parsed.data.tokens,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
      return NextResponse.json({ ok: true, payment: data });
    } else {
      const { data, error } = await supabase.rpc('reject_payment', {
        p_payment_id: parsed.data.paymentId,
        p_reason: parsed.data.reason,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
      return NextResponse.json({ ok: true, payment: data });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

