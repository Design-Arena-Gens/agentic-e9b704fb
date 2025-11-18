"use client";

import { useEffect, useMemo, useState } from 'react';
import { getSupportedTimeZones } from '@/lib/time';
import { ZoneClock } from './ZoneClock';

type Item = { zone: string; label?: string };

const STORAGE_KEY = 'world-clock-zones-v1';

function useStoredZones() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
      else setItems(getDefault());
    } catch { setItems(getDefault()); }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
  }, [items]);
  return [items, setItems] as const;
}

function getDefault(): Item[] {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  return [
    { zone: tz, label: 'My Time' },
    { zone: 'UTC', label: 'UTC' }
  ];
}

export function ZoneList() {
  const [items, setItems] = useStoredZones();
  const [query, setQuery] = useState('');
  const options = useMemo(() => getSupportedTimeZones(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, '');
    if (!q) return options.slice(0, 50);
    return options.filter(z => z.toLowerCase().replace(/\s|_/g, '').includes(q));
  }, [query, options]);

  function addZone(zone: string) {
    if (!zone) return;
    if (items.some(i => i.zone === zone)) return;
    setItems([...items, { zone }]);
    setQuery('');
  }

  function remove(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function moveUp(index: number) {
    if (index === 0) return;
    const copy = [...items];
    const [it] = copy.splice(index, 1);
    copy.splice(index - 1, 0, it);
    setItems(copy);
  }

  function moveDown(index: number) {
    if (index === items.length - 1) return;
    const copy = [...items];
    const [it] = copy.splice(index, 1);
    copy.splice(index + 1, 0, it);
    setItems(copy);
  }

  function relabel(index: number, label: string) {
    const copy = [...items];
    copy[index] = { ...copy[index], label: label || undefined };
    setItems(copy);
  }

  return (
    <div className="panel" style={{ display: 'grid', gap: 12 }}>
      <div className="row wrap">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search time zones (e.g. Europe/Berlin)"
          className="input"
        />
        <select className="select" onChange={e => addZone(e.target.value)} value="">
          <option value="" disabled>Add from list?</option>
          {filtered.map(z => <option key={z} value={z}>{z}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {items.map((it, i) => (
          <div key={it.zone}>
            <div className="row" style={{ gap: 8, marginBottom: 6 }}>
              <input
                className="input"
                placeholder="Optional label (e.g., Team EU)"
                value={it.label || ''}
                onChange={e => relabel(i, e.target.value)}
              />
            </div>
            <ZoneClock
              zone={it.zone}
              label={it.label || it.zone}
              onRemove={() => remove(i)}
              onMoveUp={() => moveUp(i)}
              onMoveDown={() => moveDown(i)}
            />
          </div>
        ))}
        {items.length === 0 && (
          <div className="subtle">No zones added yet. Use the search above to add one.</div>
        )}
      </div>
    </div>
  );
}
