import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../config/firebase';
import { BORDERS, COLORS, SHADOWS, SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    if (!user?.uid) return;
    
    try {
      // Load from Firestore first
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        setName(data.name || '');
        setPhone(data.phone || '');
        setProfileImage(data.profileImage || null);
      } else {
        setName(user.email?.split('@')[0] || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setName(user.email?.split('@')[0] || '');
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setProfileImage(base64Image);
    }
  };

  const saveProfile = async () => {
    if (!user?.uid) return;
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    
    setLoading(true);
    
    try {
      // Save to Firestore
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        name: name,
        phone: phone,
        email: user.email,
        profileImage: profileImage,
        updatedAt: new Date()
      }, { merge: true });
      
      setLoading(false);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to save profile');
      console.error(error);
    }
  };

  // View Mode
  if (!isEditing) {
    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← BACK TO DASHBOARD</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>MY PROFILE</Text>
          <Text style={styles.headerSubtitle}>Manage your grooming details</Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {name.charAt(0) || user?.email?.charAt(0) || 'U'}
                </Text>
              </View>
            )}
            <Text style={styles.userName}>{name || user?.email?.split('@')[0]}</Text>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>ACCOUNT INFORMATION</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>FULL NAME</Text>
              <Text style={styles.infoValue}>{name || 'Not set'}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
              <Text style={styles.infoValue}>{user?.email}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>PHONE NUMBER</Text>
              <Text style={styles.infoValue}>{phone || 'Not set'}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
            <Text style={styles.editButtonText}>EDIT PROFILE</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Edit Mode
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.backButton}>
          <Text style={styles.backButtonText}>← CANCEL</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EDIT PROFILE</Text>
        <Text style={styles.headerSubtitle}>Update your information</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={pickImage} style={styles.avatarEdit}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {name.charAt(0) || user?.email?.charAt(0) || 'U'}
                </Text>
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Text style={styles.cameraIconText}>📷</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>Tap to change photo</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>ACCOUNT INFORMATION</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>FULL NAME</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              placeholderTextColor={COLORS.grayMedium}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={user?.email || ''}
              editable={false}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>PHONE NUMBER</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={saveProfile} disabled={loading}>
          {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.saveButtonText}>SAVE CHANGES</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primaryDark, padding: SPACING.lg, paddingTop: SPACING.xl * 1.5 },
  backButton: { marginBottom: SPACING.md },
  backButtonText: { color: COLORS.accent, fontSize: 11, letterSpacing: 1 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.white, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 12, color: COLORS.grayMedium, marginTop: SPACING.xs },
  profileCard: { backgroundColor: COLORS.white, margin: SPACING.lg, borderRadius: BORDERS.radius.large, ...SHADOWS.medium, overflow: 'hidden' },
  avatarContainer: { alignItems: 'center', paddingTop: SPACING.xl, paddingBottom: SPACING.lg, backgroundColor: COLORS.offWhite },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: COLORS.primaryDark },
  avatarEdit: { position: 'relative' },
  cameraIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: COLORS.primaryDark, borderRadius: 20, padding: 8 },
  cameraIconText: { fontSize: 16 },
  avatarHint: { fontSize: 11, color: COLORS.grayMedium, marginTop: SPACING.sm },
  userName: { fontSize: 20, fontWeight: '600', color: COLORS.primaryDark, marginTop: SPACING.md },
  infoSection: { padding: SPACING.lg },
  sectionTitle: { fontSize: 11, letterSpacing: 1.5, color: COLORS.accent, marginBottom: SPACING.md, fontWeight: '600' },
  infoRow: { marginBottom: SPACING.md, paddingBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.grayLight },
  infoLabel: { fontSize: 10, letterSpacing: 1, color: COLORS.grayDark, marginBottom: 4 },
  infoValue: { fontSize: 15, color: COLORS.primaryDark, fontWeight: '500' },
  editButton: { backgroundColor: COLORS.accent, padding: SPACING.md, alignItems: 'center', margin: SPACING.lg, marginTop: 0, borderRadius: BORDERS.radius.small },
  editButtonText: { color: COLORS.primaryDark, fontSize: 12, letterSpacing: 1, fontWeight: '600' },
  inputGroup: { marginBottom: SPACING.md },
  inputLabel: { fontSize: 10, letterSpacing: 1, color: COLORS.grayDark, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: COLORS.grayLight, borderRadius: BORDERS.radius.small, padding: SPACING.sm, fontSize: 15, color: COLORS.primaryDark, backgroundColor: COLORS.white },
  disabledInput: { backgroundColor: COLORS.grayLight, color: COLORS.grayDark },
  saveButton: { backgroundColor: COLORS.accent, padding: SPACING.md, alignItems: 'center', margin: SPACING.lg, borderRadius: BORDERS.radius.small },
  saveButtonText: { color: COLORS.primaryDark, fontSize: 12, letterSpacing: 1, fontWeight: '600' },
});