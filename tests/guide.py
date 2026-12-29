"""Run after npm run build. Touch walkthrough against dist or a deployed build."""
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from shutil import which
import sys
class Site(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),lambda *args: Site(*args,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
url=sys.argv[1] if len(sys.argv)>1 else f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 ctx=b.new_context(viewport={'width':393,'height':852},has_touch=True,is_mobile=True)
 t=ctx.new_page()
 t.set_default_timeout(60000)
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 def tap(k):
    root=t.locator('dialog') if t.locator('dialog[open]').count() else t
    root.locator('[data-act="'+k+'"]:visible').first.tap()
 def shot(k):
    t.screenshot(path='/tmp/guide-'+k+'.png')
 def expect(text):
    t.wait_for_function("v=>document.querySelector('#coach').innerText.includes(v)",arg=text,timeout=24000)
 def place(i):
    r=t.locator('#space').bounding_box()
    u=min(r['width']/516.36,r['height']/470)
    x,y=(i%7-3)*54,(i//7-2.5)*54
    t.touchscreen.tap(round(r['x']+r['width']/2+(x+.07*y)*u), round(r['y']+r['height']/2+((y-.07*x)*.834-3)*u))
 try:
    t.goto(url)
    t.wait_for_selector('[data-act=guideStart]')
    shot('welcome')
    tap('guideStart')
    expect('Réveiller')
    t.wait_for_timeout(600)
    shot('start')
    tap('power')
    for i in [17,18,19]:
        expect('Choisir')
        tap('coach')
        expect('socle')
        t.wait_for_timeout(450)
        shot(str(i))
        place(i)
        expect('Tracer')
        tap('coach')
        expect('Confirme')
        tap('coach')
        print('connected',i)
        if i==18:
            expect('Pont →')
            tap('coach')
            tap('deliver:0')
    expect('Continuer')
    tap('coach')
    shot('after')
    tap('guideLight')
    for i in [29,30,31]:
        expect('Choisir')
        tap('coach')
        expect('socle')
        t.wait_for_timeout(450)
        place(i)
        if i==29:
            expect('Activer')
            tap('coach')
        else:
            expect('Tracer')
            tap('coach')
            expect('Confirme')
            tap('coach')
        print('electrical',i)
    expect('Terminer')
    shot('light')
    tap('coach')
    tap('help')
    tap('book')
    print('guides',t.locator('details').count())
    tap('close')
    tap('layer')
    expect('Découverte')
    tap('dismiss')
    t.reload()
    t.wait_for_selector('#loading',state='hidden')
    assert not t.locator('dialog[open]').count()
    tap('help')
    tap('guideStart')
    expect('Continuer')
    assert not errors,errors
    print('OK',url,t.locator('html').get_attribute('data-version'))
 finally:
    print(errors,t.locator('#coach').inner_text())
    shot('end')
    b.close()
