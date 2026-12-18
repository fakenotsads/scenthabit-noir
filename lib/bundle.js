// Bundle deal (Sad picked "both options" 2026-12-16, pricing-plan-27pct
// Option B): 2 small decants (3/5ml, any perfume mix) = 5% off those
// items, 3+ = 10% off those items. 10/15/30ml, the atomizer and the
// Discovery Set combo (already discounted as a set) are excluded —
// their prices already carry the ≥27% margin with no buffer
// for a discount. Shared by cart/checkout UI and the order API, which
// always recomputes server-side (client totals are never trusted).
export function bundleFor(lines) {
  let count = 0;
  let eligibleSubtotal = 0;
  for (const l of lines || []) {
    const eligible = l.eligible !== undefined
      ? !!l.eligible
      : (Number(l.ml) <= 5 && l.slug !== 'premium-atomizer-bottle' && l.slug !== 'discovery-set');
    if (!eligible) continue;
    const qty = Math.max(0, Number(l.qty) || 0);
    count += qty;
    eligibleSubtotal += (Number(l.price) || 0) * qty;
  }
  const percent = count >= 3 ? 10 : count === 2 ? 5 : 0;
  const discount = percent ? Math.round((eligibleSubtotal * percent) / 100) : 0;
  return { count, percent, eligibleSubtotal, discount };
}
