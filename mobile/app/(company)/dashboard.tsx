import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, RefreshControl,
  Dimensions
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { analyticsAPI, notificationsAPI, companyAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Analytics, Notification, Company } from '../../types';

const { width } = Dimensions.get('window');
const BLUE = '#1CB0F6';

export default function Dashboard() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const companyData = await companyAPI.getMe();
      setCompany(companyData);
    } catch { setCompany(null); }
    try {
      const analyticsData = await analyticsAPI.get();
      setAnalytics(analyticsData);
    } catch { setAnalytics(null); }
    try {
      const notifData = await notificationsAPI.get();
      // Les alertes « à rappeler » non lues passent en premier.
      const all = notifData.notifications || [];
      const urgent = all.filter(n => n.type === 'escalation' && !n.is_read);
      const others = all.filter(n => !(n.type === 'escalation' && !n.is_read));
      setNotifications([...urgent, ...others].slice(0, 5));
    } catch { setNotifications([]); }
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Recharge à chaque retour sur l'écran, puis toutes les 30 secondes,
  // pour que le patron voie les nouveaux appels et les demandes de rappel.
  useFocusEffect(useCallback(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []));
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

  async function openNotification(n: Notification) {
    if (!n.is_read) {
      setNotifications(list => list.map(x => x.id === n.id ? { ...x, is_read: true } : x));
      notificationsAPI.markRead(n.id).catch(() => {});
    }
    if (n.type === 'appointment') {
      router.push('/(company)/agenda');
    } else if (n.call_id) {
      router.push(`/(company)/calls/${n.call_id}`);
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/landing');
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  const resolutionRate = analytics && analytics.total_calls > 0
    ? Math.round((analytics.resolved_by_ai / analytics.total_calls) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Streak card style Duolingo ── */}
        <View style={styles.streakWrapper}>
          <View style={styles.streakShadow} />
          <View style={styles.streakCard}>
            <View style={styles.streakLeft}>
              <Text style={styles.streakLabel}>APPELS AUJOURD'HUI</Text>
              <Text style={styles.streakValue}>{analytics?.total_calls ?? 0}</Text>
              <View style={styles.streakBadges}>
                <View style={styles.badgeGreen}>
                  <Ionicons name="checkmark-circle" size={12} color="#58CC02" />
                  <Text style={styles.badgeGreenText}>{analytics?.resolved_by_ai ?? 0} résolus</Text>
                </View>
                <View style={styles.badgeOrange}>
                  <Ionicons name="warning" size={12} color="#FF9600" />
                  <Text style={styles.badgeOrangeText}>{analytics?.escalated ?? 0} escaladés</Text>
                </View>
              </View>
            </View>
            <View style={styles.streakRight}>
              <View style={styles.streakCircle}>
                <Ionicons name="call" size={28} color="#fff" />
              </View>
            </View>
          </View>
        </View>

        {/* ── Stats 2 cards ── */}
        <View style={styles.statsRow}>
          <DuoCard
            icon="time-outline"
            iconColor="#1CB0F6"
            label="DURÉE MOY."
            value={`${analytics?.avg_duration ?? 0}s`}
            shadowColor="#0A6A9A"
          />
          <DuoCard
            icon="trending-up-outline"
            iconColor="#58CC02"
            label="RÉSOLUTION"
            value={`${resolutionRate}%`}
            shadowColor="#3d9e3d"
          />
        </View>

        {/* ── Actions titre ── */}
        <Text style={styles.sectionTitle}>ACTIONS RAPIDES</Text>

        {/* ── Actions 2x2 Duolingo style ── */}
        <View style={styles.actionsGrid}>
          <DuoActionCard
            icon="hardware-chip-outline"
            label="Agent IA"
            color="#6366F1"
            shadowColor="#3730A3"
            onPress={() => router.push('/(company)/agent')}
          />
          <DuoActionCard
            icon="call-outline"
            label="Appels"
            color="#1CB0F6"
            shadowColor="#0A6A9A"
            onPress={() => router.push('/(company)/calls/')}
          />
          <DuoActionCard
            icon="bar-chart-outline"
            label="Analytics"
            color="#58CC02"
            shadowColor="#3d9e3d"
            onPress={() => router.push('/(company)/analytics')}
          />
          <DuoActionCard
            icon="share-social-outline"
            label="Partager"
            color="#FF9600"
            shadowColor="#B36A00"
            onPress={() => router.push('/(company)/share')}
          />
        </View>

        {/* ── Notifications ── */}
        {notifications.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
            <View style={styles.notifList}>
              {notifications.map(n => {
                const urgent = n.type === 'escalation';
                const booking = n.type === 'appointment';
                return (
                  <TouchableOpacity
                    key={n.id}
                    activeOpacity={0.8}
                    onPress={() => openNotification(n)}
                    style={[
                      styles.notifItem,
                      !n.is_read && styles.notifUnread,
                      urgent && !n.is_read && { borderColor: '#FF9600' },
                    ]}
                  >
                    {urgent
                      ? <Ionicons name="call-outline" size={14} color="#FF9600" />
                      : booking
                        ? <Ionicons name="calendar-outline" size={14} color="#58CC02" />
                        : <View style={[styles.notifDot, !n.is_read && { backgroundColor: BLUE }]} />}
                    <Text style={styles.notifText}>{n.message}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

// ── Composants ────────────────────────────────────────

function DuoCard({ icon, iconColor, label, value, shadowColor }: {
  icon: string; iconColor: string; label: string;
  value: string; shadowColor: string;
}) {
  return (
    <View style={duoCardStyles.wrapper}>
      <View style={[duoCardStyles.shadow, { backgroundColor: shadowColor }]} />
      <View style={duoCardStyles.card}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
        <Text style={duoCardStyles.value}>{value}</Text>
        <Text style={duoCardStyles.label}>{label}</Text>
      </View>
    </View>
  );
}

function DuoActionCard({ icon, label, color, shadowColor, onPress }: {
  icon: string; label: string; color: string;
  shadowColor: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={actionStyles.wrapper}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[actionStyles.shadow, { backgroundColor: shadowColor }]} />
      <View style={[actionStyles.card, { borderColor: color }]}>
        <View style={[actionStyles.iconBox, { backgroundColor: `${color}20` }]}>
          <Ionicons name={icon as any} size={26} color={color} />
        </View>
        <Text style={actionStyles.label}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ── Styles ────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A'
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D0D1A'
  },
  scroll: {
    paddingBottom: 24,
    paddingTop: 20,
  },

  // Streak
  streakWrapper: {
    marginHorizontal: 20,
    height: 130,
    marginBottom: 16,
    position: 'relative',
  },
  streakShadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 130,
    backgroundColor: '#0A6A9A',
    borderRadius: 20,
  },
  streakCard: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 126,
    backgroundColor: BLUE,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  streakLeft: { gap: 6 },
  streakLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 1 },
  streakValue: { fontSize: 52, fontWeight: '900', color: '#fff', lineHeight: 56 },
  streakBadges: { flexDirection: 'row', gap: 8 },
  badgeGreen: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  badgeGreenText: { fontSize: 11, color: '#fff', fontWeight: '700' },
  badgeOrange: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  badgeOrangeText: { fontSize: 11, color: '#fff', fontWeight: '700' },
  streakRight: {},
  streakCircle: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 24,
  },

  // Section title
  sectionTitle: {
    fontSize: 12, fontWeight: '800',
    color: '#4A5568', letterSpacing: 1.5,
    paddingHorizontal: 20, marginBottom: 12,
  },

  // Actions
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 24,
  },

  // Notifs
  notifList: { paddingHorizontal: 20, gap: 8 },
  notifItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#131B2A',
    padding: 14, borderRadius: 14,
    borderWidth: 2, borderColor: '#1E2D40',
  },
  notifUnread: { borderColor: `${BLUE}50` },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1E2D40'
  },
  notifText: {
    flex: 1,
    fontSize: 13,
    color: '#8899AA'
  },
});

const duoCardStyles = StyleSheet.create({
  wrapper: { flex: 1, height: 90, position: 'relative' },
  shadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 90, borderRadius: 16,
  },
  card: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 86,
    backgroundColor: '#131B2A',
    borderRadius: 16, padding: 14, gap: 4,
    borderWidth: 2, borderColor: '#1E2D40',
  },
  value: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF'
  },
  label: {
    fontSize: 10,
    color: '#4A5568',
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});

const actionStyles = StyleSheet.create({
  wrapper: {
    width: (width - 52) / 2,
    height: 100,
    position: 'relative',
  },
  shadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 100, borderRadius: 16,
  },
  card: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 96,
    backgroundColor: '#131B2A',
    borderRadius: 16, padding: 14,
    gap: 8,
    borderWidth: 2,
  },
  iconBox: {
    width: 42, height: 42, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF'
  },
});