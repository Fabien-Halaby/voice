import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';

const BLUE    = '#1CB0F6';
const INDIGO  = '#6366F1';
const BG      = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';

export default function ClientProfile() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion', style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/landing');
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={s.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={s.scroll}
    >
      {/* ── Titre ── */}
      <View style={s.pageHeader}>
        <Text style={s.pageTitle}>Profil</Text>
        <Text style={s.pageSubtitle}>Mon compte</Text>
      </View>

      {/* ── Avatar + infos ── */}
      <View style={s.profileCard}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>
            {user?.full_name?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>
        <View style={s.profileInfo}>
          <Text style={s.profileName}>{user?.full_name}</Text>
          <Text style={s.profileEmail}>{user?.email}</Text>
          <View style={s.roleBadge}>
            <Ionicons name="person-outline" size={11} color={BLUE} />
            <Text style={s.roleBadgeText}>Client</Text>
          </View>
        </View>
      </View>

      {/* ── Infos ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>MON COMPTE</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.card}>
        <InfoRow icon="person-outline"  color={INDIGO}    label="Nom complet" value={user?.full_name || '—'} />
        <InfoRow icon="mail-outline"    color={BLUE}      label="Email"       value={user?.email    || '—'} border />
        <InfoRow icon="shield-outline"  color="#10B981"   label="Rôle"        value="Client"                border />
      </View>

      {/* ── Devenir Pro ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>UPGRADE</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.proCard}>
        <View style={s.proLeft}>
          <View style={s.proIconBox}>
            <Ionicons name="rocket-outline" size={22} color={INDIGO} />
          </View>
          <View style={s.proText}>
            <Text style={s.proTitle}>Devenir Pro</Text>
            <Text style={s.proSub}>Créez votre agent IA et recevez des appels</Text>
          </View>
        </View>
        <TouchableOpacity style={s.proBtn}>
          <Text style={s.proBtnText}>Bientôt</Text>
        </TouchableOpacity>
      </View>

      {/* ── Actions ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>PARAMÈTRES</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.card}>
        <TouchableOpacity style={s.actionRow}>
          <View style={[s.actionIcon, { backgroundColor: `${BLUE}15` }]}>
            <Ionicons name="lock-closed-outline" size={17} color={BLUE} />
          </View>
          <Text style={s.actionText}>Changer le mot de passe</Text>
          <Ionicons name="chevron-forward" size={14} color="#2A3A4A" />
        </TouchableOpacity>

        <View style={s.divider} />

        <TouchableOpacity style={s.actionRow}>
          <View style={[s.actionIcon, { backgroundColor: '#10B98115' }]}>
            <Ionicons name="notifications-outline" size={17} color="#10B981" />
          </View>
          <Text style={s.actionText}>Notifications</Text>
          <Ionicons name="chevron-forward" size={14} color="#2A3A4A" />
        </TouchableOpacity>

        <View style={s.divider} />

        <TouchableOpacity style={s.actionRow} onPress={handleLogout}>
          <View style={[s.actionIcon, { backgroundColor: '#EF444415' }]}>
            <Ionicons name="log-out-outline" size={17} color="#EF4444" />
          </View>
          <Text style={[s.actionText, { color: '#EF4444' }]}>Déconnexion</Text>
          <Ionicons name="chevron-forward" size={14} color="#EF444450" />
        </TouchableOpacity>
      </View>

      <Text style={s.version}>VoiceDesk v1.0.0</Text>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function InfoRow({ icon, color, label, value, border }: {
  icon: string; color: string; label: string; value: string; border?: boolean;
}) {
  return (
    <View style={[ir.row, border && ir.border]}>
      <View style={[ir.iconBox, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <View style={ir.text}>
        <Text style={ir.label}>{label}</Text>
        <Text style={ir.value}>{value}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scroll:    { paddingHorizontal: 20 },

  pageHeader:   { paddingTop: Platform.OS === 'ios' ? 52 : 40, paddingBottom: 20 },
  pageTitle:    { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle: { fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  profileCard: {
    backgroundColor: SURFACE, borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: BORDER,
    flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24,
  },
  avatar: {
    width: 60, height: 60, borderRadius: 18,
    backgroundColor: `${INDIGO}20`,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: `${INDIGO}40`,
  },
  avatarText:   { fontSize: 24, fontWeight: '900', color: INDIGO },
  profileInfo:  { flex: 1, gap: 4 },
  profileName:  { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  profileEmail: { fontSize: 13, color: '#4A5568' },
  roleBadge:    { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: `${BLUE}15`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: `${BLUE}25` },
  roleBadgeText:{ fontSize: 10, color: BLUE, fontWeight: '700' },

  sectionRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  sectionTitle: { fontSize: 10, fontWeight: '800', color: '#2A3A4A', letterSpacing: 2 },
  sectionLine:  { flex: 1, height: 1, backgroundColor: SURFACE },

  card: {
    backgroundColor: SURFACE, borderRadius: 14,
    borderWidth: 1, borderColor: BORDER,
    overflow: 'hidden', marginBottom: 24,
  },
  divider: { height: 1, backgroundColor: BORDER },

  // Pro card
  proCard: {
    backgroundColor: SURFACE, borderRadius: 14,
    borderWidth: 1, borderColor: `${INDIGO}30`,
    padding: 16, marginBottom: 24,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  proLeft:    { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  proIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: `${INDIGO}20`, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${INDIGO}30` },
  proText:    { flex: 1 },
  proTitle:   { fontSize: 14, fontWeight: '800', color: '#E2E8F0' },
  proSub:     { fontSize: 11, color: '#4A5568', marginTop: 2 },
  proBtn:     { backgroundColor: `${INDIGO}20`, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9, borderWidth: 1, borderColor: `${INDIGO}30` },
  proBtnText: { fontSize: 12, color: INDIGO, fontWeight: '700' },

  // Actions
  actionRow:  { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  actionIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  actionText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#E2E8F0' },

  version: { textAlign: 'center', fontSize: 11, color: '#2A3A4A', marginBottom: 8 },
});

const ir = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  border: { borderTopWidth: 1, borderTopColor: BORDER },
  iconBox:{ width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  text:   { flex: 1, gap: 2 },
  label:  { fontSize: 10, color: '#3A4A5A', fontWeight: '700', letterSpacing: 0.5 },
  value:  { fontSize: 14, color: '#E2E8F0', fontWeight: '600' },
});