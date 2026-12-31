'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { Agent } from '@/lib/types';
import { Icon } from '@/components/Icon';
import { Spinner } from '@/components/Spinner';

const PERSONALITIES = [
  { key: 'friendly', label: 'Amical' },
  { key: 'formal', label: 'Formel' },
  { key: 'professional', label: 'Professionnel' },
] as const;
const VOICES = [{ key: 'female', label: 'Féminine' }, { key: 'male', label: 'Masculine' }] as const;
const LANGUAGES = [{ key: 'fr', label: 'Français' }, { key: 'en', label: 'Anglais' }];

type Form = Pick<Agent, 'name' | 'greeting' | 'farewell' | 'knowledge_base' | 'voice_gender' | 'personality' | 'language'>;

const EMPTY: Form = {
  name: '', greeting: '', farewell: '', knowledge_base: '',
  voice_gender: 'female', personality: 'friendly', language: 'fr',
};

export default function AgentPage() {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api.agent()
      .then(a => {
        setAgent(a);
        setForm({
          name: a.name || '', greeting: a.greeting || '', farewell: a.farewell || '',
          knowledge_base: a.knowledge_base || '', voice_gender: a.voice_gender || 'female',
          personality: a.personality || 'friendly', language: a.language || 'fr',
        });
      })
      .catch(e => { if (!(e instanceof ApiError && e.status === 404)) setError(e?.message || 'Chargement impossible'); })
      .finally(() => setLoading(false));
  }, []);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm(f => ({ ...f, [key]: value }));
  }

  async function save() {
    setError(null);
    setNotice(null);
    if (!form.name.trim()) return setError("Le nom de l'agent est requis.");
    if (!form.greeting.trim()) return setError("Le message d'accueil est requis.");
    if (!form.knowledge_base.trim()) return setError("Les connaissances de l'agent sont requises.");
    setSaving(true);
    try {
      const saved = agent ? await api.updateAgent(agent.id, form) : await api.createAgent(form);
      setAgent(saved);
      setNotice('Agent enregistré. Les prochains appels utiliseront ces réglages.');
    } catch (e: any) {
      setError(e?.message || "Impossible d'enregistrer l'agent");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <>
      <h1 className="page-title">Mon agent IA</h1>
      <p className="page-sub">Ce que votre assistant sait et comment il parle à vos clients</p>

      {error && <div className="error-box"><Icon name="warning" size={16} />{error}</div>}
      {notice && (
        <div className="error-box" style={{ color: 'var(--green)', background: 'color-mix(in srgb, var(--green) 12%, transparent)', borderColor: 'color-mix(in srgb, var(--green) 35%, transparent)' }}>
          <Icon name="check" size={16} />{notice}
        </div>
      )}

      <div className="row" style={{ marginBottom: 20 }}>
        <div className="icon-box" style={{ width: 52, height: 52, background: 'color-mix(in srgb, var(--indigo) 18%, transparent)', color: 'var(--indigo)' }}>
          <Icon name="chip" size={26} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="row-title" style={{ fontSize: 16 }}>{agent?.name || 'Aucun agent'}</div>
          <div className="row-meta" style={{ color: agent ? 'var(--green)' : 'var(--red)', fontWeight: 700 }}>
            {agent ? (agent.is_active ? 'Actif' : 'Inactif') : 'Non configuré'}
          </div>
        </div>
        {agent?.slug && <span className="pill" style={{ color: 'var(--blue)' }}>Lien : {agent.slug}</span>}
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label className="field">
            <span className="label">Nom de l'agent</span>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Sara" />
          </label>
          <label className="field">
            <span className="label">Message d'accueil</span>
            <textarea className="input" value={form.greeting} onChange={e => set('greeting', e.target.value)}
              placeholder="Bonjour, je suis Sara, l'assistante de la clinique. Comment puis-je vous aider ?" />
          </label>
          <label className="field">
            <span className="label">Message de fin</span>
            <input className="input" value={form.farewell} onChange={e => set('farewell', e.target.value)} placeholder="Merci de votre appel, bonne journée !" />
          </label>
          <ChoiceRow label="Voix" options={VOICES} value={form.voice_gender} onChange={v => set('voice_gender', v)} />
          <ChoiceRow label="Personnalité" options={PERSONALITIES} value={form.personality} onChange={v => set('personality', v)} />
          <ChoiceRow label="Langue" options={LANGUAGES} value={form.language} onChange={v => set('language', v)} />
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="field">
            <span className="label">Connaissances de l'agent</span>
            <textarea className="input" style={{ minHeight: 340 }} value={form.knowledge_base}
              onChange={e => set('knowledge_base', e.target.value)}
              placeholder={'Horaires, services, tarifs, adresse, questions fréquentes...\nL’agent ne répond qu’avec ces informations.'} />
          </label>
          <button className="btn" onClick={save} disabled={saving}>
            {saving ? 'ENREGISTREMENT...' : agent ? "ENREGISTRER L'AGENT" : "CRÉER L'AGENT"}
          </button>
        </div>
      </div>
    </>
  );
}

function ChoiceRow<T extends string>({ label, options, value, onChange }: {
  label: string; options: readonly { key: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="chips">
        {options.map(o => (
          <button key={o.key} className={`chip ${value === o.key ? 'active' : ''}`} onClick={() => onChange(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
