import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogueConversations,selectConversationLanes} from './home-mced-conversations.mjs';
const a=(id,format='sur-le-terrain',p='finance-investissement')=>({id,data:{traitement_editorial:format,format:format==='regard-croise'?'regard-croise':'chronique',perspective_principale:p}});
const s=(cycle,context,items,analysis=null,closureStatus='aucune_cloture_enregistree')=>({id:cycle+'|C1|'+context,cycle,conversation:'C1',title:'Question '+cycle,contextLabel:context,url:'/media/cycles/'+cycle+'/conversations/C1/#ctx-'+context,items,analysis,closureStatus});
const rc=a('rc','regard-croise'),closed='cloture_historique_confirmee';
const rows=[s('agriculture','A',[a('a')]),s('agriculture','B',[a('b','benchmark','strategie-gouvernance')]),s('commerce','C',[a('c')]),s('tourisme','D',[a('d')]),s('industrie','E',[a('e'),rc],rc,closed)];
test('one state for the whole conversation, not each context',()=>{
 const c=catalogueConversations(rows);
 const g=c.find(x=>x.cycle==='agriculture');
 assert.equal(g.state,'en-cours');assert.equal(g.articleCount,2);assert.equal(g.perspectives.length,2);
 assert.equal(g.url,'/media/cycles/agriculture/conversations/C1/');
 assert.equal(c.find(x=>x.cycle==='industrie').state,'finalisee');
 assert.equal(c.find(x=>x.cycle==='commerce').state,'nouvelle');
});
test('all contextual subjects must be closed and synthesis admitted',()=>{
 assert.equal(catalogueConversations([...rows,s('industrie','F',[a('f')])]).find(x=>x.cycle==='industrie').state,'en-cours');
 assert.equal(catalogueConversations([s('industrie','E',[a('e')],rc,closed)])[0].state,'en-cours');
 assert.equal(catalogueConversations([s('industrie','E',[a('e'),rc],rc)])[0].state,'nouvelle');
});
test('three distinct state lanes and deterministic three-day rotation',()=>{
 const x=selectConversationLanes(rows,'2026-12-18');
 const y=selectConversationLanes(rows,'2026-12-21');
 assert.deepEqual(x.map(l=>l.state),['nouvelle','en-cours','finalisee']);
 assert.equal(new Set(x.map(l=>l.conversation.id)).size,3);
 assert.notEqual(x[0].conversation.id,y[0].conversation.id);
 assert.deepEqual(x,selectConversationLanes(rows,'2026-12-18'));
});
test('empty pool is never filled with the wrong state',()=>{
 const x=selectConversationLanes([rows[0]],'2026-12-18');
 assert.equal(x[0].count,1);assert.equal(x[1].conversation,null);assert.equal(x[2].conversation,null);
 assert.throws(()=>selectConversationLanes(rows,'2026-02-31'));
});
