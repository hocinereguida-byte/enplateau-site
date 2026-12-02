import { getCollection } from 'astro:content';
import { isPublic, validClassification } from './editorial';
import { siteSettings } from './site-settings';
import { collectionTitles } from './punchline-collections';
import { punchlineId } from './punchline-identities';
import corpus from '../../../content/punchlines/preprod.json';
export async function getPunchlineLibrary(){
 const articles=new Map((await getCollection('articles')).filter(a=>isPublic(a.data)&&validClassification(a.data)).map(a=>[a.id,a]));
 const entries=siteSettings.environment==='preview'&&!siteSettings.indexable&&corpus.usage==='preproduction_uniquement'?corpus.items.filter(p=>articles.has(p.articleId)):[];
 const ids=entries.map(punchlineId);if(new Set(ids).size!==ids.length)throw Error('Identifiant Punchline dupliqué');
 const collections=[...new Set(entries.map(p=>p.articleId))].map(id=>({id,title:collectionTitles[id]??articles.get(id)!.data.title,author:entries.find(p=>p.articleId===id)!.author,entries:entries.filter(p=>p.articleId===id),article:articles.get(id)!}));
 return {articles,entries,collections};
}
