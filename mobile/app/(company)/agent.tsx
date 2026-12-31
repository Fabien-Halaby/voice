import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
  TextInput, Alert, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { agentAPI } from '../../services/api';
import { Agent } from '../../types';

const BLUE   = '#1CB0F6';
const INDIGO = '#6366F1';
const BG     = '#0D0D1A';
const SURFACE= '#131B2A';
const BORDER = '#1E2D40';

export default function AgentScreen() {
  const [agent, setAgent]       = useState<Agent | null>(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing]   = useState(false);

  // Champs formulaire
  const [name, setName]               = useState('');
  const [greeting, setGreeting]       = useState('');
  const [farewell, setFarewell]       = useState('');
  const [knowledgeBase, setKnowledgeBase] = useState('');
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('female');
  const [personality, setPersonality] = useState<'friendly' | 'formal' | 'professional'>('friendly');
  const [language, setLanguage]       = useState('fr');

  async function load() {
    try {
      const data = await agentAPI.get();
      setAgent(data);
      setName(data.name || '');
      setGreeting(data.greeting || '');
      setFarewell(data.farewell || '');
      setKnowledgeBase(data.knowledge_base || '');
      setVoiceGender(data.voice_gender || 'female');
      setPersonality(data.personality || 'friendly');
      setLanguage(data.language || 'fr');
    } catch {
      setAgent(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);
  const onRefresh = useCallback(() => { setRefreshing(true); load(); }, []);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Erreur', "Le nom de l'agent est requis");
      return;
    }
    if (!knowledgeBase.trim()) {
      Alert.alert('Erreur', 'Les connaissances de l\'agent sont requises');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name, greeting, farewell,
        knowledge_base: knowledgeBase,
        voice_gender: voiceGender,
        personality, language,
      };
      if (agent) {
        const updated = await agentAPI.update(agent.id, payload);
        setAgent(updated);
      } else {
        const created = await agentAPI.create(payload);
        setAgent(created);
      }
      setEditing(false);
      Alert.alert('Succès', 'Agent mis à jour');
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={BLUE} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={s.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
      contentContainerStyle={s.scroll}
    >
      {/* ── Titre ── */}
      <View style={s.pageHeader}>
        <Text style={s.pageTitle}>Mon Agent IA</Text>
        <Text style={s.pageSubtitle}>Configurez votre assistant vocal</Text>
      </View>

      {/* ── Status card ── */}
      <View style={s.statusCard}>
        <View style={s.statusLeft}>
          <View style={s.agentIconBox}>
            <Ionicons name="hardware-chip" size={28} color={INDIGO} />
          </View>
          <View>
            <Text style={s.agentName}>{agent?.name || 'Aucun agent'}</Text>
            <View style={s.statusRow}>
              <View style={[s.statusDot, { backgroundColor: agent ? '#10B981' : '#EF4444' }]} />
              <Text style={[s.statusText, { color: agent ? '#10B981' : '#EF4444' }]}>
                {agent ? 'Actif' : 'Non configuré'}
              </Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={s.editBtn} onPress={() => setEditing(!editing)}>
          <Ionicons name={editing ? 'close' : 'pencil-outline'} size={16} color={BLUE} />
          <Text style={s.editBtnText}>{editing ? 'Annuler' : 'Modifier'}</Text>
        </TouchableOpacity>
      </View>

      {editing ? (
        /* ── Formulaire ── */
        <View style={s.formCard}>

          <Field
            label="NOM DE L'AGENT"
            icon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder="Ex: Sophie, Assistant RH..."
          />

          <Field
            label="MESSAGE D'ACCUEIL"
            icon="chatbubble-outline"
            value={greeting}
            onChangeText={setGreeting}
            placeholder="Bonjour, je suis l'assistant de..."
            multiline
          />

          <Field
            label="MESSAGE D'AU REVOIR"
            icon="chatbubble-ellipses-outline"
            value={farewell}
            onChangeText={setFarewell}
            placeholder="Merci pour votre appel, à bientôt..."
            multiline
          />

          <Field
            label="CONNAISSANCES (ce que l'agent sait sur vous)"
            icon="document-text-outline"
            value={knowledgeBase}
            onChangeText={setKnowledgeBase}
            placeholder="Je suis Dr. Rakoto, médecin généraliste. Mon cabinet est ouvert du lundi au vendredi de 8h à 17h. Je suis spécialisé en..."
            multiline
            tall
          />

          {/* ── Voix ── */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>VOIX</Text>
            <View style={s.toggleRow}>
              <ToggleBtn
                label="Féminine"
                active={voiceGender === 'female'}
                onPress={() => setVoiceGender('female')}
              />
              <ToggleBtn
                label="Masculine"
                active={voiceGender === 'male'}
                onPress={() => setVoiceGender('male')}
              />
            </View>
          </View>

          {/* ── Personnalité ── */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>PERSONNALITÉ</Text>
            <View style={s.toggleRow}>
              <ToggleBtn label="Amical"         active={personality === 'friendly'}     onPress={() => setPersonality('friendly')} />
              <ToggleBtn label="Formel"          active={personality === 'formal'}       onPress={() => setPersonality('formal')} />
              <ToggleBtn label="Professionnel"   active={personality === 'professional'} onPress={() => setPersonality('professional')} />
            </View>
          </View>

          {/* ── Langue ── */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>LANGUE</Text>
            <View style={s.toggleRow}>
              <ToggleBtn label="Français"  active={language === 'fr'} onPress={() => setLanguage('fr')} />
              <ToggleBtn label="Malagasy"  active={language === 'mg'} onPress={() => setLanguage('mg')} />
              <ToggleBtn label="English"   active={language === 'en'} onPress={() => setLanguage('en')} />
            </View>
          </View>

          {/* ── Bouton save ── */}
          <View style={s.saveWrapper}>
            <View style={s.saveShadow} />
            <TouchableOpacity style={s.saveBtn} onPress={handleSave} disabled={saving}>
              {saving
                ? <ActivityIndicator color="#fff" size="small" />
                : <>
                    <Ionicons name="checkmark" size={18} color="#fff" />
                    <Text style={s.saveBtnText}>SAUVEGARDER</Text>
                  </>
              }
            </TouchableOpacity>
          </View>

        </View>
      ) : (
        /* ── Lecture ── */
        <View style={s.infoCard}>
          <InfoRow icon="person-outline"             color={INDIGO}    label="Nom"            value={agent?.name          || '—'} />
          <InfoRow icon="mic-outline"                color={BLUE}      label="Voix"           value={agent?.voice_gender === 'female' ? 'Féminine' : 'Masculine'} border />
          <InfoRow icon="happy-outline"              color="#F59E0B"   label="Personnalité"   value={
            agent?.personality === 'friendly' ? 'Amical' :
            agent?.personality === 'formal'   ? 'Formel' : 'Professionnel'
          } border />
          <InfoRow icon="language-outline"           color="#10B981"   label="Langue"         value={agent?.language || '—'} border />
          <InfoRow icon="chatbubble-outline"         color={BLUE}      label="Accueil"        value={agent?.greeting      || '—'} border />
          <InfoRow icon="document-text-outline"      color="#10B981"   label="Connaissances"  value={agent?.knowledge_base || '—'} border multiline />
          {!!agent?.slug && (
            <InfoRow icon="link-outline"             color="#F59E0B"   label="Slug"           value={agent.slug} border />
          )}
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

// ── Composants ────────────────────────────────────────

function Field({ label, icon, value, onChangeText, placeholder, multiline, tall }: {
  label: string; icon: string; value: string;
  onChangeText: (t: string) => void;
  placeholder: string; multiline?: boolean; tall?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={f.container}>
      <Text style={f.label}>{label}</Text>
      <View style={[
        f.wrapper,
        focused && f.wrapperFocused,
        multiline && f.wrapperMulti,
        tall && f.wrapperTall,
      ]}>
        <Ionicons name={icon as any} size={16} color={focused ? BLUE : '#3A4A5A'} style={f.icon} />
        <TextInput
          style={[f.input, (multiline || tall) && f.inputMulti, tall && f.inputTall]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#2A3A4A"
          multiline={multiline || tall}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          underlineColorAndroid="transparent"
        />
      </View>
    </View>
  );
}

function ToggleBtn({ label, active, onPress }: {
  label: string; active: boolean; onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[tb.btn, active && tb.btnActive]}
      onPress={onPress}
    >
      <Text style={[tb.label, active && tb.labelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function InfoRow({ icon, color, label, value, border, multiline }: {
  icon: string; color: string; label: string;
  value: string; border?: boolean; multiline?: boolean;
}) {
  return (
    <View style={[ir.row, border && ir.border]}>
      <View style={[ir.iconBox, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <View style={ir.text}>
        <Text style={ir.label}>{label}</Text>
        <Text style={ir.value} numberOfLines={multiline ? undefined : 2}>{value}</Text>
      </View>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: BG },
  centered:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  scroll:      { paddingBottom: 40 },

  pageHeader:   { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  pageTitle:    { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  pageSubtitle: { fontSize: 12, color: '#3A4A5A', marginTop: 2, fontWeight: '600' },

  statusCard: {
    marginHorizontal: 20, marginBottom: 16,
    backgroundColor: SURFACE, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: BORDER,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  statusLeft:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  agentIconBox: { width: 52, height: 52, borderRadius: 14, backgroundColor: `${INDIGO}20`, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${INDIGO}30` },
  agentName:    { fontSize: 16, fontWeight: '800', color: '#E2E8F0' },
  statusRow:    { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  statusDot:    { width: 6, height: 6, borderRadius: 3 },
  statusText:   { fontSize: 12, fontWeight: '600' },
  editBtn:      { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: `${BLUE}15`, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: `${BLUE}30` },
  editBtnText:  { fontSize: 12, color: BLUE, fontWeight: '700' },

  formCard:    { marginHorizontal: 20, backgroundColor: SURFACE, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: BORDER, gap: 16 },

  fieldGroup:  { gap: 8 },
  fieldLabel:  { fontSize: 10, fontWeight: '800', color: '#3A4A5A', letterSpacing: 1 },
  toggleRow:   { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },

  saveWrapper: { height: 58, position: 'relative', marginTop: 4 },
  saveShadow:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 58, borderRadius: 14, backgroundColor: '#0A6A9A' },
  saveBtn:     { position: 'absolute', top: 0, left: 0, right: 0, height: 54, backgroundColor: BLUE, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },

  infoCard:    { marginHorizontal: 20, backgroundColor: SURFACE, borderRadius: 16, borderWidth: 1, borderColor: BORDER, overflow: 'hidden' },
});

const f = StyleSheet.create({
  container:    { gap: 6 },
  label:        { fontSize: 10, fontWeight: '800', color: '#3A4A5A', letterSpacing: 1 },
  wrapper:      { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F1724', borderRadius: 12, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 12, minHeight: 48 },
  wrapperFocused:{ borderColor: BLUE, backgroundColor: `${BLUE}08` },
  wrapperMulti: { alignItems: 'flex-start', paddingVertical: 12 },
  wrapperTall:  { alignItems: 'flex-start', paddingVertical: 12 },
  icon:         { marginRight: 8, marginTop: 2 },
  input:        { flex: 1, fontSize: 14, color: '#E2E8F0', paddingVertical: 12 },
  inputMulti:   { minHeight: 80, textAlignVertical: 'top' },
  inputTall:    { minHeight: 140, textAlignVertical: 'top' },
});

const tb = StyleSheet.create({
  btn:        { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#0F1724', borderWidth: 1, borderColor: BORDER },
  btnActive:  { backgroundColor: `${BLUE}20`, borderColor: BLUE },
  label:      { fontSize: 12, color: '#3A4A5A', fontWeight: '600' },
  labelActive:{ color: BLUE, fontWeight: '700' },
});

const ir = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  border: { borderTopWidth: 1, borderTopColor: BORDER },
  iconBox:{ width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  text:   { flex: 1, gap: 2 },
  label:  { fontSize: 10, color: '#3A4A5A', fontWeight: '700', letterSpacing: 0.5 },
  value:  { fontSize: 14, color: '#E2E8F0', fontWeight: '600' },
});