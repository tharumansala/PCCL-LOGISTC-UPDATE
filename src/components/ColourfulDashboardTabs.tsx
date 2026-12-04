import React from 'react';
import {
  LayoutDashboard,
  PieChart,
  Database,
  ArrowUpFromLine,
  ArrowDownToLine,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  CalendarClock,
} from 'lucide-react';
import { SheetTabId } from './SheetTabs';
import { AttachedSunsetLogisticsArtwork } from './AttachedSunsetLogisticsArtwork';

interface ColourfulDashboardTabsProps {
  activeTab: SheetTabId;
  onTabChange: (tab: SheetTabId) => void;
  importCount: number;
  exportCount: number;
  tenderCount: number;
  activeTenderCount?: number;
  upcomingCount?: number;
}

export const ColourfulDashboardTabs: React.FC<ColourfulDashboardTabsProps> = ({
  activeTab,
  onTabChange,
  importCount,
  exportCount,
  tenderCount,
  activeTenderCount,
  upcomingCount,
}) => {
  const tabs = [
    {
      id: 'main-dashboard' as SheetTabId,
      sheetNumber: 'Sheet 1',
      title: 'Main Dashboard',
      description: 'Single-tender reconciliation, packaging ratios & PDF generator',
      icon: LayoutDashboard,
      badge: 'Active Hub',
      colorName: 'blue',
      // Sapphire Blue Card Accents & Glow
      borderDefault: 'border-blue-400/50 hover:border-blue-300',
      borderActive:
        'border-blue-300 ring-2 ring-blue-400/80 shadow-[0_0_35px_rgba(59,130,246,0.55)]',
      glowHover: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.45)]',
      iconBg: 'bg-blue-600/40 text-blue-200 border border-blue-400/50 shadow-inner',
      tagBadge: 'bg-blue-600/30 text-blue-100 border-blue-400/50',
      highlightBar: 'bg-gradient-to-r from-blue-500 to-indigo-500',
      accentGlow: 'bg-blue-500/15',
    },
    {
      id: 'all-tender-summary' as SheetTabId,
      sheetNumber: 'Sheet 2',
      title: 'All Tender Summary',
      description: 'Fleet progress overview with live interactive status charts',
      icon: PieChart,
      badge: `${activeTenderCount !== undefined ? activeTenderCount : tenderCount} Active`,
      colorName: 'emerald',
      // Emerald Green Card Accents & Glow
      borderDefault: 'border-emerald-400/50 hover:border-emerald-300',
      borderActive:
        'border-emerald-300 ring-2 ring-emerald-400/80 shadow-[0_0_35px_rgba(16,185,129,0.55)]',
      glowHover: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.45)]',
      iconBg: 'bg-emerald-600/40 text-emerald-200 border border-emerald-400/50 shadow-inner',
      tagBadge: 'bg-emerald-600/30 text-emerald-100 border-emerald-400/50',
      highlightBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
      accentGlow: 'bg-emerald-500/15',
    },
    {
      id: 'data-export-import' as SheetTabId,
      sheetNumber: 'Sheet 3',
      title: 'Data for Export Import',
      description: 'Master registry for tenders, LC dates, vessels & suppliers',
      icon: Database,
      badge: `${tenderCount} Tenders`,
      colorName: 'purple',
      // Royal Purple Card Accents & Glow
      borderDefault: 'border-purple-400/50 hover:border-purple-300',
      borderActive:
        'border-purple-300 ring-2 ring-purple-400/80 shadow-[0_0_35px_rgba(168,85,247,0.55)]',
      glowHover: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.45)]',
      iconBg: 'bg-purple-600/40 text-purple-200 border border-purple-400/50 shadow-inner',
      tagBadge: 'bg-purple-600/30 text-purple-100 border-purple-400/50',
      highlightBar: 'bg-gradient-to-r from-purple-500 to-pink-500',
      accentGlow: 'bg-purple-500/15',
    },
    {
      id: 'export-data' as SheetTabId,
      sheetNumber: 'Sheet 4',
      title: 'Export Data sheet',
      description: 'Empty cylinder dispatches, customs payments & records',
      icon: ArrowUpFromLine,
      badge: `${exportCount} Exports`,
      colorName: 'amber',
      // Warm Amber Card Accents & Glow
      borderDefault: 'border-amber-400/50 hover:border-amber-300',
      borderActive:
        'border-amber-300 ring-2 ring-amber-400/80 shadow-[0_0_35px_rgba(245,158,11,0.55)]',
      glowHover: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.45)]',
      iconBg: 'bg-amber-600/40 text-amber-200 border border-amber-400/50 shadow-inner',
      tagBadge: 'bg-amber-600/30 text-amber-100 border-amber-400/50',
      highlightBar: 'bg-gradient-to-r from-amber-500 to-orange-500',
      accentGlow: 'bg-amber-500/15',
    },
    {
      id: 'import-data' as SheetTabId,
      sheetNumber: 'Sheet 5',
      title: 'Import Data sheet',
      description: 'Chlorine arrivals, shipping guarantees & 30-day doc tracking',
      icon: ArrowDownToLine,
      badge: `${importCount} Imports`,
      colorName: 'cyan',
      // Ocean Cyan Card Accents & Glow
      borderDefault: 'border-cyan-400/50 hover:border-cyan-300',
      borderActive:
        'border-cyan-300 ring-2 ring-cyan-400/80 shadow-[0_0_35px_rgba(6,182,212,0.55)]',
      glowHover: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.45)]',
      iconBg: 'bg-cyan-600/40 text-cyan-200 border border-cyan-400/50 shadow-inner',
      tagBadge: 'bg-cyan-600/30 text-cyan-100 border-cyan-400/50',
      highlightBar: 'bg-gradient-to-r from-cyan-500 to-sky-500',
      accentGlow: 'bg-cyan-500/15',
    },
    {
      id: 'upcoming-shipments' as SheetTabId,
      sheetNumber: 'Sheet 6',
      title: 'Upcoming Shipments',
      description: 'Pending chlorine arrivals, cylinder returns & delivery pipeline',
      icon: CalendarClock,
      badge: `${upcomingCount ?? 0} Active`,
      colorName: 'indigo',
      // Royal Indigo Card Accents & Glow
      borderDefault: 'border-indigo-400/50 hover:border-indigo-300',
      borderActive:
        'border-indigo-300 ring-2 ring-indigo-400/80 shadow-[0_0_35px_rgba(99,102,241,0.55)]',
      glowHover: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.45)]',
      iconBg: 'bg-indigo-600/40 text-indigo-200 border border-indigo-400/50 shadow-inner',
      tagBadge: 'bg-indigo-600/30 text-indigo-100 border-indigo-400/50',
      highlightBar: 'bg-gradient-to-r from-indigo-500 to-violet-500',
      accentGlow: 'bg-indigo-500/15',
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Interactive Navigation Cards with Attached Image Background */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-4 w-full">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              type="button"
              className={`group relative text-left rounded-2xl p-5 sm:p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden border min-h-[225px] sm:min-h-[245px] shadow-xl hover:-translate-y-1.5 ${
                isActive ? tab.borderActive : `${tab.borderDefault} ${tab.glowHover}`
              }`}
            >
              {/* Card Background: Attached Image with Center-Aligned Natural Cropping & Cover */}
              <div
                className="absolute inset-0 z-0 overflow-hidden rounded-2xl pointer-events-none select-none"
                style={{
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              >
                {/* 1. Attached Photographic Asset Layer */}
                <img
                  src="/Global Logistics at Sunset.png"
                  alt="Global Logistics at Sunset"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  style={{
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }}
                  onError={(e) => {
                    // Hide failed image icon and seamlessly display inline vector artwork
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />

                {/* 2. Reliable High-Fidelity Vector Artwork Layer matching the attached picture */}
                <div className="absolute inset-0 w-full h-full -z-10 transition-transform duration-500 ease-out group-hover:scale-105">
                  <AttachedSunsetLogisticsArtwork />
                </div>

                {/* 3. Subtle Dark Transparent Overlay / Gradient for Pristine Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/94 via-slate-950/72 to-slate-950/45 group-hover:from-slate-950/90 group-hover:via-slate-950/65 transition-colors duration-300" />
              </div>

              {/* Backlight Color Glow Aura on Hover */}
              <div
                className={`absolute inset-0 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-1 ${tab.accentGlow}`}
              />

              {/* Top Accent Strip in Sheet Color */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 transition-opacity duration-300 z-10 ${
                  isActive
                    ? `opacity-100 ${tab.highlightBar}`
                    : 'opacity-60 group-hover:opacity-100 ' + tab.highlightBar
                }`}
              />

              {/* Card Header: Sheet Index Tag & Live Record Counter Badge */}
              <div className="flex items-center justify-between mb-3 w-full relative z-10">
                <span
                  className={`text-[11px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md border backdrop-blur-md shadow-xs ${tab.tagBadge}`}
                >
                  {tab.sheetNumber}
                </span>

                <span className="text-xs font-mono font-semibold text-slate-100 bg-black/65 px-2.5 py-1 rounded-md border border-white/20 backdrop-blur-md shadow-xs">
                  {tab.badge}
                </span>
              </div>

              {/* Icon & Exact Sheet Title */}
              <div className="my-auto py-2 relative z-10">
                <div className="flex items-center gap-3 mb-2.5">
                  <div
                    className={`p-2.5 rounded-xl transition-all duration-300 group-hover:scale-110 shrink-0 backdrop-blur-md ${tab.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base sm:text-lg leading-tight tracking-tight text-white group-hover:text-amber-200 transition-colors drop-shadow-md">
                    {tab.title}
                  </h3>
                </div>

                <p className="text-xs text-slate-200/90 leading-relaxed font-normal drop-shadow-xs">
                  {tab.description}
                </p>
              </div>

              {/* Footer indicator: Clear clickable affordance */}
              <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-slate-200 group-hover:text-white font-medium relative z-10">
                <span className="flex items-center gap-1.5">
                  {isActive ? (
                    <span className="flex items-center gap-1.5 text-emerald-400 font-semibold drop-shadow-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      Active Sheet
                    </span>
                  ) : (
                    <span className="group-hover:underline flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-300 opacity-80 group-hover:opacity-100" />
                      Open Sheet
                    </span>
                  )}
                </span>
                <ChevronRight
                  className={`w-4 h-4 transition-transform duration-300 ${
                    isActive
                      ? 'text-emerald-400'
                      : 'group-hover:translate-x-1.5 text-slate-200 group-hover:text-white'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
