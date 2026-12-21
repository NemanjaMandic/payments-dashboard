import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSummary,
  getTransaction,
  getTransactions,
  updateTransactionStatus,
} from "./mockApi";
import type { PeriodDays, TransactionQuery, TransactionStatus } from "./types";

export function useSummary(periodDays: PeriodDays) {
  return useQuery({
    queryKey: ["summary", periodDays],
    queryFn: () => getSummary(periodDays),
    placeholderData: keepPreviousData,
  });
}

// The whole query object is part of the key, so every combination of filters,
// sorting and page is fetched once and then cached.
export function useTransactions(query: TransactionQuery) {
  return useQuery({
    queryKey: ["transactions", query],
    queryFn: () => getTransactions(query),
    // Keep the old rows visible while the next page loads.
    placeholderData: keepPreviousData,
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: ["transaction", id],
    queryFn: () => getTransaction(id),
  });
}

export function useUpdateStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: TransactionStatus) => updateTransactionStatus(id, status),
    onSuccess: (updated) => {
      queryClient.setQueryData(["transaction", id], updated);
      // The table, the totals and the chart may all have changed.
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
  });
}
