import { NextRequest, NextResponse } from 'next/server';
import { getSupportedTimeZones, getZonedNow } from '@/lib/time';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const zonesParam = searchParams.get('zones');
    const supported = new Set(getSupportedTimeZones());
    const zones = (zonesParam ? zonesParam.split(',') : ['UTC']).map(z => z.trim()).filter(Boolean).filter(z => supported.has(z)).slice(0, 50);

    const now = zones.map(z => getZonedNow(z));
    return NextResponse.json({ now, serverTime: new Date().toISOString() });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unexpected error' }, { status: 500 });
  }
}
