import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { callAPI } from '../../../services/api';
import { Call } from '../../../types';
import { COLORS } from '../../../constants';

export default function CallsScreen() {
  const router = useRouter();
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
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    });
  }

  function getSentimentColor(sentiment: string) {
    switch (sentiment) {
      case 'positive': return COLORS.success;
      case 'negative': return COLORS.error;
      default: return COLORS.warning;
    }
  }

  function getSentimentIcon(sentiment: string) {
    switch (sentiment) {
      case 'positive': return 'happy-outline';
      case 'negative': return 'sad-outline';
      default: return 'remove-circle-outline';
    }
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
        <Text style={styles.title}>Appels</Text>
        <Text style={styles.subtitle}>{calls.length} appel{calls.length > 1 ? 's' : ''}</Text>
      </View>

      {calls.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="call-outline" size={64} color={COLORS.border} />
          <Text style={styles.emptyTitle}>Aucun appel</Text>
          <Text style={styles.emptySubtitle}>
            Les appels apparaîtront ici une fois que vos clients contacteront votre agent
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
            <TouchableOpacity
              style={styles.callCard}
              onPress={() => router.push(`/(company)/calls/${item.id}`)}
            >
              <View style={styles.callLeft}>
                <View style={[styles.sentimentIcon, { backgroundColor: `${getSentimentColor(item.sentiment)}20` }]}>
                  <Ionicons
                    name={getSentimentIcon(item.sentiment) as any}
                    size={20}
                    color={getSentimentColor(item.sentiment)}
                  />
                </View>
                <View style={styles.callInfo}>
                  <Text style={styles.callTopic}>
                    {item.main_topic || 'Appel sans sujet'}
                  </Text>
                  <Text style={styles.callDate}>{formatDate(item.started_at)}</Text>
                </View>
              </View>

              <View style={styles.callRight}>
                <View style={styles.callMeta}>
                  <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                  <Text style={styles.callDuration}>{formatDuration(item.duration_sec)}</Text>
                </View>
                {item.was_escalated && (
                  <View style={styles.escalatedBadge}>
                    <Text style={styles.escalatedText}>Escaladé</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
              </View>
            </TouchableOpacity>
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  emptySubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  callCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  callLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  sentimentIcon: {
    width: 40, height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callInfo: { flex: 1 },
  callTopic: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  callDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  callRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  callMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  callDuration: { fontSize: 12, color: COLORS.textSecondary },
  escalatedBadge: {
    backgroundColor: `${COLORS.warning}20`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  escalatedText: { fontSize: 10, color: COLORS.warning, fontWeight: '600' },
});