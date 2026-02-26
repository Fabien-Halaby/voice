import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { callAPI } from '../../../services/api';
import { Call } from '../../../types';

const BLUE = '#1CB0F6';
const BG = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER = '#1E2D40';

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

  //useEffect(() => { load(); }, []);
  useEffect(() => {
    // MOCK — à supprimer après test
    setCalls([
      {
        id: '1',
        main_topic: 'Problème de livraison',
        started_at: new Date().toISOString(),
        duration_sec: 187,
        sentiment: 'negative',
        was_escalated: true,
        summary: 'Client mécontent de son colis non reçu.',
        agent_id: '',
        client_id: '',
        company_id: '',
        transcript: '',
        ended_at: ''
      },
      {
        id: '2',
        main_topic: 'Demande de remboursement',
        started_at: new Date(Date.now() - 3600000).toISOString(),
        duration_sec: 94,
        sentiment: 'neutral',
        was_escalated: false,
        summary: 'Client souhaite un remboursement partiel.',
        agent_id: '',
        client_id: '',
        company_id: '',
        transcript: '',
        ended_at: ''
      },
      {
        id: '3',
        main_topic: 'Renseignement horaires',
        started_at: new Date(Date.now() - 7200000).toISOString(),
        duration_sec: 42,
        sentiment: 'positive',
        was_escalated: false,
        summary: 'Client satisfait, question simple résolue.',
        agent_id: '',
        client_id: '',
        company_id: '',
        transcript: '',
        ended_at: ''
      },
      {
        id: '4',
        main_topic: 'Réservation table',
        started_at: new Date(Date.now() - 86400000).toISOString(),
        duration_sec: 68,
        sentiment: 'positive',
        was_escalated: false,
        summary: 'Réservation confirmée pour 4 personnes.',
        agent_id: '',
        client_id: '',
        company_id: '',
        transcript: '',
        ended_at: ''
      },
      {
        id: '5',
        main_topic: 'Réclamation produit défectueux',
        started_at: new Date(Date.now() - 172800000).toISOString(),
        duration_sec: 312,
        sentiment: 'negative',
        was_escalated: true,
        summary: 'Produit endommagé à la réception.',
        agent_id: '',
        client_id: '',
        company_id: '',
        transcript: '',
        ended_at: ''
      },
    ]);
    setLoading(false);
  }, []);
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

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

  function getSentiment(sentiment: string): { color: string; icon: any; label: string } {
    switch (sentiment) {
      case 'positive': return { color: '#10B981', icon: 'happy-outline', label: 'Positif' };
      case 'negative': return { color: '#EF4444', icon: 'sad-outline', label: 'Négatif' };
      default:         return { color: '#F59E0B', icon: 'remove-circle-outline', label: 'Neutre' };
    }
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

      {/* ── Titre section ── */}
      <View style={s.pageHeader}>
        <View>
          <Text style={s.pageTitle}>Appels</Text>
          <Text style={s.pageSubtitle}>
            {calls.length} appel{calls.length > 1 ? 's' : ''} au total
          </Text>
        </View>
        {calls.length > 0 && (
          <View style={s.countBadge}>
            <Text style={s.countBadgeText}>{calls.length}</Text>
          </View>
        )}
      </View>

      {calls.length === 0 ? (
        /* ── État vide ── */
        <View style={s.empty}>
          <View style={s.emptyIconBox}>
            <Ionicons name="call-outline" size={32} color="#2A3A4A" />
          </View>
          <Text style={s.emptyTitle}>Aucun appel</Text>
          <Text style={s.emptySubtitle}>
            Les appels apparaîtront ici dès que vos clients contacteront votre agent
          </Text>
        </View>
      ) : (
        <FlatList
          data={calls}
          keyExtractor={item => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />
          }
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const sentiment = getSentiment(item.sentiment);
            return (
              <TouchableOpacity
                style={s.card}
                onPress={() => router.push(`/(company)/calls/${item.id}`)}
                activeOpacity={0.75}
              >
                {/* Barre colorée sentiment à gauche */}
                <View style={[s.sentimentBar, { backgroundColor: sentiment.color }]} />

                {/* Contenu */}
                <View style={s.cardContent}>
                  <View style={s.cardTop}>
                    {/* Icône sentiment */}
                    <View style={[s.sentimentBox, { backgroundColor: `${sentiment.color}15` }]}>
                      <Ionicons name={sentiment.icon} size={18} color={sentiment.color} />
                    </View>

                    {/* Infos */}
                    <View style={s.cardInfo}>
                      <Text style={s.cardTopic} numberOfLines={1}>
                        {item.main_topic || 'Appel sans sujet'}
                      </Text>
                      <Text style={s.cardDate}>{formatDate(item.started_at)}</Text>
                    </View>

                    {/* Chevron */}
                    <Ionicons name="chevron-forward" size={14} color="#2A3A4A" />
                  </View>

                  {/* Footer card */}
                  <View style={s.cardFooter}>
                    <View style={s.footerItem}>
                      <Ionicons name="time-outline" size={11} color="#3A4A5A" />
                      <Text style={s.footerText}>{formatDuration(item.duration_sec)}</Text>
                    </View>

                    <View style={[s.sentimentPill, { backgroundColor: `${sentiment.color}12`, borderColor: `${sentiment.color}25` }]}>
                      <View style={[s.sentimentDot, { backgroundColor: sentiment.color }]} />
                      <Text style={[s.sentimentPillText, { color: sentiment.color }]}>
                        {sentiment.label}
                      </Text>
                    </View>

                    {item.was_escalated && (
                      <View style={s.escalatedPill}>
                        <Ionicons name="warning-outline" size={10} color="#F59E0B" />
                        <Text style={s.escalatedText}>Escaladé</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },

  // Header page
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  pageTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle: { fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },
  countBadge: {
    backgroundColor: SURFACE,
    borderWidth: 1, borderColor: BORDER,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8,
  },
  countBadgeText: { fontSize: 13, color: BLUE, fontWeight: '800' },

  // Liste
  list: { paddingHorizontal: 20, paddingBottom: 100 },

  // Card
  card: {
    flexDirection: 'row',
    backgroundColor: SURFACE,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
  },
  sentimentBar: {
    width: 3,
    borderRadius: 2,
  },
  cardContent: { flex: 1, padding: 14, gap: 10 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sentimentBox: {
    width: 36, height: 36, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  cardInfo: { flex: 1 },
  cardTopic: { fontSize: 14, fontWeight: '700', color: '#E2E8F0' },
  cardDate: { fontSize: 11, color: '#3A4A5A', marginTop: 2, fontWeight: '500' },

  // Footer
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: '#3A4A5A', fontWeight: '600' },
  sentimentPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 6, borderWidth: 1,
  },
  sentimentDot: { width: 5, height: 5, borderRadius: 3 },
  sentimentPillText: { fontSize: 10, fontWeight: '700' },
  escalatedPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1C1107',
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 6, borderWidth: 1, borderColor: '#2D1B0A',
  },
  escalatedText: { fontSize: 10, color: '#F59E0B', fontWeight: '700' },

  // Empty
  empty: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', gap: 12,
    paddingHorizontal: 40,
  },
  emptyIconBox: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: SURFACE,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: BORDER,
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: '#E2E8F0' },
  emptySubtitle: {
    fontSize: 13, color: '#3A4A5A',
    textAlign: 'center', lineHeight: 20, fontWeight: '500',
  },
});