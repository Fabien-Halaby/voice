'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, session } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const u = session.user();
    if (session.token() && u?.role === 'company') router.replace('/');
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const auth = await api.login(email.trim(), password);
      if (auth.user.role !== 'company') {
        setError("Cet espace est réservé aux comptes entreprise. Les clients utilisent l'appli mobile.");
        return;
      }
      session.save(auth);
      router.replace('/');
    } catch (err: any) {
      setError(err?.message || 'Connexion impossible');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="center-screen">
      <form onSubmit={submit} className="card" style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ textAlign: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={72} height={72} style={{ borderRadius: 18 }} />
          <h1 className="page-title" style={{ marginTop: 12 }}>VoiceDesk</h1>
          <p className="page-sub" style={{ margin: '4px 0 0' }}>Espace entreprise</p>
        </div>

        {error && <div className="error-box" style={{ margin: 0 }}>{error}</div>}

        <label className="field">
          <span className="label">E-mail</span>
          <input className="input" type="email" autoComplete="email" required
            value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span className="label">Mot de passe</span>
          <input className="input" type="password" autoComplete="current-password" required
            value={password} onChange={e => setPassword(e.target.value)} />
        </label>

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'CONNEXION...' : 'SE CONNECTER'}
        </button>
        <p style={{ fontSize: 12, color: 'var(--dim)', textAlign: 'center', margin: 0 }}>
          Pas encore de compte ? Créez-le dans l'appli mobile VoiceDesk.
        </p>
      </form>
    </div>
  );
}
