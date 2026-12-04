import React from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  PieChart,
  Database,
  ArrowUpFromLine,
  ArrowDownToLine,
  Layers,
  CalendarClock,
} from 'lucide-react';
import { SheetTabId } from './SheetTabs';

interface SubHeaderNavProps {
  activeTab: SheetTabId;
  onTabChange: (tab: SheetTabId) => void;
  importCount: number;
  exportCount: number;
  tenderCount: number;
  activeTenderCount?: number;
  upcomingCount?: number;
}

export const SubHeaderNav: React.FC<SubHeaderNavProps> = ({
  activeTab,
  onTabChange,
  importCount,
  exportCount,
  tenderCount,
  activeTenderCount,
  upcomingCount,
}) => {
  const sheetMeta: Record<
    SheetTabId,
    {
      title: string;
      number: string;
      color: string;
      icon: React.ElementType;
    }
  > = {
    'home': {
      title: 'Home',
      number: 'Home',
      color: 'blue',
      icon: LayoutDashboard,
    },
    'main-dashboard': {
      title: 'Main Dashboard',
      number: 'Sheet 1',
      color: 'blue',
      icon: LayoutDashboard,
    },
    'all-tender-summary': {
      title: 'All Tender Summary',
      number: 'Sheet 2',
      color: 'emerald',
      icon: PieChart,
    },
    'data-export-import': {
      title: 'Data for Export Import',
      number: 'Sheet 3',
      color: 'purple',
      icon: Database,
    },
    'export-data': {
      title: 'Export Data sheet',
      number: 'Sheet 4',
      color: 'amber',
      icon: ArrowUpFromLine,
    },
    'import-data': {
      title: 'Import Data sheet',
      number: 'Sheet 5',
      color: 'cyan',
      icon: ArrowDownToLine,
    },
    'upcoming-shipments': {
      title: 'Upcoming Shipments',
      number: 'Sheet 6',
      color: 'indigo',
      icon: CalendarClock,
    },
    'summary-alerts': {
      title: 'Summary & Alerts',
      number: 'Alerts',
      color: 'red',
      icon: Layers,
    },
  };

  const current = sheetMeta[activeTab] || sheetMeta['main-dashboard'];

  // All 6 core sheets for quick switching
  const tabs: { id: SheetTabId; label: string; number: string; icon: React.ElementType; count?: number }[] = [
    { id: 'main-dashboard', label: 'Main Dashboard', number: 'Sheet 1', icon: LayoutDashboard },
    { id: 'all-tender-summary', label: 'All Tender Summary', number: 'Sheet 2', icon: PieChart },
    { id: 'data-export-import', label: 'Data for Export Import', number: 'Sheet 3', icon: Database },
    { id: 'export-data', label: 'Export Data sheet', number: 'Sheet 4', icon: ArrowUpFromLine },
    { id: 'import-data', label: 'Import Data sheet', number: 'Sheet 5', icon: ArrowDownToLine },
    { id: 'upcoming-shipments', label: 'Upcoming Shipments', number: 'Sheet 6', icon: CalendarClock, count: upcomingCount },
  ];

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        {/* Left: Prominent Return to Home Page Button & Current Sheet Indicator */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => onTabChange('home')}
            type="button"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs tracking-wide shadow-sm hover:shadow transition-all cursor-pointer border border-blue-400/40"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home Page</span>
          </button>

          <div className="h-4 w-px bg-slate-700 hidden sm:block" />

          {/* Current Sheet Breadcrumb */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">{current.number}</span>
            <span className="text-slate-500">/</span>
            <span className="font-bold text-white tracking-tight flex items-center gap-1.5">
              {current.title}
            </span>
          </div>
        </div>

        {/* Right: Quick-Switch Sheet Navigation Pills */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 no-scrollbar">
          {tabs.map((tab) => {
            const isTabActive = activeTab === tab.id;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                type="button"
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isTabActive
                    ? 'bg-slate-800 text-white border border-slate-600 font-semibold shadow-xs'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5 opacity-70" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 text-[10px] font-mono bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
