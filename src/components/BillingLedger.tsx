/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  DollarSign, 
  Receipt, 
  Plus, 
  Trash, 
  CheckCircle2, 
  Building, 
  AlertCircle, 
  Download,
  Calendar,
  CreditCard,
  Printer,
  ChevronDown,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { Bill, Reservation, Room, ChargeCategory, PaymentMethod, BillingItem } from '../types';

interface BillingLedgerProps {
  bills: Bill[];
  reservations: Reservation[];
  rooms: Room[];
  onAddCharge: (billId: string, payload: { description: string; amount: number; category: ChargeCategory }) => void;
  onPayBill: (billId: string, paymentMethod: PaymentMethod) => void;
  onCheckoutGuest: (reservationId: string, paymentMethod: PaymentMethod) => void;
  onRefresh: () => void;
}

export function BillingLedger({ bills, reservations, rooms, onAddCharge, onPayBill, onCheckoutGuest, onRefresh }: BillingLedgerProps) {
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  
  // New extra charge form state
  const [showChargeForm, setShowChargeForm] = useState(false);
  const [chargeCategory, setChargeCategory] = useState<ChargeCategory>('Room Service');
  const [chargeDescription, setChargeDescription] = useState('');
  const [chargeAmount, setChargeAmount] = useState<number>(10);

  // Settlement selection
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');

  const selectedBill = bills.find(b => b.id === selectedBillId || b.reservationId === selectedBillId);
  const checkedInReservations = reservations.filter(r => r.status === 'CheckedIn');

  const handleInsertExtraCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBillId) return;
    if (!chargeDescription.trim() || chargeAmount <= 0) return;

    onAddCharge(selectedBillId, {
      description: chargeDescription,
      amount: Number(chargeAmount),
      category: chargeCategory
    });

    // Reset simple charge fields
    setChargeDescription('');
    setChargeAmount(10);
    setShowChargeForm(false);
  };

  const executeSettleAndCheckout = () => {
    if (!selectedBill) return;
    const resv = reservations.find(r => r.id === selectedBill.reservationId);
    if (!resv) return;

    if (window.confirm(`Are you sure you want to finalize payment of $${selectedBill.total} via ${paymentMethod} and trigger check-out checkout algorithms? This will release Room and assign it to Cleaning.`)) {
      onCheckoutGuest(resv.id, paymentMethod);
      alert('Checkout completed. Room released to Cleaning Queue.');
    }
  };

  // CSV Report file generator to fulfill downloadable needs on PC / Web
  const triggerDownloadCSVReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Invoice ID,Guest Name,Room ID,Total Balance,Status,Payment Method,Invoice Date\n";
    
    bills.forEach(bill => {
      csvContent += `${bill.id},"${bill.guestName}",${bill.roomId},${bill.total},${bill.status},${bill.paymentMethod || 'Unsettled'},${bill.invoiceDate}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `hotel_billing_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="billing-ledger-component" className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-bold tracking-tight text-slate-900">Billing & Desk Invoices</h1>
          <p className="text-slate-500 text-sm">Add custom service charges, print active client statements, and finalize checkouts smoothly.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={triggerDownloadCSVReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-3xs cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Download Billing Excel (PC)
          </button>
          
          <button
            onClick={onRefresh}
            className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer shadow-3xs"
            title="Reload Bills"
          >
            <RefreshCw className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Active guest ledger picker list */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4 h-fit">
          <div className="pb-2 border-b border-slate-50">
            <h3 className="text-sm font-bold text-slate-800">1. Select Active Guest Account</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Choose an active checked-in guest to view individual ledger charges.</p>
          </div>

          <div className="space-y-2">
            {checkedInReservations.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs italic">
                No active checked-in guests are registered right now. Try check-in walkins.
              </div>
            ) : (
              checkedInReservations.map((res) => {
                const associatedBill = bills.find(b => b.reservationId === res.id);
                const roomObj = rooms.find(r => r.id === res.roomId);
                const isSelected = selectedBillId === res.id || selectedBillId === associatedBill?.id;

                return (
                  <button
                    key={res.id}
                    onClick={() => setSelectedBillId(associatedBill?.id || res.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs cursor-pointer block ${isSelected ? 'border-indigo-650 bg-indigo-50/45 ring-1 ring-indigo-500/30' : 'border-slate-100 bg-white hover:bg-slate-50/50'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 font-sans block truncate">{res.guestName}</span>
                      <span className="font-mono text-3xs text-slate-500 bg-slate-100 px-1 py-0.5 rounded font-bold">
                        ROOM {roomObj?.number || 'N/A'}
                      </span>
                    </div>

                    <div className="mt-2 text-2xs text-slate-400 font-serif">
                      Checked-In on: {res.checkInDate} &bull; Bill #{associatedBill?.id.substring(5, 12)}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-100/50 pt-2 flex-shrink-0">
                      <span className="text-xs font-mono font-bold text-slate-800">
                        Total Balance: ${associatedBill ? associatedBill.total : res.totalPrice}
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${associatedBill?.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {associatedBill ? associatedBill.status : 'Pending'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center / Right Columns: Individual Ledger detail panel */}
        <div id="active-invoice-panel" className="lg:col-span-2 space-y-6">
          {selectedBill ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between">
              
              {/* Receipt Header styling */}
              <div className="bg-slate-50 p-6 border-b border-slate-100 relative">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      Hotel Bill Statement
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 font-sans">{selectedBill.guestName}</h2>
                    <p className="text-2xs text-slate-400 font-mono">Invoice reference: {selectedBill.id}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-2xs text-slate-400 block uppercase font-medium">Boutique Room</span>
                    <span className="text-xl font-mono font-bold text-indigo-700">No. {rooms.find(r => r.id === selectedBill.roomId)?.number || 'N/A'}</span>
                    <span className="block text-4xs text-slate-400">Status: <span className="text-amber-600 font-bold font-mono">{selectedBill.status}</span></span>
                  </div>
                </div>
              </div>

              {/* Line items list */}
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase pb-2 border-b border-slate-100">
                  <span>Charge Description / Category</span>
                  <span className="text-right">Transaction Total</span>
                </div>

                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                  {selectedBill.items.map((item: BillingItem) => {
                    let catColor = 'bg-slate-100 text-slate-600';
                    if (item.category === 'Room') catColor = 'bg-indigo-50 text-indigo-700';
                    if (item.category === 'Room Service') catColor = 'bg-orange-50 text-orange-700';
                    if (item.category === 'Spa') catColor = 'bg-purple-50 text-purple-700';
                    if (item.category === 'Minibar') catColor = 'bg-sky-50 text-sky-700';

                    return (
                      <div key={item.id} className="flex justify-between items-center text-xs hover:bg-slate-50/40 p-1.5 rounded-lg border border-transparent hover:border-slate-50">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-800">{item.description}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono text-slate-400">{item.date}</span>
                            <span className={`px-1 rounded text-[8px] font-semibold uppercase ${catColor}`}>{item.category}</span>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-800">${item.amount}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Subtotals & Taxes calculation */}
                <div className="border-t border-slate-100 pt-3.5 space-y-1.5 text-xs text-right max-w-xs ml-auto">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-mono">${selectedBill.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Tax (8% state service surcharge):</span>
                    <span className="font-mono">${selectedBill.tax}</span>
                  </div>
                  <div className="flex justify-between text-[15px] font-sans font-extrabold text-slate-900 border-t border-slate-100 pt-2 block">
                    <span>Invoice Total:</span>
                    <span className="font-mono text-emerald-600">${selectedBill.total}</span>
                  </div>
                </div>
              </div>

              {/* Operations Footer (Charge add and Settle) */}
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                
                {/* Append charge modal toggle trigger */}
                <div className="relative">
                  <button
                    onClick={() => setShowChargeForm(!showChargeForm)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-805 bg-white border border-slate-200 rounded-lg shadow-3xs cursor-pointer hover:bg-slate-5"
                  >
                    <Plus className="w-4 h-4 text-emerald-600" />
                    {showChargeForm ? 'Hide Charge Field' : 'Add Instant Sinking Charge'}
                  </button>

                  {showChargeForm && (
                    <form onSubmit={handleInsertExtraCharge} className="absolute left-0 bottom-full mb-2 bg-white p-4 rounded-xl border border-slate-250 shadow-md w-[280px] space-y-3 z-10 text-left">
                      <span className="block text-2xs font-bold text-slate-800">Assign Sinking Service Charge</span>
                      
                      <div className="space-y-2">
                        <div>
                          <label className="block text-4xs font-bold text-slate-400 uppercase">Sector</label>
                          <select
                            value={chargeCategory}
                            onChange={(e) => setChargeCategory(e.target.value as ChargeCategory)}
                            className="w-full text-xs border border-slate-200 rounded-lg p-1.5 outline-none bg-white"
                          >
                            <option value="Room Service">Room Service Pizza/Drinks</option>
                            <option value="Spa">Boutique Spa Packages</option>
                            <option value="Minibar">Minibar Consumption</option>
                            <option value="Other">Other Ancillary</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-4xs font-bold text-slate-400 uppercase">Description</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Lavender Spa massage bundle"
                            value={chargeDescription}
                            onChange={(e) => setChargeDescription(e.target.value)}
                            className="w-full text-xs border border-slate-200 p-1.5 focus:ring-1 focus:ring-indigo-400 outline-none rounded-lg"
                          />
                        </div>

                        <div>
                          <label className="block text-4xs font-bold text-slate-400 uppercase">Charge Rate ($)</label>
                          <input
                            type="number"
                            min="1"
                            value={chargeAmount}
                            onChange={(e) => setChargeAmount(Number(e.target.value))}
                            className="w-full text-xs border border-slate-200 p-1.5 outline-none rounded-lg"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 text-white text-[11px] font-bold py-1.5 rounded-lg hover:bg-emerald-500 cursor-pointer text-center"
                      >
                        Commit Charge Settle &rarr;
                      </button>
                    </form>
                  )}
                </div>

                {/* Settle Payment / Checkout area */}
                <div className="flex flex-wrap items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-150">
                  <div className="text-left">
                    <label className="block text-[9px] text-slate-400 uppercase tracking-widest font-bold">Checkout settlement</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="text-xs text-slate-705 font-semibold bg-transparent outline-none cursor-pointer"
                    >
                      <option value="Card">Pay by Credit/Debit Card</option>
                      <option value="Cash">Cash On Desk</option>
                      <option value="Bank Transfer">Bank Wire Settle</option>
                    </select>
                  </div>

                  <button
                    onClick={executeSettleAndCheckout}
                    className="px-4.5 py-2.5 bg-indigo-650 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer shadow-3xs flex items-center gap-1 transition-all"
                  >
                    Confirm Settle &amp; Vacate Card &rarr;
                  </button>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-slate-50 p-12 text-center rounded-xl border border-slate-100 text-slate-400 text-xs">
              <Receipt className="w-10 h-10 mx-auto text-slate-300 animate-pulse mb-3" />
              <span>Select an active checked-in guest on the left ledger menu to inspect or checkout.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
