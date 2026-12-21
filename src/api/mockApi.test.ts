import { describe, expect, it } from "vitest";
import { getSummary, getTransactions, updateTransactionStatus } from "./mockApi";
import type { TransactionQuery } from "./types";

const baseQuery: TransactionQuery = {
  periodDays: 90,
  search: "",
  status: "all",
  method: "all",
  sortBy: "createdAt",
  sortDirection: "desc",
  page: 0,
  pageSize: 10,
};

describe("getTransactions", () => {
  it("returns different rows on each page", async () => {
    const first = await getTransactions(baseQuery);
    const second = await getTransactions({ ...baseQuery, page: 1 });

    expect(first.rows).toHaveLength(10);
    expect(second.total).toBe(first.total);
    const firstIds = first.rows.map((row) => row.id);
    expect(second.rows.some((row) => firstIds.includes(row.id))).toBe(false);
  });

  it("combines search with the status and method filters", async () => {
    const { rows, total } = await getTransactions({
      ...baseQuery,
      search: "NOVAK",
      status: "completed",
      method: "card",
      pageSize: 10_000,
    });

    expect(total).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.customerName).toContain("Novak");
      expect(row.status).toBe("completed");
      expect(row.method).toBe("card");
    }
  });

  it("sorts by amount in both directions", async () => {
    const query = { ...baseQuery, sortBy: "amountCents" as const, pageSize: 10_000 };
    const ascending = await getTransactions({ ...query, sortDirection: "asc" });
    const descending = await getTransactions({ ...query, sortDirection: "desc" });

    const amounts = ascending.rows.map((row) => row.amountCents);
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
    expect(descending.rows[0].amountCents).toBe(amounts[amounts.length - 1]);
  });
});

describe("getSummary", () => {
  it("has one chart point per day, adding up to the total volume", async () => {
    for (const periodDays of [7, 30, 90] as const) {
      const summary = await getSummary(periodDays);
      const chartTotal = summary.daily.reduce((sum, day) => sum + day.volumeCents, 0);
      const methodTotal = summary.byMethod.reduce((sum, item) => sum + item.volumeCents, 0);

      expect(summary.daily).toHaveLength(periodDays);
      expect(chartTotal).toBe(summary.volumeCents);
      expect(methodTotal).toBe(summary.volumeCents);
    }
  });
});

describe("updateTransactionStatus", () => {
  it("removes a refunded payment from the volume and records the change", async () => {
    const before = await getSummary(90);
    const { rows } = await getTransactions({ ...baseQuery, status: "completed" });
    const payment = rows[0];

    const updated = await updateTransactionStatus(payment.id, "refunded");
    const after = await getSummary(90);

    expect(updated.history.at(-1)?.status).toBe("refunded");
    expect(after.volumeCents).toBe(before.volumeCents - payment.amountCents);
  });

  it("rejects a change that is not allowed", async () => {
    const { rows } = await getTransactions({ ...baseQuery, status: "failed" });
    await expect(updateTransactionStatus(rows[0].id, "completed")).rejects.toThrow(
      "cannot become",
    );
  });
});
