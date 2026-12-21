const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const wholeMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const dateTime = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export const formatMoney = (cents: number) => money.format(cents / 100);
export const formatWholeMoney = (cents: number) => wholeMoney.format(cents / 100);
export const formatCompactMoney = (cents: number) => compactMoney.format(cents / 100);
export const formatPercent = (value: number) => percent.format(value);
export const formatShortDate = (date: Date) => shortDate.format(date);
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
