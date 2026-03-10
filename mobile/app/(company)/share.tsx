import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Share, Alert, Platform
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { agentAPI } from '../../services/api';
import { Agent } from '../../types';

const BLUE   = '#1CB0F6';
const INDIGO = '#6366F1';
const BG     = '#0D0D1A';
const SURFACE= '#131B2A';
const BORDER = '#1E2D40';

export default function ShareScreen() {
  const [agent, setAgent]   = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    agentAPI.get()
      .then(setAgent)
      .catch(() => setAgent(null))
      .finally(() => setLoading(false));
  }, []);

  const shareUrl = agent?.slug
    ? `https://voicedesk.mg/agent/${agent.slug}`
    : 'https://voicedesk.mg';

  async function handleCopy() {
    await Clipboard.setStringAsync(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleShare() {
    try {
      await Share.share({
        message: `Appelez mon agent IA VoiceDesk : ${shareUrl}`,
        url: shareUrl,
        title: `${agent?.name || 'VoiceDesk'} — Agent IA`,
      });
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    }
  }

  return (
    <ScrollView
      style={s.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={s.scroll}
    >
      {/* ── Titre ── */}
      <View style={s.pageHeader}>
        <Text style={s.pageTitle}>Partager</Text>
        <Text style={s.pageSubtitle}>Donnez accès à votre agent IA</Text>
      </View>

      {/* ── Agent info ── */}
      {agent && (
        <View style={s.agentCard}>
          <View style={s.agentIconBox}>
            <Ionicons name="hardware-chip" size={24} color={INDIGO} />
          </View>
          <View style={s.agentInfo}>
            <Text style={s.agentName}>{agent.name}</Text>
            <View style={s.activeBadge}>
              <View style={s.activeDot} />
              <Text style={s.activeText}>Actif</Text>
            </View>
          </View>
        </View>
      )}

      {/* ── QR Code ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>QR CODE</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.qrCard}>
        <View style={s.qrWrapper}>
          {agent?.slug ? (
            <QRCode
              value={shareUrl}
              size={180}
              color="#FFFFFF"
              backgroundColor="#131B2A"
            />
          ) : (
            <View style={s.qrPlaceholder}>
              <Ionicons name="qr-code-outline" size={48} color="#2A3A4A" />
              <Text style={s.qrPlaceholderText}>
                {loading ? 'Chargement...' : 'Configurez votre agent d\'abord'}
              </Text>
            </View>
          )}
        </View>
        <Text style={s.qrHint}>Scanner pour appeler l'agent directement</Text>
      </View>

      {/* ── Lien ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>LIEN DIRECT</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.linkCard}>
        <View style={s.linkBox}>
          <Ionicons name="link-outline" size={16} color="#3A4A5A" />
          <Text style={s.linkText} numberOfLines={1}>{shareUrl}</Text>
        </View>
        <TouchableOpacity
          style={[s.copyBtn, copied && s.copyBtnDone]}
          onPress={handleCopy}
          disabled={!agent?.slug}
        >
          <Ionicons
            name={copied ? 'checkmark' : 'copy-outline'}
            size={16}
            color={copied ? '#10B981' : BLUE}
          />
          <Text style={[s.copyBtnText, copied && { color: '#10B981' }]}>
            {copied ? 'Copié !' : 'Copier'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Partager via ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>PARTAGER VIA</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.actionsCard}>
        <TouchableOpacity
          style={s.actionRow}
          onPress={handleShare}
          disabled={!agent?.slug}
        >
          <View style={[s.actionIcon, { backgroundColor: `${INDIGO}15` }]}>
            <Ionicons name="share-social-outline" size={20} color={INDIGO} />
          </View>
          <View style={s.actionTextBox}>
            <Text style={s.actionTitle}>Partager le lien</Text>
            <Text style={s.actionSub}>WhatsApp, Facebook, SMS, Email...</Text>
          </View>
          <Ionicons name="chevron-forward" size={14} color="#2A3A4A" />
        </TouchableOpacity>

        <View style={s.actionDivider} />

        <TouchableOpacity
          style={s.actionRow}
          onPress={handleCopy}
          disabled={!agent?.slug}
        >
          <View style={[s.actionIcon, { backgroundColor: `${BLUE}15` }]}>
            <Ionicons name="copy-outline" size={20} color={BLUE} />
          </View>
          <View style={s.actionTextBox}>
            <Text style={s.actionTitle}>Copier le lien</Text>
            <Text style={s.actionSub}>Coller dans n'importe quelle app</Text>
          </View>
          <Ionicons name="chevron-forward" size={14} color="#2A3A4A" />
        </TouchableOpacity>
      </View>

      {/* ── Comment ça marche ── */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>COMMENT ÇA MARCHE</Text>
        <View style={s.sectionLine} />
      </View>

      <View style={s.stepsCard}>
        <StepRow
          num="1"
          icon="share-social-outline"
          title="Partagez"
          desc="Publiez le lien ou le QR code sur Facebook, WhatsApp, votre site..."
        />
        <StepRow
          num="2"
          icon="phone-portrait-outline"
          title="Le client clique"
          desc="Il ouvre le lien depuis son téléphone et arrive sur la page de votre agent"
          border
        />
        <StepRow
          num="3"
          icon="call-outline"
          title="L'agent répond"
          desc="L'appel démarre instantanément, 24h/7j, même quand vous dormez"
          border
        />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function StepRow({ num, icon, title, desc, border }: {
  num: string; icon: string; title: string; desc: string; border?: boolean;
}) {
  return (
    <View style={[st.row, border && st.border]}>
      <View style={st.numBox}>
        <Text style={st.num}>{num}</Text>
      </View>
      <View style={[st.iconBox]}>
        <Ionicons name={icon as any} size={16} color={BLUE} />
      </View>
      <View style={st.text}>
        <Text style={st.title}>{title}</Text>
        <Text style={st.desc}>{desc}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: BG },
  scroll:       { paddingBottom: 24 },

  pageHeader:   { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  pageTitle:    { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle: { fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  agentCard: {
    marginHorizontal: 20, marginBottom: 20,
    backgroundColor: SURFACE, borderRadius: 14,
    padding: 14, borderWidth: 1, borderColor: BORDER,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  agentIconBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: `${INDIGO}20`,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: `${INDIGO}30`,
  },
  agentInfo:   { flex: 1, gap: 4 },
  agentName:   { fontSize: 15, fontWeight: '800', color: '#E2E8F0' },
  activeBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  activeDot:   { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  activeText:  { fontSize: 11, color: '#10B981', fontWeight: '600' },

  sectionRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 10 },
  sectionTitle: { fontSize: 10, fontWeight: '800', color: '#2A3A4A', letterSpacing: 2 },
  sectionLine:  { flex: 1, height: 1, backgroundColor: SURFACE },

  qrCard: {
    marginHorizontal: 20, marginBottom: 24,
    backgroundColor: SURFACE, borderRadius: 16,
    padding: 24, borderWidth: 1, borderColor: BORDER,
    alignItems: 'center', gap: 16,
  },
  qrWrapper: {
    padding: 16, borderRadius: 12,
    backgroundColor: SURFACE,
    borderWidth: 1, borderColor: BORDER,
  },
  qrPlaceholder: {
    width: 180, height: 180,
    justifyContent: 'center', alignItems: 'center', gap: 12,
  },
  qrPlaceholderText: { fontSize: 12, color: '#2A3A4A', textAlign: 'center', fontWeight: '600' },
  qrHint: { fontSize: 12, color: '#3A4A5A', fontWeight: '500' },

  linkCard: {
    marginHorizontal: 20, marginBottom: 24,
    backgroundColor: SURFACE, borderRadius: 14,
    padding: 14, borderWidth: 1, borderColor: BORDER, gap: 10,
  },
  linkBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#0F1724', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: BORDER,
  },
  linkText:    { flex: 1, fontSize: 13, color: '#8899AA', fontWeight: '500' },
  copyBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: `${BLUE}15`, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1, borderColor: `${BLUE}30`,
  },
  copyBtnDone: { backgroundColor: '#10B98115', borderColor: '#10B98130' },
  copyBtnText: { fontSize: 13, color: BLUE, fontWeight: '700' },

  actionsCard: {
    marginHorizontal: 20, backgroundColor: SURFACE,
    borderRadius: 14, borderWidth: 1, borderColor: BORDER,
    overflow: 'hidden', marginBottom: 24,
  },
  actionRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  actionDivider: { height: 1, backgroundColor: BORDER },
  actionIcon:    { width: 40, height: 40, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  actionTextBox: { flex: 1 },
  actionTitle:   { fontSize: 14, fontWeight: '700', color: '#E2E8F0' },
  actionSub:     { fontSize: 11, color: '#4A5568', marginTop: 1 },

  stepsCard: {
    marginHorizontal: 20, backgroundColor: SURFACE,
    borderRadius: 14, borderWidth: 1, borderColor: BORDER, overflow: 'hidden',
  },
});

const st = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  border: { borderTopWidth: 1, borderTopColor: BORDER },
  numBox: { width: 24, height: 24, borderRadius: 7, backgroundColor: `${BLUE}20`, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${BLUE}30` },
  num:    { fontSize: 11, fontWeight: '900', color: BLUE },
  iconBox:{ width: 30, height: 30, borderRadius: 8, backgroundColor: `${BLUE}10`, justifyContent: 'center', alignItems: 'center' },
  text:   { flex: 1 },
  title:  { fontSize: 14, fontWeight: '700', color: '#E2E8F0' },
  desc:   { fontSize: 12, color: '#4A5568', marginTop: 2, lineHeight: 18 },
});