import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Award,
  CalendarX2,
  CheckCircle2,
  FileText,
  Lock,
  Phone,
  Plus,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Badge, BottomSheet, Button, Card, Input } from '@/components/ui/primitives';
import { AnimatedStatBar, ProgressRing } from '@/components/ui/Visuals';
import { useApp } from '@/context/AppContext';
import { PROGRAMS } from '@/data/igcData';
import type { ProgramCategory } from '@/types';

const gymnastSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  dob: z.string().min(4, 'Date of birth is required'),
  gender: z.enum(['Female', 'Male']),
  programId: z.string(),
  medicalNotes: z.string().optional(),
  emergencyName: z.string().min(2, 'Emergency contact name is required'),
  emergencyRel: z.string().min(2, 'Relationship is required'),
  emergencyPhone: z.string().min(10, 'Valid phone number required'),
});

type SubTab = 'overview' | 'skills' | 'attendance' | 'awards';

export const GymnastsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    gymnasts,
    activeGymnast,
    setActiveGymnastId,
    addGymnast,
    reportAbsence,
    absences,
    documents,
    enrollments,
    showToast,
  } = useApp();

  const [subTab, setSubTab] = useState<SubTab>('overview');
  const [addOpen, setAddOpen] = useState(false);
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const [absDate, setAbsDate] = useState('2027-01-05');
  const [absReason, setAbsReason] = useState('');
  const [absMakeup, setAbsMakeup] = useState(true);

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setAddOpen(true);
      searchParams.delete('add');
      setSearchParams(searchParams);
    }
  }, [searchParams]);

  const form = useForm<z.infer<typeof gymnastSchema>>({
    resolver: zodResolver(gymnastSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      dob: '2019-06-15',
      gender: 'Female',
      programId: 'recreational',
      medicalNotes: '',
      emergencyName: '',
      emergencyRel: 'Parent',
      emergencyPhone: '',
    },
  });

  const onSubmitGymnast = (v: z.infer<typeof gymnastSchema>) => {
    const prog = PROGRAMS.find((p) => p.id === v.programId) || PROGRAMS[1];
    const birthYear = Number(v.dob.slice(0, 4)) || 2019;
    const age = Math.max(3, 2026 - birthYear);
    addGymnast({
      firstName: v.firstName,
      lastName: v.lastName,
      dob: v.dob,
      age,
      gender: v.gender,
      photo: prog.image,
      programId: prog.id as ProgramCategory,
      programName: prog.title,
      level: prog.levels[0],
      coachName: prog.coach,
      membershipActive: true,
      medicalNotes: v.medicalNotes || 'None',
      emergencyContact: {
        name: v.emergencyName,
        relationship: v.emergencyRel,
        phone: v.emergencyPhone,
      },
    });
    form.reset();
    setAddOpen(false);
  };

  const handleReportAbsence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGymnast) return;
    if (!absReason.trim()) {
      showToast('Please enter a brief reason', 'error');
      return;
    }
    reportAbsence({
      gymnastId: activeGymnast.id,
      gymnastName: `${activeGymnast.firstName} ${activeGymnast.lastName}`,
      date: absDate,
      reason: absReason,
      requestMakeup: absMakeup,
    });
    setAbsReason('');
    setAbsenceOpen(false);
  };

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-extrabold text-slate-900">My Gymnasts</h1>
          <p className="text-[11px] text-slate-500">Profiles, skills, attendance & achievements</p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add Child
        </Button>
      </div>

      {/* Child Switcher Pills */}
      {gymnasts.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {gymnasts.map((g) => {
            const active = g.id === activeGymnast?.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGymnastId(g.id)}
                className={`flex items-center gap-2 rounded-2xl px-3 py-2 border text-left shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <img src={g.photo} alt={g.firstName} className="h-8 w-8 rounded-full object-cover" />
                <div>
                  <p className="text-xs font-extrabold leading-none">{g.firstName}</p>
                  <p className={`text-[10px] mt-0.5 ${active ? 'text-emerald-200' : 'text-slate-400'}`}>
                    Age {g.age} • {g.level}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {!activeGymnast ? (
        <Card className="p-6 text-center space-y-3">
          <UserPlus className="h-10 w-10 text-emerald-600 mx-auto" />
          <h2 className="text-sm font-extrabold text-slate-900">No Gymnasts Added Yet</h2>
          <p className="text-xs text-slate-500">
            Add your child’s profile to enroll in classes, track skills, and manage schedules.
          </p>
          <Button onClick={() => setAddOpen(true)}>Add Gymnast Profile</Button>
        </Card>
      ) : (
        <>
          {/* Gymnast Header Card */}
          <Card className="p-3.5">
            <div className="flex items-center gap-3">
              <img
                src={activeGymnast.photo}
                alt={activeGymnast.firstName}
                className="h-14 w-14 rounded-2xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-slate-900 truncate">
                    {activeGymnast.firstName} {activeGymnast.lastName}
                  </h2>
                  <Badge variant={activeGymnast.membershipActive ? 'green' : 'amber'}>
                    {activeGymnast.membershipActive ? 'Member' : 'Non-Member'}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-[#059669] truncate mt-0.5">
                  {activeGymnast.programName}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Level {activeGymnast.level} • Coach {activeGymnast.coachName}
                </p>
              </div>
            </div>
          </Card>

          {/* Sub-tabs */}
          <div className="grid grid-cols-4 rounded-2xl bg-slate-200/70 p-1">
            {(
              [
                { id: 'overview', label: 'Profile' },
                { id: 'skills', label: 'Skills' },
                { id: 'attendance', label: 'Attend' },
                { id: 'awards', label: 'Awards' },
              ] as { id: SubTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`rounded-xl py-1.5 text-[11px] font-bold cursor-pointer ${
                  subTab === t.id ? 'bg-white text-[#059669] shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {subTab === 'overview' && (
            <div className="space-y-3">
              <Card className="p-3.5 space-y-2 text-xs">
                <p className="font-extrabold text-slate-900">Personal & Safety Details</p>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <p>
                    <strong>DOB:</strong> {activeGymnast.dob}
                  </p>
                  <p>
                    <strong>Age:</strong> {activeGymnast.age} yrs
                  </p>
                </div>
                <p className="text-slate-600">
                  <strong>Medical Notes:</strong> {activeGymnast.medicalNotes}
                </p>
                <div className="rounded-xl bg-slate-50 p-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">
                      Emergency: {activeGymnast.emergencyContact.name} (
                      {activeGymnast.emergencyContact.relationship})
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {activeGymnast.emergencyContact.phone}
                    </p>
                  </div>
                  <Phone className="h-4 w-4 text-slate-400" />
                </div>
              </Card>

              <Card className="p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-slate-900">Active & Pending Classes</p>
                  <button
                    type="button"
                    onClick={() => navigate('/classes?enroll=1')}
                    className="text-[11px] font-bold text-[#059669] cursor-pointer"
                  >
                    + Enroll
                  </button>
                </div>
                {enrollments
                  .filter((e) => e.gymnastId === activeGymnast.id)
                  .map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">{e.programName}</p>
                        <p className="text-[11px] text-slate-500">{e.scheduleLabel}</p>
                      </div>
                      <Badge variant={e.status === 'Active' ? 'green' : 'amber'}>{e.status}</Badge>
                    </div>
                  ))}
              </Card>

              <Card className="p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-slate-900">Documents & Consent</p>
                  <button
                    type="button"
                    onClick={() => navigate('/documents')}
                    className="text-[11px] font-bold text-[#059669] cursor-pointer"
                  >
                    Manage
                  </button>
                </div>
                {documents.slice(0, 2).map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-xs py-1">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <FileText className="h-3.5 w-3.5 text-slate-400" /> {d.title}
                    </span>
                    <Badge variant={d.status === 'Signed' ? 'green' : 'amber'}>{d.status}</Badge>
                  </div>
                ))}
              </Card>
            </div>
          )}

          {subTab === 'skills' && (
            <div className="space-y-3">
              {/* Animated Skill Mastery & Apparatus Chart */}
              <Card className="p-3.5 space-y-3">
                <div className="flex items-center gap-3">
                  <ProgressRing
                    percent={
                      activeGymnast.skills.length > 0
                        ? Math.round(
                            (activeGymnast.skills.filter((s) => s.status === 'Mastered').length /
                              activeGymnast.skills.length) *
                              100,
                          )
                        : 0
                    }
                    size={54}
                    strokeWidth={5}
                  />
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">Skill Mastery Overview</p>
                    <p className="text-[11px] text-slate-500">
                      {activeGymnast.skills.filter((s) => s.status === 'Mastered').length} of{' '}
                      {activeGymnast.skills.length} skills mastered
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
                  {(['Vault', 'Bars', 'Beam', 'Floor'] as const).map((app) => {
                    const list = activeGymnast.skills.filter((s) => s.apparatus === app);
                    if (list.length === 0) return null;
                    const done = list.filter((s) => s.status === 'Mastered').length;
                    return <AnimatedStatBar key={app} label={app} value={done} max={list.length} />;
                  })}
                </div>
              </Card>

              <div className="rounded-2xl bg-slate-100 border border-slate-200 px-3 py-2 flex items-center gap-2 text-[11px] text-slate-700">
                <Lock className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                <span>
                  <strong>Coach-Approved • Read-Only:</strong> Skill levels and evaluations can only
                  be updated by IGC coaches.
                </span>
              </div>

              <Card className="p-3.5 bg-emerald-50/70 border-emerald-100">
                <p className="text-[11px] font-extrabold uppercase text-[#059669]">
                  Latest Coach Feedback
                </p>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  “{activeGymnast.coachFeedback}”
                </p>
              </Card>

              <div className="space-y-2">
                {activeGymnast.skills.map((sk) => (
                  <Card key={sk.id} className="p-3 flex items-center justify-between gap-2">
                    <div>
                      <Badge variant="slate" className="mb-1">
                        {sk.apparatus}
                      </Badge>
                      <p className="text-xs font-bold text-slate-900">{sk.name}</p>
                      {sk.coachNote && (
                        <p className="text-[11px] text-slate-500 mt-0.5">{sk.coachNote}</p>
                      )}
                    </div>
                    <Badge
                      variant={
                        sk.status === 'Mastered'
                          ? 'green'
                          : sk.status === 'In Progress'
                            ? 'blue'
                            : 'slate'
                      }
                    >
                      {sk.status}
                    </Badge>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {subTab === 'attendance' && (
            <div className="space-y-3">
              {activeGymnast.attendance.length > 0 && (
                <Card className="p-3.5 flex items-center gap-3">
                  <ProgressRing
                    percent={Math.round(
                      (activeGymnast.attendance.filter((a) => a.status === 'Present').length /
                        activeGymnast.attendance.length) *
                        100,
                    )}
                    size={50}
                    strokeWidth={5}
                  />
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">Attendance Rate</p>
                    <p className="text-[11px] text-slate-500">
                      {activeGymnast.attendance.filter((a) => a.status === 'Present').length} Present
                      • {activeGymnast.attendance.filter((a) => a.status === 'Excused').length}{' '}
                      Excused
                    </p>
                  </div>
                </Card>
              )}

              <Button className="w-full" variant="outline" onClick={() => setAbsenceOpen(true)}>
                <CalendarX2 className="h-4 w-4 text-[#ff5136]" /> Report Absence / Request Makeup
              </Button>

              {absences.filter((a) => a.gymnastId === activeGymnast.id).length > 0 && (
                <Card className="p-3 space-y-2">
                  <p className="text-xs font-extrabold text-slate-900">Makeup Requests</p>
                  {absences
                    .filter((a) => a.gymnastId === activeGymnast.id)
                    .map((a) => (
                      <div key={a.id} className="flex items-center justify-between text-xs">
                        <span>
                          {a.date} — {a.reason}
                        </span>
                        <Badge variant="amber">Makeup {a.makeupStatus}</Badge>
                      </div>
                    ))}
                </Card>
              )}

              <Card className="p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-slate-900">Attendance History</p>
                  <span className="text-[10px] text-slate-400">Coach-recorded</span>
                </div>
                {activeGymnast.attendance.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">No attendance records yet.</p>
                ) : (
                  activeGymnast.attendance.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between border-b border-slate-100 last:border-0 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">{att.classTitle}</p>
                        <p className="text-[11px] text-slate-500">{att.date}</p>
                      </div>
                      <Badge
                        variant={
                          att.status === 'Present'
                            ? 'green'
                            : att.status === 'Excused'
                              ? 'blue'
                              : 'rose'
                        }
                      >
                        {att.status}
                      </Badge>
                    </div>
                  ))
                )}
              </Card>
            </div>
          )}

          {subTab === 'awards' && (
            <div className="space-y-2.5">
              {activeGymnast.achievements.length === 0 ? (
                <Card className="p-6 text-center text-xs text-slate-500">
                  Certificates, medals, and meet results will appear here.
                </Card>
              ) : (
                activeGymnast.achievements.map((ach) => (
                  <Card key={ach.id} className="p-3.5 flex items-start gap-3">
                    <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="amber">{ach.type}</Badge>
                        <span className="text-[11px] text-slate-400">{ach.date}</span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-900 mt-1">{ach.title}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{ach.detail}</p>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* Add Gymnast Bottom Sheet */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Gymnast Profile"
        subtitle="Fictional demo data only"
      >
        <form onSubmit={form.handleSubmit(onSubmitGymnast)} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <Input
              label="First Name"
              placeholder="e.g. Lucia"
              error={form.formState.errors.firstName?.message}
              {...form.register('firstName')}
            />
            <Input
              label="Last Name"
              placeholder="e.g. Martinez"
              error={form.formState.errors.lastName?.message}
              {...form.register('lastName')}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Input
              label="Date of Birth"
              type="date"
              error={form.formState.errors.dob?.message}
              {...form.register('dob')}
            />
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Gender</label>
              <select
                {...form.register('gender')}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Primary Program</label>
            <select
              {...form.register('programId')}
              className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
            >
              {PROGRAMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Medical / Allergy Notes (Optional)"
            placeholder="None, inhaler, ankle tape, etc."
            {...form.register('medicalNotes')}
          />

          <div className="pt-1 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5 text-[#059669]" /> Emergency Contact
            </p>
            <Input
              label="Contact Name"
              placeholder="e.g. Carlos Martinez"
              error={form.formState.errors.emergencyName?.message}
              {...form.register('emergencyName')}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                label="Relationship"
                placeholder="Parent / Aunt"
                error={form.formState.errors.emergencyRel?.message}
                {...form.register('emergencyRel')}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="915-555-0199"
                error={form.formState.errors.emergencyPhone?.message}
                {...form.register('emergencyPhone')}
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full">
            <CheckCircle2 className="h-4 w-4" /> Save Gymnast Profile
          </Button>
        </form>
      </BottomSheet>

      {/* Report Absence Bottom Sheet */}
      <BottomSheet
        open={absenceOpen}
        onClose={() => setAbsenceOpen(false)}
        title="Report Absence"
        subtitle={activeGymnast ? `${activeGymnast.firstName} ${activeGymnast.lastName}` : ''}
      >
        <form onSubmit={handleReportAbsence} className="space-y-3.5">
          <Input
            label="Absence Date"
            type="date"
            value={absDate}
            onChange={(e) => setAbsDate(e.target.value)}
          />
          <Input
            label="Reason"
            placeholder="Family travel, illness, school event..."
            value={absReason}
            onChange={(e) => setAbsReason(e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={absMakeup}
              onChange={(e) => setAbsMakeup(e.target.checked)}
              className="accent-[#059669]"
            />
            Request a makeup class token (subject to availability)
          </label>
          <Button type="submit" size="lg" className="w-full">
            Submit Absence Report
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
};
