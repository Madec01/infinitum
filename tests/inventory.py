"""Check stock and favorites after npm run build or against a published URL."""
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
 t.goto(url)
 t.locator('dialog [data-act=guideSkip]').tap()
 tap('stock')
 for width,height in [(320,640),(360,740),(412,915),(1280,800),(393,852)]:
    t.set_viewport_size(dict(width=width,height=height))
    result=t.evaluate("""()=>{
      const rows=[...document.querySelectorAll('.tile')]
      const bad=rows.filter(row=>{
        const [pick,star]=row.children
        const rect=el=>el.getBoundingClientRect()
        const a=rect(pick), b=rect(star)
        return b.width<44||b.height<44||a.right>b.left||b.right>rect(row).right+1||
          [...pick.querySelectorAll('img,span,em,i')].some(el=>rect(el).right>a.right+1||rect(el).bottom>a.bottom+1||el.scrollWidth>el.clientWidth+1)
      })
      const d=document.querySelector('dialog')
      return [rows.length,bad.map(r=>r.innerText),d.scrollWidth-d.clientWidth]
    }""")
    print(width,result[0],len(result[1]),result[2])
    if width==393:
        t.locator('dialog').evaluate('d=>d.scrollTop=d.scrollHeight')
        t.screenshot(path='/tmp/inventory.png')
    assert result[0]>20 and not result[1] and result[2]<=1,result
 tap('star:battery')
 assert t.locator('#rack [data-part=battery]').count()==1
 assert t.locator('dialog[open]').count()==1
 assert t.locator('[data-act="pick:auto"]').is_disabled()
 tap('pick:battery')
 assert not t.locator('dialog[open]').count()
 assert 'Batterie' in t.inner_text('#inspect')
 assert not errors,errors
 print('OK',url,t.locator('html').get_attribute('data-version'))
 b.close()
server.shutdown()
