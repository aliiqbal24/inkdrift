import {campaign,chapters,extra} from './pools.mjs'
import {dirs,arrows,tide,solve,parse,has} from './rules.mjs'
import {painter} from './paint.mjs'

const $=id=>document.getElementById(id)
const icons={
  undo:'M9 5 3 11l6 6M3 11h11c4 0 6 2 6 5s-2 4-4 4',
  reset:'M4 5v6h6M4 11a8.2 8.2 0 1 1 2 7',
  hint:'M8 16C8 13 5 13 5 9a7 7 0 1 1 14 0c0 4-3 4-3 7ZM10 20h4M11 22h2',
  map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6 3V5',
  muted:'M4 9v6h4l5 4V5L8 9ZM16 10l6 6m0-6-6 6',
  sound:'M3 9v6h4l5 4V5L7 9ZM16 9q3 3 0 6m3-9q6 6 0 12',
  help:'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15M12 19v.2',
  pulse:'M2 9q2-4 5 0t5 0 5 0 5 0M2 15q2-4 5 0t5 0 5 0 5 0',
  up:'M12 20V4m-7 7 7-7 7 7',down:'M12 4v16m-7-7 7 7 7-7',
  left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
  close:'M5 5l14 14m0-14L5 19'
}
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" d="'+icons[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const art=painter($('sea'),$('board')),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const songs=$('music')
let sound=false,audioCtx
songs.volume=.46
$('audio').innerHTML=icon('muted')
$('audio').onclick=async()=>{
  sound=!sound
  try{
    if(sound){audioCtx??=new AudioContext();await audioCtx.resume();await songs.play()}
    else songs.pause()
  }catch{sound=false;guide('This browser could not play audio.')}
  $('audio').setAttribute('aria-pressed',String(sound))
  $('audio').title=sound?'Turn sound off':'Turn sound on'
  $('audio').innerHTML=icon(sound?'sound':'muted')
}
// Pitch-sliding water pops. The optional instrumental loop is a separate track.
function pop(size=1,delay=0){
  if(!sound||!audioCtx)return
  const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay
  o.type='sine';o.frequency.setValueAtTime(195*size,t);o.frequency.exponentialRampToValueAtTime(620*size,t+.128)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.046,t+.022);g.gain.exponentialRampToValueAtTime(.0001,t+.155)
  o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.17)
}
const storeKey='inkdrift-reef-v1'
let best={}
try{
  const record=JSON.parse(localStorage.getItem(storeKey))
  if(record&&typeof record==='object'&&!Array.isArray(record)){
    for(const [id,n] of Object.entries(record))if(/^[pb][0-9]{1,2}$/.test(id)&&[1,2,3].includes(n))best[id]=n
  }
}catch{}
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(best))}catch{}}
const bonus=extra.map(([par,map],index)=>({par,map,id:'b'+index,title:'Tide '+(index+1),zone:(index*3+1)%4}))
const daily=Math.floor(Date.now()/86400000)%bonus.length
let pool,level,history=[],state,series=campaign,index=0,flight=null,bump=null,hint=null,queue=null,aim=null,pointer=null
const guide=words=>$('guide').textContent=words
const dialog=()=>document.querySelector('dialog[open]')
function show(id){dialog()?.close();$(id).showModal()}
function open(i,book=series){
  dialog()?.close()
  series=book;index=(i+book.length)%book.length;level=book[index]
  pool=parse(level.map.split('/'))
  $('progress').textContent=String(index+1).padStart(2,'0')+' / '+(book===campaign?chapters[level.zone]:'Bonus tide')
  $('title').textContent=level.title
  $('par').textContent=level.par
  $('route').innerHTML=book===campaign?book.map((v,j)=>'<i class="'+(j===index?'on ': '')+(best[v.id]===3?'full':best[v.id]?'complete':'')+'"></i>').join(''):(index+1)+' of '+bonus.length
  $('route').setAttribute('aria-label','Pool '+(index+1)+' of '+book.length)
  art.resize(pool,level.zone)
  restart()
}
function restart(){
  history=[];state=pool.start;flight=bump=queue=aim=pointer=hint=null
  refresh()
}
function describe(){
 const names=[]
 for(let y=0;y<pool.size;y++){
   const row=[]
   for(let x=0;x<pool.size;x++){
     const i=y*pool.size+x
     row.push(state.swimmers.includes(i)?'squid':has(pool.rocks,i)?'reef':has(state.closed,i)?'settled':has(state.ink,i)?'ink':i===pool.pearl&&!state.collected?'pearl':has(pool.homes,i)?'home':'open')
   }
   names.push('Row '+(y+1)+'. '+row.join(', '))
 }
 $('cells').textContent=names.join('. ')
}
function refresh(message){
  $('moves').textContent=history.length
  $('got').classList.toggle('own',state.collected)
  $('got').setAttribute('aria-label',state.collected?'Pearl collected':'Pearl available')
  $('undo').disabled=history.length===0
  $('d4').disabled=!state.ink
  let cue=null
  if(!message){
    const n=history.length
    if(!state.swimmers.length)message='Everyone is home!'
    else if(level.id==='p0'&&n===0){
      cue=1;message='Swipe right or press → to swim through the gold pearl.'
    }else if(level.id==='p0'&&n===1&&state.collected){
      cue=2;message='Now swim down ↓ into the pink anemone. That’s home.'
    }else if(level.id==='p1'&&!n){
      cue=1;message='Swim right for the pearl. Can you turn around?'
    }else if(level.id==='p1'&&state.ink&&state.collected){
      cue=4;message='Ink blocks your next swim. Wait one turn with the ripple or Space to clear it.'
    }else if(level.id==='p1'&&state.collected&&!state.ink){
      cue=3;message='Your trail washed away. Swim left to slip home.'
    }else if(level.id==='p2'&&!n){
      message='One swipe moves both squid. Each pink anemone holds just one.'
    }else if(level.id==='p3'&&!n){
      message='Use the ink as a brake. One squid can block another’s path.'
    }else if(!state.ink&&!dirs.slice(0,4).some((_,i)=>tide(pool,state,i))){
      message='Trapped in the reef. Undo a turn or restart this pool.'
    }else if(state.ink&&!dirs.slice(0,4).some((_,i)=>tide(pool,state,i))){
      cue=4;message='The ink has you boxed in. Wait one turn to wash it away.'
    }else{
      message=state.collected?'Pearl safely tucked away. Guide '+(state.swimmers.length===1?'the last squid':'the shoal')+' home.':'Guide every squid to a pink anemone. Pick up the pearl for a perfect dive.'
    }
  }
  hint=cue
  arrows.forEach((_,d)=>$('d'+d).classList.toggle('point',d===hint))
  guide(message);describe()
}
function finish(){
 const n=history.length,marks=state.collected?(n<=level.par?3:2):1
 best[level.id]=Math.max(marks,best[level.id]||0);save()
 const last=series===campaign&&index===series.length-1
 const all=campaign.every(c=>best[c.id])
 $('wonTitle').textContent=last&&all?'The reef is home':marks===3?'Perfect dive':marks===2?'Treasure found':'Safe and sound'
 $('summary').textContent=n+(n===1?' move · Par ':' moves · Par ')+level.par+' · '+(marks===3?'Pearl collected on the shortest route.':marks===2?'Try shaving off '+(n-level.par)+' more '+(n-level.par===1?'move.':'moves.'):'Return for the gold pearl.')
 $('continue').textContent=last?(all?'Try today’s tide':'Choose a pool'):'Next pool →'
 $('marks').innerHTML=[0,1,2].map(i=>'<span class="'+(marks>i?'lit':'')+'"></span>').join('')
 $('marks').setAttribute('aria-label',marks+' of 3 marks')
 pop(1.68);pop(2.12,.13);show('won')
}
function commit(){
 flight=null
 if(!state.swimmers.length){queue=null;refresh();finish();return}
 refresh()
 if(queue!==null){const next=queue;queue=null;go(next)}
}
function go(d){
 if(dialog())return
 if(flight){queue=d;return}
 const move=tide(pool,state,d)
 if(!move){
   bump={d,then:performance.now(),force:0};pop(.56)
   if(!state.swimmers.length){finish();return}
   guide(d===4?'No ink to wash away. Try another direction.':state.ink?'Blocked. Use the ripple to wait out the ink or try another direction.':'A reef blocks that current. Try a different direction.')
   return
 }
 const before=state
 history.push(state);state=move.state;bump=hint=null
 const farthest=Math.max(0,...move.paths.map(p=>p.count))
 flight={...move,before,then:performance.now(),mix:0,span:195+42*farthest}
 pop(d===4?.8:1)
 if(!before.collected&&state.collected)pop(2.6,.16)
 if(reduced.matches)commit()
 else{
   $('undo').disabled=false
   $('moves').textContent=history.length
   $('d4').disabled=!state.ink
 }
}
function undo(){
 if(!history.length)return
 state=history.pop();flight=bump=queue=hint=null;pop(.68);refresh()
}
function suggest(){
 if(flight)return
 if(!state.swimmers.length){finish();return}
 const res=solve(pool,state,{limit:24000})
 const path=res.path||res.simple
 if(!path){
   guide('Try undoing a move. No finish was found from here.')
   return
 }
 hint=Number(path[0])
 arrows.forEach((_,d)=>$('d'+d).classList.toggle('point',d===hint))
 const move=['up ↑','right →','down ↓','left ←','wait ○'][hint]
 guide((res.path?'Pearl route':'Home route')+' · '+path.length+' '+(path.length===1?'move':'moves')+' left. '+(hint===4?'Wait to clear your ink.':'Swim '+move+'.'))
}
function map(){
 const total=campaign.reduce((n,p)=>n+(best[p.id]||0),0)
 $('records').textContent=campaign.filter(p=>best[p.id]).length+' of 16 pools · '+total+' of 48 marks'
 $('choices').replaceChildren()
 campaign.forEach((p,i)=>{
   if(i%4===0){
     const ch=document.createElement('div');ch.className='sectionLabel';ch.textContent=chapters[p.zone];$('choices').append(ch)
   }
   const b=document.createElement('button'),stars=best[p.id]||0
   b.setAttribute('aria-label',(i+1)+' '+p.title+', '+stars+' of 3 marks')
   b.className=p===level?'current':''
   b.innerHTML=(i+1)+'<span class="dots">'+'●'.repeat(stars)+'○'.repeat(3-stars)+'</span>'
   b.onclick=()=>open(i,campaign);$('choices').append(b)
 })
 show('map')
}
$('help').onclick=()=>show('manual')
$('chart').onclick=$('mapWin').onclick=map
$('undo').onclick=undo;$('reset').onclick=restart;$('hint').onclick=suggest
$('prev').onclick=()=>open(index-1)
$('next').onclick=()=>open(index+1)
$('again').onclick=()=>{$('won').close();restart()}
$('dailies').onclick=()=>open(daily,bonus)
$('continue').onclick=()=>{
  if(series===campaign&&index===15){if(campaign.every(c=>best[c.id]))open(daily,bonus);else map()}
  else open(index+1)
}
$('won').oncancel=e=>{e.preventDefault();$('won').close();undo()}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
arrows.forEach((_,i)=>$('d'+i).onclick=()=>go(i))
window.addEventListener('keydown',e=>{
 if(dialog()||e.metaKey||e.ctrlKey||e.altKey)return
 const key=e.key.toLowerCase()
 if(key===' '&&e.target instanceof HTMLButtonElement)return
 const d=['arrowup','arrowright','arrowdown','arrowleft',' '].indexOf(key)
 const m=['w','d','s','a'].indexOf(key)
 if(d>=0||m>=0){e.preventDefault();$('board').focus({preventScroll:true});if(!e.repeat)go(Math.max(m,d))}
 if(!e.repeat){
   if(key==='h')suggest()
   if(key==='r')restart()
   if(key==='z'||key==='backspace'){e.preventDefault();undo()}
 }
})
$('board').onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 $('board').setPointerCapture(e.pointerId)
 pointer={x:e.clientX,y:e.clientY,id:e.pointerId}
}
$('board').onpointermove=e=>{
 if(pointer?.id===e.pointerId){
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,dist=Math.max(4,Math.hypot(dx,dy))
   aim=[dx/dist,dy/dist]
 }
}
$('board').onpointerup=e=>{
 if(pointer?.id!==e.pointerId)return
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
 if(Math.max(Math.abs(dx),Math.abs(dy))>=14)go(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))
 else guide('Swipe across the pool in the direction you want to swim.')
 pointer=aim=null
}
$('board').onpointercancel=()=>{pointer=aim=null}
let resizePending=false
window.addEventListener('resize',()=>resizePending=true)
let last=0
function tick(now){
 if(resizePending){art.resize(pool,level.zone);resizePending=false}
 if(flight&&!dialog()){
   flight.mix=Math.min(1,(now-flight.then)/flight.span)
   if(flight.mix>=1)commit()
 }
 if(bump){
   const k=Math.min(1,(now-bump.then)/215)
   if(k===1||reduced.matches)bump=null
   else bump.force=Math.sin(k*Math.PI*2)*.088*(1-k)
 }
 if(now-last>=(reduced.matches?62:1000/45)||flight||bump){
   art.render(state,reduced.matches?0:now*.001,flight,bump,hint,aim)
   last=now
 }
 requestAnimationFrame(tick)
}
open(0,campaign)
requestAnimationFrame(tick)

