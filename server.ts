/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  Room,
  RoomType,
  RoomStatus,
  Guest,
  Reservation,
  Bill,
  BillingItem,
  ActivityLog,
  SystemStats
} from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// -------------------------------------------------------------
// IN-MEMORY DATABASE & PRE-POPULATED DATA
// -------------------------------------------------------------

let DB_ROOMS: Room[] = [
  { id: '101', number: '101', type: 'Standard', status: 'Available', pricePerNight: 90, beds: 1, amenities: ['WiFi', 'TV', 'Air Conditioning'], features: { quiet: true, petFriendly: true }, notes: 'Cozy and quiet, near the back garden.' },
  { id: '102', number: '102', type: 'Standard', status: 'Available', pricePerNight: 95, beds: 1, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Workspace'], features: { quiet: true }, notes: 'Excellent desk layout for business guests.' },
  { id: '103', number: '103', type: 'Standard', status: 'Cleaning', pricePerNight: 110, beds: 2, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Fridge'], features: { petFriendly: true }, notes: 'Spacious double, fits family with a pet.' },
  { id: '104', number: '104', type: 'Standard', status: 'Available', pricePerNight: 120, beds: 2, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Balcony'], features: { balcony: true }, notes: 'Classic twin room with a small standing balcony.' },
  { id: '105', number: '105', type: 'Standard', status: 'Available', pricePerNight: 90, beds: 1, amenities: ['WiFi', 'TV', 'Air Conditioning'], features: { quiet: true }, notes: 'Simple standard room, quiet surroundings.' },
  
  { id: '201', number: '201', type: 'Deluxe', status: 'Occupied', pricePerNight: 160, beds: 1, amenities: ['WiFi', 'TV', 'Minibar', 'Nespresso', 'Bathtub'], features: { lakeView: true, balcony: true, bathtub: true }, notes: 'Gorgeous lake views, guest checking out tomorrow.' },
  { id: '202', number: '202', type: 'Deluxe', status: 'Available', pricePerNight: 150, beds: 1, amenities: ['WiFi', 'TV', 'Minibar', 'Balcony'], features: { balcony: true, quiet: true }, notes: 'Peaceful deluxe room overlooking the east courtyard.' },
  { id: '203', number: '203', type: 'Deluxe', status: 'Available', pricePerNight: 170, beds: 2, amenities: ['WiFi', 'TV', 'Minibar', 'Bathtub'], features: { bathtub: true, petFriendly: true, quiet: true }, notes: 'Premium double deluxe. Bathtub included.' },
  { id: '204', number: '204', type: 'Deluxe', status: 'Maintenance', pricePerNight: 180, beds: 2, amenities: ['WiFi', 'TV', 'Minibar', 'Nespresso', 'Balcony'], features: { lakeView: true, balcony: true }, notes: 'Awaiting AC repair.' },
  { id: '205', number: '205', type: 'Deluxe', status: 'Available', pricePerNight: 150, beds: 1, amenities: ['WiFi', 'TV', 'Minibar', 'Workspace'], features: { quiet: true }, notes: 'High floor deluxe corporate room.' },
  
  { id: '210', number: '210', type: 'Suite', status: 'Occupied', pricePerNight: 280, beds: 2, amenities: ['WiFi', 'Smart TV', 'Lounge Area', 'Nespresso', 'Bathtub', 'Balcony'], features: { lakeView: true, balcony: true, bathtub: true }, notes: 'Luxurious suite with private lounge sector.' },
  { id: '211', number: '211', type: 'Suite', status: 'Available', pricePerNight: 260, beds: 1, amenities: ['WiFi', 'Smart TV', 'Lounge Area', 'Nespresso', 'Bathtub'], features: { quiet: true, bathtub: true }, notes: 'Serene courtyard suite, completely silent layout.' },
  
  { id: '301', number: '301', type: 'Penthouse', status: 'Available', pricePerNight: 520, beds: 3, amenities: ['WiFi', 'Smart TV x2', 'Private jacuzzi', 'Full Kitchen', 'Terrace', 'Nespresso Professional'], features: { lakeView: true, balcony: true, bathtub: true, quiet: true }, notes: 'Our flagship suite on the top floor with 180 degree lake scope.' },
  { id: '302', number: '302', type: 'Penthouse', status: 'Available', pricePerNight: 480, beds: 2, amenities: ['WiFi', 'Smart TV', 'Private jacuzzi', 'Kitchenette', 'Terrace'], features: { lakeView: true, balcony: true, quiet: true, petFriendly: true }, notes: 'Luxury top-floor penthouse with private garden terrace. Pets allowed.' }
];

let DB_GUESTS: Guest[] = [
  { id: 'g_1', name: 'Alexander Wright', email: 'alex.wright@email.com', phone: '+1 (555) 234-5678', documentId: 'PP-982310-US', preferences: 'Prefers quiet rooms, requires a bathtub. Travel for leisure.' },
  { id: 'g_2', name: 'Elena Rostova', email: 'elena.rost@email.com', phone: '+44 20 7946 0192', documentId: 'P-112233-UK', preferences: 'High floor, lake view requested. Early check-in requested if possible.' },
  { id: 'g_3', name: 'Marcus Miller', email: 'marcus.mill@email.com', phone: '+49 170 5554321', documentId: 'ID-882291-DE', preferences: 'Traveling with an emotional support golden retriever (needs pet friendly room).' }
];

let DB_RESERVATIONS: Reservation[] = [
  {
    id: 'res_1',
    roomId: '201',
    guestId: 'g_2',
    guestName: 'Elena Rostova',
    guestEmail: 'elena.rost@email.com',
    checkInDate: '2026-05-26',
    checkOutDate: '2026-05-29',
    status: 'CheckedIn',
    totalPrice: 480,
    paid: false,
    guestCount: 1,
    specialRequests: 'Needs balcony overlooking the lake. Early morning checkout.',
    welcomeDraft: 'Welcome back Elena Rostova to our lakeside Deluxe haven. We have activated your lakeview balcony room (Room 201) and pre-heated the bathtub amenities for your comfort. Enjoy your 3-night serene stay!'
  },
  {
    id: 'res_2',
    roomId: '210',
    guestId: 'g_1',
    guestName: 'Alexander Wright',
    guestEmail: 'alex.wright@email.com',
    checkInDate: '2026-05-27',
    checkOutDate: '2026-05-31',
    status: 'CheckedIn',
    totalPrice: 1120,
    paid: true,
    guestCount: 2,
    specialRequests: 'Prefers quiet rooms, requires a bathtub.'
  },
  {
    id: 'res_3',
    roomId: '103',
    guestId: 'g_3',
    guestName: 'Marcus Miller',
    guestEmail: 'marcus.mill@email.com',
    checkInDate: '2026-05-28',
    checkOutDate: '2026-05-30',
    status: 'Reserved',
    totalPrice: 220,
    paid: false,
    guestCount: 1,
    specialRequests: 'Traveling with an emotional support golden retriever.'
  }
];

let DB_BILLS: Bill[] = [
  {
    id: 'bill_res_1',
    reservationId: 'res_1',
    roomId: '201',
    guestName: 'Elena Rostova',
    items: [
      { id: 'b_item_1', description: 'Room Stay Charges (3 nights at $150)', amount: 450, date: '2026-05-26', category: 'Room' },
      { id: 'b_item_2', description: 'Minibar - Perrier Water & Chocolate', amount: 12, date: '2026-05-26', category: 'Minibar' },
      { id: 'b_item_3', description: 'Room Service Dinner Pizza & Wine', amount: 38, date: '2026-05-27', category: 'Room Service' }
    ],
    subtotal: 500,
    tax: 40,
    total: 540,
    status: 'Pending',
    paymentMethod: '',
    invoiceDate: '2026-05-27'
  },
  {
    id: 'bill_res_2',
    reservationId: 'res_2',
    roomId: '210',
    guestName: 'Alexander Wright',
    items: [
      { id: 'b_item_4', description: 'Room Stay Charges (4 nights at $280)', amount: 1120, date: '2026-05-27', category: 'Room' },
      { id: 'b_item_5', description: 'Spa Service Massage Pack', amount: 80, date: '2026-05-27', category: 'Spa' }
    ],
    subtotal: 1200,
    tax: 96,
    total: 1296,
    status: 'Paid',
    paymentMethod: 'Card',
    invoiceDate: '2026-05-27'
  }
];

let DB_LOGS: ActivityLog[] = [
  { id: 'log_1', timestamp: '2026-05-26T14:24:50Z', type: 'CheckIn', message: 'Guest Elena Rostova checked in to Room 201.', user: 'Automated System' },
  { id: 'log_2', timestamp: '2026-05-27T08:12:11Z', type: 'RoomStatusChange', message: 'Room 103 status changed to Cleaning.', user: 'Housekeeping Staff' },
  { id: 'log_3', timestamp: '2026-05-27T15:02:40Z', type: 'CheckIn', message: 'Guest Alexander Wright checked in to Suite 210.', user: 'Staff Agent' },
  { id: 'log_4', timestamp: '2026-05-27T15:05:00Z', type: 'BillingUpdate', message: 'Added Spa Service charge of $80 to Bill for Alexander Wright.', user: 'Staff Agent' },
  { id: 'log_5', timestamp: '2026-05-27T16:00:25Z', type: 'BillingUpdate', message: 'Bill registered for Suite 210 marked as Paid.', user: 'Billing Integration' }
];

// Helper to save actions to system logs
function addLog(type: ActivityLog['type'], message: string, user: string = 'System') {
  const newLog: ActivityLog = {
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    timestamp: new Date().toISOString(),
    type,
    message,
    user
  };
  DB_LOGS.unshift(newLog);
}

// -------------------------------------------------------------
// GEMINI SDK CLIENT INTEGRATION (LAZY INIT)
// -------------------------------------------------------------
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// -------------------------------------------------------------
// INTERACTIVE AUTOMATED GUEST ROOM ALLOCATION LOGIC (CORE RULE)
// -------------------------------------------------------------
interface SearchFilters {
  preferredType: RoomType;
  lakeView?: boolean;
  quiet?: boolean;
  balcony?: boolean;
  bathtub?: boolean;
  petFriendly?: boolean;
  bedsNeeded?: number;
}

/**
 * Automatically evaluates available rooms and scores them according to features requested.
 * Sells/suggests the absolute ideal chamber first.
 */
function scoreAndAllocateRoom(filters: SearchFilters): Room | null {
  const availableRooms = DB_ROOMS.filter(r => r.status === 'Available');
  if (availableRooms.length === 0) return null;

  // Filter primarily by type if possible, otherwise we can upscale
  let typeCandidates = availableRooms.filter(r => r.type === filters.preferredType);
  if (typeCandidates.length === 0) {
    // Fallback: search across all available rooms
    typeCandidates = availableRooms;
  }

  let bestRoom: Room | null = null;
  let highestScore = -1;

  for (const room of typeCandidates) {
    let score = 0;
    
    // Add weights for matching exact features
    if (filters.lakeView && room.features.lakeView) score += 10;
    if (filters.quiet && room.features.quiet) score += 6;
    if (filters.balcony && room.features.balcony) score += 5;
    if (filters.bathtub && room.features.bathtub) score += 4;
    
    // Hard check for pet-friendly request (if user requested petFriendly, we ideally must output petFriendly.
    // However, if we evaluate score, let's treat it with dynamic weighting)
    if (filters.petFriendly) {
      if (room.features.petFriendly) score += 15;
      else score -= 10; // penalty if pet not allowed
    } else {
      // If quiet was requested, let's value it
    }

    // Bed count alignment
    if (filters.bedsNeeded) {
      if (room.beds >= filters.bedsNeeded) {
        score += 8 - (room.beds - filters.bedsNeeded); // prefer exact or slightly more beds, penalty if excessive
      } else {
        score -= 20; // major penalty if beds are insufficient
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestRoom = room;
    }
  }

  return bestRoom || typeCandidates[0] || null;
}

// -------------------------------------------------------------
// MAIN REST API ENDPOINTS
// -------------------------------------------------------------

// Stats Calculation
app.get('/api/stats', (req, res) => {
  const totalRooms = DB_ROOMS.length;
  const occupied = DB_ROOMS.filter(r => r.status === 'Occupied').length;
  const cleaning = DB_ROOMS.filter(r => r.status === 'Cleaning').length;
  const maintenance = DB_ROOMS.filter(r => r.status === 'Maintenance').length;
  const available = DB_ROOMS.filter(r => r.status === 'Available').length;
  
  const occupancyRate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0;
  
  // Total guests today: sum of guests in rooms that are occupied
  const currentReservations = DB_RESERVATIONS.filter(res => res.status === 'CheckedIn');
  const totalGuestsToday = currentReservations.reduce((sum, res) => sum + res.guestCount, 0);

  // Revenue computation
  const todayRevenue = DB_BILLS
    .filter(b => b.status === 'Paid')
    .reduce((sum, b) => sum + b.total, 0);

  const stats: SystemStats = {
    occupancyRate,
    availableRoomsCount: available,
    occupiedRoomsCount: occupied,
    cleaningRoomsCount: cleaning,
    totalGuestsToday,
    todayRevenue,
    monthlyRevenue: todayRevenue + 8420 // baseline mock
  };

  res.json(stats);
});

// Rooms CRUD & Operations
app.get('/api/rooms', (req, res) => {
  res.json(DB_ROOMS);
});

app.put('/api/rooms/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;
  const room = DB_ROOMS.find(r => r.id === id);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  const oldStatus = room.status;
  room.status = status as RoomStatus;
  if (remarks !== undefined) {
    room.notes = remarks;
  }
  addLog('RoomStatusChange', `Room ${room.number} status corrected from ${oldStatus} to ${status}.`, 'Housekeeping Control');
  res.json({ success: true, room });
});

app.post('/api/rooms', (req, res) => {
  const newRoom: Room = req.body;
  const index = DB_ROOMS.findIndex(r => r.id === newRoom.id || r.number === newRoom.number);
  if (index >= 0) {
    // Update
    DB_ROOMS[index] = { ...DB_ROOMS[index], ...newRoom };
    addLog('System', `Room ${newRoom.number} profile was modified.`, 'Manager Account');
    res.json({ success: true, mode: 'updated', room: DB_ROOMS[index] });
  } else {
    // Create
    DB_ROOMS.push(newRoom);
    addLog('System', `Created new room Room ${newRoom.number} (${newRoom.type}).`, 'Manager Account');
    res.json({ success: true, mode: 'created', room: newRoom });
  }
});

// Guests CRUD
app.get('/api/guests', (req, res) => {
  res.json(DB_GUESTS);
});

app.post('/api/guests', (req, res) => {
  const g: Guest = req.body;
  const idx = DB_GUESTS.findIndex(x => x.id === g.id || x.email.toLowerCase() === g.email.toLowerCase());
  if (idx >= 0) {
    DB_GUESTS[idx] = { ...DB_GUESTS[idx], ...g };
    res.json(DB_GUESTS[idx]);
  } else {
    g.id = g.id || 'g_' + Date.now();
    DB_GUESTS.push(g);
    res.json(g);
  }
});

// Reservations CRUD & Integration
app.get('/api/reservations', (req, res) => {
  res.json(DB_RESERVATIONS);
});

// SMART ROOM ALLOCATION SUGGESTION (AUTOMATION API)
app.post('/api/reservations/auto-suggest-room', (req, res) => {
  const { preferredType, features, bedsNeeded } = req.body;
  
  const chosenRoom = scoreAndAllocateRoom({
    preferredType,
    bedsNeeded: bedsNeeded ? Number(bedsNeeded) : undefined,
    lakeView: features?.lakeView,
    quiet: features?.quiet,
    balcony: features?.balcony,
    bathtub: features?.bathtub,
    petFriendly: features?.petFriendly,
  });

  if (!chosenRoom) {
    return res.json({ success: false, message: 'No available rooms found for the preference.' });
  }

  res.json({ success: true, room: chosenRoom });
});

// CREATE BOOKING OR IMMEDIATE AUTOMATED CHECK-IN
app.post('/api/reservations', (req, res) => {
  const { guest, reservation, allocateAuto } = req.body;
  
  // 1. Resolve or Create Guest
  let existingGuest = DB_GUESTS.find(g => g.email.toLowerCase() === guest.email.toLowerCase());
  if (!existingGuest) {
    existingGuest = {
      id: 'g_' + Date.now(),
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      documentId: guest.documentId || '',
      preferences: guest.preferences || ''
    };
    DB_GUESTS.push(existingGuest);
  } else {
    // update details if provided
    existingGuest.phone = guest.phone || existingGuest.phone;
    existingGuest.documentId = guest.documentId || existingGuest.documentId;
    existingGuest.preferences = guest.preferences || existingGuest.preferences;
  }

  // 2. Room Allocation Strategy
  let targetRoomId = reservation.roomId;
  if (allocateAuto || !targetRoomId) {
    // execute auto-allocation weights
    const featuresReq = {
      lakeView: existingGuest.preferences.toLowerCase().includes('lake') || existingGuest.preferences.toLowerCase().includes('view'),
      quiet: existingGuest.preferences.toLowerCase().includes('quiet') || existingGuest.preferences.toLowerCase().includes('silent'),
      balcony: existingGuest.preferences.toLowerCase().includes('balcony'),
      bathtub: existingGuest.preferences.toLowerCase().includes('bathtub') || existingGuest.preferences.toLowerCase().includes('bath'),
      petFriendly: existingGuest.preferences.toLowerCase().includes('pet') || existingGuest.preferences.toLowerCase().includes('dog') || existingGuest.preferences.toLowerCase().includes('cat'),
    };
    
    const matchedRoom = scoreAndAllocateRoom({
      preferredType: reservation.preferredType || 'Standard',
      bedsNeeded: reservation.bedsNeeded || 1,
      ...featuresReq
    });

    if (matchedRoom) {
      targetRoomId = matchedRoom.id;
    } else {
      // Pick first standard available
      const anyAvail = DB_ROOMS.find(r => r.status === 'Available');
      if (anyAvail) {
        targetRoomId = anyAvail.id;
      } else {
        return res.status(400).json({ error: 'Sorry, no available rooms are vacant in the hotel at this hour.' });
      }
    }
  }

  // Validate room
  const room = DB_ROOMS.find(r => r.id === targetRoomId);
  if (!room) {
    return res.status(400).json({ error: 'Proposed target room was not found.' });
  }

  // Calculate stay nights and total cost
  const checkInStr = reservation.checkInDate; // YYYY-MM-DD
  const checkOutStr = reservation.checkOutDate; // YYYY-MM-DD
  const dateIn = new Date(checkInStr);
  const dateOut = new Date(checkOutStr);
  let nights = Math.max(1, Math.round((dateOut.getTime() - dateIn.getTime()) / (1000 * 3600 * 24)));
  if (isNaN(nights)) nights = 1;

  const calculatedCost = room.pricePerNight * nights;

  const newReservation: Reservation = {
    id: 'res_' + Date.now(),
    roomId: targetRoomId,
    guestId: existingGuest.id,
    guestName: existingGuest.name,
    guestEmail: existingGuest.email,
    checkInDate: checkInStr,
    checkOutDate: checkOutStr,
    status: reservation.status || 'Reserved', // can check-in immediately
    totalPrice: calculatedCost,
    paid: reservation.paid || false,
    guestCount: reservation.guestCount || 1,
    specialRequests: reservation.specialRequests || existingGuest.preferences,
  };

  DB_RESERVATIONS.push(newReservation);

  // If status is CheckedIn, we flip room occupancy instantly
  if (newReservation.status === 'CheckedIn') {
    room.status = 'Occupied';
    addLog('CheckIn', `Automated Check-in succeeded for Guest ${existingGuest.name} to Room ${room.number}.`, 'Automation Desk');
    
    // Auto-integrate Bill
    const taxRate = 0.08;
    const subtotal = calculatedCost;
    const tax = Math.round(subtotal * taxRate * 100) / 100;
    const total = subtotal + tax;

    const newBill: Bill = {
      id: 'bill_' + newReservation.id,
      reservationId: newReservation.id,
      roomId: room.id,
      guestName: existingGuest.name,
      items: [
        {
          id: 'b_item_stay_' + Date.now(),
          description: `Lodging charges (${nights} nights at $${room.pricePerNight}/night)`,
          amount: calculatedCost,
          date: checkInStr,
          category: 'Room'
        }
      ],
      subtotal,
      tax,
      total,
      status: newReservation.paid ? 'Paid' : 'Pending',
      paymentMethod: newReservation.paid ? 'Card' : '',
      invoiceDate: new Date().toISOString().split('T')[0]
    };
    DB_BILLS.push(newBill);
    addLog('BillingUpdate', `Created primary billing ledger of $${total} for ${existingGuest.name} in Room ${room.number}.`, 'Billing Integration');
  } else {
    addLog('System', `New reservation booked for Guest ${existingGuest.name} (Room ${room.number}, Check-in: ${checkInStr}).`, 'Booking Agency');
  }

  res.json({ success: true, reservation: newReservation, guest: existingGuest, room });
});

// CHECK-IN AN EXISTING RESERVATION (AUTOMATION)
app.post('/api/reservations/:id/checkin', (req, res) => {
  const { id } = req.params;
  const reservation = DB_RESERVATIONS.find(r => r.id === id);
  if (!reservation) {
    return res.status(404).json({ error: 'Reservation record not logged.' });
  }

  if (reservation.status === 'CheckedIn') {
    return res.json({ success: true, message: 'Guest is already Checked In.' });
  }

  const room = DB_ROOMS.find(r => r.id === reservation.roomId);
  if (!room) {
    return res.status(404).json({ error: 'Matched room not found.' });
  }

  // If room is occupied or not ready, try finding another identical room
  if (room.status !== 'Available') {
    const alternative = DB_ROOMS.find(r => r.type === room.type && r.status === 'Available');
    if (alternative) {
      addLog('System', `Original Room ${room.number} is ${room.status}. Re-allocating reservation ${reservation.id} to alternative Room ${alternative.number}.`, 'Automation Desk');
      reservation.roomId = alternative.id;
      // swap references
      const oldRoomNum = room.number;
      const refRoom = alternative;
      refRoom.status = 'Occupied';
      reservation.status = 'CheckedIn';
      
      // billing check
      updateOrCreateLodgingCharges(reservation, refRoom);
      
      addLog('CheckIn', `Automated Check-in accomplished. Swapped Room ${oldRoomNum} ➔ Room ${refRoom.number} for ${reservation.guestName}.`, 'Automation Desk');
      return res.json({ success: true, reservation, room: refRoom, message: `Checked in to alternative Room ${refRoom.number} since Room ${oldRoomNum} was busy/unready.` });
    } else {
      return res.status(400).json({ error: `Currently Room ${room.number} is ${room.status} and no standard vacancy alternatives are ready. Housekeeping intervention required.` });
    }
  }

  // Perfect match
  room.status = 'Occupied';
  reservation.status = 'CheckedIn';
  updateOrCreateLodgingCharges(reservation, room);

  addLog('CheckIn', `Check-in process automated for ${reservation.guestName} to Room ${room.number}.`, 'Front Desk AI');
  res.json({ success: true, reservation, room });
});

function updateOrCreateLodgingCharges(resv: Reservation, targetRoom: Room) {
  const dateIn = new Date(resv.checkInDate);
  const dateOut = new Date(resv.checkOutDate);
  let nights = Math.max(1, Math.round((dateOut.getTime() - dateIn.getTime()) / (1000 * 3600 * 24)));
  if (isNaN(nights)) nights = 1;

  const calculatedCost = targetRoom.pricePerNight * nights;
  resv.totalPrice = calculatedCost;

  let bill = DB_BILLS.find(b => b.reservationId === resv.id);
  if (!bill) {
    const taxRate = 0.08;
    const subtotal = calculatedCost;
    const tax = Math.round(subtotal * taxRate * 100) / 100;
    const total = subtotal + tax;

    bill = {
      id: 'bill_' + resv.id,
      reservationId: resv.id,
      roomId: targetRoom.id,
      guestName: resv.guestName,
      items: [
        {
          id: 'b_item_stay_' + Date.now(),
          description: `Lodging charges (${nights} nights at $${targetRoom.pricePerNight}/night)`,
          amount: calculatedCost,
          date: resv.checkInDate,
          category: 'Room'
        }
      ],
      subtotal,
      tax,
      total,
      status: 'Pending',
      paymentMethod: '',
      invoiceDate: new Date().toISOString().split('T')[0]
    };
    DB_BILLS.push(bill);
  } else {
    // invoice update
    bill.roomId = targetRoom.id;
    const roomStayCharge = bill.items.find(i => i.category === 'Room');
    if (roomStayCharge) {
      roomStayCharge.amount = calculatedCost;
      roomStayCharge.description = `Lodging charges (${nights} nights at $${targetRoom.pricePerNight}/night)`;
    }
    recalculateBill(bill);
  }
}

function recalculateBill(bill: Bill) {
  const subtotal = bill.items.reduce((sum, item) => sum + item.amount, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  bill.subtotal = subtotal;
  bill.tax = tax;
  bill.total = subtotal + tax;
}

// CHECK-OUT A GUEST
app.post('/api/reservations/:id/checkout', (req, res) => {
  const { id } = req.params;
  const { paymentMethod } = req.body;
  
  const reservation = DB_RESERVATIONS.find(r => r.id === id);
  if (!reservation) {
    return res.status(404).json({ error: 'Reservation record not logged.' });
  }

  const room = DB_ROOMS.find(r => r.id === reservation.roomId);
  if (room) {
    // Vacated room goes to Cleaning automatically!
    room.status = 'Cleaning';
  }

  reservation.status = 'CheckedOut';
  
  // Settle bill
  const bill = DB_BILLS.find(b => b.reservationId === id);
  if (bill) {
    bill.status = 'Paid';
    bill.paymentMethod = paymentMethod || 'Card';
    bill.invoiceDate = new Date().toISOString().split('T')[0];
    reservation.paid = true;
  }

  addLog('CheckOut', `Guest ${reservation.guestName} successfully checked out from Room ${room?.number || ''}. Room marked for cleaning.`, 'Billing Integration');
  res.json({ success: true, reservation, room, bill });
});

// Billing endpoints
app.get('/api/bills', (req, res) => {
  res.json(DB_BILLS);
});

// ADD CHARGES TO BILL
app.post('/api/bills/:id/items', (req, res) => {
  const { id } = req.params;
  const { description, amount, category } = req.body;
  
  const bill = DB_BILLS.find(b => b.id === id || b.reservationId === id);
  if (!bill) {
    return res.status(404).json({ error: 'Billing ledger not registered.' });
  }

  const newItem: BillingItem = {
    id: 'b_item_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    description,
    amount: Number(amount),
    date: new Date().toISOString().split('T')[0],
    category: category || 'Other'
  };

  bill.items.push(newItem);
  recalculateBill(bill);

  addLog('BillingUpdate', `Added ${category} charge "$${amount} - ${description}" to Invoice for ${bill.guestName}.`, 'Services Desk');
  res.json({ success: true, bill });
});

// PAY THE BILL
app.post('/api/bills/:id/pay', (req, res) => {
  const { id } = req.params;
  const { paymentMethod } = req.body;

  const bill = DB_BILLS.find(b => b.id === id);
  if (!bill) {
    return res.status(404).json({ error: 'Billing record not found.' });
  }

  bill.status = 'Paid';
  bill.paymentMethod = paymentMethod || 'Card';
  bill.invoiceDate = new Date().toISOString().split('T')[0];

  // link back reservation payment status
  const reservation = DB_RESERVATIONS.find(r => r.id === bill.reservationId);
  if (reservation) {
    reservation.paid = true;
  }

  addLog('BillingUpdate', `Bill for ${bill.guestName} settled in full ($${bill.total}) via ${bill.paymentMethod}.`, 'Credit Processing');
  res.json({ success: true, bill });
});

// Logs API
app.get('/api/logs', (req, res) => {
  res.json(DB_LOGS);
});

// -------------------------------------------------------------
// AI-POWERED SERVER-SIDE CONCIERGE & OPERATIONS EXTENSION
// -------------------------------------------------------------

// 1. RECOMMEND A ROOM USING LLM
app.post('/api/ai/match-room', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        success: false,
        fallback: true,
        summary: 'Gemini assistant offline (missing API Key). Reverting to local heuristic matcher.'
      });
    }

    const { preferences, preferredType } = req.body;
    
    // Package parameters for LLM context
    const roomInventoryText = DB_ROOMS.map(r => 
      `Room ${r.number} (${r.type}): Beds=${r.beds}, price=$${r.pricePerNight}/night, Status=${r.status}, Features=${JSON.stringify(r.features)}, Notes="${r.notes}"`
    ).join('\n');

    const prompt = `You are the smart Reception Director at our high-end boutique Hotel.
We have received a guest checking inquiry. We need to find the absolute best match from our available rooms inventory.

Guest preferences message: "${preferences}"
Preferred tier selected: "${preferredType || 'Any'}"

Here is our current inventory of all rooms:
${roomInventoryText}

Please write a highly professional, polite response containing:
1. Which specific room number you propose, stating why it perfectly fulfills their requirements based on its unique features and notes.
2. If their preferred room type is fully booked or there are better matching rooms of other tiers, explain the choice gracefully.
3. Suggest a customized service upgrade or amenity we can provide (e.g., if they have a pet, mention pet blankets; if they enjoy quiet, suggest garden tea).

Keep the response concise, warm, structured in clear paragraphs, and avoid mentioning technical variables or internal database identifiers. Return standard text markdown format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ success: true, summary: response.text });
  } catch (error: any) {
    console.error('Gemini error:', error);
    res.status(500).json({ error: 'Gemini integration error: ' + error.message });
  }
});

// 2. CONSOLE RECEPTIONIST CHAT / ASSISTANT
app.post('/api/ai/consult-assistant', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        success: false,
        reply: 'AI Helper is offline. Please key in your GEMINI_API_KEY in the AI Studio Settings secrets panel to unlock smart management recommendations, draft generators, and concierge tools.'
      });
    }

    const { message, contextState } = req.body;
    
    // Compile quick metrics for context
    const currentOccupied = DB_ROOMS.filter(r => r.status === 'Occupied').length;
    const cleaning = DB_ROOMS.filter(r => r.status === 'Cleaning').length;
    const totalCount = DB_ROOMS.length;
    const statsContext = `Occupancy rate: ${Math.round((currentOccupied / totalCount) * 100)}%, Occupied: ${currentOccupied}/${totalCount}, Dirty/Cleaning: ${cleaning}`;

    const prompt = `You are "Aura", the intelligent co-pilot assistant for the hotel management and staff receptionists.
You help staff execute check-ins, design custom guest welcomes, formulate policy explanations, and analyze status.

Current Hotel Situation Context:
- ${statsContext}
- Number of active guests checked in right now: ${DB_RESERVATIONS.filter(r => r.status === 'CheckedIn').length}
- Number of guests with upcoming bookings: ${DB_RESERVATIONS.filter(r => r.status === 'Reserved').length}

Staff User Prompt: "${message}"

Write a friendly, insightful executive reply assisting the hotel staff. Be extremely helpful. If they ask you to write a letter, draft an email, summarize the hotel status, or solve a dispute, provide clear professional templates or answers. Do not make up fake system parameters.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    addLog('AI_Interaction', `Staff consulted AI partner: "${message.substring(0, 45)}..."`, 'Aura AI partner');
    res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error('Aura AI error:', error);
    res.status(500).json({ error: 'Aura AI error: ' + error.message });
  }
});

