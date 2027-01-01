'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Appointment, BusinessHours } from '@/lib/types';
import { formatLocal } from '@/lib/format';
import { Icon } from '@/components/Icon';
import { Spinner } from '@/components/Spinner';

// Même logique que l'écran Agenda de l'appli mobile. weekday : 0 = dimanche.
const DAYS = [
  { weekday: 1, label: 'Lundi' }, { weekday: 2, label: 'Mardi' }, { weekday: 3, label: 'Mercredi' },
  { weekday: 4, label: 'Jeudi' }, { weekday: 5, label: 'Vendredi' }, { weekday: 6, label: 'Samedi' },
  { weekday: 0, label: 'Dimanche' },
];
const SLOT_CHOICES = [15, 20, 30, 45, 60, 90];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

type DayState = { open: boolean; from: string; to: string };

function emptyWeek(): Record<number, DayState> {
  const w: Record<number, DayState> = {};
  DAYS.forEach(d => { w[d.weekday] = { open: false, from: '08:00', to: '17:00' }; });
  return w;
}

export default function AgendaPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [week, setWeek] = useState(emptyWeek());
  const [slotMinutes, setSlotMinutes] = useState(30);
  const [timezone, setTimezone] = useState('Indian/Antananarivo');
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const load = useCallback(async () => {
    try {
      const [settings, list] = await Promise.all([api.agenda(), api.appointments()]);
      const w = emptyWeek();
      (settings.hours || []).forEach(h => { w[h.weekday] = { open: true, from: h.open_time, to: h.close_time }; });
      setWeek(w);
      setSlotMinutes(settings.slot_minutes || 30);
      setTimezone(settings.timezone || 'Indian/Antananarivo');
      setAppointments(list.appointments || []);
      setError(null);
    } catch (e: any) {
      setError(e?.message || "Impossible de charger l'agenda");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function updateDay(weekday: number, patch: Partial<DayState>) {
    setWeek(w => ({ ...w, [weekday]: { ...w[weekday], ...patch } }));
  }

  async function save() {
    setError(null);
    setNotice(null);
    const hours: BusinessHours[] = [];
    for (const d of DAYS) {
      const day = week[d.weekday];
      if (!day.open) continue;
      if (!HHMM.test(day.from) || !HHMM.test(day.to)) {
        setError(`${d.label} : écrivez les heures comme 08:00 ou 17:30.`);
        return;
      }
      if (day.to <= day.from) {
        setError(`${d.label} : la fermeture doit être après l'ouverture.`);
        return;
      }
      hours.push({ weekday: d.weekday, open_time: day.from, close_time: day.to });
    }
    setSaving(true);
    try {
      await api.saveAgenda({ slot_minutes: slotMinutes, timezone, hours });
      setNotice(hours.length
        ? 'Agenda enregistré : votre agent peut proposer et réserver des rendez-vous.'
        : 'Agenda enregistré. Aucun jour ouvert : votre agent ne prendra pas de rendez-vous.');
    } catch (e: any) {
      setError(e?.message || "Impossible d'enregistrer l'agenda");
    } finally {
      setSaving(false);
    }
  }

  async function cancel(a: Appointment) {
    const ok = window.confirm(
      `Annuler le rendez-vous de ${a.customer_name} (${formatLocal(a.local_start)}) ?\n` +
      `Le client n'est pas prévenu automatiquement : pensez à l'appeler au ${a.customer_phone}.`,
    );
    if (!ok) return;
    try {
      await api.cancelAppointment(a.id);
      setAppointments(list => list.map(x => (x.id === a.id ? { ...x, status: 'cancelled' } : x)));
    } catch (e: any) {
      setError(e?.message || "Impossible d'annuler");
    }
  }

  if (loading) return <Spinner />;

  const upcoming = appointments.filter(a => a.status === 'booked');
  const cancelled = appointments.filter(a => a.status === 'cancelled');

  return (
    <>
      <h1 className="page-title">Agenda</h1>
      <p className="page-sub">Votre agent réserve les rendez-vous pendant les appels et les discussions</p>

      {error && <div className="error-box"><Icon name="warning" size={16} />{error}</div>}
      {notice && (
        <div className="error-box" style={{ color: 'var(--green)', background: 'color-mix(in srgb, var(--green) 12%, transparent)', borderColor: 'color-mix(in srgb, var(--green) 35%, transparent)' }}>
          <Icon name="check" size={16} />{notice}
        </div>
      )}

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div>
          <div className="section-title" style={{ marginTop: 0 }}>Rendez-vous à venir</div>
          {upcoming.length === 0 ? (
            <div className="card-flat empty">Aucun rendez-vous pour le moment</div>
          ) : upcoming.map(a => (
            <div key={a.id} className="row" style={{ borderColor: 'color-mix(in srgb, var(--green) 40%, var(--border))' }}>
              <div className="icon-box" style={{ background: 'color-mix(in srgb, var(--green) 15%, transparent)', color: 'var(--green)' }}>
                <Icon name="calendar" />
              </div>
              <div style={{ flex: 1 }}>
                <div className="row-title" style={{ textTransform: 'capitalize' }}>{formatLocal(a.local_start)}</div>
                <div className="row-meta">{a.customer_name} · {a.customer_phone}</div>
                {a.reason && <div className="row-meta">{a.reason}</div>}
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => cancel(a)}>Annuler</button>
            </div>
          ))}
          {cancelled.length > 0 && (
            <p style={{ color: 'var(--dim)', fontSize: 12, fontWeight: 600 }}>
              {cancelled.length} rendez-vous annulé{cancelled.length > 1 ? 's' : ''} récemment
            </p>
          )}
        </div>

        <div>
          <div className="section-title" style={{ marginTop: 0 }}>Durée d'un rendez-vous</div>
          <div className="chips">
            {SLOT_CHOICES.map(m => (
              <button key={m} className={`chip ${slotMinutes === m ? 'active' : ''}`} onClick={() => setSlotMinutes(m)}>
                {m} min
              </button>
            ))}
          </div>

          <div className="section-title">Horaires d'ouverture</div>
          <div className="card-flat" style={{ paddingTop: 6, paddingBottom: 6 }}>
            {DAYS.map(d => {
              const day = week[d.weekday];
              return (
                <div key={d.weekday} className="day-row">
                  <button
                    className={`toggle ${day.open ? 'on' : ''}`}
                    onClick={() => updateDay(d.weekday, { open: !day.open })}
                    aria-label={`${d.label} ${day.open ? 'ouvert' : 'fermé'}`}
                  />
                  <span className={`day-name ${day.open ? '' : 'off'}`}>{d.label}</span>
                  {day.open ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
                      <input className="input time-input" type="time" value={day.from}
                        onChange={e => updateDay(d.weekday, { from: e.target.value })} />
                      <span style={{ color: 'var(--dim)' }}>à</span>
                      <input className="input time-input" type="time" value={day.to}
                        onChange={e => updateDay(d.weekday, { to: e.target.value })} />
                    </div>
                  ) : (
                    <span style={{ marginLeft: 'auto', color: 'var(--dim)', fontWeight: 600 }}>Fermé</span>
                  )}
                </div>
              );
            })}
          </div>
          <p style={{ color: 'var(--dimmer)', fontSize: 12, fontWeight: 600 }}>Une plage par jour. Fuseau horaire : {timezone}.</p>

          <button className="btn" onClick={save} disabled={saving} style={{ width: '100%', marginTop: 8 }}>
            {saving ? 'ENREGISTREMENT...' : "ENREGISTRER L'AGENDA"}
          </button>
        </div>
      </div>
    </>
  );
}
