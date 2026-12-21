export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// A period is a number of full days that ends yesterday. Today is left out
// because it is not over yet and would look like a drop on the chart.
export function getPeriodRange(periodDays: number, now = new Date()) {
  const end = startOfDay(now); // not included
  const start = addDays(end, -periodDays);
  return { start, end };
}
