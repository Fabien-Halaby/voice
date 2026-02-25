import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { analyticsAPI, notificationsAPI, companyAPI } from '../../services/api';
import { storage } from '../../services/storage';
import { Analytics, Notification, Company } from '../../types';
import { COLORS } from '../../constants';
import { useAuth } from '../../hooks/useAuth';

export default function Dashboard() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    const token = await storage.getToken();
    if (!token) return; 
    try {
      const [analyticsData, companyData] = await Promise.all([
        analyticsAPI.get(),
        companyAPI.getMe(),
      ]);
      setAnalytics(analyticsData);
      setCompany(companyData);
    } catch (err) {
      console.error(err);
    }

    try {
      const notifData = await notificationsAPI.get();
      setNotifications(notifData.notifications?.slice(0, 3) || []);
    } catch {
      setNotifications([]);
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

  const auth = useAuth();
  async function handleLogout() {
    await auth.logout();
    router.replace('/(auth)/landing');
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour 👋</Text>
          <Text style={styles.companyName}>{company?.name || 'Mon entreprise'}</Text>
        </View>
        <View style={styles.headerActions}>
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Ionicons name="notifications-outline" size={20} color={COLORS.primary} />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            </View>
          )}
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <Text style={styles.sectionTitle}>Aujourd'hui</Text>
      <View style={styles.statsGrid}>
        <StatCard
          icon="call-outline"
          label="Total appels"
          value={analytics?.total_calls ?? 0}
          color={COLORS.primary}
        />
        <StatCard
          icon="checkmark-circle-outline"
          label="Résolus par IA"
          value={analytics?.resolved_by_ai ?? 0}
          color={COLORS.success}
        />
        <StatCard
          icon="warning-outline"
          label="Escaladés"
          value={analytics?.escalated ?? 0}
          color={COLORS.warning}
        />
        <StatCard
          icon="time-outline"
          label="Durée moy."
          value={`${analytics?.avg_duration ?? 0}s`}
          color={COLORS.secondary}
        />
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Actions rapides</Text>
      <View style={styles.actions}>
        <QuickAction
          icon="hardware-chip-outline"
          label="Configurer l'agent"
          onPress={() => router.push('/(company)/agent')}
        />
        <QuickAction
          icon="call-outline"
          label="Voir les appels"
          onPress={() => router.push('/(company)/calls/')}
        />
        <QuickAction
          icon="share-social-outline"
          label="Partager l'agent"
          onPress={() => router.push('/(company)/share')}
        />
      </View>

      {/* Notifications récentes */}
      {notifications.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Notifications récentes</Text>
          <View style={styles.notifList}>
            {notifications.map(n => (
              <View key={n.id} style={[styles.notifItem, !n.is_read && styles.notifUnread]}>
                <Ionicons
                  name="notifications-outline"
                  size={18}
                  color={n.is_read ? COLORS.textSecondary : COLORS.primary}
                />
                <Text style={[styles.notifText, !n.is_read && styles.notifTextUnread]}>
                  {n.message}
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

function StatCard({ icon, label, value, color }: {
  icon: string; label: string; value: number | string; color: string;
}) {
  return (
    <View style={statStyles.card}>
      <View style={[statStyles.iconContainer, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, onPress }: {
  icon: string; label: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={qaStyles.button} onPress={onPress}>
      <Ionicons name={icon as any} size={22} color={COLORS.primary} />
      <Text style={qaStyles.label}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
    </TouchableOpacity>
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
  companyName: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  notifBadge: { position: 'relative' },
  badge: {
    position: 'absolute',
    top: -4, right: -4,
    backgroundColor: COLORS.error,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  logoutBtn: { padding: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  actions: { gap: 8, marginBottom: 24 },
  notifList: { gap: 8 },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  notifUnread: { borderColor: COLORS.primary },
  notifText: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  notifTextUnread: { color: COLORS.text },
});

const statStyles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconContainer: {
    width: 40, height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  label: { fontSize: 12, color: COLORS.textSecondary },
});

const qaStyles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '500' },
});