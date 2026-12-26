import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const centerSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(150),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  pin_code: z.string().trim().max(20).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  specialty: z.string().trim().max(160).optional().default(''),
  maps_url: z.string().trim().max(500).optional().default(''),
  is_active: z.boolean().optional().default(true),
});

async function requireAdminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Forbidden.' }, { status: 403 }) };
  }
  return { supabase };
}

export async function POST(request: Request) {
  const auth = await requireAdminClient();
  if (auth.error) return auth.error;

  const parsed = centerSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input.' }, { status: 400 });
  }

  const { id: _id, ...payload } = parsed.data;
  const { data, error } = await auth.supabase.from('repair_centers').insert(payload).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, center: data });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminClient();
  if (auth.error) return auth.error;

  const parsed = centerSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'Valid repair center ID and fields required.' }, { status: 400 });
  }

  const { id, ...payload } = parsed.data;
  const { data, error } = await auth.supabase
    .from('repair_centers')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, center: data });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminClient();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
  }

  const { error } = await auth.supabase.from('repair_centers').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

