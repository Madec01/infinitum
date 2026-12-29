"""Run after npm run build, with Playwright and Chromium installed."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from shutil import copytree,which
from playwright.sync_api import sync_playwright

class Site(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

with TemporaryDirectory() as tmp,sync_playwright() as pw:
    root=copytree('dist', Path(tmp)/'game')
    server=ThreadingHTTPServer(('127.0.0.1',0),lambda *args: Site(*args,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    ctx=browser.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True)
    t=ctx.new_page()
    t.on('pageerror',lambda e: print('Error',e))
    t.set_default_timeout(45000)
    def tap(key): t.locator('[data-act="'+key+'"]:visible').first.tap()
    def ready():
        t.wait_for_selector('#loading',state='hidden')
        t.wait_for_function('!!navigator.serviceWorker.controller')
        skip=t.locator('dialog[open] [data-act="guideSkip"]')
        if skip.count(): skip.tap()
    def publish(key):
        (root/'index.html').write_text(Path('dist/index.html').read_text().replace('data-version="','data-version="'+key))
        (root/'sw.js').write_text(Path('dist/sw.js').read_text().replace('name=prefix+',"name=prefix+'"+key+"'+"))
    def updated(key):
        t.wait_for_function('document.documentElement.dataset.version.startsWith("'+key+'")')
        ready()
        assert t.evaluate("JSON.parse(localStorage.getItem('infinitum-industrie-31')).nodes[15].on")
        assert t.evaluate("caches.keys().then(keys=>keys.length)") == 1
        print('Updated',key,flush=True)
    t.goto(url+'libre.html')
    ready()
    assert t.url==url
    tap('power')
    tap('settings')
    tap('update')
    t.get_by_text('Jeu à jour',exact=False).wait_for()
    print('Initial and manual check OK',flush=True)
    publish('manual')
    tap('update')
    updated('manual')
    publish('automatic')
    t.reload()
    ready()
    t.wait_for_selector('#upgrade:visible')
    tap('update')
    updated('automatic')
    ctx.set_offline(True)
    t.reload()
    ready()
    tap('settings')
    tap('update')
    t.wait_for_function("document.querySelector('#updateStatus').textContent.includes('Hors connexion')")
    print('Offline OK',flush=True)
    browser.close()
    server.shutdown()
