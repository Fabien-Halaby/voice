import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
  RefreshControl, Platform
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { callAPI } from '../../services/api';
import { Call } from '../../types';

const BLUE    = '#1CB0F6';
const BG      = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';

export default function ClientCalls() {
  const router = useRouter();
  const [calls, setCalls]       = useState<Call[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const data = await callAPI.getHistory();
      setCalls(data.calls || []);
    } catch {
      setCalls([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(useCallback(() => { load(); }, []));
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

  function getSentiment(sent: string) {
    switch (sent) {
      case 'positive': return { color: '#10B981', icon: 'happy'         as any, label: 'Positif' };
      case 'negative': return { color: '#EF4444', icon: 'sad'           as any, label: 'Négatif' };
      default:         return { color: '#F59E0B', icon: 'remove-circle' as any, label: 'Neutre'  };
    }
  }

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  return (
    <View style={s.container}>
      <FlatList
        data={calls}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
        contentContainerStyle={s.list}

        ListHeaderComponent={() => (
          <View style={s.pageHeader}>
            <Text style={s.pageTitle}>Mes appels</Text>
            <Text style={s.pageSubtitle}>{calls.length} appel{calls.length > 1 ? 's' : ''}</Text>
          </View>
        )}

        ListEmptyComponent={() => (
          <View style={s.empty}>
            <View style={s.emptyIconBox}>
              <Ionicons name="call-outline" size={32} color="#2A3A4A" />
            </View>
            <Text style={s.emptyTitle}>Aucun appel</Text>
            <Text style={s.emptySubtitle}>
              Vos appels apparaîtront ici après votre première conversation
            </Text>
          </View>
        )}

        renderItem={({ item: call }) => {
          const sent = getSentiment(call.sentiment);
          return (
            <View style={s.card}>
              <View style={[s.sentimentBar, { backgroundColor: sent.color }]} />
              <View style={s.cardContent}>

                {/* Top row */}
                <View style={s.cardTop}>
                  <View style={[s.sentimentBox, { backgroundColor: `${sent.color}15` }]}>
                    <Ionicons name={sent.icon} size={16} color={sent.color} />
                  </View>
                  <View style={s.cardInfo}>
                    <Text style={s.cardTopic} numberOfLines={1}>
                      {call.main_topic || 'Appel sans sujet'}
                    </Text>
                    <View style={s.cardMeta}>
                      <Ionicons name="time-outline" size={10} color="#3A4A5A" />
                      <Text style={s.metaText}>{formatDuration(call.duration_sec)}</Text>
                      <Text style={s.metaDot}>·</Text>
                      <Text style={s.metaText}>{formatDate(call.started_at)}</Text>
                    </View>
                  </View>
                  <View style={[s.sentimentPill, {
                    backgroundColor: `${sent.color}12`,
                    borderColor: `${sent.color}25`,
                  }]}>
                    <View style={[s.dot, { backgroundColor: sent.color }]} />
                    <Text style={[s.pillText, { color: sent.color }]}>{sent.label}</Text>
                  </View>
                </View>

                {/* Résumé */}
                {call.summary ? (
                  <Text style={s.summary} numberOfLines={2}>{call.summary}</Text>
                ) : null}

              </View>
            </View>
          );
        }}

        ListFooterComponent={() => <View style={{ height: 100 }} />}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  list:      { paddingHorizontal: 20 },

  pageHeader:   { paddingTop: Platform.OS === 'ios' ? 52 : 40, paddingBottom: 20 },
  pageTitle:    { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle: { fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  card: {
    flexDirection: 'row', backgroundColor: SURFACE,
    borderRadius: 12, marginBottom: 8,
    borderWidth: 1, borderColor: BORDER, overflow: 'hidden',
  },
  sentimentBar: { width: 3 },
  cardContent:  { flex: 1, paddingHorizontal: 12, paddingVertical: 12, gap: 8 },
  cardTop:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sentimentBox: { width: 34, height: 34, borderRadius: 9, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  cardInfo:     { flex: 1 },
  cardTopic:    { fontSize: 14, fontWeight: '700', color: '#E2E8F0' },
  cardMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  metaText:     { fontSize: 11, color: '#3A4A5A', fontWeight: '500' },
  metaDot:      { fontSize: 11, color: '#2A3A4A' },
  sentimentPill:{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 7, borderWidth: 1 },
  dot:          { width: 4, height: 4, borderRadius: 2 },
  pillText:     { fontSize: 10, fontWeight: '700' },
  summary:      { fontSize: 12, color: '#4A5568', lineHeight: 18, fontStyle: 'italic' },

  empty:        { alignItems: 'center', gap: 12, paddingTop: 80, paddingHorizontal: 40 },
  emptyIconBox: { width: 72, height: 72, borderRadius: 20, backgroundColor: SURFACE, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  emptyTitle:   { fontSize: 17, fontWeight: '800', color: '#E2E8F0' },
  emptySubtitle:{ fontSize: 13, color: '#3A4A5A', textAlign: 'center', lineHeight: 20 },
});