import { addDays, getPeriodRange, startOfDay } from "@/utils/dates";
import { createTransactions } from "./seed";
import { canChangeStatus } from "./statusRules";
import type {
  PaymentMethod,
  PeriodDays,
  Summary,
  Transaction,
  TransactionPage,
  TransactionQuery,
  TransactionStatus,
} from "./types";

// A pretend backend that runs in the browser. Filtering, sorting and paging
// happen here, like they would on a real server. To connect a real API, replace
// the body of the four exported functions with fetch calls. Nothing else changes.

// Kept in memory: status changes last until the page is reloaded.
let transactions = createTransactions();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function between(start: Date, end: Date) {
  return transactions.filter((transaction) => {
    const createdAt = new Date(transaction.createdAt);
    return createdAt >= start && createdAt < end;
  });
}

function findTransaction(id: string) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) throw new Error(`Transaction ${id} was not found`);
  return transaction;
}

export async function getTransactions(query: TransactionQuery): Promise<TransactionPage> {
  await wait(350);

  const { start, end } = getPeriodRange(query.periodDays);
  const search = query.search.trim().toLowerCase();

  const matching = between(start, end).filter((transaction) => {
    const matchesSearch =
      transaction.id.toLowerCase().includes(search) ||
      transaction.customerName.toLowerCase().includes(search) ||
      transaction.customerEmail.includes(search);
    const matchesStatus = query.status === "all" || transaction.status === query.status;
    const matchesMethod = query.method === "all" || transaction.method === query.method;
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const direction = query.sortDirection === "asc" ? 1 : -1;
  matching.sort((a, b) => {
    const order =
      query.sortBy === "amountCents"
        ? a.amountCents - b.amountCents
        : a[query.sortBy].localeCompare(b[query.sortBy]);
    return order * direction;
  });

  const firstRow = query.page * query.pageSize;
  return {
    rows: matching.slice(firstRow, firstRow + query.pageSize),
    total: matching.length,
  };
}

export async function getTransaction(id: string): Promise<Transaction> {
  await wait(200);
  return findTransaction(id);
}

export async function updateTransactionStatus(
  id: string,
  status: TransactionStatus,
): Promise<Transaction> {
  await wait(500);

  const current = findTransaction(id);
  if (!canChangeStatus(current.status, status)) {
    throw new Error(`A ${current.status} transaction cannot become ${status}`);
  }

  const updated: Transaction = {
    ...current,
    status,
    history: [...current.history, { status, at: new Date().toISOString() }],
  };
  transactions = transactions.map((item) => (item.id === id ? updated : item));
  return updated;
}

const sumAmounts = (items: Transaction[]) =>
  items.reduce((sum, item) => sum + item.amountCents, 0);

function calculateTotals(items: Transaction[]) {
  const completed = items.filter((item) => item.status === "completed");
  // A refunded payment did go through first, so it counts as successful.
  const refunded = items.filter((item) => item.status === "refunded");
  const failed = items.filter((item) => item.status === "failed");

  const volumeCents = sumAmounts(completed);
  const successful = completed.length + refunded.length;
  const finished = successful + failed.length;

  return {
    volumeCents,
    averageCents: completed.length ? volumeCents / completed.length : 0,
    successRate: finished ? successful / finished : 0,
  };
}

const relativeChange = (current: number, previous: number) =>
  previous ? (current - previous) / previous : 0;

export async function getSummary(periodDays: PeriodDays): Promise<Summary> {
  await wait(450);

  const { start, end } = getPeriodRange(periodDays);
  const currentItems = between(start, end);
  const previousItems = between(addDays(start, -periodDays), start);

  const current = calculateTotals(currentItems);
  const previous = calculateTotals(previousItems);

  const completed = currentItems.filter((item) => item.status === "completed");
  const inReview = currentItems.filter((item) => item.status === "in_review");

  const daily = Array.from({ length: periodDays }, (_, index) => {
    const day = addDays(start, index);
    const items = completed.filter(
      (item) => startOfDay(new Date(item.createdAt)).getTime() === day.getTime(),
    );
    return { date: day.toISOString(), volumeCents: sumAmounts(items) };
  });

  const methods: PaymentMethod[] = ["card", "wallet", "bank_transfer", "direct_debit"];
  const byMethod = methods
    .map((method) => ({
      method,
      volumeCents: sumAmounts(completed.filter((item) => item.method === method)),
    }))
    .sort((a, b) => b.volumeCents - a.volumeCents);

  return {
    volumeCents: current.volumeCents,
    volumeChange: relativeChange(current.volumeCents, previous.volumeCents),
    successRate: current.successRate,
    successRateChange: current.successRate - previous.successRate,
    averageCents: current.averageCents,
    averageChange: relativeChange(current.averageCents, previous.averageCents),
    inReviewCount: inReview.length,
    inReviewCents: sumAmounts(inReview),
    daily,
    byMethod,
  };
}
