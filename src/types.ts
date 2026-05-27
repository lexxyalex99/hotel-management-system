/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RoomType = 'Standard' | 'Deluxe' | 'Suite' | 'Penthouse';
export type RoomStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance';

export interface RoomFeatures {
  lakeView?: boolean;
  quiet?: boolean;
  balcony?: boolean;
  bathtub?: boolean;
  petFriendly?: boolean;
}

export interface Room {
  id: string; // e.g. "101"
  number: string; // e.g. "101"
  type: RoomType;
  status: RoomStatus;
  pricePerNight: number;
  beds: number;
  amenities: string[];
  features: RoomFeatures;
  notes: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  documentId: string;
  preferences: string;
}

export type ReservationStatus = 'Reserved' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';

export interface Reservation {
  id: string;
  roomId: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  status: ReservationStatus;
  totalPrice: number;
  paid: boolean;
  guestCount: number;
  specialRequests?: string;
  welcomeDraft?: string; // AI generated greeting draft
}

export type ChargeCategory = 'Room' | 'Room Service' | 'Spa' | 'Minibar' | 'Other';

export interface BillingItem {
  id: string;
  description: string;
  amount: number;
  date: string; // ISO or YYYY-MM-DD
  category: ChargeCategory;
}

export type BillStatus = 'Pending' | 'Paid' | 'Refunded';
export type PaymentMethod = 'Cash' | 'Card' | 'Bank Transfer' | '';

export interface Bill {
  id: string;
  reservationId: string;
  roomId: string;
  guestName: string;
  items: BillingItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: BillStatus;
  paymentMethod: PaymentMethod;
  invoiceDate: string;
}

export type LogType = 'CheckIn' | 'CheckOut' | 'RoomStatusChange' | 'BillingUpdate' | 'AI_Interaction' | 'System';

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: LogType;
  message: string;
  user: string;
}

export interface SystemStats {
  occupancyRate: number; // percentage
  availableRoomsCount: number;
  occupiedRoomsCount: number;
  cleaningRoomsCount: number;
  totalGuestsToday: number;
  todayRevenue: number;
  monthlyRevenue: number;
}
