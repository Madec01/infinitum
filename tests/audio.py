"""Run after npm run build. A local Chromium test of the actual mixed signal."""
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
 t.add_init_script("""{
  const bind=AudioNode.prototype.connect
  window.meters=[]
  window.streams=[]
  AudioNode.prototype.connect=function(node,...args){
    if(node instanceof AudioDestinationNode||this instanceof MediaElementAudioSourceNode){
     const meter=this.context.createAnalyser()
     meter.fftSize=4096
     meters.push(meter)
     bind.call(this,meter)
     if(this.mediaElement)window.piano=this.mediaElement
    }
    return bind.call(this,node,...args)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
    streams.push(this)
    return start.apply(this,args)
  }
  window.signal=()=>meters.map(m=>{
    const f=new Float32Array(m.fftSize);m.getFloatTimeDomainData(f)
    return Math.max(...f.map(Math.abs))
  })
 }""")
 def tap(k): (t.locator('dialog') if t.locator('dialog[open]').count() else t).locator('[data-act="'+k+'"]:visible').first.tap()
 def ready():
    t.wait_for_selector('#loading',state='hidden')
    t.wait_for_function('!!navigator.serviceWorker.controller')
    if t.locator('[data-act="guideSkip"]:visible').count(): tap('guideSkip')
 def signal():
    t.wait_for_function('piano.currentTime>1 && signal().every(x=>x>.0001)')
    print(t.evaluate('[piano.currentSrc,piano.currentTime,signal(),streams.length]'),flush=True)
 t.goto(url)
 ready()
 tap('power')
 signal()
 t.wait_for_function('streams.filter(n=>n.loop).length>=4')
 tap('settings');tap('audio')
 t.screenshot(path='/tmp/mix35.png')
 tap('nextRecord')
 signal()
 t.locator('[data-volume=music]').press('Home')
 t.wait_for_function('piano.paused')
 t.wait_for_timeout(900)
 assert t.evaluate('signal()[0]')>0
 tap('mute')
 t.wait_for_timeout(800)
 assert t.evaluate('signal()[0]')<.00001
 tap('mute')
 t.locator('[data-volume=music]').press('ArrowRight')
 t.wait_for_function('!piano.paused')
 ctx.set_offline(True)
 t.reload()
 ready()
 tap('settings');tap('audio')
 assert t.locator('[data-volume=music]').input_value()=='1'
 assert 'sol majeur' in t.inner_text('#track')
 t.locator('[data-volume=music]').press('End')
 signal()
 assert t.evaluate("fetch('sounds/nuit.mp3',{headers:{Range:'bytes=0-15'}}).then(async r=>r.status===206&&(await r.arrayBuffer()).byteLength===16)")
 t.evaluate('piano.currentTime=piano.duration-.35')
 t.wait_for_function("piano.currentSrc.endsWith('/nuit.mp3') && piano.currentTime>1")
 signal()
 print('Mute, offline, settings, transition OK',errors)
 assert not errors
 b.close()
server.shutdown()
