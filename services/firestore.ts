import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  QueryConstraint,
  serverTimestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Add a document
export const addDocument = async (collectionName: string, data: any) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error adding document:', error);
    return { success: false, error: error.message };
  }
};

// Update a document
export const updateDocument = async (collectionName: string, id: string, data: any) => {
  try {
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    console.error('Error updating document:', error);
    return { success: false, error: error.message };
  }
};

// Delete a document
export const deleteDocument = async (collectionName: string, id: string) => {
  try {
    await deleteDoc(doc(db, collectionName, id));
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting document:', error);
    return { success: false, error: error.message };
  }
};

// Get all documents
export const getDocuments = async (collectionName: string, constraints: QueryConstraint[] = []) => {
  try {
    const q = query(collection(db, collectionName), ...constraints);
    const querySnapshot = await getDocs(q);
    const documents: any[] = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: documents };
  } catch (error: any) {
    console.error('Error getting documents:', error);
    return { success: false, error: error.message };
  }
};

// Get a single document by ID
export const getDocumentById = async (collectionName: string, id: string) => {
  try {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } };
    } else {
      return { success: false, error: 'Document not found' };
    }
  } catch (error: any) {
    console.error('Error getting document:', error);
    return { success: false, error: error.message };
  }
};

// Real-time listener for appointments
export const listenToAppointments = (
  userId: string, 
  callback: (appointments: any[]) => void
) => {
  const q = query(
    collection(db, 'appointments'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const appointments: any[] = [];
    querySnapshot.forEach((doc) => {
      appointments.push({ id: doc.id, ...doc.data() });
    });
    callback(appointments);
  });
};

// Real-time listener for single appointment
export const listenToAppointment = (
  appointmentId: string,
  callback: (appointment: any) => void
) => {
  const docRef = doc(db, 'appointments', appointmentId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() });
    }
  });
};

// Create appointment with transaction
export const createAppointment = async (appointmentData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'appointments'), {
      ...appointmentData,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error creating appointment:', error);
    return { success: false, error: error.message };
  }
};

// Update appointment status
export const updateAppointmentStatus = async (appointmentId: string, status: string) => {
  try {
    await updateDocument('appointments', appointmentId, { status });
    return { success: true };
  } catch (error: any) {
    console.error('Error updating appointment status:', error);
    return { success: false, error: error.message };
  }
};

// Save user profile to Firestore
export const saveUserProfile = async (userId: string, profileData: any) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    console.error('Error saving user profile:', error);
    return { success: false, error: error.message };
  }
};

// Get user profile
export const getUserProfile = async (userId: string) => {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    } else {
      return { success: false, error: 'User not found' };
    }
  } catch (error: any) {
    console.error('Error getting user profile:', error);
    return { success: false, error: error.message };
  }
};

// Add these to your existing firestore.ts file

// Payment functions
export const createPayment = async (paymentData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'payments'), {
      ...paymentData,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const updatePaymentStatus = async (paymentId: string, status: string) => {
  try {
    await updateDoc(doc(db, 'payments', paymentId), {
      status,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Review functions
export const createReview = async (reviewData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'reviews'), {
      ...reviewData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const getReviewsForBarber = async (barberId: string) => {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('barberId', '==', barberId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const reviews: any[] = [];
    querySnapshot.forEach((doc) => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: reviews };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Notification functions
export const createNotification = async (userId: string, title: string, message: string, type: string) => {
  try {
    const docRef = await addDoc(collection(db, 'notifications'), {
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const getNotifications = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const notifications: any[] = [];
    querySnapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: notifications };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const markNotificationAsRead = async (notificationId: string) => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// TimeSlot functions
export const getAvailableTimeSlots = async (barberId: string, date: string) => {
  try {
    const q = query(
      collection(db, 'time_slots'),
      where('barberId', '==', barberId),
      where('date', '==', date),
      where('isAvailable', '==', true)
    );
    const querySnapshot = await getDocs(q);
    const slots: any[] = [];
    querySnapshot.forEach((doc) => {
      slots.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: slots };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const createTimeSlots = async (barberId: string, date: string, times: string[]) => {
  try {
    for (const time of times) {
      await addDoc(collection(db, 'time_slots'), {
        barberId,
        date,
        time,
        isAvailable: true,
        createdAt: serverTimestamp()
      });
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};