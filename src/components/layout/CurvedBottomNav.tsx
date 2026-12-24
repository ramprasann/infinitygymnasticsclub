import React from 'react';
import { CalendarDays, Home, Trophy, User, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const TABS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/classes', label: 'Classes', icon: CalendarDays },
  { path: '/gymnasts', label: 'Gymnasts', icon: Users },
  { path: '/events', label: 'Events', icon: Trophy },
  { path: '/profile', label: 'Profile', icon: User },
];

export const CurvedBottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const getActiveIndex = () => {
    const p = location.pathname;
    if (p === '/') return 0;
    if (p.startsWith('/classes') || p.startsWith('/private-training')) return 1;
    if (p.startsWith('/gymnasts')) return 2;
    if (p.startsWith('/events') || p.startsWith('/competitions')) return 3;
    return 4; // /profile, /payments, /documents, /coaches, /gallery, /resources, /notifications
  };

  const activeIdx = getActiveIndex();
  const ActiveIcon = TABS[activeIdx].icon;
  const centerLeftPct = activeIdx * 20 + 10;

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="pointer-events-none shrink-0 z-40 px-2.5 pb-2.5 pt-3 safe-bottom bg-gradient-to-t from-[#f5f6fa] via-[#f5f6fa]/90 to-transparent"
    >
      <div className="pointer-events-auto relative mx-auto h-[64px] w-full">
        {/* Floating White Pill Base */}
        <div className="absolute inset-x-0 top-[10px] bottom-0 rounded-[28px] bg-white shadow-[0_6px_20px_rgba(15,23,42,0.10)]" />

        {/* Sliding Curved Notch + Raised Purple Circle */}
        <div
          style={{ left: `${centerLeftPct}%` }}
          className="pointer-events-none absolute top-0 -translate-x-1/2 z-20 flex flex-col items-center transition-all duration-300 ease-out"
        >
          {/* Smooth Upward White Crest */}
          <svg
            width="86"
            height="18"
            viewBox="0 0 86 18"
            className="absolute -top-[4px] left-1/2 -translate-x-1/2"
            aria-hidden="true"
          >
            <path
              d="M 0,18 C 16,18 22,2 43,2 C 64,2 70,18 86,18 Z"
              fill="#ffffff"
            />
          </svg>

          {/* Raised Purple Active Circle */}
          <div className="relative -top-[14px] h-[48px] w-[48px] rounded-full flex items-center justify-center text-white bg-gradient-to-br from-[#34d399] via-[#10b981] to-[#047857] shadow-[0_6px_16px_rgba(5,150,105,0.42)] ring-[3.5px] ring-white">
            <ActiveIcon className="h-[21px] w-[21px] stroke-[2.2]" />
          </div>
        </div>

        {/* 5 Evenly Spaced Interactive Tabs */}
        <div className="relative z-30 grid grid-cols-5 h-full items-end pb-2 px-1">
          {TABS.map((tab, idx) => {
            const active = idx === activeIdx;
            const Icon = tab.icon;
            return (
              <button
                key={tab.path}
                type="button"
                onClick={() => navigate(tab.path)}
                className="flex flex-col items-center justify-end gap-1 h-full transition-all active:scale-95 cursor-pointer"
              >
                <Icon
                  className={cn(
                    'h-[20px] w-[20px] transition-opacity duration-200',
                    active ? 'opacity-0' : 'text-slate-500 stroke-[1.9] opacity-100',
                  )}
                />
                <span
                  className={cn(
                    'text-[11px] leading-none transition-colors duration-200',
                    active ? 'font-bold text-[#059669]' : 'font-medium text-slate-600',
                  )}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
