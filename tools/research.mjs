// Offline authoring instrument. Keep boards that can only be beaten efficiently
// by using the wake of one squid to brake another. Does not ship in the game.
import {parse,solve,tide} from '../src/rules.mjs'
const [size,n,seed,count]=process.argv.slice(2).map(Number)
let state=seed
const roll=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/2**32)
for(let i=0;i<count;i++){
 const chars=Array(size**2).fill('.')
 const cells=chars.map((_,i)=>i)
 const rocks=Math.round((.12+.16*roll())*size*size)
 for(let mark of 's'.repeat(n)+'o'.repeat(n)+'*'+'#'.repeat(rocks)){
   const p=cells.splice(Math.floor(roll()*cells.length),1)[0]
   chars[p]=mark
 }
 const rows=chars.join('').match(new RegExp('.{'+size+'}','g')), p=parse(rows)
 const a=solve(p,p.start,{limit:4200,depth:16})
 if(!a.path||a.path.length<3||a.simple.length<a.path.length*.52)continue
 const no=solve(p,p.start,{bare:true,depth:a.path.length,limit:4200})
 const uses=no.path===null
 let s=p.start, peaks=0, braking=0, broad=0, pearl=0, dock=''
 for(let [j,op] of [...a.path].entries()){
   let t=tide(p,s,+op)
   if(+op<4&&s.ink){
     let alt=tide(p,{...s,ink:0n},+op)
     if(alt.state.swimmers.join()!==t.state.swimmers.join())braking++
   }
   if(t.paths.filter(x=>x.count>0).length>1)broad++
   if(t.paths.some(x=>x.settled))dock+=j+'.'
   if(!s.collected&&t.state.collected)pearl=j
   for(let step of t.paths)peaks=Math.max(peaks,step.count)
   s=t.state
 }
 if(peaks<2)continue
 console.log(JSON.stringify({size,n,rows,par:a.path.length,solution:a.path,min:a.simple.length,uses,braking,broad,dock,pearl,count:a.count}))
}
