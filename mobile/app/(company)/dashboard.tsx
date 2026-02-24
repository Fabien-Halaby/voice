import { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { analyticsAPI } from '../../services/api'
import { storage } from '../../services/storage'

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const u = await storage.getUser()
    setUser(u)
    try {
      const res = await analyticsAPI.getDashboard()
      setAnalytics(res.data)
    } catch (e) {}
  }

  const logout = async () => {
    await storage.clear()
    router.replace('/(auth)/landing')
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour 👋</Text>
          <Text style={styles.name}>{user?.full_name}</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Déconnexion</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Aujourd'hui</Text>
      <View style={styles.statsGrid}>
        {[
          { label: 'Appels', value: analytics?.today?.total_calls ?? 0, icon: '📞' },
          { label: 'Résolus IA', value: analytics?.today?.resolved_by_ai ?? 0, icon: '🤖' },
          { label: 'Escaladés', value: analytics?.today?.escalated ?? 0, icon: '⚠️' },
          { label: 'Durée moy.', value: `${analytics?.today?.avg_duration ?? 0}s`, icon: '⏱️' },
        ].map((stat, i) => (
          <View key={i} style={styles.statCard}>
            <Text style={styles.statIcon}>{stat.icon}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Actions rapides</Text>
      <View style={styles.actionsGrid}>
        {[
          { label: 'Configurer\nl\'agent', icon: '🤖', route: '/(company)/agent' },
          { label: 'Historique\nappels', icon: '📋', route: '/(company)/calls' },
          { label: 'Analytics', icon: '📊', route: '/(company)/analytics' },
          { label: 'Partager\nle lien', icon: '🔗', route: '/(company)/share' },
        ].map((action, i) => (
          <TouchableOpacity
            key={i}
            style={styles.actionCard}
            onPress={() => router.push(action.route as any)}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f23', padding: 24, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  greeting: { color: '#888', fontSize: 14 },
  name: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  logout: { color: '#ff6b6b', fontSize: 14 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  statCard: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, width: '47%', alignItems: 'center' },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { color: '#6c63ff', fontSize: 24, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 20, width: '47%', alignItems: 'center' },
  actionIcon: { fontSize: 32, marginBottom: 8 },
  actionLabel: { color: '#fff', fontSize: 13, textAlign: 'center', fontWeight: '500' },
})
