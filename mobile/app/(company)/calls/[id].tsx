import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { callAPI } from '../../../services/api';
import { Call } from '../../../types';
import { COLORS } from '../../../constants';

export default function CallDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);

  // Cet écran reste monté entre deux appels ouverts : on repart de zéro
  // à chaque nouvel identifiant pour ne pas montrer l'appel précédent.
  useEffect(() => {
    let cancelled = false;
    setCall(null);
    setLoading(true);
    async function load() {
      try {
        const data = await callAPI.getDetail(id);
        if (!cancelled) setCall(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (id) load();
    return () => { cancelled = true; };
  }, [id]);

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}min ${s}s` : `${s}s`;
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'long', day: '2-digit',
      month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function getSentimentColor(sentiment: string) {
    switch (sentiment) {
      case 'positive': return COLORS.success;
      case 'negative': return COLORS.error;
      default: return COLORS.warning;
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!call) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
        <Text style={styles.errorText}>Appel introuvable</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{call.channel === 'chat' ? 'Détail de la discussion' : "Détail de l'appel"}</Text>
      </View>

      {/* Info principale */}
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Ionicons name="calendar-outline" size={18} color={COLORS.textSecondary} />
          <Text style={styles.cardText}>{formatDate(call.started_at)}</Text>
        </View>
        <View style={styles.cardRow}>
          <Ionicons name="time-outline" size={18} color={COLORS.textSecondary} />
          <Text style={styles.cardText}>Durée : {formatDuration(call.duration_sec || 0)}</Text>
        </View>
        {!!call.main_topic && (
          <View style={styles.cardRow}>
            <Ionicons name="chatbubble-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.cardText}>Sujet : {call.main_topic}</Text>
          </View>
        )}
        <View style={styles.cardRow}>
          <Ionicons
            name="happy-outline"
            size={18}
            color={getSentimentColor(call.sentiment)}
          />
          <Text style={[styles.cardText, { color: getSentimentColor(call.sentiment) }]}>
            Sentiment : {call.sentiment === 'positive' ? 'Positif' : call.sentiment === 'negative' ? 'Négatif' : call.sentiment === 'neutral' ? 'Neutre' : 'Non analysé'}
          </Text>
        </View>
        {!!call.was_escalated && (
          <View style={[styles.cardRow, styles.escalatedRow]}>
            <Ionicons name="warning-outline" size={18} color={COLORS.warning} />
            <Text style={[styles.cardText, { color: COLORS.warning }]}>
              Le client souhaite parler à une personne : rappelez-le
            </Text>
          </View>
        )}
      </View>

      {/* Résumé */}
      {!!call.summary && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Résumé</Text>
          <View style={styles.card}>
            <Text style={styles.bodyText}>{call.summary}</Text>
          </View>
        </View>
      )}

      {!call.summary && !call.transcript && (
        <View style={styles.section}>
          <View style={styles.card}>
            <Text style={styles.bodyText}>
              Le résumé et la transcription apparaissent quelques secondes après la fin de l'appel.
            </Text>
          </View>
        </View>
      )}

      {/* Transcription */}
      {!!call.transcript && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Transcription</Text>
          <View style={styles.card}>
            <Text style={styles.bodyText}>{call.transcript}</Text>
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  centered: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.background, gap: 12,
  },
  errorText: { fontSize: 16, color: COLORS.text },
  backLink: { color: COLORS.primary, fontSize: 15 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backBtn: {
    width: 36, height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  escalatedRow: {
    backgroundColor: `${COLORS.warning}10`,
    padding: 8,
    borderRadius: 8,
  },
  cardText: { fontSize: 14, color: COLORS.text, flex: 1 },
  section: { marginTop: 20 },
  sectionTitle: {
    fontSize: 16, fontWeight: '700',
    color: COLORS.text, marginBottom: 10,
  },
  bodyText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
});