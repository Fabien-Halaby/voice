import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Call } from '../../../types';

const { width } = Dimensions.get('window');
const BLUE = '#1CB0F6';
const BG = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER = '#1E2D40';

const MOCK_CALLS: Call[] = [
  {
    id: '1', main_topic: 'Problème de livraison',
    started_at: new Date().toISOString(), ended_at: '',
    duration_sec: 187, sentiment: 'negative', was_escalated: true,
    summary: 'Client mécontent de son colis non reçu.',
    agent_id: '', client_id: '', company_id: '', transcript: '',
  },
  {
    id: '2', main_topic: 'Demande de remboursement',
    started_at: new Date(Date.now() - 3600000).toISOString(), ended_at: '',
    duration_sec: 94, sentiment: 'neutral', was_escalated: false,
    summary: 'Client souhaite un remboursement partiel.',
    agent_id: '', client_id: '', company_id: '', transcript: '',
  },
  {
    id: '3', main_topic: 'Renseignement horaires',
    started_at: new Date(Date.now() - 7200000).toISOString(), ended_at: '',
    duration_sec: 42, sentiment: 'positive', was_escalated: false,
    summary: 'Client satisfait, question simple résolue.',
    agent_id: '', client_id: '', company_id: '', transcript: '',
  },
  {
    id: '4', main_topic: 'Réservation table',
    started_at: new Date(Date.now() - 86400000).toISOString(), ended_at: '',
    duration_sec: 68, sentiment: 'positive', was_escalated: false,
    summary: 'Réservation confirmée pour 4 personnes.',
    agent_id: '', client_id: '', company_id: '', transcript: '',
  },
  {
    id: '5', main_topic: 'Réclamation produit défectueux',
    started_at: new Date(Date.now() - 172800000).toISOString(), ended_at: '',
    duration_sec: 312, sentiment: 'negative', was_escalated: true,
    summary: 'Produit endommagé à la réception.',
    agent_id: '', client_id: '', company_id: '', transcript: '',
  },
  {
    id: '6', main_topic: 'Question sur abonnement',
    started_at: new Date(Date.now() - 259200000).toISOString(), ended_at: '',
    duration_sec: 55, sentiment: 'neutral', was_escalated: false,
    summary: 'Client demande les détails de son abonnement.',
    agent_id: '', client_id: '', company_id: '', transcript: '',
  },
];

