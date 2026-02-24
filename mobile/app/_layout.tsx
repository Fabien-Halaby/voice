import { useEffect, useState } from 'react'
import { Stack, router } from 'expo-router'
import { storage } from '../services/storage'

export default function RootLayout() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = await storage.getToken()
    const user = await storage.getUser()

    if (token && user) {
      if (user.role === 'company') {
        router.replace('/(company)/dashboard')
      } else {
        router.replace('/(client)/home')
      }
    } else {
      router.replace('/(auth)/landing')
    }
    setLoading(false)
  }

  if (loading) return null

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(company)" />
      <Stack.Screen name="(client)" />
    </Stack>
  )
}
