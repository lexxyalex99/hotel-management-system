/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  PlusCircle, 
  Users, 
  Sparkles, 
  FolderPlus, 
  FileText, 
  AlertCircle, 
  Check, 
  ArrowRight,
  ClipboardCheck,
  Building,
  Bed,
  SmilePlus,
  Printer
} from 'lucide-react';
import { Room, RoomType, Reservation } from '../types';

interface CheckInFormProps {
  rooms: Room[];
  reservations: Reservation[];
  onCheckInWalkIn: (payload: { guest: any; reservation: any; allocateAuto: boolean }) => Promise<any>;
  onTriggerCheckInExisting: (reservationId: string) => Promise<any>;
  onRefetch: () => void;
}

export function CheckInForm({ rooms, reservations, onCheckInWalkIn, onTriggerCheckInExisting, onRefetch }: CheckInFormProps) {
  // Tabs: 0 = Outbound Walk-in, 1 = Existing Pending Arrivals
  const [activeSubTab, setActiveSubTab] = useState<0 | 1>(0);

  // Form Field States
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [guestPreferences, setGuestPreferences] = useState('');
  
  const [preferredType, setPreferredType] = useState<RoomType>('Standard');
  const [bedsNeeded, setBedsNeeded] = useState(1);
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [guestCount, setGuestCount] = useState(1);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [roomSelectionMethod, setRoomSelectionMethod] = useState<'AUTO' | 'MANUAL'>('AUTO');

  // Interactive AI & Result Response States
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successPayload, setSuccessPayload] = useState<{
    reservation: Reservation;
    room: Room;
    welcomeGreeting?: string;
  } | null>(null);

  // Quick Score Recommendation Tester
  const [aiScoringLoading, setAiScoringLoading] = useState(false);
  const [matchedRoomProposal, setMatchedRoomProposal] = useState<Room | null>(null);

  const pendingArrivals = reservations.filter(r => r.status === 'Reserved');

  // Heuristic query tester
  const handleQueryIdealRoomHeuristic = async () => {
    setAiScoringLoading(true);
    setErrorMessage('');
    try {
      const parsedFeatures = {
        lakeView: guestPreferences.toLowerCase().includes('lake') || guestPreferences.toLowerCase().includes('view'),
        quiet: guestPreferences.toLowerCase().includes('quiet') || guestPreferences.toLowerCase().includes('silent'),
        balcony: guestPreferences.toLowerCase().includes('balcony'),
        bathtub: guestPreferences.toLowerCase().includes('bathtub') || guestPreferences.toLowerCase().includes('bath'),
        petFriendly: guestPreferences.toLowerCase().includes('pet') || guestPreferences.toLowerCase().includes('dog') || guestPreferences.toLowerCase().includes('cat')
      };

      const res = await fetch('/api/reservations/auto-suggest-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferredType,
          bedsNeeded,
          features: parsedFeatures
        })
      });
      const data = await res.json();
      if (data.success && data.room) {
        setMatchedRoomProposal(data.room);
        setSelectedRoomId(data.room.id);
      } else {
        setMatchedRoomProposal(null);
        setErrorMessage(data.message || 'No available rooms found for the preference criteria.');
      }
    } catch (err: any) {
      setErrorMessage('Verification failed: ' + err.message);
    } finally {
      setAiScoringLoading(false);
    }
  };

  // Submit checkin walkthrough
  const handleProcessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestEmail.trim()) {
      setErrorMessage('Please provide Guest Name and Email.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setSuccessPayload(null);

    const payload = {
      guest: {
        name: guestName,
        email: guestEmail,
        phone: guestPhone,
        documentId,
        preferences: guestPreferences
      },
      reservation: {
        roomId: roomSelectionMethod === 'MANUAL' ? selectedRoomId : undefined,
        preferredType,
        bedsNeeded,
        checkInDate,
        checkOutDate,
        guestCount,
        status: 'CheckedIn', // Direct immediate check-in
        paid: false
      },
      allocateAuto: roomSelectionMethod === 'AUTO'
    };

    try {
      const data = await onCheckInWalkIn(payload);
      
      // Auto-fetch beautiful welcome note draft from Gemini API
      let welcomeGreeting = '';
      try {
        const welcomeRes = await fetch('/api/ai/welcome-greeting', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guestName: data.guest.name,
            roomNumber: data.room.number,
            checkInDate: data.reservation.checkInDate,
            checkOutDate: data.reservation.checkOutDate,
            preferences: data.guest.preferences
          })
        });
        const welcomeData = await welcomeRes.json();
        if (welcomeData.success) {
          welcomeGreeting = welcomeData.greeting;
        }
      } catch (aiErr) {
        // fallback silent
        welcomeGreeting = `Welcome to our boutique lakeside hotel, ${data.guest.name}! Your premium ${data.room.type} (Room ${data.room.number}) is prepped and fully certified according to your checks.`;
      }

      setSuccessPayload({
        reservation: data.reservation,
        room: data.room,
        welcomeGreeting: welcomeGreeting || `A warm welcome to our lakeside escape, ${data.guest.name}! We have fully synchronized your reservation into Room ${data.room.number}.`
      });

      // Clear main fields
      setGuestName('');
      setGuestEmail('');
      setGuestPhone('');
      setGuestPreferences('');
      setDocumentId('');
    } catch (err: any) {
      setErrorMessage(err.message || 'Checkin automation collapsed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Check In Existing Booking
  const handleExecuteExistingCheckIn = async (resId: string) => {
    setSubmitting(true);
    setErrorMessage('');
    try {
      await onTriggerCheckInExisting(resId);
      onRefetch();
      alert('Success! System Room values swapped to occupancies, and primary balance account generated.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Check-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Print generated card logic
  const handlePrintGreetingCard = () => {
    window.print();
  };

  return (
    <div id="checkin-component" className="space-y-6">
      
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => { setActiveSubTab(0); setSuccessPayload(null); }}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${activeSubTab === 0 ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Automated Fast-Track WalkIn
        </button>
        <button
          onClick={() => { setActiveSubTab(1); setSuccessPayload(null); }}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${activeSubTab === 1 ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Arrivals Dashboard & Pre-Bookings ({pendingArrivals.length})
        </button>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700 text-xs">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* SUCCESS RESULT SCREEN OVERLAY CARD */}
      {successPayload && (
        <div className="bg-emerald-50/50 p-6 rounded-xl border border-emerald-250 shadow-sm space-y-5 animate-fade-in print:bg-white print:border-none print:p-0">
          <div className="flex items-center gap-3 print:hidden">
            <div className="p-2 bg-emerald-500 text-white rounded-full">
              <Check className="w-5 h-5 font-bold" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Guest Fully Checked-In & Allocated!</h2>
              <p className="text-xs text-slate-600">The room status has completed dynamic flipping to Occupied.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 print:grid-cols-2">
            
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-3xs space-y-2">
              <span className="text-4xs text-slate-400 font-bold tracking-wider block">GUEST RECORD</span>
              <h3 className="text-sm font-bold text-slate-800">{successPayload.reservation.guestName}</h3>
              <p className="text-xs text-slate-500">{successPayload.reservation.guestEmail}</p>
              <div className="text-2xs text-slate-400 font-mono mt-1">Ref Ledger: {successPayload.reservation.id}</div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-3xs space-y-2">
              <span className="text-4xs text-slate-400 font-bold tracking-wider block">ALLOCATED CHAMBER</span>
              <h3 className="text-sm font-bold text-slate-800 font-mono">Room {successPayload.room.number}</h3>
              <p className="text-xs text-indigo-600 font-semibold">{successPayload.room.type} Class</p>
              <div className="text-2xs text-slate-400 font-mono mt-1">${successPayload.room.pricePerNight} per night base rate</div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-3xs space-y-2 md:col-span-1 print:col-span-2">
              <span className="text-4xs text-slate-400 font-bold tracking-wider block">STAY OUTLOOK</span>
              <div className="flex items-center gap-2 text-xs text-slate-700 font-mono">
                <span>In: {successPayload.reservation.checkInDate}</span>
                <ArrowRight className="w-3" />
                <span>Out: {successPayload.reservation.checkOutDate}</span>
              </div>
              <p className="text-xs font-bold text-emerald-700 mt-2">
                Ledger Invoice Balance Generated: ${successPayload.reservation.totalPrice} base
              </p>
            </div>

          </div>

          {/* GREETING NOTE FOR GUEST - Ready to print to desk */}
          {successPayload.welcomeGreeting && (
            <div className="bg-white p-6 rounded-lg border border-dashed border-slate-350 shadow-xs max-w-xl mx-auto space-y-4 relative">
              <div className="absolute top-4 right-4 text-3xs text-pink-600 uppercase font-bold tracking-wider flex items-center gap-1 opacity-70 print:hidden">
                <Sparkles className="w-3 h-3" /> Aura Draft Note
              </div>
              
              <div className="text-center pb-2 border-b border-slate-100 font-serif">
                <h4 className="text-sm font-bold text-slate-850">Lakeside Sanctuary Boutique Hotel</h4>
                <p className="text-4xs text-slate-400 tracking-widest uppercase">Reception Welcome Note</p>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed font-sans italic text-center px-4">
                "{successPayload.welcomeGreeting}"
              </p>

              <div className="flex justify-between items-center text-5xs text-slate-400 font-mono pt-2 border-t border-slate-100">
                <span>Room: {successPayload.room.number} ({successPayload.room.type})</span>
                <span>Happy Stay!</span>
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-center pt-2 print:hidden">
            <button
              onClick={handlePrintGreetingCard}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer shadow-3xs"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              Print Welcome Slip
            </button>
            <button
              onClick={() => setSuccessPayload(null)}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg cursor-pointer shadow-3xs"
            >
              Verify & Clear Screen
            </button>
          </div>
        </div>
      )}

      {/* WALK-IN FAST CHECK-IN CONSOLE */}
      {activeSubTab === 0 && !successPayload && (
        <form onSubmit={handleProcessSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Guest Account Info */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
              <Users className="w-4 h-4 text-indigo-500" />
              1. Guest Account Ledger & Docs
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-2xs font-semibold text-slate-500 mb-1">Full Guest Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Alexander Wright"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-2xs font-semibold text-slate-500 mb-1">Email Coordinates *</label>
                <input
                  type="email"
                  required
                  placeholder="alex@email.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-2xs font-semibold text-slate-500 mb-1">Contact Phone Number</label>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-2xs font-semibold text-slate-500 mb-1">Identification Document ID</label>
                <input
                  type="text"
                  placeholder="Passport / ID-88220-US"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-2xs font-semibold text-slate-500 mb-1">
                  Check-In Preferences & Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Needs bathtub, quiet chamber, travelling with service retriever."
                  value={guestPreferences}
                  onChange={(e) => setGuestPreferences(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-indigo-400 resize-none"
                />
                <span className="text-4xs text-slate-400">
                  Aura AI automatically parses these terms to match the best chamber attributes.
                </span>
              </div>
            </div>
          </div>

          {/* Core Configuration Criteria */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
              <ClipboardCheck className="w-4 h-4 text-indigo-500" />
              2. Chamber Class & Stay Ranges
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Preferred Tier</label>
                  <select
                    value={preferredType}
                    onChange={(e) => setPreferredType(e.target.value as RoomType)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none bg-white"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Suite">Suite</option>
                    <option value="Penthouse">Penthouse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Beds Required</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={bedsNeeded}
                    onChange={(e) => setBedsNeeded(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Arrival Date</label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2 text-center"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Departure Date</label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2 text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Adult Count</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Allocation Rule</label>
                  <select
                    value={roomSelectionMethod}
                    onChange={(e) => setRoomSelectionMethod(e.target.value as any)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none bg-white font-semibold text-slate-800"
                  >
                    <option value="AUTO">AI Scoring (Fast)</option>
                    <option value="MANUAL">Manual Room Select</option>
                  </select>
                </div>
              </div>

              {/* Room Selection Details depending on Choice */}
              {roomSelectionMethod === 'MANUAL' ? (
                <div>
                  <label className="block text-2xs font-semibold text-slate-500 mb-1">Vacant Room Select</label>
                  <select
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none bg-white font-mono"
                  >
                    <option value="">-- Choose Vacant Room --</option>
                    {rooms
                      .filter(r => r.status === 'Available')
                      .map(r => (
                        <option key={r.id} value={r.id}>
                          Room {r.number} - {r.type} (${r.pricePerNight})
                        </option>
                      ))}
                  </select>
                </div>
              ) : (
                <div className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-100 flex items-start gap-2.5 text-indigo-950 text-2xs">
                  <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Dynamic Scoring Allocation Selected</span>
                    Our algorithm automatically reviews available {preferredType} rooms, prioritises preference strings listed in the left panel, score them, and commits the absolute best!
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Review & Automate Action */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
              <SmilePlus className="w-4 h-4 text-indigo-500" />
              3. Run Automation Scoring
            </h3>

            <div className="space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                Check-in automation immediately locks the chamber, calculates overnight fees, generates corresponding billing ledger files, and triggers greeting generation.
              </p>

              {/* Instant score check trigger */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleQueryIdealRoomHeuristic}
                  className="w-full py-2 px-3 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 rounded-lg border border-indigo-200 cursor-pointer transition-colors"
                  disabled={aiScoringLoading}
                >
                  {aiScoringLoading ? 'Scoring Rooms...' : 'Preview Heuristic Best Match'}
                </button>

                {matchedRoomProposal && (
                  <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100 text-xs">
                    <span className="font-bold text-emerald-800 block">Proposed match: Room {matchedRoomProposal.number}</span>
                    <span className="text-2xs text-slate-500 font-mono block">
                      {matchedRoomProposal.type} Class &bull; Beds: {matchedRoomProposal.beds} &bull; ${matchedRoomProposal.pricePerNight}/night
                    </span>
                    <span className="text-4xs text-emerald-600 block mt-1 italic">
                      Attributes: {Object.keys(matchedRoomProposal.features).filter(k => (matchedRoomProposal.features as any)[k]).join(', ') || 'Standard room features'}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-50">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 rounded-lg shadow-sm cursor-pointer transition-all"
                >
                  {submitting ? 'Running Check-In Algorithms...' : 'Execute Guest Auto Check-In'}
                </button>
              </div>
            </div>
          </div>

        </form>
      )}

      {/* ARRIVALS & PREBOOKINGS */}
      {activeSubTab === 1 && (
        <div className="bg-white rounded-xl border border-slate-150 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-4xs font-bold text-slate-500 uppercase tracking-widest font-sans">
                <th className="p-4">Guest Info</th>
                <th className="p-4">Stay Length</th>
                <th className="p-4">Allocated Room</th>
                <th className="p-4 text-center">Price Estimate</th>
                <th className="p-4 text-center">Special Request notes</th>
                <th className="p-4 text-right">Direct Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingArrivals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 text-xs">
                    No reserved pre-booked arrivals registered for checking. Use the automated walkthrough to check-in walkins.
                  </td>
                </tr>
              ) : (
                pendingArrivals.map((res) => {
                  const correlatedRoom = rooms.find(r => r.id === res.roomId);

                  return (
                    <tr key={res.id} className="text-xs hover:bg-slate-50/50">
                      <td className="p-4">
                        <span className="font-bold text-slate-800 block">{res.guestName}</span>
                        <span className="text-2xs text-slate-400 block font-mono">{res.guestEmail}</span>
                      </td>
                      <td className="p-4 font-mono text-slate-600">
                        {res.checkInDate} &rarr; {res.checkOutDate}
                      </td>
                      <td className="p-4">
                        {correlatedRoom ? (
                          <div>
                            <span className="font-medium font-mono text-slate-900">Room {correlatedRoom.number}</span>
                            <span className="text-3xs text-indigo-600 font-semibold block uppercase">
                              {correlatedRoom.type} Class
                            </span>
                          </div>
                        ) : (
                          <span className="text-amber-600 font-bold">Unallocated</span>
                        )}
                      </td>
                      <td className="p-4 text-center font-bold font-mono text-slate-700">
                        ${res.totalPrice}
                      </td>
                      <td className="p-4 text-center text-slate-500 max-w-[200px] truncate" title={res.specialRequests}>
                        {res.specialRequests || 'No preference flags'}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleExecuteExistingCheckIn(res.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-2xs rounded-lg cursor-pointer transition-all"
                        >
                          <SmilePlus className="w-3.5 h-3.5" />
                          Complete Automation CheckIn
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
