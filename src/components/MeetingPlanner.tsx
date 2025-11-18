"use client";

import { useEffect, useMemo, useState } from 'react';
import { convertFromBase, parseLocalDateTimeToUTC } from '@/lib/time';

export function MeetingPlanner({ zones }: { zones: string[] }) {
  const [baseZone, setBaseZone] = useState<string>(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [localDateTime, setLocalDateTime] = useState<string>(() => toLocalInputValue(new Date()));

  // Treat the input as local time; convert to UTC Date instant
  const baseInstant = useMemo(() => parseLocalDateTimeToUTC(localDateTime), [localDateTime]);

  function toZoneFormatted(zone: string) {
    return convertFromBase(baseInstant, zone).formatted;
  }

  useEffect(() => {
    // if base zone removed, fallback
    if (!zones.includes(baseZone)) setBaseZone(zones[0] || (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'));
  }, [zones, baseZone]);

  return (
    <div className="panel" style={{ display: 'grid', gap: 10 }}>
      <div className="row wrap" style={{ gap: 10 }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <label className="small">Pick a local date & time</label>
          <input
            className="input"
            type="datetime-local"
            value={localDateTime}
            onChange={e => setLocalDateTime(e.target.value)}
          />
        </div>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {zones.map(z => (
          <div key={z} className="row space-between">
            <div className="badge">{z}</div>
            <div style={{ fontWeight: 600 }}>{toZoneFormatted(z)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function toLocalInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
