import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDERS, COLORS, SHADOWS, SPACING } from '../constants/theme';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
}

export default function ServicesScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const sampleServices: Service[] = [
    // Haircuts
    { id: '1', name: 'The Classic Haircut', description: 'Precise cut, hot lather neck shave', price: 250, duration: 60, category: 'haircuts' },
    { id: '2', name: 'Skin Fade & Razor Outline', description: 'Crisp fade with razor sharp lines', price: 350, duration: 60, category: 'haircuts' },
    { id: '3', name: 'Buzz Cut & Wash', description: 'Clean cut with energizing wash', price: 200, duration: 25, category: 'haircuts' },
    // Beard
    { id: '4', name: 'Beard Sculpt & Oils', description: 'Detailed shaping with essential oils', price: 250, duration: 60, category: 'beard' },
    { id: '5', name: 'Royal Hot Towel Shave', description: 'Luxury straight razor shave', price: 350, duration: 60, category: 'beard' },
    // Combos
    { id: '6', name: 'The Signature Combo', description: 'Haircut + beard trim + hot towel', price: 550, duration: 60, category: 'combos' },
    { id: '7', name: 'The Royal Treatment', description: 'Full service with premium products', price: 750, duration: 60, category: 'combos' },
  ];

  useEffect(() => {
    setTimeout(() => { setServices(sampleServices); setLoading(false); }, 500);
  }, []);

  const categories = [
    { id: 'all', name: 'ALL SERVICES' },
    { id: 'haircuts', name: 'HAIRCUTS' },
    { id: 'beard', name: 'BEARD' },
    { id: 'combos', name: 'COMBOS' },
  ];

  const filteredServices = selectedCategory === 'all' ? services : services.filter(s => s.category === selectedCategory);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← BACK TO DASHBOARD</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GROOMING RATES</Text>
        <Text style={styles.headerSubtitle}>Direct price list for our classic services</Text>
      </View>

      <View style={styles.categoryRow}>
        {categories.map(cat => (
          <TouchableOpacity key={cat.id} onPress={() => setSelectedCategory(cat.id)}>
            <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryActive]}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {filteredServices.map((service) => (
          <View key={service.id} style={styles.serviceCard}>
            <View style={styles.serviceHeader}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.servicePrice}>₱{service.price}</Text>
            </View>
            <Text style={styles.serviceDescription}>{service.description}</Text>
            <Text style={styles.serviceDuration}>⏱ {service.duration} mins</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primaryDark, padding: SPACING.lg, paddingTop: SPACING.xl * 1.5 },
  backButton: { marginBottom: SPACING.md },
  backButtonText: { color: COLORS.accent, fontSize: 11, letterSpacing: 1 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.white, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 12, color: COLORS.grayMedium, marginTop: SPACING.xs },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-around', padding: SPACING.md, backgroundColor: COLORS.white, ...SHADOWS.small },
  categoryText: { fontSize: 11, letterSpacing: 1, color: COLORS.grayDark, fontWeight: '500' },
  categoryActive: { color: COLORS.accent, borderBottomWidth: 2, borderBottomColor: COLORS.accent, paddingBottom: 4 },
  content: { padding: SPACING.lg, gap: SPACING.md },
  serviceCard: { backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: BORDERS.radius.medium, ...SHADOWS.small },
  serviceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  serviceName: { fontSize: 16, fontWeight: '600', color: COLORS.primaryDark },
  servicePrice: { fontSize: 18, fontWeight: 'bold', color: COLORS.accent },
  serviceDescription: { fontSize: 13, color: COLORS.grayDark, marginBottom: SPACING.xs },
  serviceDuration: { fontSize: 11, color: COLORS.grayMedium },
});