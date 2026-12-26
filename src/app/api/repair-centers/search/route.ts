import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const country = (searchParams.get('country') || '').trim();
  const city = (searchParams.get('city') || '').trim();
  const pin = (searchParams.get('pin') || '').trim();

  const supabase = await createClient();
  let q = supabase
    .from('repair_centers')
    .select('id, name, country, city, pin_code, address, phone, specialty, maps_url')
    .eq('is_active', true);

  if (country) q = q.ilike('country', `%${country}%`);
  if (city && pin) {
    q = q.or(`city.ilike.%${city}%,pin_code.ilike.%${pin}%`);
  } else if (city) {
    q = q.ilike('city', `%${city}%`);
  } else if (pin) {
    q = q.ilike('pin_code', `%${pin}%`);
  }

  const { data, error } = await q.order('name', { ascending: true }).limit(20);
  if (error) {
    return NextResponse.json({ centers: [] });
  }
  return NextResponse.json({ centers: data || [] });
}

