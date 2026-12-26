import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Coins, Lock } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { RequestThreadClient } from '@/components/requests/RequestThreadClient';
import { requireUser } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Request Details', robots: { index: false, follow: false } };

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, profile } = await requireUser();

  const { data: req } = await supabase
    .from('service_requests')
    .select(`
      id, user_id, title, product_topic, description, status, country, city, pin_code,
      quoted_tokens, held_tokens, resolution_note, attachment_path,
      owner_profile:user_id (full_name),
      repair_centers:repair_center_id (name, city, country, pin_code, address, phone, maps_url)
    `)
    .eq('id', id)
    .maybeSingle();

  if (!req || (req.user_id !== user.id && profile?.role !== 'admin')) {
    notFound();
  }

  const { data: msgs } = await supabase
    .from('request_messages')
    .select('id, sender_id, body, created_at, profiles:sender_id (full_name, role)')
    .eq('request_id', id)
    .order('created_at', { ascending: true });

  const rc = Array.isArray(req.repair_centers) ? req.repair_centers[0] : req.repair_centers;
  const ownerProf = Array.isArray(req.owner_profile) ? req.owner_profile[0] : req.owner_profile;
  const isViewerAdmin = profile?.role === 'admin' && req.user_id !== user.id;
  const userBalance = profile?.token_balance ?? 0;
  const chatLocked = profile?.role !== 'admin' && userBalance <= 0;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container max-w-4xl">
          <Link
            href={isViewerAdmin ? '/admin/requests' : '/dashboard/requests'}
            className="mb-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--blue-600)]"
          >
            <ArrowLeft size={16} /> Back to Requests
          </Link>

          {chatLocked ? (
            <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-xs sm:p-10">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Lock size={22} />
              </div>
              <h1 className="m-0 mb-2 text-2xl font-extrabold text-[var(--navy-950)]">
                Chat Locked — 0 Tokens
              </h1>
              <p className="mx-auto m-0 mb-6 max-w-md text-sm text-[var(--muted)]">
                Your wallet balance is <strong className="font-mono text-[var(--navy-950)]">0 tokens</strong>.
                Please buy tokens to unlock and use live chat support.
              </p>
              <Link href="/dashboard/buy-tokens" className="btn btn-primary">
                <Coins size={16} /> Buy Tokens
              </Link>
            </div>
          ) : (
            <RequestThreadClient
              requestId={req.id}
              requestOwnerId={req.user_id}
              ownerName={ownerProf?.full_name || 'User'}
              isViewerAdmin={isViewerAdmin}
              title={req.title}
              productTopic={req.product_topic}
              description={req.description}
              status={req.status}
              city={req.city}
              pinCode={req.pin_code}
              country={req.country}
              quotedTokens={req.quoted_tokens}
              heldTokens={req.held_tokens}
              resolutionNote={req.resolution_note}
              attachmentPath={req.attachment_path}
              repairCenter={rc || null}
              userBalance={userBalance}
              currentUserId={user.id}
              initialMessages={(msgs as unknown as Parameters<typeof RequestThreadClient>[0]['initialMessages']) || []}
            />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

