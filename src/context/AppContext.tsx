import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  COMPETITIONS,
  INITIAL_DOCUMENTS,
  INITIAL_ENROLLMENTS,
  INITIAL_EVENT_REGS,
  INITIAL_GYMNASTS,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRIVATE_REQUESTS,
  INITIAL_USER,
} from '@/data/igcData';
import type {
  AbsenceReport,
  CompetitionItem,
  DocumentRecord,
  EnrollmentRequest,
  EventRegistration,
  Gymnast,
  Invoice,
  NotificationItem,
  PrivateTrainingRequest,
  ProgramCategory,
  UserAccount,
} from '@/types';

interface PersistedState {
  isAuthenticated: boolean;
  hasSeenOnboarding: boolean;
  user: UserAccount;
  gymnasts: Gymnast[];
  activeGymnastId: string;
  enrollments: EnrollmentRequest[];
  eventRegistrations: EventRegistration[];
  privateRequests: PrivateTrainingRequest[];
  competitions: CompetitionItem[];
  invoices: Invoice[];
  documents: DocumentRecord[];
  notifications: NotificationItem[];
  absences: AbsenceReport[];
  savedProgramIds: ProgramCategory[];
  savedArticleIds: string[];
  classReminders: Record<string, boolean>;
  preschoolMinAge: number;
}

const STORAGE_KEY = 'igc_parent_app_state_v1';

