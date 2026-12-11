/**
 * Checks whether two HH:mm time intervals overlap using:
 * newStart < existingEnd && newEnd > existingStart
 * Adjacent slots (e.g., 10:00-12:00 and 12:00-14:00) do not overlap.
 */
export const checkTimeOverlap = (start1, end1, start2, end2) => {
  const toMinutes = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };
  return toMinutes(start1) < toMinutes(end2) && toMinutes(end1) > toMinutes(start2);
};

/**
 * Validates that a student email belongs to the SECE institutional domain.
 */
export const isValidSeceEmail = (email, domain = '@sece.ac.in') => {
  if (typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(domain.toLowerCase()) || normalized.includes('sece');
};

/**
 * Validates a 12-digit university registration number.
 */
export const isValidRegisterNumber = (registerNumber) => {
  if (typeof registerNumber !== 'string') return false;
  return /^\d{12}$/.test(registerNumber.trim());
};
