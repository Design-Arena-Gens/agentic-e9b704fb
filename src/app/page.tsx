"use client";

import { useEffect, useMemo, useState } from 'react';
import { ZoneList } from '@/components/ZoneList';
import { MeetingPlanner } from '@/components/MeetingPlanner';

const STORAGE_KEY = 'world-clock-zones-v1';

type Item = { zone: string; label?: string };

export default function HomePage() {
  const [zones, setZones] = useState<string[]>([]);

  useEffect(() => {
    function sync() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const items: Item[] = raw ? JSON.parse(raw) : [];
        setZones(items.map(i => i.zone));
      } catch {
        setZones([]);
      }
    }
    sync();
    const id = setInterval(sync, 1000);
    return () => clearInterval(id);
  }, []);

  const embedUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://agentic-e9b704fb.vercel.app';
    const q = zones.length ? `?zones=${encodeURIComponent(zones.join(','))}` : '';
    return `${base}/embed${q}`;
  }, [zones]);

  function copy(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="title">World Clock</div>
          <div className="subtle">Manage multiple time zones, plan meetings, and embed anywhere.</div>
        </div>
        <a className="button ghost" href="/embed" target="_blank" rel="noreferrer">Open Embed</a>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <div style={{ display: 'grid', gap: 16 }}>
          <ZoneList />
        </div>
        <div style={{ display: 'grid', gap: 16 }}>
          <SharePanel embedUrl={embedUrl} onCopy={copy} />
          <MeetingPlanner zones={zones.length ? zones : [Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 'UTC']} />
        </div>
      </div>
    </div>
  );
}

function SharePanel({ embedUrl, onCopy }: { embedUrl: string; onCopy: (t: string) => void }) {
  const snippet = `<iframe src=\"${embedUrl}\" style=\"width:100%;height:420px;border:0;border-radius:12px\" allowtransparency></iframe>`;
  return (
    <div className="panel" style={{ display: 'grid', gap: 10 }}>
      <div style={{ fontWeight: 600 }}>Embed & Share</div>
      <div className="small">Use this URL anywhere that supports iframes or embeds.</div>
      <div className="row">
        <input className="input" readOnly value={embedUrl} />
        <button className="button" onClick={() => onCopy(embedUrl)}>Copy</button>
      </div>
      <div className="small">Or copy the iframe snippet:</div>
      <div className="row">
        <input className="input" readOnly value={snippet} />
        <button className="button" onClick={() => onCopy(snippet)}>Copy</button>
      </div>
    </div>
  );
}
