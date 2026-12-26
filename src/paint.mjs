// Inkdrift illustration. All art is generated here, including the fish shoals,
// branching sea fans, character animation and the luminous ink edge.
import {bit,has,dirs} from './rules.mjs'
const TAU=Math.PI*2
const {sin,cos,PI}=Math
const pal=[
 ['#063549','#0c806f','#4ed5b0','#77f5d5','#ff8a70','#092733','#06646b'],
 ['#182441','#6b4569','#ffb589','#fdcf9c','#fa756e','#172443','#625372'],
 ['#100e37','#433588','#6474ec','#89cdff','#e786ff','#0c1330','#244671'],
 ['#071a34','#145578','#35c4bc','#8bffd0','#b4b2ff','#08182e','#20516d']
]
const clamp=t=>Math.max(0,Math.min(1,t))
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
function stops(gradient,colors){
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
  return gradient
}
function gradient(c,y1,y2,...inks){return stops(c.createLinearGradient(0,y1,0,y2),inks)}
function dot(c,x,y,r,color,ry=r,rot=0){
  c.beginPath();c.ellipse(x,y,r,ry,rot,0,TAU);c.fillStyle=color;c.fill()
}
function tile(c,x,y,w,h,r,color,stroke,width){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,a,b,d,e,color,width){
  c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function halo(c,x,y,r,color){
  const g=stops(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00'])
  dot(c,x,y,r,g)
}
function glint(c,x,y,r,color='#fffde6'){
  c.beginPath();c.moveTo(x-r,y)
  for(let i=1;i<=4;i++)c.quadraticCurveTo(x,y,x-r*cos(i*PI/2),y-r*1.4*sin(i*PI/2))
  c.fillStyle=color;c.fill()
}
function bubble(c,x,y,r){
  dot(c,x,y,r,'#c7fffa14');dot(c,x-r*.34,y-r*.43,r*.27,'#d0ffffb3',r*.15,-.62)
  c.beginPath();c.arc(x,y,r,.20,1.84);c.strokeStyle='#affff870';c.lineWidth=.15*r;c.stroke()
}
function leaf(c,x,y,w,h,rot,color){
  c.save();c.translate(x,y);c.rotate(rot)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w*.6,-h*.34,-w,-h*.65,0,-h)
  c.bezierCurveTo(w*.94,-h*.55,w*.7,-h*.27,0,0)
  c.fillStyle=color;c.fill();c.restore()
}
function fan(c,x,y,r,rot,R,color,tip){
  c.save();c.translate(x,y);c.rotate(rot)
  c.lineCap='round'
  function grow(x,y,a,d,w,n){
    const u=x+sin(a)*d,v=y-cos(a)*d
    line(c,x,y,u,v,color,w)
    if(!n){dot(c,u,v,w*.64,tip);return}
    grow(u,v,a+R()*.63+.09,d*(.61+.22*R()),w*.73,n-1)
    grow(u,v,a-R()*.71-.06,d*(.54+.36*R()),w*.74,n-1)
  }
  grow(0,0,0,r*.27,r*.073,5)
  c.restore()
}
function sea(c,w,h,zone){
  const [deep,mid,light,mint,warm,ink]=pal[zone]
  const R=rng(7320+zone),s=Math.min(w,h)
  c.fillStyle=gradient(c,-.1*h,h,mid,deep,ink);c.fillRect(0,0,w,h)
  halo(c,w*.62,-h*.29,h*1.14,light+'99')
  for(let i=0;i<14;i++){
    const x=w*R()*1.42,dx=s*(.014+R()*.156)
    c.beginPath();c.moveTo(x,0);c.lineTo(x+dx,0)
    c.lineTo(x+dx*1.64-.48*h,h*.84);c.lineTo(x-.48*h,h*.84)
    c.fillStyle=gradient(c,0,h*.84,mint+(i%2?'11':'1d'),mint+'00');c.fill()
  }
  for(let i=0;i<150;i++){
    const run=w*(R()-.06),fy=h*(R()**2)*.1
    dot(c,run,fy,s*(.008+.085*R()),mint+'13',s*.005*R(),-.16+R()*.32)
  }
  for(let i=0;i<630;i++)dot(c,w*R(),h*R(),s*R()*.0023,mint+(i%3?'23':'40'))
  // Tide pool escarpments. A different seed per chapter keeps silhouettes stable.
  for(let side of [0,1]){
    c.save()
    if(side){c.translate(w,0);c.scale(-1,1)}
    for(let layer=0;layer<3;layer++){
      const base=h*(.81+.105*layer)
      for(let i=0;i<8;i++){
        const x=s*.4*R(),y=base+R()*s*.28
        dot(c,x,y,s*.25,ink+(layer?'73':'28'),s*.21,.32)
      }
      for(let i=0;i<48;i++){
        const scale=R()**2
        const x=s*R()*.31,r=s*(.09+.38*scale)*(.3+layer*.34)
        leaf(c,x,base+s*.03,r*(.09+.19*R()),r*(1-.56*x/(s*.31)),(R()-.4)*1.55,[mint+'07',light+'17',deep+'b3'][layer])
      }
    }
    fan(c,s*.04,h,s*.34,.53,R,warm+'97',warm)
    for(let i=0;i<25;i++){
      const x=s*.37*R(),y=h+s*.08*R()
      leaf(c,x,y,s*(.035+.03*R()),s*(.03+.18*R())*(1.2-x/s),R()*2-1,ink)
    }
    c.restore()
  }
  // Fine stochastic pigments on the illustration, cached at display resolution.
  const im=c.getImageData(0,0,c.canvas.width,c.canvas.height)
  for(let i=0;i<im.data.length;i+=4){
    const a=(R()-.5)*7
    im.data[i]+=a;im.data[i+1]+=a;im.data[i+2]+=a
  }
  c.putImageData(im,0,0)
}
function shoals(c,w,h,t,zone){
  const R=rng(9402),u=Math.min(w,h)/720
  for(let i=0;i<24;i++){
    const k=Math.floor(i/6)
    const x=((R()*.116*w+t*(14+k*2)*u+.36*w*k)%(w+220*u))-110*u
    const y=h*(.088+k*.216+R()*.09)+u*6*sin(t*.87+i)
    const r=(3+R()*9)*u
    c.save();c.translate(x,y);c.rotate(.11*sin(t*.87+i))
    c.globalAlpha=.17
    dot(c,0,0,r,pal[zone][5],r*.34)
    leaf(c,-r*.64,0,r*.55,r*(.68+.23*sin(t*5+i)),-PI/2,pal[zone][5])
    c.restore()
  }
  for(let i=0;i<54;i++){
    const x=w*R()+u*8*sin(.69*t+i)
    const y=h-((h*R()+t*(5+14*R())*u)%(h+24))-6
    const r=(1+R()**3*5)*u
    c.globalAlpha=.42
    bubble(c,x,y,r)
  }
  c.globalAlpha=1
}
function rock(c,R,zone){
  const [,mid,,mint,warm,ink]=pal[zone]
  dot(c,0,.153,.465,ink+'aa',.34)
  const outer=[]
  for(let i=0;i<10;i++){
    const a=TAU*(i+.5)/10
    const r=.47-.08*R()
    outer.push([Math.sign(cos(a))*Math.abs(cos(a))**.68*r,Math.sign(sin(a))*Math.abs(sin(a))**.67*r*.9])
  }
  for(let layer=0;layer<3;layer++){
    const y=.084-.075*layer
    c.beginPath()
    for(let i=0;i<outer.length;i++){
      const [x,v]=outer[i],[a,b]=outer[(i+1)%outer.length]
      if(i===0)c.moveTo(x,y+v)
      c.lineTo((x+a)/2,y+(v+b)/2)
      const [f,g]=outer[(i+2)%outer.length]
      c.quadraticCurveTo(a,y+b,(a+f)/2,y+(b+g)/2)
    }
    c.closePath();c.fillStyle=[ink,'#112d46',gradient(c,-.42,.38,'#59968d','#344861','#132440')][layer];c.fill()
  }
  for(let j=0;j<24;j++){
    const r=.006+R()**3*.051
    const x=R()*.64-.32,y=R()*.52-.32
    dot(c,x,y,r,j%4===0?mint+'55':ink+'7b',r*.63)
  }
  for(let j=0;j<9;j++){
    const a=-1+R()*2
    leaf(c,-.07+.11*R(),-.12,.04,.12+.27*R(),a,j%2?mint+'a0':mid)
  }
  const x=R()-.55
  if(x>-.12)fan(c,.17,-.10,.37,.26,R,warm,warm)
  else for(let j=0;j<3;j++){
    const a=.11+.13*R(),b=R()*.16-.02
    dot(c,a,b,.05,'#e1b396',.038)
    dot(c,a,b-.007,.032,'#684871',.022)
  }
}
function basin(c,pool,w,zone){
  const [deep,mid,light,mint,,ink,sand]=pal[zone]
  const n=pool.size,R=rng(zone*89+851)
  const size=w/n
  c.save();c.scale(size,size)
  tile(c,-.08,.08,n+.16,n+.12,.32,ink+'d1')
  tile(c,-.08,-.08,n+.16,n+.16,.30,gradient(c,0,n,light,deep,mid),mint+'84',.018)
  tile(c,-.015,-.015,n+.03,n+.03,.26,gradient(c,-n*.22,n*1.25,mid,sand,deep),'#05152d77',.033)
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n)
    tile(c,x+.034,y+.035,.932,.927,.16,(x+y)%2?'#acfff510':'#acfff517','#d4fff022',.009)
    if(x<n-1&&y<n-1)dot(c,x+1,y+1,.023,mint+'86')
    for(let j=0;j<11;j++){
      const u=.08+R()*.84,v=.08+R()*.84
      dot(c,x+u,y+v,.004+R()*.012,R()>.6?'#cdffed40':'#051e352d')
    }
    if(has(pool.rocks,i)){
      c.save();c.translate(x+.5,y+.5);rock(c,R,zone);c.restore()
    }
  }
  c.restore()
}
function anemone(c,t,closed){
  const accent=closed?'#7bfaba':'#ff7894'
  halo(c,0,0,.63,accent+'5f')
  dot(c,0,.11,.38,'#08213b88',.30)
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<15;i++){
      const a=(i+layer*.53)*TAU/15+.065*sin(t*1.55+i*7.12)
      const r=.425-layer*.087+.042*sin(2*t+i*11)
      const x=cos(a)*r,y=sin(a)*r*.88
      line(c,0,0,x,y,closed?['#137970','#43c994'][layer]:['#a43e69','#ec607b'][layer],.108)
      dot(c,x,y,.045,closed?'#99ffd5':layer?'#ffd2ab':'#ff92a9')
    }
  }
  dot(c,0,0,.29,accent,.27)
  dot(c,0,0,.253,closed?'#095854':'#361631',.232)
  if(closed){
    line(c,-.124,0,-.025,.095,'#d1ffcf',.055)
    line(c,-.025,.095,.131,-.102,'#d1ffcf',.055)
  }else{
    dot(c,0,-.025,.157,'#1f1933',.12)
    for(let i=0;i<10;i++){
      const a=t*.22+i*TAU/10
      dot(c,.19*cos(a),.17*sin(a),.012,'#ffceb7')
    }
  }
}
function pearl(c,t){
  const f=.5+.5*sin(t*2)
  halo(c,0,0,.63+.048*f,'#ffad368d')
  dot(c,0,.212,.205,'#15314864',.071)
  c.save();c.translate(0,-f*.078)
  dot(c,0,.015,.209,'#ac591b')
  dot(c,0,0,.206,stops(c.createRadialGradient(-.071,-.071,.016,0,0,.214),['#ffffe1','#fff88a','#ffc14e','#e37c30']))
  dot(c,-.073,-.07,.053,'white',.031,-.7)
  glint(c,.211,-.17,.04+.07*f)
  glint(c,-.214,.10,.056)
  c.restore()
}
function squid(c,t,face,scale=1,blink=0,tilt=0,kick=0){
  c.save();c.scale(scale,scale)
  dot(c,0,.30,.34,'#08223a77',.105)
  c.translate(0,.042*sin(t*2.41));c.rotate(tilt)
  const peach='#ffa774', outline='#9a3757'
  for(let k=-2;k<=2;k++){
    const x=k*.105, y=.29+sin(t*5+k)*.048+kick*.07
    const u=x*1.2+.032*cos(t*4+k)
    line(c,x,.10,u,y,outline,.115);line(c,x,.10,u,y-.012,peach,.095)
  }
  for(let k of [-1,1]){
    dot(c,k*.246,-.155,.105,outline,.19,k*.79)
    dot(c,k*.246,-.171,.104,'#ff805e',.167,k*.79)
  }
  c.beginPath()
  c.moveTo(0,-.44)
  c.bezierCurveTo(-.16,-.44,-.364,-.16,-.348,.044)
  c.bezierCurveTo(-.322,.334,.315,.336,.35,.029)
  c.bezierCurveTo(.368,-.155,.15,-.44,0,-.44)
  c.lineWidth=.021;c.strokeStyle=outline;c.stroke()
  c.fillStyle=gradient(c,-.42,.24,'#ffad63','#ff7559','#ffad7a','#ffecd0');c.fill()
  dot(c,0,.054,.316,'#ffe6bc',.179)
  for(let k of [-1,1]){
    dot(c,k*.135,.166,.056,'#fa9878',.025)
    if(blink>.96)line(c,k*.14-.055,.01,k*.14+.055,.01,'#28233f',.033)
    else{
      dot(c,k*.145,0,.094,'#fffced',.119)
      const x=k*.145+face[0]*.027,y=face[1]*.028-.006
      dot(c,x,y,.068,'#14233c',.091)
      dot(c,x-.018,y-.035,.024,'#f5ffef')
    }
  }
  c.beginPath();c.moveTo(-.041,.08);c.quadraticCurveTo(0,.135,.041,.08)
  c.lineWidth=.024;c.strokeStyle='#4b2440';c.stroke()
  dot(c,-.109,-.281,.063,'#ffdf99',.024,-.89)
  dot(c,.075,-.259,.026,'#ffd88f')
  dot(c,.144,-.213,.018,'#ffd88f')
  c.restore()
}

