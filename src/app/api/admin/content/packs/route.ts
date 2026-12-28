import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const packSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  tokens: z.number().int().positive().max(1_000_000),
  price_usd: z.number().positive(),
  price_inr: z.number().positive().nullable().optional(),
  price_inr_label: z.string().trim().max(40).optional().default(''),
  description: z.string().trim().max(260).optional().default(''),
  is_active: z.boolean().default(true),
});

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (prof?.role !== 'admin') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

  const parsed = packSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid pack.' }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const { error } = await supabase
    .from('token_packs')
    .update({ ...rest, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePath('/services');
  revalidatePath('/services/[slug]', 'page');
  revalidatePath('/dashboard/buy-tokens');
  revalidatePath('/admin/content');

  return NextResponse.json({ ok: true });
}

