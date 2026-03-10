import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { analyticsAPI } from '../../services/api';
import { Analytics } from '../../types';

const BLUE   = '#1CB0F6';
const INDIGO = '#6366F1';
const BG     = '#0D0D1A';
const SURFACE= '#131B2A';
const BORDER = '#1E2D40';

const MOCK: Analytics = {
  total_calls: 42,
  resolved_by_ai: 36,
  escalated: 6,
  avg_duration: 124,
};

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const data = await analyticsAPI.get();
      setAnalytics(data);
    } catch {
      setAnalytics(MOCK);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  const total    = analytics?.total_calls ?? 0;
  const resolved = analytics?.resolved_by_ai ?? 0;
  const escalated= analytics?.escalated ?? 0;
  const avgDur   = analytics?.avg_duration ?? 0;
  const rate     = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const escalRate= total > 0 ? Math.round((escalated / total) * 100) : 0;

  return (
    <ScrollView
      style={s.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
      contentContainerStyle={s.scroll}
    >
      {/* ── Titre ── */}
      <View style={s.pageHeader}>
        <Text style={s.pageTitle}>Analytics</Text>
        <Text style={s.pageSubtitle}>Performance de votre agent IA</Text>
      </View>

      {/* ── KPI banner ── */}
      <View style={s.banner}>
        <View style={s.bannerLeft}>
          <Text style={s.bannerLabel}>TAUX DE RÉSOLUTION IA</Text>
          <Text style={s.bannerValue}>{rate}%</Text>
          <Text style={s.bannerSub}>{resolved} sur {total} appels résolus</Text>
        </View>
        <View style={s.bannerRight}>
          <View style={s.bannerIcon}>
            <Ionicons name="hardware-chip" size={28} color="#fff" />
          </View>
        </View>
      </View>

      {/* ── Stats 2x2 ── */}
      <View style={s.statsGrid}>
        <StatCard
          icon="call-outline"
          color={BLUE}
          label="TOTAL APPELS"
          value={`${total}`}
        />
        <StatCard
          icon="checkmark-circle-outline"
          color="#10B981"
          label="RÉSOLUS IA"
          value={`${resolved}`}
        />
        <StatCard
          icon="warning-outline"
          color="#F59E0B"
          label="ESCALADÉS"
          value={`${escalated}`}
        />
        <StatCard
          icon="time-outline"
          color={INDIGO}
          label="DURÉE MOY."
          value={`${avgDur}s`}
        />
      </View>

      {/* ── Breakdown ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>RÉPARTITION</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.breakdownCard}>
        {/* Résolution */}
        <View style={s.breakdownRow}>
          <View style={s.breakdownLeft}>
            <View style={[s.breakdownDot, { backgroundColor: '#10B981' }]} />
            <Text style={s.breakdownLabel}>Résolus par IA</Text>
          </View>
          <View style={s.breakdownBarWrapper}>
            <View style={[s.breakdownBar, { width: `${rate}%`, backgroundColor: '#10B981' }]} />
          </View>
          <Text style={[s.breakdownPct, { color: '#10B981' }]}>{rate}%</Text>
        </View>

        <View style={s.breakdownDivider} />

        {/* Escalade */}
        <View style={s.breakdownRow}>
          <View style={s.breakdownLeft}>
            <View style={[s.breakdownDot, { backgroundColor: '#F59E0B' }]} />
            <Text style={s.breakdownLabel}>Escaladés</Text>
          </View>
          <View style={s.breakdownBarWrapper}>
            <View style={[s.breakdownBar, { width: `${escalRate}%`, backgroundColor: '#F59E0B' }]} />
          </View>
          <Text style={[s.breakdownPct, { color: '#F59E0B' }]}>{escalRate}%</Text>
        </View>
      </View>

      {/* ── Insights ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>INSIGHTS</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.insightsCard}>
        <InsightRow
          icon="trending-up-outline"
          color="#10B981"
          title="Bonne performance"
          desc={`Votre agent résout ${rate}% des appels sans intervention humaine`}
        />
        <InsightRow
          icon="time-outline"
          color={BLUE}
          title="Temps de réponse"
          desc={`Durée moyenne de ${avgDur}s par appel`}
          border
        />
        {escalated > 0 && (
          <InsightRow
            icon="warning-outline"
            color="#F59E0B"
            title="Attention"
            desc={`${escalated} appel${escalated > 1 ? 's' : ''} nécessite${escalated > 1 ? 'nt' : ''} une révision`}
            border
          />
        )}
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

function StatCard({ icon, color, label, value }: {
  icon: string; color: string; label: string; value: string;
}) {
  return (
    <View style={sc.card}>
      <View style={[sc.iconBox, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={18} color={color} />
      </View>
      <Text style={sc.value}>{value}</Text>
      <Text style={sc.label}>{label}</Text>
    </View>
  );
}

function InsightRow({ icon, color, title, desc, border }: {
  icon: string; color: string; title: string; desc: string; border?: boolean;
}) {
  return (
    <View style={[ir.row, border && ir.border]}>
      <View style={[ir.iconBox, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <View style={ir.text}>
        <Text style={ir.title}>{title}</Text>
        <Text style={ir.desc}>{desc}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  scroll:    { paddingBottom: 24 },

  pageHeader: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  pageTitle:   { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle:{ fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  banner: {
    marginHorizontal: 20, marginBottom: 16,
    backgroundColor: INDIGO,
    borderRadius: 16, paddingHorizontal: 20, paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: INDIGO, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  bannerLeft:  { gap: 4 },
  bannerLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 1.5 },
  bannerValue: { fontSize: 48, fontWeight: '900', color: '#fff', lineHeight: 52 },
  bannerSub:   { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  bannerRight: {},
  bannerIcon:  {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 10, paddingHorizontal: 20, marginBottom: 24,
  },

  sectionRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, paddingHorizontal: 20, marginBottom: 10,
  },
  sectionTitle: { fontSize: 10, fontWeight: '800', color: '#2A3A4A', letterSpacing: 2 },
  sectionLine:  { flex: 1, height: 1, backgroundColor: SURFACE },

  breakdownCard: {
    marginHorizontal: 20, backgroundColor: SURFACE,
    borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: BORDER, marginBottom: 24,
  },
  breakdownRow:       { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  breakdownLeft:      { flexDirection: 'row', alignItems: 'center', gap: 8, width: 110 },
  breakdownDot:       { width: 8, height: 8, borderRadius: 4 },
  breakdownLabel:     { fontSize: 12, color: '#8899AA', fontWeight: '600' },
  breakdownBarWrapper:{ flex: 1, height: 6, backgroundColor: '#1E2D40', borderRadius: 3, overflow: 'hidden' },
  breakdownBar:       { height: '100%', borderRadius: 3 },
  breakdownPct:       { fontSize: 12, fontWeight: '800', width: 36, textAlign: 'right' },
  breakdownDivider:   { height: 1, backgroundColor: BORDER },

  insightsCard: {
    marginHorizontal: 20, backgroundColor: SURFACE,
    borderRadius: 14, borderWidth: 1, borderColor: BORDER, overflow: 'hidden',
  },
});

const sc = StyleSheet.create({
  card: {
    width: '47%', backgroundColor: SURFACE,
    borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: BORDER, gap: 8,
  },
  iconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  value:   { fontSize: 22, fontWeight: '900', color: '#FFFFFF' },
  label:   { fontSize: 9, color: '#2A3A4A', fontWeight: '800', letterSpacing: 0.8 },
});

const ir = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  border: { borderTopWidth: 1, borderTopColor: BORDER },
  iconBox:{ width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  text:   { flex: 1, gap: 2 },
  title:  { fontSize: 14, fontWeight: '700', color: '#E2E8F0' },
  desc:   { fontSize: 12, color: '#4A5568', lineHeight: 18 },
});