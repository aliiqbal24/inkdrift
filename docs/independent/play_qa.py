"""Black-box Chromium playtest for the offline HTML. Run tides_qa.py first.
Requires Chromium plus Playwright for Python. Set CHROMIUM if needed."""
import os,json
from playwright.sync_api import sync_playwright
from pathlib import Path
routes=json.loads(Path("tides_qa.json").read_text())
out=dict(errors=[],network=[],screens={},completed=[],issues=[])
file=Path("index.html").resolve().as_uri()
def open_game(b,w=1366,h=768,reduced=False,mobile=False):
 p=b.new_page(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion="reduce" if reduced else "no-preference")
 p.on('request',lambda r:out['network'].append(r.url[:90]) if r.url.startswith('http') else None)
 p.on('pageerror',lambda e:out['errors'].append(str(e)))
 p.route("https://**",lambda route:route.abort())
 p.set_default_timeout(4000)
 p.goto(file)
 p.wait_for_function("document.querySelector('#guide').textContent.length>0")
 return p

def snap(p,n):
 p.screenshot(path=n+'.jpg',quality=88)

def inspect(p,condition,n):
 if not condition:out['issues'].append(n)

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-background-networking'])
 p=open_game(b)
 p.wait_for_timeout(350)
 snap(p,'desktop')
 p.click('#audio');p.wait_for_timeout(500)
 out['music']=p.evaluate('()=>[document.querySelector("#audio").ariaPressed,document.querySelector("#music").currentTime]')
 p.click('#audio')
 p.keyboard.press("ArrowLeft");p.wait_for_timeout(300)
 assert p.inner_text('#moves')=='0'
 p.keyboard.press("ArrowRight");p.keyboard.press("ArrowDown")
 p.wait_for_selector('#won[open]')
 assert p.inner_text('#moves')=='2'
 snap(p,'victory')
 p.keyboard.press('Escape')
 p.wait_for_selector('#won[open]',state='hidden')
 assert p.inner_text('#moves')=='1'
 p.keyboard.press('z')
 assert p.inner_text('#moves')=='0'
 p.click('#help');p.keyboard.press("d"); assert p.inner_text('#moves')=='0'
 p.keyboard.press('Escape')
 p.keyboard.press("d");p.keyboard.press("r");p.wait_for_timeout(480)
 assert p.inner_text('#moves')=='0'
 p.click('#prev')
 inspect(p,p.locator('#route .on').count()==1,'No current indicator on wrapping previous from 1 to 16')
 p.click('#next')
 inspect(p,p.locator('#route .on').count()==1,'No current indicator on wrapping next from 16 to 1')
 p.click('#help');snap(p,'help');p.keyboard.press('Escape')
 p.close()
 p=open_game(b,390,844,mobile=True)
 p.wait_for_timeout(400);snap(p,'mobile')
 c=p.context.new_cdp_session(p)
 box=p.locator('#board').bounding_box()
 x=box['x']+box['width']*.28;y=box['y']+box['height']*.3
 def swipe(dx,dy):
  for t,points in [('touchStart',[{'x':x,'y':y}]),('touchMove',[{'x':x+dx,'y':y+dy}]),('touchEnd',[])]:
   c.send("Input.dispatchTouchEvent",{'type':t,'touchPoints':points})
   p.wait_for_timeout(105)
  p.wait_for_timeout(500)
 swipe(110,0); assert p.inner_text('#moves')=='1'
 snap(p,'wake')
 swipe(0,98);p.wait_for_selector('#won[open]')
 p.wait_for_timeout(550);snap(p,'mobile-win');p.tap('#continue');p.wait_for_timeout(350);snap(p,'aftertap');p.tap('#d1');p.wait_for_timeout(450)
 p.click('#d3');p.wait_for_timeout(330)
 assert p.inner_text('#moves')=='1'
 p.tap('#d4');p.wait_for_timeout(330)
 assert p.inner_text('#moves')=='2'
 p.click('#d3');p.wait_for_selector('#won[open]')
 assert p.inner_text('#moves')=='3'
 p.click('#mapWin');snap(p,'chart')
 p.locator('#choices button').nth(11).click()
 for w,h in [(320,568),(360,640),(375,667),(390,844),(412,915),(600,960),(768,1024),(844,390),(850,720),(851,720),(1024,768),(1091,730),(1280,720),(1366,768),(1920,1080)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(160)
  out['screens'][w]=p.evaluate('''()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return {overflow:document.documentElement.scrollWidth-innerWidth,below:document.documentElement.scrollHeight-innerHeight,boardWidth:q('#board').width,controls:q('#actions').bottom,outside:[...document.querySelectorAll('main button,header button,footer button')].filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left < -1).map(b=>b.id)}}''')
  if w in (320,390,768,844,1091):snap(p,'layout'+str(w))
 p.close()
 Path("play_qa.json").write_text(json.dumps(out,indent=2))
 p=open_game(b,reduced=True)
 for i in range(72):
  if i==16:
   entry=int(p.inner_text('#route').split(' ')[0])
   out['bonusStart']=entry
  k=i if i<16 else 16+(entry-1+i-16)%56
  route=routes[k]
  assert int(p.inner_text('#par'))==route['par']
  p.keyboard.press('h')
  hint=p.inner_text('#guide')
  assert 'Pearl route' in hint and str(route['par'])+' move' in hint,(k,hint)
  for j,letter in enumerate(route['path']):
   p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Space'][int(letter)])
   assert int(p.inner_text('#moves'))==j+1
  assert p.locator('#won[open]').count()==1
  assert p.locator('#marks .lit').count()==3
  out['completed'].append(k+1)
  if i==15:snap(p,'final')
  p.keyboard.press('Enter') if p.evaluate("document.activeElement.id==='continue'") else p.click('#continue')
 p.reload();p.click('#chart')
 out['saved']=p.inner_text('#records')
 assert all('3 of 3 marks' in t for t in p.locator('#choices button').evaluate_all("els=>els.map(e=>e.ariaLabel)"))
 p.close()
 p=open_game(b,reduced=True)
 p.click('#next')
 p.keyboard.press('a')
 assert p.locator('#marks .lit').count()==1
 inspect(p,'1 moves' not in p.inner_text('#summary'),'One-turn win uses plural moves')
 p.click('#again')
 for key in ('w','s','d','Space','a'):
  p.keyboard.press(key)
  if p.locator('#won[open]').count():break
 p.click('#again') if p.locator('#won[open]').count() else p.click('#reset')
 p.keyboard.press('r')
 p.click('#prev')
 for key in ('d','Space','s'):p.keyboard.press(key)
 assert p.locator('#marks .lit').count()==2
 p.click('#again')
 p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('Unavailable')}})")
 p.reload();p.click('#d1');p.click('#d2');p.wait_for_selector('#won[open]')
 out['noStorage']=p.inner_text('#wonTitle')
 p.close();b.close()
print(len(out['completed']),'puzzles solved',out['issues'],out['errors'],out['network'])
Path("play_qa.json").write_text(json.dumps(out,indent=2)+'\n')
