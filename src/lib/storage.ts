import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { SupabaseClient } from '@supabase/supabase-js';

export type PrivateBucket = 'payment-proofs' | 'request-attachments';

export function isImageKitConfigured(): boolean {
  return Boolean(
    process.env.IMAGEKIT_PRIVATE_KEY &&
      process.env.IMAGEKIT_URL_ENDPOINT
  );
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME
  );
}

function getR2Client(): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

function getImageKitAuthHeader(): string {
  return `Basic ${btoa(`${process.env.IMAGEKIT_PRIVATE_KEY!}:`)}`;
}

async function hmacSha1Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function parseImageKitStoredPath(storedPath: string): { fileId: string; filePath: string } | null {
  if (!storedPath.startsWith('ik:')) return null;
  const rest = storedPath.slice(3);
  const sep = rest.indexOf(':');
  if (sep <= 0) return null;
  const fileId = rest.slice(0, sep);
  const filePath = rest.slice(sep + 1);
  if (!fileId || !filePath) return null;
  return { fileId, filePath };
}

/**
 * Uploads a private file to:
 * 1) ImageKit (recommended — no card required, 3 GB storage + 20 GB/mo bandwidth, private signed URLs)
 * 2) Cloudflare R2 (optional if R2 env keys are configured)
 * 3) Supabase private Storage (automatic fallback)
 */
export async function uploadPrivateFile(
  supabase: SupabaseClient,
  bucket: PrivateBucket,
  relativeKey: string,
  bytes: ArrayBuffer,
  contentType: string
): Promise<{ storedPath: string; provider: 'imagekit' | 'r2' | 'supabase' }> {
  if (isImageKitConfigured()) {
    const slashIdx = relativeKey.lastIndexOf('/');
    const ownerFolder = slashIdx >= 0 ? relativeKey.slice(0, slashIdx) : '';
    const fileName = slashIdx >= 0 ? relativeKey.slice(slashIdx + 1) : relativeKey;
    const folder = ownerFolder ? `/${bucket}/${ownerFolder}` : `/${bucket}`;

    const form = new FormData();
    form.append('file', new Blob([bytes], { type: contentType }), fileName);
    form.append('fileName', fileName);
    form.append('folder', folder);
    form.append('isPrivateFile', 'true');
    form.append('useUniqueFileName', 'false');

    const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      headers: { Authorization: getImageKitAuthHeader() },
      body: form,
    });

    const data = (await res.json().catch(() => ({}))) as {
      fileId?: string;
      filePath?: string;
      message?: string;
    };

    if (!res.ok || !data.fileId || !data.filePath) {
      throw new Error(data.message || `ImageKit upload failed (${res.status}).`);
    }

    return { storedPath: `ik:${data.fileId}:${data.filePath}`, provider: 'imagekit' };
  }

  if (isR2Configured()) {
    const objectKey = `${bucket}/${relativeKey}`;
    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: objectKey,
        Body: new Uint8Array(bytes),
        ContentType: contentType,
      })
    );
    return { storedPath: `r2:${objectKey}`, provider: 'r2' };
  }

  const { error } = await supabase.storage
    .from(bucket)
    .upload(relativeKey, bytes, { contentType, upsert: false });

  if (error) {
    throw new Error(error.message);
  }
  return { storedPath: relativeKey, provider: 'supabase' };
}

/**
 * Deletes an uploaded private file (used for rollback if DB insert fails).
 */
