const paths={
settings:'M10 2h4l.7 2.7 2 .9 2.4-1.3 2.6 3.4-2 2 .4 2.3 2 1.8-1.6 4-2.8-.2-1.7 1.5-.3 2.8H9l-.6-2.6-2-1.4-2.7.4-1.8-4 2.1-2-.1-2-1.7-2 2.4-3.6 2.7 1 2-1z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
speaker:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3z M16 10l5 5m0-5-5 5',
speed:'M3 18a10 10 0 1 1 18 0H3 M12 14l5-6 M6 13h1 M12 6v1',
energy:'M14 2 4 14h7l-1 8 10-13h-7z',
turn:'M20 11a8 8 0 1 0-2 7 M20 4v7h-7',
forge:'M3 7l5-5 10 10-5 5z M10 14 3 21l-1-2 6-7 M15 9l2-2 4 4-2 2',
motor:'M2 9v8m0-4h3V8h4V6h6v2h3v3l4-2v10l-4-2v2H9l-4-4v-3 M9 3h6m-3 0v3',
arrow:'M9 5l7 7-7 7',
workshop:'M3 21V5h4l1 9 6-5v5l7-5v12z M7 18h1m4 0h1m4 0h1',
stock:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M8 4l9 5',
tech:'M12 2l9 5v10l-9 5-9-5V7z M12 7v10M7 12h10',
bench:'M4 20h17M4 20V4m4 11V9m5 6V5m5 10v-4',
}
export const svg=k=>'<svg viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
export const pic=k=>'<canvas class="pic" width="128" height="128" data-key="'+k+'"></canvas>'
export const $=q=>document.querySelector(q)
export const btn=(id,label,cls='')=>'<button class="'+cls+'" data-do="'+id+'">'+label+'</button>'
export const row=(a,b)=>'<div class="row">'+a+b+'</div>'
export const item=html=>'<div class="item">'+html+'</div>'
export const select=(id,options,value)=>'<select id="'+id+'">'+Object.entries(options).map(([v,n])=>'<option value="'+v+'" '+(v==value?'selected':'')+'>'+n+'</option>').join('')+'</select>'
