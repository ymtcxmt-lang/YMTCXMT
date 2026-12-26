import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const FLAT_PROBLEM_FEE = 10;

const adminActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('deduct_10'),
    requestId: z.string().uuid(),
    note: z.string().trim().max(400).optional().default(''),
  }),
  z.object({
    action: z.literal('cancel'),
    requestId: z.string().uuid(),
    note: z.string().trim().max(600).optional().default('Request closed by admin.'),
  }),
  z.object({
    action: z.literal('quote'),
    requestId: z.string().uuid(),
    tokens: z.number().int().positive().max(1_000_000),
    note: z.string().trim().max(500).optional().default(''),
  }),
  z.object({
    action: z.literal('hardware_referred'),
    requestId: z.string().uuid(),
    repairCenterId: z.string().uuid().nullable().optional(),
    note: z.string().trim().min(3).max(600),
  }),
  z.object({
    action: z.literal('in_progress'),
    requestId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('complete'),
    requestId: z.string().uuid(),
    note: z.string().trim().max(600).optional().default(''),
  }),
]);

export async function POST(request: Request) {
  try {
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

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: admin access required.' }, { status: 403 });
    }

    const parsed = adminActionSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const d = parsed.data;

    // 1-click flat 10-coin deduction for a solved problem (prevents double-charge!)
    if (d.action === 'deduct_10') {
      const { data: reqRow, error: reqErr } = await supabase
        .from('service_requests')
        .select('id, user_id, title, status')
        .eq('id', d.requestId)
        .single();

      if (reqErr || !reqRow) {
        return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
      }
      if (reqRow.status === 'completed') {
        return NextResponse.json(
          { error: '10 coins have already been deducted for this request.' },
          { status: 409 }
        );
      }

      const reasonText =
        d.note || `Problem solved (10 coins deducted): ${reqRow.title.slice(0, 80)}`;

      const { error: adjErr } = await supabase.rpc('admin_adjust_tokens', {
        p_user_id: reqRow.user_id,
        p_delta: -FLAT_PROBLEM_FEE,
        p_reason: reasonText,
      });

      if (adjErr) {
        return NextResponse.json({ error: adjErr.message }, { status: 400 });
      }

      const { error: updErr } = await supabase
        .from('service_requests')
        .update({
          status: 'completed',
          held_tokens: 0,
          resolution_note: reasonText,
          updated_at: new Date().toISOString(),
        })
        .eq('id', d.requestId);

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }

      return NextResponse.json({ ok: true, deducted: FLAT_PROBLEM_FEE });
    }

    if (d.action === 'quote') {
      const { error } = await supabase
        .from('service_requests')
        .update({
          status: 'quoted',
          quoted_tokens: d.tokens,
          resolution_note: d.note,
          updated_at: new Date().toISOString(),
        })
        .eq('id', d.requestId)
        .in('status', ['submitted', 'quoted']);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (d.action === 'in_progress') {
      const { error } = await supabase
        .from('service_requests')
        .update({ status: 'in_progress', updated_at: new Date().toISOString() })
        .eq('id', d.requestId)
        .eq('status', 'accepted');
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (d.action === 'complete') {
      const { error } = await supabase.rpc('complete_request', {
        p_request_id: d.requestId,
        p_note: d.note,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (d.action === 'hardware_referred') {
      const { error } = await supabase.rpc('release_request_hold', {
        p_request_id: d.requestId,
        p_new_status: 'hardware_referred',
        p_reason: d.note,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      if (d.repairCenterId) {
        await supabase
          .from('service_requests')
          .update({ repair_center_id: d.repairCenterId })
          .eq('id', d.requestId);
      }
      return NextResponse.json({ ok: true });
    }

    const { error } = await supabase.rpc('release_request_hold', {
      p_request_id: d.requestId,
      p_new_status: 'cancelled',
      p_reason: d.note || 'Request closed by admin.',
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
