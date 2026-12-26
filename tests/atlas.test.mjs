import test from 'node:test'
import assert from 'node:assert/strict'
import {campaign,extra} from '../src/pools.mjs'
import {parse,tide,solve} from '../src/rules.mjs'

// A second, intentionally slower model for tests only. Advance all squid one
// square per tick, leaving an immobile queue behind a blocked leader. Avoid
// production bit masks, linear indices and directional sorting.
const axes=[[0,-1],[1,0],[0,1],[-1,0]]
function read(map){
  const grid=map.split('/'),fish=[],rock=new Set(),home=new Set()
  let gold
  grid.forEach((row,y)=>[...row].forEach((s,x)=>{
    const key=x+','+y
    if(s==='s')fish.push([x,y])
    if(s==='#')rock.add(key)
    if(s==='o')home.add(key)
    if(s==='*')gold=key
  }))
  return {grid,fish,rock,home,gold,wake:new Set(),closed:new Set(),gem:false}
}
function simulate(s,d){
  if(d===4)return s.wake.size?{...s,wake:new Set()}:null
  const [dx,dy]=axes[d]
  const fish=s.fish.map(f=>f.slice()),closed=new Set(s.closed),wake=new Set()
  let gem=s.gem
  const stopped=new Set([...s.rock,...s.closed,...s.wake])
  for(let k=0;k<s.grid.length;k++){
    const dest=fish.map(f=>f&&[f[0]+dx,f[1]+dy])
    // Propagate obstacles backwards until no further motion is prevented.
    for(let pass=0;pass<fish.length;pass++)dest.forEach(([x,y]=[],i)=>{
      if(!fish[i])return
      if(!s.grid[y]?.[x]||stopped.has([x,y].join()))stopped.add(fish[i].join())
    })
    let motion=false
    fish.forEach((f,i)=>{
      if(!f||stopped.has(f.join()))return
      motion=true
      wake.add(f.join())
      const target=dest[i].join()
      if(target===s.gold)gem=true
      if(s.home.has(target)){
        stopped.add(target)
        closed.add(target)
        fish[i]=undefined
      }else fish[i]=dest[i]
    })
    if(!motion)break
  }
  if(!wake.size)return null
  for(const f of fish)if(f)wake.delete(f.join())
  return {...s,fish:fish.filter(Boolean),gem,closed,wake}
}
function optimum(map){
  const start=read(map)
  const todo=[[start,0]],seen=new Set()
  for(let i=0;i<todo.length;i++){
    const [s,n]=todo[i]
    if(!s.fish.length&&s.gem)return n
    for(let d=0;d<5;d++){
      const t=simulate(s,d)
      if(!t)continue
      const key=[t.fish.map(f=>f.join()).sort().join('-'),[...t.wake].sort().join('-'),[...t.closed].sort().join('-'),t.gem].join('|')
      if(seen.has(key))continue
      seen.add(key);todo.push([t,n+1])
    }
  }
  return Infinity
}
function assertMatch(actual,reference,n){
 const mask=coordinates=>[...coordinates].reduce((m,s)=>{
   const [x,y]=s.split(',').map(Number)
   return m|(1n<<BigInt(n*y+x))
 },0n)
 assert.deepEqual(actual.swimmers,reference.fish.map(([x,y])=>y*n+x))
 assert.equal(actual.ink,mask(reference.wake))
 assert.equal(actual.closed,mask(reference.closed))
 assert.equal(actual.collected,reference.gem)
}
const atlas=campaign.concat(extra.map(([par,map])=>({par,map})))
test('campaign and bonus pool numbers are unique',()=>{
 assert.equal(campaign.length,16)
 assert.equal(extra.length,56)
 assert.equal(new Set(atlas.map(p=>p.map)).size,72)
})
test('13 campaign pools reward braking with ink',()=>{
 const needs=campaign.filter(({map,par})=>{
   const p=parse(map.split('/'))
   let proof=solve(p,p.start,{bare:true,depth:par,limit:100000})
   assert.equal(proof.complete,true)
   return !proof.path
 })
 assert.equal(needs.length,13)
})
for(const [i,{map,par}] of atlas.entries()){
  test('Pool '+(i+1)+' · independent tick simulation and shortest path',()=>{
    const pool=parse(map.split('/')),solution=solve(pool)
    assert.equal(solution.path?.length,par)
    assert.equal(optimum(map),par)
    let current=pool.start,ref=read(map)
    for(const digit of solution.path){
      // Check every direction, including the paths the solver did not choose.
      for(let d=0;d<5;d++){
        const a=tide(pool,current,d),b=simulate(ref,d)
        assert.equal(Boolean(a),Boolean(b))
        if(a)assertMatch(a.state,b,pool.size)
      }
      current=tide(pool,current,+digit).state
      ref=simulate(ref,+digit)
    }
    assert.equal(current.swimmers.length,0)
    assert.equal(current.collected,true)
  })
}
