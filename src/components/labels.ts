import type { PaymentMethod, TransactionStatus } from "@/api/types";

export const statusLabels: Record<TransactionStatus, string> = {
  completed: "Completed",
  pending: "Pending",
  in_review: "In review",
  failed: "Failed",
  refunded: "Refunded",
};

export const methodLabels: Record<PaymentMethod, string> = {
  card: "Card",
  wallet: "Digital wallet",
  bank_transfer: "Bank transfer",
  direct_debit: "Direct debit",
};
