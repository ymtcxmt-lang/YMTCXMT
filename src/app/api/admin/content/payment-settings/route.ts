import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const settingsSchema = z.object({
  region: z.enum(['IN', 'GLOBAL']),
  upi_id: z.string().trim().max(120).optional().default(''),
  bank_account_name: z.string().trim().max(140).optional().default(''),
  bank_account_number: z.string().trim().max(120).optional().default(''),
  bank_ifsc_swift: z.string().trim().max(60).optional().default(''),
  paypal_email: z.string().trim().max(160).optional().default(''),
  instructions: z.string().trim().max(600).optional().default(''),
});

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (prof?.role !== 'admin') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' }, { status: 400 });
  }

  const { region, ...rest } = parsed.data;
  const { error } = await supabase
    .from('payment_settings')
    .update({ ...rest, updated_at: new Date().toISOString() })
    .eq('region', region);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

