import React from 'react';
import {
  Database,
  ArrowDownToLine,
  ArrowUpFromLine,
  LayoutDashboard,
  PieChart,
  CalendarClock,
  Home,
} from 'lucide-react';

export type SheetTabId =
  | 'home'
  | 'main-dashboard'
  | 'all-tender-summary'
  | 'data-export-import'
  | 'export-data'
  | 'import-data'
  | 'upcoming-shipments'
  | 'summary-alerts';

interface SheetTabsProps {
  activeTab: SheetTabId;
  onTabChange: (tab: SheetTabId) => void;
  importCount: number;
  exportCount: number;
  alertCount: number;
  tenderCount: number;
  activeTenderCount?: number;
  upcomingCount?: number;
}

export const SheetTabs: React.FC<SheetTabsProps> = ({
  activeTab,
  onTabChange,
  importCount,
  exportCount,
  alertCount,
  tenderCount,
  activeTenderCount,
  upcomingCount,
}) => {
  const tabs: {
    id: SheetTabId;
    sheetNumber: string;
    label: string;
    icon: React.ReactNode;
    count?: number;
    badgeVariant?: 'blue' | 'amber' | 'slate' | 'indigo';
  }[] = [
    {
      id: 'home',
      sheetNumber: 'Overview',
      label: 'Home Portal',
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'main-dashboard',
      sheetNumber: 'Sheet 1',
      label: 'Main Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'all-tender-summary',
      sheetNumber: 'Sheet 2',
      label: 'All Tender Summary',
      icon: <PieChart className="w-4 h-4" />,
      count: activeTenderCount !== undefined ? activeTenderCount : tenderCount,
      badgeVariant: 'blue',
    },
    {
      id: 'data-export-import',
      sheetNumber: 'Sheet 3',
      label: 'Data for Export Import',
      icon: <Database className="w-4 h-4" />,
      count: tenderCount,
      badgeVariant: 'slate',
    },
    {
      id: 'export-data',
      sheetNumber: 'Sheet 4',
      label: 'Export Data sheet',
      icon: <ArrowUpFromLine className="w-4 h-4" />,
      count: exportCount,
      badgeVariant: 'slate',
    },
    {
      id: 'import-data',
      sheetNumber: 'Sheet 5',
      label: 'Import Data sheet',
      icon: <ArrowDownToLine className="w-4 h-4" />,
      count: importCount,
      badgeVariant: 'blue',
    },
    {
      id: 'upcoming-shipments',
      sheetNumber: 'Sheet 6',
      label: 'Upcoming Shipments',
      icon: <CalendarClock className="w-4 h-4" />,
      count: upcomingCount,
      badgeVariant: 'indigo',
    },
  ];

  return (
    <div className="bg-slate-100 border-b border-slate-300 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto no-scrollbar">
        <nav className="flex space-x-1 py-1.5" aria-label="Sheets Tabs">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-t-md transition-all whitespace-nowrap border-b-2 cursor-pointer ${
                  isActive
                    ? 'bg-white text-blue-900 border-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 border-transparent'
                }`}
              >
                <div
                  className={`${
                    isActive ? 'text-blue-600' : 'text-slate-400'
                  }`}
                >
                  {tab.icon}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-slate-600 font-mono leading-none">
                    {tab.sheetNumber}
                  </span>
                  <span className="font-semibold">{tab.label}</span>
                </div>
                {tab.count !== undefined && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 text-[10px] font-mono rounded-full ${
                      tab.badgeVariant === 'blue'
                        ? 'bg-blue-100 text-blue-800'
                        : tab.badgeVariant === 'amber'
                        ? 'bg-amber-100 text-amber-800 font-bold'
                        : tab.badgeVariant === 'indigo'
                        ? 'bg-indigo-100 text-indigo-800 font-bold'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center text-[11px] text-slate-600 gap-2.5 py-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            <span>Central Database Active</span>
          </div>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <div className="flex items-center gap-1.5 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>
            <span>Real-Time Web & Mobile Sync</span>
          </div>
        </div>
      </div>
    </div>
  );
};
