// import { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, StyleSheet,
//   TouchableOpacity, ActivityIndicator, Platform
// } from 'react-native';
// import { useRouter, useLocalSearchParams } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import {
//   useLocalParticipant,
//   AudioSession,
//   LiveKitRoom,
// } from '@livekit/react-native';
// import { callAPI } from '../../../services/api';

// const BLUE   = '#1CB0F6';
// const INDIGO = '#6366F1';
// const BG     = '#0D0D1A';
// const SURFACE= '#131B2A';
// const BORDER = '#1E2D40';

// function CallScreen({ onEnd }: { onEnd: () => void }) {
//   const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
//   const [seconds, setSeconds] = useState(0);
//   const [muted, setMuted]     = useState(false);
//   const timerRef              = useRef<ReturnType<typeof setInterval> | null>(null);

//   useEffect(() => {
//     timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
//     return () => { if (timerRef.current) clearInterval(timerRef.current); };
//   }, []);

//   function formatDuration(sec: number) {
//     const m = Math.floor(sec / 60).toString().padStart(2, '0');
//     const s = (sec % 60).toString().padStart(2, '0');
//     return `${m}:${s}`;
//   }

//   async function toggleMute() {
//     if (!localParticipant) return;
//     await localParticipant.setMicrophoneEnabled(muted);
//     setMuted(!muted);
//   }

//   return (
//     <View style={s.callScreen}>

//       <View style={s.avatarOuter}>
//         <View style={s.avatarRing} />
//         <View style={s.avatarInner}>
//           <Ionicons name="hardware-chip" size={52} color={INDIGO} />
//         </View>
//       </View>

//       <Text style={s.callTitle}>Agent IA</Text>
//       <Text style={s.callStatus}>En communication</Text>
//       <Text style={s.callTimer}>{formatDuration(seconds)}</Text>

//       <View style={s.btnRow}>
//         <TouchableOpacity
//           style={[s.roundBtn, muted && s.roundBtnActive]}
//           onPress={toggleMute}
//         >
//           <Ionicons
//             name={muted ? 'mic-off' : 'mic-outline'}
//             size={22}
//             color={muted ? '#fff' : '#94adc6'}
//           />
//         </TouchableOpacity>

//         <View style={s.hangupWrapper}>
//           <View style={s.hangupShadow} />
//           <TouchableOpacity style={s.hangupBtn} onPress={onEnd} activeOpacity={0.85}>
//             <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
//           </TouchableOpacity>
//         </View>

//         <TouchableOpacity style={s.roundBtn}>
//           <Ionicons name="volume-high-outline" size={22} color="#94adc6" />
//         </TouchableOpacity>
//       </View>

//     </View>
//   );
// }

// export default function CallPage() {
//   const router   = useRouter();
//   const { id }   = useLocalSearchParams<{ id: string }>();

//   const [wsUrl, setWsUrl]     = useState<string | null>(null);
//   const [token, setToken]     = useState<string | null>(null);
//   const [callId, setCallId]   = useState<string | null>(null);
//   const [error, setError]     = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     AudioSession.startAudioSession();
//     startCall();
//     return () => { AudioSession.stopAudioSession(); };
//   }, []);

