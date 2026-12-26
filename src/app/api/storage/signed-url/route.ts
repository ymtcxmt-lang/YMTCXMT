import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  createPrivateSignedUrl,
  extractOwnerUserId,
  type PrivateBucket,
} from '@/lib/storage';

const ALLOWED_BUCKETS = new Set<PrivateBucket>(['payment-proofs', 'request-attachments']);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bucket = (searchParams.get('bucket') || '') as PrivateBucket;
  const path = searchParams.get('path') || '';

  if (!ALLOWED_BUCKETS.has(bucket) || !path || path.includes('..')) {
    return NextResponse.json({ error: 'Invalid file request.' }, { status: 400 });
  }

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

  const isAdmin = profile?.role === 'admin';
  const ownerFolder = extractOwnerUserId(path);

  // Strict server-side authorization: only uploader or admin can generate signed URL
  if (!isAdmin && ownerFolder !== user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  try {
    const signedUrl = await createPrivateSignedUrl(supabase, bucket, path, 300);
    if (!signedUrl) {
      return NextResponse.json({ error: 'Could not generate preview link.' }, { status: 404 });
    }
    return NextResponse.json({ signedUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Preview link error.' },
      { status: 500 }
    );
  }
}
