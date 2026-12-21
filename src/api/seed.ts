import { addDays, startOfDay } from "@/utils/dates";
import type { PaymentMethod, StatusEvent, Transaction, TransactionStatus } from "./types";

// Everything in this file is invented. It creates the demo transactions.

const DAYS_OF_DATA = 180; // enough to compare 90 days with the 90 days before

const firstNames = [
  "Amara", "Bruno", "Clara", "Dario", "Elise", "Farid", "Greta", "Hugo", "Ines", "Jonas",
  "Keiko", "Liam", "Mira", "Noah", "Olga", "Pablo", "Rosa", "Samir", "Tessa", "Viktor",
];
const lastNames = [
  "Abernathy", "Bergstrom", "Castellan", "Dunmore", "Eriksen", "Falkner", "Grimaldi",
  "Hollis", "Ibarra", "Jansen", "Kowalczyk", "Lindqvist", "Moreau", "Novak", "Okafor",
  "Pereira", "Quill", "Rossi", "Sato", "Thorne",
];
const countries = [
  "United States", "United Kingdom", "Germany", "France", "Spain", "Netherlands", "Canada",
];

// Returns random numbers that are the same on every visit, so the demo
// always shows the same transactions. This is the "mulberry32" algorithm.
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickMethod(roll: number): PaymentMethod {
  if (roll < 0.52) return "card";
  if (roll < 0.74) return "wallet";
  if (roll < 0.9) return "bank_transfer";
  return "direct_debit";
}

// Only recent payments can still be waiting. Older ones are settled.
function pickStatus(roll: number, daysAgo: number): TransactionStatus {
  if (daysAgo <= 2 && roll < 0.08) return "pending";
  if (daysAgo <= 6 && roll > 0.08 && roll < 0.14) return "in_review";
  if (roll > 0.95) return "failed";
  if (roll > 0.92) return "refunded";
  return "completed";
}

function buildHistory(createdAt: Date, status: TransactionStatus): StatusEvent[] {
  const minutesLater = (minutes: number) =>
    new Date(createdAt.getTime() + minutes * 60_000).toISOString();

  const history: StatusEvent[] = [{ status: "pending", at: createdAt.toISOString() }];
  if (status === "in_review") history.push({ status, at: minutesLater(1) });
  if (status === "failed") history.push({ status, at: minutesLater(2) });
  if (status === "completed") history.push({ status, at: minutesLater(4) });
  if (status === "refunded") {
    history.push({ status: "completed", at: minutesLater(4) });
    history.push({ status: "refunded", at: minutesLater(190) });
  }
  return history;
}

export function createTransactions(now = new Date()): Transaction[] {
  const random = createRandom(44);
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
  const today = startOfDay(now);
  const transactions: Transaction[] = [];

  for (let daysAgo = DAYS_OF_DATA; daysAgo >= 1; daysAgo--) {
    const day = addDays(today, -daysAgo);
    const isWeekend = day.getDay() === 0 || day.getDay() === 6;
    const growth = 1 + (DAYS_OF_DATA - daysAgo) / 250;
    const count = Math.round((isWeekend ? 9 : 15) * growth * (0.8 + random() * 0.4));

    // Minutes since midnight, between 7 AM and 8 PM, from earliest to latest.
    const times = Array.from({ length: count }, () => 420 + Math.floor(random() * 780));
    times.sort((a, b) => a - b);

    for (const minutes of times) {
      const createdAt = new Date(day);
      createdAt.setHours(0, minutes);

      const firstName = pick(firstNames);
      const lastName = pick(lastNames);
      const amountCents = Math.round(1500 + random() ** 3 * 90_000);
      const status = pickStatus(random(), daysAgo);

      transactions.push({
        id: `TX-${10_001 + transactions.length}`,
        createdAt: createdAt.toISOString(),
        customerName: `${firstName} ${lastName}`,
        customerEmail: `${firstName}.${lastName}@example.com`.toLowerCase(),
        country: pick(countries),
        method: pickMethod(random()),
        amountCents,
        feeCents: Math.round(amountCents * 0.029) + 30,
        status,
        history: buildHistory(createdAt, status),
      });
    }
  }

  return transactions;
}
