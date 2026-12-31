import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, TextInput, Alert, RefreshControl, Switch,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { agendaAPI } from '../../services/api';
import { Appointment, BusinessHours } from '../../types';

const BLUE    = '#1CB0F6';
const GREEN   = '#58CC02';
const BG      = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';

// Lundi en premier ; weekday suit la convention 0 = dimanche.
const DAYS = [
  { weekday: 1, label: 'Lundi' },
  { weekday: 2, label: 'Mardi' },
  { weekday: 3, label: 'Mercredi' },
  { weekday: 4, label: 'Jeudi' },
  { weekday: 5, label: 'Vendredi' },
  { weekday: 6, label: 'Samedi' },
  { weekday: 0, label: 'Dimanche' },
];
const SLOT_CHOICES = [15, 20, 30, 45, 60, 90];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

type DayState = { open: boolean; from: string; to: string };

function emptyWeek(): Record<number, DayState> {
  const week: Record<number, DayState> = {};
  DAYS.forEach(d => { week[d.weekday] = { open: false, from: '08:00', to: '17:00' }; });
  return week;
}

function normalizeTime(v: string): string {
  // "9" → "09:00", "9h30" → "09:30", "930" → "09:30"
  const t = v.trim().toLowerCase().replace('h', ':');
  let m = t.match(/^(\d{1,2}):?(\d{2})?$/);
  if (!m) return v.trim();
  const hh = m[1].padStart(2, '0');
  const mm = m[2] ?? '00';
  return `${hh}:${mm}`;
}