//   async function startCall() {
//     try {
//       const data = await callAPI.startByCompany(id);
//       setWsUrl(data.livekit_url);
//       setToken(data.token);
//       setCallId(data.call_id);
//     } catch (e: any) {
//       setError(e.message || "Impossible de démarrer l'appel");
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function handleEnd() {
//     try {
//       if (callId) await callAPI.end(callId);
//     } catch {}
//     router.back();
//   }

//   if (loading) {
//     return (
//       <View style={s.container}>
//         <View style={s.centered}>
//           <View style={s.avatarOuter}>
//             <View style={s.avatarRing} />
//             <View style={s.avatarInner}>
//               <Ionicons name="hardware-chip" size={52} color={INDIGO} />
//             </View>
//           </View>
//           <ActivityIndicator color={BLUE} size="large" style={{ marginTop: 32 }} />
//           <Text style={s.connectingText}>Connexion en cours...</Text>
//         </View>
//       </View>
//     );
//   }

//   if (error || !wsUrl || !token) {
//     return (
//       <View style={s.container}>
//         <View style={s.centered}>
//           <Ionicons name="alert-circle-outline" size={52} color="#EF4444" />
//           <Text style={s.errorText}>{error || 'Erreur de connexion'}</Text>
//           <TouchableOpacity
//             style={s.retryBtn}
//             onPress={() => { setLoading(true); setError(null); startCall(); }}
//           >
//             <Text style={s.retryText}>Réessayer</Text>
//           </TouchableOpacity>
//           <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 12 }}>
//             <Text style={s.backText}>Retour</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   }

//   return (
//     <View style={s.container}>
//       <LiveKitRoom
//         serverUrl={wsUrl}
//         token={token}
//         connect={true}
//         audio={true}
//         video={false}
//         onDisconnected={handleEnd}
//       >
//         <CallScreen onEnd={handleEnd} />
//       </LiveKitRoom>
//     </View>
//   );
// }

// const s = StyleSheet.create({
//   container: { flex: 1, backgroundColor: BG },
//   centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 32 },

//   connectingText: { fontSize: 15, color: '#4A5568', fontWeight: '600', marginTop: 8 },
//   errorText:      { fontSize: 15, color: '#EF4444', fontWeight: '600', textAlign: 'center' },
//   retryBtn:       { backgroundColor: BLUE, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12, marginTop: 8 },
//   retryText:      { color: '#fff', fontWeight: '700', fontSize: 14 },
//   backText:       { color: '#4A5568', fontWeight: '600', fontSize: 14 },

//   callScreen: {
//     flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12,
//     paddingHorizontal: 32,
//     paddingBottom: Platform.OS === 'ios' ? 60 : 40,
//   },

//   avatarOuter: {
//     width: 130, height: 130,
//     justifyContent: 'center', alignItems: 'center',
//     position: 'relative', marginBottom: 8,
//   },
//   avatarRing: {
//     position: 'absolute',
//     width: 130, height: 130, borderRadius: 65,
//     borderWidth: 2, borderColor: `${INDIGO}35`,
//     backgroundColor: `${INDIGO}06`,
//   },
//   avatarInner: {
//     width: 104, height: 104, borderRadius: 52,
//     backgroundColor: `${INDIGO}20`,
//     justifyContent: 'center', alignItems: 'center',
//     borderWidth: 1, borderColor: `${INDIGO}40`,
//   },

//   callTitle:  { fontSize: 24, fontWeight: '900', color: '#FFFFFF' },
//   callStatus: { fontSize: 14, color: '#10B981', fontWeight: '600' },
//   callTimer:  { fontSize: 36, fontWeight: '200', color: '#E2E8F0', letterSpacing: 4, marginVertical: 8 },

//   btnRow: { flexDirection: 'row', alignItems: 'center', gap: 32, marginTop: 24 },
//   roundBtn: {
//     width: 56, height: 56, borderRadius: 28,
//     backgroundColor: SURFACE,
//     justifyContent: 'center', alignItems: 'center',
//     borderWidth: 1, borderColor: BORDER,
//   },
//   roundBtnActive: {
//     backgroundColor: '#4A5568'
//   },

//   hangupWrapper: {
//     width: 72,
//     height: 72,
//     position: 'relative'
//   },
//   hangupShadow:  {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     height: 72,
//     borderRadius: 36,
//     backgroundColor: '#8B1010'
//   },
//   hangupBtn: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 68,
//     backgroundColor: '#EF4444',
//     borderRadius: 34,
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#EF4444',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.5, shadowRadius: 12, elevation: 8,
//   },
// });


import { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet,
  TouchableOpacity, ActivityIndicator, Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  useLocalParticipant,
  AudioSession,
  LiveKitRoom,
} from '@livekit/react-native';
import { callAPI } from '../../../services/api';

const BLUE   = '#1CB0F6';
const INDIGO = '#6366F1';
const BG     = '#0D0D1A';
const SURFACE= '#131B2A';
const BORDER = '#1E2D40';

function CallScreen({ onEnd }: { onEnd: () => void }) {
  const { localParticipant } = useLocalParticipant();
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted]     = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Active le micro au démarrage
  useEffect(() => {
    if (localParticipant) {
      localParticipant.setMicrophoneEnabled(true);
    }
  }, [localParticipant]);

  // Timer repart à 0 à chaque montage
  useEffect(() => {
    setSeconds(0);
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  async function toggleMute() {
    if (!localParticipant) return;
    const newMuted = !muted;
    await localParticipant.setMicrophoneEnabled(!newMuted);
    setMuted(newMuted);
  }

  return (
    <View style={s.callScreen}>
      <View style={s.avatarOuter}>
        <View style={s.avatarRing} />
        <View style={s.avatarInner}>
          <Ionicons name="hardware-chip" size={52} color={INDIGO} />
        </View>
      </View>

      <Text style={s.callTitle}>Agent IA</Text>
      <Text style={s.callStatus}>En communication</Text>
      <Text style={s.callTimer}>{formatDuration(seconds)}</Text>

      <View style={s.btnRow}>
        <TouchableOpacity
          style={[s.roundBtn, muted && s.roundBtnActive]}
          onPress={toggleMute}
        >
          <Ionicons
            name={muted ? 'mic-off' : 'mic-outline'}
            size={22}
            color={muted ? '#fff' : '#94adc6'}
          />
        </TouchableOpacity>

        <View style={s.hangupWrapper}>
          <View style={s.hangupShadow} />
          <TouchableOpacity style={s.hangupBtn} onPress={onEnd} activeOpacity={0.85}>
            <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.roundBtn}>
          <Ionicons name="volume-high-outline" size={22} color="#94adc6" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function CallPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [wsUrl, setWsUrl]     = useState<string | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [callId, setCallId]   = useState<string | null>(null);
  const [error, setError]     = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const callIdRef = useRef<string | null>(null);

  useEffect(() => {
    AudioSession.startAudioSession();
    startCall();
    return () => { AudioSession.stopAudioSession(); };
  }, []);

  async function startCall() {
    setLoading(true);
    setError(null);
    try {
      const data = await callAPI.startByCompany(id);
      setWsUrl(data.livekit_url);
      setToken(data.token);
      setCallId(data.call_id);
      callIdRef.current = data.call_id; // ref pour handleEnd
    } catch (e: any) {
      setError(e.message || "Impossible de démarrer l'appel");
    } finally {
      setLoading(false);
    }
  }

  async function handleEnd() {
    try {
      if (callIdRef.current) await callAPI.end(callIdRef.current);
    } catch {}
    router.back();
  }

  if (loading) {
    return (
      <View style={s.fullscreen}>
        <View style={s.centered}>
          <View style={s.avatarOuter}>
            <View style={s.avatarRing} />
            <View style={s.avatarInner}>
              <Ionicons name="hardware-chip" size={52} color={INDIGO} />
            </View>
          </View>
          <ActivityIndicator color={BLUE} size="large" style={{ marginTop: 32 }} />
          <Text style={s.connectingText}>Connexion en cours...</Text>
        </View>
      </View>
    );
  }

  if (error || !wsUrl || !token) {
    return (
      <View style={s.fullscreen}>
        <View style={s.centered}>
          <Ionicons name="alert-circle-outline" size={52} color="#EF4444" />
          <Text style={s.errorText}>{error || 'Erreur de connexion'}</Text>
          <TouchableOpacity style={s.retryBtn} onPress={startCall}>
            <Text style={s.retryText}>Réessayer</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 12 }}>
            <Text style={s.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={s.fullscreen}>
      <LiveKitRoom
        key={token}
        serverUrl={wsUrl}
        token={token}
        connect={true}
        audio={true}
        video={false}
        onDisconnected={handleEnd}
      >
        <CallScreen onEnd={handleEnd} />
      </LiveKitRoom>
    </View>
  );
}

const s = StyleSheet.create({
  // fullscreen couvre tout — header du layout inclus
  fullscreen: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: BG,
    zIndex: 999,
  },
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 32 },

  connectingText: { fontSize: 15, color: '#4A5568', fontWeight: '600', marginTop: 8 },
  errorText:      { fontSize: 15, color: '#EF4444', fontWeight: '600', textAlign: 'center' },
  retryBtn:       { backgroundColor: BLUE, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12, marginTop: 8 },
  retryText:      { color: '#fff', fontWeight: '700', fontSize: 14 },
  backText:       { color: '#4A5568', fontWeight: '600', fontSize: 14 },

  callScreen: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12,
    paddingHorizontal: 32,
    paddingBottom: Platform.OS === 'ios' ? 60 : 40,
  },

  avatarOuter: {
    width: 130, height: 130,
    justifyContent: 'center', alignItems: 'center',
    position: 'relative', marginBottom: 8,
  },
  avatarRing: {
    position: 'absolute',
    width: 130, height: 130, borderRadius: 65,
    borderWidth: 2, borderColor: `${INDIGO}35`,
    backgroundColor: `${INDIGO}06`,
  },
  avatarInner: {
    width: 104, height: 104, borderRadius: 52,
    backgroundColor: `${INDIGO}20`,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: `${INDIGO}40`,
  },

  callTitle:  { fontSize: 24, fontWeight: '900', color: '#FFFFFF' },
  callStatus: { fontSize: 14, color: '#10B981', fontWeight: '600' },
  callTimer:  { fontSize: 36, fontWeight: '200', color: '#E2E8F0', letterSpacing: 4, marginVertical: 8 },

  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 32, marginTop: 24 },
  roundBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: SURFACE,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: BORDER,
  },
  roundBtnActive: { backgroundColor: '#4A5568' },

  hangupWrapper: { width: 72, height: 72, position: 'relative' },
  hangupShadow:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 72, borderRadius: 36, backgroundColor: '#8B1010' },
  hangupBtn: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 68,
    backgroundColor: '#EF4444', borderRadius: 34,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#EF4444', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 12, elevation: 8,
  },
});