// 3. AUTO GENERATE EXQUISITE GUEST WELCOME NOTE
app.post('/api/ai/welcome-greeting', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        success: false,
        fallback: true,
        greeting: 'Welcome to our hotel! We are pleased to look after your stay.'
      });
    }

    const { guestName, roomNumber, checkInDate, checkOutDate, preferences } = req.body;

    const prompt = `Write a short, luxurious welcome card note (max 3 short sentences) for a guest checking in.
Guest name: "${guestName}"
Allocated room: "${roomNumber}"
Check in: "${checkInDate}"
Check out: "${checkOutDate}"
Preferences / Interests context: "${preferences || 'No specific preferences listed.'}"

The tone must be welcoming, upscale, and specific to their requests (e.g. quiet garden enjoyment, pet comfort, pillow levels, or bath salts). Make them feel like a VIP. No placeholders; make the letter ready-to-print.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ success: true, greeting: response.text });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// USER ACCESS MANAGEMENT & AUTHENTICATION (DEFAULT PIN CREDENTIALS)
// -------------------------------------------------------------
let ADMIN_CREDENTIALS = {
  username: 'admin',
  password: '1234',
  recoveryEmail: 'alexalitsi9@gmail.com'
};

// USER LOGIN ROUTE
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and passcode pin required.' });
  }
  if (username.trim() === ADMIN_CREDENTIALS.username && password.toString().trim() === ADMIN_CREDENTIALS.password) {
    addLog('System', 'Supervisor credentials authorized successfully at Desk.', 'Auth System');
    res.json({ success: true, username: ADMIN_CREDENTIALS.username });
  } else {
    res.status(401).json({ error: 'Access denied. Invalid desk credentials pin matching.' });
  }
});

// ALTER SUPERVISOR PASSWORD PIN
app.post('/api/auth/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current passcode and new passcode are both required.' });
  }
  if (currentPassword.toString() === ADMIN_CREDENTIALS.password) {
    ADMIN_CREDENTIALS.password = newPassword.toString();
    addLog('System', 'Administrative passcode PIN changed successfully.', 'Auth System');
    res.json({ success: true, message: 'Passcode PIN updated successfully.' });
  } else {
    res.status(400).json({ error: 'Current passcode PIN mismatch.' });
  }
});

// FORGET / RESET PASSCODE
app.post('/api/auth/forget-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Please specify the registered supervisor recovery email.' });
  }

  // Allow dispatch check. We simulate delivery directly to their exact user email: alexalitsi9@gmail.com
  addLog('System', `Passcode recovery instructions simulated and dispatched to ${email}.`, 'Auth System');
  
  res.json({
    success: true,
    recipient: email,
    message: `A simulated recovery notification has been dispatched.`,
    decryptedCredentials: {
      username: ADMIN_CREDENTIALS.username,
      activePin: ADMIN_CREDENTIALS.password
    },
    dispatchLog: `SMTP client simulation success. Target: ${email}\n[Lakeside Sanctuary Security Hub]\n\nDear Supervisor,\nYour active Desk passcode security PIN is requested for reset / verification.\nYour active credentials:\nUsername: "${ADMIN_CREDENTIALS.username}"\nActive PIN: "${ADMIN_CREDENTIALS.password}"\n\nStay secure,\nSanctuary Server Hub.`
  });
});

// -------------------------------------------------------------
// DATA BACKUPS & RESTORATION (DOWNLOAD TO PC REQ)
// -------------------------------------------------------------

// DOWNLOAD SYSTEM BACKUP TO COMPUTE DEVICE
app.get('/api/backup', (req, res) => {
  const currentBackup = {
    rooms: DB_ROOMS,
    guests: DB_GUESTS,
    reservations: DB_RESERVATIONS,
    bills: DB_BILLS,
    logs: DB_LOGS,
    exportedAt: new Date().toISOString()
  };
  res.setHeader('Content-disposition', `attachment; filename=hotel_system_backup_${Date.now()}.json`);
  res.setHeader('Content-type', 'application/json');
  res.send(JSON.stringify(currentBackup, null, 2));
});

// UPLOAD / RESTORE SYSTEM BACKUP
app.post('/api/backup/restore', (req, res) => {
  const { rooms, guests, reservations, bills, logs } = req.body;
  
  if (!rooms || !guests || !reservations || !bills) {
    return res.status(400).json({ error: 'Invalid backup envelope. Missing primary tables.' });
  }

  DB_ROOMS = rooms;
  DB_GUESTS = guests;
  DB_RESERVATIONS = reservations;
  DB_BILLS = bills;
  if (logs) DB_LOGS = logs;

  addLog('System', 'All tables successfully recovered and loaded from manual backup file upload.', 'System Root Admin');
  res.json({ success: true, message: 'Restore executed successfully.' });
});

// -------------------------------------------------------------
// ASSETS & INDEX VITE HANDLERS
// -------------------------------------------------------------
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Hotel Management System online at http://localhost:${PORT}`);
});
