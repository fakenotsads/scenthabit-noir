// All 64 districts of Bangladesh. Delivery charge is automatic from the
// customer's district (Sad 2026-12-16): Dhaka district = Inside Dhaka,
// every other district = Outside Dhaka. Shared by checkout/profile UI
// and the order API (server validates + recomputes, client never trusted).
export const DISTRICTS = [
  'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura',
  'Brahmanbaria', 'Chandpur', 'Chapainawabganj', 'Chattogram', 'Chuadanga',
  "Cox's Bazar", 'Cumilla', 'Dhaka', 'Dinajpur', 'Faridpur', 'Feni',
  'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore',
  'Jhalokati', 'Jhenaidah', 'Joypurhat', 'Khagrachhari', 'Khulna',
  'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat',
  'Madaripur', 'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar',
  'Munshiganj', 'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj',
  'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna',
  'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari', 'Rajshahi',
  'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj',
  'Sunamganj', 'Sylhet', 'Tangail', 'Thakurgaon',
];

// Canonical district name or null. Case/space/apostrophe-insensitive so a
// saved profile value or a tampered client value is validated the same way.
export function findDistrict(value) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const wanted = norm(value);
  if (!wanted) return null;
  return DISTRICTS.find((d) => norm(d) === wanted) || null;
}

export const zoneForDistrict = (district) => (district === 'Dhaka' ? 'dhaka' : 'outside');
