'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Call } from '@/lib/types';
import { formatDate, formatDuration, SENTIMENTS } from '@/lib/format';
import { Icon } from '@/components/Icon';
import { Spinner } from '@/components/Spinner';

export default function CallDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.call(id)
      .then(c => { if (alive) setCall(c); })
      .catch(e => { if (alive) setError(e?.message || 'Appel introuvable'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  if (loading) return <Spinner />;

  const back = (
    <Link href="/appels" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
      <Icon name="back" size={14} /> Retour
    </Link>
  );

  if (!call) {
    return <>{back}<div className="error-box"><Icon name="warning" size={16} />{error || 'Appel introuvable'}</div></>;
  }

  const isChat = call.channel === 'chat';
  const sent = call.sentiment ? SENTIMENTS[call.sentiment] : null;

  return (
    <>
      {back}
      <h1 className="page-title">{isChat ? 'Discussion écrite' : 'Appel vocal'}</h1>
      <p className="page-sub">{call.main_topic || 'Sans sujet'}</p>

      {call.was_escalated && (
        <div className="row" style={{ borderColor: 'var(--orange)', marginBottom: 16 }}>
          <div className="icon-box" style={{ background: 'color-mix(in srgb, var(--orange) 15%, transparent)', color: 'var(--orange)' }}>
            <Icon name="phone" />
          </div>
          <div className="row-title" style={{ color: 'var(--orange)' }}>Le client souhaite parler à une personne : rappelez-le.</div>
        </div>
      )}

      <div className="grid grid-4">
        <Info icon="calendar" label="Date" value={formatDate(call.started_at, true)} />
        <Info icon="clock" label="Durée" value={formatDuration(call.duration_sec)} />
        <Info icon={isChat ? 'chat' : 'phone'} label="Canal" value={isChat ? 'Écrit' : 'Voix'} />
        <Info icon="trend" label="Humeur" value={sent?.label || 'Non analysée'} color={sent?.color} />
      </div>

      <div className="grid grid-2" style={{ marginTop: 20, alignItems: 'start' }}>
        <div>
          <div className="section-title" style={{ marginTop: 0 }}>Résumé</div>
          <div className="card-flat pre">
            {call.summary || "Le résumé apparaît quelques secondes après la fin de l'échange."}
          </div>
        </div>
        <div>
          <div className="section-title" style={{ marginTop: 0 }}>Transcription</div>
          <div className="card-flat">
            {call.transcript
              ? call.transcript.split('\n').map((line, i) => {
                  const isClient = line.startsWith('Client :');
                  return (
                    <p key={i} style={{ margin: '0 0 10px', lineHeight: 1.5, color: isClient ? 'var(--text-2)' : 'var(--muted)' }}>
                      <strong style={{ color: isClient ? 'var(--blue)' : 'var(--indigo)' }}>{line.split(' : ')[0]}</strong>
                      {' : '}{line.split(' : ').slice(1).join(' : ')}
                    </p>
                  );
                })
              : <span style={{ color: 'var(--dim)' }}>Pas encore de transcription.</span>}
          </div>
        </div>
      </div>
    </>
  );
}

function Info({ icon, label, value, color }: { icon: string; label: string; value: string; color?: string }) {
  return (
    <div className="card">
      <Icon name={icon} color={color || 'var(--blue)'} />
      <div style={{ fontSize: 15, fontWeight: 800, color: color || 'var(--text-2)', marginTop: 8, textTransform: 'capitalize' }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
