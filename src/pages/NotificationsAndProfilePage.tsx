import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCheck,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Image,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, BottomSheet, Button, Card, Input } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';
import { CLUB_INFO } from '@/data/igcData';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();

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
            <h1 className="text-base font-extrabold text-slate-900">Notifications</h1>
            <p className="text-[11px] text-slate-500">Reminders, approvals & billing alerts</p>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-3.5 w-3.5" /> Mark all
        </Button>
      </div>

      <div className="space-y-2">
        {notifications.map((n) => (
          <Card
            key={n.id}
            onClick={() => {
              markNotificationRead(n.id);
              navigate(n.targetPath);
            }}
            className={`p-3.5 ${
              n.read ? 'opacity-80' : 'bg-emerald-50/40 border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <Badge variant={n.read ? 'slate' : 'purple'}>{n.category}</Badge>
              <span className="text-[10px] text-slate-400">{n.timestamp}</span>
            </div>
            <p className="text-xs font-extrabold text-slate-900 mt-1.5">{n.title}</p>
            <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    gymnasts,
    totalDue,
    logout,
    resetDemoData,
    preschoolMinAge,
    setPreschoolMinAge,
    showToast,
  } = useApp();

  const [contactOpen, setContactOpen] = useState(false);
  const [legalSheet, setLegalSheet] = useState<'privacy' | 'terms' | null>(null);
  const [msg, setMsg] = useState('');

  const menuRows = [
    { label: 'My Gymnasts', sub: `${gymnasts.length} profiles`, icon: Users, to: '/gymnasts' },
    { label: 'Membership & Billing', sub: totalDue > 0 ? `$${totalDue} due` : 'Up to date', icon: CreditCard, to: '/payments' },
    { label: 'Documents & Consent', sub: 'Waivers & medical forms', icon: FileText, to: '/documents' },
    { label: 'Private Training', sub: '1-on-1 coach requests', icon: Clock, to: '/private-training' },
    { label: 'Competitions & Meets', sub: 'Calendar & checklists', icon: Trophy, to: '/competitions' },
    { label: 'IGC Coaching Staff', sub: 'Meet our coaches', icon: Users, to: '/coaches' },
    { label: 'Official Photo Gallery', sub: 'Team & facility photos', icon: Image, to: '/gallery' },
    { label: 'Parent Resources & FAQs', sub: 'Guides & dress code', icon: BookOpen, to: '/resources' },
  ];

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      {/* Parent Card */}
      <Card className="p-4 flex items-center gap-3.5">
        <div className="h-14 w-14 rounded-2xl bg-[#059669] text-white text-lg font-extrabold flex items-center justify-center shrink-0">
          {user.avatarInitials}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-extrabold text-slate-900 truncate">{user.name}</h1>
          <p className="text-xs text-slate-500 truncate">{user.email}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <Badge variant="purple">{user.membershipStatus}</Badge>
            <span className="text-[10px] text-slate-400">{user.membershipSeason}</span>
          </div>
        </div>
      </Card>

      {/* Menu Grid */}
      <Card className="divide-y divide-slate-100 overflow-hidden">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.label}
              type="button"
              onClick={() => navigate(row.to)}
              className="flex w-full items-center justify-between px-4 py-3 hover:bg-slate-50 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{row.label}</p>
                  <p className="text-[11px] text-slate-500">{row.sub}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          );
        })}
      </Card>

      {/* Configurable Preschool Eligibility Setting */}
      <Card className="p-3.5 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-slate-900">Preschool Min Age (Config)</p>
          <p className="text-[11px] text-slate-500">Current: {preschoolMinAge}–4 yrs</p>
        </div>
        <select
          value={preschoolMinAge}
          onChange={(e) => setPreschoolMinAge(Number(e.target.value))}
          className="h-8 rounded-xl border border-slate-200 px-2 text-xs font-bold"
        >
          <option value={3}>3.0 yrs</option>
          <option value={3.5}>3.5 yrs</option>
          <option value={4}>4.0 yrs</option>
        </select>
      </Card>

      {/* Official Club Contact & Hours */}
      <Card className="p-4 space-y-2.5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#059669]">
          Infinity Gymnastics Club • Contact
        </h2>
        <p className="text-xs text-slate-700 flex items-start gap-2">
          <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <span>{CLUB_INFO.address}</span>
        </p>
        <div className="text-xs text-slate-600 flex items-start gap-2">
          <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <div>
            {CLUB_INFO.hours.map((h) => (
              <p key={h.day}>
                <strong>{h.day}:</strong> {h.time}
              </p>
            ))}
            <p className="text-[10px] text-slate-400">Time zone: {CLUB_INFO.timezone}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 pt-1">
          <a
            href={`tel:${CLUB_INFO.phone}`}
            className="flex flex-col items-center gap-1 rounded-xl bg-slate-100 py-2 text-[10px] font-bold text-slate-700"
          >
            <Phone className="h-3.5 w-3.5 text-[#059669]" /> Call
          </a>
          <a
            href={`sms:${CLUB_INFO.sms}`}
            className="flex flex-col items-center gap-1 rounded-xl bg-slate-100 py-2 text-[10px] font-bold text-slate-700"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#059669]" /> SMS
          </a>
          <a
            href={`mailto:${CLUB_INFO.email}`}
            className="flex flex-col items-center gap-1 rounded-xl bg-slate-100 py-2 text-[10px] font-bold text-slate-700"
          >
            <Mail className="h-3.5 w-3.5 text-[#059669]" /> Email
          </a>
          <a
            href={CLUB_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-1 rounded-xl bg-slate-100 py-2 text-[10px] font-bold text-slate-700"
          >
            <MapPin className="h-3.5 w-3.5 text-[#059669]" /> Map
          </a>
        </div>

        <Button size="sm" variant="outline" className="w-full" onClick={() => setContactOpen(true)}>
          Send Message to Front Desk
        </Button>
      </Card>

      {/* Legal & Account Actions */}
      <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-slate-500">
        <button type="button" onClick={() => setLegalSheet('privacy')} className="hover:underline cursor-pointer">
          Privacy Policy
        </button>
        <span>•</span>
        <button type="button" onClick={() => setLegalSheet('terms')} className="hover:underline cursor-pointer">
          Terms of Use
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 pb-2">
        <Button variant="outline" size="sm" onClick={resetDemoData}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
        </Button>
        <Button variant="danger" size="sm" onClick={logout}>
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </Button>
      </div>

      <BottomSheet
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Contact Front Desk"
        subtitle={CLUB_INFO.email}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!msg.trim()) return;
            showToast('Message sent to IGC front desk (demo)');
            setMsg('');
            setContactOpen(false);
          }}
          className="space-y-3"
        >
          <Input label="Subject" defaultValue="Class / Enrollment Question" />
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Message</label>
            <textarea
              rows={3}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="How can our staff help?"
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
            />
          </div>
          <Button type="submit" size="lg" className="w-full">
            Send Message
          </Button>
        </form>
      </BottomSheet>

      <BottomSheet
        open={!!legalSheet}
        onClose={() => setLegalSheet(null)}
        title={legalSheet === 'privacy' ? 'Privacy Policy (Sample)' : 'Terms of Use (Sample)'}
      >
        <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
          <p className="flex items-center gap-1.5 font-bold text-slate-900">
            <Shield className="h-4 w-4 text-[#059669]" /> Infinity Gymnastics Club — El Paso, TX
          </p>
          <p>
            This parent portal stores demo state locally in your browser using fictional personal
            data. Official club policies, waivers, and tuition agreements are finalized with IGC
            front-desk staff upon enrollment approval.
          </p>
        </div>
      </BottomSheet>
    </div>
  );
};
