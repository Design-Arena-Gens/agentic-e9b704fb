"use client";

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { ZoneClock } from '@/components/ZoneClock';
import { getSupportedTimeZones } from '@/lib/time';

export default function EmbedPage() {
  const sp = useSearchParams();
  const zones = useMemo(() => {
    const raw = sp.get('zones');
    if (!raw) return getDefault();
    const arr = decodeURIComponent(raw).split(',').map(s => s.trim()).filter(Boolean);
    const supported = new Set(getSupportedTimeZones());
    return arr.filter(z => supported.has(z)).slice(0, 24);
  }, [sp]);

  return (
    <div style={{ padding: 12, background: 'transparent' }}>
      <div style={{ display: 'grid', gap: 10 }}>
        {zones.map(z => (
          <ZoneClock key={z} zone={z} label={z} />
        ))}
        {zones.length === 0 && <div style={{ color: '#a7b4d6' }}>Add zones via the main app and copy the embed link.</div>}
      </div>
    </div>
  );
}

function getDefault() {
  return [Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 'UTC'];
}
