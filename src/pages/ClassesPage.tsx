import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Filter,
  Info,
  Search,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, BottomSheet, Button, Card } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';
import { CLUB_HOLIDAYS, CLUB_INFO, PROGRAMS, SCHEDULE_SLOTS } from '@/data/igcData';
import { downloadICS, formatCurrency } from '@/lib/utils';
import type { Program, ScheduleSlot } from '@/types';

type MainTab = 'explore' | 'my-classes' | 'calendar';
type CalView = 'daily' | 'weekly' | 'monthly';

const DAYS: ScheduleSlot['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ClassesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    gymnasts,
    activeGymnast,
    enrollments,
    submitEnrollment,
    simulateApproveEnrollment,
    payEnrollmentFee,
    cancelEnrollment,
    savedProgramIds,
    toggleSavedProgram,
    classReminders,
    toggleClassReminder,
    preschoolMinAge,
    showToast,
  } = useApp();

  const initialTab = (searchParams.get('tab') as MainTab) || 'explore';
  const [tab, setTab] = useState<MainTab>(initialTab);
  const [search, setSearch] = useState('');
  const [ageFilter, setAgeFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [calView, setCalView] = useState<CalView>('weekly');
  const [selectedDay, setSelectedDay] = useState<ScheduleSlot['day']>('Monday');
  const [calGymnastOnly, setCalGymnastOnly] = useState(false);

  // Program detail sheet
  const [detailProgram, setDetailProgram] = useState<Program | null>(null);

  // Enrollment wizard state
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [wizGymnastId, setWizGymnastId] = useState(activeGymnast?.id || '');
  const [wizProgramId, setWizProgramId] = useState(PROGRAMS[1].id);
  const [wizLevel, setWizLevel] = useState('Beginner');
  const [wizSlotId, setWizSlotId] = useState(SCHEDULE_SLOTS[1].id);
  const [wizType, setWizType] = useState<'Enrollment' | 'Gym Tour' | 'Skill Evaluation' | 'Competitive Assessment'>('Enrollment');
  const [wizConsent, setWizConsent] = useState(false);
  const [wizNotes, setWizNotes] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab') as MainTab;
    if (t && ['explore', 'my-classes', 'calendar'].includes(t)) setTab(t);
    const progId = searchParams.get('program');
    if (progId) {
      const found = PROGRAMS.find((p) => p.id === progId);
      if (found) setDetailProgram(found);
    }
    if (searchParams.get('enroll') === '1') {
      openWizard();
    }
  }, [searchParams]);

  const openWizard = (program?: Program) => {
    if (gymnasts.length === 0) {
      showToast('Please add a gymnast profile first', 'info');
      navigate('/gymnasts?add=1');
      return;
    }
    const p = program || PROGRAMS[1];
    setWizGymnastId(activeGymnast?.id || gymnasts[0].id);
    setWizProgramId(p.id);
    setWizLevel(p.levels[0]);
    const matchingSlot = SCHEDULE_SLOTS.find((s) => s.programId === p.id) || SCHEDULE_SLOTS[0];
    setWizSlotId(matchingSlot.id);
    setWizType(p.requiresCoachApproval ? 'Competitive Assessment' : 'Enrollment');
    setWizConsent(false);
    setStep(1);
    setEnrollOpen(true);
  };

  const filteredPrograms = useMemo(() => {
    return PROGRAMS.filter((p) => {
      const q = search.trim().toLowerCase();
      if (q && !p.title.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      if (ageFilter !== 'all' && p.ageGroupFilter !== ageFilter && p.ageGroupFilter !== 'all') {
        return false;
      }
      if (levelFilter !== 'all' && !p.levels.some((l) => l.toLowerCase().includes(levelFilter.toLowerCase()))) {
        return false;
      }
      return true;
    });
  }, [search, ageFilter, levelFilter]);

  const filteredSlots = useMemo(() => {
    return SCHEDULE_SLOTS.filter((s) => {
      if (calView === 'daily' && s.day !== selectedDay) return false;
      if (calGymnastOnly && activeGymnast && s.programId !== activeGymnast.programId) return false;
      return true;
    });
  }, [calView, selectedDay, calGymnastOnly, activeGymnast]);

  const selectedProgram = PROGRAMS.find((p) => p.id === wizProgramId) || PROGRAMS[0];
  const selectedGymnast = gymnasts.find((g) => g.id === wizGymnastId) || gymnasts[0];
  const selectedSlot = SCHEDULE_SLOTS.find((s) => s.id === wizSlotId) || SCHEDULE_SLOTS[0];

  const handleWizardSubmit = (asDraft = false) => {
    if (!selectedGymnast) return;
    if (!asDraft && !wizConsent) {
      showToast('Please accept the enrollment & safety consent', 'error');
      return;
    }
    submitEnrollment({
      gymnastId: selectedGymnast.id,
      gymnastName: `${selectedGymnast.firstName} ${selectedGymnast.lastName}`,
      programId: selectedProgram.id,
      programName: selectedProgram.title,
      level: wizLevel,
      slotId: selectedSlot.id,
      scheduleLabel: `${selectedSlot.day} ${selectedSlot.displayTime}`,
      requestType: wizType,
      status: asDraft ? 'Draft' : 'Pending Club Approval',
      monthlyFee: selectedProgram.monthlyFee,
      registrationFee: 35,
      consentSigned: wizConsent,
      notes: wizNotes,
    });
    setEnrollOpen(false);
    setTab('my-classes');
    setSearchParams({ tab: 'my-classes' });
  };

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      {/* Top Segmented Tabs */}
      <div className="grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1">
        {(
          [
            { id: 'explore', label: 'Explore' },
            { id: 'my-classes', label: `My Classes (${enrollments.length})` },
            { id: 'calendar', label: 'Calendar' },
          ] as { id: MainTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setSearchParams({ tab: t.id });
            }}
            className={`rounded-xl py-2 text-xs font-bold transition-all cursor-pointer ${
              tab === t.id ? 'bg-white text-[#059669] shadow-sm' : 'text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* EXPLORE TAB */}
      {tab === 'explore' && (
        <div key="explore" className="space-y-3 animate-fade-in">
          <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 border border-slate-100 shadow-sm">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs, levels, skills..."
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          {/* Age & Level Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0 mr-1" />
            {[
              { id: 'all', label: 'All Ages' },
              { id: 'preschool', label: `Preschool (${preschoolMinAge}–4)` },
              { id: '5-7', label: 'Ages 5–7' },
              { id: '8+', label: 'Ages 8+' },
              { id: 'tumbling-8-14', label: 'Tumbling 8–14' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAgeFilter(f.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold shrink-0 border cursor-pointer ${
                  ageFilter === f.id
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {['all', 'Beginner', 'L1', 'L2', 'L3', 'L4', 'L5', 'Pre-Team'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold shrink-0 cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200/70 text-slate-700'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>

          {/* Programs List */}
          <div className="space-y-3">
            {filteredPrograms.map((prog) => {
              const saved = savedProgramIds.includes(prog.id);
              return (
                <Card key={prog.id} className="overflow-hidden">
                  <div className="relative h-36 w-full bg-slate-100">
                    <img
                      src={prog.image}
                      alt={prog.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSavedProgram(prog.id)}
                      aria-label="Save program"
                      className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow cursor-pointer"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${saved ? 'fill-[#059669] text-[#059669]' : 'text-slate-600'}`}
                      />
                    </button>
                    {prog.requiresCoachApproval && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                        Coach Approval Required
                      </span>
                    )}
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">{prog.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{prog.ageRange} • {prog.duration}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-[#059669]">
                          {formatCurrency(prog.monthlyFee)}
                        </p>
                        <p className="text-[10px] text-slate-400">per month*</p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">{prog.description}</p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setDetailProgram(prog)}
                      >
                        Details
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          if (prog.id === 'private-clinics') {
                            navigate('/private-training');
                          } else {
                            openWizard(prog);
                          }
                        }}
                      >
                        {prog.id === 'private-clinics' ? 'Request Private' : 'Enroll Request'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* MY CLASSES TAB */}
      {tab === 'my-classes' && (
        <div key="my-classes" className="space-y-3 animate-fade-in">
          <div className="rounded-2xl bg-blue-50 border border-blue-100 p-3 flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-blue-900 leading-relaxed">
              Enrollment requests are reviewed by IGC staff before activation. Use{' '}
              <strong>Simulate Club Approval</strong> on pending requests to test the full approval → payment flow.
            </p>
          </div>

          {enrollments.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="text-sm font-bold text-slate-800">No class enrollments yet</p>
              <p className="text-xs text-slate-500 mt-1">Explore programs to submit an enrollment request.</p>
              <Button size="sm" className="mt-3" onClick={() => setTab('explore')}>
                Explore Programs
              </Button>
            </Card>
          ) : (
            enrollments.map((enr) => (
              <Card key={enr.id} className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{enr.programName}</p>
                    <p className="text-[11px] text-slate-500">
                      {enr.gymnastName} • Level {enr.level} • {enr.requestType}
                    </p>
                  </div>
                  <Badge
                    variant={
                      enr.status === 'Active'
                        ? 'green'
                        : enr.status === 'Approved — Payment Due'
                          ? 'blue'
                          : enr.status === 'Cancelled'
                            ? 'rose'
                            : 'amber'
                    }
                  >
                    {enr.status}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {enr.scheduleLabel}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {enr.status === 'Pending Club Approval' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => simulateApproveEnrollment(enr.id)}
                    >
                      <UserCheck className="h-3.5 w-3.5" /> Simulate Club Approval
                    </Button>
                  )}
                  {enr.status === 'Approved — Payment Due' && (
                    <Button size="sm" onClick={() => payEnrollmentFee(enr.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Pay{' '}
                      {formatCurrency(enr.monthlyFee + enr.registrationFee)} & Activate
                    </Button>
                  )}
                  {enr.status !== 'Cancelled' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => cancelEnrollment(enr.id)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* CALENDAR TAB */}
      {tab === 'calendar' && (
        <div key="calendar" className="space-y-3 animate-fade-in">
          {/* Weekly Schedule Activity Mini Chart */}
          <Card className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold text-slate-700">Weekly Class Density</span>
              <span className="text-[10px] font-semibold text-[#059669]">{SCHEDULE_SLOTS.length} Published Groups</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5 items-end h-12">
              {DAYS.map((d) => {
                const count = SCHEDULE_SLOTS.filter((s) => s.day === d).length;
                const hPct = Math.max(20, Math.min(100, count * 32));
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setCalView('daily');
                      setSelectedDay(d);
                    }}
                    className="flex flex-col items-center gap-1 h-full justify-end cursor-pointer"
                  >
                    <div className="w-full rounded-t-md bg-emerald-100 overflow-hidden flex items-end h-8">
                      <div
                        className={`w-full rounded-t-md animate-bar-grow ${
                          calView === 'daily' && selectedDay === d ? 'bg-[#059669]' : 'bg-emerald-500/80'
                        }`}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-bold text-slate-500">{d.slice(0, 3)}</span>
                  </button>
                );
              })}
            </div>
          </Card>
          <div className="flex items-center justify-between gap-2">
            <div className="flex rounded-xl bg-white p-1 border border-slate-200">
              {(['daily', 'weekly', 'monthly'] as CalView[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setCalView(v)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize cursor-pointer ${
                    calView === v ? 'bg-[#059669] text-white' : 'text-slate-600'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            {activeGymnast && (
              <button
                type="button"
                onClick={() => setCalGymnastOnly((v) => !v)}
                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold border cursor-pointer ${
                  calGymnastOnly
                    ? 'bg-emerald-50 text-[#059669] border-emerald-300'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {activeGymnast.firstName} Only
              </button>
            )}
          </div>

          {calView === 'daily' && (
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold shrink-0 cursor-pointer ${
                    selectedDay === d
                      ? 'bg-[#059669] text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {d.slice(0, 3)}
                </button>
              ))}
            </div>
          )}

          {calView === 'monthly' && (
            <Card className="p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-slate-900">
                Upcoming Club Holidays & Closures
              </p>
              {CLUB_HOLIDAYS.map((h) => (
                <div
                  key={h.date}
                  className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-amber-900">{h.title}</span>
                  <span className="text-amber-700 font-semibold">{h.date}</span>
                </div>
              ))}
            </Card>
          )}

          <div className="space-y-2.5">
            {filteredSlots.map((slot) => {
              const reminded = !!classReminders[slot.id];
              return (
                <Card key={slot.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="purple">{slot.day}</Badge>
                        <Badge variant="slate">{slot.groupLabel}</Badge>
                      </div>
                      <h3 className="mt-1.5 text-xs font-extrabold text-slate-900">{slot.title}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {slot.displayTime} • Coach {slot.coach}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {slot.ageGroup} • Levels: {slot.levels.join(', ')}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleClassReminder(slot.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        reminded ? 'bg-emerald-50 text-[#059669]' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Bell className="h-3 w-3" /> {reminded ? 'Reminder On' : 'Remind Me'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadICS(
                          slot.title,
                          `IGC Class with ${slot.coach}`,
                          CLUB_INFO.address,
                          '2027-01-04',
                          slot.startTime,
                        );
                        showToast('Calendar (.ics) file downloaded');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                    >
                      <Download className="h-3 w-3" /> Add to Calendar
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Program Detail Page (Flipkart/Amazon style push transition) */}
      <BottomSheet
        open={!!detailProgram}
        variant="page"
        onClose={() => {
          setDetailProgram(null);
          searchParams.delete('program');
          setSearchParams(searchParams);
        }}
        title={detailProgram?.title || ''}
        subtitle={detailProgram?.ageRange}
      >
        {detailProgram && (
          <div className="space-y-3.5">
            <img
              src={detailProgram.image}
              alt={detailProgram.title}
              className="h-44 w-full rounded-2xl object-cover"
            />
            <div className="flex items-center justify-between">
              <Badge variant="purple">{detailProgram.duration}</Badge>
              <span className="text-base font-extrabold text-[#059669]">
                {formatCurrency(detailProgram.monthlyFee)}/mo*
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{detailProgram.description}</p>

            <div className="rounded-2xl bg-slate-50 p-3 space-y-2 text-xs">
              <p>
                <strong>Lead Coach:</strong> {detailProgram.coach}
              </p>
              <p>
                <strong>Levels:</strong> {detailProgram.levels.join(', ')}
              </p>
              <p>
                <strong>Schedule:</strong> {detailProgram.scheduleSummary}
              </p>
              <p>
                <strong>Dress Code:</strong> {detailProgram.dressCode}
              </p>
              <p>
                <strong>Safety:</strong> {detailProgram.safetyInstructions}
              </p>
            </div>

            {detailProgram.requiresCoachApproval && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 flex items-center gap-2 text-xs text-amber-900">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                <span>Competitive & private tracks require coach evaluation and club approval.</span>
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                const p = detailProgram;
                setDetailProgram(null);
                if (p.id === 'private-clinics') {
                  navigate('/private-training');
                } else {
                  openWizard(p);
                }
              }}
            >
              <ClipboardList className="h-4 w-4" /> Start Enrollment Request
            </Button>
          </div>
        )}
      </BottomSheet>

      {/* Step-by-Step Enrollment Wizard Bottom Sheet */}
      <BottomSheet
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        title="Class Enrollment Request"
        subtitle={`Step ${step} of 4 • Club Approval Required`}
      >
        <div className="space-y-4">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={`h-1.5 flex-1 rounded-full ${
                  n <= step ? 'bg-[#059669]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">1. Select Gymnast</label>
              <div className="space-y-2">
                {gymnasts.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setWizGymnastId(g.id)}
                    className={`flex w-full items-center gap-3 rounded-xl p-2.5 border text-left cursor-pointer ${
                      wizGymnastId === g.id
                        ? 'border-[#059669] bg-emerald-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <img src={g.photo} alt={g.firstName} className="h-9 w-9 rounded-full object-cover" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {g.firstName} {g.lastName}
                      </p>
                      <p className="text-[11px] text-slate-500">Age {g.age} • Current: {g.level}</p>
                    </div>
                  </button>
                ))}
              </div>

              <label className="block text-xs font-bold text-slate-700 pt-1">2. Select Program</label>
              <select
                value={wizProgramId}
                onChange={(e) => {
                  const p = PROGRAMS.find((pr) => pr.id === e.target.value)!;
                  setWizProgramId(p.id);
                  setWizLevel(p.levels[0]);
                  const sl = SCHEDULE_SLOTS.find((s) => s.programId === p.id) || SCHEDULE_SLOTS[0];
                  setWizSlotId(sl.id);
                }}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold"
              >
                {PROGRAMS.filter((p) => p.id !== 'private-clinics').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>

              <Button className="w-full" onClick={() => setStep(2)}>
                Continue to Level & Schedule
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Level</label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProgram.levels.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setWizLevel(l)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                        wizLevel === l
                          ? 'bg-[#059669] text-white border-[#059669]'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Timetable Slot
                </label>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {SCHEDULE_SLOTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setWizSlotId(s.id)}
                      className={`w-full rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
                        wizSlotId === s.id
                          ? 'border-[#059669] bg-emerald-50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <p className="font-bold text-slate-900">
                        {s.day} • {s.displayTime}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {s.title} • Coach {s.coach}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button className="flex-1" onClick={() => setStep(3)}>
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Request Type</label>
                <select
                  value={wizType}
                  onChange={(e) => setWizType(e.target.value as typeof wizType)}
                  className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold"
                >
                  <option value="Enrollment">Class Enrollment Request</option>
                  <option value="Gym Tour">Schedule a Gym Tour</option>
                  <option value="Skill Evaluation">Skill Evaluation</option>
                  <option value="Competitive Assessment">Competitive Team Assessment</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notes / Prior Experience (Optional)
                </label>
                <textarea
                  rows={2}
                  value={wizNotes}
                  onChange={(e) => setWizNotes(e.target.value)}
                  placeholder="Share any prior gymnastics experience or schedule notes..."
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={wizConsent}
                  onChange={(e) => setWizConsent(e.target.checked)}
                  className="mt-0.5 accent-[#059669]"
                />
                <span className="text-slate-700 leading-relaxed">
                  I acknowledge that published schedules do not guarantee live spot availability and
                  that club approval is required before tuition billing.
                </span>
              </label>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button className="flex-1" onClick={() => setStep(4)}>
                  Review Fees
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-50 p-3.5 space-y-1.5 text-xs">
                <p className="font-extrabold text-slate-900 text-sm">Fee & Application Review</p>
                <p>
                  <strong>Gymnast:</strong> {selectedGymnast?.firstName} {selectedGymnast?.lastName}
                </p>
                <p>
                  <strong>Program:</strong> {selectedProgram.title} ({wizLevel})
                </p>
                <p>
                  <strong>Schedule:</strong> {selectedSlot.day} {selectedSlot.displayTime}
                </p>
                <div className="border-t border-slate-200 my-2 pt-2 space-y-1">
                  <div className="flex justify-between">
                    <span>Estimated Monthly Tuition*</span>
                    <span className="font-bold">{formatCurrency(selectedProgram.monthlyFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Annual Registration (if new)</span>
                    <span className="font-bold">$35</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  *No charge is processed until IGC approves your request.
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => handleWizardSubmit(true)}>
                  Save Draft
                </Button>
                <Button className="flex-1" onClick={() => handleWizardSubmit(false)}>
                  Submit Request
                </Button>
              </div>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
};
