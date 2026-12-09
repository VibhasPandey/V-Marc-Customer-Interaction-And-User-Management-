import { parsePhoneNumberFromString } from 'libphonenumber-js';

export const localDateTimeNow = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export const addHoursLocal = (dateTime: string, hours: number) => {
  if (!dateTime) return '';
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() + hours * 60 * 60_000 - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export const normalizeIndianNumber = (raw: string) => {
  let digits = raw.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length > 10 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
};

export const getPhoneError = (digits: string) => {
  if (digits.length !== 10) return 'Enter a 10-digit number';
  return parsePhoneNumberFromString(digits, 'IN')?.isValid() ? '' : 'Enter a valid Indian number';
};

export const createRequestId = (date = new Date()) =>
  `CMP-${date.toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 10000)}`;
