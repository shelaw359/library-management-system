import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  it("returns 0 when returned on time", () => {
    const due = new Date("2026-01-10");
    const returned = new Date("2026-01-10");
    expect(calculateFine(due, returned)).toBe(0);
  });

  it("returns 0 when returned before the due date", () => {
    const due = new Date("2026-01-10");
    const returned = new Date("2026-01-08");
    expect(calculateFine(due, returned)).toBe(0);
  });

  it("charges for each day late", () => {
    const due = new Date("2026-01-10");
    const returned = new Date("2026-01-13");
    expect(calculateFine(due, returned)).toBe(30);
  });

  it("counts a partial late day as a full day", () => {
    const due = new Date("2026-01-10T00:00:00Z");
    const returned = new Date("2026-01-10T06:00:00Z");
    expect(calculateFine(due, returned)).toBe(10);
  });

  it("uses a custom daily rate", () => {
    const due = new Date("2026-01-10");
    const returned = new Date("2026-01-13");
    expect(calculateFine(due, returned, 25)).toBe(75);
  });
});