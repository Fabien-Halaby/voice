import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, Platform } from 'react-native';

const BLUE    = '#1CB0F6';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';
const BG      = '#0D0D1A';

function TabIcon({ name, focused }: { name: any; focused: boolean }) {
  if (focused) {
    return (
      <View style={s.activeContainer}>
        <View style={s.activeBubble}>
          <Ionicons name={name.replace('-outline', '')} size={22} color="#fff" />
        </View>
      </View>
    );
  }
  return (
    <View style={s.inactiveContainer}>
      <Ionicons name={name} size={22} color="#94adc6ff" />
    </View>
  );
}

export default function ClientLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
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
          name="home"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="home-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="calls"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="call-outline" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="person-outline" focused={focused} />
            ),
          }}
        />
        {/* Screens cachés */}
        <Tabs.Screen name="agent/[slug]" options={{ href: null }} />
        <Tabs.Screen name="call/[id]"    options={{ href: null }} />
      </Tabs>
    </View>
  );
}

const s = StyleSheet.create({
  activeContainer:  { alignItems: 'center', justifyContent: 'center', marginTop: -20 },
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
  inactiveContainer: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
});