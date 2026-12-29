const paths={
ingot:'M3 19 18 10 29 13 31 19 16 28 1 25Z M3 19 16 22 29 13M16 22v6M8 16l12 3',
plate:'M2 14 19 5 31 10 14 19Z M2 18l12 5 17-9M2 22l12 5 17-9',
wire:'M7 12Q18 2 25 9L29 14Q32 21 20 26L12 28Q5 29 3 21Q1 13 7 12ZM6 13q10-2 11 13M11 10q8-1 10 13M16 7q8 1 9 14M8 17q4 0 4 6q-4 3-5-3Z',
energy:'M19 2 6 19H15L12 30 27 12H18Z',
seed:'M6 28Q12 15 24 11M10 23Q4 7 29 4Q29 28 10 23Z',
crystal:'M4 13 10 4 23 4 29 13 16 29Z M4 13h25M10 4l6 25 7-25M11 13l5-9 5 9',
star:'M16 2 19 12 30 16 19 20 16 30 13 20 2 16 13 12Z',
bot:'M5 10H27V26H5ZM16 10V4m-3 0h6M10 15v4m12-4v4M12 22h8M2 14v8m28-8v8',
iron:'M2 23l4-10 8-7 12 4 5 13-9 4-15-1ZM6 13l11 1 9-4M17 14l5 13M14 6l3 8-10 12',
furnace:'M5 28V12L10 8V3H22V8L27 12V28ZM10 27V20a6 6 0 0 1 12 0V27M10 8H22'
}
const colors={wire:'#ec9a67',ingot:'#cbd8da',plate:'#98bfd0',energy:'#f1c169',crystal:'#94d7c6',seed:'#99b882',star:'#ffe8ab'}
export function pic(k){
 const path=paths[k]||paths[({copper:'wire',coil:'wire',wood:'seed',garden:'seed',robot:'bot',module:'bot',turbine:'energy',core:'star'})[k]||'ingot']
 return '<svg class="pic" viewBox="0 0 33 33" style="color:'+(colors[k]||'#e3b881')+'"><path fill="currentColor" fill-opacity=".12" stroke-width="1.7" d="'+path+'"/></svg>'
}
