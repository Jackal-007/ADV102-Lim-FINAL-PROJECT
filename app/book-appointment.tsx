import { router } from 'expo-router';
import { addDoc, collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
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
import { BORDERS, COLORS, SHADOWS, SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { createAppointment, createNotification, createPayment } from '../services/firestore';

const services = [
  { id: '1', name: 'The Classic Haircut', description: 'Precise cut, hot lather neck shave', price: 250, duration: 60 },
  { id: '2', name: 'Skin Fade & Razor Outline', description: 'Crisp fade with razor sharp lines', price: 350, duration: 60 },
  { id: '3', name: 'Beard Sculpt & Essential Oils', description: 'Detailed shaping with premium oils', price: 250, duration: 60 },
  { id: '4', name: 'The Signature Combo', description: 'Haircut + beard trim + hot towel', price: 550, duration: 60 },
  { id: '5', name: 'Royal Hot Towel Shave', description: 'Luxury straight razor shave', price: 350, duration: 60 },
  { id: '6', name: 'The Royal Treatment', description: 'Full service with premium products', price: 750, duration: 60 },
];

const barbers = [
  { id: '1', name: 'Arthur Pendleton', title: 'Master Barber + 12 yrs exp', rating: 4.9, selected: true },
  { id: '2', name: 'Dario Rossi', title: 'Fade Specialist + 8 yrs exp', rating: 4.8, selected: false },
  { id: '3', name: 'Evelyn Sterling', title: 'Stylist & Color + 8 yrs exp', rating: 4.9, selected: false },
];

const timeSlots = [
  '08:00 AM', '9:30 AM', '11:00 AM', '1:00 PM', '02:30 PM', '4:00 PM', '5:30 PM'
];

export default function BookAppointmentScreen() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedBarber, setSelectedBarber] = useState<any>(barbers[0]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('shop');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const getDates = () => {
    const dates = [];
    const today = new Date();
    const weekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    for (let i = 0; i < 6; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i + 1);
      const dateStr = date.toISOString().split('T')[0];
      const dayNum = date.getDate();
      dates.push({ value: dateStr, day: weekDays[i], date: dayNum });
    }
    return dates;
  };

  const dates = getDates();

  const bookTimeSlot = async (barberId: string, date: string, time: string, appointmentId: string) => {
    try {
      // Check if time slot already exists
      const q = query(
        collection(db, 'time_slots'),
        where('barberId', '==', barberId),
        where('date', '==', date),
        where('time', '==', time)
      );
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        // Create new time slot as booked
        await addDoc(collection(db, 'time_slots'), {
          barberId: barberId,
          date: date,
          time: time,
          isAvailable: false,
          bookedBy: user?.uid,
          appointmentId: appointmentId,
          createdAt: new Date()
        });
      } else {
        // Update existing time slot to booked
        const slotDoc = snapshot.docs[0];
        await updateDoc(doc(db, 'time_slots', slotDoc.id), {
          isAvailable: false,
          bookedBy: user?.uid,
          appointmentId: appointmentId
        });
      }
      console.log('Time slot booked successfully');
    } catch (error) {
      console.error('Error booking time slot:', error);
    }
  };

  const handleBooking = async () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) {
      Alert.alert('Error', 'Please complete all booking details');
      return;
    }

    setLoading(true);
    
    const appointmentData = {
      userId: user?.uid,
      userName: user?.email?.split('@')[0],
      service: {
        id: selectedService.id,
        name: selectedService.name,
        price: selectedService.price,
        duration: selectedService.duration
      },
      barber: {
        id: selectedBarber.id,
        name: selectedBarber.name,
        title: selectedBarber.title
      },
      date: selectedDate,
      time: selectedTime,
      paymentMethod: selectedPayment,
      notes: notes,
      status: 'pending',
      totalPrice: selectedService.price,
      tax: selectedService.price * 0.06
    };
    
    const result = await createAppointment(appointmentData);
    
    if (result.success && user?.uid) {
      // Book the time slot
      if (result.id) {
      await bookTimeSlot(selectedBarber.id as string, selectedDate, selectedTime, result.id);
    }
      
      await createPayment({
        appointmentId: result.id,
        userId: user.uid,
        amount: selectedService.price,
        method: selectedPayment,
      });
      
      await createNotification(
        user.uid,
        'Appointment Confirmed',
        `Your ${selectedService.name} is confirmed for ${selectedDate} at ${selectedTime}`,
        'appointment'
      );
    }
    
    setLoading(false);
    
    if (result.success) {
      setStep(1);
      setSelectedService(null);
      setSelectedBarber(barbers[0]);
      setSelectedDate('');
      setSelectedTime('');
      setNotes('');
      setSelectedPayment('shop');
      
      router.replace('/dashboard');
      
      setTimeout(() => {
        Alert.alert(
          'RESERVATION CONFIRMED',
          `Your appointment has been booked!\n\nService: ${selectedService.name}\nBarber: ${selectedBarber.name}\nDate: ${selectedDate}\nTime: ${selectedTime}\nTotal: ₱${(selectedService.price * 1.06).toFixed(2)}`
        );
      }, 500);
    } else {
      Alert.alert('Error', 'Failed to book appointment: ' + result.error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>PROCESSING RESERVATION...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← BACK TO DASHBOARD</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>BOOK APPOINTMENT</Text>
        <Text style={styles.headerSubtitle}>Step {step} of 4</Text>
      </View>

      <View style={styles.stepIndicator}>
        <View style={[styles.stepDot, step >= 1 && styles.stepActive]} />
        <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
        <View style={[styles.stepDot, step >= 2 && styles.stepActive]} />
        <View style={[styles.stepLine, step >= 3 && styles.stepLineActive]} />
        <View style={[styles.stepDot, step >= 3 && styles.stepActive]} />
        <View style={[styles.stepLine, step >= 4 && styles.stepLineActive]} />
        <View style={[styles.stepDot, step >= 4 && styles.stepActive]} />
      </View>

      {/* Step 1 */}
      {step === 1 && (
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>CHOOSE PREMIUM SERVICE</Text>
          {services.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceCard, selectedService?.id === service.id && styles.selectedCard]}
              onPress={() => setSelectedService(service)}
            >
              <View style={styles.serviceHeader}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.servicePrice}>₱{service.price}</Text>
              </View>
              <Text style={styles.serviceDescription}>{service.description}</Text>
              <Text style={styles.serviceDuration}>⏱ {service.duration} mins</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.nextButton, !selectedService && styles.disabledButton]}
            onPress={() => selectedService && setStep(2)}
            disabled={!selectedService}
          >
            <Text style={styles.nextButtonText}>CONTINUE →</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>SELECT YOUR STYLIST</Text>
          {barbers.map((barber) => (
            <TouchableOpacity
              key={barber.id}
              style={[styles.barberCard, selectedBarber?.id === barber.id && styles.selectedCard]}
              onPress={() => setSelectedBarber(barber)}
            >
              <View>
                <Text style={styles.barberName}>{barber.name}</Text>
                <Text style={styles.barberTitle}>{barber.title}</Text>
              </View>
              <Text style={styles.barberStatus}>
                {selectedBarber?.id === barber.id ? 'SELECTED ✓' : 'SELECT →'}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={[styles.stepTitle, { marginTop: SPACING.lg }]}>SELECT APPOINTMENT SCHEDULE</Text>
          
          <View style={styles.dateRow}>
            {dates.map((date) => (
              <TouchableOpacity
                key={date.value}
                style={[styles.dateCard, selectedDate === date.value && styles.selectedCard]}
                onPress={() => setSelectedDate(date.value)}
              >
                <Text style={styles.dateDay}>{date.day}</Text>
                <Text style={styles.dateNum}>{date.date}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.subsectionTitle}>AVAILABLE HOURS</Text>
          <View style={styles.timeGrid}>
            {timeSlots.map((time) => (
              <TouchableOpacity
                key={time}
                style={[styles.timeSlot, selectedTime === time && styles.selectedCard]}
                onPress={() => setSelectedTime(time)}
              >
                <Text style={styles.timeText}>{time}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.backButton2} onPress={() => setStep(1)}>
              <Text style={styles.backButtonText2}>← BACK</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.nextButton, (!selectedBarber || !selectedDate || !selectedTime) && styles.disabledButton]}
              onPress={() => (selectedBarber && selectedDate && selectedTime) && setStep(3)}
              disabled={!selectedBarber || !selectedDate || !selectedTime}
            >
              <Text style={styles.nextButtonText}>CONTINUE →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>SELECT PAYMENT MODE</Text>
          
          <TouchableOpacity
            style={[styles.paymentCard, selectedPayment === 'shop' && styles.selectedCard]}
            onPress={() => setSelectedPayment('shop')}
          >
            <Text style={styles.paymentTitle}>Pay at the Shop</Text>
            <Text style={styles.paymentDesc}>Cash or Card after your service</Text>
            {selectedPayment === 'shop' && <Text style={styles.paymentBadge}>SELECTED</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentCard, selectedPayment === 'card' && styles.selectedCard]}
            onPress={() => setSelectedPayment('card')}
          >
            <Text style={styles.paymentTitle}>Credit or Debit Card</Text>
            <Text style={styles.paymentDesc}>Pre-pay securely now</Text>
            {selectedPayment === 'card' && <Text style={styles.paymentBadge}>SELECTED</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentCard, selectedPayment === 'wallet' && styles.selectedCard]}
            onPress={() => setSelectedPayment('wallet')}
          >
            <Text style={styles.paymentTitle}>Gcash or Maya</Text>
            <Text style={styles.paymentDesc}>Scan and pay with your e-wallet</Text>
            {selectedPayment === 'wallet' && <Text style={styles.paymentBadge}>SELECTED</Text>}
          </TouchableOpacity>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.backButton2} onPress={() => setStep(2)}>
              <Text style={styles.backButtonText2}>← BACK</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.nextButton} onPress={() => setStep(4)}>
              <Text style={styles.nextButtonText}>REVIEW →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 4 */}
      {step === 4 && (
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>BOOKING SUMMARY</Text>
          
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>SELECTED SERVICE</Text>
              <Text style={styles.summaryValue}>{selectedService?.name}</Text>
              <Text style={styles.summaryPrice}>₱{selectedService?.price}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>ASSIGNED BARBER</Text>
              <Text style={styles.summaryValue}>{selectedBarber?.name}</Text>
              <Text style={styles.summarySub}>Master Stylist</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>DATE & TIME</Text>
              <Text style={styles.summaryValue}>{selectedDate}</Text>
              <Text style={styles.summarySub}>{selectedTime} (60 mins)</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>PAYMENT CHOICE</Text>
              <Text style={styles.summaryValue}>
                {selectedPayment === 'shop' ? 'Pay at the Shop' : selectedPayment === 'card' ? 'Credit/Debit Card' : 'E-Wallet'}
              </Text>
              <Text style={styles.summarySub}>No deposit required</Text>
            </View>
          </View>

          <View style={styles.notesCard}>
            <Text style={styles.notesLabel}>GROOMING NOTES (OPTIONAL)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="e.g., Prefer high razor fade on sides..."
              placeholderTextColor={COLORS.grayMedium}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>

          <Text style={styles.policyText}>
            By booking, you agree to Barron's 24-hour cancellation policy.
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.backButton2} onPress={() => setStep(3)}>
              <Text style={styles.backButtonText2}>← BACK</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={handleBooking}>
              <Text style={styles.confirmButtonText}>CONFIRM RESERVATION</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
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
  headerSubtitle: { fontSize: 11, color: COLORS.grayMedium, marginTop: SPACING.xs, letterSpacing: 1 },
  stepIndicator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SPACING.lg, backgroundColor: COLORS.white },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.grayLight },
  stepActive: { backgroundColor: COLORS.accent },
  stepLine: { width: 40, height: 1, backgroundColor: COLORS.grayLight, marginHorizontal: 4 },
  stepLineActive: { backgroundColor: COLORS.accent },
  stepContainer: { padding: SPACING.lg },
  stepTitle: { fontSize: 12, letterSpacing: 1.5, color: COLORS.accent, marginBottom: SPACING.md, fontWeight: '600' },
  serviceCard: { backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: BORDERS.radius.medium, marginBottom: SPACING.sm, ...SHADOWS.small },
  selectedCard: { borderWidth: 1, borderColor: COLORS.accent, backgroundColor: COLORS.offWhite },
  serviceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  serviceName: { fontSize: 16, fontWeight: '600', color: COLORS.primaryDark },
  servicePrice: { fontSize: 18, fontWeight: 'bold', color: COLORS.accent },
  serviceDescription: { fontSize: 13, color: COLORS.grayDark, marginBottom: SPACING.xs },
  serviceDuration: { fontSize: 11, color: COLORS.grayMedium },
  barberCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: BORDERS.radius.medium, marginBottom: SPACING.sm, ...SHADOWS.small },
  barberName: { fontSize: 15, fontWeight: '600', color: COLORS.primaryDark },
  barberTitle: { fontSize: 11, color: COLORS.grayMedium, marginTop: 2 },
  barberStatus: { fontSize: 11, color: COLORS.accent, fontWeight: '600' },
  dateRow: { flexDirection: 'row', justifyContent: 'flex-start', marginBottom: SPACING.md, gap: 8 },
  dateCard: { alignItems: 'center', paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, backgroundColor: COLORS.white, borderRadius: BORDERS.radius.medium, width: 55, ...SHADOWS.small },
  dateDay: { fontSize: 11, color: COLORS.grayDark, fontWeight: '500' },
  dateNum: { fontSize: 16, fontWeight: 'bold', color: COLORS.primaryDark, marginTop: 2 },
  subsectionTitle: { fontSize: 11, letterSpacing: 1, color: COLORS.grayDark, marginBottom: SPACING.sm, marginTop: SPACING.md },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  timeSlot: { backgroundColor: COLORS.white, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: BORDERS.radius.small, ...SHADOWS.small },
  timeText: { fontSize: 13, color: COLORS.primaryDark },
  paymentCard: { backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: BORDERS.radius.medium, marginBottom: SPACING.sm, ...SHADOWS.small },
  paymentTitle: { fontSize: 15, fontWeight: '600', color: COLORS.primaryDark },
  paymentDesc: { fontSize: 11, color: COLORS.grayMedium, marginTop: 2 },
  paymentBadge: { position: 'absolute', right: SPACING.md, top: SPACING.md, fontSize: 10, color: COLORS.accent, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.lg, gap: SPACING.md },
  nextButton: { flex: 1, backgroundColor: COLORS.primaryDark, padding: SPACING.md, alignItems: 'center', borderRadius: BORDERS.radius.small },
  disabledButton: { backgroundColor: COLORS.grayLight },
  nextButtonText: { color: COLORS.white, fontSize: 12, letterSpacing: 1, fontWeight: '600' },
  backButton2: { flex: 1, backgroundColor: COLORS.grayLight, padding: SPACING.md, alignItems: 'center', borderRadius: BORDERS.radius.small },
  backButtonText2: { color: COLORS.primaryDark, fontSize: 12, letterSpacing: 1, fontWeight: '600' },
  summaryCard: { backgroundColor: COLORS.white, padding: SPACING.lg, borderRadius: BORDERS.radius.medium, marginBottom: SPACING.md, ...SHADOWS.small },
  summaryRow: { marginBottom: SPACING.md },
  summaryLabel: { fontSize: 10, letterSpacing: 1, color: COLORS.grayMedium, marginBottom: 4 },
  summaryValue: { fontSize: 16, fontWeight: '600', color: COLORS.primaryDark },
  summaryPrice: { fontSize: 18, fontWeight: 'bold', color: COLORS.accent, marginTop: 4 },
  summarySub: { fontSize: 12, color: COLORS.grayDark, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.grayLight, marginVertical: SPACING.sm },
  notesCard: { backgroundColor: COLORS.white, padding: SPACING.lg, borderRadius: BORDERS.radius.medium, marginBottom: SPACING.md, ...SHADOWS.small },
  notesLabel: { fontSize: 10, letterSpacing: 1, color: COLORS.grayMedium, marginBottom: SPACING.sm },
  notesInput: { borderWidth: 1, borderColor: COLORS.grayLight, borderRadius: BORDERS.radius.small, padding: SPACING.sm, minHeight: 80, textAlignVertical: 'top', fontSize: 13, color: COLORS.primaryDark },
  policyText: { fontSize: 11, color: COLORS.grayMedium, textAlign: 'center', marginVertical: SPACING.md },
  confirmButton: { flex: 1, backgroundColor: COLORS.accent, padding: SPACING.md, alignItems: 'center', borderRadius: BORDERS.radius.small },
  confirmButtonText: { color: COLORS.primaryDark, fontSize: 12, letterSpacing: 1, fontWeight: 'bold' },
});