const defaultState: PersistedState = {
  isAuthenticated: false,
  hasSeenOnboarding: false,
  user: INITIAL_USER,
  gymnasts: INITIAL_GYMNASTS,
  activeGymnastId: INITIAL_GYMNASTS[0].id,
  enrollments: INITIAL_ENROLLMENTS,
  eventRegistrations: INITIAL_EVENT_REGS,
  privateRequests: INITIAL_PRIVATE_REQUESTS,
  competitions: COMPETITIONS,
  invoices: INITIAL_INVOICES,
  documents: INITIAL_DOCUMENTS,
  notifications: INITIAL_NOTIFICATIONS,
  absences: [],
  savedProgramIds: ['competitive-girls', 'recreational'],
  savedArticleIds: ['res1'],
  classReminders: { s1: true, s6: true },
  preschoolMinAge: 3.5,
};

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue extends PersistedState {
  activeGymnast: Gymnast | undefined;
  unreadNotifications: number;
  totalDue: number;
  toast: ToastMessage | null;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  login: (email: string, name?: string) => void;
  registerParent: (name: string, email: string, phone: string) => void;
  browseAsGuest: () => void;
  completeOnboarding: () => void;
  logout: () => void;
  resetDemoData: () => void;
  setActiveGymnastId: (id: string) => void;
  addGymnast: (g: Omit<Gymnast, 'id' | 'skills' | 'attendance' | 'achievements' | 'coachFeedback'>) => Gymnast;
  updateGymnast: (id: string, patch: Partial<Gymnast>) => void;
  reportAbsence: (report: Omit<AbsenceReport, 'id' | 'makeupStatus'>) => void;
  submitEnrollment: (req: Omit<EnrollmentRequest, 'id' | 'submittedAt'>) => EnrollmentRequest;
  simulateApproveEnrollment: (id: string) => void;
  payEnrollmentFee: (id: string) => void;
  cancelEnrollment: (id: string) => void;
  registerForEvent: (reg: Omit<EventRegistration, 'id' | 'createdAt'>) => EventRegistration;
  payEventRegistration: (id: string) => void;
  submitPrivateTraining: (req: Omit<PrivateTrainingRequest, 'id' | 'createdAt' | 'status'>) => void;
  simulateApprovePrivate: (id: string) => void;
  cancelPrivateTraining: (id: string) => void;
  toggleCompetitionConfirm: (compId: string, gymnastId: string) => void;
  payInvoice: (invoiceId: string, method: string, simulateFail?: boolean) => boolean;
  renewMembership: () => void;
  signDocument: (docId: string, signatureName: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toggleSavedProgram: (id: ProgramCategory) => void;
  toggleSavedArticle: (id: string) => void;
  toggleClassReminder: (slotId: string) => void;
  setPreschoolMinAge: (age: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...defaultState, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return defaultState;
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = String(Date.now());
    setToast({ id, text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const activeGymnast = useMemo(
    () => state.gymnasts.find((g) => g.id === state.activeGymnastId) || state.gymnasts[0],
    [state.gymnasts, state.activeGymnastId],
  );

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const totalDue = useMemo(
    () => state.invoices.filter((i) => i.status !== 'Paid').reduce((acc, i) => acc + i.amount, 0),
    [state.invoices],
  );

  const login = (email: string, name?: string) => {
    setState((s) => ({
      ...s,
      isAuthenticated: true,
      user: {
        ...s.user,
        email,
        name: name || s.user.name,
        isGuest: false,
      },
    }));
    showToast('Welcome back to Infinity Gymnastics Club!');
  };

  const registerParent = (name: string, email: string, phone: string) => {
    const initials = name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    setState((s) => ({
      ...s,
      isAuthenticated: true,
      hasSeenOnboarding: true,
      gymnasts: [],
      activeGymnastId: '',
      enrollments: [],
      invoices: [],
      user: {
        id: `u-${Date.now()}`,
        name,
        email,
        phone,
        avatarInitials: initials || 'PG',
        membershipStatus: 'Non-Member',
        membershipSeason: '2026–2027 Season',
        membershipExpires: '—',
        isGuest: false,
      },
    }));
    showToast('Account created! Add your first gymnast to get started.');
  };

  const browseAsGuest = () => {
    setState((s) => ({
      ...s,
      isAuthenticated: true,
      hasSeenOnboarding: true,
      user: { ...s.user, isGuest: true, name: 'Guest Parent', avatarInitials: 'GP' },
    }));
    showToast('Browsing in Guest Mode', 'info');
  };

  const completeOnboarding = () => {
    setState((s) => ({ ...s, hasSeenOnboarding: true }));
  };

  const logout = () => {
    setState((s) => ({ ...s, isAuthenticated: false }));
    showToast('Signed out', 'info');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...defaultState, isAuthenticated: true, hasSeenOnboarding: true });
    showToast('Demo data restored to defaults');
  };

  const setActiveGymnastId = (id: string) => setState((s) => ({ ...s, activeGymnastId: id }));

  const addGymnast: AppContextValue['addGymnast'] = (g) => {
    const created: Gymnast = {
      ...g,
      id: `g-${Date.now()}`,
      skills: [
        { id: `sk-${Date.now()}-1`, apparatus: 'Floor', name: 'Forward Roll & Bridge', status: 'In Progress' },
        { id: `sk-${Date.now()}-2`, apparatus: 'Beam', name: 'Relevé Walk & Pivot Turn', status: 'In Progress' },
      ],
      attendance: [],
      achievements: [],
      coachFeedback: 'New gymnast profile created. Coach assessment pending first class.',
    };
    setState((s) => ({
      ...s,
      gymnasts: [...s.gymnasts, created],
      activeGymnastId: created.id,
    }));
    showToast(`${created.firstName} added to your family profile!`);
    return created;
  };

  const updateGymnast = (id: string, patch: Partial<Gymnast>) => {
    setState((s) => ({
      ...s,
      gymnasts: s.gymnasts.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    showToast('Gymnast profile updated');
  };

  const reportAbsence: AppContextValue['reportAbsence'] = (report) => {
    const newReport: AbsenceReport = {
      ...report,
      id: `abs-${Date.now()}`,
      makeupStatus: report.requestMakeup ? 'Pending' : 'N/A',
    };
    setState((s) => ({
      ...s,
      absences: [newReport, ...s.absences],
      gymnasts: s.gymnasts.map((g) =>
        g.id === report.gymnastId
          ? {
              ...g,
              attendance: [
                { id: `att-${Date.now()}`, date: report.date, classTitle: g.programName, status: 'Excused' },
                ...g.attendance,
              ],
            }
          : g,
      ),
    }));
    showToast(report.requestMakeup ? 'Absence reported & makeup requested' : 'Absence reported');
  };

  const submitEnrollment: AppContextValue['submitEnrollment'] = (req) => {
    const created: EnrollmentRequest = {
      ...req,
      id: `enr-${Date.now()}`,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setState((s) => ({
      ...s,
      enrollments: [created, ...s.enrollments],
      notifications:
        created.status === 'Pending Club Approval'
          ? [
              {
                id: `n-${Date.now()}`,
                title: 'Enrollment Request Submitted',
                body: `${created.gymnastName} — ${created.programName} (${created.level}) is pending club approval.`,
                category: 'Enrollment',
                timestamp: 'Just now',
                read: false,
                targetPath: '/classes?tab=my-classes',
              },
              ...s.notifications,
            ]
          : s.notifications,
    }));
    showToast(
      created.status === 'Draft' ? 'Enrollment draft saved' : 'Enrollment request submitted for club approval!',
    );
    return created;
  };

  const simulateApproveEnrollment = (id: string) => {
    setState((s) => {
      const target = s.enrollments.find((e) => e.id === id);
      if (!target) return s;
      const newInvoice: Invoice = {
        id: `INV-${Date.now().toString().slice(-5)}`,
        title: `${target.programName} (${target.level})`,
        category: 'Tuition',
        gymnastName: target.gymnastName,
        dueDate: new Date().toISOString().slice(0, 10),
        amount: target.monthlyFee + target.registrationFee,
        status: 'Due',
        items: [
          { label: `${target.programName} Monthly Tuition`, amount: target.monthlyFee },
          ...(target.registrationFee > 0 ? [{ label: 'Annual Registration Fee', amount: target.registrationFee }] : []),
        ],
      };
      return {
        ...s,
        enrollments: s.enrollments.map((e) =>
          e.id === id ? { ...e, status: 'Approved — Payment Due' } : e,
        ),
        invoices: [newInvoice, ...s.invoices],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: 'Enrollment Approved by IGC!',
            body: `${target.gymnastName} was approved for ${target.programName}. Complete payment to activate.`,
            category: 'Enrollment',
            timestamp: 'Just now',
            read: false,
            targetPath: '/payments',
          },
          ...s.notifications,
        ],
      };
    });
    showToast('Club approval simulated! Invoice generated.');
  };

  const payEnrollmentFee = (id: string) => {
    setState((s) => {
      const target = s.enrollments.find((e) => e.id === id);
      if (!target) return s;
      return {
        ...s,
        enrollments: s.enrollments.map((e) => (e.id === id ? { ...e, status: 'Active' } : e)),
        gymnasts: s.gymnasts.map((g) =>
          g.id === target.gymnastId
            ? { ...g, programId: target.programId, programName: target.programName, level: target.level }
            : g,
        ),
        invoices: s.invoices.map((inv) =>
          inv.title.includes(target.programName) && inv.status === 'Due'
            ? { ...inv, status: 'Paid', paidAt: new Date().toISOString().slice(0, 10), method: 'Visa •••• 4242' }
            : inv,
        ),
      };
    });
    showToast('Payment complete! Class enrollment is now Active.');
  };

  const cancelEnrollment = (id: string) => {
    setState((s) => ({
      ...s,
      enrollments: s.enrollments.map((e) => (e.id === id ? { ...e, status: 'Cancelled' } : e)),
    }));
    showToast('Enrollment request cancelled', 'info');
  };

  const registerForEvent: AppContextValue['registerForEvent'] = (reg) => {
    const created: EventRegistration = {
      ...reg,
      id: `er-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const inv: Invoice = {
      id: `INV-EV-${Date.now().toString().slice(-4)}`,
      title: `${reg.eventTitle} (${reg.packageLabel})`,
      category: reg.packageLabel.toLowerCase().includes('camp') ? 'Camp' : 'Clinic',
      gymnastName: reg.gymnastName,
      dueDate: reg.dateSelected,
      amount: reg.fee,
      status: reg.status === 'Confirmed' ? 'Paid' : 'Due',
      paidAt: reg.status === 'Confirmed' ? new Date().toISOString().slice(0, 10) : undefined,
      method: reg.status === 'Confirmed' ? 'Visa •••• 4242' : undefined,
      items: [{ label: `${reg.eventTitle} — ${reg.packageLabel}`, amount: reg.fee }],
    };
    setState((s) => ({
      ...s,
      eventRegistrations: [created, ...s.eventRegistrations],
      invoices: [inv, ...s.invoices],
    }));
    showToast('Event registration saved!');
    return created;
  };

  const payEventRegistration = (id: string) => {
    setState((s) => ({
      ...s,
      eventRegistrations: s.eventRegistrations.map((er) =>
        er.id === id ? { ...er, status: 'Confirmed' } : er,
      ),
    }));
    showToast('Event payment confirmed!');
  };

  const submitPrivateTraining: AppContextValue['submitPrivateTraining'] = (req) => {
    const created: PrivateTrainingRequest = {
      ...req,
      id: `pt-${Date.now()}`,
      status: 'Pending Club Approval',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((s) => ({ ...s, privateRequests: [created, ...s.privateRequests] }));
    showToast('Private training request sent for club approval!');
  };

  const simulateApprovePrivate = (id: string) => {
    setState((s) => ({
      ...s,
      privateRequests: s.privateRequests.map((p) => (p.id === id ? { ...p, status: 'Approved' } : p)),
    }));
    showToast('Private session approved by club!');
  };

  const cancelPrivateTraining = (id: string) => {
    setState((s) => ({
      ...s,
      privateRequests: s.privateRequests.map((p) => (p.id === id ? { ...p, status: 'Cancelled' } : p)),
    }));
    showToast('Private training request cancelled', 'info');
  };

  const toggleCompetitionConfirm = (compId: string, gymnastId: string) => {
    setState((s) => ({
      ...s,
      competitions: s.competitions.map((c) => {
        if (c.id !== compId) return c;
        const exists = c.confirmedGymnastIds.includes(gymnastId);
        return {
          ...c,
          confirmedGymnastIds: exists
            ? c.confirmedGymnastIds.filter((id) => id !== gymnastId)
            : [...c.confirmedGymnastIds, gymnastId],
        };
      }),
    }));
    showToast('Competition participation updated');
  };

  const payInvoice = (invoiceId: string, method: string, simulateFail = false) => {
    if (simulateFail) {
      setState((s) => ({
        ...s,
        invoices: s.invoices.map((i) => (i.id === invoiceId ? { ...i, status: 'Failed' } : i)),
      }));
      showToast('Payment declined (simulated). Please retry.', 'error');
      return false;
    }
    setState((s) => ({
      ...s,
      invoices: s.invoices.map((i) =>
        i.id === invoiceId
          ? { ...i, status: 'Paid', paidAt: new Date().toISOString().slice(0, 10), method }
          : i,
      ),
    }));
    showToast('Payment successful! Receipt ready.');
    return true;
  };

  const renewMembership = () => {
    setState((s) => ({
      ...s,
      user: {
        ...s.user,
        membershipStatus: 'Active',
        membershipSeason: '2026–2027 Season',
        membershipExpires: '2027-08-31',
      },
    }));
    showToast('Annual IGC Membership renewed!');
  };

  const signDocument = (docId: string, signatureName: string) => {
    setState((s) => ({
      ...s,
      documents: s.documents.map((d) =>
        d.id === docId
          ? {
              ...d,
              status: 'Signed',
              signedBy: signatureName,
              signedAt: new Date().toISOString().slice(0, 10),
            }
          : d,
      ),
    }));
    showToast('Document e-signed successfully!');
  };

  const markNotificationRead = (id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked read');
  };

  const toggleSavedProgram = (id: ProgramCategory) => {
    setState((s) => ({
      ...s,
      savedProgramIds: s.savedProgramIds.includes(id)
        ? s.savedProgramIds.filter((p) => p !== id)
        : [...s.savedProgramIds, id],
    }));
  };

  const toggleSavedArticle = (id: string) => {
    setState((s) => ({
      ...s,
      savedArticleIds: s.savedArticleIds.includes(id)
        ? s.savedArticleIds.filter((a) => a !== id)
        : [...s.savedArticleIds, id],
    }));
  };

  const toggleClassReminder = (slotId: string) => {
    setState((s) => ({
      ...s,
      classReminders: { ...s.classReminders, [slotId]: !s.classReminders[slotId] },
    }));
    showToast('Class reminder preference updated');
  };

  const setPreschoolMinAge = (age: number) => {
    setState((s) => ({ ...s, preschoolMinAge: age }));
    showToast(`Preschool min age configured to ${age} yrs`);
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        activeGymnast,
        unreadNotifications,
        totalDue,
        toast,
        showToast,
        login,
        registerParent,
        browseAsGuest,
        completeOnboarding,
        logout,
        resetDemoData,
        setActiveGymnastId,
        addGymnast,
        updateGymnast,
        reportAbsence,
        submitEnrollment,
        simulateApproveEnrollment,
        payEnrollmentFee,
        cancelEnrollment,
        registerForEvent,
        payEventRegistration,
        submitPrivateTraining,
        simulateApprovePrivate,
        cancelPrivateTraining,
        toggleCompetitionConfirm,
        payInvoice,
        renewMembership,
        signDocument,
        markNotificationRead,
        markAllNotificationsRead,
        toggleSavedProgram,
        toggleSavedArticle,
        toggleClassReminder,
        setPreschoolMinAge,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
