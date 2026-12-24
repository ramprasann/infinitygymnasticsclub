import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Clock,
  CreditCard,
  FileSignature,
  Plus,
  Search,
  Tent,
  UserPlus,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { ProgressRing } from '@/components/ui/Visuals';
import { useApp } from '@/context/AppContext';
import { EVENTS_LIST, OFFICIAL_BANNERS, PROGRAMS, SCHEDULE_SLOTS } from '@/data/igcData';
import { formatCurrency } from '@/lib/utils';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    gymnasts,
    activeGymnast,
    setActiveGymnastId,
    totalDue,
    documents,
    enrollments,
  } = useApp();

  const [query, setQuery] = useState('');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setBannerIdx((i) => (i + 1) % OFFICIAL_BANNERS.length);
    }, 4500);
    return () => clearInterval(t);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      programs: PROGRAMS.filter(
        (p) => p.title.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q),
      ),
      events: EVENTS_LIST.filter(
        (e) => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q),
      ),
      slots: SCHEDULE_SLOTS.filter(
        (s) => s.title.toLowerCase().includes(q) || s.coach.toLowerCase().includes(q),
      ),
    };
  }, [query]);

  const upcomingSlot = useMemo(() => {
    if (!activeGymnast) return SCHEDULE_SLOTS[0];
    return (
      SCHEDULE_SLOTS.find((s) => s.programId === activeGymnast.programId) || SCHEDULE_SLOTS[0]
    );
  }, [activeGymnast]);

  const pendingDocsCount = documents.filter((d) => d.status === 'Pending').length;
  const pendingApprovalCount = enrollments.filter((e) => e.status === 'Pending Club Approval').length;

  const masteredCount = activeGymnast?.skills.filter((s) => s.status === 'Mastered').length ?? 0;
  const totalSkills = activeGymnast?.skills.length ?? 0;
  const skillPct = totalSkills > 0 ? Math.round((masteredCount / totalSkills) * 100) : 0;

  return (
    <div className="space-y-4 px-3.5 py-3 animate-fade-in">
      {/* Global Search Bar */}
      <div className="relative">
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm border border-slate-100 focus-within:ring-2 focus-within:ring-emerald-500/30">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search classes, programs, camps, coaches..."
            className="w-full bg-transparent text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Instant Search Dropdown */}
        {searchResults && (
          <div className="absolute left-0 right-0 top-12 z-30 max-h-72 overflow-y-auto rounded-2xl bg-white p-3 shadow-xl border border-slate-100 space-y-2">
            {searchResults.programs.length === 0 &&
            searchResults.events.length === 0 &&
            searchResults.slots.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-3">
                No matches for “{query}”
              </p>
            ) : (
              <>
                {searchResults.programs.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setQuery('');
                      navigate(`/classes?program=${p.id}`);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl p-2 hover:bg-emerald-50 text-left cursor-pointer"
                  >
                    <img src={p.image} alt={p.shortTitle} className="h-9 w-12 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{p.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{p.ageRange}</p>
                    </div>
                    <Badge variant="purple">Program</Badge>
                  </button>
                ))}
                {searchResults.events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setQuery('');
                      navigate(`/events?event=${ev.id}`);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl p-2 hover:bg-blue-50 text-left cursor-pointer"
                  >
                    <img src={ev.image} alt={ev.title} className="h-9 w-12 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{ev.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{ev.dateLabel}</p>
                    </div>
                    <Badge variant="blue">{ev.category}</Badge>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Personalized Greeting & Gymnast Switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500">
            Welcome back, {user.name.split(' ')[0]}
          </p>
          <h1 className="text-base font-extrabold text-slate-900 truncate">
            {activeGymnast ? `${activeGymnast.firstName}’s Gymnastics Hub` : 'Get Started with IGC'}
          </h1>
        </div>
        <Badge variant={user.membershipStatus === 'Active' ? 'green' : 'amber'}>
          {user.membershipStatus}
        </Badge>
      </div>

      {gymnasts.length > 0 ? (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {gymnasts.map((g) => {
            const selected = g.id === activeGymnast?.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGymnastId(g.id)}
                className={`flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 text-xs font-bold border transition-all shrink-0 cursor-pointer ${
                  selected
                    ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <img
                  src={g.photo}
                  alt={g.firstName}
                  className="h-6 w-6 rounded-full object-cover bg-slate-200"
                />
                <span>{g.firstName}</span>
                <span className={`text-[10px] ${selected ? 'text-emerald-200' : 'text-slate-400'}`}>
                  {g.level}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigate('/gymnasts?add=1')}
            className="flex items-center gap-1 rounded-full border border-dashed border-emerald-300 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-[#059669] shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      ) : (
        /* New Parent Empty State: Add Gymnast & Explore Classes */
        <Card className="p-4 bg-gradient-to-r from-emerald-600 to-blue-600 text-white border-0">
          <h2 className="text-sm font-extrabold">Add Your First Gymnast</h2>
          <p className="mt-1 text-xs text-emerald-100">
            Create a child profile to unlock class enrollment, schedules, and skill tracking.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              className="bg-white text-[#059669] hover:bg-emerald-50"
              onClick={() => navigate('/gymnasts?add=1')}
            >
              <UserPlus className="h-3.5 w-3.5" /> Add Gymnast
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20"
              onClick={() => navigate('/classes')}
            >
              Explore Classes
            </Button>
          </div>
        </Card>
      )}

      {/* Compact Swipeable Banner Carousel (Official IGC Photos) */}
      <div
        className="relative overflow-hidden rounded-2xl shadow-sm bg-slate-900 touch-pan-y"
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const diff = touchStartX - e.changedTouches[0].clientX;
          if (diff > 40) setBannerIdx((i) => (i + 1) % OFFICIAL_BANNERS.length);
          else if (diff < -40) setBannerIdx((i) => (i - 1 + OFFICIAL_BANNERS.length) % OFFICIAL_BANNERS.length);
          setTouchStartX(null);
        }}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${bannerIdx * 100}%)` }}
        >
          {OFFICIAL_BANNERS.map((b) => (
            <div
              key={b.id}
              onClick={() => navigate(b.target)}
              className="relative h-36 w-full shrink-0 cursor-pointer"
            >
              <img
                src={b.image}
                alt={b.title}
                loading="lazy"
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-4 max-w-[78%] text-white">
                <span className="inline-flex w-fit rounded-full bg-[#ff5136] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                  {b.badge}
                </span>
                <h2 className="mt-1.5 text-sm font-extrabold leading-tight">{b.title}</h2>
                <p className="mt-0.5 text-[11px] text-slate-200 line-clamp-2">{b.subtitle}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                  {b.cta} <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute bottom-2 right-3 flex gap-1">
          {OFFICIAL_BANNERS.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBannerIdx(i)}
              aria-label={`Banner ${i + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === bannerIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 4 Quick Actions (Flipkart/boAt compact tile bar) */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Enroll', icon: UserPlus, color: 'bg-emerald-50 text-[#059669]', to: '/classes?enroll=1' },
          { label: 'Schedule', icon: Calendar, color: 'bg-blue-50 text-[#2874fc]', to: '/classes?tab=calendar' },
          { label: 'Camps', icon: Tent, color: 'bg-amber-50 text-amber-600', to: '/events' },
          {
            label: totalDue > 0 ? `Pay ${formatCurrency(totalDue)}` : 'Pay Fees',
            icon: CreditCard,
            color: 'bg-emerald-50 text-emerald-600',
            to: '/payments',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.to)}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-2.5 shadow-sm border border-slate-100 active:scale-95 transition-transform cursor-pointer"
            >
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${item.color}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Conditional Pending Actions */}
      {(totalDue > 0 || pendingDocsCount > 0 || pendingApprovalCount > 0) && (
        <div className="space-y-2">
          {totalDue > 0 && (
            <Card
              onClick={() => navigate('/payments')}
              className="flex items-center justify-between p-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    Balance Due: {formatCurrency(totalDue)}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">Tap to view invoice & pay</p>
                </div>
              </div>
              <Badge variant="rose">Pay</Badge>
            </Card>
          )}
          {pendingDocsCount > 0 && (
            <Card
              onClick={() => navigate('/documents')}
              className="flex items-center justify-between p-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <FileSignature className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {pendingDocsCount} Consent Form Pending
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">Sign digitally in 30 seconds</p>
                </div>
              </div>
              <Badge variant="amber">Sign</Badge>
            </Card>
          )}
        </div>
      )}

      {/* Upcoming Class Card */}
      {activeGymnast && (
        <Card className="p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#059669]">
              Next Scheduled Class
            </span>
            <Badge variant="green">Confirmed</Badge>
          </div>
          <div className="flex items-center gap-3">
            <img
              src={activeGymnast.photo}
              alt={activeGymnast.firstName}
              className="h-12 w-12 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-slate-900 truncate">
                {activeGymnast.programName}
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {upcomingSlot.day} • {upcomingSlot.displayTime}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {activeGymnast.firstName} • Level {activeGymnast.level} • Coach {activeGymnast.coachName}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* All 6 Official Programs (Simple Horizontal Scroll Row) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-slate-900">Official IGC Programs</h2>
          <button
            type="button"
            onClick={() => navigate('/classes')}
            className="text-xs font-bold text-[#059669] flex items-center gap-0.5 cursor-pointer"
          >
            See All <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {PROGRAMS.map((prog) => (
            <Card
              key={prog.id}
              onClick={() => navigate(`/classes?program=${prog.id}`)}
              className="w-36 shrink-0 overflow-hidden"
            >
              <div className="h-16 w-full bg-slate-100">
                <img
                  src={prog.image}
                  alt={prog.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-2">
                <h3 className="text-[11px] font-extrabold text-slate-900 line-clamp-1">
                  {prog.shortTitle}
                </h3>
                <p className="text-[10px] text-slate-500 line-clamp-1">
                  {prog.ageRange.split('(')[0].trim()}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Upcoming Camps, Clinics & Events Carousel */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-slate-900">Camps, Clinics & Events</h2>
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="text-xs font-bold text-[#059669] flex items-center gap-0.5 cursor-pointer"
          >
            Explore <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {EVENTS_LIST.slice(0, 4).map((ev) => (
            <Card
              key={ev.id}
              onClick={() => navigate(`/events?event=${ev.id}`)}
              className="w-44 shrink-0 overflow-hidden"
            >
              <div className="relative h-16 w-full bg-slate-100">
                <img
                  src={ev.image}
                  alt={ev.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-1 left-1 rounded-full bg-white/95 px-1.5 py-0.5 text-[9px] font-bold text-slate-900 shadow-sm">
                  {ev.category}
                </span>
              </div>
              <div className="p-2">
                <h3 className="text-[11px] font-extrabold text-slate-900 line-clamp-1">{ev.title}</h3>
                <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                  {ev.dateLabel} • <span className="font-bold text-[#059669]">{formatCurrency(ev.memberFee)}</span>
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Gymnast Progress Summary with Animated Ring */}
      {activeGymnast && (
        <Card onClick={() => navigate('/gymnasts')} className="p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ProgressRing percent={skillPct} size={50} strokeWidth={5} />
              <div className="min-w-0">
                <h3 className="text-xs font-extrabold text-slate-900 truncate">
                  {activeGymnast.firstName}’s Skill Progress
                </h3>
                <p className="text-[11px] text-slate-500">
                  {masteredCount} of {totalSkills} skills mastered • Coach-approved
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
          </div>
        </Card>
      )}
    </div>
  );
};
