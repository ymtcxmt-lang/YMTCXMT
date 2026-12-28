export const DEFAULT_SHARES_PER_DOLLAR = 10;

export interface RatePackLike {
  tokens: number;
  price_usd: number | string;
  is_active?: boolean;
}

/**
 * Derive how many shares equal $1 from the smallest positive-price active pack.
 * Falls back to 10 shares per $1 if no valid pack is present.
 */
export function computeSharesPerDollar(packs: RatePackLike[]): number {
  const candidates = packs
    .filter((p) => p.is_active !== false)
    .map((p) => ({
      tokens: Number(p.tokens),
      priceUsd: Number(p.price_usd),
    }))
    .filter(
      (p) =>
        Number.isFinite(p.tokens) &&
        p.tokens > 0 &&
        Number.isFinite(p.priceUsd) &&
        p.priceUsd > 0
    )
    .sort((a, b) => a.priceUsd - b.priceUsd);

  const base = candidates[0];
  if (!base) return DEFAULT_SHARES_PER_DOLLAR;
  return Math.max(1, Math.round(base.tokens / base.priceUsd));
}

/**
 * Format a USD pack price cleanly (e.g. $1, $10, $2.50).
 */
export function formatUsdPrice(amount: number | string): string {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '$0';
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

/**
 * Format a per-share USD unit rate cleanly without ugly trailing zeros.
 * e.g. 0.1 -> "0.10", 0.01 -> "0.01", 0.001 -> "0.001", 0.0001 -> "0.0001".
 */
export function formatUnitUsdRate(usdPerShare: number): string {
  if (!Number.isFinite(usdPerShare) || usdPerShare <= 0) return '0.10';
  if (usdPerShare >= 0.01) return usdPerShare.toFixed(2);
  if (usdPerShare >= 0.0001) {
    return usdPerShare.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  }
  return usdPerShare.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
}

