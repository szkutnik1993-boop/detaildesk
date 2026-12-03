// Kody polecające partnerów (np. KFDETAILING): link …?ref=KOD zapamiętuje kod na 30 dni.
export const REF_KEY = 'dd-ref';
export const REF_DAYS = 30;
export const REF_RE = /^[A-Z0-9_-]{2,32}$/;

export function normRef(v) {
  const s = String(v ?? '').trim().toUpperCase();
  return REF_RE.test(s) ? s : null;
}

// z adresu (?ref=…) → zapis {code, exp}; zwraca zapisany kod lub null
export function captureRef(search, storage, now = Date.now()) {
  const code = normRef(new URLSearchParams(search || '').get('ref'));
  if (!code) return null;
  try {
    storage.setItem(REF_KEY, JSON.stringify({ code, exp: now + REF_DAYS * 86400000 }));
  } catch {
    /* brak pamięci przeglądarki */
  }
  return code;
}

export function storedRef(storage, now = Date.now()) {
  try {
    const v = JSON.parse(storage.getItem(REF_KEY) || 'null');
    if (!v || !v.code || !(v.exp > now)) {
      if (v) storage.removeItem(REF_KEY);
      return null;
    }
    return normRef(v.code);
  } catch {
    return null;
  }
}
