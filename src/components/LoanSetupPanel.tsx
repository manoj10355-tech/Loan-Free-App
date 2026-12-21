import { useState, type FormEvent } from 'react';
import { Trash2, Plus } from 'lucide-react';
import type { EmiPayment, LoanCategory, LoanRecord } from '../types/loan';
import {
  LOAN_CATEGORIES,
  calculateMonthlyEmi,
  formatDisplayDate,
  formatINR,
  getLoanPaymentStats,
  validateLoanInput,
} from '../utils/loanMath';

interface LoanSetupPanelProps {
  loans: LoanRecord[];
  payments: EmiPayment[];
  onAddLoan: (loan: LoanRecord) => void;
  onDeleteLoan: (loanId: string) => void;
}

export function LoanSetupPanel({
  loans,
  payments,
  onAddLoan,
  onDeleteLoan,
}: LoanSetupPanelProps) {
  const [name, setName] = useState('');
  const [lender, setLender] = useState('');
  const [category, setCategory] = useState<LoanCategory>('Personal Loan');
  const [principal, setPrincipal] = useState('500000');
  const [annualRatePct, setAnnualRatePct] = useState('11.5');
  const [tenureMonths, setTenureMonths] = useState('36');
  const [customEmi, setCustomEmi] = useState('');
  const [firstEmiDate, setFirstEmiDate] = useState('2027-01-05');
  const [initialPaidEmis, setInitialPaidEmis] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const computedEmi = calculateMonthlyEmi(
    Number(principal) || 0,
    Number(annualRatePct) || 0,
    Number(tenureMonths) || 0
  );

  const effectiveEmi = customEmi.trim() ? Number(customEmi) : computedEmi;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input = {
      name,
      lender,
      principal: Number(principal),
      annualRatePct: Number(annualRatePct),
      tenureMonths: Number(tenureMonths),
      emiAmount: effectiveEmi,
      firstEmiDate,
    };

    const validationError = validateLoanInput(input);
    if (validationError) {
      setError(validationError);
      setSuccessMsg(null);
      return;
    }

    const newLoan: LoanRecord = {
      id: `loan-${Date.now()}`,
      name: name.trim(),
      lender: lender.trim(),
      category,
      principal: Math.round(input.principal),
      annualRatePct: input.annualRatePct,
      tenureMonths: Math.round(input.tenureMonths),
      emiAmount: Math.round(input.emiAmount),
      firstEmiDate,
      initialPaidEmis: Math.max(0, Math.round(Number(initialPaidEmis) || 0)),
    };

    onAddLoan(newLoan);
    setError(null);
    setSuccessMsg(`Added "${newLoan.name}" to your LoanFree plan.`);
    setName('');
    setLender('');
    setCustomEmi('');
    setInitialPaidEmis('0');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1D21]">Loan Setup</h1>
        <p className="text-sm text-[#475569] mt-1">
          Add any Personal, Bank, Education, Vehicle, Home, or Credit Card EMI. Monthly EMI is calculated automatically unless you override it.
        </p>
      </div>

      {/* Add Loan Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="border border-[#E2E8F0] rounded-xl bg-white p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
          <h2 className="text-base font-semibold text-[#0F1D21]">Add a new loan</h2>
          <p className="text-xs text-[#475569]">
            Suggested EMI:{' '}
            <span className="font-mono font-semibold text-[#0D7A5F] tabular-nums">
              {formatINR(computedEmi)}/mo
            </span>
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B] lf-alert-enter">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-lg border border-[#0D7A5F]/30 bg-[#F2F9F6] px-4 py-3 text-sm text-[#095340] lf-alert-enter">
            {successMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="loan-name" className="block text-xs font-medium text-[#334155] mb-1.5">
              Loan Label
            </label>
            <input
              id="loan-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Personal Travel Loan"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="loan-lender" className="block text-xs font-medium text-[#334155] mb-1.5">
              Bank / Lender
            </label>
            <input
              id="loan-lender"
              type="text"
              value={lender}
              onChange={(e) => setLender(e.target.value)}
              placeholder="e.g., Axis Bank, HDFC, SBI"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="loan-category" className="block text-xs font-medium text-[#334155] mb-1.5">
              Loan Category
            </label>
            <select
              id="loan-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as LoanCategory)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            >
              {LOAN_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="loan-principal" className="block text-xs font-medium text-[#334155] mb-1.5">
              Loan Amount (₹)
            </label>
            <input
              id="loan-principal"
              type="number"
              min="1000"
              step="1000"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="loan-rate" className="block text-xs font-medium text-[#334155] mb-1.5">
              Interest Rate (% / yr)
            </label>
            <input
              id="loan-rate"
              type="number"
              min="0"
              max="60"
              step="0.05"
              value={annualRatePct}
              onChange={(e) => setAnnualRatePct(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="loan-tenure" className="block text-xs font-medium text-[#334155] mb-1.5">
              Tenure (Months)
            </label>
            <input
              id="loan-tenure"
              type="number"
              min="1"
              max="480"
              value={tenureMonths}
              onChange={(e) => setTenureMonths(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="loan-emi" className="block text-xs font-medium text-[#334155] mb-1.5">
              Monthly EMI (optional override)
            </label>
            <input
              id="loan-emi"
              type="number"
              value={customEmi}
              onChange={(e) => setCustomEmi(e.target.value)}
              placeholder={`${computedEmi}`}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="loan-first-date" className="block text-xs font-medium text-[#334155] mb-1.5">
              First EMI Date
            </label>
            <input
              id="loan-first-date"
              type="date"
              value={firstEmiDate}
              onChange={(e) => setFirstEmiDate(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="loan-paid-already" className="block text-xs font-medium text-[#334155] mb-1.5">
              EMIs Already Paid Earlier
            </label>
            <input
              id="loan-paid-already"
              type="number"
              min="0"
              value={initialPaidEmis}
              onChange={(e) => setInitialPaidEmis(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>

          <div className="flex sm:justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg lf-pressable cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Save Loan
            </button>
          </div>
        </div>
      </form>

      {/* Active Loans Table */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0F1D21]">Saved loans ({loans.length})</h2>
          <span className="text-xs text-[#64748B]">Sorted by date added</span>
        </div>

        {loans.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No loans added yet. Fill in the form above to start tracking your EMIs.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-[#F6F8FA] border-b border-[#E2E8F0] text-xs font-semibold text-[#334155]">
                  <th className="py-3 px-5">Loan & Lender</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Rate</th>
                  <th className="py-3 px-4 text-right">EMI / mo</th>
                  <th className="py-3 px-4 text-right">Remaining</th>
                  <th className="py-3 px-4">First EMI</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {loans.map((loan) => {
                  const stats = getLoanPaymentStats(loan, payments);
                  return (
                    <tr key={loan.id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#0F1D21]">{loan.name}</p>
                        <p className="text-xs text-[#64748B]">{loan.lender}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">{loan.category}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F1D21] whitespace-nowrap">
                        {formatINR(loan.principal)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569] whitespace-nowrap">
                        {loan.annualRatePct}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#0F1D21] whitespace-nowrap">
                        {formatINR(loan.emiAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0D7A5F] whitespace-nowrap">
                        {formatINR(stats.remainingPrincipal)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#475569] whitespace-nowrap">
                        {formatDisplayDate(loan.firstEmiDate)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteLoan(loan.id)}
                          aria-label={`Delete '${loan.name}'`}
                          className="inline-flex items-center justify-center p-2 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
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
