export type GenderCategory = 'Male' | 'Female' | 'Co-ed';
export type SeaterType = 1 | 2 | 3 | 4;
export type UserRole = 'user' | 'owner' | 'admin';
export type Language = 'en' | 'ne';

export interface RoomOption {
  seater: SeaterType;
  monthlyPriceNpr: number;
  totalBeds: number;
  availableBeds: number;
}

export interface MealSchedule {
  day: string;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
}

export interface HostelReview {
  id: string;
  author: string;
  rating: number;
  cleanliness: number;
  comment: string;
  date: string;
}

export interface Hostel {
  id: string;
  name: string;
  area: string;
  address: string;
  distanceKm: number;
  forWhom: GenderCategory;
  minPriceNpr: number;
  maxPriceNpr: number;
  rating: number;
  reviewCount: number;
  verified: boolean;
  image: string;
  amenities: string[];
  rooms: RoomOption[];
  foodMenu: MealSchedule[];
  reviews: HostelReview[];
  lat: number;
  lng: number;
}

export interface BookingRequest {
  id: string;
  hostelId: string;
  hostelName: string;
  studentName: string;
  seater: SeaterType;
  moveInDate: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: string;
}

export interface ComplaintReport {
  id: string;
  hostelId: string;
  hostelName: string;
  reportedBy: string;
  reason: string;
  details: string;
  status: 'Received' | 'Under Review' | 'Forwarded' | 'Escalated' | 'Resolved';
  createdAt: string;
}

export interface VerificationItem {
  id: string;
  hostelName: string;
  ownerName: string;
  area: string;
  forWhom: GenderCategory;
  documents: string[];
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason?: string;
}

export interface SampleUser {
  id: string;
  role: UserRole;
  fullName: string;
  username: string;
  password: string;
  contact?: string;
}

