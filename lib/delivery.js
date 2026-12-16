// Free delivery (Sad picked ৳1,500 threshold 2026-12-16): delivery is
// FREE when the discounted subtotal (after bundle/coupon, before
// delivery) reaches settings.freeOver. freeOver 0 = offer off.
// Shared by cart/checkout UI and the order API (server recomputes).
export function deliveryFor(netSubtotal, settings, zone) {
  const freeOver = Number(settings?.freeOver) || 0;
  const base = zone === 'outside' ? (Number(settings?.outside) || 130) : (Number(settings?.dhaka) || 70);
  const free = freeOver > 0 && netSubtotal >= freeOver;
  return {
    freeOver,
    base,
    delivery: free ? 0 : base,
    free,
    remaining: freeOver > 0 ? Math.max(0, freeOver - netSubtotal) : 0,
    progress: freeOver > 0 ? Math.min(100, Math.round((netSubtotal / freeOver) * 100)) : 0,
  };
}
