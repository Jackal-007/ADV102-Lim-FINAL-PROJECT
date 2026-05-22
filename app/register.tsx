import { router } from 'expo-router';
import { doc, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../config/firebase';
import { BORDERS, COLORS, SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  

    const handleRegister = async () => {
      if (!name || !email || !password || !confirmPassword) {
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }

      if (!email.includes('@') || !email.includes('.')) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }

      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }

      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }

      setLoading(true);
      const result = await register(email, password, name, phone);
      setLoading(false);

      if (result.success && result.user) {
        // Also save to Firestore directly as backup
        const userRef = doc(db, 'users', result.user.uid);
        await setDoc(userRef, {
          uid: result.user.uid,
          email: email,
          name: name,
          phone: phone,
          createdAt: new Date(),
          updatedAt: new Date()
        }, { merge: true });
        
        Alert.alert(
          'ACCOUNT CREATED',
          'Your account has been created successfully. Please sign in.',
          [{ text: 'SIGN IN', onPress: () => router.replace('/') }]
        );
      } else if (result.success && !result.user) {
        Alert.alert('Error', 'Account created but profile save failed. Please try logging in.');
      } else {
        Alert.alert('Registration Failed', result.error || 'Unknown error occurred');
      }
    };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← BACK TO SIGN IN</Text>
        </TouchableOpacity>
        <Text style={styles.brandName}>BARRON'S</Text>
        <Text style={styles.brandSub}>BARBERSHOP & CO.</Text>
        <View style={styles.estBadge}>
          <Text style={styles.estText}>EST. 2022</Text>
        </View>
      </View>

      <View style={styles.taglineContainer}>
        <Text style={styles.tagline}>Join the Barron's family</Text>
        <Text style={styles.taglineSmall}>Create your account to book appointments</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.welcomeTitle}>GET STARTED</Text>
        <Text style={styles.welcomeSub}>Create your grooming profile</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>FULL NAME</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. John Barron"
            placeholderTextColor={COLORS.grayMedium}
            value={name}
            onChangeText={setName}
          />
        </View>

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
          <Text style={styles.inputLabel}>PHONE NUMBER</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. +1 (555) 000-0000"
            placeholderTextColor={COLORS.grayMedium}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>PASSWORD</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Min. 6 characters"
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

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Confirm your password"
              placeholderTextColor={COLORS.grayMedium}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity 
              style={styles.eyeButton} 
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Text style={styles.eyeButtonText}>
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.registerButton} 
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.primaryDark} />
          ) : (
            <Text style={styles.registerButtonText}>CREATE ACCOUNT →</Text>
          )}
        </TouchableOpacity>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.loginLink}>SIGN IN →</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  header: { alignItems: 'center', paddingTop: SPACING.xxl, paddingBottom: SPACING.lg, backgroundColor: COLORS.primaryDark },
  backButton: { position: 'absolute', top: SPACING.xl, left: SPACING.lg, zIndex: 1 },
  backButtonText: { color: COLORS.accent, fontSize: 11, letterSpacing: 1 },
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
  registerButton: { backgroundColor: COLORS.accent, paddingVertical: SPACING.md, alignItems: 'center', marginTop: SPACING.lg, borderRadius: BORDERS.radius.small },
  registerButtonText: { color: COLORS.primaryDark, fontSize: 12, letterSpacing: 1.5, fontWeight: '600' },
  loginContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg, gap: SPACING.sm },
  loginText: { fontSize: 13, color: COLORS.grayDark },
  loginLink: { fontSize: 13, fontWeight: '600', color: COLORS.accent, letterSpacing: 0.5 },
});