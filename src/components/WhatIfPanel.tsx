import { useState } from 'react';
import type { EmiPayment, LoanRecord } from '../types/loan';
import {
  calculateWhatIfComparison,
  formatINR,
  getLoanPaymentStats,
} from '../utils/loanMath';
import { AmortizationChart } from './AmortizationChart';
import { AnimatedNumber } from './AnimatedNumber';

interface WhatIfPanelProps {
  loans: LoanRecord[];
  payments: EmiPayment[];
}

export function WhatIfPanel({ loans, payments }: WhatIfPanelProps) {
  const [selectedLoanId, setSelectedLoanId] = useState(loans[0]?.id ?? '');
  const [extraMonthly, setExtraMonthly] = useState(3000);
  const [lumpSum, setLumpSum] = useState(50000);

  const activeLoan = loans.find((l) => l.id === selectedLoanId) ?? loans[0];

  if (!activeLoan) {
    return (
      <div className="border border-[#E2E8F0] rounded-xl bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-[#0F1D21] mb-2">What-If Calculator</h1>
        <p className="text-sm text-[#475569]">Add at least one loan in Loan Setup to simulate prepayments.</p>
      </div>
    );
  }

  const stats = getLoanPaymentStats(activeLoan, payments);
  const result = calculateWhatIfComparison(
    activeLoan,
    stats.remainingPrincipal,
    extraMonthly,
    lumpSum
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1D21]">What-If Calculator</h1>
        <p className="text-sm text-[#475569] mt-1">
          Test how increasing your monthly EMI or paying a one-time lump sum reduces your total interest and debt-free timeline.
        </p>
      </div>

      {/* Controls */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="whatif-loan" className="block text-xs font-medium text-[#334155] mb-2">
              Select Loan
            </label>
            <select
              id="whatif-loan"
              value={activeLoan.id}
              onChange={(e) => setSelectedLoanId(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            >
              {loans.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-[#64748B] font-mono tabular-nums">
              Remaining: {formatINR(stats.remainingPrincipal)} · {activeLoan.annualRatePct}% p.a.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="extra-monthly" className="text-xs font-medium text-[#334155]">
                Extra Monthly Payment
              </label>
              <span className="text-xs font-mono font-semibold text-[#0D7A5F] tabular-nums">
                +{formatINR(extraMonthly)}/mo
              </span>
            </div>
            <input
              id="extra-monthly"
              type="range"
              min={0}
              max={25000}
              step={500}
              value={extraMonthly}
              onChange={(e) => setExtraMonthly(Number(e.target.value))}
              className="w-full accent-[#0D7A5F] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#64748B] font-mono mt-1">
              <span>₹0</span>
              <span>₹25,000</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="lump-sum" className="text-xs font-medium text-[#334155]">
                One-Time Prepayment
              </label>
              <span className="text-xs font-mono font-semibold text-[#0D7A5F] tabular-nums">
                {formatINR(lumpSum)}
              </span>
            </div>
            <input
              id="lump-sum"
              type="range"
              min={0}
              max={500000}
              step={10000}
              value={lumpSum}
              onChange={(e) => setLumpSum(Number(e.target.value))}
              className="w-full accent-[#0D7A5F] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#64748B] font-mono mt-1">
              <span>₹0</span>
              <span>₹5,00,000</span>
            </div>
          </div>
        </div>
      </div>

      {/* Savings Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="border border-[#0D7A5F]/40 rounded-xl bg-[#F5FAF8] p-5">
          <p className="text-xs text-[#2A3F42] mb-1">Interest Saved</p>
          <p className="text-2xl font-bold text-[#0D7A5F] font-mono tabular-nums" data-testid="whatif-interest-saved">
            <AnimatedNumber value={result.interestSaved} format="inr" durationMs={380} />
          </p>
          <p className="text-xs text-[#475569] mt-1">Compared to current EMI</p>
        </div>

        <div className="border border-[#E2E8F0] rounded-xl bg-white p-5">
          <p className="text-xs text-[#64748B] mb-1">Time Saved</p>
          <p className="text-2xl font-bold text-[#0F1D21] font-mono tabular-nums" data-testid="whatif-months-saved">
            <AnimatedNumber value={result.monthsSaved} format="months" durationMs={360} />
          </p>
          <p className="text-xs text-[#475569] mt-1">
            {(result.monthsSaved / 12).toFixed(1)} years earlier
          </p>
        </div>

        <div className="border border-[#E2E8F0] rounded-xl bg-white p-5">
          <p className="text-xs text-[#64748B] mb-1">New Debt-Free Date</p>
          <p className="text-2xl font-bold text-[#0F1D21] tabular-nums">
            {result.accelerated.debtFreeLabel}
          </p>
          <p className="text-xs text-[#475569] mt-1">Was {result.baseline.debtFreeLabel}</p>
        </div>

        <div className="border border-[#E2E8F0] rounded-xl bg-white p-5">
          <p className="text-xs text-[#64748B] mb-1">New Total Interest</p>
          <p className="text-2xl font-bold text-[#0F1D21] font-mono tabular-nums">
            <AnimatedNumber value={result.accelerated.totalInterest} format="inr" durationMs={380} />
          </p>
          <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
            Was {formatINR(result.baseline.totalInterest)}
          </p>
        </div>
      </div>

      {/* Balance Curve Chart */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white p-6">
        <h2 className="text-base font-semibold text-[#0F1D21] mb-4">
          Principal reduction curve
        </h2>
        <AmortizationChart
          baseline={result.baseline.curve}
          accelerated={result.accelerated.curve}
          baselineLabel={`Standard (${formatINR(activeLoan.emiAmount)}/mo)`}
          acceleratedLabel={`Accelerated (${formatINR(activeLoan.emiAmount + extraMonthly)}/mo)`}
        />
      </div>
    </div>
  );
}
