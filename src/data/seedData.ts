import type { EmiPayment, LoanRecord, ReminderSetting, ThirteenthEmiState } from '../types/loan';

export const SEED_LOANS: LoanRecord[] = [
  {
    id: 'loan-home-sbi',
    name: 'Bengaluru Apartment Loan',
    lender: 'State Bank of India',
    category: 'Home Loan',
    principal: 3200000,
    annualRatePct: 8.65,
    tenureMonths: 180,
    emiAmount: 31802,
    firstEmiDate: '2025-06-05',
    initialPaidEmis: 18,
  },
  {
    id: 'loan-car-hdfc',
    name: 'Compact SUV Loan',
    lender: 'HDFC Bank',
    category: 'Vehicle Loan',
    principal: 650000,
    annualRatePct: 9.25,
    tenureMonths: 60,
    emiAmount: 13571,
    firstEmiDate: '2025-09-10',
    initialPaidEmis: 15,
  },
  {
    id: 'loan-edu-icici',
    name: 'Postgraduate Education Loan',
    lender: 'ICICI Bank',
    category: 'Education Loan',
    principal: 420000,
    annualRatePct: 10.1,
    tenureMonths: 48,
    emiAmount: 10672,
    firstEmiDate: '2026-02-15',
    initialPaidEmis: 10,
  },
];

export const SEED_PAYMENTS: EmiPayment[] = [
  {
    id: 'pay-1',
    loanId: 'loan-home-sbi',
    amount: 31802,
    paidAt: '2026-12-05T08:42',
    mode: 'Auto-Debit',
    note: 'December scheduled EMI cleared on time',
    type: 'Regular EMI',
  },
  {
    id: 'pay-2',
    loanId: 'loan-car-hdfc',
    amount: 13571,
    paidAt: '2026-12-10T10:15',
    mode: 'UPI',
    note: 'Paid via monthly savings bucket',
    type: 'Regular EMI',
  },
  {
    id: 'pay-3',
    loanId: 'loan-edu-icici',
    amount: 10672,
    paidAt: '2026-12-15T18:20',
    mode: 'NetBanking',
    note: 'December installment recorded',
    type: 'Regular EMI',
  },
  {
    id: 'pay-4',
    loanId: 'loan-car-hdfc',
    amount: 25000,
    paidAt: '2026-11-22T14:05',
    mode: 'UPI',
    note: 'Diwali bonus extra principal payment',
    type: 'Extra Prepayment',
  },
];

export const SEED_REMINDERS: ReminderSetting[] = [
  {
    id: 'rem-home-3',
    loanId: 'loan-home-sbi',
    daysBefore: 5,
    enabled: true,
    customLabel: 'Keep savings ready in primary bank account',
    dismissedForDate: null,
  },
  {
    id: 'rem-car-3',
    loanId: 'loan-car-hdfc',
    daysBefore: 3,
    enabled: true,
    customLabel: 'Check Auto-Debit balance before 10th',
    dismissedForDate: null,
  },
  {
    id: 'rem-edu-2',
    loanId: 'loan-edu-icici',
    daysBefore: 2,
    enabled: true,
    customLabel: 'Transfer education EMI installment',
    dismissedForDate: null,
  },
];

export const SEED_CHALLENGE: ThirteenthEmiState = {
  loanId: 'loan-home-sbi',
  year: 2027,
  completedMonths: [1, 2, 3, 4],
  targetDate: '2027-12-21',
  planMode: 'monthly',
  plannedMonthlyAmount: 3000,
  plannedDailyAmount: 100,
  customAmount: 750,
  customFrequency: 'weekly',
  deposits: [
    {
      id: 'dep-seed-1',
      loanId: 'loan-home-sbi',
      amount: 2650,
      savedAt: '2026-09-05',
      note: 'September 13th EMI savings transfer',
    },
    {
      id: 'dep-seed-2',
      loanId: 'loan-home-sbi',
      amount: 2650,
      savedAt: '2026-10-05',
      note: 'October 13th EMI savings transfer',
    },
    {
      id: 'dep-seed-3',
      loanId: 'loan-home-sbi',
      amount: 2650,
      savedAt: '2026-11-05',
      note: 'November 13th EMI savings transfer',
    },
    {
      id: 'dep-seed-4',
      loanId: 'loan-home-sbi',
      amount: 3000,
      savedAt: '2026-12-05',
      note: 'December bonus added toward extra EMI',
    },
    {
      id: 'dep-seed-5',
      loanId: 'loan-car-hdfc',
      amount: 3500,
      savedAt: '2026-12-10',
      note: 'Initial vehicle loan extra-EMI reserve',
    },
  ],
};

export const IMAGE_ASSETS = {
  hero: '/src/assets/images/hero_financial_planning_1797872224097.jpg',
  founder: '/src/assets/images/about_founder_workspace_1797872224978.jpg',
  family: '/src/assets/images/gallery_family_home_1797872226911.jpg',
  vehicle: '/src/assets/images/gallery_vehicle_keys_1797872226870.jpg',
} as const;