function inkTile(c,t,i,mask,n,opacity){
  if(opacity<.01)return
  c.save();c.globalAlpha=opacity
  const radius=.314+.024*sin(3*t+i)
  halo(c,0,0,.54,'#cf82ff66')
  const points=[]
  for(const [dx,dy] of dirs.slice(0,4)){
    const j=i+dx+n*dy
    if(j>=0&&j<n*n&&i%n+dx>=0&&i%n+dx<n&&has(mask,j))points.push([dx*.54,dy*.54])
  }
  for(let outer of [true,false]){
    const color=outer?'#c597ed':'#301748'
    const r=radius+(outer?.02:0)
    for(let [x,y] of points)line(c,0,0,x,y,color,r*1.7)
    dot(c,0,0,r,color)
  }
  for(let k=0;k<7;k++){
    const a=k*TAU/7,r=.27+sin(t*4+a*7.9+i)*.044
    dot(c,cos(a)*r,sin(a)*r,.070,'#301748')
  }
  for(let k=0;k<4;k++){
    const a=t*.81+k*3.74+i
    dot(c,.20*cos(a),.19*sin(a),.021,'#ad83c9')
  }
  line(c,-.077,0,.077,0,'#e3b3fa',.036)
  c.restore()
}
function sheet(w,h,ratio){
  const canvas=document.createElement('canvas')
  canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio)
  const c=canvas.getContext('2d')
  c.scale(ratio,ratio)
  c.lineCap=c.lineJoin='round'
  return c
}
export function painter(back,front){
  const bg=back.getContext('2d'),fg=front.getContext('2d')
  let view,field,w,h,ratio,dim,pad,tileSize,scene
  function resize(pool,zone){
    scene={pool,zone}
    ratio=Math.min(2.1,window.devicePixelRatio||1)
    w=innerWidth;h=innerHeight;dim=front.getBoundingClientRect().width
    pad=dim*.029;tileSize=(dim-2*pad)/pool.size
    back.width=Math.floor(w*ratio);back.height=Math.floor(h*ratio)
    front.width=front.height=Math.floor(dim*ratio)
    view=sheet(w,h,ratio);sea(view,w,h,zone)
    field=sheet(dim,dim,ratio);field.translate(pad,pad)
    basin(field,pool,dim-2*pad,zone)
    fg.lineCap=fg.lineJoin='round'
  }
  function render(s,t,move,bump,hint,aim){
    const {pool,zone}=scene
    const n=pool.size
    bg.drawImage(view.canvas,0,0)
    bg.save();bg.scale(ratio,ratio);shoals(bg,w,h,t,zone);bg.restore()
    fg.clearRect(0,0,front.width,front.height);fg.drawImage(field.canvas,0,0)
    const c=fg
    c.save();c.scale(ratio,ratio);c.translate(pad,pad);c.scale(tileSize,tileSize)
    const dx=bump?dirs[bump.d][0]*bump.force:0,dy=bump?dirs[bump.d][1]*bump.force:0
    const ready=move?.before||s
    const k=move?.mix??1
    const progress=1-(1-k)**1.64
    const center=(i,fn)=>{c.save();c.translate(i%n+.5,Math.floor(i/n)+.5);fn();c.restore()}
    for(let i=0;i<n*n;i++){
      if(has(pool.homes,i))center(i,()=>anemone(c,t+i,has(k>.75?s.closed:ready.closed,i)))
      if(has(ready.ink,i))center(i,()=>inkTile(c,t,i,ready.ink,n,move?1-clamp(k*2.4):1))
      if(move&&has(s.ink,i))center(i,()=>inkTile(c,t,i,s.ink,n,clamp((k-.29)*1.7)))
    }
    const collect=move?.paths.find(p=>p.pickup)
    const picked=ready.collected||(s.collected&&(!collect||progress*collect.count>=collect.pickup))
    if(!picked)center(pool.pearl,()=>pearl(c,t))
    if(move&&move.direction!==4){
      const [x,y]=dirs[move.direction]
      for(let part of move.paths)center(part.from,()=>{
        c.translate(x*part.count*progress,y*part.count*progress)
        const wave=part.count?sin(k*PI):0, scale=part.settled?clamp(1-(k-.59)/.41):1
        if(wave>.05)for(let j=0;j<6;j++){
          const a=sin(part.id+j*7.97)
          bubble(c,-x*progress*(.41+j*.22)+a*.17,-y*progress*(.41+j*.22)-a*.13,wave*.056)
        }
        if(scale>.01)squid(c,t+part.id*7,[x,y],scale,-1,.37*wave*x,wave)
      })
    }else{
      for(let [id,i] of s.swimmers.entries())center(i,()=>{
        c.translate(dx,dy)
        const d=aim??[.35*cos(t*.9+i),.24*sin(t*1.42)]
        squid(c,t+id*2.141,d,1,Math.sin(1.32*t+id*3.4)**59)
      })
    }
    if(move){
      const stars=move.paths.filter(a=>a.settled).map(p=>p.to)
      if(picked&&!ready.collected)stars.push(pool.pearl)
      for(let i of stars)center(i,()=>{
        const f=clamp((k-.45)*1.85)
        for(let j=0;j<8;j++){
          const a=j*TAU/8,r=.27+.37*f
          glint(c,cos(a)*r,sin(a)*r,.065*sin(f*PI),'#fffcb6')
        }
      })
    }
    if(!move&&hint!==null&&hint<4){
      const [x,y]=dirs[hint]
      const preview=hint
      // Only point down lanes that really have room to move.
      for(let cell of s.swimmers){
        const target=pool.steps[cell][preview]
        if(target<0||has(pool.rocks|s.closed|s.ink,target))continue
        center(cell,()=>{
          c.translate(x*(.51+.043*sin(t*5)),y*(.51+.043*sin(t*5)))
          c.rotate((hint-1)*PI/2)
          for(let [color,r] of [['#042435',.109],['#fffdc2',.052]]){
            line(c,-.09,-.128,.051,0,color,r);line(c,-.09,.128,.051,0,color,r)
          }
        })
      }
    }
    c.restore()
  }
  return {resize,render}
}
