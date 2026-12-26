// x increases to the right, y increases downwards. Each cell has a single bit.
// The order of 'swimmers' gives visual identity, never a gameplay advantage.
export const arrows = ['↑','→','↓','←','○']
export const dirs = [[0,-1],[1,0],[0,1],[-1,0],[0,0]]
export const bit = cell => 1n << BigInt(cell)
export const has = (mask,cell) => Boolean(mask & bit(cell))

export function parse(rows) {
  const size = rows.length
  if(size < 3 || size > 7 || rows.some(r => r.length!==size || /[^.o#*s]/.test(r)))
    throw Error('Expected 3 to 7 square rows of .o#*s')
  let rocks=0n, homes=0n, pearl=-1, swimmers=[], count=0
  for(const [cell,symbol] of [...rows.join('')].entries()){
    if(symbol==='#') rocks |= bit(cell)
    if(symbol==='o'){ homes |= bit(cell); count++ }
    if(symbol==='s') swimmers.push(cell)
    if(symbol==='*'){
      if(pearl>=0) throw Error('Only one pearl per pool')
      pearl=cell
    }
  }
  if(count!==swimmers.length || count===0 || pearl<0) throw Error('Missing home, squid or pearl')
  // Cell neighborhoods are static even when a destination closes.
  const steps=Array.from({length:size*size},(_,i)=>dirs.map(([dx,dy])=>{
    const x=i%size+dx, y=Math.floor(i/size)+dy
    return x<0||y<0||x>=size||y>=size ? -1 : y*size+x
  }))
  const start={swimmers,ink:0n,closed:0n,collected:false}
  return {rows,size,rocks,homes,pearl,steps,start}
}

export function tide(pool,s,direction,trace=true) {
  if(!Number.isInteger(direction)||direction<0||direction>4||!s.swimmers.length)return null
  if(direction===4)return s.ink ? {state:{...s,ink:0n},paths:[],direction} : null
  let {rocks,homes,steps,pearl}=pool
  let {closed,collected}=s, blocked=rocks|s.ink|closed, fresh=0n
  const final=s.swimmers.slice(), paths=[]
  // Swimmers in different lanes cannot collide. Resolving the front first in
  // each lane gives exactly the same stops as swimming lockstep, one cell per tick.
  const order=s.swimmers.map((_,i)=>i)
  if(order.length>1){
    const sign=direction===1||direction===2?-1:1
    order.sort((i,j)=>sign*(s.swimmers[i]-s.swimmers[j]))
  }
  for(const id of order){
    const from=s.swimmers[id]
    let at=from, count=0, settled=false, pickup=0
    while(true){
      const next=steps[at][direction]
      if(next<0||has(blocked,next))break
      fresh|=bit(at)
      at=next
      count++
      if(at===pearl&&!collected){collected=true;pickup=count}
      if(has(homes,at)){closed|=bit(at);settled=true;break}
    }
    blocked|=bit(at)
    final[id]=settled?-1:at
    if(trace)paths.push({id,from,to:at,count,settled,pickup})
  }
  if(fresh===0n)return null
  const state={swimmers:final.filter(i=>i>=0),ink:fresh&~blocked,closed,collected}
  return {state,paths,direction}
}

// Omit actor identity in the search graph. Squid are interchangeable.
export function signature(state){
  const sorted=state.swimmers.slice().sort((a,b)=>a-b)
  return sorted.join(',')+'|'+state.ink.toString(36)+'|'+state.closed.toString(36)+'|'+Number(state.collected)
}

// The first complete path found in BFS is optimal. For hints after a missed
// pearl, retain the shortest finish even if no pearl route exists.
export function solve(pool,from=pool.start,{bare=false,limit=15000,depth=40,finish=false}={}){
  const queue=[{state:from,path:''}], seen=new Set([signature(from)])
  let simple=null
  for(let cursor=0;cursor<queue.length&&cursor<limit;cursor++){
    const {state,path}=queue[cursor]
    if(!state.swimmers.length){
      if(simple===null)simple=path
      if(state.collected||finish)return {path,simple,count:cursor+1,complete:true}
      continue
    }
    if(path.length>=depth)continue
    for(let d=0;d<5;d++){
      const next=tide(pool,state,d,false)
      if(!next)continue
      if(bare)next.state.ink=0n
      const key=signature(next.state)
      if(seen.has(key))continue
      seen.add(key);queue.push({state:next.state,path:path+d})
    }
  }
  return {path:null,simple,count:queue.length,complete:queue.length<=limit}
}

