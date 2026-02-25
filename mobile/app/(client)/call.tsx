import { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator, Animated
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { callAPI, agentAPI } from '../../services/api';
import { COLORS, LIVEKIT_URL } from '../../constants';

type CallState = 'idle' | 'connecting' | 'active' | 'ending';

export default function CallScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const [callState, setCallState] = useState<CallState>('idle');
  const [callId, setCallId] = useState<string | null>(null);
  const [agentName, setAgentName] = useState('Assistant IA');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animation pulse quand appel actif
  useEffect(() => {
    if (callState === 'active') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();

      timerRef.current = setInterval(() => {
        setDuration(d => d + 1);
      }, 1000);
    } else {
      pulseAnim.setValue(1);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callState]);

  // Charger l'agent si slug fourni
  useEffect(() => {
    if (slug) {
      agentAPI.getPublic(slug).then(agent => {
        if (agent.name) setAgentName(agent.name);
      }).catch(() => {});
    }
  }, [slug]);

  async function handleStartCall() {
    setCallState('connecting');
    try {
      // Récupérer l'agent
      let agentId: string;

      if (slug) {
        const publicAgent = await agentAPI.getPublic(slug);
        agentId = publicAgent.id!;
        if (publicAgent.name) setAgentName(publicAgent.name);
      } else {
        // Pas de slug → chercher un agent disponible
        Alert.alert(
          'Lien requis',
          'Pour démarrer un appel, utilisez le lien fourni par votre prestataire.',
          [{ text: 'OK', onPress: () => setCallState('idle') }]
        );
        return;
      }

      const result = await callAPI.start(agentId);
      setCallId(result.call_id);

      // TODO: Connecter à LiveKit avec result.token et result.livekit_url
      // Pour l'instant on simule la connexion
      setTimeout(() => {
        setCallState('active');
      }, 1500);

    } catch (err: any) {
      Alert.alert('Erreur', err.message || 'Impossible de démarrer l\'appel');
      setCallState('idle');
    }
  }

  async function handleEndCall() {
    setCallState('ending');
    try {
      if (callId) {
        await callAPI.end(callId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCallState('idle');
      setCallId(null);
      setDuration(0);
      setIsMuted(false);
    }
  }

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  return (
    <View style={styles.container}>

      {/* Status */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          {callState === 'idle' && 'Prêt à appeler'}
          {callState === 'connecting' && 'Connexion en cours...'}
          {callState === 'active' && 'Appel en cours'}
          {callState === 'ending' && 'Fin de l\'appel...'}
        </Text>
        {callState === 'active' && (
          <Text style={styles.duration}>{formatDuration(duration)}</Text>
        )}
      </View>

      {/* Avatar agent */}
      <View style={styles.avatarSection}>
        <Animated.View style={[
          styles.pulseRing,
          callState === 'active' && { transform: [{ scale: pulseAnim }] }
        ]}>
          <View style={styles.avatar}>
            <Ionicons name="mic" size={52} color="#fff" />
          </View>
        </Animated.View>
        <Text style={styles.agentName}>{agentName}</Text>
        <Text style={styles.agentSubtitle}>Assistant vocal IA</Text>
      </View>

      {/* Contrôles */}
      <View style={styles.controls}>
        {callState === 'active' && (
          <TouchableOpacity
            style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
            onPress={() => setIsMuted(!isMuted)}
          >
            <Ionicons
              name={isMuted ? 'mic-off-outline' : 'mic-outline'}
              size={24}
              color={isMuted ? COLORS.error : COLORS.text}
            />
            <Text style={styles.controlLabel}>{isMuted ? 'Muet' : 'Micro'}</Text>
          </TouchableOpacity>
        )}

        {/* Bouton principal */}
        {(callState === 'idle') && (
          <TouchableOpacity style={styles.callButton} onPress={handleStartCall}>
            <Ionicons name="call" size={36} color="#fff" />
          </TouchableOpacity>
        )}

        {callState === 'connecting' && (
          <View style={[styles.callButton, styles.callButtonConnecting]}>
            <ActivityIndicator color="#fff" size="large" />
          </View>
        )}

        {callState === 'active' && (
          <TouchableOpacity
            style={[styles.callButton, styles.callButtonEnd]}
            onPress={handleEndCall}
          >
            <Ionicons name="call" size={36} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
          </TouchableOpacity>
        )}

        {callState === 'ending' && (
          <View style={[styles.callButton, styles.callButtonConnecting]}>
            <ActivityIndicator color="#fff" size="large" />
          </View>
        )}

        {callState === 'active' && (
          <View style={styles.controlBtn}>
            <Ionicons name="volume-high-outline" size={24} color={COLORS.text} />
            <Text style={styles.controlLabel}>Son</Text>
          </View>
        )}
      </View>

      {callState === 'idle' && (
        <Text style={styles.hint}>
          Appuyez pour démarrer la conversation avec l'assistant IA
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 60,
  },
  statusContainer: { alignItems: 'center', gap: 8 },
  statusText: { fontSize: 16, color: COLORS.textSecondary, fontWeight: '500' },
  duration: { fontSize: 32, fontWeight: 'bold', color: COLORS.text },
  avatarSection: { alignItems: 'center', gap: 16 },
  pulseRing: {
    width: 160, height: 160,
    borderRadius: 80,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 120, height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  agentName: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  agentSubtitle: { fontSize: 14, color: COLORS.textSecondary },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  callButton: {
    width: 80, height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  callButtonEnd: {
    backgroundColor: COLORS.error,
    shadowColor: COLORS.error,
  },
  callButtonConnecting: {
    backgroundColor: COLORS.warning,
    shadowColor: COLORS.warning,
  },
  controlBtn: {
    width: 56, height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  controlBtnActive: {
    backgroundColor: `${COLORS.error}20`,
    borderColor: COLORS.error,
  },
  controlLabel: { fontSize: 9, color: COLORS.textSecondary },
  hint: {
    textAlign: 'center',
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});