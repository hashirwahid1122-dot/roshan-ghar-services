import { describe, expect, it } from "bun:test";
import { getBookingPriceBreakdown } from "./booking-pricing";

describe("booking price breakdown", () => {
  it("shows the fixed visit and platform fees without estimating repair work", () => {
    expect(getBookingPriceBreakdown()).toEqual({
      visitInspectionFee: 350,
      platformFee: 50,
      discount: 0,
      total: 400,
    });
  });
});