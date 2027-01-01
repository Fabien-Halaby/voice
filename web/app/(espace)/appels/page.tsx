'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Call } from '@/lib/types';
import { formatDate, formatDuration, SENTIMENTS } from '@/lib/format';
import { Icon } from '@/components/Icon';
import { Spinner } from '@/components/Spinner';

type Filter = 'tous' | 'voice' | 'chat' | 'rappel';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'tous', label: 'Tous' },
  { key: 'voice', label: 'Appels vocaux' },
  { key: 'chat', label: 'Discussions écrites' },
  { key: 'rappel', label: 'À rappeler' },
];

export default function CallsPage() {
  return <Suspense fallback={<Spinner />}><CallsList /></Suspense>;
}

function CallsList() {
  const params = useSearchParams();
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>(params.get('canal') === 'chat' ? 'chat' : 'tous');

  useEffect(() => {
    api.calls()
      .then(d => { setCalls(d.calls || []); setError(null); })
      .catch(e => setError(e?.message || 'Chargement impossible'))
      .finally(() => setLoading(false));
  }, []);

  const shown = useMemo(() => calls.filter(c => {
    if (filter === 'voice') return (c.channel || 'voice') === 'voice';
    if (filter === 'chat') return c.channel === 'chat';
    if (filter === 'rappel') return c.was_escalated;
    return true;
  }), [calls, filter]);

  if (loading) return <Spinner />;

  return (
    <>
      <h1 className="page-title">Appels et discussions</h1>
      <p className="page-sub">{calls.length} échange{calls.length > 1 ? 's' : ''} avec vos clients</p>

      {error && <div className="error-box"><Icon name="warning" size={16} />{error}</div>}

      <div className="toolbar">
        {FILTERS.map(f => (
          <button key={f.key} className={`chip ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card-flat empty">Aucun échange dans cette liste</div>
      ) : shown.map(c => {
        const sent = c.sentiment ? SENTIMENTS[c.sentiment] : null;
        const isChat = c.channel === 'chat';
        return (
          <Link key={c.id} href={`/appels/${c.id}`} className="row">
            <div className="row-bar" style={{ background: sent?.color || 'var(--border)' }} />
            <div className="icon-box" style={{ background: 'color-mix(in srgb, var(--blue) 12%, transparent)', color: isChat ? 'var(--indigo)' : 'var(--blue)' }}>
              <Icon name={isChat ? 'chat' : 'phone'} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {c.main_topic || (isChat ? 'Discussion sans sujet' : 'Appel sans sujet')}
              </div>
              <div className="row-meta">{formatDate(c.started_at)} · {formatDuration(c.duration_sec)}</div>
            </div>
            {isChat && <span className="pill" style={{ color: 'var(--indigo)' }}>Écrit</span>}
            {c.was_escalated && <span className="pill" style={{ color: 'var(--orange)' }}>À rappeler</span>}
            {sent && <span className="pill" style={{ color: sent.color }}><span className="pill-dot" />{sent.label}</span>}
          </Link>
        );
      })}
    </>
  );
}
