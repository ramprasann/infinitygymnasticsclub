import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, BottomSheet, Button, Card } from '@/components/ui/primitives';
import { ProgressRing } from '@/components/ui/Visuals';
import { useApp } from '@/context/AppContext';
import { downloadSampleReceipt, formatCurrency } from '@/lib/utils';
import type { Invoice } from '@/types';

export const PaymentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, invoices, totalDue, payInvoice, renewMembership } = useApp();
  const [payTarget, setPayTarget] = useState<Invoice | null>(null);
  const [method, setMethod] = useState('Visa •••• 4242');

  const handleCheckout = (simulateFail = false) => {
    if (!payTarget) return;
    const ok = payInvoice(payTarget.id, method, simulateFail);
    if (ok) setPayTarget(null);
  };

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
          <h1 className="text-base font-extrabold text-slate-900">Membership & Payments</h1>
          <p className="text-[11px] text-slate-500">Balances, invoices & simulated checkout</p>
        </div>
      </div>

      {/* Membership Card */}
      <Card className="p-4 bg-[#059669] text-white border-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              IGC Annual Membership
            </p>
            <h2 className="text-base font-extrabold mt-0.5">{user.membershipSeason}</h2>
            <p className="text-xs text-emerald-100 mt-0.5">
              Status: {user.membershipStatus} • Expires {user.membershipExpires}
            </p>
          </div>
          <ShieldCheck className="h-8 w-8 text-white/80" />
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] bg-white/15 rounded-xl px-3 py-2">
          <span>Member camp & clinic discounts active</span>
          <button
            type="button"
            onClick={renewMembership}
            className="font-extrabold underline cursor-pointer"
          >
            Renew
          </button>
        </div>
      </Card>

      {/* Balance Summary with Animated Paid Ratio Ring */}
      {(() => {
        const totalAll = invoices.reduce((s, i) => s + i.amount, 0);
        const paidTotal = invoices
          .filter((i) => i.status === 'Paid')
          .reduce((s, i) => s + i.amount, 0);
        const paidPct = totalAll > 0 ? Math.round((paidTotal / totalAll) * 100) : 100;
        return (
          <Card className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ProgressRing percent={paidPct} size={48} strokeWidth={5} />
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Outstanding Balance</p>
                <p className="text-lg font-extrabold text-slate-900">{formatCurrency(totalDue)}</p>
                <p className="text-[10px] text-slate-400">
                  {formatCurrency(paidTotal)} paid of {formatCurrency(totalAll)}
                </p>
              </div>
            </div>
            <Badge variant={totalDue > 0 ? 'rose' : 'green'}>
              {totalDue > 0 ? 'Action Needed' : 'All Paid'}
            </Badge>
          </Card>
        );
      })()}

      {/* Invoices List */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Itemized Invoices & Receipts
        </h3>
        {invoices.map((inv) => (
          <Card key={inv.id} className="p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="slate">{inv.category}</Badge>
                  <span className="text-[10px] text-slate-400">{inv.id}</span>
                </div>
                <p className="text-xs font-extrabold text-slate-900 mt-1">{inv.title}</p>
                <p className="text-[11px] text-slate-500">
                  {inv.gymnastName} • Due {inv.dueDate}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-slate-900">{formatCurrency(inv.amount)}</p>
                <Badge
                  variant={
                    inv.status === 'Paid' ? 'green' : inv.status === 'Failed' ? 'rose' : 'amber'
                  }
                >
                  {inv.status}
                </Badge>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-2.5 space-y-1 text-[11px] text-slate-600">
              {inv.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.label}</span>
                  <span className="font-semibold">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              {inv.status !== 'Paid' ? (
                <Button size="sm" className="w-full" onClick={() => setPayTarget(inv)}>
                  {inv.status === 'Failed' ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" /> Retry Payment
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-3.5 w-3.5" /> Pay {formatCurrency(inv.amount)}
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => downloadSampleReceipt(inv)}
                >
                  <Download className="h-3.5 w-3.5" /> Download Sample Receipt
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Simulated Checkout Sheet */}
      <BottomSheet
        open={!!payTarget}
        onClose={() => setPayTarget(null)}
        title="Simulated Checkout"
        subtitle="Demo only — no real payment processed"
      >
        {payTarget && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-3.5 text-xs space-y-1">
              <p className="font-extrabold text-slate-900">{payTarget.title}</p>
              <p className="text-slate-500">{payTarget.gymnastName}</p>
              <p className="text-base font-extrabold text-[#059669] pt-1">
                Amount Due: {formatCurrency(payTarget.amount)}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Payment Method</label>
              {['Visa •••• 4242', 'Apple Pay', 'Google Pay'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-xs font-bold cursor-pointer ${
                    method === m
                      ? 'border-[#059669] bg-emerald-50 text-[#059669]'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <span>{m}</span>
                  {method === m && <CheckCircle2 className="h-4 w-4" />}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <Button size="lg" className="w-full" onClick={() => handleCheckout(false)}>
                <CheckCircle2 className="h-4 w-4" /> Complete Demo Payment
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-rose-600"
                onClick={() => handleCheckout(true)}
              >
                Simulate Card Decline (Test Retry)
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