export default function CallsScreen() {
  const router = useRouter();
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setTimeout(() => { setCalls(MOCK_CALLS); setLoading(false); }, 600);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => { setCalls(MOCK_CALLS); setRefreshing(false); }, 800);
  }, []);

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function getSentiment(s: string) {
    switch (s) {
      case 'positive': return { color: '#10B981', icon: 'happy-outline'         as any, label: 'Positif' };
      case 'negative': return { color: '#EF4444', icon: 'sad-outline'           as any, label: 'Négatif' };
      default:         return { color: '#F59E0B', icon: 'remove-circle-outline' as any, label: 'Neutre'  };
    }
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  const total      = calls.length;
  const escalated  = calls.filter(c => c.was_escalated).length;
  const positifs   = calls.filter(c => c.sentiment === 'positive').length;
  const avgDur     = total > 0
    ? Math.round(calls.reduce((a, c) => a + c.duration_sec, 0) / total)
    : 0;
  const rate       = total > 0 ? Math.round((positifs / total) * 100) : 0;

  return (
    <View style={s.container}>
      <FlatList
        data={calls}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.list}
        ListHeaderComponent={() => (
          <>
            {/* ── Titre ── */}
            <View style={s.pageHeader}>
              <Text style={s.pageTitle}>Appels</Text>
              <Text style={s.pageSubtitle}>{total} appel{total > 1 ? 's' : ''}</Text>
            </View>

            {/* ── KPI card — même style dashboard ── */}
            <View style={s.kpiWrapper}>
              <View style={s.kpiShadow} />
              <View style={s.kpiCard}>
                <View style={s.kpiLeft}>
                  <Text style={s.kpiLabel}>TOTAL APPELS</Text>
                  <Text style={s.kpiValue}>{total}</Text>
                  <View style={s.kpiBadges}>
                    <View style={s.badgeSuccess}>
                      <View style={[s.dot, { backgroundColor: '#10B981' }]} />
                      <Text style={s.badgeSuccessText}>{positifs} positifs</Text>
                    </View>
                    {escalated > 0 && (
                      <View style={s.badgeWarn}>
                        <View style={[s.dot, { backgroundColor: '#F59E0B' }]} />
                        <Text style={s.badgeWarnText}>{escalated} escaladés</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View style={s.kpiRight}>
                  <View style={s.kpiCircle}>
                    <Ionicons name="call" size={28} color="#fff" />
                  </View>
                </View>
              </View>
            </View>

            {/* ── Stats — même style dashboard ── */}
            <View style={s.statsRow}>
              <StatCard icon="time-outline"      color={BLUE}      label="DURÉE MOY."  value={`${avgDur}s`} />
              <StatCard icon="trending-up-outline" color="#10B981"  label="POSITIFS"    value={`${rate}%`}   />
              <StatCard icon="warning-outline"   color="#F59E0B"   label="ESCALADÉS"   value={`${escalated}`} />
            </View>

            {/* ── Section label ── */}
            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>HISTORIQUE</Text>
              <View style={s.sectionLine} />
            </View>
          </>
        )}
        ListEmptyComponent={() => (
          <View style={s.empty}>
            <View style={s.emptyIconBox}>
              <Ionicons name="call-outline" size={32} color="#2A3A4A" />
            </View>
            <Text style={s.emptyTitle}>Aucun appel</Text>
            <Text style={s.emptySubtitle}>
              Les appels apparaîtront ici dès que vos clients contacteront votre agent
            </Text>
          </View>
        )}
        renderItem={({ item }) => {
          const sentiment = getSentiment(item.sentiment);
          return (
            <TouchableOpacity
              style={s.card}
              onPress={() => router.push(`/(company)/calls/${item.id}`)}
              activeOpacity={0.75}
            >
              <View style={[s.sentimentBar, { backgroundColor: sentiment.color }]} />
              <View style={s.cardContent}>
                <View style={s.cardMain}>
                  <View style={[s.sentimentBox, { backgroundColor: `${sentiment.color}15` }]}>
                    <Ionicons name={sentiment.icon} size={16} color={sentiment.color} />
                  </View>
                  <View style={s.cardInfo}>
                    <Text style={s.cardTopic} numberOfLines={1}>
                      {item.main_topic || 'Appel sans sujet'}
                    </Text>
                    <View style={s.cardMeta}>
                      <Ionicons name="time-outline" size={10} color="#3A4A5A" />
                      <Text style={s.cardMetaText}>{formatDuration(item.duration_sec)}</Text>
                      <Text style={s.cardMetaDot}>·</Text>
                      <Text style={s.cardMetaText}>{formatDate(item.started_at)}</Text>
                    </View>
                  </View>
                  <View style={s.cardRight}>
                    {item.was_escalated && (
                      <View style={s.escalatedPill}>
                        <Ionicons name="warning-outline" size={9} color="#F59E0B" />
                        <Text style={s.escalatedText}>Escaladé</Text>
                      </View>
                    )}
                    <View style={[s.sentimentPill, {
                      backgroundColor: `${sentiment.color}12`,
                      borderColor: `${sentiment.color}25`,
                    }]}>
                      <View style={[s.dot, { backgroundColor: sentiment.color }]} />
                      <Text style={[s.sentimentPillText, { color: sentiment.color }]}>
                        {sentiment.label}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={13} color="#2A3A4A" />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

// ── Composant stat card ────────────────────────────────

function StatCard({ icon, color, label, value }: {
  icon: string; color: string; label: string; value: string;
}) {
  return (
    <View style={sc.card}>
      <Ionicons name={icon as any} size={14} color={color} />
      <Text style={sc.value}>{value}</Text>
      <Text style={sc.label}>{label}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  list:      { paddingBottom: 100 },

  // Header
  pageHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
  },
  pageTitle:   { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle:{ fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  // KPI — style dashboard streak card
  kpiWrapper: {
    marginHorizontal: 20,
    height: 120,
    marginBottom: 16,
    position: 'relative',
  },
  kpiShadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 120,
    backgroundColor: '#0A6A9A',
    borderRadius: 20,
  },
  kpiCard: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 116,
    backgroundColor: BLUE,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  kpiLeft:  { gap: 6 },
  kpiLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 1 },
  kpiValue: { fontSize: 48, fontWeight: '900', color: '#fff', lineHeight: 52 },
  kpiBadges:{ flexDirection: 'row', gap: 8 },
  kpiRight: {},
  kpiCircle:{
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },

  // Badges KPI
  dot: { width: 5, height: 5, borderRadius: 3 },
  badgeSuccess: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  badgeSuccessText: { fontSize: 11, color: '#fff', fontWeight: '700' },
  badgeWarn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  badgeWarnText: { fontSize: 11, color: '#fff', fontWeight: '700' },

  // Stats row
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },

  // Section
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 10, fontWeight: '800',
    color: '#2A3A4A', letterSpacing: 2,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: SURFACE },

  // Cards liste
  card: {
    flexDirection: 'row',
    backgroundColor: SURFACE,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
  },
  sentimentBar: { width: 3 },
  cardContent:  { flex: 1, paddingHorizontal: 12, paddingVertical: 12 },
  cardMain:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sentimentBox: {
    width: 34, height: 34, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  cardInfo:     { flex: 1 },
  cardTopic:    { fontSize: 14, fontWeight: '700', color: '#E2E8F0' },
  cardMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  cardMetaText: { fontSize: 11, color: '#3A4A5A', fontWeight: '500' },
  cardMetaDot:  { fontSize: 11, color: '#2A3A4A' },
  cardRight:    { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
  sentimentPill:{
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 6, paddingVertical: 3,
    borderRadius: 6, borderWidth: 1,
  },
  sentimentPillText: { fontSize: 9, fontWeight: '700' },
  escalatedPill:{
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#1C1107',
    paddingHorizontal: 6, paddingVertical: 3,
    borderRadius: 5, borderWidth: 1, borderColor: '#2D1B0A',
  },
  escalatedText:{ fontSize: 9, color: '#F59E0B', fontWeight: '700' },

  // Empty
  empty: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', gap: 12,
    paddingHorizontal: 40, paddingTop: 60,
  },
  emptyIconBox: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: SURFACE,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: BORDER, marginBottom: 4,
  },
  emptyTitle:   { fontSize: 17, fontWeight: '800', color: '#E2E8F0' },
  emptySubtitle:{ fontSize: 13, color: '#3A4A5A', textAlign: 'center', lineHeight: 20 },
});

const sc = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: SURFACE,
    borderRadius: 12, padding: 12, gap: 4,
    borderWidth: 1, borderColor: BORDER,
  },
  value: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  label: { fontSize: 9, color: '#2A3A4A', fontWeight: '800', letterSpacing: 0.8 },
});