function formatLocal(local: string) {
  // "2027-01-04 09:30" → "lun. 4 janv. · 09:30"
  const [d, t] = local.split(' ');
  const date = new Date(`${d}T12:00:00`);
  const day = date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day} · ${t}`;
}

export default function AgendaScreen() {
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving]         = useState(false);
  const [loadError, setLoadError]   = useState<string | null>(null);

  const [week, setWeek]             = useState<Record<number, DayState>>(emptyWeek());
  const [slotMinutes, setSlotMinutes] = useState(30);
  const [timezone, setTimezone]     = useState('Indian/Antananarivo');
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const load = useCallback(async () => {
    try {
      const [settings, list] = await Promise.all([agendaAPI.get(), agendaAPI.appointments()]);
      const w = emptyWeek();
      (settings.hours || []).forEach(h => {
        w[h.weekday] = { open: true, from: h.open_time, to: h.close_time };
      });
      setWeek(w);
      setSlotMinutes(settings.slot_minutes || 30);
      setTimezone(settings.timezone || 'Indian/Antananarivo');
      setAppointments(list.appointments || []);
      setLoadError(null);
    } catch (e: any) {
      setLoadError(e?.message || "Impossible de charger l'agenda");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, [load]);

  function updateDay(weekday: number, patch: Partial<DayState>) {
    setWeek(w => ({ ...w, [weekday]: { ...w[weekday], ...patch } }));
  }

  async function handleSave() {
    const hours: BusinessHours[] = [];
    for (const d of DAYS) {
      const day = week[d.weekday];
      if (!day.open) continue;
      const from = normalizeTime(day.from);
      const to = normalizeTime(day.to);
      if (!HHMM.test(from) || !HHMM.test(to)) {
        Alert.alert('Heure invalide', `${d.label} : écris les heures comme 08:00 ou 17:30.`);
        return;
      }
      if (to <= from) {
        Alert.alert('Heure invalide', `${d.label} : la fermeture doit être après l'ouverture.`);
        return;
      }
      hours.push({ weekday: d.weekday, open_time: from, close_time: to });
    }

    setSaving(true);
    try {
      const saved = await agendaAPI.save({ slot_minutes: slotMinutes, timezone, hours });
      const w = emptyWeek();
      saved.hours.forEach(h => { w[h.weekday] = { open: true, from: h.open_time, to: h.close_time }; });
      setWeek(w);
      Alert.alert(
        'Agenda enregistré',
        hours.length
          ? "Votre agent peut maintenant proposer et réserver des rendez-vous."
          : "Aucun jour ouvert : votre agent ne prendra pas de rendez-vous.",
      );
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || "Impossible d'enregistrer l'agenda");
    } finally {
      setSaving(false);
    }
  }

  function confirmCancel(a: Appointment) {
    Alert.alert(
      'Annuler ce rendez-vous ?',
      `${a.customer_name}, ${formatLocal(a.local_start)}.\nLe client n'est pas prévenu automatiquement : pensez à l'appeler au ${a.customer_phone}.`,
      [
        { text: 'Garder', style: 'cancel' },
        {
          text: 'Annuler le rendez-vous', style: 'destructive',
          onPress: async () => {
            try {
              await agendaAPI.cancel(a.id);
              setAppointments(list => list.map(x => x.id === a.id ? { ...x, status: 'cancelled' } : x));
            } catch (e: any) {
              Alert.alert('Erreur', e?.message || "Impossible d'annuler");
            }
          },
        },
      ],
    );
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  const upcoming = appointments.filter(a => a.status === 'booked');
  const cancelled = appointments.filter(a => a.status === 'cancelled');

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
    >
      <View style={s.pageHeader}>
        <Text style={s.pageTitle}>Agenda</Text>
        <Text style={s.pageSubtitle}>Votre agent réserve les rendez-vous pendant les appels</Text>
      </View>

      {loadError && (
        <View style={s.errorCard}>
          <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
          <Text style={s.errorText}>{loadError}. Tirez vers le bas pour réessayer.</Text>
        </View>
      )}

      {/* ── Rendez-vous à venir ── */}
      <Text style={s.sectionTitle}>RENDEZ-VOUS À VENIR</Text>
      {upcoming.length === 0 ? (
        <View style={s.emptyCard}>
          <Ionicons name="calendar-outline" size={26} color="#2A3A4A" />
          <Text style={s.emptyText}>Aucun rendez-vous pour le moment</Text>
        </View>
      ) : (
        <View style={s.list}>
          {upcoming.map(a => (
            <View key={a.id} style={s.apptCard}>
              <View style={s.apptIcon}>
                <Ionicons name="calendar" size={18} color={GREEN} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.apptWhen}>{formatLocal(a.local_start)}</Text>
                <Text style={s.apptWho}>{a.customer_name} · {a.customer_phone}</Text>
                {!!a.reason && <Text style={s.apptReason} numberOfLines={2}>{a.reason}</Text>}
              </View>
              <TouchableOpacity onPress={() => confirmCancel(a)} style={s.cancelBtn}>
                <Ionicons name="close" size={16} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
      {cancelled.length > 0 && (
        <Text style={s.cancelledNote}>
          {cancelled.length} rendez-vous annulé{cancelled.length > 1 ? 's' : ''} récemment
        </Text>
      )}

      {/* ── Durée ── */}
      <Text style={s.sectionTitle}>DURÉE D'UN RENDEZ-VOUS</Text>
      <View style={s.chips}>
        {SLOT_CHOICES.map(m => (
          <TouchableOpacity
            key={m}
            onPress={() => setSlotMinutes(m)}
            style={[s.chip, slotMinutes === m && s.chipActive]}
          >
            <Text style={[s.chipText, slotMinutes === m && s.chipTextActive]}>{m} min</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Horaires ── */}
      <Text style={s.sectionTitle}>HORAIRES D'OUVERTURE</Text>
      <View style={s.card}>
        {DAYS.map((d, i) => {
          const day = week[d.weekday];
          return (
            <View key={d.weekday} style={[s.dayRow, i > 0 && s.dayRowBorder]}>
              <Switch
                value={day.open}
                onValueChange={v => updateDay(d.weekday, { open: v })}
                trackColor={{ false: BORDER, true: `${BLUE}80` }}
                thumbColor={day.open ? BLUE : '#4A5568'}
              />
              <Text style={[s.dayLabel, !day.open && s.dayLabelOff]}>{d.label}</Text>
              {day.open ? (
                <View style={s.timeRow}>
                  <TextInput
                    style={s.timeInput}
                    value={day.from}
                    onChangeText={v => updateDay(d.weekday, { from: v })}
                    onBlur={() => updateDay(d.weekday, { from: normalizeTime(day.from) })}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    placeholder="08:00"
                    placeholderTextColor="#3A4A5A"
                  />
                  <Text style={s.timeSep}>à</Text>
                  <TextInput
                    style={s.timeInput}
                    value={day.to}
                    onChangeText={v => updateDay(d.weekday, { to: v })}
                    onBlur={() => updateDay(d.weekday, { to: normalizeTime(day.to) })}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    placeholder="17:00"
                    placeholderTextColor="#3A4A5A"
                  />
                </View>
              ) : (
                <Text style={s.closed}>Fermé</Text>
              )}
            </View>
          );
        })}
      </View>
      <Text style={s.hint}>
        Une plage par jour. Fuseau horaire : {timezone}.
      </Text>

      <TouchableOpacity style={s.saveWrapper} onPress={handleSave} disabled={saving} activeOpacity={0.9}>
        <View style={s.saveShadow} />
        <View style={s.saveBtn}>
          {saving
            ? <ActivityIndicator color="#fff" />
            : <>
                <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                <Text style={s.saveBtnText}>ENREGISTRER L'AGENDA</Text>
              </>}
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  scroll:    { paddingBottom: 48 },

  pageHeader:   { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  pageTitle:    { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle: { fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  sectionTitle: { fontSize: 11, fontWeight: '800', color: '#3A4A5A', letterSpacing: 1.2, marginHorizontal: 20, marginTop: 22, marginBottom: 10 },

  errorCard: { marginHorizontal: 20, marginTop: 8, flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#EF444415', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#EF444440' },
  errorText: { flex: 1, color: '#EF4444', fontSize: 12, fontWeight: '600' },

  emptyCard: { marginHorizontal: 20, backgroundColor: SURFACE, borderRadius: 16, padding: 20, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: BORDER },
  emptyText: { color: '#4A5568', fontSize: 13, fontWeight: '600' },

  list:     { marginHorizontal: 20, gap: 10 },
  apptCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: SURFACE, borderRadius: 14, padding: 14, borderWidth: 2, borderColor: `${GREEN}40` },
  apptIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: `${GREEN}18`, justifyContent: 'center', alignItems: 'center' },
  apptWhen: { color: '#E2E8F0', fontSize: 14, fontWeight: '800', textTransform: 'capitalize' },
  apptWho:  { color: '#94adc6', fontSize: 12, fontWeight: '600', marginTop: 2 },
  apptReason: { color: '#4A5568', fontSize: 12, marginTop: 2 },
  cancelBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#EF444415', justifyContent: 'center', alignItems: 'center' },
  cancelledNote: { marginHorizontal: 20, marginTop: 8, color: '#4A5568', fontSize: 11, fontWeight: '600' },

  chips:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginHorizontal: 20 },
  chip:           { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#0F1724', borderWidth: 1, borderColor: BORDER },
  chipActive:     { backgroundColor: `${BLUE}20`, borderColor: BLUE },
  chipText:       { fontSize: 12, color: '#3A4A5A', fontWeight: '600' },
  chipTextActive: { color: BLUE, fontWeight: '700' },

  card:         { marginHorizontal: 20, backgroundColor: SURFACE, borderRadius: 16, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 12 },
  dayRow:       { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  dayRowBorder: { borderTopWidth: 1, borderTopColor: BORDER },
  dayLabel:     { width: 78, color: '#E2E8F0', fontSize: 13, fontWeight: '700' },
  dayLabelOff:  { color: '#4A5568' },
  timeRow:      { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  timeInput:    { width: 64, height: 38, borderRadius: 10, backgroundColor: '#0F1724', borderWidth: 1, borderColor: BORDER, color: '#E2E8F0', textAlign: 'center', fontSize: 14, fontWeight: '700' },
  timeSep:      { color: '#4A5568', fontSize: 12, fontWeight: '600' },
  closed:       { flex: 1, textAlign: 'right', color: '#4A5568', fontSize: 12, fontWeight: '600' },
  hint:         { marginHorizontal: 20, marginTop: 8, color: '#3A4A5A', fontSize: 11, fontWeight: '600' },

  saveWrapper: { height: 58, position: 'relative', marginTop: 20, marginHorizontal: 20 },
  saveShadow:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 58, borderRadius: 14, backgroundColor: '#0A6A9A' },
  saveBtn:     { position: 'absolute', top: 0, left: 0, right: 0, height: 54, backgroundColor: BLUE, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
});
