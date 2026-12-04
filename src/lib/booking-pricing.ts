export const VISIT_INSPECTION_FEE = 350;
export const PLATFORM_FEE = 50;

export type BookingPriceBreakdown = {
  visitInspectionFee: number;
  platformFee: number;
  discount: number;
  total: number;
};

export function getBookingPriceBreakdown(discountAmount = 0): BookingPriceBreakdown {
  const subtotal = VISIT_INSPECTION_FEE + PLATFORM_FEE;
  const discount = Math.min(Math.max(0, discountAmount), subtotal);

  return {
    visitInspectionFee: VISIT_INSPECTION_FEE,
    platformFee: PLATFORM_FEE,
    discount,
    total: subtotal - discount,
  };
}