// Shared input validation for every form that writes to the repository
// (registration, tutor profile, new student, batch/event creation). Keeping
// these in one place means every entry point applies the same rules instead
// of each screen inventing its own (or skipping validation entirely).

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidEmail(value: string): boolean {
  if (!value.trim()) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidIndianPhone(value: string): boolean {
  const digits = value.replace(/[\s+-]/g, '');
  return /^(91)?[6-9]\d{9}$/.test(digits);
}

export function isValidIndianPostalCode(value: string): boolean {
  return /^[1-9]\d{5}$/.test(value.trim());
}

export function isPositiveInteger(value: string): boolean {
  const n = Number(value);
  return Number.isFinite(n) && Number.isInteger(n) && n > 0;
}

export function isNonNegativeInteger(value: string): boolean {
  const n = Number(value);
  return Number.isFinite(n) && Number.isInteger(n) && n >= 0;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

export function isValidTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

export function isValidPin(value: string): boolean {
  return /^\d{4,6}$/.test(value);
}
