/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  DoorOpen, 
  Smile, 
  Receipt, 
  Sparkles, 
  Database, 
  Download, 
  Upload, 
  HelpCircle,
  Menu,
  X,
  RefreshCw,
  PhoneCall,
  Key,
  Lock,
  Mail,
  ExternalLink,
  Utensils,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Room, Guest, Reservation, Bill, ActivityLog, SystemStats, RoomStatus, ChargeCategory, PaymentMethod } from './types';
import { Overview } from './components/Overview';
import { RoomsGrid } from './components/RoomsGrid';
import { CheckInForm } from './components/CheckInForm';
import { BillingLedger } from './components/BillingLedger';
import { AICoPilot } from './components/AICoPilot';
import { HotelGalleryAndFood } from './components/HotelGalleryAndFood';

export default function App() {
  // Authentication & Clearance states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('hotel_desk_authenticated') === 'true';
  });
  const [authUsername, setAuthUsername] = useState('admin');
  const [authPassword, setAuthPassword] = useState('1234');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Forgot Password flows
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('alexalitsi9@gmail.com');
  const [recoveryResult, setRecoveryResult] = useState<any>(null);

  // Change Password flow
  const [isChangingPasswordMode, setIsChangingPasswordMode] = useState(false);
  const [changeCurrentPwd, setChangeCurrentPwd] = useState('');
  const [changeNewPwd, setChangeNewPwd] = useState('');
  const [changeStatus, setChangeStatus] = useState({ success: false, message: '', error: '' });

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // States fetched from Server
  const [stats, setStats] = useState<SystemStats>({
    occupancyRate: 0,
    availableRoomsCount: 0,
    occupiedRoomsCount: 0,
    cleaningRoomsCount: 0,
    totalGuestsToday: 0,
    todayRevenue: 0,
    monthlyRevenue: 0
  });

  const [rooms, setRooms] = useState<Room[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [systemError, setSystemError] = useState('');

  // Submit Login handler
  const handleExecuteLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername.trim(), password: authPassword.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('hotel_desk_authenticated', 'true');
        localStorage.setItem('hotel_desk_username', authUsername.trim());
        setIsAuthenticated(true);
        // Dispatch instant poll to avoid blank page
        fetchAllServerState();
      } else {
        setAuthError(data.error || 'Incorrect username or secure PIN password.');
      }
    } catch (err: any) {
      setAuthError('Error communicating with authentication desk.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Dispatch Forgot Password handler
  const handleExecuteRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/forget-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRecoveryResult(data);
      } else {
        setAuthError(data.error || 'Error resolving recovery clearance.');
      }
    } catch (err: any) {
      setAuthError('Connection error resolving credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Alter Supervisor Desk PIN status handler
  const handleExecuteChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeStatus({ success: false, message: '', error: '' });
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: changeCurrentPwd, newPassword: changeNewPwd })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setChangeStatus({ 
          success: true, 
          message: 'Desk Passcode PIN changed successfully on server database. Make sure you use the new PIN for future session logins.', 
          error: '' 
        });
        setChangeCurrentPwd('');
        setChangeNewPwd('');
        // Sync log with server
        fetchAllServerState();
        setTimeout(() => {
          setIsChangingPasswordMode(false);
          setChangeStatus({ success: false, message: '', error: '' });
        }, 4000);
      } else {
        setChangeStatus({ success: false, message: '', error: data.error || 'Old password PIN verification issue.' });
      }
    } catch (err) {
      setChangeStatus({ success: false, message: '', error: 'Connection error changing workstation PIN.' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('hotel_desk_authenticated');
    localStorage.removeItem('hotel_desk_username');
    setIsAuthenticated(false);
    // Reset login forms
    setAuthUsername('admin');
    setAuthPassword('1234');
    setRecoveryResult(null);
    setIsForgotMode(false);
    setActiveTab('overview');
  };

  // Backup restore file state
  const [restoreUploading, setRestoreUploading] = useState(false);

  // Core Sync controller
  const fetchAllServerState = async () => {
    setIsSyncing(true);
    try {
      const [statsRes, roomsRes, guestsRes, reservationsRes, billsRes, logsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/rooms'),
        fetch('/api/guests'),
        fetch('/api/reservations'),
        fetch('/api/bills'),
        fetch('/api/logs')
      ]);

      const [statsData, roomsData, guestsData, reservationsData, billsData, logsData] = await Promise.all([
        statsRes.json(),
        roomsRes.json(),
        guestsRes.json(),
        reservationsRes.json(),
        billsRes.json(),
        logsRes.json()
      ]);

      setStats(statsData);
      setRooms(roomsData);
      setGuests(guestsData);
      setReservations(reservationsData);
      setBills(billsData);
      setLogs(logsData);
      setSystemError('');
    } catch (err: any) {
      console.error('Failed to sync state:', err);
      setSystemError('Connecting to remote hotel application...');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchAllServerState();
    // Poll stats every 30 seconds for live indicators across devices (phones, desks)
    const interval = setInterval(fetchAllServerState, 30000);
    return () => clearInterval(interval);
  }, []);

  // UPDATE ROOM STATUS ON SCREEN
  const handleUpdateRoomStatus = async (roomId: string, status: RoomStatus, notes?: string) => {
    try {
      const res = await fetch(`/api/rooms/${roomId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, remarks: notes })
      });
      if (res.ok) {
        fetchAllServerState();
      } else {
        const err = await res.json();
        alert('Status update declined: ' + err.error);
      }
    } catch (e: any) {
      alert('Connectivity error: ' + e.message);
    }
  };

  // ADD MANUALLY CREATED ROOM
  const handleAddNewManualRoom = async (newRoom: Room) => {
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRoom)
      });
      if (res.ok) {
        fetchAllServerState();
      } else {
        alert('Failed to register room.');
      }
    } catch (e: any) {
      alert('Error registering room: ' + e.message);
    }
  };

  // FAST AUTOMATED WALKIN AND SYSTEM ALLOCATION
  const handleCheckInWalkIn = async (payload: { guest: any; reservation: any; allocateAuto: boolean }) => {
    const res = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errorMsg = await res.json();
      throw new Error(errorMsg.error || 'Server rejected automation.');
    }
    const data = await res.json();
    fetchAllServerState();
    return data;
  };

  // ARRIVING PREBOOKED GUESTS INSTANT CHECKIN
  const handleTriggerCheckInExisting = async (reservationId: string) => {
    const res = await fetch(`/api/reservations/${reservationId}/checkin`, {
      method: 'POST'
    });
    if (!res.ok) {
      const errorMsg = await res.json();
      throw new Error(errorMsg.error || 'Check-in automation error.');
    }
    fetchAllServerState();
  };

  // EXTRA SERVICE CHARGES INSERTION
  const handleAddNewBillCharge = async (billId: string, payload: { description: string; amount: number; category: ChargeCategory }) => {
    try {
      const res = await fetch(`/api/bills/${billId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchAllServerState();
      } else {
        alert('Could not sync item charge.');
      }
    } catch (err: any) {
      alert('Error adding charge: ' + err.message);
    }
  };

  // SETTLE EXCLUSIVE BILL WITHOUT RELEASE
  const handlePayExclusiveBill = async (billId: string, paymentMethod: PaymentMethod) => {
    try {
      const res = await fetch(`/api/bills/${billId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod })
      });
      if (res.ok) {
        fetchAllServerState();
      } else {
        alert('Payment refused.');
      }
    } catch (err: any) {
      alert('Connection error: ' + err.message);
    }
  };

  // VACATE CHAMBER AND SET READY FOR HOUSEKEEPING
  const handleCheckoutAndVacate = async (reservationId: string, paymentMethod: PaymentMethod) => {
    try {
      const res = await fetch(`/api/reservations/${reservationId}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod })
      });
      if (res.ok) {
        fetchAllServerState();
      } else {
        alert('Could not checkout guest.');
      }
    } catch (e: any) {
      alert('Checkout network error: ' + e.message);
    }
  };

  // PC DOWNLOAD METHOD (Backup Entire DB JSON)
  const handleDownloadFullDatabaseBackup = () => {
    // We proxy download trigger directly to the server download endpoint
    const link = document.createElement("a");
    link.href = "/api/backup";
    link.setAttribute("download", `hotel_database_full_backup_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // RESTORE UPLOAD LOGIC
  const handleUploadDatabaseRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    setRestoreUploading(true);

    reader.onload = async (event) => {
      try {
        const parsedBackup = JSON.parse(event.target?.result as string);
        const res = await fetch('/api/backup/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsedBackup)
        });

        const status = await res.json();
        if (status.success) {
          alert('Success! System restore completed. DB tables reconstructed.');
          fetchAllServerState();
        } else {
          alert('Failed to restore: ' + (status.error || 'Unknown issue'));
        }
      } catch (err: any) {
        alert('Upload reading error: ' + err.message);
      } finally {
        setRestoreUploading(false);
      }
    };
    reader.readAsText(file);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 select-none font-sans relative overflow-hidden text-slate-100">
        
        {/* Ambient premium lights in background */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-lg bg-slate-900 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-6">
          
          {/* Brand Identity inside Login Panel */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex p-3 bg-indigo-600 text-white rounded-2xl mx-auto shadow-md">
              <Building2 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white mt-2">Lakeside Sanctuary</h1>
            <p className="text-xs text-slate-400">Reception Desk Concierge &amp; Hotel Management Gate</p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {!isForgotMode ? (
            /* STANDARD PORTAL ACCESS FORM */
            <form onSubmit={handleExecuteLogin} className="space-y-4">
              <div className="space-y-3">
                
                <div>
                  <label className="block text-4xs font-bold text-slate-405 uppercase tracking-widest leading-none mb-1.5">
                    Desk Operator Username
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. admin"
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      className="w-full p-2.5 pl-9 bg-slate-950/70 border border-slate-850/80 text-xs rounded-xl text-slate-200 outline-none focus:border-indigo-505"
                    />
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-4xs font-bold text-slate-405 uppercase tracking-widest leading-none">
                      Secured Access PIN (Password)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotMode(true);
                        setAuthError('');
                        setRecoveryResult(null);
                      }}
                      className="text-4xs text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer hover:underline"
                    >
                      Forgot Pin?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      placeholder="e.g. 1234"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full p-2.5 pl-9 bg-slate-950/70 border border-slate-855/80 text-xs rounded-xl text-slate-200 outline-none focus:border-indigo-505"
                    />
                    <Key className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  </div>
                </div>

              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                {authLoading ? 'Verifying Workstation Parameters...' : 'Connect Desk Port'}
              </button>

              {/* DEMO CRITICAL HINT CARD so they can test immediately */}
              <div className="p-3 bg-indigo-950/40 border border-indigo-900/40 rounded-xl space-y-1 text-center">
                <span className="block text-4xs font-extrabold text-indigo-400 uppercase tracking-widest leading-none">Default Reception Credentials</span>
                <span className="block text-3xs text-slate-300">
                  Username: <strong className="font-mono text-white">admin</strong> &nbsp;|&nbsp; PIN Passcode: <strong className="font-mono text-emerald-400">1234</strong>
                </span>
              </div>
            </form>
          ) : (
            /* SECURE CLEARANCE VERIFICATION / PASSWORD RECOVERY FORM */
            <div className="space-y-4">
              <div className="p-3.5 bg-indigo-950/25 border border-indigo-900/30 rounded-xl">
                <p className="text-3xs text-indigo-200/95 leading-relaxed">
                  Provide your registered coordinator/resort support email to verify clearance status and decrypt your current passcode secrets instantly in this sandbox workstation:
                </p>
              </div>

              {!recoveryResult ? (
                <form onSubmit={handleExecuteRecovery} className="space-y-4">
                  <div>
                    <label className="block text-4xs font-bold text-slate-405 uppercase tracking-widest leading-none mb-1.5">
                      Coordinator Personal Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="alexalitsi9@gmail.com"
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        className="w-full p-2.5 pl-9 bg-slate-950/70 border border-slate-850/80 text-xs rounded-xl text-slate-200 outline-none focus:border-indigo-550/80"
                      />
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsForgotMode(false)}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-350 font-bold text-2xs rounded-xl cursor-pointer"
                    >
                      Back to Login
                    </button>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-2xs rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {authLoading ? 'Verifying email...' : 'Trace & Send Code'}
                    </button>
                  </div>
                </form>
              ) : (
                /* INCREDIBLE RECOVERY NOTIFICATION CARD SIMULATING REAL DELIVERY AND DECRYPTION */
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      Passcode PIN Dispatched!
                    </div>
                    <p className="text-[11px] text-slate-350 leading-relaxed">
                      Lakeside security servers successfully simulated an SMTP dispatch to <strong className="text-white font-mono">{recoveryResult.recipient}</strong>. Secure credentials recovered:
                    </p>
                  </div>

                  {/* Mailbox Envelope Visual Layout */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-850/80 space-y-3 font-mono text-3xs text-slate-300 select-text">
                    <div className="pb-2 border-b border-slate-850/60 text-[10px] space-y-0.5 text-slate-400">
                      <div><span className="text-slate-505">From:</span> security@lakeside-resort.com</div>
                      <div><span className="text-slate-505">To:</span> {recoveryResult.recipient}</div>
                      <div><span className="text-slate-505">Subject:</span> PIN Access Recovery Dispatch</div>
                    </div>
                    <div className="text-[10px] text-indigo-100 leading-normal whitespace-pre-wrap font-sans bg-indigo-950/20 p-2.5 rounded border border-indigo-900/40">
                      We have recovered your credentials from the secure database region. Here are your access coordinates:
                      <div className="mt-2 text-center text-xs">
                        Username: <span className="font-mono text-white text-sm font-bold bg-slate-900 px-2 py-0.5 rounded">admin</span> <br/>
                        Active Passcode PIN: <span className="font-mono text-emerald-400 text-sm font-bold bg-slate-900 px-2 py-0.5 rounded">{recoveryResult.decryptedCredentials?.activePin}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (recoveryResult.decryptedCredentials) {
                        setAuthUsername(recoveryResult.decryptedCredentials.username);
                        setAuthPassword(recoveryResult.decryptedCredentials.activePin);
                      }
                      setRecoveryResult(null);
                      setIsForgotMode(false);
                    }}
                    className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Load Credentials &amp; Auto-Fill
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Global Support and Details footer card */}
        <div className="mt-8 text-center space-y-1 z-10 text-slate-500 text-3xs">
          <p>© Lakeside Sanctuary Resort. Built to operate seamlessly over Web, Mobile Phones, and Desktop PCs.</p>
          <p>Support Dial: alexalitsi9@gmail.com | WhatsApp Dispatch: 0715261271</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none antialiased text-slate-900 pb-12 print:bg-white print:pb-0">
      
      {/* Top sticky brand header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-4 py-3.5 flex items-center justify-between shadow-xs print:hidden">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="p-2 -ml-2 text-slate-600 hover:text-slate-905 md:hidden focus:outline-none cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 block tracking-wider leading-none">HOTEL PLATFORM</span>
              <h1 className="text-sm font-extrabold text-slate-900 tracking-tight font-sans">Lakeside Sanctuary</h1>
            </div>
          </div>
        </div>

        {/* Sync Status / Device compatibility notice wrapper */}
        <div className="flex items-center gap-3">
          
          <button
            onClick={() => {
              setChangeCurrentPwd('');
              setChangeNewPwd('');
              setChangeStatus({ success: false, message: '', error: '' });
              setIsChangingPasswordMode(true);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-3xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg border border-slate-200 transition-colors cursor-pointer"
            title="Change active login passcode PIN"
          >
            <Key className="w-3.5 h-3.5 text-slate-500" />
            Change PIN
          </button>

          <button
            onClick={handleLogout}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-3xs font-extrabold bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 rounded-lg border border-rose-200 transition-colors cursor-pointer"
            title="Logout from desk operator session"
          >
            Sign out
          </button>

          {systemError ? (
            <span className="text-2xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 flex items-center gap-1.5 animate-pulse">
              <Database className="w-3.5 h-3.5" />
              {systemError}
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-3xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              Connected
            </span>
          )}

          <button 
            type="button" 
            onClick={fetchAllServerState} 
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            title="Force refresh index parameters"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* CHANGE PIN MODAL OVERLAY */}
      {isChangingPasswordMode && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl p-6 w-full max-w-sm space-y-4 relative animate-fade-in text-slate-900">
            <button
              onClick={() => {
                setIsChangingPasswordMode(false);
                setChangeStatus({ success: false, message: '', error: '' });
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Key className="w-4.5 h-4.5 text-indigo-650" />
                Change Workstation Passcode PIN
              </h3>
              <p className="text-xs text-slate-400">Modify the administrative security passcode PIN stored on the resort back-end.</p>
            </div>

            {changeStatus.error && (
              <div className="p-2.5 bg-rose-50 text-rose-700 text-xs border border-rose-100 rounded-lg flex items-center gap-1.5 font-bold animate-pulse">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                {changeStatus.error}
              </div>
            )}

            {changeStatus.message && (
              <div className="p-2.5 bg-emerald-50 text-emerald-850 text-xs border border-emerald-100 rounded-lg flex items-center gap-1.5 font-bold leading-normal">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                {changeStatus.message}
              </div>
            )}

            <form onSubmit={handleExecuteChangePassword} className="space-y-3 pt-1">
              <div>
                <label className="block text-3xs font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                  Current Password PIN
                </label>
                <input
                  type="password"
                  required
                  placeholder="e.g. 1234"
                  value={changeCurrentPwd}
                  onChange={(e) => setChangeCurrentPwd(e.target.value)}
                  className="w-full text-xs border border-slate-200 bg-white p-2 outline-none rounded-lg"
                />
              </div>

              <div>
                <label className="block text-3xs font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                  New Password PIN
                </label>
                <input
                  type="password"
                  required
                  placeholder="e.g. 5678"
                  value={changeNewPwd}
                  onChange={(e) => setChangeNewPwd(e.target.value)}
                  className="w-full text-xs border border-slate-200 bg-white p-2 outline-none rounded-lg"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPasswordMode(false);
                    setChangeStatus({ success: false, message: '', error: '' });
                  }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold text-2xs rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-2xs rounded-lg cursor-pointer"
                >
                  Commit New PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main content grid view */}
      <div className="flex-grow flex max-w-7xl w-full mx-auto px-4 py-6 gap-6 items-start">
        
        {/* Navigation block: Left desktop menu */}
        <nav className="hidden md:flex flex-col gap-1 w-60 flex-shrink-0 bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm sticky top-24 print:hidden">
          <span className="text-4xs font-bold text-slate-400 uppercase tracking-widest pl-3 mb-2 block select-none">Navigation Panels</span>
          
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Overview Dashboard
          </button>

          <button
            onClick={() => setActiveTab('rooms')}
            className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${activeTab === 'rooms' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <DoorOpen className="w-4 h-4" />
            Rooms &amp; Housekeeping
          </button>

          <button
            onClick={() => setActiveTab('checkin')}
            className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${activeTab === 'checkin' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Smile className="w-4 h-4" />
            Check-In Desk (AI Match)
          </button>

          <button
            onClick={() => setActiveTab('billing')}
            className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${activeTab === 'billing' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Receipt className="w-4 h-4" />
            Billing & Invoices
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${activeTab === 'gallery' ? 'bg-indigo-600 text-white' : 'text-slate-605 hover:bg-slate-50'}`}
          >
            <Utensils className="w-4 h-4 text-emerald-600" />
            Sanctuary Tour &amp; Food Order
          </button>

          <span className="text-4xs font-bold text-slate-400 uppercase tracking-widest pl-3 mt-4 mb-2 block select-none font-sans">AI Guest Assistant</span>

          <button
            onClick={() => setActiveTab('assistant')}
            className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${activeTab === 'assistant' ? 'bg-indigo-600 text-white': 'text-indigo-650 hover:bg-indigo-50/50'}`}
          >
            <Sparkles className="w-4 h-4 text-indigo-505" />
            Aura Chat Pilot
          </button>

          <span className="text-4xs font-bold text-slate-400 uppercase tracking-widest pl-3 mt-4 mb-2 block select-none">Data Operations (PC)</span>
          
          <button
            onClick={handleDownloadFullDatabaseBackup}
            className="w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 transition-all cursor-pointer"
            title="Download full in-memory database to offline JSON on your computer"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Download DB to PC
          </button>

          <label className="w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl text-slate-600 hover:bg-sky-50 hover:text-sky-800 transition-all cursor-pointer select-none">
            <Upload className="w-4 h-4 text-sky-600" />
            <span>{restoreUploading ? 'Restoring DB...' : 'Restore DB from PC'}</span>
            <input 
              type="file" 
              accept=".json" 
              onChange={handleUploadDatabaseRestore} 
              className="hidden" 
            />
          </label>

          {/* BEAUTIFUL GUEST CONTACT ACCESSIBLE SUPPORT DRAWER */}
          <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 select-text">
            <span className="text-4xs font-bold text-slate-400 uppercase tracking-widest pl-3 block select-none">Direct Desk Call Support</span>
            <div className="p-3 bg-gradient-to-br from-indigo-50/50 to-emerald-50/30 rounded-xl space-y-2 border border-slate-100">
              <div className="flex items-center gap-2 text-3xs text-slate-600 font-medium">
                <Mail className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0 text-slate-400" />
                <a href="mailto:alexalitsi9@gmail.com" className="hover:underline hover:text-indigo-600 font-mono">alexalitsi9@gmail.com</a>
              </div>
              <div className="flex items-center gap-2 text-3xs text-slate-655 font-semibold">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <a href="https://wa.me/254715261271" target="_blank" rel="noreferrer" className="hover:underline text-slate-700 flex items-center gap-1 font-mono">
                  0715261271
                  <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                </a>
              </div>
              <div className="text-[10px] text-slate-400 pt-1 leading-normal select-none">
                Touch WhatsApp number to message support instantly from mobile devices or PC.
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile menu block */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-xs flex pt-16 print:hidden animate-fade-in">
            <div className="bg-white w-72 max-h-screen p-5 border-r border-slate-200 shadow-xl space-y-4 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <span className="text-4xs font-bold text-slate-400 uppercase tracking-widest pl-1 block">Menu Options</span>
                <div className="space-y-1">
                  <button
                    onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
                    className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Overview
                  </button>
                  <button
                    onClick={() => { setActiveTab('rooms'); setMobileMenuOpen(false); }}
                    className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${activeTab === 'rooms' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                  >
                    <DoorOpen className="w-4 h-4" />
                    Rooms Grid
                  </button>
                  <button
                    onClick={() => { setActiveTab('checkin'); setMobileMenuOpen(false); }}
                    className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${activeTab === 'checkin' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                  >
                    <Smile className="w-4 h-4" />
                    Check-In Form
                  </button>
                  <button
                    onClick={() => { setActiveTab('billing'); setMobileMenuOpen(false); }}
                    className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${activeTab === 'billing' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                  >
                    <Receipt className="w-4 h-4" />
                    Billing &amp; Settle
                  </button>
                  <button
                    onClick={() => { setActiveTab('gallery'); setMobileMenuOpen(false); }}
                    className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${activeTab === 'gallery' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                  >
                    <Utensils className="w-4 h-4" />
                    Sanctuary &amp; Food Guide
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={() => { setActiveTab('assistant'); setMobileMenuOpen(false); }}
                    className={`w-full inline-flex items-center gap-3.5 px-3 py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${activeTab === 'assistant' ? 'bg-indigo-600 text-white' : 'text-indigo-650'}`}
                  >
                    <Sparkles className="w-4 h-4" />
                    Aura Chat Co-Pilot
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsChangingPasswordMode(true);
                    }}
                    className="w-full inline-flex items-center gap-3.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
                  >
                    <Key className="w-4 h-4 text-slate-500" />
                    Change PIN
                  </button>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full inline-flex items-center gap-3.5 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-xl"
                  >
                    <Lock className="w-4 h-4 text-rose-500" />
                    Sign Out Desk
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-100/85 space-y-2 text-slate-600 text-[10px] select-text">
                  <div className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Contact Desk Support</div>
                  <div>Email: <a href="mailto:alexalitsi9@gmail.com" className="underline text-indigo-600">alexalitsi9@gmail.com</a></div>
                  <div>WhatsApp: <a href="https://wa.me/254715261271" className="underline text-emerald-700 font-bold font-mono">0715261271</a></div>
                </div>

              </div>

              {/* PC Backup file loader for mobile view to move files */}
              <div className="pt-4 border-t border-slate-150 space-y-2">
                <button
                  onClick={handleDownloadFullDatabaseBackup}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-2xs font-bold text-emerald-800 bg-emerald-50 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export DB Backup
                </button>
                <label className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-2xs font-bold text-sky-850 bg-sky-50 rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Import DB Backup
                  <input type="file" accept=".json" onChange={handleUploadDatabaseRestore} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Outer Layout Render Stage */}
        <main className="flex-grow max-w-full overflow-hidden">
          {loading ? (
            <div className="text-center py-20 text-slate-400 font-sans">
              <RefreshCw className="w-8 h-8 mx-auto animate-spin mb-3 text-slate-300" />
              <p className="text-xs font-semibold animate-pulse">Synchronizing boutique indices...</p>
            </div>
          ) : (
            <div className="transition-all animate-fade-in">
              {activeTab === 'overview' && (
                <Overview 
                  stats={stats} 
                  logs={logs} 
                  onNavigate={(tab) => { setActiveTab(tab); }} 
                  onRefresh={fetchAllServerState}
                />
              )}

              {activeTab === 'rooms' && (
                <RoomsGrid 
                  rooms={rooms} 
                  onUpdateStatus={handleUpdateRoomStatus} 
                  onAddRoom={handleAddNewManualRoom}
                />
              )}

              {activeTab === 'checkin' && (
                <CheckInForm 
                  rooms={rooms} 
                  reservations={reservations} 
                  onCheckInWalkIn={handleCheckInWalkIn} 
                  onTriggerCheckInExisting={handleTriggerCheckInExisting}
                  onRefetch={fetchAllServerState}
                />
              )}

              {activeTab === 'billing' && (
                <BillingLedger 
                  bills={bills} 
                  reservations={reservations} 
                  rooms={rooms} 
                  onAddCharge={handleAddNewBillCharge} 
                  onPayBill={handlePayExclusiveBill} 
                  onCheckoutGuest={handleCheckoutAndVacate}
                  onRefresh={fetchAllServerState}
                />
              )}

              {activeTab === 'gallery' && (
                <HotelGalleryAndFood
                  rooms={rooms}
                  reservations={reservations}
                  bills={bills}
                  onAddCharge={handleAddNewBillCharge}
                  onRefresh={fetchAllServerState}
                />
              )}

              {activeTab === 'assistant' && (
                <AICoPilot />
              )}
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
