// Percentages, discounts and profit margins. All functions return null when
// the inputs don't allow a meaningful answer (e.g. division by zero).

export function percentOf(percent: number, base: number): number {
  return (percent / 100) * base;
}

/** What percent `part` is of `whole`. */
export function whatPercent(part: number, whole: number): number | null {
  if (whole === 0) return null;
  return (part / whole) * 100;
}

/** Percentage change from `from` to `to` (positive = increase). */
export function percentChange(from: number, to: number): number | null {
  if (from === 0) return null;
  return ((to - from) / Math.abs(from)) * 100;
}

export interface DiscountResult {
  saved: number;
  final: number;
}

export function discount(price: number, percent: number): DiscountResult {
  const saved = (price * percent) / 100;
  return { saved, final: price - saved };
}

export interface MarginResult {
  profit: number;
  /** Profit as a percent of the selling price. */
  margin: number | null;
  /** Profit as a percent of the cost. */
  markup: number | null;
}

export function profitMargin(cost: number, price: number): MarginResult {
  const profit = price - cost;
  return {
    profit,
    margin: price === 0 ? null : (profit / price) * 100,
    markup: cost === 0 ? null : (profit / cost) * 100,
  };
}

/** Selling price that yields the wanted margin (percent of price). */
export function priceForMargin(cost: number, marginPercent: number): number | null {
  if (marginPercent >= 100) return null;
  return cost / (1 - marginPercent / 100);
}
