/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Image as ImageIcon, 
  Utensils, 
  Clock, 
  Truck, 
  Plus, 
  CheckCircle, 
  Sparkles, 
  AlertCircle,
  HelpCircle,
  PhoneCall,
  Flame,
  Coffee,
  Heart,
  Calendar
} from 'lucide-react';
import { Room, Reservation, Bill, ChargeCategory } from '../types';

interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  deliveryCharge: number;
  prepTime: number; // mins
  image: string;
  category: 'Breakfast' | 'Main' | 'Dessert' | 'Beverage';
}

interface HotelGalleryAndFoodProps {
  rooms: Room[];
  reservations: Reservation[];
  bills: Bill[];
  onAddCharge: (billId: string, payload: { description: string; amount: number; category: ChargeCategory }) => void;
  onRefresh: () => void;
}

export function HotelGalleryAndFood({ 
  rooms, 
  reservations, 
  bills, 
  onAddCharge,
  onRefresh 
}: HotelGalleryAndFoodProps) {
  
  // Tab states for inside the layout
  const [internalTab, setInternalTab] = useState<'gallery' | 'food'>('gallery');

  // Food offered data list
  const FOOD_ITEMS: FoodItem[] = [
    {
      id: 'food_1',
      name: 'Sunrise Berry Waffles',
      description: 'Golden buttermilk waffles topped with local ripe strawberries, wild blueberries, hand-whipped cream, and warm organic lakeside maple syrup.',
      price: 14.50,
      deliveryCharge: 2.00,
      prepTime: 12,
      image: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=500&q=80',
      category: 'Breakfast'
    },
    {
      id: 'food_2',
      name: 'Gourmet Truffle Burger & Fries',
      description: 'Dry-aged Angus beef custom patty, black truffle aioli, melted sharp cheddar, toasted artisan brioche bun, and side of salted rustic potato fries.',
      price: 18.00,
      deliveryCharge: 2.50,
      prepTime: 18,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
      category: 'Main'
    },
    {
      id: 'food_3',
      name: 'Royal Seafood Tagliatelle',
      description: 'Hand-rolled silk pasta tossed with ocean king prawns, fresh harbor scallops, cherry tomatoes, white wine reduction garlic broth, and organic basil.',
      price: 24.00,
      deliveryCharge: 3.00,
      prepTime: 22,
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80',
      category: 'Main'
    },
    {
      id: 'food_4',
      name: 'Avocado Eggs Benedict Salmon',
      description: 'Fresh organic poached eggs over wood-smoked Tasmanian salmon, sliced avocado, toasted sourdough biscuits, and vibrant citrus hollandaise dressing.',
      price: 19.50,
      deliveryCharge: 2.50,
      prepTime: 15,
      image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80',
      category: 'Breakfast'
    },
    {
      id: 'food_5',
      name: 'Lakeside Cream Smoothie',
      description: 'Chilled blend of premium strawberries, organic banana nectar, full-cream natural yogurt, and raw comb honey, served with mint sprigs.',
      price: 7.50,
      deliveryCharge: 1.00,
      prepTime: 5,
      image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=500&q=80',
      category: 'Beverage'
    },
    {
      id: 'food_6',
      name: 'Amaretto Espresso Tiramisu',
      description: 'Light sponge biscuits soaked in rich Italian espresso and house Amaretto liqueur, layered with premium whipped mascarpone and dark cacao powder.',
      price: 9.00,
      deliveryCharge: 1.50,
      prepTime: 8,
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80',
      category: 'Dessert'
    }
  ];

  // Hotel layout picture list
  const GALLERY_IMAGES = [
    {
      id: 'gal_1',
      title: 'Resort Grand Lobby Entrance',
      subtitle: 'Warm cedar timbers, roaring stone fireplaces, and 30-foot glass walls that seamlessly integrate checking guests with standard lake views.',
      aspect: 'Panoramic exterior comfort',
      img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'gal_2',
      title: 'The Lakeside Sunset Deck & Lounge',
      subtitle: 'Premium outdoor seating area featuring cozy fire-pits, where cocktails are served while watching the sunset trace across the quiet water.',
      aspect: 'Fine-dining sunset lounge',
      img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'gal_3',
      title: 'Our Flagship Penthouse Suite Living',
      subtitle: 'Plush modern furnishings, private kitchen spaces, and fully equipped private balconies overlooking standard pristine mountain ridges.',
      aspect: 'Premium architecture interior',
      img: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'gal_4',
      title: 'The Sanctuary Bistro & Cuisine Lounge',
      subtitle: 'Where organic local garden farming ingredients meet exceptional culinary experts. Room service orders are cooked here and delivered in-room.',
      aspect: 'Catering and dine-inn options',
      img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80'
    }
  ];

  // State for Room Service Order modal / dynamic selector
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [orderQuantity, setOrderQuantity] = useState<number>(1);
  const [specialCateringNotes, setSpecialCateringNotes] = useState<string>('');
  const [successAnimationMessage, setSuccessAnimationMessage] = useState<string>('');

  // Find checked-in accounts that we can charge
  const activeCheckedInReservations = reservations.filter(r => r.status === 'CheckedIn');

  const executePlaceDeliveryOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFood || !selectedRoomId) return;

    // Resolve correct active Bill for the reservation
    const activeResv = activeCheckedInReservations.find(r => r.roomId === selectedRoomId);
    if (!activeResv) {
      alert('Selected Room does not contain an active check-in guest.');
      return;
    }

    const associatedBill = bills.find(b => b.reservationId === activeResv.id);
    if (!associatedBill) {
      alert('Could not find active Billing Ledger for this guest account.');
      return;
    }

    // Math calculation
    const itemsTotal = selectedFood.price * orderQuantity;
    const finalDeliveryTotal = itemsTotal + selectedFood.deliveryCharge;
    
    // Compose charge description
    const chargeDesc = `${selectedFood.name} (x${orderQuantity}) Delivered to Room ${activeResv.roomId} ${specialCateringNotes ? `[Notes: ${specialCateringNotes}]` : ''} (Includes $${selectedFood.deliveryCharge} service dispatch charge)`;

    // Fire actual back-end sinking update
    onAddCharge(associatedBill.id, {
      description: chargeDesc,
      amount: Number(finalDeliveryTotal.toFixed(2)),
      category: 'Room Service'
    });

    setSuccessAnimationMessage(`Order Placed Successfully! ${selectedFood.name} is now cooking. $${finalDeliveryTotal.toFixed(2)} has been charged to Room ${activeResv.roomId} ledger.`);
    
    // Reset order panel
    setTimeout(() => {
      setSelectedFood(null);
      setSuccessAnimationMessage('');
      setSpecialCateringNotes('');
      setOrderQuantity(1);
    }, 4500);
  };

  return (
    <div id="hotel-gallery-and-food-component" className="space-y-6">
      
      {/* Visual Component Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Utensils className="w-5.5 h-5.5 text-indigo-650" />
            Hotel Sanctuary Tour & Room Service
          </h1>
          <p className="text-slate-500 text-sm">Tour pristine sanctuary layouts and coordinates, preview gourmet cuisine, and order luxury delivery instantly to guest rooms.</p>
        </div>

        {/* Tabs picker */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/55 self-start sm:self-center">
          <button
            onClick={() => setInternalTab('gallery')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${internalTab === 'gallery' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <ImageIcon className="w-4 h-4 text-indigo-505" />
            Lakeside Gallery
          </button>
          <button
            onClick={() => setInternalTab('food')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${internalTab === 'food' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Utensils className="w-4 h-4 text-emerald-600" />
            Gourmet Room Menu
          </button>
        </div>
      </div>

      {internalTab === 'gallery' ? (
        /* HOTEL GALLERY TOUR MODULE */
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-5 items-center">
            <div className="p-3.5 bg-indigo-50 text-indigo-750 rounded-full h-fit">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-indigo-650 bg-indigo-100/60 px-2 py-0.5 rounded uppercase tracking-wider">Atmospheric Showcase</span>
              <h2 className="text-sm font-bold text-slate-800 mt-1">Stunning Sanctuary Lakeside Layouts</h2>
              <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                Provide walk-in clients or tired travelers with a gorgeous visual display of where they will spend their boutique vacation. Share standard and deluxe options directly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GALLERY_IMAGES.map((img) => (
              <div key={img.id} className="bg-white rounded-xl border border-slate-150 shadow-xs overflow-hidden group hover:shadow-md transition-all">
                <div className="h-56 overflow-hidden relative">
                  <img
                    src={img.img}
                    alt={img.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 bg-black/60 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-full tracking-wide">
                    {img.aspect}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">{img.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">{img.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* GOURMET ROOM MENU & DELIVERY CHARGES ORDER BOARD */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Grid of Offered Dishes */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <h2 className="text-sm font-bold text-slate-805">Active Chef's In-Room Selections</h2>
                <span className="text-2xs text-slate-400">All prices exclude state sales tax (8% applied at bill settlement)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                {FOOD_ITEMS.map((dish) => (
                  <div 
                    key={dish.id} 
                    className="p-3 bg-slate-50/50 hover:bg-white rounded-xl border border-slate-150 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-36 overflow-hidden rounded-lg mb-3">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-102 transition-transform duration-300"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-start justify-between">
                          <span className="font-bold text-xs text-slate-900 pr-1 leading-tight">{dish.name}</span>
                          <span className="text-xs font-bold font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            ${dish.price.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">{dish.description}</p>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {dish.prepTime}m cook
                        </span>
                        <span className="flex items-center gap-0.5 text-slate-400 font-medium">
                          <Truck className="w-3.5 h-3.5 text-indigo-500" />
                          ${dish.deliveryCharge.toFixed(2)} delivery
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedFood(dish);
                          // Default select first available checked in room
                          if (activeCheckedInReservations.length > 0) {
                            setSelectedRoomId(activeCheckedInReservations[0].roomId);
                          }
                        }}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-md hover:shadow-2xs cursor-pointer flex items-center gap-0.5 text-2xs transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        Order Dish
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Settle Order Dispatch Panel */}
          <div className="bg-white p-5 rounded-xl border border-slate-105 shadow-sm space-y-4 h-fit">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-2">
              Room Delivery Desk
            </h3>

            {successAnimationMessage ? (
              <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100 space-y-3.5 text-center animate-pulse">
                <CheckCircle className="w-8 h-8 mx-auto text-emerald-600" />
                <p className="text-xs font-bold text-emerald-800 leading-relaxed font-sans">{successAnimationMessage}</p>
              </div>
            ) : selectedFood ? (
              <form onSubmit={executePlaceDeliveryOrder} className="space-y-4">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-150 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-slate-405">Selected Item</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFood(null)}
                      className="text-2xs text-slate-400 hover:text-red-500 hover:underline"
                    >
                      Clear Selection
                    </button>
                  </div>
                  <span className="block text-xs font-bold text-slate-800">{selectedFood.name}</span>
                  <div className="flex justify-between font-mono text-2xs text-slate-500 pt-1">
                    <span>Base Price: ${selectedFood.price.toFixed(2)}</span>
                    <span>Fee: ${selectedFood.deliveryCharge.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Select Room */}
                  <div>
                    <label className="block text-3xs font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                      1. Deliver to Room & Guest
                    </label>
                    {activeCheckedInReservations.length === 0 ? (
                      <div className="text-xs text-amber-750 bg-amber-50 p-2.5 rounded-lg border border-amber-100 flex items-center gap-1.5 font-bold">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        No active checked-in quests found. Can't place orders!
                      </div>
                    ) : (
                      <select
                        required
                        value={selectedRoomId}
                        onChange={(e) => setSelectedRoomId(e.target.value)}
                        className="w-full text-xs border border-slate-200 bg-white p-2 outline-none rounded-lg"
                      >
                        {activeCheckedInReservations.map((resv) => {
                          const billObj = bills.find(b => b.reservationId === resv.id);
                          return (
                            <option key={resv.id} value={resv.roomId}>
                              Room {resv.roomId} ({resv.guestName})
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-3xs font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                      2. Quantity Count
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOrderQuantity(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md flex items-center justify-center cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-10 text-center font-mono text-xs font-bold">{orderQuantity}</span>
                      <button
                        type="button"
                        onClick={() => setOrderQuantity(prev => prev + 1)}
                        className="w-8 h-8 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Culinary notes */}
                  <div>
                    <label className="block text-3xs font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                      3. Custom Culinary / Delivery request
                    </label>
                    <textarea
                      placeholder="e.g. Medium spice, bring extra glasses of ice, no mayonnaise"
                      rows={2}
                      value={specialCateringNotes}
                      onChange={(e) => setSpecialCateringNotes(e.target.value)}
                      className="w-full p-2.5 text-xs border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-400 resize-none bg-white font-sans"
                    />
                  </div>

                  {/* Summary calculations */}
                  <div className="pt-2 border-t border-slate-100 space-y-1 font-mono text-2xs text-slate-500">
                    <div className="flex justify-between">
                      <span>Food Cost ({orderQuantity}x):</span>
                      <span>${(selectedFood.price * orderQuantity).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Room Delivery Surcharge:</span>
                      <span>${selectedFood.deliveryCharge.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-xs text-slate-800 border-t border-slate-100/70 pt-1">
                      <span>Instant Ledger Charge:</span>
                      <span className="text-indigo-600">${((selectedFood.price * orderQuantity) + selectedFood.deliveryCharge).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={activeCheckedInReservations.length === 0}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs hover:shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center disabled:bg-slate-200 disabled:cursor-not-allowed"
                >
                  <Flame className="w-4 h-4 text-white" />
                  Dispatch Order &amp; Charge Room
                </button>
              </form>
            ) : (
              <div className="p-10 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs italic space-y-2">
                <Utensils className="w-8 h-8 mx-auto text-slate-300 animate-bounce" />
                <p>Pick any gourmet recipe from the chef menu and place an instant room delivery order.</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
