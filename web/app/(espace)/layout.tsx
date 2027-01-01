'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api, session } from '@/lib/api';
import type { User } from '@/lib/types';
import { Spinner } from '@/components/Spinner';
import { Icon } from '@/components/Icon';

const NAV = [
  { href: '/', label: 'Tableau de bord', icon: 'home' },
  { href: '/appels', label: 'Appels et discussions', icon: 'phone' },
  { href: '/agenda', label: 'Agenda', icon: 'calendar' },
  { href: '/agent', label: 'Mon agent IA', icon: 'chip' },
];

export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const u = session.user();
    if (!session.token() || !u || u.role !== 'company') {
      router.replace('/login');
      return;
    }
    setUser(u);
  }, [router]);

  // Compteur d'alertes non lues, rafraîchi toutes les 30 secondes
  useEffect(() => {
    if (!user) return;
    let alive = true;
    const refresh = () => api.notifications()
      .then(d => { if (alive) setUnread((d.notifications || []).filter(n => !n.is_read).length); })
      .catch(err => { if (err?.status === 401) router.replace('/login'); });
    refresh();
    const t = setInterval(refresh, 30000);
    return () => { alive = false; clearInterval(t); };
  }, [user, router, pathname]);

  function logout() {
    session.clear();
    router.replace('/login');
  }

  if (!user) return <Spinner />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" />
          <div>
            <div className="brand-name">VoiceDesk</div>
            <div className="brand-sub">Espace entreprise</div>
          </div>
        </div>
        {NAV.map(item => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-link ${active ? 'active' : ''}`}>
              <span className="nav-icon"><Icon name={item.icon} size={18} /></span>
              {item.label}
              {item.href === '/' && unread > 0 && <span className="nav-badge">{unread}</span>}
            </Link>
          );
        })}
        <div className="sidebar-foot">
          <div className="user-name">{user.full_name}</div>
          <div className="user-mail">{user.email}</div>
          <button className="btn btn-ghost btn-sm" onClick={logout} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <Icon name="logout" size={14} /> Se déconnecter
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
