import { router } from 'expo-router';
import { addDoc, collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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
import { listenToAppointments, updateAppointmentStatus } from '../services/firestore';

interface Appointment {
  id: string;
  userId: string;
  service: { name: string; price: number; duration?: number };
  barber: { id?: string; name: string; title?: string };
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  paymentMethod?: string;
  review?: { rating: number; comment: string; createdAt?: Date }; 
}

export default function MyAppointmentsScreen() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [loading, setLoading] = useState(true);
  
  // Review modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!user?.uid) return;
    
    const unsubscribe = listenToAppointments(user.uid, (updatedAppointments) => {
      setAppointments(updatedAppointments as Appointment[]);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [user?.uid]);

  const cancelAppointment = async (appointmentId: string) => {
    const confirmed = window.confirm('Cancel this reservation?');
    if (confirmed) {
      const result = await updateAppointmentStatus(appointmentId, 'cancelled');
      if (result.success) {
        window.alert('Reservation cancelled successfully');
      } else {
        window.alert('Error cancelling reservation: ' + result.error);
      }
    }
  };

  const openReviewModal = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRating(5);
    setComment('');
    setShowReviewModal(true);
  };

  const submitReview = async () => {
    if (!selectedAppointment) return;
    
    const appointmentId = selectedAppointment.id;
    const barberId = selectedAppointment.barber.id;
    const serviceName = selectedAppointment.service.name;
    
    // Update appointment status and add review directly
    const appointmentRef = doc(db, 'appointments', appointmentId);
    await updateDoc(appointmentRef, {
      status: 'completed',
      review: {
        rating: rating,
        comment: comment || '',
        createdAt: new Date()
      },
      updatedAt: new Date()
    });
    
    if (user?.uid) {
      // Save to reviews collection
      await addDoc(collection(db, 'reviews'), {
        appointmentId: appointmentId,
        userId: user.uid,
        barberId: barberId || 'unknown',
        serviceName: serviceName,
        rating: rating,
        comment: comment || '',
        createdAt: new Date()
      });
      
      // Update payment status
      try {
        const paymentsQuery = query(
          collection(db, 'payments'),
          where('appointmentId', '==', appointmentId)
        );
        const paymentSnapshot = await getDocs(paymentsQuery);
        
        if (!paymentSnapshot.empty) {
          const paymentDoc = paymentSnapshot.docs[0];
          await updateDoc(doc(db, 'payments', paymentDoc.id), {
            status: 'paid',
            updatedAt: new Date()
          });
        }
      } catch (error) {
        console.error('Error updating payment:', error);
      }
    }
    
    setShowReviewModal(false);
    setSelectedAppointment(null);
    window.alert('Thank you for your review!');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return COLORS.accent;
      case 'confirmed': return COLORS.success;
      case 'completed': return '#4CAF50';
      case 'cancelled': return COLORS.error;
      default: return COLORS.grayMedium;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'PENDING';
      case 'confirmed': return 'CONFIRMED';
      case 'completed': return 'COMPLETED';
      case 'cancelled': return 'CANCELLED';
      default: return status.toUpperCase();
    }
  };

  const getStarRating = (rating: number) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const renderStarSelector = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity key={i} onPress={() => setRating(i)} style={styles.starButton}>
          <Text style={[styles.starText, i <= rating && styles.starSelected]}>
            {i <= rating ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      );
    }
    return stars;
  };

  const upcomingAppointments = appointments.filter(apt => apt.status !== 'cancelled' && apt.status !== 'completed');
  const pastAppointments = appointments.filter(apt => apt.status === 'completed' || apt.status === 'cancelled');
  const displayAppointments = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>LOADING RESERVATIONS...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backButtonText}>← BACK TO DASHBOARD</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>MY APPOINTMENTS</Text>
        <Text style={styles.headerSubtitle}>Manage your grooming schedule</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
            UPCOMING ({upcomingAppointments.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'past' && styles.activeTab]}
          onPress={() => setActiveTab('past')}
        >
          <Text style={[styles.tabText, activeTab === 'past' && styles.activeTabText]}>
            HISTORY ({pastAppointments.length})
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.bookButton} onPress={() => router.push('/book-appointment')}>
        <Text style={styles.bookButtonText}>+ NEW RESERVATION</Text>
      </TouchableOpacity>

      <ScrollView style={styles.listContainer}>
        {displayAppointments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>✂️</Text>
            <Text style={styles.emptyTitle}>NO RESERVATIONS FOUND</Text>
            <Text style={styles.emptyText}>
              {activeTab === 'upcoming' 
                ? 'Book your first grooming session' 
                : 'Your appointment history will appear here'}
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => router.push('/book-appointment')}>
              <Text style={styles.emptyButtonText}>BOOK NOW →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          displayAppointments.map((apt) => (
            <View key={apt.id} style={styles.appointmentCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.serviceName}>{apt.service.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(apt.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(apt.status)}</Text>
                </View>
              </View>
              
              <View style={styles.cardBody}>
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>BARBER</Text>
                  <Text style={styles.detailValue}>{apt.barber.name}</Text>
                  <Text style={styles.detailSub}>Master Stylist</Text>
                </View>
                
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>DATE & TIME</Text>
                  <Text style={styles.detailValue}>{apt.date}</Text>
                  <Text style={styles.detailSub}>{apt.time}</Text>
                </View>
                
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>INVESTMENT</Text>
                  <Text style={styles.priceValue}>₱{apt.service.price}</Text>
                </View>

                {/* Show review if appointment is completed and has review */}
                {apt.status === 'completed' && apt.review && (
                  <View style={styles.reviewBlock}>
                    <Text style={styles.reviewLabel}>YOUR REVIEW</Text>
                    <Text style={styles.reviewRating}>{getStarRating(apt.review.rating)}</Text>
                    <Text style={styles.reviewComment}>"{apt.review.comment}"</Text>
                  </View>
                )}
              </View>
              
              {apt.status === 'pending' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.completeButton]}
                    onPress={() => openReviewModal(apt)}
                  >
                    <Text style={styles.completeButtonText}>✓ MARK COMPLETED</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelButton]}
                    onPress={() => cancelAppointment(apt.id)}
                  >
                    <Text style={styles.cancelButtonText}>✗ CANCEL</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Review Modal */}
      <Modal
        visible={showReviewModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowReviewModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rate Your Experience</Text>
            <Text style={styles.modalSubtitle}>{selectedAppointment?.service.name}</Text>
            
            <View style={styles.starContainer}>
              {renderStarSelector()}
            </View>
            
            <Text style={styles.commentLabel}>Your Comment</Text>
            <TextInput
              style={styles.commentInput}
              placeholder="Share your experience..."
              placeholderTextColor={COLORS.grayMedium}
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={4}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelModalButton]} 
                onPress={() => setShowReviewModal(false)}
              >
                <Text style={styles.cancelModalButtonText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.submitModalButton]} 
                onPress={submitReview}
              >
                <Text style={styles.submitModalButtonText}>SUBMIT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { marginTop: SPACING.md, fontSize: 11, letterSpacing: 1.5, color: COLORS.accent },
  header: { backgroundColor: COLORS.primaryDark, padding: SPACING.lg, paddingTop: SPACING.xl * 1.5 },
  backButton: { marginBottom: SPACING.md },
  backButtonText: { color: COLORS.accent, fontSize: 11, letterSpacing: 1 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.white, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 12, color: COLORS.grayMedium, marginTop: SPACING.xs },
  tabContainer: { flexDirection: 'row', margin: SPACING.lg, marginBottom: 0, backgroundColor: COLORS.white, borderRadius: BORDERS.radius.small, overflow: 'hidden', ...SHADOWS.small },
  tab: { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center' },
  activeTab: { backgroundColor: COLORS.accent },
  tabText: { fontSize: 11, letterSpacing: 1, color: COLORS.grayDark, fontWeight: '500' },
  activeTabText: { color: COLORS.primaryDark, fontWeight: 'bold' },
  bookButton: { backgroundColor: COLORS.accent, margin: SPACING.lg, padding: SPACING.md, alignItems: 'center', borderRadius: BORDERS.radius.small },
  bookButtonText: { color: COLORS.primaryDark, fontSize: 12, letterSpacing: 1, fontWeight: 'bold' },
  listContainer: { flex: 1, paddingHorizontal: SPACING.lg },
  emptyContainer: { alignItems: 'center', padding: SPACING.xl * 2 },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { fontSize: 14, letterSpacing: 1.5, color: COLORS.grayDark, marginBottom: SPACING.sm },
  emptyText: { fontSize: 12, color: COLORS.grayMedium, textAlign: 'center' },
  emptyButton: { marginTop: SPACING.lg, borderWidth: 1, borderColor: COLORS.accent, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg },
  emptyButtonText: { color: COLORS.accent, fontSize: 11, letterSpacing: 1 },
  appointmentCard: { backgroundColor: COLORS.white, borderRadius: BORDERS.radius.medium, marginBottom: SPACING.md, ...SHADOWS.small, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.grayLight },
  serviceName: { fontSize: 16, fontWeight: '600', color: COLORS.primaryDark },
  statusBadge: { paddingHorizontal: SPACING.sm, paddingVertical: 4, borderRadius: BORDERS.radius.small },
  statusText: { color: COLORS.white, fontSize: 10, letterSpacing: 0.5, fontWeight: 'bold' },
  cardBody: { padding: SPACING.md },
  detailBlock: { marginBottom: SPACING.md },
  detailLabel: { fontSize: 9, letterSpacing: 1, color: COLORS.grayMedium, marginBottom: 2 },
  detailValue: { fontSize: 15, fontWeight: '500', color: COLORS.primaryDark },
  detailSub: { fontSize: 11, color: COLORS.grayDark, marginTop: 2 },
  priceValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.accent },
  reviewBlock: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayLight,
  },
  reviewLabel: {
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.grayMedium,
    marginBottom: 4,
  },
  reviewRating: {
    fontSize: 12,
    color: COLORS.accent,
    marginBottom: 4,
  },
  reviewComment: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontStyle: 'italic',
  },
  actionButtons: { 
    flexDirection: 'row', 
    borderTopWidth: 1, 
    borderTopColor: COLORS.grayLight,
    padding: SPACING.sm,
    gap: SPACING.sm
  },
  actionButton: { 
    flex: 1, 
    paddingVertical: SPACING.sm, 
    alignItems: 'center', 
    borderRadius: BORDERS.radius.small 
  },
  completeButton: { 
    backgroundColor: '#4CAF50' 
  },
  cancelButton: { 
    backgroundColor: 'transparent', 
    borderWidth: 1, 
    borderColor: COLORS.error 
  },
  completeButtonText: { 
    color: COLORS.white, 
    fontSize: 11, 
    letterSpacing: 0.5, 
    fontWeight: '600' 
  },
  cancelButtonText: { 
    color: COLORS.error, 
    fontSize: 11, 
    letterSpacing: 0.5, 
    fontWeight: '600' 
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: BORDERS.radius.large,
    padding: SPACING.xl,
    width: '85%',
    ...SHADOWS.large,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.grayDark,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  starButton: {
    paddingHorizontal: SPACING.sm,
  },
  starText: {
    fontSize: 32,
    color: COLORS.grayLight,
  },
  starSelected: {
    color: COLORS.accent,
  },
  commentLabel: {
    fontSize: 12,
    letterSpacing: 1,
    color: COLORS.grayDark,
    marginBottom: SPACING.xs,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: COLORS.grayLight,
    borderRadius: BORDERS.radius.medium,
    padding: SPACING.md,
    fontSize: 14,
    color: COLORS.primaryDark,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRadius: BORDERS.radius.medium,
  },
  cancelModalButton: {
    backgroundColor: COLORS.grayLight,
  },
  cancelModalButtonText: {
    color: COLORS.grayDark,
    fontSize: 12,
    fontWeight: '600',
  },
  submitModalButton: {
    backgroundColor: COLORS.accent,
  },
  submitModalButtonText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '600',
  },
});