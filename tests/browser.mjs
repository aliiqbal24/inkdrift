// Run against the exact playable file, including its embedded art and score.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {campaign,extra} from '../src/pools.mjs'
import {parse,solve} from '../src/rules.mjs'

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright-core')
const url=new URL('../index.html',import.meta.url)
const source=readFileSync(fileURLToPath(url),'utf8').split('<script type="module">')[1].split('</script>')[0]
const covered=new Uint8Array(source.length)
const errors=[], audits=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true})
async function page(w,h,reduced=false,touch=false){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,reducedMotion:reduced?'reduce':'no-preference'})
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url()!==url.href&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,60))})
 await p.coverage.startJSCoverage({reportAnonymousScripts:true,resetOnNavigation:false})
 await p.goto(url.href)
 await p.waitForFunction(()=>document.getElementById('progress').textContent.length>0)
 return p
}
async function close(p){
 const observations=await p.coverage.stopJSCoverage()
 for(const s of observations){
   const from=s.source?.indexOf(source)??-1
   if(from<0)continue
   const pageMask=new Uint8Array(source.length)
   // Outermost function ranges first, then each more precise inner block.
   const spans=s.functions.flatMap(f=>f.ranges).sort((a,b)=>(b.endOffset-b.startOffset)-(a.endOffset-a.startOffset))
   for(const r of spans)pageMask.fill(Number(r.count>0),Math.max(0,r.startOffset-from),Math.max(0,r.endOffset-from))
   for(let i=0;i<pageMask.length;i++)covered[i]|=pageMask[i]
 }
 await p.close()
}
async function audit(p,section){
 if(!process.env.AXE)return
 if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({content:readFileSync(process.env.AXE,'utf8')})
 const result=await p.evaluate(async()=>(await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
 audits.push([section,result])
}
const solutions=campaign.concat(extra.map(([par,map])=>({par,map}))).map(({map})=>solve(parse(map.split('/'))).path)
async function play(p,range){
 return p.evaluate(paths=>{
   let completed=0
   for(let path of paths){
     for(let step of path)document.getElementById('d'+step).click()
     if(!document.querySelector('#won[open]')||document.querySelectorAll('#marks .lit').length!==3)
       throw Error('Unexpected result in '+document.querySelector('#title').textContent)
     document.querySelector('#continue').click()
     completed++
   }
   return completed
 },range)
}
try{
 const p=await page(1366,768)
 await audit(p,'desktop')
 await p.click('#audio')
 await p.waitForFunction(()=>document.querySelector('#music').currentTime>0)
 await p.click('#audio')
 await p.keyboard.press('ArrowLeft')
 assert.equal(await p.textContent('#moves'),'0')
 await p.keyboard.press('h')
 await p.keyboard.press('ArrowRight')
 await p.waitForTimeout(590)
 await p.keyboard.press('z')
 assert.equal(await p.textContent('#moves'),'0')
 await p.keyboard.press('d')
 await p.keyboard.press('s')
 await p.waitForSelector('#won[open]')
 await audit(p,'win dialog')
 await p.click('#continue')
 await p.keyboard.press('d')
 await p.waitForTimeout(480)
 await p.keyboard.press('Space')
 await p.waitForTimeout(440)
 await p.keyboard.press('ArrowLeft')
 await p.waitForSelector('#won[open]')
 await p.click('#again')
 await p.click('#reset')
 await p.click('#help')
 await audit(p,'instructions')
 await p.keyboard.press('Escape')
 await p.click('#chart')
 await audit(p,'chart')
 await p.locator('#choices button').nth(15).click()
 await p.click('#hint')
 await p.click('#next')
 assert.equal(await p.textContent('#title'),'First light')
 assert.equal(await p.locator('#route i.on').count(),1)
 await p.click('#prev')
 assert.equal(await p.locator('#route i.on').count(),1)
 assert.equal(await p.textContent('#title'),'The last light')
 await close(p)
 const q=await page(1024,768,true)
 assert.equal(await play(q,solutions.slice(0,16)),16)
 const dailyIndex=await q.evaluate(()=>Number(document.querySelector('#route').textContent.split(' ')[0])-1)
 assert.ok(dailyIndex>=0&&dailyIndex<56)
 const loop=solutions.slice(16+dailyIndex).concat(solutions.slice(16,16+dailyIndex))
 assert.equal(await play(q,loop),56)
 await q.reload()
 await q.click('#chart')
 assert.match(await q.textContent('#records'),/48 of 48/)
 await q.click('#dailies')
 await close(q)
 const m=await page(390,844,true,true)
 await audit(m,'phone')
 const session=await m.context().newCDPSession(m)
 const swipe=async(x,y)=>{
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:160,y:222}]})
  await new Promise(r=>setTimeout(r,85))
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]})
  await new Promise(r=>setTimeout(r,90))
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 await swipe(280,222)
 await swipe(160,350)
 await m.waitForSelector('#won[open]')
 await m.waitForTimeout(350)
 await m.tap('#mapWin')
 await m.locator('#choices button').nth(3).tap()
 await m.tap('#d1')
 await m.tap('#undo')
 await m.setViewportSize({width:320,height:640})
 await m.waitForTimeout(180)
 assert.ok(await m.evaluate(()=>document.body.scrollWidth<=320))
 await close(m)
 const chars=covered.reduce((a,b)=>a+b)
 assert.ok(chars>0,'No coverage was recorded')
 console.log('Chromium',browser.version())
 console.log('All 72 pools at par, save/restore, keyboard, audio, pointer, touch, undo and hints passed')
 console.log('Bundled JavaScript coverage',chars,'/',source.length,'characters =',(100*chars/source.length).toFixed(2)+'%')
 console.log('axe checks',JSON.stringify(audits))
 console.log('Runtime errors and unexpected requests',JSON.stringify(errors))
 assert.deepEqual(errors,[])
 assert.ok(audits.every(([_,a])=>!a.length))
}finally{await browser.close()}
