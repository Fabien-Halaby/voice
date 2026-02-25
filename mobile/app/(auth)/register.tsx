import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
  ScrollView, Keyboard
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authAPI, companyAPI } from '../../services/api';
import { storage } from '../../services/storage';

const BLUE = '#1CB0F6';
const BLUE_SHADOW = '#0A6A9A';

type Step = 'account' | 'company';

export default function Register() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('account');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'company' | 'client'>('company');

  const [companyName, setCompanyName] = useState('');
  const [sector, setSector] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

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
      if (role === 'company') setStep('company');
      else router.replace('/(client)/home');
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCompanySetup() {
    if (!companyName) {
      Alert.alert('Erreur', "Le nom de l'entreprise est requis");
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

  // ── Étape 2 — Entreprise ──────────────────────────
  if (step === 'company') {
    return (
      <View style={styles.container}>
        <View style={styles.fixedHeader}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setStep('account')}
          >
            <Ionicons name="arrow-back" size={20} color={BLUE} />
          </TouchableOpacity>
          <Text style={styles.fixedTitle}>Votre entreprise</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 16 : 40 }
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <StyledInput
              label="Nom de l'entreprise"
              icon="business-outline"
              value={companyName}
              onChangeText={setCompanyName}
              placeholder="Ex: Restaurant Le Gourmet"
              focused={focusedInput === 'companyName'}
              onFocus={() => setFocusedInput('companyName')}
              onBlur={() => setFocusedInput(null)}
            />
            <StyledInput
              label="Secteur d'activité"
              icon="briefcase-outline"
              value={sector}
              onChangeText={setSector}
              placeholder="Ex: restauration, santé..."
              focused={focusedInput === 'sector'}
              onFocus={() => setFocusedInput('sector')}
              onBlur={() => setFocusedInput(null)}
            />
            <StyledInput
              label="Description"
              icon="document-text-outline"
              value={description}
              onChangeText={setDescription}
              placeholder="Décrivez votre activité..."
              focused={focusedInput === 'description'}
              onFocus={() => setFocusedInput('description')}
              onBlur={() => setFocusedInput(null)}
              multiline
            />
          </View>

          <DuoButton
            label="TERMINER"
            onPress={handleCompanySetup}
            loading={loading}
          />
        </ScrollView>
      </View>
    );
  }

  // ── Étape 1 — Compte ─────────────────────────────
  return (
    <View style={styles.container}>
      <View style={styles.fixedHeader}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color={BLUE} />
        </TouchableOpacity>
        <Text style={styles.fixedTitle}>Créer un compte</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 16 : 40 }
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[styles.roleBtn, role === 'company' && styles.roleBtnActive]}
            onPress={() => setRole('company')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="business-outline"
              size={26}
              color={role === 'company' ? BLUE : '#4A5568'}
            />
            <Text style={[styles.roleText, role === 'company' && styles.roleTextActive]}>
              Entreprise
            </Text>
            {role === 'company' && (
              <View style={styles.roleCheck}>
                <Ionicons name="checkmark" size={12} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleBtn, role === 'client' && styles.roleBtnActive]}
            onPress={() => setRole('client')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="person-outline"
              size={26}
              color={role === 'client' ? BLUE : '#4A5568'}
            />
            <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>
              Client
            </Text>
            {role === 'client' && (
              <View style={styles.roleCheck}>
                <Ionicons name="checkmark" size={12} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <StyledInput
            label="Nom complet"
            icon="person-outline"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Jean Dupont"
            focused={focusedInput === 'fullName'}
            onFocus={() => setFocusedInput('fullName')}
            onBlur={() => setFocusedInput(null)}
          />
          <StyledInput
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder="vous@exemple.com"
            keyboardType="email-address"
            autoCapitalize="none"
            focused={focusedInput === 'email'}
            onFocus={() => setFocusedInput('email')}
            onBlur={() => setFocusedInput(null)}
          />
          <StyledInput
            label="Mot de passe"
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            placeholder="Minimum 6 caractères"
            secureTextEntry={!showPassword}
            focused={focusedInput === 'password'}
            onFocus={() => setFocusedInput('password')}
            onBlur={() => setFocusedInput(null)}
            rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPassword(!showPassword)}
          />
        </View>

        <DuoButton
          label={role === 'company' ? 'SUIVANT' : 'CRÉER MON COMPTE'}
          onPress={handleRegister}
          loading={loading}
        />

        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.loginLinkText}>
            Déjà un compte ?{' '}
            <Text style={{ color: BLUE, fontWeight: '700' }}>Se connecter</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

function StyledInput({
  label, icon, rightIcon, onRightIconPress,
  focused, multiline, ...props
}: any) {
  return (
    <View style={inputStyles.container}>
      <Text style={inputStyles.label}>{label}</Text>
      <View style={[inputStyles.wrapper, focused && inputStyles.wrapperFocused]}>
        <Ionicons
          name={icon}
          size={18}
          color={focused ? BLUE : '#4A5568'}
          style={inputStyles.icon}
        />
        <TextInput
          style={[inputStyles.input, multiline && inputStyles.multiline]}
          placeholderTextColor="#3A4A5A"
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          textAlignVertical={multiline ? 'top' : 'center'}
          underlineColorAndroid="transparent"
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={inputStyles.rightIcon}>
            <Ionicons name={rightIcon} size={18} color="#4A5568" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function DuoButton({ label, onPress, loading }: {
  label: string; onPress: () => void; loading: boolean;
}) {
  return (
    <TouchableOpacity
      style={btnStyles.wrapper}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.9}
    >
      <View style={btnStyles.shadow} />
      <View style={[btnStyles.button, loading && btnStyles.buttonLoading]}>
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={btnStyles.text}>{label}</Text>
        }
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  fixedHeader: {
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 24,
    backgroundColor: '#0D0D1A',
    borderBottomWidth: 1,
    borderBottomColor: '#1A2535',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backBtn: {
    width: 36, height: 36,
    borderRadius: 10,
    backgroundColor: `${BLUE}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fixedTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 24,
    flexGrow: 1,
    justifyContent: 'center',
  },
  roleContainer: { flexDirection: 'row', gap: 12 },
  roleBtn: {
    flex: 1,
    backgroundColor: '#131B2A',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#1E2D40',
    position: 'relative',
  },
  roleBtnActive: {
    borderColor: BLUE,
    backgroundColor: `${BLUE}10`,
  },
  roleText: { fontSize: 14, fontWeight: '700', color: '#4A5568' },
  roleTextActive: { color: BLUE },
  roleCheck: {
    position: 'absolute',
    top: 8, right: 8,
    width: 18, height: 18,
    borderRadius: 9,
    backgroundColor: BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: { gap: 16 },
  loginLink: { alignItems: 'center', paddingVertical: 8 },
  loginLinkText: { fontSize: 14, color: '#4A5568' },
});

const inputStyles = StyleSheet.create({
  container: { gap: 6 },
  label: {
    fontSize: 12, fontWeight: '700',
    color: '#4A6080', letterSpacing: 1,
    textTransform: 'uppercase',
  },
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#131B2A',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#1E2D40',
    paddingHorizontal: 14,
    minHeight: 54,
  },
  wrapperFocused: {
    borderColor: BLUE,
    backgroundColor: `${BLUE}08`,
  },
  icon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    paddingVertical: 14,
  },
  multiline: {
    height: 90,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  rightIcon: { padding: 4 },
});

const btnStyles = StyleSheet.create({
  wrapper: { height: 58, position: 'relative' },
  shadow: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 58,
    backgroundColor: BLUE_SHADOW,
    borderRadius: 16,
  },
  button: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 54,
    backgroundColor: BLUE,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonLoading: { opacity: 0.8 },
  text: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});