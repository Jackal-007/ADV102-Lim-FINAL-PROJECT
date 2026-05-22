export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  imageUrl?: string;
  isActive: boolean;
}

export interface Barber {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialty: string[];
  rating: number;
  totalReviews: number;
  imageUrl?: string;
  isAvailable: boolean;
}

export interface Appointment {
  id: string;
  userId: string;
  barberId: string;
  serviceId: string;
  date: Date;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  totalPrice: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string;
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
}