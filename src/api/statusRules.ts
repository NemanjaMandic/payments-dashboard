import type { TransactionStatus } from "./types";

// Which statuses a transaction can move to from its current one.
// Both the UI (which buttons to show) and the API (what to accept) use this.
export const allowedNextStatuses: Record<TransactionStatus, TransactionStatus[]> = {
  pending: ["completed", "failed"],
  in_review: ["completed", "failed"],
  completed: ["refunded"],
  failed: [],
  refunded: [],
};

export function canChangeStatus(from: TransactionStatus, to: TransactionStatus) {
  return allowedNextStatuses[from].includes(to);
}
