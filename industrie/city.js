import {districts,built} from './districts.js'
import {materials} from './economy.js'

const positions=[[69,203],[172,144],[281,113],[381,178],[478,195],[560,246],[628,126],[736,170]]
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'
const group=(x,y,items)=>'<g transform="translate('+x+' '+y+')">'+items+'</g>'
const pipe=(x,y,tall)=>group(x,y-tall,rect(-4,0,9,tall,'url(#copper)')+rect(-6,0,13,5,'#986342')+rect(-5,9,11,3,'#995b33'))
const vapor=(x,y)=>group(x,y,repeat(5,i=>'<circle class="plume" style="animation-delay:-'+i+'s" r="8" fill="#b9d1da"/>'))
const lamps=(rows,cols,lit)=>repeat(rows*cols,i=>rect(5+i%cols*9,8+Math.floor(i/cols)*13,4,8,lit&&i%7!==2?'#ffcd72':'#172631'))
function factory(x,y,w,h,lit){
 return group(x,y-h,rect(0,0,w,h,'url(#brick)')+
 '<path d="M-5 0L'+w/2+' -18L'+(w+4)+' 0Z" fill="#13202b" stroke="#996849" stroke-width="2"/>'+
 rect(0,-2,w,4,'#a46740')+lamps(Math.floor((h-6)/13),Math.floor((w-2)/9),lit)+
 repeat(3,i=>rect(i*(w/2-1),3,2,h-3,'#965c37')))
}
function clock(x,y,lit){
 return group(x,y,'<circle r="28" fill="url(#copper)"/><circle r="24" fill="'+(lit?'#ffda82':'#354956')+'"/>'+
 repeat(12,i=>'<path transform="rotate('+30*i+')" d="M0 -22v5" stroke="#482d20" stroke-width="2"/>')+
 '<path d="M-10 -8L0 0L4 -17" stroke="#291c18" stroke-width="3" fill="none"/>')
}
function panorama(s){
 const on=i=>built(s,i),delivered=k=>s.history.some(h=>h.name===k)
 return `<svg viewBox="0 0 800 346" aria-hidden="true">
 <defs>
 <linearGradient id="skyline" x2="0" y2="1"><stop stop-color="#08111f"/><stop offset=".52" stop-color="#39596f"/><stop offset="1" stop-color="#d07a42"/></linearGradient>
 <linearGradient id="brick"><stop stop-color="#151d25"/><stop offset=".9" stop-color="#593728"/><stop offset="1" stop-color="#242427"/></linearGradient>
 <linearGradient id="copper"><stop stop-color="#37241d"/><stop offset=".4" stop-color="#eca157"/><stop offset="1" stop-color="#3a241c"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#ffc479" stop-opacity=".55"/><stop offset="1" stop-color="#ea7720" stop-opacity="0"/></radialGradient>
 <linearGradient id="river" x2="0" y2="1"><stop stop-color="#326477"/><stop offset="1" stop-color="#0b1b25"/></linearGradient>
 </defs>
 ${rect(0,0,800,346,'url(#skyline)')}
 <circle cx="525" cy="70" r="58" fill="#acc6cf" opacity=".12"/><circle cx="525" cy="70" r="31" fill="#f3e8c9"/>
 ${repeat(98,i=>rect(i*251%800,i*149%119,1.4,1.4,'#d9e8ef'))}
 ${repeat(63,i=>rect(i*13,145-i*37%72,14+i%5,146,'#253944'))}
 ${repeat(39,i=>rect(i*21,162-i*49%81,25,158,'#172a36'))}
 ${s.done[2]?repeat(145,i=>rect(i*151%800,169+i*91%72,3,4,'#ffb963')):''}
 ${s.done[0]?pipe(57,237,157)+vapor(57,80):''}
 ${pipe(98,239,123)+pipe(117,239,96)+(on(0)?vapor(98,116)+vapor(117,143):'')}
 ${factory(5,280,112,89,on(0)||delivered('Fonderie'))}
 <path d="M125 276L167 119H181L218 276M142 214H199L153 167H190Z" fill="none" stroke="#8e603c" stroke-width="7"/>
 ${group(174,123,'<g class="'+(on(1)?'spin':'')+'"><circle r="25" fill="#172330" stroke="#c98a4e" stroke-width="5"/>'+repeat(8,i=>'<path d="M0 0H25" transform="rotate('+45*i+')" stroke="#c98a4e" stroke-width="4"/>')+'</g>')}
 ${factory(122,280,95,67,on(1))}
 ${factory(243,280,74,175,on(2))}
 <path d="M237 100Q247 32 280 30Q313 32 323 100Z" fill="#33636b" stroke="#c5894d" stroke-width="4"/>
 ${clock(280,142,on(2))}
 ${factory(324,280,104,111,on(3))}
 ${on(3)?vapor(370,151):''}
 ${factory(448,280,74,55,on(4))}
 <path d="M478 276V136L541 150L478 166M444 142H503M534 151V216" fill="none" stroke="#d99a57" stroke-width="4"/>
 ${group(534,214,'<g class="'+(on(4)?'lifting':'')+'">'+rect(-10,-8,20,16,'#bc7a3d')+'</g>')}
 ${pipe(590,280,151)+pipe(666,280,151)+factory(600,280,58,162,on(6))}
 ${clock(629,92,on(6))}
 ${factory(687,280,106,108,on(7))}
 ${group(740,124,'<g class="'+(on(7)?'spin':'')+'">'+repeat(12,i=>'<path transform="rotate('+30*i+')" d="M0 -23V-42" stroke="#e39448" stroke-width="10"/>')+'<circle r="30" fill="'+(on(7)?'#81f6ed':'#091720')+'" stroke="#b8773b" stroke-width="6"/></g>')}
 ${rect(0,276,800,70,s.done[1]?'url(#river)':'#0e1a20')}
 ${s.done[1]?'<g class="tide">'+repeat(120,i=>rect(-35+i*157%840,279+i*57%66,4+i%22,1,i%3?'#61949a':'#d6a06b'))+'</g>':''}
 ${s.done[0]?repeat(10,i=>group(i*80,266,'<path d="M0 36V0H80V36H73Q40 -11 7 36Z" fill="#342b25" stroke="#b28254" stroke-width="2"/>')):''}
 ${on(5)||delivered('Gare')?'<g class="tram">'+repeat(on(5)?4:1,i=>group(i*47,241,rect(0,0,45,22,'#ac5930')+lamps(1,4,true)+rect(-1,0,47,3,'#fdc57c')))+'</g>':''}
 ${delivered('Quais')||on(4)?'<g class="air"><ellipse rx="39" ry="12" fill="url(#copper)"/>'+rect(-15,12,30,8,'#30231d')+rect(-12,13,22,3,'#ffc471')+'</g>':''}
 ${positions.map(([x,y],i)=>on(i)?'<circle cx="'+x+'" cy="'+y+'" r="87" fill="url(#halo)"/>':'').join('')}
 </svg>`
}
export function readyDistrict(s,i){
 const [,,,cost,,need]=districts[i]
 return !built(s,i)&&(s.tasks?.[i]||0)+1e-6>=need&&cost.every((n,j)=>s.bins[j]>=n)
}
export function city(s,btn){
 return '<p>Après 147 ans de silence · '+s.history.length+' chantiers et '+(s.city||[]).filter(Boolean).length+' quartiers restaurés. Fais défiler le panorama et touche un repère.</p><div class="pan"><div class="city">'+panorama(s)+
 positions.map(([x,y],i)=>'<button data-act="district:'+i+'" style="left:'+x/8+'%;top:'+y/3.46+'%" class="'+(built(s,i)?'lit':readyDistrict(s,i)?'ready':'')+'" aria-label="'+districts[i][0]+'">'+(built(s,i)?'✓':i+1)+'</button>').join('')+'</div></div>'+
 districts.map(([name,task,gift],i)=>btn('district:'+i,'<span>'+(i+1)+' · '+name+'<em>'+(built(s,i)?gift:task)+'</em></span><b>'+(built(s,i)?'✓':readyDistrict(s,i)?'Restaurer':'›')+'</b>')).join('')
}
export function district(s,i,btn,row){
 const [name,task,gift,cost,hint,target]=districts[i]
 return '<p>'+hint+'</p>'+(!built(s,i)?'<div id="target">'+progress(s,i,row)+'</div>'+btn('restore:'+i,'Restaurer','brass',!readyDistrict(s,i)):'<h3>Quartier en activité</h3>')+'<p>'+gift+'</p>'+btn('city','Retour à la cité')
}
export function progress(s,i,row){
 const [,,,cost,,target]=districts[i]
 return (target?row('Objectif',Math.min(target,Math.floor((s.tasks?.[i]||0)+1e-6))+' / '+target):'')+cost.map((n,j)=>n?row(materials[j],s.bins[j]+' / '+n):'').join('')
}
