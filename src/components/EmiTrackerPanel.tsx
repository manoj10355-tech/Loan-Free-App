import { useState, type FormEvent } from 'react';
import { Trash2, Plus } from 'lucide-react';
import type { EmiPayment, LoanRecord, PaymentMode } from '../types/loan';
import { formatDisplayDateTime, formatINR } from '../utils/loanMath';

interface EmiTrackerPanelProps {
  loans: LoanRecord[];
  payments: EmiPayment[];
  onAddPayment: (payment: EmiPayment) => void;
  onDeletePayment: (paymentId: string) => void;
}

const PAYMENT_MODES: PaymentMode[] = ['UPI', 'Auto-Debit', 'NetBanking', 'Debit Card', 'Cash'];

function getNowLocalInput(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function EmiTrackerPanel({
  loans,
  payments,
  onAddPayment,
  onDeletePayment,
}: EmiTrackerPanelProps) {
  const [loanId, setLoanId] = useState(loans[0]?.id ?? '');
  const [amount, setAmount] = useState(String(loans[0]?.emiAmount ?? ''));
  const [paidAt, setPaidAt] = useState(getNowLocalInput());
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [type, setType] = useState<EmiPayment['type']>('Regular EMI');
  const [note, setNote] = useState('');
  const [filterLoanId, setFilterLoanId] = useState('all');
  const [error, setError] = useState<string | null>(null);

  const selectedLoan = loans.find((l) => l.id === loanId) ?? loans[0];

  const handleLoanChange = (newId: string) => {
    setLoanId(newId);
    const match = loans.find((l) => l.id === newId);
    if (match && type === 'Regular EMI') {
      setAmount(String(match.emiAmount));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedLoan) {
      setError('Please add a loan first in Loan Setup.');
      return;
    }
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Payment amount must be greater than ₹0.');
      return;
    }
    if (!paidAt) {
      setError('Please choose the exact date and time of payment.');
      return;
    }

    onAddPayment({
      id: `pay-${Date.now()}`,
      loanId: selectedLoan.id,
      amount: Math.round(amt),
      paidAt,
      mode,
      type,
      note: note.trim() || `${type} recorded`,
    });
    setError(null);
    setNote('');
  };

  const filteredPayments = [...payments]
    .filter((p) => (filterLoanId === 'all' ? true : p.loanId === filterLoanId))
    .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());

  const totalLogged = filteredPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1D21]">EMI Tracker</h1>
        <p className="text-sm text-[#475569] mt-1">
          Log every regular EMI, prepayment, or 13th EMI bonus with exact date, time, and year.
        </p>
      </div>

      {/* Log Payment Form */}
      <form onSubmit={handleSubmit} noValidate className="border border-[#E2E8F0] rounded-xl bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0F1D21]">Record a payment</h2>
        {error && (
          <div role="alert" className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B] lf-alert-enter">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pay-loan" className="block text-xs font-medium text-[#334155] mb-1.5">
              Loan
            </label>
            <select
              id="pay-loan"
              value={selectedLoan?.id ?? ''}
              onChange={(e) => handleLoanChange(e.target.value)}
              disabled={loans.length === 0}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            >
              {loans.length === 0 && <option value="">No loans yet</option>}
              {loans.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.lender})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pay-type" className="block text-xs font-medium text-[#334155] mb-1.5">
              Payment Type
            </label>
            <select
              id="pay-type"
              value={type}
              onChange={(e) => setType(e.target.value as EmiPayment['type'])}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            >
              <option value="Regular EMI">Regular EMI</option>
              <option value="Extra Prepayment">Extra Prepayment</option>
              <option value="13th EMI Bonus">13th EMI Bonus</option>
            </select>
          </div>

          <div>
            <label htmlFor="pay-amount" className="block text-xs font-medium text-[#334155] mb-1.5">
              Amount Paid (₹)
            </label>
            <input
              id="pay-amount"
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g., 13571"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="pay-datetime" className="block text-xs font-medium text-[#334155] mb-1.5">
              Date, Time & Year
            </label>
            <input
              id="pay-datetime"
              type="datetime-local"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="pay-mode" className="block text-xs font-medium text-[#334155] mb-1.5">
              Payment Mode
            </label>
            <select
              id="pay-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as PaymentMode)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            >
              {PAYMENT_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pay-note" className="block text-xs font-medium text-[#334155] mb-1.5">
              Short Note
            </label>
            <input
              id="pay-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Paid via salary account"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={loans.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] disabled:opacity-50 rounded-lg lf-pressable cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Log Payment
          </button>
        </div>
      </form>

      {/* Filter & Payment History Table */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F1D21]">
              Payment history ({filteredPayments.length})
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5 font-mono tabular-nums">
              Total shown: {formatINR(totalLogged)}
            </p>
          </div>
          <select
            aria-label="Filter payments by loan"
            value={filterLoanId}
            onChange={(e) => setFilterLoanId(e.target.value)}
            className="rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-medium text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30"
          >
            <option value="all">All loans</option>
            {loans.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No payment entries match this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-[#F6F8FA] border-b border-[#E2E8F0] text-xs font-semibold text-[#334155]">
                  <th className="py-3 px-5">Date & Time</th>
                  <th className="py-3 px-4">Loan</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Note</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {filteredPayments.map((payment) => {
                  const loan = loans.find((l) => l.id === payment.loanId);
                  return (
                    <tr key={payment.id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3.5 px-5 font-mono text-xs text-[#334155] whitespace-nowrap">
                        {formatDisplayDateTime(payment.paidAt)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#0F1D21] whitespace-nowrap">
                        {loan ? loan.name : 'Removed loan'}
                      </td>
                      <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">{payment.type}</td>
                      <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">{payment.mode}</td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B] max-w-[220px] truncate">
                        {payment.note}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#0D7A5F] whitespace-nowrap">
                        {formatINR(payment.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeletePayment(payment.id)}
                          aria-label={`Delete payment ${formatINR(payment.amount)}`}
                          className="inline-flex items-center justify-center p-2 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
