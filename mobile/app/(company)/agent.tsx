import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Alert,
  ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { agentAPI } from '../../services/api';
import { Agent } from '../../types';
import { COLORS } from '../../constants';

type Personality = 'friendly' | 'formal' | 'professional';
type VoiceGender = 'male' | 'female';

export default function AgentScreen() {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState('');
  const [language, setLanguage] = useState('fr');
  const [personality, setPersonality] = useState<Personality>('friendly');
  const [voiceGender, setVoiceGender] = useState<VoiceGender>('female');
  const [greeting, setGreeting] = useState('');
  const [farewell, setFarewell] = useState('');
  const [knowledgeBase, setKnowledgeBase] = useState('');

  useEffect(() => { loadAgent(); }, []);

  async function loadAgent() {
    try {
      const data = await agentAPI.get();
      setAgent(data);
      fillForm(data);
    } catch {
      // Pas encore d'agent
    } finally {
      setLoading(false);
    }
  }

  function fillForm(a: Agent) {
    setName(a.name);
    setLanguage(a.language);
    setPersonality(a.personality);
    setVoiceGender(a.voice_gender);
    setGreeting(a.greeting);
    setFarewell(a.farewell);
    setKnowledgeBase(a.knowledge_base);
  }

  async function handleSave() {
    if (!name || !greeting || !knowledgeBase) {
      Alert.alert('Erreur', 'Nom, message d\'accueil et base de connaissance sont requis');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name, language, personality,
        voice_gender: voiceGender,
        greeting, farewell, knowledge_base: knowledgeBase,
      };

      if (agent) {
        const updated = await agentAPI.update(agent.id, data);
        setAgent(updated);
      } else {
        const created = await agentAPI.create(data);
        setAgent(created);
      }

      setIsEditing(false);
      Alert.alert('Succès', 'Agent sauvegardé !');
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Agent IA</Text>
            <Text style={styles.subtitle}>
              {agent ? `@${agent.slug}` : 'Configurez votre agent'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color="#fff" size="small" />
              : <Ionicons
                  name={isEditing ? 'checkmark-outline' : 'create-outline'}
                  size={20}
                  color="#fff"
                />
            }
            <Text style={styles.editBtnText}>
              {isEditing ? 'Sauvegarder' : 'Modifier'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Status */}
        {agent && (
          <View style={[styles.statusBadge, { backgroundColor: agent.is_active ? `${COLORS.success}20` : `${COLORS.error}20` }]}>
            <View style={[styles.statusDot, { backgroundColor: agent.is_active ? COLORS.success : COLORS.error }]} />
            <Text style={[styles.statusText, { color: agent.is_active ? COLORS.success : COLORS.error }]}>
              {agent.is_active ? 'Agent actif' : 'Agent inactif'}
            </Text>
          </View>
        )}

        <View style={styles.form}>
          {/* Nom */}
          <View style={styles.field}>
            <Text style={styles.label}>Nom de l'agent</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={name}
              onChangeText={setName}
              placeholder="Ex: Sara"
              placeholderTextColor={COLORS.textSecondary}
              editable={isEditing}
            />
          </View>

          {/* Langue */}
          <View style={styles.field}>
            <Text style={styles.label}>Langue</Text>
            <View style={styles.optionRow}>
              {['fr', 'en', 'mg'].map(l => (
                <TouchableOpacity
                  key={l}
                  style={[styles.optionBtn, language === l && styles.optionBtnActive]}
                  onPress={() => isEditing && setLanguage(l)}
                >
                  <Text style={[styles.optionText, language === l && styles.optionTextActive]}>
                    {l === 'fr' ? '🇫🇷 FR' : l === 'en' ? '🇬🇧 EN' : '🇲🇬 MG'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Personnalité */}
          <View style={styles.field}>
            <Text style={styles.label}>Personnalité</Text>
            <View style={styles.optionRow}>
              {([
                { value: 'friendly', label: 'Amical', icon: 'happy-outline' },
                { value: 'formal', label: 'Formel', icon: 'briefcase-outline' },
                { value: 'professional', label: 'Pro', icon: 'ribbon-outline' },
              ] as const).map(p => (
                <TouchableOpacity
                  key={p.value}
                  style={[styles.optionBtn, personality === p.value && styles.optionBtnActive]}
                  onPress={() => isEditing && setPersonality(p.value)}
                >
                  <Ionicons
                    name={p.icon}
                    size={16}
                    color={personality === p.value ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text style={[styles.optionText, personality === p.value && styles.optionTextActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Voix */}
          <View style={styles.field}>
            <Text style={styles.label}>Genre de voix</Text>
            <View style={styles.optionRow}>
              {([
                { value: 'female', label: 'Féminine', icon: 'woman-outline' },
                { value: 'male', label: 'Masculine', icon: 'man-outline' },
              ] as const).map(v => (
                <TouchableOpacity
                  key={v.value}
                  style={[styles.optionBtn, voiceGender === v.value && styles.optionBtnActive]}
                  onPress={() => isEditing && setVoiceGender(v.value)}
                >
                  <Ionicons
                    name={v.icon}
                    size={16}
                    color={voiceGender === v.value ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text style={[styles.optionText, voiceGender === v.value && styles.optionTextActive]}>
                    {v.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Message d'accueil */}
          <View style={styles.field}>
            <Text style={styles.label}>Message d'accueil</Text>
            <TextInput
              style={[styles.input, styles.textarea, !isEditing && styles.inputDisabled]}
              value={greeting}
              onChangeText={setGreeting}
              placeholder="Ex: Bonjour, je suis Sara, comment puis-je vous aider ?"
              placeholderTextColor={COLORS.textSecondary}
              multiline
              numberOfLines={3}
              editable={isEditing}
            />
          </View>

          {/* Message d'au revoir */}
          <View style={styles.field}>
            <Text style={styles.label}>Message d'au revoir</Text>
            <TextInput
              style={[styles.input, styles.textarea, !isEditing && styles.inputDisabled]}
              value={farewell}
              onChangeText={setFarewell}
              placeholder="Ex: Merci et bonne journée !"
              placeholderTextColor={COLORS.textSecondary}
              multiline
              numberOfLines={2}
              editable={isEditing}
            />
          </View>

          {/* Base de connaissance */}
          <View style={styles.field}>
            <Text style={styles.label}>Base de connaissance</Text>
            <Text style={styles.hint}>
              Décrivez votre entreprise, horaires, services, FAQ...
            </Text>
            <TextInput
              style={[styles.input, styles.textareaLarge, !isEditing && styles.inputDisabled]}
              value={knowledgeBase}
              onChangeText={setKnowledgeBase}
              placeholder="Ex: Nous sommes un restaurant ouvert du lundi au samedi de 12h à 22h. Nos spécialités sont..."
              placeholderTextColor={COLORS.textSecondary}
              multiline
              numberOfLines={8}
              editable={isEditing}
            />
          </View>

          {isEditing && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  if (agent) fillForm(agent);
                  setIsEditing(false);
                }}
              >
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <>
                      <Ionicons name="checkmark-outline" size={18} color="#fff" />
                      <Text style={styles.saveText}>Sauvegarder</Text>
                    </>
                }
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  editBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600' },
  form: { gap: 20 },
  field: { gap: 8 },
  label: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '600' },
  hint: { fontSize: 12, color: COLORS.textSecondary, marginTop: -4 },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputDisabled: { opacity: 0.7 },
  textarea: { height: 80, textAlignVertical: 'top' },
  textareaLarge: { height: 160, textAlignVertical: 'top' },
  optionRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}20`,
  },
  optionText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  optionTextActive: { color: COLORS.primary },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelText: { color: COLORS.textSecondary, fontSize: 15, fontWeight: '600' },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});