// Delivery charge is automatic from the customer's district (Sad
// 2026-12-16): Dhaka district = Inside Dhaka charge, any other district
// = Outside Dhaka charge. No free-delivery offer. Shared by checkout UI
// and the order API (server recomputes; client totals never trusted).
import { findDistrict, zoneForDistrict } from './districts';

export function deliveryForDistrict(districtValue, settings) {
  const district = findDistrict(districtValue);
  const zone = district ? zoneForDistrict(district) : null;
  const charge = zone === 'outside'
    ? (Number(settings?.outside) || 130)
    : (Number(settings?.dhaka) || 70);
  return {
    district,
    zone,
    delivery: district ? charge : null,
    label: district
      ? (zone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka')
      : null,
  };
}
