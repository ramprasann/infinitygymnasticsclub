import React, { useState } from 'react';
import { Bell, CheckCircle2, AlertCircle, Info, Maximize2, Smartphone } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { CurvedBottomNav } from './CurvedBottomNav';
import { cn } from '@/lib/utils';

export const MobileShell: React.FC<{
  children: React.ReactNode;
  hideNav?: boolean;
  hideHeader?: boolean;
}> = ({ children, hideNav = false, hideHeader = false }) => {
  const [phoneFrame, setPhoneFrame] = useState(true);
  const { unreadNotifications, toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const innerContent = (
    <div className="relative flex h-full w-full flex-col bg-[#f5f6fa] text-slate-900 overflow-hidden">
      {/* Compact App Header (Stanley-style clean clearance) */}
      {!hideHeader && (
        <header
          className={cn(
            'sticky top-0 z-30 flex items-center justify-between bg-white px-5 py-3 border-b border-slate-100 safe-top shrink-0',
            phoneFrame && 'lg:pt-6 lg:pb-3',
          )}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <img
              src="/images/igc-logo.png"
              alt="Infinity Gymnastics Club"
              className="h-8 w-auto object-contain shrink-0"
            />
            <div className="leading-tight min-w-0">
              <p className="text-[14px] font-bold tracking-tight text-slate-900 truncate">
                Infinity Gymnastics
              </p>
              <p className="text-[11px] font-medium text-slate-500 truncate">
                El Paso, TX • Gymnastics Club
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/notifications')}
            aria-label="Notifications"
            className="relative h-9 w-9 rounded-full bg-slate-100/80 flex items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-[#059669] transition-colors cursor-pointer shrink-0"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadNotifications > 0 && (
              <span className="absolute top-0.5 right-0.5 h-3.5 min-w-[14px] px-1 rounded-full bg-[#ff5136] text-[9px] font-bold text-white flex items-center justify-center ring-2 ring-white">
                {unreadNotifications}
              </span>
            )}
          </button>
        </header>
      )}

      {/* Scrollable Screen Body (portal root keeps top & bottom navbars visible) */}
      <div id="mobile-portal-root" className="relative flex-1 flex flex-col overflow-hidden">
        <main className={cn('flex-1 overflow-y-auto overflow-x-hidden', !hideNav && 'pb-2')}>
          <div key={location.pathname} className={cn('animate-fade-in', hideNav ? 'h-full' : 'min-h-full')}>
            {children}
          </div>
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-24 z-50 w-[90%] max-w-[360px]">
          <div
            className={cn(
              'flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold text-white shadow-lg animate-fade-in',
              toast.type === 'error'
                ? 'bg-rose-600'
                : toast.type === 'info'
                  ? 'bg-slate-800'
                  : 'bg-emerald-600',
            )}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Design 9 Curved / Notch Bottom Navigation */}
      {!hideNav && <CurvedBottomNav />}
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-200 via-emerald-50 to-blue-50 flex flex-col items-center justify-center">
      {/* Desktop Preview Mode Toggle (Hidden on Mobile < lg) */}
      <div className="hidden lg:flex fixed top-4 right-5 z-50 items-center gap-2">
        <button
          type="button"
          onClick={() => setPhoneFrame((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur px-3.5 py-2 text-xs font-bold text-slate-700 shadow-md border border-slate-200 hover:bg-white cursor-pointer transition-all"
        >
          {phoneFrame ? (
            <>
              <Maximize2 className="h-3.5 w-3.5 text-emerald-700" />
              Full Screen
            </>
          ) : (
            <>
              <Smartphone className="h-3.5 w-3.5 text-emerald-700" />
              Phone Preview
            </>
          )}
        </button>
      </div>

      {/* Mobile: always full-screen. Desktop: compact removable smartphone wrapper */}
      {phoneFrame ? (
        <div className="w-full h-screen lg:h-[760px] lg:w-[360px] lg:rounded-[34px] lg:border-[4px] lg:border-slate-900 lg:shadow-[0_20px_60px_rgba(15,23,42,0.22)] overflow-hidden bg-white relative">
          {innerContent}
        </div>
      ) : (
        <div className="w-full h-screen max-w-[420px] mx-auto shadow-xl overflow-hidden bg-white relative">
          {innerContent}
        </div>
      )}
    </div>
  );
};
