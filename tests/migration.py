"""Run after npm run build with the gh-pages history available locally."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

class Site(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

with TemporaryDirectory() as tmp,sync_playwright() as pw:
    # Serve the actual last release with the V2 home screen, never ship it.
    with open(tmp+'/old.tar','wb') as out:
        run(['git','archive','816dd33f28f5eee4bc5d8e038fe0f59719e1ab75'],stdout=out,check=True)
    run(['tar','-xf',tmp+'/old.tar','-C',tmp],check=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),lambda *args: Site(*args,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for route in ['','reforge.html']:
        root=tmp
        ctx=browser.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True)
        page=ctx.new_page()
        page.set_default_timeout(45000)
        page.goto(url)
        page.wait_for_function('!!navigator.serviceWorker.controller')
        page.locator('header [data-do=settings]').tap()
        page.wait_for_selector('a[href="classique.html"]')
        print('Old menu reproduced',route)
        page.evaluate("localStorage.setItem('save-test','ok')")
        root='dist'
        page.goto(url+route,wait_until='commit')
        page.wait_for_selector('html[data-version] #loading',state='attached')
        page.wait_for_selector('#loading',state='hidden')
        assert page.url==url
        assert page.evaluate("localStorage.getItem('save-test')")=='ok'
        assert page.evaluate("caches.keys().then(keys=>keys.length)") == 1
        assert not page.evaluate("caches.match('veille.js').then(Boolean)")
        print('Updated',page.title(),page.locator('html').get_attribute('data-version'))
        ctx.set_offline(True)
        for old in ['forge.html','classique.html','industrie.html','libre.html']:
            page.goto(url+old,wait_until='commit')
            page.wait_for_selector('html[data-version]',state='attached')
            assert page.url==url
        print('All shortcuts OK offline')
        ctx.close()
    browser.close()
    server.shutdown()
