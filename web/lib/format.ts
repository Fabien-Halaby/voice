export function formatDuration(sec: number) {
  const m = Math.floor((sec || 0) / 60);
  const s = (sec || 0) % 60;
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

export function formatDate(iso: string, withYear = false) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('fr-FR', {
    weekday: 'short', day: 'numeric', month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatLocal(local: string) {
  // "2027-01-04 09:30" (heure de l'entreprise) → "lun. 4 janv. · 09:30"
  const [d, t] = (local || '').split(' ');
  if (!d) return local;
  const day = new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day} · ${t}`;
}

export const SENTIMENTS = {
  positive: { label: 'Positif', color: 'var(--green)' },
  neutral:  { label: 'Neutre',  color: 'var(--amber)' },
  negative: { label: 'Négatif', color: 'var(--red)' },
} as const;
