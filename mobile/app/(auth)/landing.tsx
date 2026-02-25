import { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Animated, StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

const BLUE = '#1CB0F6';
const BLUE_SHADOW = '#0A6A9A';

export default function Landing() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(buttonAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.3, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

      <Animated.View style={[styles.topSection, { opacity: fadeAnim }]}>
        <LottieView
          source={require('../../assets/animations/ChatAi.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
      </Animated.View>

      <Animated.View style={[
        styles.centerSection,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
      ]}>
        <Animated.Text style={[styles.titleGlow, { opacity: glowAnim }]}>
          VOICE
        </Animated.Text>

        <Text style={styles.title}>VOICE</Text>

        <View style={styles.separator}>
          <View style={styles.separatorLine} />
          <View style={styles.separatorDot} />
          <View style={styles.separatorLine} />
        </View>

        <Text style={styles.tagline}>Ne ratez plus aucun appel.</Text>

      </Animated.View>

      <Animated.View style={[styles.bottomSection, { opacity: buttonAnim }]}>

        <TouchableOpacity
          style={styles.primaryWrapper}
          onPress={() => router.push('/(auth)/register')}
          activeOpacity={0.9}
        >
          <View style={styles.primaryShadow} />
          <View style={styles.primaryButton}>
            <Text style={styles.primaryText}>CRÉER UN COMPTE</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryWrapper}
          onPress={() => router.push('/(auth)/login')}
          activeOpacity={0.9}
        >
          <View style={styles.secondaryShadow} />
          <View style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>J'AI DÉJÀ UN COMPTE</Text>
          </View>
        </TouchableOpacity>

      </Animated.View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
    justifyContent: 'space-between',
    paddingBottom: 50,
  },

  topSection: {
    alignItems: 'center',
    paddingTop: 56,
  },
  lottie: {
    width: width * 0.92,
    height: width * 0.92,
    marginBottom: -50,
  },

  centerSection: {
    alignItems: 'center',
    gap: 14,
  },
  titleGlow: {
    position: 'absolute',
    fontSize: 64,
    fontWeight: '900',
    color: BLUE,
    letterSpacing: 10,
    textShadowColor: BLUE,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 32,
    top: 0,
  },
  title: {
    fontSize: 64,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 10,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: width * 0.4,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: `${BLUE}40`,
  },
  separatorDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: BLUE,
  },
  tagline: {
    fontSize: 16,
    color: '#8899AA',
    letterSpacing: 1.2,
    fontStyle: 'italic',
    fontWeight: '500',
  },

  // ── BOTTOM ────────────────────────────────────────
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 48,
    gap: 14,
  },

  primaryWrapper: {
    height: 58,
    position: 'relative',
  },
  primaryShadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 58,
    backgroundColor: BLUE_SHADOW,
    borderRadius: 16,
  },
  primaryButton: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 54,
    backgroundColor: BLUE,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  secondaryWrapper: {
    height: 58,
    position: 'relative',
  },
  secondaryShadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 58,
    backgroundColor: '#151D30',
    borderRadius: 16,
  },
  secondaryButton: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 54,
    backgroundColor: '#0D0D1A',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: `${BLUE}35`,
  },
  secondaryText: {
    color: '#8899AA',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});