'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { Analytics, Notification } from '@/lib/types';
import { formatDate } from '@/lib/format';
import { Icon } from '@/components/Icon';
import { Spinner } from '@/components/Spinner';

const ALERT_STYLE: Record<string, { icon: string; color: string; label: string }> = {
  escalation:   { icon: 'phone',    color: 'var(--orange)', label: 'À rappeler' },
  appointment:  { icon: 'calendar', color: 'var(--green)',  label: 'Rendez-vous' },
  call_summary: { icon: 'chat',     color: 'var(--blue)',   label: 'Nouvel appel' },
};

export default function DashboardPage() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [alerts, setAlerts] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [a, n] = await Promise.all([api.analytics(), api.notifications()]);
      setAnalytics(a);
      const all = n.notifications || [];
      // Les demandes de rappel non lues passent en premier.
      const urgent = all.filter(x => x.type === 'escalation' && !x.is_read);
      setAlerts([...urgent, ...all.filter(x => !urgent.includes(x))]);
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'Chargement impossible');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  async function open(n: Notification) {
    if (!n.is_read) {
      setAlerts(list => list.map(x => (x.id === n.id ? { ...x, is_read: true } : x)));
      api.markRead(n.id).catch(() => {});
    }
    if (n.type === 'appointment') router.push('/agenda');
    else if (n.call_id) router.push(`/appels/${n.call_id}`);
  }

  if (loading) return <Spinner />;

  const total = analytics?.total_calls ?? 0;
  const resolved = analytics?.resolved_by_ai ?? 0;
  const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const unread = alerts.filter(a => !a.is_read).length;

  return (
    <>
      <h1 className="page-title">Tableau de bord</h1>
      <p className="page-sub">Ce que votre agent a fait aujourd'hui</p>

      {error && <div className="error-box"><Icon name="warning" size={16} />{error}</div>}

      <div className="hero">
        <div>
          <div className="hero-label">APPELS AUJOURD'HUI</div>
          <div className="hero-value">{total}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <span className="pill" style={{ color: '#fff' }}><Icon name="check" size={12} />{resolved} résolus</span>
            <span className="pill" style={{ color: '#fff' }}><Icon name="warning" size={12} />{analytics?.escalated ?? 0} à rappeler</span>
          </div>
        </div>
        <div className="hero-circle"><Icon name="phone" size={30} color="#fff" /></div>
      </div>

      <div className="grid grid-4" style={{ marginTop: 20 }}>
        <Stat icon="clock" color="var(--blue)" label="Durée moyenne" value={`${analytics?.avg_duration ?? 0} s`} />
        <Stat icon="trend" color="var(--green)" label="Résolution IA" value={`${rate} %`} />
        <Stat icon="warning" color="var(--orange)" label="À rappeler" value={`${analytics?.escalated ?? 0}`} />
        <Stat icon="bell" color="var(--indigo)" label="Alertes non lues" value={`${unread}`} />
      </div>

      <div className="section-title">Alertes</div>
      {alerts.length === 0 ? (
        <div className="card-flat empty">Aucune alerte pour le moment</div>
      ) : (
        <div>
          {alerts.slice(0, 15).map(n => {
            const st = ALERT_STYLE[n.type] || ALERT_STYLE.call_summary;
            return (
              <button key={n.id} onClick={() => open(n)} className="row"
                style={{ width: '100%', textAlign: 'left', color: 'inherit', borderColor: !n.is_read ? st.color : undefined, opacity: n.is_read ? 0.7 : 1 }}>
                <div className="icon-box" style={{ background: `color-mix(in srgb, ${st.color} 15%, transparent)`, color: st.color }}>
                  <Icon name={st.icon} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="row-title">{n.message}</div>
                  <div className="row-meta">{st.label} · {formatDate(n.created_at)}</div>
                </div>
                {!n.is_read && <span className="pill" style={{ color: st.color }}>Nouveau</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="section-title">Raccourcis</div>
      <div className="grid grid-4">
        <Shortcut href="/appels" icon="phone" color="var(--blue)" label="Appels" />
        <Shortcut href="/agenda" icon="calendar" color="var(--green)" label="Agenda" />
        <Shortcut href="/agent" icon="chip" color="var(--indigo)" label="Agent IA" />
        <Shortcut href="/appels?canal=chat" icon="chat" color="var(--orange)" label="Discussions écrites" />
      </div>
    </>
  );
}

function Stat({ icon, color, label, value }: { icon: string; color: string; label: string; value: string }) {
  return (
    <div className="card">
      <Icon name={icon} color={color} />
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function Shortcut({ href, icon, color, label }: { href: string; icon: string; color: string; label: string }) {
  return (
    <Link href={href} className="card" style={{ borderColor: color, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div className="icon-box" style={{ width: 52, height: 52, background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
        <Icon name={icon} size={24} />
      </div>
      <div style={{ fontWeight: 800, color: 'var(--text-2)' }}>{label}</div>
    </Link>
  );
}
