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
  await page.goto(base+pilot);await page.locator('[data-reading-pilot][data-ready]').waitFor({timeout:8000}).catch(async e=>{throw Error('Initialisation du pilote : '+JSON.stringify({errors,html:await page.locator('[data-reading-pilot]').count(),url:page.url()})+' ; '+e.message)});await page.evaluate(()=>document.fonts.ready);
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
  await page.locator('[data-reading-pilot] summary').click();
  await page.evaluate(()=>window.scrollBy({top:200,behavior:'instant'}));await page.waitForTimeout(700);
  const old=await page.evaluate(()=>Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')));
  assert(old>5&&old<100);
  await page.goto(base+control);assert.equal(await page.locator('[data-reading-pilot]').count(),0);assert.equal(await page.locator('#press-site-header').evaluate(el=>getComputedStyle(el).position),'sticky');
  await page.goto(base+pilot);await page.locator('[data-reading-resume]').waitFor({state:'visible'});await page.locator('[data-reading-resume]').click();
  await page.waitForFunction(n=>Math.abs(Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))-n)<=5,old);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('UX Caroline '+viewport.width+'×'+viewport.height+' : sommaire, progression, reprise locale, texte et témoin vérifiés.');
  await page.close();
 }
}finally{await browser?.close();server.kill();}
