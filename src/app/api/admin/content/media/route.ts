import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { uploadPublicImage } from '@/lib/storage';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Please select an image file.' }, { status: 400 });
    }
    const ext = ALLOWED_MIME.get(file.type);
    if (!ext) {
      return NextResponse.json({ error: 'Only JPG, PNG, or WebP images allowed.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 400 });
    }

    const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const bytes = await file.arrayBuffer();
    const { url, provider } = await uploadPublicImage(supabase, 'blog', fileName, bytes, file.type);

    return NextResponse.json({ ok: true, url, provider });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      { status: 500 }
    );
  }
}

