import { addDocument, getDocuments } from './firestore';

export const sampleServices = [
  { name: 'The Classic Haircut', description: 'Precise cut, hot lather neck shave', price: 250, duration: 30, isActive: true },
  { name: 'Skin Fade & Razor Outline', description: 'Crisp fade with razor sharp lines', price: 350, duration: 45, isActive: true },
  { name: 'Beard Sculpt & Essential Oils', description: 'Detailed shaping with premium oils', price: 250, duration: 25, isActive: true },
  { name: 'The Signature Combo', description: 'Haircut + beard trim + hot towel', price: 550, duration: 60, isActive: true },
  { name: 'Royal Hot Towel Shave', description: 'Luxury straight razor shave', price: 350, duration: 35, isActive: true },
  { name: 'The Royal Treatment', description: 'Full service with premium products', price: 750, duration: 90, isActive: true },
];

export const sampleBarbers = [
  { name: 'Arthur Pendleton', title: 'Master Barber + 12 yrs exp', specialty: 'Classic Cuts & Fades', rating: 4.9, isAvailable: true },
  { name: 'Dario Rossi', title: 'Fade Specialist + 8 yrs exp', specialty: 'Modern Styles & Color', rating: 4.8, isAvailable: true },
  { name: 'Evelyn Sterling', title: 'Stylist & Color + 8 yrs exp', specialty: 'Kids Cuts & Shaves', rating: 4.9, isAvailable: true },
];

export const populateInitialData = async () => {
  console.log('Populating Firestore with initial data...');
  
  try {
    // Services (existing)
    const servicesResult = await getDocuments('services');
    if (servicesResult.success && servicesResult.data && servicesResult.data.length === 0) {
      for (const service of sampleServices) {
        await addDocument('services', service);
        console.log(`Added service: ${service.name}`);
      }
    }
    
    // Barbers (existing)
    const barbersResult = await getDocuments('barbers');
    if (barbersResult.success && barbersResult.data && barbersResult.data.length === 0) {
      for (const barber of sampleBarbers) {
        await addDocument('barbers', barber);
        console.log(`Added barber: ${barber.name}`);
      }
    }
    
    // Payments - NEW
    const paymentsResult = await getDocuments('payments');
    if (paymentsResult.success && paymentsResult.data && paymentsResult.data.length === 0) {
      console.log('Payments collection ready');
    }
    
    // Reviews - NEW
    const reviewsResult = await getDocuments('reviews');
    if (reviewsResult.success && reviewsResult.data && reviewsResult.data.length === 0) {
      console.log('Reviews collection ready');
    }
    
    // Notifications - NEW
    const notificationsResult = await getDocuments('notifications');
    if (notificationsResult.success && notificationsResult.data && notificationsResult.data.length === 0) {
      console.log('Notifications collection ready');
    }
    
    // Time Slots - NEW
    const timeSlotsResult = await getDocuments('time_slots');
    if (timeSlotsResult.success && timeSlotsResult.data && timeSlotsResult.data.length === 0) {
      console.log('Time slots collection ready');
    }
    
    console.log('Initial data population complete!');
  } catch (error) {
    console.error('Error populating data:', error);
  }
};

export const samplePayments = [
  { method: 'cash', status: 'paid' },
  { method: 'card', status: 'paid' },
  { method: 'gcash', status: 'pending' },
];

// Sample notifications
export const sampleNotifications = [
  { title: 'Welcome!', message: 'Welcome to Barron\'s Barbershop!', type: 'promotion' },
  { title: 'Booking Confirmed', message: 'Your appointment has been confirmed', type: 'appointment' },
];

