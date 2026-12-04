import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCw,
  WifiOff,
  AlertCircle,
  Database,
  Radio,
  Server,
  RefreshCw,
  X,
  Layers,
} from 'lucide-react';
import { SyncStatus } from '../hooks/useCloudSync';

interface SyncStatusBadgeProps {
  status: SyncStatus;
  version: number;
  lastSyncedAt: Date | null;
  pendingCount: number;
  isSSEConnected: boolean;
  isOnline: boolean;
  syncError: string | null;
  onManualSync: () => void;
}

export const SyncStatusBadge: React.FC<SyncStatusBadgeProps> = ({
  status,
  version,
  lastSyncedAt,
  pendingCount,
  isSSEConnected,
  isOnline,
  syncError,
  onManualSync,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatTime = (d: Date | null) => {
    if (!d) return 'Not synced yet';
    try {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '';
    }
  };

  const renderBadgeContent = () => {
    if (!isOnline || status === 'offline') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <WifiOff className="w-3.5 h-3.5 text-amber-400" />
          <span>Offline {pendingCount > 0 ? `(${pendingCount} queued)` : ''}</span>
        </span>
      );
    }

    if (status === 'saving') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
          <RotateCw className="w-3.5 h-3.5 text-blue-400 animate-spin" />
          <span>Saving to Central DB...</span>
        </span>
      );
    }

    if (status === 'syncing') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
          <RotateCw className="w-3.5 h-3.5 text-blue-400 animate-spin" />
          <span>Syncing...</span>
        </span>
      );
    }

    if (status === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
          <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
          <span>Sync Error</span>
        </span>
      );
    }

    // Synced
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden sm:inline">Central DB Synced</span>
        <span className="sm:hidden">Synced</span>
        <span className="text-[10px] text-emerald-400/80 font-mono bg-emerald-950/60 px-1 py-0.2 rounded">
          v{version}
        </span>
      </span>
    );
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-full transition"
        title="Click to view database connection status and real-time synchronization diagnostics"
        aria-label="Database sync status"
      >
        {renderBadgeContent()}
      </button>

      {/* Diagnostics Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full shadow-2xl text-white overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Central Database & Sync Diagnostics</h3>
                  <p className="text-[11px] text-slate-400">PCCL Authoritative Cloud Storage</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Details */}
            <div className="p-5 space-y-3.5 text-xs">
              <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-800/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-slate-500" /> Storage Engine
                  </span>
                  <span className="font-semibold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Authoritative File DB
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-slate-500" /> Database Version
                  </span>
                  <span className="font-mono font-semibold text-white bg-slate-800 px-2 py-0.5 rounded">
                    Version #{version}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-slate-500" /> Real-Time Channel
                  </span>
                  <span className={isSSEConnected ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                    {isSSEConnected ? '● SSE Live Connected' : '○ Background Polling'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Last Database Confirmation</span>
                  <span className="text-slate-300 font-medium">{formatTime(lastSyncedAt)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Network State</span>
                  <span className={isOnline ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
                    {isOnline ? 'Online (Connected)' : 'Offline'}
                  </span>
                </div>

                {pendingCount > 0 && (
                  <div className="flex items-center justify-between bg-amber-950/40 border border-amber-800/50 p-2 rounded-lg">
                    <span className="text-amber-300 font-medium">Pending Offline Queue</span>
                    <span className="font-bold text-amber-200">{pendingCount} record(s)</span>
                  </div>
                )}

                {syncError && (
                  <div className="bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-lg text-rose-300 space-y-1">
                    <span className="font-semibold block text-rose-200">Last Error:</span>
                    <span className="font-mono text-[11px] block">{syncError}</span>
                  </div>
                )}
              </div>

              <div className="bg-blue-950/30 border border-blue-900/40 rounded-xl p-3 text-[11px] text-blue-300 leading-relaxed">
                <p>
                  <strong>Multi-Device Persistence:</strong> All tender registrations, import shipments, and export containers
                  are committed with atomic file transactions to the central server. Changes made on Web or Mobile are broadcast
                  instantly in real time to all active screens.
                </p>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => {
                  onManualSync();
                  setIsModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-xs transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Force Resync Now</span>
              </button>

              <button
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
