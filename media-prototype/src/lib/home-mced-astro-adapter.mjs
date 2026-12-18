import {planEdition} from './home-mced-engine.mjs';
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

export function planAstroEdition({articles,policy,date,slots,validatedSyntheses=[],relations=[],thoughts=[],collections=[],previous,history=[]}) {
  const {eligible,diagnostics}=adaptArticles(articles,policy);
  const admittedIds=new Set(eligible.map(a=>a.id));
  const syntheses=validatedSyntheses.filter(a=>admittedIds.has(a.id));
  const plan=planEdition({eligible,validatedSyntheses:syntheses,date,slots,relations,thoughts,collections,previous,history});
  return {plan,diagnostics,byId:new Map(eligible.map(a=>[a.id,a]))};
}
