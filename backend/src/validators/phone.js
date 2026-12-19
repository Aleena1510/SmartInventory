export const PHONE_ERROR_MSG =
  'Phone number must include a country code followed by 10 digits (e.g. +92 3001234567)';

export function isValidPhoneWithCountryCode(value) {
  const trimmed = String(value || '').trim();
  const separated = trimmed.match(/^\+([1-9]\d{0,2})[\s-]+([\d\s-]+)$/);
  if (separated) {
    const subscriberDigits = separated[2].replace(/[\s-]/g, '');
    return /^\d{10}$/.test(subscriberDigits);
  }
  return /^\+[1-9]\d{10,12}$/.test(trimmed);
}
