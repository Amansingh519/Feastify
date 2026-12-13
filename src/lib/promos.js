export const PROMO_CODES = {
  FEAST50: {
    type: "flat",
    amount: 50,
    minimumSubtotal: 299,
  },
  ROYAL20: {
    type: "percentage",
    amount: 20,
    maximumDiscount: 150,
    minimumSubtotal: 499,
  },
  FREEDEL: {
    type: "freeDelivery",
    amount: 40,
    minimumSubtotal: 0,
  },
};

export function validateAndCalculatePromo(code, subtotal, deliveryFee) {
  const normalizedCode = String(code || "").trim().toUpperCase();
  const promo = PROMO_CODES[normalizedCode];

  if (!promo) {
    return {
      valid: false,
      discount: 0,
      freeDelivery: false,
      message: "Invalid promo code. Try FEAST50, ROYAL20, or FREEDEL.",
    };
  }

  if (subtotal < promo.minimumSubtotal) {
    const remaining = Math.ceil(promo.minimumSubtotal - subtotal);
    return {
      valid: false,
      discount: 0,
      freeDelivery: false,
      message: `Add ₹${remaining} more to unlock ${normalizedCode}.`,
    };
  }

  const freeDelivery = promo.type === "freeDelivery";
  const discount = freeDelivery
    ? Math.min(Number(deliveryFee) || 0, promo.amount)
    : promo.type === "percentage"
      ? Math.min(Math.round(subtotal * (promo.amount / 100)), promo.maximumDiscount)
      : promo.amount;

  return {
    valid: true,
    discount,
    freeDelivery,
    message: `${normalizedCode} applied! You saved ₹${discount}.`,
  };
}
