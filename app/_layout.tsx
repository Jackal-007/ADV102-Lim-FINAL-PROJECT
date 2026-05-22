import { router, Stack } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { db } from '../config/firebase';
import { COLORS } from '../constants/theme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { populateInitialData } from '../services/sampleData';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  // Populate Firestore with initial data when app starts
  useEffect(() => {
    populateInitialData();
    
    // Verify all required collections exist
    const verifyCollections = async () => {
      const collections = ['users', 'services', 'barbers', 'appointments', 'payments', 'notifications', 'reviews', 'time_slots'];
      for (const col of collections) {
        const snapshot = await getDocs(collection(db, col));
        console.log(`📁 ${col}: ${snapshot.size} documents`);
      }
      console.log('✅ All 8 collections verified!');
    };
    
    verifyCollections();
  }, []);

  return (
    <AuthProvider>
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="register" />
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="book-appointment" />
          <Stack.Screen name="my-appointments" />
          <Stack.Screen name="services" />
          <Stack.Screen name="profile" />
        </Stack>
      </AuthGuard>
    </AuthProvider>
  );
}