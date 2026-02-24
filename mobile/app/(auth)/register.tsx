import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { authAPI, companyAPI } from '../../services/api';
import { storage } from '../../services/storage';
import { COLORS } from '../../constants';
import { Ionicons } from '@expo/vector-icons';

type Step = 'account' | 'company';

export default function Register() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('account');
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'company' | 'client'>('company');

  const [companyName, setCompanyName] = useState('');
  const [sector, setSector] = useState('');
  const [description, setDescription] = useState('');

  async function handleRegister() {
    if (!fullName || !email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.register(email, password, fullName, role);
      await storage.saveToken(res.token);
      await storage.saveUser(res.user);

      if (role === 'company') {
        setStep('company');
      } else {
        router.replace('/(client)/home');
      }
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCompanySetup() {
    if (!companyName) {
      Alert.alert('Erreur', 'Le nom de l\'entreprise est requis');
      return;
    }

    setLoading(true);
    try {
      await companyAPI.setup(companyName, sector, description);
      router.replace('/(company)/dashboard');
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    } finally {
      setLoading(false);
    }
  }

  if (step === 'company') {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.back} onPress={() => setStep('account')}>
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.step}>Étape 2 / 2</Text>
            <Text style={styles.title}>Votre entreprise</Text>
            <Text style={styles.subtitle}>Ces infos seront visibles par vos clients</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Nom de l'entreprise *</Text>
              <TextInput
                style={styles.input}
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="Ex: Restaurant Le Gourmet"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Secteur</Text>
              <TextInput
                style={styles.input}
                value={sector}
                onChangeText={setSector}
                placeholder="Ex: restauration, santé, retail..."
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textarea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Décrivez votre activité..."
                placeholderTextColor={COLORS.textSecondary}
                multiline
                numberOfLines={4}
              />
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleCompanySetup}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.buttonText}>Terminer l'inscription</Text>
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  </View>
              }
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.step}>Étape 1 / {role === 'company' ? '2' : '1'}</Text>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez VoiceDesk gratuitement</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Je suis</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity
                  style={[styles.roleButton, role === 'company' && styles.roleButtonActive]}
                  onPress={() => setRole('company')}
                >
                  <Ionicons
                    name="business-outline"
                    size={28}
                    color={role === 'company' ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text style={[styles.roleText, role === 'company' && styles.roleTextActive]}>
                    Une entreprise
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.roleButton, role === 'client' && styles.roleButtonActive]}
                  onPress={() => setRole('client')}
                >
                  <Ionicons
                    name="person-outline"
                    size={28}
                    color={role === 'client' ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>
                    Un client
                  </Text>
                </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Nom complet</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Jean Dupont"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="vous@exemple.com"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 6 caractères"
              placeholderTextColor={COLORS.textSecondary}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.buttonText}>
                    {role === 'company' ? 'Suivant' : 'Créer mon compte'}
                  </Text>
                  <Ionicons 
                    name={role === 'company' ? "arrow-forward" : "person-add"} 
                    size={20} 
                    color="#fff" 
                  />
                </View>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  back: { 
    marginBottom: 24,
    width: 40,
  },
  header: { marginBottom: 32, gap: 4 },
  step: { fontSize: 13, color: COLORS.primary, fontWeight: '700', textTransform: 'uppercase' },
  title: { fontSize: 32, fontWeight: 'bold', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, lineHeight: 22 },
  form: { gap: 20, paddingBottom: 40 },
  field: { gap: 8 },
  label: { fontSize: 14, color: COLORS.text, fontWeight: '600', marginLeft: 4 },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  textarea: { height: 120, textAlignVertical: 'top' },
  roleContainer: { flexDirection: 'row', gap: 12 },
  roleButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  roleButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}10`, // Opacité 10%
  },
  roleText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '600' },
  roleTextActive: { color: COLORS.primary },
  button: {
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  link: { 
    color: COLORS.textSecondary, 
    textAlign: 'center', 
    fontSize: 14, 
    marginTop: 8,
    fontWeight: '500' 
  },
});