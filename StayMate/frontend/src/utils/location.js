export const LESOTHO_DISTRICTS = [
  'Maseru',
  'Berea',
  'Leribe',
  'Mafeteng',
  "Mohale's Hoek",
  'Quthing',
  "Qacha's Nek",
  'Mokhotlong',
  'Thaba-Tseka',
  'Butha-Buthe'
];

export const RADIUS_OPTIONS_KM = [5, 10, 25, 50];

export function inferDistrictFromAddress(address) {
  const text = [address?.city, address?.district, address?.region, address?.subregion]
    .filter(Boolean)
    .join(' ');
  return (
    LESOTHO_DISTRICTS.find((district) =>
      text.toLowerCase().includes(district.toLowerCase())
    ) || 'Maseru'
  );
}

export function currency(value) {
  return `M ${Number(value || 0).toLocaleString()}`;
}

export { haversineDistanceKm, formatDistanceKm, filterByRadius, sortByDistance, withDistance } from './geo';
