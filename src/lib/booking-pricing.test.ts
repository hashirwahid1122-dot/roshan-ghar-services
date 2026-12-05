import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getBookingPriceBreakdown } from "./booking-pricing";

describe("booking price breakdown", () => {
  it("shows the fixed visit and platform fees without estimating repair work", () => {
    assert.deepEqual(getBookingPriceBreakdown(), {
      visitInspectionFee: 350,
      platformFee: 50,
      discount: 0,
      total: 400,
    });
  });
});