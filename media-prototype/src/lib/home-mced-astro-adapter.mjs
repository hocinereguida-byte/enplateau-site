// Astro adapter: reuse existing editorial policy, never infer authorization.
export function adaptArticles(articles, {isAdmitted, hasValidClassification, registeredIds}) {
  if (typeof isAdmitted !== 'function' || typeof hasValidClassification !== 'function' || !(registeredIds instanceof Set)) throw new TypeError('Explicit editorial policy and registry required');
  const eligible = [], diagnostics = [], seen = new Set();
  for (const article of articles) {
    if (typeof article.id !== 'string' || !article.id.trim() || seen.has(article.id)) throw new Error('Invalid or duplicate article identity');
    seen.add(article.id);
    const d = article.data;
    if (!isAdmitted(d)) { diagnostics.push({id:article.id,reason:'not-admitted'}); continue; }
    if (!hasValidClassification(d)) { diagnostics.push({id:article.id,reason:'invalid-classification'}); continue; }
    if (!registeredIds.has(article.id)) { diagnostics.push({id:article.id,reason:'missing-registry'}); continue; }
    eligible.push(article);
  }
  return {eligible, diagnostics};
}
