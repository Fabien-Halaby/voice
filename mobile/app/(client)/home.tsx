import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
  TextInput, RefreshControl, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { agentAPI, callAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { AgentPublic, Call } from '../../types';

const BLUE    = '#1CB0F6';
const INDIGO  = '#6366F1';
const BG      = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';

const MOCK_AGENTS: AgentPublic[] = [
  { id: '1', name: 'Sophie', slug: 'dr-rakoto',   language: 'fr', personality: 'professional', voice_gender: 'female', company_id: 'c1', company_name: 'Cabinet Dr. Rakoto',    company_description: 'Médecin généraliste' },
  { id: '2', name: 'Alex',   slug: 'techsupport', language: 'fr', personality: 'friendly',     voice_gender: 'male',   company_id: 'c2', company_name: 'TechSupport Pro',       company_description: 'Support informatique' },
  { id: '3', name: 'Marie',  slug: 'airtravel',   language: 'fr', personality: 'friendly',     voice_gender: 'female', company_id: 'c3', company_name: 'AirTravel Agency',      company_description: 'Agence de voyage' },
];

const MOCK_CALLS: Call[] = [
  { id: '1', agent_id: '1', client_id: '', company_id: 'c1', duration_sec: 68,  transcript: '', summary: 'Rendez-vous confirmé pour le 15 mars.', main_topic: 'Prise de RDV', sentiment: 'positive', was_escalated: false, started_at: new Date(Date.now() - 3600000).toISOString(),  ended_at: '' },
  { id: '2', agent_id: '2', client_id: '', company_id: 'c2', duration_sec: 187, transcript: '', summary: 'Problème résolu après diagnostic.',      main_topic: 'Support PC',   sentiment: 'neutral',  was_escalated: false, started_at: new Date(Date.now() - 86400000).toISOString(), ended_at: '' },
];

export default function ClientHome() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [agents, setAgents]           = useState<AgentPublic[]>([]);
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [search, setSearch]           = useState('');

  async function load() {
    try {
      const data = await agentAPI.getAllPublic();
      setAgents(data.agents || []);
    } catch {
      setAgents(MOCK_AGENTS);
    }
    try {
      const data = await callAPI.getHistory();
      setRecentCalls(data.calls?.slice(0, 3) || []);
    } catch {
      setRecentCalls(MOCK_CALLS);
    }
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/landing');
  }

  const filtered = agents.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.company_name.toLowerCase().includes(search.toLowerCase())
  );

  function getSentiment(sent: string) {
    switch (sent) {
      case 'positive': return { color: '#10B981', icon: 'happy'         as any };
      case 'negative': return { color: '#EF4444', icon: 'sad'           as any };
      default:         return { color: '#F59E0B', icon: 'remove-circle' as any };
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

      {/* ── Header ── */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <LottieView
            source={require('../../assets/animations/ChatAi.json')}
            autoPlay loop style={s.logo}
          />
          <View>
            <Text style={s.greeting}>Bonjour,</Text>
            <Text style={s.userName}>{user?.full_name || 'Client'}</Text>
          </View>
        </View>
        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#4A5568" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
        contentContainerStyle={s.list}

        ListHeaderComponent={() => (
          <View>
            {/* Search */}
            <View style={s.searchBox}>
              <Ionicons name="search-outline" size={16} color="#3A4A5A" />
              <TextInput
                style={s.searchInput}
                placeholder="Rechercher un agent ou une entreprise..."
                placeholderTextColor="#3A4A5A"
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#3A4A5A" />
                </TouchableOpacity>
              )}
            </View>

            {/* Banner */}
            <View style={s.banner}>
              <View style={s.liveIndicator}>
                <View style={s.liveDot} />
                <View style={s.liveRing} />
              </View>
              <View>
                <Text style={s.bannerLabel}>AGENTS DISPONIBLES</Text>
                <Text style={s.bannerValue}>{agents.length} agent{agents.length > 1 ? 's' : ''} en ligne</Text>
              </View>
            </View>

            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>AGENTS</Text>
              <View style={s.sectionLine} />
            </View>
          </View>
        )}

        renderItem={({ item: agent }) => (
          <TouchableOpacity
            style={s.agentCard}
            onPress={() => router.push(`/(client)/agent/${agent.slug}`)}
            activeOpacity={0.75}
          >
            {/* Avatar */}
            <View style={s.avatarBox}>
              <Text style={s.avatarText}>{agent.company_name.charAt(0).toUpperCase()}</Text>
              <View style={s.onlineDot} />
            </View>

            {/* Infos */}
            <View style={s.agentInfo}>
              <Text style={s.companyName}>{agent.company_name}</Text>
              <Text style={s.agentName}>{agent.name}</Text>
              <View style={s.badges}>
                <View style={s.badge}>
                  <Text style={s.badgeText}>{agent.language.toUpperCase()}</Text>
                </View>
                <View style={s.badge}>
                  <Text style={s.badgeText}>
                    {agent.voice_gender === 'female' ? '♀ Féminine' : '♂ Masculine'}
                  </Text>
                </View>
                <View style={s.badge}>
                  <Text style={s.badgeText}>
                    {agent.personality === 'friendly' ? 'Amical' :
                     agent.personality === 'formal'   ? 'Formel' : 'Pro'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Bouton appeler */}
            <View style={s.callBtnWrapper}>
              <View style={s.callBtnShadow} />
              <View style={s.callBtn}>
                <Ionicons name="call" size={16} color="#fff" />
              </View>
            </View>
          </TouchableOpacity>
        )}

        ListEmptyComponent={() => (
          <View style={s.empty}>
            <Ionicons name="search-outline" size={40} color="#2A3A4A" />
            <Text style={s.emptyText}>Aucun agent trouvé</Text>
          </View>
        )}

        ListFooterComponent={() => recentCalls.length > 0 ? (
          <View>
            <View style={[s.sectionRow, { marginTop: 8 }]}>
              <Text style={s.sectionTitle}>APPELS RÉCENTS</Text>
              <View style={s.sectionLine} />
            </View>

            <View style={s.recentCard}>
              {recentCalls.map((call, i) => {
                const sent    = getSentiment(call.sentiment);
                const agent   = agents.find(a => a.company_id === call.company_id);
                return (
                  <TouchableOpacity
                    key={call.id}
                    style={[s.recentRow, i < recentCalls.length - 1 && s.recentBorder]}
                    onPress={() => agent && router.push(`/(client)/agent/${agent.slug}`)}
                    activeOpacity={0.75}
                  >
                    <View style={[s.sentimentBox, { backgroundColor: `${sent.color}20` }]}>
                      <Ionicons name={sent.icon} size={16} color={sent.color} />
                    </View>
                    <View style={s.recentInfo}>
                      <Text style={s.recentCompany}>{agent?.company_name || '—'}</Text>
                      <Text style={s.recentTopic} numberOfLines={1}>
                        {call.main_topic || 'Appel sans sujet'}
                      </Text>
                      {call.summary ? (
                        <Text style={s.recentSummary} numberOfLines={1}>{call.summary}</Text>
                      ) : null}
                      <View style={s.recentMeta}>
                        <Text style={s.recentMetaText}>{formatDuration(call.duration_sec)}</Text>
                        <Text style={s.metaDot}>·</Text>
                        <Text style={s.recentMetaText}>{formatDate(call.started_at)}</Text>
                      </View>
                    </View>
                    {agent && (
                      <TouchableOpacity
                        style={s.recallBtn}
                        onPress={() => router.push(`/(client)/agent/${agent.slug}`)}
                      >
                        <Ionicons name="call" size={14} color={BLUE} />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={{ height: 100 }} />
          </View>
        ) : <View style={{ height: 100 }} />}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  list:      { paddingHorizontal: 20 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 52 : 40,
    paddingBottom: 12,
    backgroundColor: BG,
    borderBottomWidth: 1, borderBottomColor: SURFACE,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logo:       { width: 52, height: 52 },
  greeting:   { fontSize: 12, color: '#4A5568', fontWeight: '500' },
  userName:   { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  logoutBtn:  { width: 34, height: 34, borderRadius: 10, backgroundColor: SURFACE, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: BORDER },

  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: SURFACE, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: BORDER,
    marginTop: 16, marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#E2E8F0', paddingVertical: 0 },

  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: INDIGO, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14,
    marginBottom: 20,
    shadowColor: INDIGO, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  liveIndicator: { width: 26, height: 26, justifyContent: 'center', alignItems: 'center' },
  liveDot:       { width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff', position: 'absolute' },
  liveRing:      { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', position: 'absolute' },
  bannerLabel:   { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 1.5 },
  bannerValue:   { fontSize: 15, color: '#fff', fontWeight: '800', marginTop: 2 },

  sectionRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 10, fontWeight: '800', color: '#2A3A4A', letterSpacing: 2 },
  sectionLine:  { flex: 1, height: 1, backgroundColor: SURFACE },

  // Agent card
  agentCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: SURFACE, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 8, gap: 12,
    borderWidth: 1, borderColor: BORDER,
  },
  avatarBox: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: `${INDIGO}25`,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: `${INDIGO}40`,
    position: 'relative', flexShrink: 0,
  },
  avatarText: { fontSize: 20, fontWeight: '900', color: INDIGO },
  onlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2, borderColor: SURFACE,
  },
  agentInfo:   { flex: 1, gap: 3 },
  companyName: { fontSize: 14, fontWeight: '800', color: '#E2E8F0' },
  agentName:   { fontSize: 12, color: '#4A5568', fontWeight: '500' },
  badges:      { flexDirection: 'row', gap: 5, flexWrap: 'wrap', marginTop: 2 },
  badge:       { backgroundColor: '#FFFFFF08', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, borderWidth: 1, borderColor: '#FFFFFF12' },
  badgeText:   { fontSize: 10, color: '#6A7A8A', fontWeight: '600' },

  callBtnWrapper: { width: 38, height: 38, position: 'relative', flexShrink: 0 },
  callBtnShadow:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 38, borderRadius: 11, backgroundColor: '#0A6A9A' },
  callBtn:        { position: 'absolute', top: 0, left: 0, right: 0, height: 35, backgroundColor: BLUE, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },

  empty:     { alignItems: 'center', gap: 10, paddingTop: 60 },
  emptyText: { fontSize: 14, color: '#3A4A5A', fontWeight: '600' },

  // Appels récents
  recentCard:   { backgroundColor: SURFACE, borderRadius: 14, borderWidth: 1, borderColor: BORDER, overflow: 'hidden', marginBottom: 12 },
  recentRow:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  recentBorder: { borderBottomWidth: 1, borderBottomColor: BORDER },
  sentimentBox: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  recentInfo:   { flex: 1, gap: 2 },
  recentCompany:{ fontSize: 12, fontWeight: '700', color: '#E2E8F0' },
  recentTopic:  { fontSize: 11, color: '#4A5568' },
  recentSummary:{ fontSize: 11, color: '#3A4A5A', fontStyle: 'italic' },
  recentMeta:   { flexDirection: 'row', alignItems: 'center', gap: 4 },
  recentMetaText:{ fontSize: 11, color: '#3A4A5A', fontWeight: '500' },
  metaDot:      { fontSize: 11, color: '#2A3A4A' },
  recallBtn:    { width: 32, height: 32, borderRadius: 9, backgroundColor: `${BLUE}15`, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${BLUE}30` },
});