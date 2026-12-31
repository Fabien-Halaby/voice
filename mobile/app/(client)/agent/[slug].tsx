import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet,
  TouchableOpacity, ActivityIndicator, Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { agentAPI } from '../../../services/api';

const BLUE    = '#1CB0F6';
const INDIGO  = '#6366F1';
const BG      = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';

export default function AgentProfile() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [agent, setAgent]     = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // L'écran reste monté d'un agent à l'autre : on vide l'ancien agent tout de
  // suite, sinon le bouton Appeler pouvait appeler l'entreprise précédente.
  useEffect(() => {
    let cancelled = false;
    setAgent(null);
    setLoading(true);
    agentAPI.getPublic(slug)
      .then(data => { if (!cancelled) setAgent(data); })
      .catch(() => { if (!cancelled) setAgent(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  if (!agent?.company_name) {
    return (
      <View style={s.centered}>
        <Ionicons name="alert-circle-outline" size={48} color="#3A4A5A" />
        <Text style={s.errorText}>Agent introuvable</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.backLink}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>

      {/* ── Header ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={18} color="#E2E8F0" />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>{agent.company_name}</Text>
        <View style={{ width: 34 }} />
      </View>

      {/* ── Contenu centré ── */}
      <View style={s.content}>

        <View style={s.avatarOuter}>
          <View style={s.avatarInner}>
            <Text style={s.avatarText}>{agent.company_name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={s.onlineDot} />
        </View>

        <Text style={s.companyName}>{agent.company_name}</Text>
        <Text style={s.agentName}>{agent.name}</Text>

        {agent.company_description ? (
          <Text style={s.description}>{agent.company_description}</Text>
        ) : null}

        <View style={s.infoRow}>
          <InfoChip icon="language-outline" color={BLUE}    value={agent.language?.toUpperCase() || '—'} />
          <InfoChip icon="mic-outline"       color={INDIGO}  value={agent.voice_gender === 'female' ? '♀ Féminine' : '♂ Masculine'} />
          <InfoChip icon="happy-outline"     color="#10B981" value={
            agent.personality === 'friendly' ? 'Amical' :
            agent.personality === 'formal'   ? 'Formel' : 'Pro'
          } />
        </View>

        <View style={s.statusBadge}>
          <View style={s.statusDot} />
          <Text style={s.statusText}>Agent disponible 24h/7j</Text>
        </View>

      </View>

      {/* ── Bouton appeler ── */}
      <View style={s.callSection}>
        <View style={s.callBtnWrapper}>
          <View style={s.callBtnShadow} />
          <TouchableOpacity
            style={s.callBtn}
            onPress={() => router.push(`/(client)/call/${agent.company_id}`)}
            activeOpacity={0.85}
          >
            <Ionicons name="call" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={s.callLabel}>Appeler l'agent</Text>

        <TouchableOpacity
          style={s.writeBtn}
          onPress={() => router.push(`/(client)/chat/${agent.company_id}`)}
          activeOpacity={0.85}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={BLUE} />
          <Text style={s.writeText}>Écrire à l'agent</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

function InfoChip({ icon, color, value }: { icon: string; color: string; value: string }) {
  return (
    <View style={[chip.wrapper, { borderColor: `${color}30`, backgroundColor: `${color}12` }]}>
      <Ionicons name={icon as any} size={13} color={color} />
      <Text style={[chip.text, { color }]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG, gap: 12 },
  errorText: { fontSize: 15, color: '#3A4A5A', fontWeight: '600' },
  backLink:  { fontSize: 14, color: BLUE, fontWeight: '700', marginTop: 4 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 52 : 40,
    paddingBottom: 14,
    backgroundColor: BG,
    borderBottomWidth: 1, borderBottomColor: SURFACE,
  },
  backBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: SURFACE, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: BORDER,
  },
  headerTitle: {
    fontSize: 16, fontWeight: '700', color: '#E2E8F0',
    flex: 1, textAlign: 'center', marginHorizontal: 12,
  },

  content: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32, gap: 10,
  },

  avatarOuter: {
    width: 110, height: 110,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 8, position: 'relative',
  },
  avatarInner: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: `${INDIGO}20`,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: `${INDIGO}40`,
  },
  avatarText:  { fontSize: 44, fontWeight: '900', color: INDIGO },
  onlineDot: {
    position: 'absolute', bottom: 4, right: 4,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: '#10B981',
    borderWidth: 3, borderColor: BG,
  },

  companyName: { fontSize: 24, fontWeight: '900', color: '#FFFFFF', textAlign: 'center' },
  agentName:   { fontSize: 14, color: '#4A5568', fontWeight: '600', textAlign: 'center' },
  description: { fontSize: 13, color: '#3A4A5A', textAlign: 'center', lineHeight: 20, marginTop: 4 },

  infoRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#10B98115',
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: '#10B98130',
    marginTop: 8,
  },
  statusDot:  { width: 7, height: 7, borderRadius: 4, backgroundColor: '#10B981' },
  statusText: { fontSize: 12, color: '#10B981', fontWeight: '700' },

  callSection: {
    alignItems: 'center', gap: 10,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80,
  },
  callBtnWrapper: { width: 72, height: 72, position: 'relative' },
  callBtnShadow:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 72, borderRadius: 36, backgroundColor: '#0A6A9A' },
  callBtn: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 68,
    backgroundColor: BLUE, borderRadius: 34,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: BLUE, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 12, elevation: 8,
  },
  callLabel: { fontSize: 13, color: '#4A5568', fontWeight: '600' },
  writeBtn:  { marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14, borderWidth: 2, borderColor: `${BLUE}50`, backgroundColor: `${BLUE}12` },
  writeText: { fontSize: 13, color: BLUE, fontWeight: '800' },
});

const chip = StyleSheet.create({
  wrapper: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  text:    { fontSize: 11, fontWeight: '700' },
});