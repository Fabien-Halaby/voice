import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { callAPI } from '../../services/api';
import { storage } from '../../services/storage';
import { Call, User } from '../../types';
import { COLORS } from '../../constants';
import { useAuth } from '../../hooks/useAuth';

export default function ClientHome() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const token = await storage.getToken();
      if (!token) return; 
      try {
        const [savedUser, callsData] = await Promise.all([
          storage.getUser(),
          callAPI.getHistory(),
        ]);
        setUser(savedUser);
        setRecentCalls(callsData.calls?.slice(0, 3) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const auth = useAuth();
  async function handleLogout() {
    await auth.logout();
    router.replace('/(auth)/landing');
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit',
    });
  }

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour,</Text>
          <Text style={styles.userName}>{user?.full_name || 'Client'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Hero — Appel rapide */}
      <TouchableOpacity
        style={styles.heroCard}
        onPress={() => router.push('/(client)/call')}
      >
        <View style={styles.heroContent}>
          <View style={styles.heroIconContainer}>
            <Ionicons name="mic" size={36} color="#fff" />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>Démarrer un appel</Text>
            <Text style={styles.heroSubtitle}>
              Parlez à un assistant IA instantanément
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.6)" />
      </TouchableOpacity>

      {/* Comment ça marche */}
      <Text style={styles.sectionTitle}>Comment ça marche</Text>
      <View style={styles.stepsContainer}>
        {[
          {
            icon: 'link-outline',
            title: 'Lien reçu',
            desc: 'Recevez un lien de votre prestataire',
          },
          {
            icon: 'mic-outline',
            title: 'Parlez',
            desc: 'Posez vos questions à voix haute',
          },
          {
            icon: 'checkmark-circle-outline',
            title: 'Réponse',
            desc: 'L\'IA répond instantanément',
          },
        ].map((step, i) => (
          <View key={i} style={styles.stepCard}>
            <View style={styles.stepIconContainer}>
              <Ionicons name={step.icon as any} size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepDesc}>{step.desc}</Text>
          </View>
        ))}
      </View>

      {/* Appels récents */}
      {recentCalls.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Appels récents</Text>
            <TouchableOpacity onPress={() => router.push('/(client)/profile')}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.callsList}>
            {recentCalls.map(call => (
              <View key={call.id} style={styles.callItem}>
                <View style={styles.callIcon}>
                  <Ionicons name="call-outline" size={18} color={COLORS.primary} />
                </View>
                <View style={styles.callInfo}>
                  <Text style={styles.callTopic}>
                    {call.main_topic || 'Appel vocal'}
                  </Text>
                  <Text style={styles.callDate}>{formatDate(call.started_at)}</Text>
                </View>
                <Text style={styles.callDuration}>
                  {formatDuration(call.duration_sec)}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 24,
  },
  greeting: { fontSize: 14, color: COLORS.textSecondary },
  userName: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginTop: 2 },
  logoutBtn: { padding: 4 },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
  },
  heroContent: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
  heroIconContainer: {
    width: 60, height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroText: { flex: 1 },
  heroTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  heroSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16, fontWeight: '700',
    color: COLORS.text, marginBottom: 12,
  },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  stepsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  stepCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  stepIconContainer: {
    width: 40, height: 40,
    borderRadius: 10,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  stepDesc: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 16 },
  callsList: { gap: 8 },
  callItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  callIcon: {
    width: 36, height: 36,
    borderRadius: 10,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callInfo: { flex: 1 },
  callTopic: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  callDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  callDuration: { fontSize: 12, color: COLORS.textSecondary },
});