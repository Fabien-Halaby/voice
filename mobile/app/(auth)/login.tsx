import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
  ScrollView, Keyboard
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authAPI } from '../../services/api';
import { storage } from '../../services/storage';
import LottieView from 'lottie-react-native';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const BLUE = '#1CB0F6';
const BLUE_SHADOW = '#0A6A9A';

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => { show.remove(); hide.remove(); };
  }, []);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.login(email, password);
      await storage.saveToken(res.token);
      await storage.saveUser(res.user);
      if (res.user.role === 'company') {
        router.replace('/(company)/dashboard');
      } else {
        router.replace('/(client)/home');
      }
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>

      {/* Header fixe */}
      <View style={styles.fixedHeader}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color={BLUE} />
        </TouchableOpacity>
        <Text style={styles.fixedTitle}>Connexion</Text>
      </View>

      

      {/* Contenu scrollable */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 16 : 40 }
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Lottie */}
        <View style={styles.lottieContainer}>
          <LottieView
            source={require('../../assets/animations/Login.json')}
            autoPlay
            loop
            style={styles.lottie}
          />
        </View>
        
        <View style={styles.form}>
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
            placeholder="Votre mot de passe"
            secureTextEntry={!showPassword}
            focused={focusedInput === 'password'}
            onFocus={() => setFocusedInput('password')}
            onBlur={() => setFocusedInput(null)}
            rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPassword(!showPassword)}
          />
        </View>

        <DuoButton
          label="SE CONNECTER"
          onPress={handleLogin}
          loading={loading}
        />

        <TouchableOpacity
          style={styles.registerLink}
          onPress={() => router.push('/(auth)/register')}
        >
          <Text style={styles.registerLinkText}>
            Pas encore de compte ?{' '}
            <Text style={{ color: BLUE, fontWeight: '700' }}>S'inscrire</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

// ── Composants ────────────────────────────────────────

function StyledInput({
  label, icon, rightIcon, onRightIconPress,
  focused, ...props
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
          style={inputStyles.input}
          placeholderTextColor="#3A4A5A"
          textAlignVertical="center"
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

// ── Styles ────────────────────────────────────────────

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
  lottieContainer: {
    alignItems: 'center',
    backgroundColor: '#0D0D1A',
    paddingVertical: 8,
  },
  lottie: {
    width: width * 0.65,
    height: width * 0.45,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 24,
    flexGrow: 1,
    backgroundColor: '#0D0D1A',
  },
  form: { gap: 16 },
  registerLink: { alignItems: 'center', paddingVertical: 8 },
  registerLinkText: { fontSize: 14, color: '#4A5568' },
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