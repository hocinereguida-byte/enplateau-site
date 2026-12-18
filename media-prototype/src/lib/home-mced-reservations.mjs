// MCED-07-C — standalone candidate; input must be pre-authorized.
export function createReservations(eligible) {
  const inventory = new Map();
  for (const article of eligible) {
    if (typeof article.id !== 'string' || !article.id.trim() || inventory.has(article.id)) throw new Error('Invalid or duplicate inventory identity');
    inventory.set(article.id, article);
  }
  const used = new Map();
  return {
    reserve(id, section) {
      if (!inventory.has(id) || used.has(id) || typeof section !== 'string' || !section.trim()) return false;
      used.set(id, section); return true;
    },
    release(id, section) {
      if (!used.has(id) || used.get(id) !== section) return false;
      return used.delete(id);
    },
    available() { return [...inventory.values()].filter(a => !used.has(a.id)); },
    snapshot() { return [...used].map(([id, section]) => ({id, section})); },
    validate(cards) {
      const seen = new Set();
      for (const {id, section} of cards) {
        if (!inventory.has(id) || seen.has(id) || used.get(id) !== section) throw new Error(`Invalid rendered article: ${id}`);
        seen.add(id);
      }
      if (seen.size !== used.size) throw new Error('Reservation/render mismatch');
      return true;
    }
  };
}
