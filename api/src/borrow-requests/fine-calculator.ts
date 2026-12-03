const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Overdue fine: ratePerDay for every started day between dueDate and returnDate.
 * Returned on or before the due date means no fine.
 *
 * Pure function: no database, no clock, no side effects. The caller supplies
 * both dates, so the same inputs always give the same result.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MS_PER_DAY),
  );
  return daysLate * ratePerDay;
}