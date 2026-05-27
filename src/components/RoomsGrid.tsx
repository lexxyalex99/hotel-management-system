/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  CheckCircle, 
  Wrench, 
  Sparkles, 
  Trash, 
  Plus, 
  Maximize2,
  Info
} from 'lucide-react';
import { Room, RoomStatus, RoomType } from '../types';

interface RoomsGridProps {
  rooms: Room[];
  onUpdateStatus: (roomId: string, status: RoomStatus, notes?: string) => void;
  onAddRoom: (room: Room) => void;
}

export function RoomsGrid({ rooms, onUpdateStatus, onAddRoom }: RoomsGridProps) {
  const [filterType, setFilterType] = useState<RoomType | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<RoomStatus | 'All'>('All');
  const [searchNumber, setSearchNumber] = useState('');
  
  // Create / Edit new Room states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRoomNo, setNewRoomNo] = useState('');
  const [newRoomType, setNewRoomType] = useState<RoomType>('Standard');
  const [newRoomPrice, setNewRoomPrice] = useState(100);
  const [newRoomBeds, setNewRoomBeds] = useState(1);
  const [newRoomNotes, setNewRoomNotes] = useState('');
  const [newRoomFeatures, setNewRoomFeatures] = useState({
    lakeView: false,
    quiet: false,
    balcony: false,
    bathtub: false,
    petFriendly: false
  });

  const filteredRooms = rooms.filter(room => {
    const matchType = filterType === 'All' || room.type === filterType;
    const matchStatus = filterStatus === 'All' || room.status === filterStatus;
    const matchNo = room.number.includes(searchNumber);
    return matchType && matchStatus && matchNo;
  });

  const handleSubmitNewRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomNo.trim()) return;

    const newRoom: Room = {
      id: newRoomNo,
      number: newRoomNo,
      type: newRoomType,
      status: 'Available',
      pricePerNight: Number(newRoomPrice),
      beds: Number(newRoomBeds),
      amenities: ['WiFi', 'Air Conditioning', 'TV'],
      features: newRoomFeatures,
      notes: newRoomNotes || 'Added manually.'
    };

    onAddRoom(newRoom);
    setShowAddForm(false);
    // Reset form
    setNewRoomNo('');
    setNewRoomPrice(100);
    setNewRoomBeds(1);
    setNewRoomNotes('');
    setNewRoomFeatures({
      lakeView: false,
      quiet: false,
      balcony: false,
      bathtub: false,
      petFriendly: false
    });
  };

  return (
    <div id="rooms-grid-component" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-bold tracking-tight text-slate-900">Rooms & Housekeeping</h1>
          <p className="text-slate-500 text-sm">Update ready statuses, monitor maintenance checklists, and manage guest chambers.</p>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 cursor-pointer shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Add Form' : 'Register New Room'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmitNewRoom} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 max-w-2xl">
          <h2 className="text-sm font-bold text-slate-800">Add Room to Hotel Capacity</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Room Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. 108"
                value={newRoomNo}
                onChange={(e) => setNewRoomNo(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Tier / Class</label>
              <select
                value={newRoomType}
                onChange={(e) => setNewRoomType(e.target.value as RoomType)}
                className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="Standard">Standard</option>
                <option value="Deluxe">Deluxe</option>
                <option value="Suite">Suite</option>
                <option value="Penthouse">Penthouse</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Rate per Night ($)</label>
              <input
                type="number"
                min="10"
                value={newRoomPrice}
                onChange={(e) => setNewRoomPrice(Number(e.target.value))}
                className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Beds Quantity</label>
              <input
                type="number"
                min="1"
                max="5"
                value={newRoomBeds}
                onChange={(e) => setNewRoomBeds(Number(e.target.value))}
                className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-500">Premium Features & Attributes</span>
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={newRoomFeatures.lakeView}
                  onChange={(e) => setNewRoomFeatures({ ...newRoomFeatures, lakeView: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Lakeside View
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={newRoomFeatures.quiet}
                  onChange={(e) => setNewRoomFeatures({ ...newRoomFeatures, quiet: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                High Privacy Quiet Sector
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={newRoomFeatures.balcony}
                  onChange={(e) => setNewRoomFeatures({ ...newRoomFeatures, balcony: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Balcony
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={newRoomFeatures.bathtub}
                  onChange={(e) => setNewRoomFeatures({ ...newRoomFeatures, bathtub: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Deep Bathtub
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={newRoomFeatures.petFriendly}
                  onChange={(e) => setNewRoomFeatures({ ...newRoomFeatures, petFriendly: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Pet-Friendly Setup
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Chamber Notes / Housekeeping Instructions</label>
            <input
              type="text"
              placeholder="e.g. Needs daily lint brushing for pet-friendly guests."
              value={newRoomNotes}
              onChange={(e) => setNewRoomNotes(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-xs cursor-pointer"
            >
              Add Room
            </button>
          </div>
        </form>
      )}

      {/* Control & Search Bars */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search room number (e.g. 101)"
            value={searchNumber}
            onChange={(e) => setSearchNumber(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="border border-slate-200 rounded-lg p-2 text-xs bg-white outline-none cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="Standard">Standard</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
            <option value="Penthouse">Penthouse</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="border border-slate-200 rounded-lg p-2 text-xs bg-white outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Occupied">Occupied</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Grid of Room Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredRooms.map(room => {
          let statusColorClass = '';
          if (room.status === 'Available') statusColorClass = 'bg-emerald-50 text-emerald-700 border-emerald-100';
          if (room.status === 'Occupied') statusColorClass = 'bg-red-50 text-red-700 border-red-100';
          if (room.status === 'Cleaning') statusColorClass = 'bg-amber-50 text-amber-700 border-amber-105';
          if (room.status === 'Maintenance') statusColorClass = 'bg-slate-50 text-slate-700 border-slate-200';

          return (
            <div 
              key={room.id} 
              className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-4 hover:border-indigo-100 hover:shadow-md transition-all relative flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-sm font-mono font-bold text-slate-500">ROOM</span>
                    <h3 className="text-xl font-bold font-mono text-slate-900 mt-0.5">{room.number}</h3>
                  </div>
                  <div>
                    <span className="text-2xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full font-bold uppercase">
                      {room.type}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className={`px-2.5 py-1 text-2xs font-bold rounded-lg border uppercase ${statusColorClass}`}>
                    {room.status}
                  </span>
                  <span className="text-sm font-bold font-mono text-slate-905">
                    ${room.pricePerNight} <span className="text-5xs text-slate-400 font-sans font-normal uppercase">/ night</span>
                  </span>
                </div>

                {/* Micro Features / Badges */}
                <div className="mt-4 flex flex-wrap gap-1">
                  {room.features.lakeView && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">🌅 Lake View</span>
                  )}
                  {room.features.quiet && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">🤫 Quiet</span>
                  )}
                  {room.features.balcony && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">🚪 Balcony</span>
                  )}
                  {room.features.bathtub && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">🛁 Tub</span>
                  )}
                  {room.features.petFriendly && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">🐾 Pet Ok</span>
                  )}
                </div>

                <div className="mt-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div className="flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <p className="text-3xs text-slate-600 leading-relaxed italic">
                      "{room.notes || 'No description listed.'}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-50 flex items-center gap-1.5">
                {room.status !== 'Available' && (
                  <button
                    onClick={() => onUpdateStatus(room.id, 'Available')}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold py-1.5 px-2 rounded-lg cursor-pointer transition-colors"
                    title="Mark room clean and available"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Set Available
                  </button>
                )}

                {room.status === 'Available' && (
                  <button
                    onClick={() => onUpdateStatus(room.id, 'Cleaning')}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-semibold py-1.5 px-2 rounded-lg cursor-pointer transition-colors"
                  >
                    Set Cleaning
                  </button>
                )}

                {room.status !== 'Maintenance' && (
                  <button
                    onClick={() => onUpdateStatus(room.id, 'Maintenance')}
                    className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold p-1.5 px-2 rounded-lg cursor-pointer transition-colors"
                    title="Out of service / Maintenance"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          );
        })}

        {filteredRooms.length === 0 && (
          <div className="col-span-full text-center py-16 bg-white rounded-xl border border-slate-100 text-slate-400 text-sm">
            No rooms align with filter combination. Try clearing some facets.
          </div>
        )}
      </div>
    </div>
  );
}
