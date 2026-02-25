import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Share, Alert, ActivityIndicator, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { agentAPI } from '../../services/api';
import { Agent } from '../../types';
import { API_URL } from '../../constants';
import { COLORS } from '../../constants';

export default function ShareScreen() {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await agentAPI.get();
        setAgent(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const agentUrl = agent ? `voicedesk://call/${agent.slug}` : '';
  const publicUrl = agent ? `${API_URL}/api/v1/agent/public/${agent.slug}` : '';

  async function handleCopy() {
    if (!agentUrl) return;
    await Clipboard.setStringAsync(agentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleShare() {
    if (!agent) return;
    try {
      await Share.share({
        message: `Contactez ${agent.name}, notre assistant vocal IA :\n${agentUrl}`,
        title: `Agent vocal — ${agent.name}`,
      });
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!agent) {
    return (
      <View style={styles.centered}>
        <Ionicons name="hardware-chip-outline" size={64} color={COLORS.border} />
        <Text style={styles.emptyTitle}>Aucun agent configuré</Text>
        <Text style={styles.emptySubtitle}>
          Configurez votre agent IA avant de le partager
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Partager l'agent</Text>
        <Text style={styles.subtitle}>Permettez à vos clients de contacter {agent.name}</Text>
      </View>

      {/* Agent info */}
      <View style={styles.agentCard}>
        <View style={styles.agentIconContainer}>
          <Ionicons name="mic" size={32} color="#fff" />
        </View>
        <View style={styles.agentInfo}>
          <Text style={styles.agentName}>{agent.name}</Text>
          <Text style={styles.agentSlug}>@{agent.slug}</Text>
        </View>
        <View style={[styles.activeBadge, { backgroundColor: agent.is_active ? `${COLORS.success}20` : `${COLORS.error}20` }]}>
          <View style={[styles.activeDot, { backgroundColor: agent.is_active ? COLORS.success : COLORS.error }]} />
          <Text style={[styles.activeText, { color: agent.is_active ? COLORS.success : COLORS.error }]}>
            {agent.is_active ? 'Actif' : 'Inactif'}
          </Text>
        </View>
      </View>

      {/* Lien de l'agent */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lien de l'agent</Text>
        <View style={styles.linkCard}>
          <Text style={styles.linkText} numberOfLines={1}>{agentUrl}</Text>
          <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
            <Ionicons
              name={copied ? 'checkmark-outline' : 'copy-outline'}
              size={18}
              color={copied ? COLORS.success : COLORS.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Options de partage</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
            <View style={[styles.actionIcon, { backgroundColor: `${COLORS.primary}20` }]}>
              <Ionicons name="share-social-outline" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Partager le lien</Text>
              <Text style={styles.actionSubtitle}>Via SMS, WhatsApp, email...</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={handleCopy}>
            <View style={[styles.actionIcon, { backgroundColor: `${COLORS.secondary}20` }]}>
              <Ionicons name="copy-outline" size={22} color={COLORS.secondary} />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Copier le lien</Text>
              <Text style={styles.actionSubtitle}>Coller dans n'importe quelle app</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Instructions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comment ça marche ?</Text>
        <View style={styles.stepsCard}>
          {[
            { step: '1', text: 'Partagez le lien à vos clients' },
            { step: '2', text: 'Le client clique sur le lien' },
            { step: '3', text: 'L\'appel démarre automatiquement' },
            { step: '4', text: 'L\'agent IA répond 24h/24' },
          ].map(s => (
            <View key={s.step} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{s.step}</Text>
              </View>
              <Text style={styles.stepText}>{s.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  centered: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.background, gap: 12, paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  emptySubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  header: { paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  agentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
  },
  agentIconContainer: {
    width: 52, height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  agentInfo: { flex: 1 },
  agentName: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  agentSlug: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeDot: { width: 6, height: 6, borderRadius: 3 },
  activeText: { fontSize: 11, fontWeight: '600' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  linkText: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  copyBtn: { padding: 4 },
  actions: { gap: 10 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 44, height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionInfo: { flex: 1 },
  actionTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  actionSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  stepsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBadge: {
    width: 28, height: 28,
    borderRadius: 8,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: { fontSize: 13, fontWeight: 'bold', color: COLORS.primary },
  stepText: { fontSize: 14, color: COLORS.text, flex: 1 },
});