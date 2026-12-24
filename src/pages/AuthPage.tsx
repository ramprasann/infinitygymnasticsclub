import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck, Trophy, UserCheck, Users } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Input } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(10, 'Enter a valid 10-digit phone number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const forgotSchema = z.object({
  email: z.string().email('Enter your registered email address'),
});

type Mode = 'splash' | 'onboarding' | 'login' | 'register' | 'forgot';

const ONBOARDING_SLIDES = [
  {
    icon: Trophy,
    title: 'Programs for Every Gymnast',
    desc: 'From Tumblebears Preschool (3.5–4 yrs) and Recreational classes to USAG Competitive Girls.',
    image: '/images/prog-competitive.jpg',
  },
  {
    icon: Users,
    title: 'One Family, Multiple Gymnasts',
    desc: 'Switch between children, track coach-approved skills, report absences, and view schedules.',
    image: '/images/prog-recreational.jpg',
  },
  {
    icon: ShieldCheck,
    title: 'Easy Enrollment, Camps & Billing',
    desc: 'Submit class requests, sign digital consent forms, register for camps, and manage invoices.',
    image: '/images/prog-preschool.jpg',
  },
];

export const AuthPage: React.FC = () => {
  const { hasSeenOnboarding, completeOnboarding, login, registerParent, browseAsGuest, showToast } = useApp();
  const [mode, setMode] = useState<Mode>('splash');
  const [slide, setSlide] = useState(0);
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    if (mode !== 'splash') return;
    const t = setTimeout(() => {
      setMode(hasSeenOnboarding ? 'login' : 'onboarding');
    }, 1350);
    return () => clearTimeout(t);
  }, [mode, hasSeenOnboarding]);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'elena.martinez@example.com', password: 'password123' },
  });

  const regForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '' },
  });

  const forgotForm = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  if (mode === 'splash') {
    return (
      <div className="relative flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#059669] via-[#047857] to-[#064e3b] px-6 text-center text-white overflow-hidden">
        <div className="relative mb-5 animate-splash-logo">
          <span className="absolute -inset-3 rounded-[32px] bg-white/15 animate-ping" />
          <div className="relative rounded-3xl bg-white p-5 shadow-2xl">
            <img src="/images/igc-logo.png" alt="Infinity Gymnastics Club" className="h-20 w-auto object-contain" />
          </div>
        </div>
        <h1 className="text-xl font-extrabold tracking-tight animate-fade-in">
          Infinity Gymnastics Club
        </h1>
        <p className="mt-1 text-xs text-emerald-100 animate-fade-in">El Paso, Texas • Parent Portal</p>
        <div className="mt-8 h-1.5 w-32 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-white animate-splash-bar" />
        </div>
      </div>
    );
  }

  if (mode === 'onboarding') {
    const current = ONBOARDING_SLIDES[slide];
    const Icon = current.icon;
    return (
      <div className="flex h-full flex-col bg-white overflow-hidden">
        <div className="relative h-[52%] w-full overflow-hidden bg-slate-900">
          <img
            key={`img-${slide}`}
            src={current.image}
            alt={current.title}
            className="h-full w-full object-cover opacity-90 animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/20" />
          <button
            type="button"
            onClick={() => {
              completeOnboarding();
              setMode('login');
            }}
            className="absolute top-5 right-5 rounded-full bg-black/45 backdrop-blur px-3.5 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Skip
          </button>
          <div key={`badge-${slide}`} className="absolute bottom-4 left-5 right-5 flex items-center gap-2 text-white animate-fade-in">
            <div className="h-9 w-9 rounded-xl bg-[#059669] flex items-center justify-center shadow">
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              Infinity Gymnastics Club
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-6 safe-bottom">
          <div key={`text-${slide}`} className="animate-push">
            <h2 className="text-xl font-extrabold text-slate-900 leading-snug">{current.title}</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{current.desc}</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-center gap-1.5">
              {ONBOARDING_SLIDES.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === slide ? 'w-6 bg-[#059669]' : 'w-1.5 bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                if (slide < ONBOARDING_SLIDES.length - 1) {
                  setSlide((s) => s + 1);
                } else {
                  completeOnboarding();
                  setMode('login');
                }
              }}
            >
              {slide < ONBOARDING_SLIDES.length - 1 ? 'Continue' : 'Get Started'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#f5f6fa] px-5 py-6 safe-top safe-bottom">
      <div className="mx-auto mb-5 flex flex-col items-center text-center">
        <div className="rounded-2xl bg-white p-3 shadow-sm border border-slate-100">
          <img src="/images/igc-logo.png" alt="IGC Logo" className="h-12 w-auto object-contain" />
        </div>
        <h1 className="mt-3 text-lg font-extrabold text-slate-900">
          {mode === 'login'
            ? 'Welcome Back, Parent'
            : mode === 'register'
              ? 'Create Parent Account'
              : 'Reset Password'}
        </h1>
        <p className="text-xs text-slate-500">Infinity Gymnastics Club • El Paso, TX</p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100">
        {mode === 'login' && (
          <form
            onSubmit={loginForm.handleSubmit((v) => login(v.email))}
            className="space-y-3.5"
          >
            <Input
              label="Email Address"
              type="email"
              placeholder="parent@example.com"
              error={loginForm.formState.errors.email?.message}
              {...loginForm.register('email')}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPw ? 'text' : 'password'}
                placeholder="••••••"
                error={loginForm.formState.errors.password?.message}
                {...loginForm.register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-[31px] text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <Button type="submit" size="lg" className="w-full">
              Sign In
            </Button>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3 flex items-center justify-between gap-2">
              <div className="text-[11px] text-emerald-900">
                <p className="font-bold flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5 text-[#059669]" /> Demo Parent Ready
                </p>
                <p className="text-emerald-700">Pre-loaded with Sofia & Mateo</p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => login('elena.martinez@example.com', 'Elena Martinez')}
              >
                Quick Demo
              </Button>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form
            onSubmit={regForm.handleSubmit((v) => registerParent(v.name, v.email, v.phone))}
            className="space-y-3"
          >
            <Input
              label="Parent / Guardian Full Name"
              placeholder="e.g. Maria Gonzalez"
              error={regForm.formState.errors.name?.message}
              {...regForm.register('name')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="maria@example.com"
              error={regForm.formState.errors.email?.message}
              {...regForm.register('email')}
            />
            <Input
              label="Mobile Phone"
              type="tel"
              placeholder="915-555-0100"
              error={regForm.formState.errors.phone?.message}
              {...regForm.register('phone')}
            />
            <Input
              label="Create Password"
              type="password"
              placeholder="Minimum 6 characters"
              error={regForm.formState.errors.password?.message}
              {...regForm.register('password')}
            />
            <Button type="submit" size="lg" className="w-full mt-2">
              Create Account
            </Button>
          </form>
        )}

        {mode === 'forgot' && (
          <form
            onSubmit={forgotForm.handleSubmit((v) => {
              showToast(`Password reset link sent to ${v.email}`);
              setMode('login');
            })}
            className="space-y-3.5"
          >
            <p className="text-xs text-slate-600">
              Enter your email address and we’ll send instructions to reset your parent portal password.
            </p>
            <Input
              label="Registered Email"
              type="email"
              placeholder="parent@example.com"
              error={forgotForm.formState.errors.email?.message}
              {...forgotForm.register('email')}
            />
            <Button type="submit" size="lg" className="w-full">
              <CheckCircle2 className="h-4 w-4" /> Send Reset Link
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setMode('login')}>
              Back to Sign In
            </Button>
          </form>
        )}
      </div>

      <div className="mt-4 space-y-2.5 text-center">
        {mode === 'login' ? (
          <p className="text-xs text-slate-600">
            New to Infinity Gymnastics?{' '}
            <button
              type="button"
              onClick={() => setMode('register')}
              className="font-bold text-[#059669] hover:underline cursor-pointer"
            >
              Register Parent Account
            </button>
          </p>
        ) : (
          <p className="text-xs text-slate-600">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => setMode('login')}
              className="font-bold text-[#059669] hover:underline cursor-pointer"
            >
              Sign In
            </button>
          </p>
        )}

        <button
          type="button"
          onClick={browseAsGuest}
          className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
        >
          Browse Programs & Schedule as Guest
        </button>
      </div>
    </div>
  );
};
