"""Independent lockstep puzzle solver. Run from the Inkdrift repository root with Python 3.11+ and Node."""
import json
import subprocess
from collections import deque
from pathlib import Path

def levels():
    expr = 'import {campaign,extra} from "./src/pools.mjs";console.log(JSON.stringify([...campaign.map(p=>[p.par,p.map]),...extra]))'
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',expr]))

def solve(rows,use_ink=True):
    n=len(rows)
    tiles=''.join(rows)
    cells=lambda sym: frozenset(i for i,c in enumerate(tiles) if c==sym)
    rock,home,pearl=cells('#'),cells('o'),tiles.index('*')
    first=(cells('s'),frozenset(),frozenset(),False)
    assert len(first[0])==len(home)
    seen={first}
    queue=deque([(first,'')])
    neighbors=[]
    for dx,dy in [(0,-1),(1,0),(0,1),(-1,0)]:
        neighbors.append([i+dy*n+dx if 0<=i%n+dx<n and 0<=i//n+dy<n else -1 for i in range(n*n)])
    while queue:
        (live,closed,ink,got),path=queue.popleft()
        if not live:
            if got:return path,len(seen)
            continue
        for k in range(5):
            if k==4:
                if not ink:continue
                state=(live,closed,frozenset(),got)
            else:
                # One simultaneous single-tile shift at a time. Blockage propagates
                # back along chains of adjacent swimmers before each shift.
                active=set(live); rests=set(closed); touched=set(); collected=got
                while True:
                    walls=rock | ink | rests | {-1}
                    nxt=neighbors[k]
                    moving={i:nxt[i] for i in active if nxt[i] not in walls}
                    while any(j in active and j not in moving for j in moving.values()):
                        moving={i:j for i,j in moving.items() if j not in active or j in moving}
                    if not moving:break
                    touched.update(moving)
                    active.difference_update(moving)
                    for j in moving.values():
                        if j==pearl:collected=True
                        (rests if j in home else active).add(j)
                if not touched:continue
                assert len(active)+len(rests)==len(home)
                fresh=touched-active-rests if use_ink else ()
                state=(frozenset(active),frozenset(rests),frozenset(fresh),collected)
            if state not in seen:
                seen.add(state)
                queue.append((state,path+str(k)))
    return None,len(seen)

if __name__=='__main__':
    data=levels()
    assert len(data)==72
    results=[]
    for i,(par,plan) in enumerate(data):
        route,count=solve(plan.split('/'))
        bare,_=solve(plan.split('/'),False)
        assert route and len(route)==par,(i+1,par,route)
        results.append(dict(index=i+1,par=par,path=route,withoutInk=bare,states=count))
    Path('tides_qa.json').write_text(json.dumps(results,indent=2)+'\n')
    print(len(results),'verified pars;',sum(p['states'] for p in results),'states discovered;',sum(p['withoutInk'] is None for p in results),'require ink for a pearl-clear;',sum(p['par'] for p in results),'moves')
