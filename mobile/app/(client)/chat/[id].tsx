import { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  TextInput, FlatList, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Room, RoomEvent } from 'livekit-client';
import { callAPI } from '../../../services/api';

const BLUE    = '#1CB0F6';
const INDIGO  = '#6366F1';
const BG      = '#0D0D1A';
const SURFACE = '#131B2A';
const BORDER  = '#1E2D40';

// Sujets LiveKit utilisés par l'agent Python (LiveKit Agents)
const TOPIC_TO_AGENT   = 'lk.chat';
const TOPIC_FROM_AGENT = 'lk.transcription';

type Message = { id: string; from: 'me' | 'agent'; text: string };
type Phase = 'connecting' | 'ready' | 'error' | 'ended';

// Comme l'écran d'appel, cet écran est un onglet caché qui reste monté :
// la discussion démarre à chaque affichage et se termine quand on le quitte.
export default function ChatPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [phase, setPhase]       = useState<Phase>('connecting');
  const [error, setError]       = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft]       = useState('');
  const [waiting, setWaiting]   = useState(false);

  const roomRef    = useRef<Room | null>(null);
  const callIdRef  = useRef<string | null>(null);
  const attemptRef = useRef(0);
  const listRef    = useRef<FlatList<Message>>(null);

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(client)/home');
  }, [router]);

  const stop = useCallback(() => {
    const room = roomRef.current;
    roomRef.current = null;
    if (room) {
      room.disconnect().catch(() => {});
    }
    const callId = callIdRef.current;
    callIdRef.current = null;
    if (callId) {
      callAPI.end(callId).catch(() => {});
    }
  }, []);

  const start = useCallback(async () => {
    const attempt = ++attemptRef.current;
    stop();
    setMessages([]);
    setDraft('');
    setWaiting(true);
    setError(null);
    setPhase('connecting');

    if (!id) {
      setError('Entreprise introuvable');
      setPhase('error');
      return;
    }

    try {
      const data = await callAPI.startByCompany(id, 'chat');
      if (attempt !== attemptRef.current) {
        callAPI.end(data.call_id).catch(() => {});
        return;
      }
      callIdRef.current = data.call_id;

      const room = new Room();
      roomRef.current = room;

      // Chaque réponse de l'agent arrive comme un flux de texte, qu'on lit en entier.
      room.registerTextStreamHandler(TOPIC_FROM_AGENT, async (reader, participant) => {
        if (participant.identity === room.localParticipant.identity) return;
        const text = (await reader.readAll()).trim();
        if (!text) return;
        setMessages(list => [...list, { id: `${Date.now()}-${list.length}`, from: 'agent', text }]);
        setWaiting(false);
      });

      room.on(RoomEvent.Disconnected, () => {
        if (roomRef.current === room) {
          roomRef.current = null;
          setPhase('ended');
        }
      });

      await room.connect(data.livekit_url, data.token, { autoSubscribe: false });
      if (attempt !== attemptRef.current) {
        room.disconnect().catch(() => {});
        return;
      }
      setPhase('ready');
    } catch (e: any) {
      if (attempt !== attemptRef.current) return;
      stop();
      setError(e?.message || 'Impossible de démarrer la discussion');
      setPhase('error');
    }
  }, [id, stop]);

  useFocusEffect(
    useCallback(() => {
      start();
      return () => {
        attemptRef.current++;
        stop();
      };
    }, [start, stop])
  );

  async function send() {
    const text = draft.trim();
    const room = roomRef.current;
    if (!text || !room || phase !== 'ready') return;
    setDraft('');
    setMessages(list => [...list, { id: `${Date.now()}-me`, from: 'me', text }]);
    setWaiting(true);
    try {
      await room.localParticipant.sendText(text, { topic: TOPIC_TO_AGENT });
    } catch {
      setWaiting(false);
      setMessages(list => [...list, {
        id: `${Date.now()}-err`, from: 'agent',
        text: "Votre message n'est pas parti. Vérifiez votre connexion et réessayez.",
      }]);
    }
  }

  function endChat() {
    attemptRef.current++;
    stop();
    goBack();
  }

  if (phase === 'error') {
    return (
      <View style={s.centered}>
        <Ionicons name="alert-circle-outline" size={52} color="#EF4444" />
        <Text style={s.errorText}>{error || 'Erreur de connexion'}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={start}>
          <Text style={s.retryText}>Réessayer</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={goBack} style={{ marginTop: 12 }}>
          <Text style={s.backText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={s.header}>
        <TouchableOpacity style={s.headerBtn} onPress={endChat}>
          <Ionicons name="arrow-back" size={20} color="#E2E8F0" />
        </TouchableOpacity>
        <View style={s.headerAvatar}>
          <Ionicons name="hardware-chip" size={18} color={INDIGO} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Agent IA</Text>
          <Text style={[s.headerStatus, phase !== 'ready' && { color: '#4A5568' }]}>
            {phase === 'ready' ? 'En ligne' : phase === 'ended' ? 'Discussion terminée' : 'Connexion...'}
          </Text>
        </View>
        <TouchableOpacity style={s.endBtn} onPress={endChat}>
          <Text style={s.endText}>Terminer</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={m => m.id}
        contentContainerStyle={s.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View style={[s.bubble, item.from === 'me' ? s.bubbleMe : s.bubbleAgent]}>
            <Text style={item.from === 'me' ? s.textMe : s.textAgent}>{item.text}</Text>
          </View>
        )}
        ListFooterComponent={waiting && phase !== 'ended' ? (
          <View style={[s.bubble, s.bubbleAgent, { paddingVertical: 12 }]}>
            <ActivityIndicator color={BLUE} size="small" />
          </View>
        ) : null}
      />

      {phase === 'ended' ? (
        <View style={s.endedBar}>
          <Text style={s.endedText}>La discussion est terminée.</Text>
          <TouchableOpacity onPress={start}>
            <Text style={s.restartText}>Recommencer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={s.inputBar}>
          <TextInput
            style={s.input}
            value={draft}
            onChangeText={setDraft}
            placeholder="Écrivez votre message"
            placeholderTextColor="#3A4A5A"
            multiline
            maxLength={1000}
            editable={phase === 'ready'}
          />
          <TouchableOpacity
            style={[s.sendBtn, (!draft.trim() || phase !== 'ready') && { opacity: 0.4 }]}
            onPress={send}
            disabled={!draft.trim() || phase !== 'ready'}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centered:  { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 32, backgroundColor: BG },
  errorText: { fontSize: 15, color: '#EF4444', fontWeight: '600', textAlign: 'center' },
  retryBtn:  { backgroundColor: BLUE, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12, marginTop: 8 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  backText:  { color: '#4A5568', fontWeight: '600', fontSize: 14 },

  header:       { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: BORDER },
  headerBtn:    { width: 36, height: 36, borderRadius: 10, backgroundColor: SURFACE, justifyContent: 'center', alignItems: 'center' },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: `${INDIGO}20`, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${INDIGO}40` },
  headerTitle:  { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  headerStatus: { color: '#10B981', fontSize: 11, fontWeight: '600' },
  endBtn:       { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, backgroundColor: '#EF444415', borderWidth: 1, borderColor: '#EF444440' },
  endText:      { color: '#EF4444', fontSize: 12, fontWeight: '700' },

  list:        { padding: 16, gap: 8 },
  bubble:      { maxWidth: '82%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  bubbleMe:    { alignSelf: 'flex-end', backgroundColor: BLUE, borderBottomRightRadius: 4 },
  bubbleAgent: { alignSelf: 'flex-start', backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER, borderBottomLeftRadius: 4 },
  textMe:      { color: '#FFFFFF', fontSize: 14, lineHeight: 20 },
  textAgent:   { color: '#E2E8F0', fontSize: 14, lineHeight: 20 },

  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, borderTopWidth: 1, borderTopColor: BORDER, backgroundColor: BG },
  input:    { flex: 1, maxHeight: 120, minHeight: 44, borderRadius: 14, backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER, color: '#E2E8F0', paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  sendBtn:  { width: 44, height: 44, borderRadius: 22, backgroundColor: BLUE, justifyContent: 'center', alignItems: 'center' },

  endedBar:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderTopWidth: 1, borderTopColor: BORDER },
  endedText:   { color: '#4A5568', fontSize: 13, fontWeight: '600' },
  restartText: { color: BLUE, fontSize: 13, fontWeight: '800' },
});
