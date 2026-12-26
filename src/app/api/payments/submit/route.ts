import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { normalizeTxId } from '@/lib/validation';
import { checkRateLimit } from '@/lib/rate-limit';
import { deletePrivateFile, uploadPrivateFile } from '@/lib/storage';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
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

    if (!user) {
      return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    const rl = checkRateLimit(`pay:${user.id}`, 6, 60_000);
    if (!rl.ok) {
      return NextResponse.json(
        { error: `Too many submissions. Please wait ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const form = await request.formData();
    const packId = String(form.get('packId') || '').trim();
    const currency = String(form.get('currency') || '').trim().toUpperCase();
    const amountRaw = String(form.get('amountPaid') || '').trim();
    const txIdRaw = String(form.get('txId') || '').trim();
    const file = form.get('screenshot');

    if (currency !== 'INR' && currency !== 'USD') {
      return NextResponse.json({ error: 'Invalid currency.' }, { status: 400 });
    }

    const amountPaid = Number(amountRaw);
    if (!Number.isFinite(amountPaid) || amountPaid <= 0 || amountPaid > 1_000_000) {
      return NextResponse.json({ error: 'Enter a valid payment amount.' }, { status: 400 });
    }

    const txNormalized = normalizeTxId(txIdRaw);
    if (txNormalized.length < 4 || txNormalized.length > 100) {
      return NextResponse.json(
        { error: 'Transaction ID / UTR must be between 4 and 100 characters.' },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Please upload a payment screenshot.' }, { status: 400 });
    }

    const ext = ALLOWED_MIME.get(file.type);
    if (!ext) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, or WebP screenshots are allowed.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Screenshot must be 5 MB or smaller.' },
        { status: 400 }
      );
    }

    // Check duplicate tx_id cleanly before uploading file
    const { data: existing } = await supabase
      .from('payment_requests')
      .select('id')
      .eq('tx_id_normalized', txNormalized)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'This Transaction ID / UTR has already been submitted.' },
        { status: 409 }
      );
    }

    const relativeKey = `${user.id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const bytes = await file.arrayBuffer();

    let storedPath = '';
    try {
      const uploaded = await uploadPrivateFile(supabase, 'payment-proofs', relativeKey, bytes, file.type);
      storedPath = uploaded.storedPath;
    } catch (uploadErr) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadErr instanceof Error ? uploadErr.message : 'Storage error'}` },
        { status: 500 }
      );
    }

    const { error: insertErr } = await supabase.from('payment_requests').insert({
      user_id: user.id,
      pack_id: packId || null,
      currency,
      amount_paid: amountPaid,
      tx_id_raw: txIdRaw,
      tx_id_normalized: txNormalized,
      screenshot_path: storedPath,
      status: 'pending',
    });

    if (insertErr) {
      await deletePrivateFile(supabase, 'payment-proofs', storedPath);
      if (insertErr.code === '23505') {
        return NextResponse.json(
          { error: 'This Transaction ID / UTR has already been submitted.' },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not process payment proof.' }, { status: 500 });
  }
}

