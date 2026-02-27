import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import LottieView from 'lottie-react-native';
import { useAuth } from '../../hooks/useAuth';

const BLUE = '#1CB0F6';
const SURFACE = '#131B2A';
const BORDER = '#1E2D40';
const BG = '#0D0D1A';

function TabIcon({ name, focused }: { name: any; focused: boolean }) {
  if (focused) {
    return (
      <View style={styles.activeContainer}>
        <View style={styles.activeBubble}>
          <Ionicons name={name.replace('-outline', '')} size={22} color="#fff" />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.inactiveContainer}>
      <Ionicons name={name} size={22} color="#94adc6ff" />
    </View>
  );
}

function CompanyHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/landing');
  }

  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <LottieView
          source={require('../../assets/animations/ChatAi.json')}
          autoPlay loop
          style={styles.logo}
        />
        <Text style={styles.companyName}>{user?.full_name}</Text>
      </View>
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={18} color="#4A5568" />
      </TouchableOpacity>
    </View>
  );
}

export default function CompanyLayout() {
  return (
    <View style={styles.container}>

      {/* ── Header fixe global ── */}
      <CompanyHeader />

      {/* ── Tabs ── */}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: false,
          tabBarStyle: {
            backgroundColor: SURFACE,
            borderTopColor: BORDER,
            borderTopWidth: 1,
            height: Platform.OS === 'ios' ? 84 : 68,
            paddingBottom: Platform.OS === 'ios' ? 20 : 8,
            paddingTop: 8,
            paddingHorizontal: 8,
            elevation: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
          },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="home-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="calls/index"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="call-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="bar-chart-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="agent"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="hardware-chip-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="share"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="share-social-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="calls/[id]"
          options={{ href: null }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 0,
    backgroundColor: '#0D0D1A',
    borderBottomWidth: 1,
    borderBottomColor: '#1A2535',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 60,
    height: 60
  },
  companyName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginLeft: -10,
  },
  logoutBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: '#131B2A',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#1E2D40',
  },

  activeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
  },
  activeBubble: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 3,
    borderColor: SURFACE,
  },
  inactiveContainer: {
    width: 44, height: 44,
    justifyContent: 'center', alignItems: 'center',
  },
});