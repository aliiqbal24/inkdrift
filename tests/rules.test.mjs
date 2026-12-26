import test from 'node:test'
import assert from 'node:assert/strict'
import {parse,tide,solve,bit,signature} from '../src/rules.mjs'

test('a streak costs a turn, a blocked bump costs nothing, a pulse washes',()=>{
  const p=parse(['s#o','.*.','...'])
  const s=p.start
  assert.equal(tide(p,s,1),null)
  assert.equal(tide(p,s,4),null)
  assert.equal(tide(p,s,5),null)
  const t=tide(p,s,2).state
  assert.deepEqual(t.swimmers,[6])
  assert.equal(t.ink,bit(0)|bit(3))
  assert.equal(tide(p,t,0),null)
  assert.equal(tide(p,t,4).state.ink,0n)
  assert.equal(tide(p,t,1).state.ink,bit(6)|bit(7))
  assert.equal(s.ink,0n)
})
test('front squid docks, follower brakes without getting ink underneath',()=>{
  const p=parse(['ss.o','....','.*..','o...'])
  const t=tide(p,p.start,1)
  assert.deepEqual(t.state.swimmers,[2])
  assert.equal(t.state.closed,bit(3))
  assert.equal(t.state.ink,bit(0)|bit(1))
  assert.equal(t.paths[0].id,1)
  assert.ok(t.paths[0].settled)
  assert.equal(tide(p,t.state,1),null)
})
test('crossing a pearl picks it up before closure',()=>{
  const p=parse(['s*o','...','...'])
  const t=tide(p,p.start,1)
  assert.equal(t.paths[0].pickup,1)
  assert.equal(t.state.collected,true)
  assert.equal(tide(p,t.state,4),null)
  assert.equal(solve(p).path,'1')
})
test('a follower can use a different squid’s trail',()=>{
  const p=parse(['s..o','..s#','..*.','o...'])
  const a=tide(p,p.start,1).state
  assert.equal(tide(p,a,0),null)
  assert.deepEqual(tide(p,tide(p,a,4).state,0).state.swimmers,[2])
})
test('search reports stranded pearl, unfinishable pool and search exhaustion separately',()=>{
  const p=parse(['s.o','###','.*.'])
  assert.equal(solve(p).path,null)
  assert.equal(solve(p).simple,'1')
  assert.equal(solve(p,p.start,{finish:true}).path,'1')
  assert.equal(solve(p,p.start,{limit:1}).complete,false)
  assert.equal(solve(parse(['s..','###','o*.'])).simple,null)
})
test('reject malformed boards, canonicalize interchangeable squid',()=>{
  for(const value of [['#'],['soo','..*','...'],['so!','..*','...'],['s*o','..*','...']])
    assert.throws(()=>parse(value))
  const p=parse(['sso','o.*','...']).start
  assert.equal(signature(p),signature({...p,swimmers:p.swimmers.slice().reverse()}))
})

