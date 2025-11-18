"use client";

import { useEffect, useMemo, useState } from 'react';
import { getZonedNow } from '@/lib/time';

export function ZoneClock({ zone, label, onRemove, onMoveUp, onMoveDown }: {
  zone: string;
  label?: string;
  onRemove?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const data = useMemo(() => getZonedNow(zone), [zone, tick]);
  const offsetSign = data.offsetMinutes >= 0 ? '+' : '-';
  const offsetAbs = Math.abs(data.offsetMinutes);
  const offsetHours = Math.floor(offsetAbs / 60);
  const offsetMins = offsetAbs % 60;
  const offsetText = `UTC${offsetSign}${String(offsetHours).padStart(2, '0')}:${String(offsetMins).padStart(2, '0')}`;

  return (
    <div className="zoneRow panel">
      <div className="row wrap" style={{ gap: 8 }}>
        <div className="badge" title={zone}>{label || zone}</div>
        <div className="small">{offsetText}</div>
        {data.isDst && <div className="badge" title="Daylight saving time is active">DST</div>}
      </div>
      <div style={{ fontSize: 24, fontWeight: 600 }}>{data.formatted.split(' ')[1]}</div>
      <div className="subtle">{data.formatted.split(' ')[0]}</div>
      <div className="row" style={{ gap: 6, justifySelf: 'end' }}>
        {onMoveUp && <button className="button ghost" onClick={onMoveUp} aria-label="Move up">?</button>}
        {onMoveDown && <button className="button ghost" onClick={onMoveDown} aria-label="Move down">?</button>}
        {onRemove && <button className="button danger" onClick={onRemove}>Remove</button>}
      </div>
    </div>
  );
}
