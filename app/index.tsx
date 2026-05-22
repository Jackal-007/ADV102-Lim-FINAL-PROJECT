import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BORDERS, COLORS, SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();

  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user]);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      router.replace('/dashboard');
    } else {
      Alert.alert('Login Failed', result.error);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.brandName}>BARRON'S</Text>
        <Text style={styles.brandSub}>BARBERSHOP & CO.</Text>
        <View style={styles.estBadge}>
          <Text style={styles.estText}>EST. 2022</Text>
        </View>
      </View>

      <View style={styles.taglineContainer}>
        <Text style={styles.tagline}>Sharp cuts. Pure craftsmanship.</Text>
        <Text style={styles.taglineSmall}>True gentleman standard.</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.welcomeTitle}>WELCOME BACK</Text>
        <Text style={styles.welcomeSub}>Sign in to manage your appointments</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. customer@example.com"
            placeholderTextColor={COLORS.grayMedium}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>PASSWORD</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor={COLORS.grayMedium}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity 
              style={styles.eyeButton} 
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.eyeButtonText}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.loginButton} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.accent} />
          ) : (
            <Text style={styles.loginButtonText}>SIGN IN TO ACCOUNT</Text>
          )}
        </TouchableOpacity>

        {/* Create Account Section */}
        <View style={styles.createAccountContainer}>
          <Text style={styles.createAccountText}>New to Barron's?</Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.createAccountLink}>CREATE ACCOUNT →</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
// Add these to your existing types/index.ts

export interface Payment {
  id: string;
  appointmentId: string;
  userId: string;
  amount: number;
  method: 'cash' | 'card' | 'gcash';
  status: 'pending' | 'paid' | 'failed';
  transactionId?: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'appointment' | 'payment' | 'reminder';
  isRead: boolean;
  createdAt: Date;
}

export interface TimeSlot {
  id: string;
  barberId: string;
  date: string;
  time: string;
  isAvailable: boolean;
  bookedBy?: string;
}

export interface UserLog {
  id: string;
  userId: string;
  action: 'login' | 'booking' | 'cancellation' | 'completion';
  details: string;
  createdAt: Date;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  header: { alignItems: 'center', paddingTop: SPACING.xxl, paddingBottom: SPACING.lg, backgroundColor: COLORS.primaryDark },
  brandName: { fontSize: 32, fontWeight: 'bold', letterSpacing: 4, color: COLORS.accent },
  brandSub: { fontSize: 10, letterSpacing: 3, color: COLORS.grayMedium, marginTop: 4 },
  estBadge: { marginTop: SPACING.sm, borderWidth: 1, borderColor: COLORS.accent, paddingHorizontal: SPACING.md, paddingVertical: 2 },
  estText: { fontSize: 10, letterSpacing: 1, color: COLORS.accent },
  taglineContainer: { padding: SPACING.xl, alignItems: 'center', backgroundColor: COLORS.background },
  tagline: { fontSize: 16, fontWeight: '500', color: COLORS.primaryDark, textAlign: 'center', letterSpacing: -0.3 },
  taglineSmall: { fontSize: 13, color: COLORS.grayDark, marginTop: SPACING.xs, textAlign: 'center' },
  formContainer: { padding: SPACING.xl, backgroundColor: COLORS.white },
  welcomeTitle: { fontSize: 12, letterSpacing: 2, color: COLORS.accent, fontWeight: '600' },
  welcomeSub: { fontSize: 20, fontWeight: '600', color: COLORS.primaryDark, marginTop: 4, marginBottom: SPACING.lg },
  inputGroup: { marginBottom: SPACING.md },
  inputLabel: { fontSize: 11, letterSpacing: 1.5, color: COLORS.grayDark, fontWeight: '500', marginBottom: SPACING.xs },
  input: { borderBottomWidth: 1, borderBottomColor: COLORS.grayLight, paddingVertical: SPACING.sm, fontSize: 16, color: COLORS.primaryDark },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.grayLight },
  passwordInput: { flex: 1, paddingVertical: SPACING.sm, fontSize: 16, color: COLORS.primaryDark },
  eyeButton: { padding: SPACING.sm },
  eyeButtonText: { fontSize: 20, color: COLORS.grayDark },
  loginButton: { backgroundColor: COLORS.primaryDark, paddingVertical: SPACING.md, alignItems: 'center', marginTop: SPACING.lg, borderRadius: BORDERS.radius.small },
  loginButtonText: { color: COLORS.white, fontSize: 13, letterSpacing: 1.5, fontWeight: '600' },
  createAccountContainer: { 
    marginTop: SPACING.xl, 
    paddingTop: SPACING.lg,
    borderTopWidth: 1, 
    borderTopColor: COLORS.grayLight,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm
  },
  createAccountText: { fontSize: 13, color: COLORS.grayDark },
  createAccountLink: { fontSize: 13, fontWeight: '600', color: COLORS.accent, letterSpacing: 0.5 },
});