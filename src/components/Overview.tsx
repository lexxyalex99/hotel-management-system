/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Building2, 
  Users, 
  DollarSign, 
  Percent, 
  Clock, 
  Sparkles,
  ClipboardList,
  AlertTriangle,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { SystemStats, ActivityLog } from '../types';

interface OverviewProps {
  stats: SystemStats;
  logs: ActivityLog[];
  onNavigate: (tab: string) => void;
  onRefresh: () => void;
}

export function Overview({ stats, logs, onNavigate, onRefresh }: OverviewProps) {
  const latestLogs = logs.slice(0, 10);

  return (
    <div id="overview-component" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-bold tracking-tight text-slate-900">
            Hotel Dashboard
          </h1>
          <p className="text-slate-500 text-sm">
            Real-time occupancy status, automated desk counters, and financial summaries.
          </p>
        </div>
        
        <button
          onClick={onRefresh}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all shadow-xs cursor-pointer"
        >
          <Clock className="w-4 h-4 text-slate-500 animate-pulse" />
          Force Sync Live Status
        </button>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-emerald-500 bg-emerald-50/50 rounded-bl-xl">
            <Percent className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Occupancy Rate</p>
          <p className="text-2xl font-bold font-mono text-slate-800 mt-2">{stats.occupancyRate}%</p>
          <div className="mt-3 text-xs text-slate-400">
            {stats.occupiedRoomsCount} occupied, {stats.availableRoomsCount} vacant
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-indigo-500 bg-indigo-50/50 rounded-bl-xl">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Active Guests</p>
          <p className="text-2xl font-bold font-mono text-slate-800 mt-2">{stats.totalGuestsToday}</p>
          <div className="mt-3 text-xs text-indigo-600 font-semibold flex items-center gap-1 cursor-pointer hover:underline" onClick={() => onNavigate('checkin')}>
            Manage Checked-In Profiles &rarr;
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-sky-500 bg-sky-50/50 rounded-bl-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Today's Revenue</p>
          <p className="text-2xl font-bold font-mono text-emerald-600 mt-2">${stats.todayRevenue}</p>
          <div className="mt-3 text-xs text-slate-400">
            Current checked-out settle totals
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-amber-500 bg-amber-50/50 rounded-bl-xl">
            <ClipboardList className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Cleaning Queue</p>
          <p className="text-2xl font-bold font-mono text-amber-600 mt-2">{stats.cleaningRoomsCount}</p>
          <div className="mt-3 text-xs text-amber-700 font-semibold flex items-center gap-1 cursor-pointer hover:underline" onClick={() => onNavigate('rooms')}>
            Review Housekeeping Tasks &rarr;
          </div>
        </div>
      </div>

      {/* Two-Column Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Operations and AI Assistant Prompter */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-xl p-6 shadow-md border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 translate-x-10 -translate-y-10 w-40 h-40 bg-indigo-500 rounded-full blur-3xl opacity-30"></div>
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-4 h-4" />
              Empowered by Aura Assistant
            </div>
            <h2 className="text-lg font-bold mt-2">Automate Guest Inbound Allocation and Services</h2>
            <p className="text-indigo-100/80 text-sm mt-1 max-w-xl">
              Tackle peak check-in queues instantly. Let our high-performance scoring heuristic find standard or deluxe vacancy combinations aligned perfectly to guest specifications, generating print-ready greeting cards using intelligent language models!
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => onNavigate('checkin')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
              >
                Inbound Automated Walk-in
              </button>
              <button
                onClick={() => onNavigate('assistant')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 text-xs font-semibold rounded-lg border border-slate-700 transition-all cursor-pointer"
              >
                Launch Copilot Chat
              </button>
            </div>
          </div>

          {/* Quick Real-Time Room Stat Widget */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-slate-930 flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-indigo-600" />
              Real-time Availability Status Monitor
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100/50">
                <span className="block text-xs text-emerald-800 font-medium font-sans">Available & Ready</span>
                <span className="block text-xl font-bold font-mono text-emerald-700 mt-1">{stats.availableRoomsCount}</span>
              </div>
              <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100/50">
                <span className="block text-xs text-indigo-800 font-medium font-sans">Occupied / Checked-In</span>
                <span className="block text-xl font-bold font-mono text-indigo-700 mt-1">{stats.occupiedRoomsCount}</span>
              </div>
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-100/50">
                <span className="block text-xs text-amber-800 font-medium font-sans">Awaiting cleaning</span>
                <span className="block text-xl font-bold font-mono text-amber-700 mt-1">{stats.cleaningRoomsCount}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="block text-xs text-slate-600 font-semibold font-sans">Total hotel capacity</span>
                <span className="block text-xl font-bold font-mono text-slate-800 mt-1">
                  {stats.availableRoomsCount + stats.occupiedRoomsCount + stats.cleaningRoomsCount + (stats.occupiedRoomsCount > 1 ? 1 : 0)} rooms
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-4">
              <span className="text-xs text-slate-500">
                Want to update a clean room status or toggle room maintenance blocks?
              </span>
              <button 
                onClick={() => onNavigate('rooms')}
                className="text-xs hover:text-indigo-600 text-indigo-500 font-medium hover:underline flex items-center gap-1 cursor-pointer"
              >
                Go to Rooms Grid &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* Real-Time Live Logs Section */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col h-full max-h-[440px]">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-55 flex-shrink-0">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-indigo-600" />
              Live Activity Audit Log
            </h3>
            <span className="text-2xs bg-indigo-100 text-indigo-800 font-mono font-bold px-1.5 py-0.5 rounded-full">
              REAL-TIME
            </span>
          </div>

          <div className="space-y-3.5 overflow-y-auto pr-1 flex-grow">
            {latestLogs.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                No hotel actions logged yet.
              </div>
            ) : (
              latestLogs.map((log) => {
                let badgeClass = 'text-slate-600 bg-slate-50';
                if (log.type === 'CheckIn') badgeClass = 'text-emerald-700 bg-emerald-50 border-emerald-100';
                if (log.type === 'CheckOut') badgeClass = 'text-blue-700 bg-blue-50 border-blue-100';
                if (log.type === 'RoomStatusChange') badgeClass = 'text-amber-700 bg-amber-50 border-amber-100';
                if (log.type === 'BillingUpdate') badgeClass = 'text-purple-700 bg-purple-50 border-purple-100';
                if (log.type === 'AI_Interaction') badgeClass = 'text-indigo-700 bg-indigo-50 border-indigo-100';

                return (
                  <div key={log.id} className="p-2.5 rounded-lg border border-slate-50 hover:bg-slate-50/55 transition-colors text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-1.5 py-0.5 text-3xs font-bold rounded border ${badgeClass}`}>
                        {log.type}
                      </span>
                      <span className="text-4xs text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-700 text-xs leading-relaxed font-sans">{log.message}</p>
                    <div className="text-4xs text-slate-400 font-medium">
                      Triggered by: <span className="text-slate-600">{log.user}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
