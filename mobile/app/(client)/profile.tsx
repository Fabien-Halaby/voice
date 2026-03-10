import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { callAPI } from '../../services/api';
import { Call } from '../../types';
import { COLORS } from '../../constants';

export default function HistoryScreen() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const data = await callAPI.getHistory();
      setCalls(data.calls || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, []);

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
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        <Text style={styles.subtitle}>{calls.length} appel{calls.length > 1 ? 's' : ''}</Text>
      </View>

      {calls.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="time-outline" size={64} color={COLORS.border} />
          <Text style={styles.emptyTitle}>Aucun appel</Text>
          <Text style={styles.emptySubtitle}>
            Vos appels apparaîtront ici après votre première conversation
          </Text>
        </View>
      ) : (
        <FlatList
          data={calls}
          keyExtractor={item => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <View style={styles.callCard}>
              <View style={styles.callIconContainer}>
                <Ionicons name="call-outline" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.callInfo}>
                <Text style={styles.callTopic}>
                  {item.main_topic || 'Appel vocal'}
                </Text>
                <Text style={styles.callDate}>{formatDate(item.started_at)}</Text>
                {item.summary ? (
                  <Text style={styles.callSummary} numberOfLines={2}>
                    {item.summary}
                  </Text>
                ) : null}
              </View>
              <View style={styles.callMeta}>
                <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                <Text style={styles.callDuration}>{formatDuration(item.duration_sec)}</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  header: { paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  empty: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  emptySubtitle: {
    fontSize: 14, color: COLORS.textSecondary,
    textAlign: 'center', lineHeight: 20,
  },
  callCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  callIconContainer: {
    width: 40, height: 40,
    borderRadius: 10,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callInfo: { flex: 1, gap: 4 },
  callTopic: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  callDate: { fontSize: 12, color: COLORS.textSecondary },
  callSummary: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18, marginTop: 4 },
  callMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  callDuration: { fontSize: 12, color: COLORS.textSecondary },
});