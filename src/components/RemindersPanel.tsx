import { useState, type FormEvent } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import type { EmiPayment, LoanRecord, ReminderSetting } from '../types/loan';
import {
  formatDisplayDate,
  formatINR,
  getLoanPaymentStats,
  getNextEmiInfo,
} from '../utils/loanMath';

interface RemindersPanelProps {
  loans: LoanRecord[];
  payments: EmiPayment[];
  reminders: ReminderSetting[];
  onToggleReminder: (id: string) => void;
  onAddReminder: (reminder: ReminderSetting) => void;
  onDeleteReminder: (id: string) => void;
}

export function RemindersPanel({
  loans,
  payments,
  reminders,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
}: RemindersPanelProps) {
  const [loanId, setLoanId] = useState(loans[0]?.id ?? '');
  const [daysBefore, setDaysBefore] = useState(3);
  const [customLabel, setCustomLabel] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const target = loans.find((l) => l.id === loanId) ?? loans[0];
    if (!target) return;
    onAddReminder({
      id: `rem-${Date.now()}`,
      loanId: target.id,
      daysBefore: Number(daysBefore),
      enabled: true,
      customLabel: customLabel.trim() || `Prepare ${formatINR(target.emiAmount)} EMI balance`,
      dismissedForDate: null,
    });
    setCustomLabel('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1D21]">EMI Reminders</h1>
        <p className="text-sm text-[#475569] mt-1">
          Stay ahead of bank debits with pre-due countdown alerts. WhatsApp & SMS delivery are planned for the cloud release.
        </p>
      </div>

      {/* Add reminder */}
      <form onSubmit={handleAdd} className="border border-[#E2E8F0] rounded-xl bg-white p-6">
        <h2 className="text-base font-semibold text-[#0F1D21] mb-4">Create custom alert</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="rem-loan" className="block text-xs font-medium text-[#334155] mb-1.5">
              Loan
            </label>
            <select
              id="rem-loan"
              value={loanId}
              onChange={(e) => setLoanId(e.target.value)}
              disabled={loans.length === 0}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white"
            >
              {loans.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rem-days" className="block text-xs font-medium text-[#334155] mb-1.5">
              Remind Before
            </label>
            <select
              id="rem-days"
              value={daysBefore}
              onChange={(e) => setDaysBefore(Number(e.target.value))}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white"
            >
              <option value={7}>7 days before</option>
              <option value={5}>5 days before</option>
              <option value={3}>3 days before</option>
              <option value={1}>1 day before</option>
            </select>
          </div>
          <div>
            <label htmlFor="rem-label" className="block text-xs font-medium text-[#334155] mb-1.5">
              Reminder Note
            </label>
            <input
              id="rem-label"
              type="text"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="e.g., Transfer money from savings"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21]"
            />
          </div>
          <button
            type="submit"
            disabled={loans.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap h-[38px]"
          >
            <Plus className="w-4 h-4" />
            Add Reminder
          </button>
        </div>
      </form>

      {/* Active Reminders List */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white divide-y divide-[#E2E8F0]">
        {reminders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No reminders configured yet.
          </div>
        ) : (
          reminders.map((rem) => {
            const loan = loans.find((l) => l.id === rem.loanId);
            if (!loan) return null;
            const stats = getLoanPaymentStats(loan, payments);
            const next = getNextEmiInfo(loan, stats.totalEmisPaid);
            const isUrgent = next.daysRemaining <= rem.daysBefore && rem.enabled;

            return (
              <div
                key={rem.id}
                className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F9FAFB]"
              >
                <div className="flex items-start gap-3.5">
                  <Bell
                    className={`w-4 h-4 mt-1 shrink-0 ${
                      isUrgent ? 'text-[#B45309]' : 'text-[#64748B]'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0F1D21]">{loan.name}</p>
                    <p className="text-xs text-[#475569] mt-0.5">{rem.customLabel}</p>
                    <p className="text-xs text-[#64748B] mt-1 font-mono tabular-nums">
                      Alert {rem.daysBefore}d before · Next due {formatDisplayDate(next.dueDateIso)} ({next.daysRemaining < 0 ? `${Math.abs(next.daysRemaining)}d overdue` : `${next.daysRemaining}d left`})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id)}
                    aria-pressed={rem.enabled}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      rem.enabled
                        ? 'bg-[#E9F5F1] border-[#0D7A5F] text-[#095340]'
                        : 'bg-white border-[#CBD5E1] text-[#64748B]'
                    }`}
                  >
                    {rem.enabled ? 'Enabled' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(rem.id)}
                    aria-label={`Delete reminder for ${loan.name}`}
                    className="p-2 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
