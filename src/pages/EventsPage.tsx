import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Info, MapPin, Tag, Trophy } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, BottomSheet, Button, Card } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';
import { EVENTS_LIST, HISTORICAL_2026_PRICING } from '@/data/igcData';
import { formatCurrency } from '@/lib/utils';
import type { EventCategory, EventItem } from '@/types';

const CATEGORIES: ('All' | EventCategory)[] = [
  'All',
  'Summer Camp',
  'Clinic',
  'Showcase',
  'Open Gym',
  'Seasonal',
];

export const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    user,
    gymnasts,
    activeGymnast,
    eventRegistrations,
    registerForEvent,
    payEventRegistration,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'discover' | 'my-events' | 'pricing'>('discover');
  const [cat, setCat] = useState<'All' | EventCategory>('All');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Registration flow state
  const [regGymnastId, setRegGymnastId] = useState(activeGymnast?.id || '');
  const [regPackageId, setRegPackageId] = useState('rec-1w');
  const [regIsMember, setRegIsMember] = useState(user.membershipStatus === 'Active');
  const [regEarlyBird, setRegEarlyBird] = useState(true);
  const [regConsent, setRegConsent] = useState(false);

  useEffect(() => {
    const evId = searchParams.get('event');
    if (evId) {
      const found = EVENTS_LIST.find((e) => e.id === evId);
      if (found) openEventSheet(found);
    }
  }, [searchParams]);

  const openEventSheet = (ev: EventItem) => {
    setSelectedEvent(ev);
    setRegGymnastId(activeGymnast?.id || gymnasts[0]?.id || '');
    setRegIsMember(user.membershipStatus === 'Active');
    setRegConsent(false);
    if (ev.track === 'Competitive') setRegPackageId('comp-1w');
    else if (ev.track === 'Tumbling') setRegPackageId('tumb-clinic');
    else setRegPackageId('rec-1w');
  };

  const filteredEvents = useMemo(() => {
    if (cat === 'All') return EVENTS_LIST;
    return EVENTS_LIST.filter((e) => e.category === cat);
  }, [cat]);

  const computedFee = useMemo(() => {
    if (!selectedEvent) return 0;
    if (selectedEvent.hasCampPackages) {
      const trackPrefix = selectedEvent.track === 'Competitive' ? 'comp' : 'rec';
      const targetId = regEarlyBird && regPackageId.endsWith('2w')
        ? `${trackPrefix}-eb`
        : regPackageId;
      const row = HISTORICAL_2026_PRICING.find((r) => r.id === targetId);
      if (row) return regIsMember ? row.memberPrice : row.nonMemberPrice;
    }
    return regIsMember ? selectedEvent.memberFee : selectedEvent.nonMemberFee;
  }, [selectedEvent, regPackageId, regIsMember, regEarlyBird]);

  const selectedPkgLabel = useMemo(() => {
    if (!selectedEvent) return '';
    if (selectedEvent.hasCampPackages) {
      const trackPrefix = selectedEvent.track === 'Competitive' ? 'comp' : 'rec';
      const targetId = regEarlyBird && regPackageId.endsWith('2w')
        ? `${trackPrefix}-eb`
        : regPackageId;
      const row = HISTORICAL_2026_PRICING.find((r) => r.id === targetId);
      return `${row?.packageLabel || 'Camp'} (${regIsMember ? 'Member' : 'Nonmember'})`;
    }
    return `${selectedEvent.category} (${regIsMember ? 'Member' : 'Nonmember'})`;
  }, [selectedEvent, regPackageId, regIsMember, regEarlyBird]);

  const handleRegister = () => {
    if (!selectedEvent) return;
    const gym = gymnasts.find((g) => g.id === regGymnastId);
    if (!gym) {
      showToast('Add a gymnast profile first', 'info');
      navigate('/gymnasts?add=1');
      return;
    }
    if (!regConsent) {
      showToast('Please accept event & safety consent', 'error');
      return;
    }
    registerForEvent({
      eventId: selectedEvent.id,
      eventTitle: selectedEvent.title,
      gymnastId: gym.id,
      gymnastName: `${gym.firstName} ${gym.lastName}`,
      packageLabel: selectedPkgLabel,
      dateSelected: selectedEvent.startDate,
      fee: computedFee,
      status: 'Confirmed',
      consentSigned: true,
    });
    setSelectedEvent(null);
    searchParams.delete('event');
    setSearchParams(searchParams);
    setTab('my-events');
  };

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-extrabold text-slate-900">Events, Camps & Clinics</h1>
          <p className="text-[11px] text-slate-500">Summer camps, clinics, showcases & meets</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => navigate('/competitions')}>
          <Trophy className="h-3.5 w-3.5 text-[#059669]" /> Meets
        </Button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1">
        {(
          [
            { id: 'discover', label: 'Events' },
            { id: 'my-events', label: `My Events (${eventRegistrations.length})` },
            { id: 'pricing', label: '2026 Rates' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
              tab === t.id ? 'bg-white text-[#059669] shadow-sm' : 'text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'discover' && (
        <div key="discover" className="space-y-3 animate-fade-in">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold border shrink-0 cursor-pointer ${
                  cat === c
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredEvents.map((ev) => (
              <Card key={ev.id} className="overflow-hidden">
                <div className="relative h-36 w-full bg-slate-100">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-900 shadow">
                    {ev.category}
                  </span>
                  {ev.isHistorical2026Rate && (
                    <span className="absolute bottom-2 right-2 rounded-lg bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-white">
                      2026 Historical Rate
                    </span>
                  )}
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-extrabold text-slate-900">{ev.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {ev.dateLabel} • {ev.timeLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {ev.venue}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between pt-2.5 border-t border-slate-100">
                    <div className="text-xs">
                      <span className="font-extrabold text-[#059669]">
                        {formatCurrency(ev.memberFee)} Member
                      </span>
                      <span className="text-slate-400"> • {formatCurrency(ev.nonMemberFee)} Non</span>
                    </div>
                    <Button size="sm" onClick={() => openEventSheet(ev)}>
                      Register
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'my-events' && (
        <div key="my-events" className="space-y-2.5 animate-fade-in">
          {eventRegistrations.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500">
              No event or camp registrations yet.
            </Card>
          ) : (
            eventRegistrations.map((er) => (
              <Card key={er.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{er.eventTitle}</p>
                    <p className="text-[11px] text-slate-500">
                      {er.gymnastName} • {er.packageLabel}
                    </p>
                  </div>
                  <Badge variant={er.status === 'Confirmed' ? 'green' : 'amber'}>
                    {er.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Date: {er.dateSelected}</span>
                  <span className="font-extrabold text-slate-900">{formatCurrency(er.fee)}</span>
                </div>
                {er.status === 'Payment Due' && (
                  <Button size="sm" className="w-full" onClick={() => payEventRegistration(er.id)}>
                    Pay & Confirm
                  </Button>
                )}
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'pricing' && (
        <Card className="p-3.5 space-y-3">
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900">
            <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Historical 2026 Pricing (USD):</strong> Recreational covers Beginner–L3;
              Competitive covers Pre-Team, L3–L10. Future dates & rates are configurable.
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 font-bold">Package</th>
                  <th className="py-2 font-bold text-right">Member</th>
                  <th className="py-2 font-bold text-right">Nonmember</th>
                </tr>
              </thead>
              <tbody>
                {HISTORICAL_2026_PRICING.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 pr-2">
                      <p className="font-bold text-slate-900">{row.packageLabel}</p>
                      <p className="text-[10px] text-slate-400">{row.eligibility}</p>
                    </td>
                    <td className="py-2.5 text-right font-extrabold text-[#059669]">
                      ${row.memberPrice}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-slate-700">
                      ${row.nonMemberPrice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Event Detail & Registration Page (Flipkart/Amazon push transition) */}
      <BottomSheet
        open={!!selectedEvent}
        variant="page"
        onClose={() => {
          setSelectedEvent(null);
          searchParams.delete('event');
          setSearchParams(searchParams);
        }}
        title={selectedEvent?.title || ''}
        subtitle={selectedEvent?.eligibility}
      >
        {selectedEvent && (
          <div className="space-y-3.5">
            <img
              src={selectedEvent.image}
              alt={selectedEvent.title}
              className="h-36 w-full rounded-2xl object-cover"
            />
            <p className="text-xs text-slate-600 leading-relaxed">{selectedEvent.description}</p>
            <p className="text-[11px] text-slate-500 bg-slate-50 rounded-xl p-2.5">
              <strong>Instructions:</strong> {selectedEvent.instructions}
            </p>

            {/* Select Gymnast */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Select Gymnast</label>
              <select
                value={regGymnastId}
                onChange={(e) => setRegGymnastId(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold"
              >
                {gymnasts.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.firstName} {g.lastName} ({g.level})
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Camp Package Selector */}
            {selectedEvent.hasCampPackages && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Select Camp Package</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: selectedEvent.track === 'Competitive' ? 'comp-1w' : 'rec-1w',
                      label: '1 Week Camp',
                    },
                    {
                      id: selectedEvent.track === 'Competitive' ? 'comp-2w' : 'rec-2w',
                      label: '2 Weeks Camp',
                    },
                  ].map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setRegPackageId(pkg.id)}
                      className={`rounded-xl border p-2.5 text-xs font-bold cursor-pointer ${
                        regPackageId === pkg.id
                          ? 'border-[#059669] bg-emerald-50 text-[#059669]'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {pkg.label}
                    </button>
                  ))}
                </div>
                {regPackageId.endsWith('2w') && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl p-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regEarlyBird}
                      onChange={(e) => setRegEarlyBird(e.target.checked)}
                      className="accent-emerald-600"
                    />
                    <Tag className="h-3.5 w-3.5" /> Apply Valid Early-Bird Rate (-$5)
                  </label>
                )}
              </div>
            )}

            {/* Membership Rate Toggle */}
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs">
              <span className="font-semibold text-slate-700">Membership Rate</span>
              <div className="flex rounded-lg bg-slate-200 p-0.5">
                <button
                  type="button"
                  onClick={() => setRegIsMember(true)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    regIsMember ? 'bg-white text-[#059669] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Member
                </button>
                <button
                  type="button"
                  onClick={() => setRegIsMember(false)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    !regIsMember ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Nonmember
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={regConsent}
                onChange={(e) => setRegConsent(e.target.checked)}
                className="mt-0.5 accent-[#059669]"
              />
              <span>I agree to the IGC event participation waiver & safety guidelines.</span>
            </label>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-emerald-700 truncate">{selectedPkgLabel}</p>
                <p className="text-base font-extrabold text-emerald-950">
                  Total: {formatCurrency(computedFee)}
                </p>
              </div>
              <Button size="md" className="shrink-0 whitespace-nowrap" onClick={handleRegister}>
                <CheckCircle2 className="h-4 w-4" /> Register Now
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
