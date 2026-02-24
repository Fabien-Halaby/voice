import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { storage } from '../../services/storage'

export default function ClientHome() {
  const logout = async () => {
    await storage.clear()
    router.replace('/(auth)/landing')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎙️ VoiceDesk</Text>
      <Text style={styles.subtitle}>Appeler un assistant IA</Text>

      <TouchableOpacity style={styles.callBtn} onPress={() => router.push('/(client)/call')}>
        <Text style={styles.callIcon}>📞</Text>
        <Text style={styles.callText}>Démarrer un appel</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.historyBtn} onPress={() => router.push('/(client)/history')}>
        <Text style={styles.historyText}>📋 Voir mon historique</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={logout}>
        <Text style={styles.logout}>Déconnexion</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f23', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  subtitle: { color: '#888', fontSize: 16, marginBottom: 48 },
  callBtn: { backgroundColor: '#6c63ff', borderRadius: 20, padding: 32, alignItems: 'center', width: '100%', marginBottom: 16 },
  callIcon: { fontSize: 48, marginBottom: 8 },
  callText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  historyBtn: { borderWidth: 1, borderColor: '#333', borderRadius: 12, padding: 16, width: '100%', alignItems: 'center', marginBottom: 32 },
  historyText: { color: '#fff', fontSize: 16 },
  logout: { color: '#ff6b6b', fontSize: 14 },
})
