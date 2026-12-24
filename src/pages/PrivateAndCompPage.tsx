import React, { useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, Plus, Trophy, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, BottomSheet, Button, Card, Input } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';
import { COACHES } from '@/data/igcData';
import { formatCurrency } from '@/lib/utils';

export const PrivateTrainingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    gymnasts,
    activeGymnast,
    privateRequests,
    submitPrivateTraining,
    simulateApprovePrivate,
    cancelPrivateTraining,
    showToast,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [gymnastId, setGymnastId] = useState(activeGymnast?.id || gymnasts[0]?.id || '');
  const [goal, setGoal] = useState('');
  const [coachPref, setCoachPref] = useState(COACHES[0].name);
  const [date, setDate] = useState('2027-01-12');
  const [time, setTime] = useState('3:00 PM');
  const [duration, setDuration] = useState<30 | 60>(60);

  const fee = duration === 60 ? 65 : 40;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const g = gymnasts.find((x) => x.id === gymnastId);
    if (!g) {
      showToast('Add a gymnast first', 'error');
      return;
    }
    if (!goal.trim()) {
      showToast('Enter a training goal', 'error');
      return;
    }
    submitPrivateTraining({
      gymnastId: g.id,
      gymnastName: `${g.firstName} ${g.lastName}`,
      goal,
      coachPreference: coachPref,
      preferredDate: date,
      preferredTime: time,
      durationMinutes: duration,
      fee,
    });
    setGoal('');
    setOpen(false);
  };

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">Private Training</h1>
            <p className="text-[11px] text-slate-500">1-on-1 sessions • Club approval required</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Request
        </Button>
      </div>

      <div className="space-y-2.5">
        {privateRequests.map((req) => (
          <Card key={req.id} className="p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold text-slate-900">{req.goal}</p>
                <p className="text-[11px] text-slate-500">
                  {req.gymnastName} • Coach {req.coachPreference}
                </p>
              </div>
              <Badge
                variant={
                  req.status === 'Approved'
                    ? 'green'
                    : req.status === 'Cancelled'
                      ? 'rose'
                      : 'amber'
                }
              >
                {req.status}
              </Badge>
            </div>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {req.preferredDate} at {req.preferredTime} ({req.durationMinutes} min) •{' '}
              <strong>{formatCurrency(req.fee)}</strong>
            </p>
            <div className="flex gap-2 pt-1">
              {req.status === 'Pending Club Approval' && (
                <Button size="sm" variant="secondary" onClick={() => simulateApprovePrivate(req.id)}>
                  <UserCheck className="h-3.5 w-3.5" /> Simulate Approval
                </Button>
              )}
              {req.status !== 'Cancelled' && (
                <Button size="sm" variant="outline" onClick={() => cancelPrivateTraining(req.id)}>
                  Cancel
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Request Private Session"
        subtitle="Subject to coach & floor availability"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Gymnast</label>
            <select
              value={gymnastId}
              onChange={(e) => setGymnastId(e.target.value)}
              className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold"
            >
              {gymnasts.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.firstName} {g.lastName}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Training Goal"
            placeholder="e.g. Back handspring, bar kip, beam routine"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Coach Preference</label>
            <select
              value={coachPref}
              onChange={(e) => setCoachPref(e.target.value)}
              className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold"
            >
              {COACHES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Preferred Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Preferred Time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {([30, 60] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDuration(d)}
                className={`flex-1 rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                  duration === d
                    ? 'border-[#059669] bg-emerald-50 text-[#059669]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {d} min ({formatCurrency(d === 60 ? 65 : 40)})
              </button>
            ))}
          </div>
          <Button type="submit" size="lg" className="w-full">
            Submit Private Request
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
};

export const CompetitionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { competitions, activeGymnast, toggleCompetitionConfirm } = useApp();

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-slate-900">Competitions & Meets</h1>
          <p className="text-[11px] text-slate-500">Meet calendar, checklists & approved results</p>
        </div>
      </div>

      {competitions.map((comp) => {
        const confirmed = activeGymnast ? comp.confirmedGymnastIds.includes(activeGymnast.id) : false;
        return (
          <Card key={comp.id} className="p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-500" /> {comp.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> {comp.date} • Report: {comp.reportingTime}
                </p>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {comp.venue}
                </p>
              </div>
              <Badge variant="purple">{formatCurrency(comp.fee)}</Badge>
            </div>

            <div className="rounded-xl bg-slate-50 p-2.5">
              <p className="text-[11px] font-bold text-slate-700 mb-1">Preparation Checklist</p>
              <div className="flex flex-wrap gap-1.5">
                {comp.checklist.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>

            {comp.resultSummary && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-2.5 text-xs text-emerald-900">
                <strong>Approved Results:</strong> {comp.resultSummary}
              </div>
            )}

            {activeGymnast && (
              <Button
                size="sm"
                variant={confirmed ? 'outline' : 'primary'}
                className="w-full"
                onClick={() => toggleCompetitionConfirm(comp.id, activeGymnast.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {confirmed
                  ? `${activeGymnast.firstName} Confirmed (Tap to Update)`
                  : `Confirm Participation for ${activeGymnast.firstName}`}
              </Button>
            )}
          </Card>
        );
      })}
    </div>
  );
};
