import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'

export default function Landing() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🎙️</Text>
      <Text style={styles.title}>VoiceDesk AI</Text>
      <Text style={styles.subtitle}>
        L'agent vocal IA pour votre service client
      </Text>

      <TouchableOpacity
        style={styles.btnPrimary}
        onPress={() => router.push('/(auth)/register')}
      >
        <Text style={styles.btnText}>Créer un compte entreprise</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btnSecondary}
        onPress={() => router.push('/(auth)/login')}
      >
        <Text style={styles.btnTextSecondary}>Se connecter</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f23', alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#888', textAlign: 'center', marginBottom: 48 },
  btnPrimary: { backgroundColor: '#6c63ff', borderRadius: 12, padding: 16, width: '100%', alignItems: 'center', marginBottom: 12 },
  btnSecondary: { borderWidth: 1, borderColor: '#6c63ff', borderRadius: 12, padding: 16, width: '100%', alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  btnTextSecondary: { color: '#6c63ff', fontSize: 16, fontWeight: '600' },
})
