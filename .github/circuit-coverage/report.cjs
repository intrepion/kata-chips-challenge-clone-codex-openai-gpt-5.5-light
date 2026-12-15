const A=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),http=require('node:http'),ts=require('typescript'),{chromium}=require('playwright'),{createInstrumenter}=require('istanbul-lib-instrument'),C=require('istanbul-lib-coverage');
(async()=>{
process.chdir(p.resolve(__dirname,'../..'));
const shipped=process.argv.includes('--shipped');
const filename='game.ts';
const i=createInstrumenter({esModules:false,parserPlugins:['typescript'],coverageVariable:'__wiggleCov'});
const source=i.instrumentSync(fs.readFileSync(filename,'utf8'),filename);
const map=i.lastFileCoverage();
const emitted=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.None,target:ts.ScriptTarget.ES2022}}).outputText;
const merge=C.createCoverageMap({[filename]:map});
const combine=raw=>{if(shipped)return;A.deepEqual(Object.keys(raw),[filename]);for(const k of ['statementMap','fnMap','branchMap'])A.deepEqual(raw[filename][k],map[k]);merge.merge(raw);};
const bodies=new Map([
  ['/',['text/html',fs.readFileSync('index.html')]],
  ['/styles.css',['text/css',fs.readFileSync('styles.css')]],
  ['/game.js',['text/javascript',shipped?fs.readFileSync('game.js'):emitted]]
]);
const server=http.createServer((req,res)=>{const body=bodies.get(req.url);if(!body)return res.writeHead(404).end();res.setHeader('Content-Type',body[0]);res.end(body[1]);});
await new Promise((yes,no)=>server.once('error',no).listen(0,'127.0.0.1',yes));
let browser;
try{
browser=await chromium.launch({executablePath:process.env.CIRCUIT_FETCH_CHROMIUM});
const url='http://127.0.0.1:'+server.address().port, page=await browser.newPage({viewport:{width:900,height:850}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
await page.clock.install();
await page.goto(url);
const id=n=>page.locator('#'+n), state=()=>page.evaluate(()=>window.__circuitFetchDebug()), tick=ms=>page.clock.runFor(ms);
const move=async (key,count=1)=>{while(count--){await page.keyboard.press(key);await tick(100);}};
const stageN=async i=>A.equal((await state()).level,i);
const next=async i=>{A.equal((await state()).mode,'complete');await id('game-canvas').click();await stageN(i);};
await id('reset-progress-button').click();await stageN(0);
A.ok(await page.getByRole('button',{name:/5. Final Circuit/}).isDisabled());
await move('ArrowDown');await move('ArrowRight',7);await move('ArrowUp');
A.match((await state()).message,/exit needs 1 more chip\./);
await id('reset-button').click();
await page.keyboard.down('ArrowRight');await page.keyboard.down('ArrowRight');await page.keyboard.up('ArrowRight');await tick(100);
A.equal((await state()).player.x,2,'an OS key repeat must not queue another move');
await id('reset-button').click();
await move('ArrowLeft');A.match((await state()).message,/wall|blocked|cannot/i);
await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await tick(200);A.equal((await state()).player.x,3);
await page.keyboard.press('r');A.equal((await state()).player.x,1);
await page.keyboard.down('d');await tick(330);await page.keyboard.up('d');await tick(120);A.ok((await state()).player.x>=3);
await id('reset-button').click();await move('ArrowRight',7);A.equal((await state()).mode,'complete');await page.keyboard.press('ArrowRight');await stageN(1);
await move('ArrowDown');await move('ArrowRight',4);await move('ArrowUp');A.match((await state()).message,/chips|socket/i);
await id('reset-button').click();await move('ArrowRight',6);await next(2);
await move('ArrowDown');await move('ArrowRight',4);await move('ArrowUp');A.match((await state()).message,/key|door/i);
await id('reset-button').click();await move('ArrowRight',2);A.equal((await state()).keys.red,1);await move('ArrowRight',2);A.equal((await state()).keys.red,0);await move('ArrowRight',2);await next(3);
await move('ArrowDown');await move('ArrowRight',3);A.equal((await state()).mode,'failed');await page.keyboard.press('ArrowLeft');A.equal((await state()).mode,'ready');A.equal((await state()).player.x,1);
await move('ArrowRight',2);A.equal((await state()).boots.water,true);await move('ArrowRight',4);await next(4);
combine(await page.evaluate(()=>window.__wiggleCov));await page.reload();await page.getByRole('button',{name:/5. Final Circuit - Unlocked/}).click();await stageN(4);
await move('ArrowDown',2);await move('ArrowRight',4);await move('ArrowUp');
A.equal((await state()).mode,'failed','water requires boots');await tick(1000);A.equal((await state()).mode,'ready');
await id('mute-button').click();A.equal(await id('mute-button').getAttribute('aria-pressed'),'true');
await move('ArrowDown',2);await move('ArrowRight',9);A.equal((await state()).keys.green,0);A.ok((await state()).boots.fire);await move('ArrowRight'); A.match((await state()).message,/chip|socket/i);
await id('mute-button').click();await id('reset-button').click();await move('ArrowDown');await move('ArrowRight',9);A.equal((await state()).keys.yellow,0);await id('reset-button').click();await move('ArrowRight',11);A.equal((await state()).mode,'complete');await tick(1000);
await page.setViewportSize({width:620,height:900});await id('reset-progress-button').click();await stageN(0);
const down=page.getByRole('button',{name:'Move down'});await down.scrollIntoViewIfNeeded();const b=await down.boundingBox();A.ok(b);
await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await tick(400);await page.mouse.up();await tick(100);A.ok((await state()).player.y>=2);
await down.dispatchEvent('pointercancel');await down.focus();await page.keyboard.press('Enter');await tick(100);
await down.evaluate(button=>{button.removeAttribute('data-dir');button.click();button.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});
const image=await id('game-canvas').evaluate(e=>e.getContext('2d').getImageData(20,20,1,1).data[3]);A.equal(image,255);
combine(await page.evaluate(()=>window.__wiggleCov));A.deepEqual(errors,[]);const quiet=await browser.newPage();
quiet.on('pageerror',e=>errors.push(e.message));
await quiet.addInitScript(()=>{Object.defineProperty(window,'AudioContext',{value:undefined});Object.defineProperty(window,'webkitAudioContext',{value:undefined});});
const documentHTML=bodies.get('/')[1].toString();
await quiet.route(url+'/',route=>route.fulfill({
  contentType:'text/html',
  body:documentHTML.replace('<script src="game.js"></script>','<svg data-dir="right" id="ignored-touch-decoration" width="1" height="1"></svg><script src="game.js"></script>'),
}));
await quiet.clock.install();
await quiet.goto(url);
await quiet.locator('#ignored-touch-decoration').dispatchEvent('click');
A.equal(await quiet.evaluate(()=>window.__circuitFetchDebug().moves),0,'non-HTML decorations must not become controls');
for(let step=0;step<3;step++){await quiet.keyboard.press('ArrowRight');await quiet.clock.runFor(100);}
A.equal(await quiet.evaluate(()=>window.__circuitFetchDebug().chips.collected),1,'the game should remain playable without Web Audio');
combine(await quiet.evaluate(()=>window.__wiggleCov));
A.deepEqual(errors,[]);
for(const [html,error,noContext] of [
  [documentHTML.replace('id="game-canvas"','id="unknown-canvas"'),'Missing #game-canvas',false],
  [documentHTML.replace('<canvas ','<div ').replace('</canvas>','</div>'),'Expected a canvas',false],
  [documentHTML,'Canvas 2D unavailable',true],
]){
  const bad=await browser.newPage();
  if(noContext)await bad.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  await bad.route(url+'/',route=>route.fulfill({contentType:'text/html',body:html}));
  const thrown=bad.waitForEvent('pageerror');
  await bad.goto(url);
  A.equal((await thrown).message,error);
  combine(await bad.evaluate(()=>window.__wiggleCov));
  await bad.close();
}
if(shipped)console.log('Shipped browser scenarios passed.');
else console.log(JSON.stringify({scope:[filename],...merge.getCoverageSummary().toJSON()},null,2));
}finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});