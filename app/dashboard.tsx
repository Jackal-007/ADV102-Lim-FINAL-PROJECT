import { router } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { db } from '../config/firebase';
import { BORDERS, COLORS, SHADOWS, SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    if (!user?.uid) return;
    
    try {
      // Load from Firestore
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        setFullName(data.name || user?.email?.split('@')[0] || 'Guest');
      } else {
        setFullName(user?.email?.split('@')[0] || 'Guest');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setFullName(user?.email?.split('@')[0] || 'Guest');
    }
  };

  const handleLogout = async () => {
    const confirmed = window.confirm('Are you sure you want to logout?');
    if (confirmed) {
      const result = await logout();
      if (result.success) {
        router.replace('/');
      }
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.brandName}>BARRON'S</Text>
        <Text style={styles.brandSub}>BARBERSHOP & CO.</Text>
        
        <View style={styles.userSection}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{fullName.toUpperCase()}</Text>
          </View>
        </View>
        
        <Text style={styles.welcomeMessage}>Welcome to your direct grooming portal.</Text>
        <Text style={styles.welcomeSubMessage}>Choose an action below to manage your experience.</Text>
      </View>

      {/* Menu Grid */}
      <View style={styles.menuGrid}>
        <TouchableOpacity style={styles.menuCard} onPress={() => router.push('/book-appointment')}>
          <Text style={styles.menuIcon}>📅</Text>
          <Text style={styles.menuTitle}>BOOK APPOINTMENT</Text>
          <Text style={styles.menuDesc}>Schedule a new styling session</Text>
          <Text style={styles.menuAction}>QUICK →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={() => router.push('/my-appointments')}>
          <Text style={styles.menuIcon}>📋</Text>
          <Text style={styles.menuTitle}>MY APPOINTMENT</Text>
          <Text style={styles.menuDesc}>View, reschedule or cancel</Text>
          <Text style={styles.menuAction}>VIEW →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={() => router.push('/services')}>
          <Text style={styles.menuIcon}>✂️</Text>
          <Text style={styles.menuTitle}>SERVICES & RATES</Text>
          <Text style={styles.menuDesc}>Explore our grooming menus</Text>
          <Text style={styles.menuAction}>EXPLORE →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={() => router.push('/profile')}>
          <Text style={styles.menuIcon}>👤</Text>
          <Text style={styles.menuTitle}>MY PROFILE</Text>
          <Text style={styles.menuDesc}>Manage your info and preferences</Text>
          <Text style={styles.menuAction}>EDIT →</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>LOGOUT FROM BARRON'S</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primaryDark, padding: SPACING.xl, paddingTop: SPACING.xxl, borderBottomLeftRadius: BORDERS.radius.large, borderBottomRightRadius: BORDERS.radius.large },
  brandName: { fontSize: 24, fontWeight: 'bold', letterSpacing: 3, color: COLORS.accent, textAlign: 'center' },
  brandSub: { fontSize: 9, letterSpacing: 2, color: COLORS.grayMedium, textAlign: 'center', marginTop: 4 },
  userSection: { marginTop: SPACING.lg, alignItems: 'center' },
  userInfo: { alignItems: 'center' },
  userName: { fontSize: 20, fontWeight: '600', color: COLORS.white, letterSpacing: -0.3 },
  welcomeMessage: { fontSize: 14, color: COLORS.grayLight, marginTop: SPACING.lg, textAlign: 'center' },
  welcomeSubMessage: { fontSize: 12, color: COLORS.grayMedium, marginTop: 4, textAlign: 'center' },
  menuGrid: { paddingHorizontal: SPACING.lg, gap: SPACING.md, marginTop: SPACING.lg },
  menuCard: { backgroundColor: COLORS.white, padding: SPACING.lg, borderRadius: BORDERS.radius.medium, ...SHADOWS.small },
  menuIcon: { fontSize: 28, marginBottom: SPACING.sm },
  menuTitle: { fontSize: 14, fontWeight: '600', color: COLORS.primaryDark, letterSpacing: 0.5 },
  menuDesc: { fontSize: 12, color: COLORS.grayMedium, marginTop: 4 },
  menuAction: { fontSize: 11, fontWeight: '600', color: COLORS.accent, marginTop: SPACING.sm },
  logoutButton: { margin: SPACING.lg, marginTop: SPACING.md, borderWidth: 1, borderColor: COLORS.error, padding: SPACING.md, alignItems: 'center', borderRadius: BORDERS.radius.small },
  logoutButtonText: { color: COLORS.error, fontSize: 12, letterSpacing: 1, fontWeight: '600' },
});