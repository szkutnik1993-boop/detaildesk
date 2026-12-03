// Oferta założycielska: pierwsze 10 studiów (bez bezterminowych, np. studia administratora) płaci 29 zł/mies.
// Ta sama reguła co defaultPriceCents (src/lib/revenue.js) – miejsce zwalnia się po usunięciu studia.
export const FOUNDER_SLOTS = 10;

/** Status oferty z liczby studiów niebezterminowych – tylko liczby, bez danych studiów. */
export function foundersStatus(nonLifetimeCount, slots = FOUNDER_SLOTS) {
  const taken = Math.min(slots, Math.max(0, Number(nonLifetimeCount) || 0));
  return { slots, taken, left: slots - taken };
}