export async function deletePrivateFile(
  supabase: SupabaseClient,
  bucket: PrivateBucket,
  storedPath: string
): Promise<void> {
  const ik = parseImageKitStoredPath(storedPath);
  if (ik && isImageKitConfigured()) {
    await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(ik.fileId)}`, {
      method: 'DELETE',
      headers: { Authorization: getImageKitAuthHeader() },
    }).catch(() => {});
    return;
  }

  if (storedPath.startsWith('r2:') && isR2Configured()) {
    const objectKey = storedPath.slice(3);
    const client = getR2Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: objectKey,
      })
    );
    return;
  }

  await supabase.storage.from(bucket).remove([storedPath]);
}

/**
 * Extracts the owner user ID folder from:
 * - "ik:<fileId>:/<bucket>/<uid>/<file>"
 * - "r2:<bucket>/<uid>/<file>"
 * - "<uid>/<file>"
 */
export function extractOwnerUserId(storedPath: string): string {
  const ik = parseImageKitStoredPath(storedPath);
  if (ik) {
    const parts = ik.filePath.replace(/^\/+/, '').split('/');
    return parts[1] || '';
  }
  if (storedPath.startsWith('r2:')) {
    const parts = storedPath.slice(3).split('/');
    return parts[1] || '';
  }
  return storedPath.split('/')[0] || '';
}

/**
 * Generates a short-lived private signed URL from ImageKit, Cloudflare R2, or Supabase Storage.
 */
export async function createPrivateSignedUrl(
  supabase: SupabaseClient,
  bucket: PrivateBucket,
  storedPath: string,
  expiresInSeconds = 300
): Promise<string | null> {
  const ik = parseImageKitStoredPath(storedPath);
  if (ik) {
    if (!isImageKitConfigured()) {
      throw new Error('ImageKit credentials are not configured on the server.');
    }
    const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT!.replace(/\/+$/, '') + '/';
    const encodedRelativePath = ik.filePath
      .replace(/^\/+/, '')
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');

    const expiryTimestamp = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const signature = await hmacSha1Hex(
      process.env.IMAGEKIT_PRIVATE_KEY!,
      `${encodedRelativePath}${expiryTimestamp}`
    );

    return `${urlEndpoint}${encodedRelativePath}?ik-t=${expiryTimestamp}&ik-s=${signature}`;
  }

  if (storedPath.startsWith('r2:')) {
    if (!isR2Configured()) {
      throw new Error('Cloudflare R2 credentials are not configured on the server.');
    }
    const objectKey = storedPath.slice(3);
    const client = getR2Client();
    return getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: objectKey,
      }),
      { expiresIn: expiresInSeconds }
    );
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storedPath, expiresInSeconds);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/**
 * Uploads a public blog image (cover or inline article media) to:
 * 1) ImageKit (public CDN with auto WebP/AVIF & max-width 1600px optimization)
 * 2) Supabase public-media bucket (automatic fallback if ImageKit is not configured)
 */
export async function uploadPublicImage(
  supabase: SupabaseClient,
  folder: string,
  fileName: string,
  bytes: ArrayBuffer,
  contentType: string
): Promise<{ url: string; provider: 'imagekit' | 'supabase' }> {
  if (isImageKitConfigured()) {
    const cleanFolder = '/' + folder.replace(/^\/+|\/+$/g, '');
    const form = new FormData();
    form.append('file', new Blob([bytes], { type: contentType }), fileName);
    form.append('fileName', fileName);
    form.append('folder', cleanFolder);
    form.append('isPrivateFile', 'false');
    form.append('useUniqueFileName', 'false');

    const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      headers: { Authorization: getImageKitAuthHeader() },
      body: form,
    });

    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      message?: string;
    };

    if (!res.ok || !data.url) {
      throw new Error(data.message || `ImageKit upload failed (${res.status}).`);
    }

    const optimizedUrl = data.url.includes('?')
      ? data.url
      : `${data.url}?tr=w-1600,c-at_max,f-auto,q-82`;

    return { url: optimizedUrl, provider: 'imagekit' };
  }

  const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
  const path = cleanFolder ? `${cleanFolder}/${fileName}` : fileName;
  const { error: uploadErr } = await supabase.storage
    .from('public-media')
    .upload(path, bytes, {
      contentType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(uploadErr.message);
  }

  const { data } = supabase.storage.from('public-media').getPublicUrl(path);
  return { url: data.publicUrl, provider: 'supabase' };
}
