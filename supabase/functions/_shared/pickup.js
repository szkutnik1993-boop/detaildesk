// Odbiór i dostawa auta – wspólna logika (formularz rezerwacji, serwer, aplikacja studia).
// Studio włącza usługę w ustawieniach (settings.pickup), klient zaznacza: odbiór auta i/lub podwiezienie + adres.

export const PICKUP_DEFAULTS = { enabled: false, price: '', area: '', description: '' };

const clip = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

/** Ustawienia studia → dane publiczne (null, gdy usługa wyłączona). */
export function publicPickup(p) {
  if (!p || !p.enabled) return null;
  return { enabled: true, price: clip(p.price, 120), area: clip(p.area, 160), description: clip(p.description, 400) };
}

/** Wybór klienta z formularza → { pickup, error }. Gdy studio nie oferuje usługi – zawsze null. */
export function cleanPickup(input, settingsPickup) {
  if (!settingsPickup || !settingsPickup.enabled || !input) return { pickup: null, error: null };
  const car = input.car === true;
  const ride = input.ride === true;
  if (!car && !ride) return { pickup: null, error: null };
  const address = clip(input.address, 200);
  if (address.length < 5) return { pickup: null, error: 'Podaj adres odbioru (ulica, numer, miejscowość).' };
  return { pickup: { car, ride, address }, error: null };
}

/** Krótki opis dla studia: kalendarz, e-mail, powiadomienie. */
export function pickupLabel(p) {
  if (!p || (!p.car && !p.ride)) return '';
  if (p.car && p.ride) return 'Odbiór auta + podwiezienie klienta';
  return p.car ? 'Odbiór i odwiezienie auta' : 'Podwiezienie klienta';
}

export const mapsLink = (address) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address || '');
