const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.resolve(__dirname, '../web');
const files = new Set(['index.html','engine.js','app.js','style.css']);
const server = http.createServer((req,res)=>{
  const name = req.url==='/'?'index.html':req.url.split('?')[0].slice(1);
  if(!files.has(name)){res.writeHead(404);return res.end();}
  const mime = name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.css')?'text/css':'application/javascript';
  res.writeHead(200,{'Content-Type':mime});res.end(fs.readFileSync(path.join(root,name)));
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true});
  try {
    for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
      for(const route of ['中央実務','女房奉仕','地方官家']){
        const context=await browser.newContext({viewport});
        const page=await context.newPage();const errors=[],external=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url())});
        await page.goto(url);
        await page.getByRole('button',{name:new RegExp(route)}).click();
        await page.getByLabel('目指す生き方').selectOption('study');
        assert(await page.locator('.portrait').count()>=7);
        assert(await page.locator('.ability svg').count());
        assert(await page.getByRole('heading',{name:'人生の足跡'}).count());
        assert(await page.getByRole('heading',{name:'務めと進路'}).count());
        await page.getByText('人物一覧・信頼関係',{exact:true}).click();
        assert(await page.getByText('相手からの信頼',{exact:true}).first().isVisible());
        await page.getByRole('button',{name:/文書を学ぶ/}).click();
        await page.getByRole('button',{name:/休息する/}).click();
        assert(await page.getByText('自由行動の残り 0 / 2',{exact:true}).count()>0);
        await page.locator('.filled-slot').first().click();
        await page.locator('.filled-slot').first().click();
        for(let turn=0;turn<4;turn++){
          await page.getByRole('button',{name:/休息する/}).click();
          await page.getByRole('button',{name:'今季を終える'}).click();
          // Reload after every committed turn, including pending events.
          await page.reload();
          const event=page.getByRole('heading',{name:'季節の出来事'});
          if(await event.count()){
            const section=event.locator('..');
            await section.locator('button:enabled').first().click();
          }
          const s=await page.evaluate(()=>JSON.parse(localStorage.getItem('heian-court.g1.v1')));
          assert.equal(s.turn,turn+1);assert.equal(s.chronicle.length,turn+1);assert.equal(s.pending,null);
          assert.equal(s.rank,null);assert.equal(s.officeAssignments.length,0);
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
        }
        await page.getByRole('heading',{level:2,name:/の一年$/}).waitFor();
        await page.getByRole('button',{name:'別の人生を始める'}).click();
        await page.getByRole('button',{name:'取り消す'}).click();
        await page.getByRole('heading',{level:2,name:/の一年$/}).waitFor();
        await page.getByRole('button',{name:'次の一年へ進む'}).click();
        assert(await page.getByText('2年目',{exact:true}).count());
        await page.reload();
        await page.getByRole('button',{name:'初期化',exact:true}).click();
        await page.getByRole('button',{name:'削除してはじめる'}).click();
        assert.equal(await page.evaluate(()=>localStorage.getItem('heian-court.g1.v1')),null);
        assert.equal(errors.length,0,errors.join(';'));assert.equal(external.length,0,external.join(';'));
        console.log('PASS browser '+viewport.width+'px '+route+' 4 seasons, reload, reset, layout, no network');
        await context.close();
      }
    }
    // Deterministic family flow uses a valid one-season save, then actual UI interactions.
    const E=require('../web/engine.js');
    const first=E.advance(E.create('K01',7),{turn:0,duty:0,actions:[{id:'A18'}]},{npc:false,events:false});
    const familyContext=await browser.newContext({viewport:{width:390,height:844}}),familyPage=await familyContext.newPage();
    await familyPage.goto(url);await familyPage.evaluate(s=>localStorage.setItem('heian-court.g1.v1',JSON.stringify(s)),first);await familyPage.reload();
    await familyPage.locator('.action-card .choice').filter({hasText:'縁談の紹介を頼む'}).click();
    await familyPage.getByRole('button',{name:'今季を終える'}).click();
    await familyPage.getByRole('button',{name:/浅葱.*知り合う/}).click();
    await familyPage.reload();
    assert(await familyPage.getByText('交流中の人物',{exact:true}).isVisible());
    for(let i=0;i<2;i++){
      await familyPage.locator('.action-card .choice').filter({hasText:'文を交わす'}).click();
      await familyPage.locator('.action-card .choice').filter({hasText:'休息する'}).click();
      await familyPage.getByRole('button',{name:'今季を終える'}).click();
      if(i===0){const e=familyPage.getByRole('heading',{name:'季節の出来事'});if(await e.count())await e.locator('..').locator('button:enabled').last().click();}
    }
    await familyPage.getByRole('button',{name:/互いの意思で婚姻する/}).click();
    await familyPage.getByRole('heading',{level:2,name:/の一年$/}).waitFor();
    await familyPage.getByRole('button',{name:'次の一年へ進む'}).click();await familyPage.reload();
    assert(await familyPage.getByText('配偶者',{exact:true}).isVisible());
    const married=await familyPage.evaluate(()=>JSON.parse(localStorage.getItem('heian-court.g1.v1')));
    assert.equal(married.familyLife.partner.stage,'married');assert.equal(married.rank,null);
    await familyContext.close();console.log('PASS browser voluntary family flow and reload');
    // Review from a deterministic completed first year; confirm actual action and result UI.
    let career=E.create('K01',9);
    for(let i=0;i<4;i++)career=E.advance(career,{turn:i,duty:0,actions:[{id:'A18'}]},{npc:false,events:false});
    career=E.continueLife(career);
    const careerContext=await browser.newContext({viewport:{width:390,height:844}}),careerPage=await careerContext.newPage();
    await careerPage.goto(url);await careerPage.evaluate(s=>localStorage.setItem('heian-court.g1.v1',JSON.stringify(s)),career);await careerPage.reload();
    await careerPage.locator('.action-card .choice').filter({hasText:'推薦を願う'}).click();
    await careerPage.locator('.action-card .choice').filter({hasText:'次の役割の選考を願う'}).click();
    await careerPage.getByRole('button',{name:'今季を終える'}).click();
    await careerPage.getByRole('button',{name:/選考を受ける/}).click();
    await careerPage.reload();
    const updated=await careerPage.evaluate(()=>JSON.parse(localStorage.getItem('heian-court.g1.v1')));
    assert.equal(updated.career.level,1);assert.equal(updated.rank,null);
    assert(await careerPage.locator('.career-step.active').getByText('文書取りまとめ役',{exact:true}).isVisible());
    await careerContext.close();console.log('PASS browser career review and reload');
    let world=E.create('K01',7);
    for(let i=0;i<12;i++){if(world.turn===world.limit)world=E.continueLife(world);world=E.advance(world,{turn:i,duty:0,actions:[{id:'A18'}]},{events:false});}
    const worldContext=await browser.newContext({viewport:{width:390,height:844}}),worldPage=await worldContext.newPage();
    await worldPage.goto(url);await worldPage.evaluate(s=>localStorage.setItem('heian-court.g1.v1',JSON.stringify(s)),world);await worldPage.reload();
    await worldPage.getByRole('button',{name:'次の一年へ進む'}).click();
    assert(await worldPage.getByRole('heading',{name:'近ごろの消息'}).isVisible());
    await worldPage.getByText('人物一覧・信頼関係',{exact:true}).click();
    assert(await worldPage.getByText(/この人物の足跡/).first().isVisible());
    await worldPage.getByText(/この人物の足跡/).first().click();
    assert(await worldPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await worldContext.close();console.log('PASS browser autonomous world news and character histories');
    const context=await browser.newContext();const page=await context.newPage();
    await page.goto(url);await page.evaluate(()=>localStorage.setItem('heian-court.g1.v1','{broken'));await page.reload();
    await page.getByRole('heading',{name:'保存データを保護しています'}).waitFor();
    await page.getByRole('button',{name:'初期化を確認する'}).click();await page.getByRole('button',{name:'取り消す'}).click();
    assert.equal(await page.evaluate(()=>localStorage.getItem('heian-court.g1.v1')),'{broken');
    console.log('PASS browser corrupted save preserved');
    await context.close();
  } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
