import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const adjustSchema = z.object({
  userId: z.string().uuid(),
  delta: z
    .number()
    .int('Tokens must be a whole number.')
    .refine((n) => n !== 0, 'Adjustment cannot be zero.')
    .refine((n) => Math.abs(n) <= 1_000_000, 'Adjustment out of allowed range.'),
  reason: z.string().trim().min(3, 'A clear reason is required.').max(400),
});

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
    const parsed = adjustSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc('admin_adjust_tokens', {
      p_user_id: parsed.data.userId,
      p_delta: parsed.data.delta,
      p_reason: parsed.data.reason,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, profile: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

