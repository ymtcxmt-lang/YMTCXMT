import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { deletePrivateFile, uploadPrivateFile } from '@/lib/storage';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['application/pdf', 'pdf'],
  ['text/plain', 'txt'],
]);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    const { data: prof } = await supabase
      .from('profiles')
      .select('role, token_balance')
      .eq('id', user.id)
      .single();

    if (prof?.role !== 'admin' && (prof?.token_balance ?? 0) <= 0) {
      return NextResponse.json(
        {
          error: 'Your wallet has 0 tokens. Please buy tokens to submit a request and use live chat.',
          needsTokens: true,
        },
        { status: 403 }
      );
    }

    const rl = checkRateLimit(`req:${user.id}`, 8, 60_000);
    if (!rl.ok) {
      return NextResponse.json(
        { error: `Too many requests. Please wait ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const form = await request.formData();
    const description = String(form.get('description') || '').trim();
    const providedTitle = String(form.get('title') || '').trim();
    const file = form.get('attachment');

    if (description.length < 5 || description.length > 4000) {
      return NextResponse.json(
        { error: 'Please describe your problem (at least 5 characters).' },
        { status: 400 }
      );
    }

    // Auto-derive a concise title from description when form only asks for Description + Attachment
    const autoTitle =
      providedTitle ||
      (description.replace(/\s+/g, ' ').slice(0, 64) + (description.length > 64 ? '…' : ''));

    let attachmentPath: string | null = null;
    if (file instanceof File && file.size > 0) {
      const ext = ALLOWED_MIME.get(file.type);
      if (!ext) {
        return NextResponse.json(
          { error: 'Allowed attachments: JPG, PNG, WebP, PDF, or TXT.' },
          { status: 400 }
        );
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: 'Attachment must be 5 MB or smaller.' }, { status: 400 });
      }
      const relativeKey = `${user.id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      try {
        const uploaded = await uploadPrivateFile(
          supabase,
          'request-attachments',
          relativeKey,
          await file.arrayBuffer(),
          file.type
        );
        attachmentPath = uploaded.storedPath;
      } catch (uploadErr) {
        return NextResponse.json(
          { error: `Attachment upload failed: ${uploadErr instanceof Error ? uploadErr.message : 'Storage error'}` },
          { status: 500 }
        );
      }
    }

    const { data, error } = await supabase
      .from('service_requests')
      .insert({
        user_id: user.id,
        product_topic: '',
        title: autoTitle,
        description,
        country: '',
        city: '',
        pin_code: '',
        attachment_path: attachmentPath,
        status: 'submitted',
        held_tokens: 0,
      })
      .select('id')
      .single();

    if (error) {
      if (attachmentPath) {
        await deletePrivateFile(supabase, 'request-attachments', attachmentPath);
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, id: data.id });
  } catch {
    return NextResponse.json({ error: 'Could not submit request.' }, { status: 500 });
  }
}
