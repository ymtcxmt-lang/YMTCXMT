import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const rateSchema = z.object({
  sharesPerDollar: z.number().int().min(1).max(10_000),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  const { data: prof } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (prof?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = rateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Enter a valid whole number between 1 and 10,000.' },
      { status: 400 }
    );
  }

  const { sharesPerDollar } = parsed.data;

  const { data: existingPacks, error: fetchError } = await supabase
    .from('token_packs')
    .select('id, price_usd')
    .order('sort_order', { ascending: true });

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 400 });
  }
  if (!existingPacks || existingPacks.length === 0) {
    return NextResponse.json(
      { error: 'No share packs found. Seed token_packs first.' },
      { status: 404 }
    );
  }

  const now = new Date().toISOString();
  for (const row of existingPacks) {
    const newTokens = Math.max(1, Math.round(Number(row.price_usd) * sharesPerDollar));
    if (newTokens > 1_000_000) {
      return NextResponse.json(
        { error: `Rate too high for $${row.price_usd} pack (exceeds 1,000,000 shares).` },
        { status: 400 }
      );
    }
    const { error: updateErr } = await supabase
      .from('token_packs')
      .update({ tokens: newTokens, updated_at: now })
      .eq('id', row.id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }
  }

  const { data: updatedPacks, error: reloadErr } = await supabase
    .from('token_packs')
    .select('id, name, tokens, price_usd, price_inr, price_inr_label, description, is_active')
    .order('sort_order', { ascending: true });

  if (reloadErr) {
    return NextResponse.json({ error: reloadErr.message }, { status: 400 });
  }

  revalidatePath('/services');
  revalidatePath('/services/[slug]', 'page');
  revalidatePath('/dashboard/buy-tokens');
  revalidatePath('/admin/content');

  return NextResponse.json({
    ok: true,
    sharesPerDollar,
    packs: updatedPacks || [],
  });
}

