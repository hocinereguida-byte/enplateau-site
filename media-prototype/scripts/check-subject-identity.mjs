import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {subjectId,conversationId,parseSubjectId,isSubjectId,ownerCycleFromPublicAlias,publicCycleFromOwner} from '../src/lib/subject-identity.mjs';
const dossiers=JSON.parse(fs.readFileSync(new URL('../../content/rubriques/dossiers-publics-v88.json',import.meta.url),'utf8'));
const angles=JSON.parse(fs.readFileSync(new URL('../../content/programmation/angles.json',import.meta.url),'utf8'));
const key=x=>subjectId(x.cycle,x.conversation,x.contexte);

test('triplet exact et distinction de la conversation générique',()=>{
  assert.equal(subjectId('industrie','C1','CST'),'industrie|C1|CST');
  assert.equal(conversationId('industrie','C1'),'industrie|C1');
  assert(!isSubjectId(conversationId('industrie','C1')));
});
test('les trois dimensions sont nécessaires, même avec des codes locaux identiques',()=>{
  const keys=[subjectId('industrie','C1','CST'),subjectId('industrie','C2','CST'),subjectId('immobilier','C1','CST'),subjectId('industrie','C1','RSS')];
  assert.equal(new Set(keys).size,keys.length);
});
test('codes historiques conservés, casse significative, aucun renommage',()=>{
  assert.equal(subjectId('industrie','C4','RSS'),'industrie|C4|RSS');
  assert.equal(subjectId('immobilier','C1','territoire-reconversion'),'immobilier|C1|territoire-reconversion');
  assert.notEqual(subjectId('industrie','C1','CST'),subjectId('industrie','C1','cst'));
  assert.equal(subjectId('energie','C5','C5-E'),'energie|C5|C5-E');
});
test('alias numérique explicite et absence de seconde identité propriétaire',()=>{
  assert.equal(ownerCycleFromPublicAlias('numerique'),'numerique-telecom');
  assert.equal(ownerCycleFromPublicAlias('numerique-telecom'),'numerique-telecom');
  assert.equal(publicCycleFromOwner('numerique-telecom'),'numerique');
  assert.equal(publicCycleFromOwner('industrie'),'industrie');
  assert.equal(subjectId(ownerCycleFromPublicAlias('numerique'),'C4','C4-U1'),'numerique-telecom|C4|C4-U1');
  assert.throws(()=>subjectId('numerique','C4','C4-U1'),TypeError);
  assert(!isSubjectId('numerique|C4|C4-U1'));
});
test('refus des segments vides, composites ou dangereux sans correction implicite',()=>{
  for(const v of ['',null,undefined,1,' C1','C1 ','C1\n','C1|U1','../C1','C1/U1','C1%2F','C1?x','C1#x','C1\\U1','a b','é','-C1','C1-']){
    for(const i of [0,1,2]){
      const parts=['industrie','C1','CST'];parts[i]=v;
      assert.throws(()=>subjectId(...parts),TypeError);
    }
  }
});
test('parse réversible, sans champs éditoriaux ni état mutable',()=>{
  const p=parseSubjectId('industrie|C1|CST');
  assert.deepEqual(p,{cycle:'industrie',conversation:'C1',contexte:'CST'});
  assert(Object.isFrozen(p));
  assert.equal(key(p),'industrie|C1|CST');
  for(const id of [null,1,'industrie|C1','industrie|C1|CST|extra','industrie||CST'])assert(!isSubjectId(id));
});
test('concordance en lecture seule des 33 contributions et 25 triplets historiques',()=>{
  const keys=dossiers.contributions.map(key);
  assert.equal(keys.length,33);
  assert.equal(new Set(keys).size,25);
  assert.equal(new Set(dossiers.contributions.map(x=>x.cycle)).size,20);
  assert.equal(new Set(dossiers.contributions.map(x=>conversationId(x.cycle,x.conversation))).size,22);
  for(const row of dossiers.contributions){
    assert.deepEqual(parseSubjectId(key(row)),{cycle:row.cycle,conversation:row.conversation,contexte:row.contexte});
    assert(dossiers.conversations.some(x=>x.cycle===row.cycle&&x.conversation===row.conversation));
    assert(dossiers.contextes.some(x=>x.cycle===row.cycle&&x.contexte===row.contexte));
  }
  assert.equal(keys.filter(x=>x==='industrie|C1|CST').length,5);
  assert.equal(keys.filter(x=>x==='immobilier|C1|territoire-reconversion').length,5);
});
test('les 33 conversations restent distinctes des 25 triplets contextualisés',()=>{
  const ids=dossiers.conversations.map(x=>conversationId(x.cycle,x.conversation));
  assert.equal(ids.length,33);
  assert.equal(new Set(ids).size,33);
  assert(ids.every(x=>!isSubjectId(x)));
  assert.equal(dossiers.contextes.filter(x=>!dossiers.contributions.some(c=>c.cycle===x.cycle&&c.contexte===x.contexte)).length,10);
});
test('préservation des statuts : identité syntaxique ne vaut pas validation matricielle',()=>{
  assert.equal(angles.angles.length,3);
  assert.equal(angles.rattachements_a_valider.length,30);
  assert.equal(dossiers.contributions.filter(x=>x.statut_rattachement==='valide').length,3);
  assert.equal(dossiers.contributions.filter(x=>x.statut_rattachement==='a_valider').length,30);
  for(const x of [...angles.angles,...angles.rattachements_a_valider])assert(isSubjectId(key(x)));
  assert(isSubjectId('cycle-test|C99|U99')); // forme valide, aucune attestation d'existence
  assert(!dossiers.contributions.some(x=>key(x)==='cycle-test|C99|U99'));
});
