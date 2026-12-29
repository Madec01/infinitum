"""Run after a static build. Pass a deployed libre.html URL and optionally a screenshot directory."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, tempfile
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3155/libre.html'
with tempfile.TemporaryDirectory() as profile,sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(profile,executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'],viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 t=c.new_page()
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.set_default_timeout(60000)
 t.goto(url)
 t.wait_for_selector('#loading',state='hidden')
 t.wait_for_timeout(800)
 assert t.inner_text('.brand').startswith('INFINITUM')
 def shot(name):
  if len(sys.argv)>2:
   t.wait_for_timeout(700)
   t.screenshot(path=str(Path(sys.argv[2])/(name+'.png')))
  print(name,t.inner_text('#meters').replace('\n',' '),flush=True)
 def button(a):return t.locator('[data-act="'+a+'"]:visible').first
 def tap(a):button(a).tap()
 def point(i,z=5):
  rect=t.locator('#space').bounding_box()
  u=min(rect['width']/516.36,rect['height']/470)
  x,y=(i%7-3)*54,(i//7-2.5)*54
  return (round(rect['x']+rect['width']/2+(x+.07*y)*u), round(rect['y']+rect['height']/2+((y-.07*x)*.834-.552*z)*u))
 def cell(i):
  t.touchscreen.tap(*point(i))
  t.wait_for_timeout(320)
 shot('Atelier-01')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 cdp=c.new_cdp_session(t)
 checks=cdp.send('Page.getInstallabilityErrors')
 print('Installability',checks,flush=True)
 assert not checks['installabilityErrors']
 def fingers(event,points):
  cdp.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[dict(x=x,y=y,id=k) for k,(x,y) in enumerate(points)]))
 x,y=point(15,51)
 fingers('Start',[(x,y)])
 fingers('Move',[(x+70,y)])
 fingers('End',[])
 t.wait_for_selector('[data-act=valve]')
 assert '40' in button('valve').inner_text(),button('valve').inner_text()
 tap('undo')
 tap('stock');tap('pick:g40');cell(9)
 assert button('confirm').is_disabled()
 shot('Atelier-02')
 tap('cancel')
 tap('links');tap('connect:wire');cell(11);cell(12);tap('confirm')
 tap('home');cell(24);tap('pick:pump');shot('Atelier-03')
 tap('confirm');tap('home')
 tap('links');tap('connect:shaft');cell(17);cell(24);tap('confirm');tap('home')
 cell(15)
 t.wait_for_function("document.querySelector('#meters').textContent.includes('63 / 42')")
 shot('Atelier-04')
 tap('home')
 t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 t.wait_for_function("document.querySelector('#jobs .job:nth-child(2) em').innerText[0]!=='0'")
 c.set_offline(True)
 t.reload()
 t.wait_for_selector('#loading',state='hidden')
 t.wait_for_function("document.querySelector('#meters').textContent.includes('63 / 42')")
 shot('Atelier-05')
 tap('report')
 shot('Atelier-06')
 assert not errors,errors
 print('Reprise hors ligne et gestes validés',flush=True)
 c.close()
