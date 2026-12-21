export type TransactionStatus =
  | "completed"
  | "pending"
  | "in_review"
  | "failed"
  | "refunded";

export type PaymentMethod = "card" | "bank_transfer" | "wallet" | "direct_debit";

export interface StatusEvent {
  status: TransactionStatus;
  at: string; // ISO date
}

export interface Transaction {
  id: string;
  createdAt: string; // ISO date
  customerName: string;
  customerEmail: string;
  country: string;
  method: PaymentMethod;
  amountCents: number;
  feeCents: number;
  status: TransactionStatus;
  history: StatusEvent[]; // oldest first
}

export type PeriodDays = 7 | 30 | 90;

export type SortField = "createdAt" | "customerName" | "amountCents";
export type SortDirection = "asc" | "desc";

export interface TransactionQuery {
  periodDays: PeriodDays;
  search: string;
  status: TransactionStatus | "all";
  method: PaymentMethod | "all";
  sortBy: SortField;
  sortDirection: SortDirection;
  page: number; // starts at 0
  pageSize: number;
}

export interface TransactionPage {
  rows: Transaction[];
  total: number;
}

export interface Summary {
  volumeCents: number;
  volumeChange: number; // 0.05 means 5% more than the previous period
  successRate: number; // from 0 to 1
  successRateChange: number; // 0.01 means one percentage point higher
  averageCents: number;
  averageChange: number;
  inReviewCount: number;
  inReviewCents: number;
  daily: { date: string; volumeCents: number }[];
  byMethod: { method: PaymentMethod; volumeCents: number }[];
}
