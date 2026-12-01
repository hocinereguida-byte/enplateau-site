import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
const base='http://127.0.0.1:4321',pilot='/media/articles/culture-medias/cul-c5-u2-fin-01-caroline-guicheton/',control='/media/articles/industrie/ind-c4-rss-04-philippe-lardelaguere/';
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+pilot)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const page=await browser.newPage({viewport});let errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+pilot);await page.locator('[data-reading-pilot][data-ready]').waitFor({timeout:8000}).catch(async e=>{throw Error('Initialisation du pilote : '+JSON.stringify({errors,html:await page.locator('[data-reading-pilot]').count(),url:page.url()})+' ; '+e.message)});await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('[data-reading-return]').isVisible(),false);assert.equal(await page.locator('[data-reading-pilot] [data-reading-resume]').count(),0);
  assert.equal(await page.locator('article h2').count(),8);assert.equal(await page.locator('article [data-grand-turn]').count(),242);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement horizontal');
  await page.locator('[data-reading-pilot] summary').click();await page.locator('[data-reading-pilot] nav a').nth(3).click();
  await page.waitForFunction(()=>Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))>5);
  await page.waitForTimeout(700);
  const design=await page.evaluate(()=>{const root=document.querySelector('[data-reading-pilot]'),header=document.getElementById('press-site-header');return {headerPosition:getComputedStyle(header).position,headerBottom:header.getBoundingClientRect().bottom,toolbarPosition:getComputedStyle(root).position,toolbarTop:root.getBoundingClientRect().top,background:getComputedStyle(root).backgroundColor,foreground:getComputedStyle(root).color};});
  assert.equal(design.headerPosition,'relative');
  assert(design.headerBottom<=1,'En-tête encore visible au milieu de l’entretien');
  assert.equal(design.toolbarPosition,'sticky');
  assert(Math.abs(design.toolbarTop)<=2,'Bandeau pas en haut du viewport');
  assert.equal(design.background,'rgb(20, 43, 57)');
  assert.equal(design.foreground,'rgb(255, 255, 255)');
  await page.locator('[data-reading-pilot] summary').click();
  const menu=await page.locator('[data-reading-pilot] nav ul').evaluate(el=>({bg:getComputedStyle(el).backgroundColor,rect:el.getBoundingClientRect().toJSON(),w:innerWidth}));
  assert.equal(menu.bg,'rgb(255, 255, 255)');
  assert(menu.rect.left>=0&&menu.rect.right<=menu.w+1,'Sommaire déborde');
  const veil=page.locator('[data-reading-backdrop]');await veil.waitFor({state:'visible',timeout:3000});assert.equal(await veil.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(10, 18, 24, 0.55)');
  await page.keyboard.press('Escape');assert.equal(await veil.isVisible(),false);
  await page.locator('[data-reading-pilot] summary').click();await veil.waitFor({state:'visible',timeout:3000});await veil.click({position:{x:4,y:viewport.height-5}});assert.equal(await veil.isVisible(),false);
  await page.evaluate(()=>window.scrollBy({top:200,behavior:'instant'}));await page.waitForTimeout(700);
  const old=await page.evaluate(()=>Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')));
  assert(old>5&&old<100);
  await page.goto(base+control);assert.equal(await page.locator('[data-reading-pilot]').count(),0);assert.equal(await page.locator('#press-site-header').evaluate(el=>getComputedStyle(el).position),'sticky');
  const storageKey='sda-reading-position:culture-medias/cul-c5-u2-fin-01-caroline-guicheton:V2.5';
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);assert(saved.index>0&&saved.percent>5);
  await page.goto(base+'/media/');await page.locator('a[href="'+pilot+'"]').first().click();await page.locator('[data-reading-return]').waitFor({state:'visible'});
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey),saved,'Position écrasée au retour');
  assert.equal(await page.locator('[data-reading-resume]').textContent(),'Reprendre là où vous en étiez');
  await page.locator('[data-reading-resume]').click();
  await page.waitForFunction(n=>Math.abs(Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))-n)<=2,old);
  await page.waitForTimeout(500);
  const resumed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);assert(Math.abs(resumed.index-saved.index)<=1,'Paragraphe de reprise différent');
  assert.equal(await page.locator('[data-reading-return]').isVisible(),false);
  await page.goto(base+pilot);await page.locator('[data-reading-return]').waitFor({state:'visible'});await page.locator('[data-reading-restart]').click();await page.waitForTimeout(250);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),storageKey),null);assert.equal(await page.evaluate(()=>scrollY),0);assert.equal(await page.locator('[data-reading-return]').isVisible(),false);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('UX Caroline '+viewport.width+'×'+viewport.height+' : sommaire, progression, reprise locale, texte et témoin vérifiés.');
  await page.close();
 }
}finally{await browser?.close();server.kill();}
