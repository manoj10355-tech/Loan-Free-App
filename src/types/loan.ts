export type LoanCategory =
  | 'Personal Loan'
  | 'Bank Loan'
  | 'Education Loan'
  | 'Vehicle Loan'
  | 'Home Loan'
  | 'Credit Card EMI';

export type PaymentMode = 'UPI' | 'Auto-Debit' | 'NetBanking' | 'Debit Card' | 'Cash';

export interface LoanRecord {
  id: string;
  name: string;
  lender: string;
  category: LoanCategory;
  principal: number; // Original loan amount in INR
  annualRatePct: number; // Annual interest rate %
  tenureMonths: number; // Original tenure in months
  emiAmount: number; // Monthly EMI in INR
  firstEmiDate: string; // YYYY-MM-DD
  initialPaidEmis: number; // EMIs already paid before starting tracking
}

export interface EmiPayment {
  id: string;
  loanId: string;
  amount: number;
  paidAt: string; // ISO date-time string or YYYY-MM-DDTHH:mm
  mode: PaymentMode;
  note: string;
  type: 'Regular EMI' | 'Extra Prepayment' | '13th EMI Bonus';
}

export interface ReminderSetting {
  id: string;
  loanId: string;
  daysBefore: number;
  enabled: boolean;
  customLabel: string;
  dismissedForDate: string | null;
}

export type SavingsPlanMode = 'monthly' | 'daily' | 'custom';

export type CustomFrequency = 'weekly' | 'biweekly' | 'monthly';

export interface SavingsDeposit {
  id: string;
  loanId: string;
  amount: number;
  savedAt: string; // YYYY-MM-DD
  note: string;
}

export interface ThirteenthEmiState {
  loanId: string;
  year: number;
  completedMonths: number[]; // Kept for backwards compatibility
  targetDate: string; // YYYY-MM-DD annual goal date
  planMode: SavingsPlanMode;
  plannedMonthlyAmount: number;
  plannedDailyAmount: number;
  customAmount: number;
  customFrequency: CustomFrequency;
  deposits: SavingsDeposit[];
}

export interface LocalAccount {
  name: string;
  email: string;
  city: string;
  signedIn: boolean;
  createdAt: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  planInterest: string;
  message: string;
  submittedAt: string;
}

export type AppSection =
  | 'dashboard'
  | 'loans'
  | 'tracker'
  | 'whatif'
  | 'challenge'
  | 'reminders'
  | 'account';

export type TopView = 'website' | 'app' | 'roadmap';
