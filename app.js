const $=id=>document.getElementById(id)
const icons={
 save:'M4 3h13l4 4v14H3V3ZM8 3v6h8V3M7 21v-8h10v8',
 cursor:'M5 3l15 10-7 1-4 7z',hand:'M7 12V6a1.5 1.5 0 013 0v5-7a1.5 1.5 0 013 0v7-6a1.5 1.5 0 013 0v6-3a1.5 1.5 0 013 0v7q0 6-6 6h-1q-3 0-5-3l-4-6q0-3 4 0Z',
 arrow:'M3 18h5q4 0 4-4v-4q0-4 4-4h5m-4-4 4 4-4 4',diamond:'M12 2l10 10-10 10L2 12Z',note:'M4 4h16v11l-5 5H4ZM14 20v-6h6M8 9h8',
 layout:'M3 4h7v16H3zM14 4h7v16h-7z',undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
 plus:'M12 4v16M4 12h16',download:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 trash:'M3 6h18M6 6l1 15h10l1-15M10 6V3h4v3',edit:'M4 16L17 3l4 4L8 20l-5 1Z'
}
for(const b of document.querySelectorAll('[data-i]')){
 b.insertAdjacentHTML('afterbegin','<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="'+(b.dataset.i==='cursor'?'currentColor':'none')+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[b.dataset.i]+'"/></svg>')
}
for(const b of document.querySelectorAll('button[title]')) b.setAttribute('aria-label',b.title)
const board=$('board'),world=$('world'),ns='http://www.w3.org/2000/svg'
const uid=()=>Math.random().toString(36).slice(2)
const item=(kind,x,y,label,props={})=>({kind,x,y,label,id:uid(),...props})
const edge=(a,b,label='')=>item('edge',0,0,label,{from:a.id,to:b.id})
const illustrations=[0,1,2].map(exampleScreen)
function sample(){
 const n=['Welcome','Explore trails','Trail details'].map((s,i)=>item('screen',i*460,0,s,{sample:i,h:544}))
 return [...n,edge(n[0],n[1],'Get started'),edge(n[1],n[2],'Select trail')]
}
let data=sample(), selected=null, tool='select',source=null, dx=0,dy=0,k=1,drag=null,dirty=false
let past=[],future=[],timer
const find=id=>data.find(n=>n.id===id)
const nodes=()=>data.filter(n=>n.kind!=='edge')
const size=n=>n.kind==='screen'?[280,n.h]:n.kind==='note'?[220,156]:[212,164]
let exampleActive=true
const clone=()=>({exampleActive,items:data.map(n=>({...n})),title:$('title').value})
function remember(s=clone()){
 past.push(s);if(past.length>40)past.shift()
 future=[];dirty=true;exampleActive=false
}
function historyStep(a,b){
 if(!a.length||drag)return
 b.push(clone());const state=a.pop();data=state.items;exampleActive=state.exampleActive;$('title').value=state.title;dirty=true;selected=null;mode('select');fit()
}
function hint(msg='',hold=false){
 clearTimeout(timer);$('status').textContent=msg
 if(!hold)timer=setTimeout(()=>$('status').textContent='',3200)
}
function el(parent,tag,attrs={},text){
 const e=document.createElementNS(ns,tag)
 for(const [name,val] of Object.entries(attrs))e.setAttribute(name,val)
 if(text!==undefined)e.textContent=text
 parent.append(e);return e
}
function words(g,str,x,y,max){
 const lines=[]
 for(const word of str.split(/\s+/)){
   let w=word
   if(lines.length && (lines.at(-1)+' '+w).length<=max){lines[lines.length-1]+=' '+w;continue}
   while(w.length>max){lines.push(w.slice(0,max));w=w.slice(max)}
   lines.push(w)
 }
 lines.forEach((line,i)=>el(g,'text',{x,y:y+(i-(lines.length-1)/2)*19+5,'text-anchor':'middle','font-size':15},line))
}
function group(n){
 return el(world,'g',{'data-id':n.id,tabindex:0,role:'button','aria-label':n.kind+' '+(n.label||'connection'),class:selected===n.id||source===n.id?'chosen':''})
}
function link(n){
 const a=find(n.from),b=find(n.to),[w,h]=size(a),[u,v]=size(b)
 const x=a.x+w/2,y=a.y+h/2,X=b.x+u/2,Y=b.y+v/2
 const horiz=Math.abs(X-x)/((w+u)/2)>Math.abs(Y-y)/((h+v)/2)
 const sx=horiz?(Math.sign(X-x)||1):0,sy=horiz?0:(Math.sign(Y-y)||1)
 const p=x+sx*(w/2+6),q=y+sy*(h/2+6),r=X-sx*(u/2+10),s=Y-sy*(v/2+10)
 const m=(p+r)/2,j=(q+s)/2
 const reverse=data.some(other=>other.from===n.to&&other.to===n.from)
 const offset=reverse?80:0
 const path='M'+p+' '+q+' C'+(horiz?m:p+offset*sy)+' '+(horiz?q-offset*sx:j)+' '+(horiz?m:r+offset*sy)+' '+(horiz?s-offset*sx:j)+' '+r+' '+s
 const g=group(n)
 el(g,'path',{d:path,stroke:'transparent','stroke-width':24,fill:'none'})
 el(g,'path',{d:path,stroke:'#676863','stroke-width':2.4,'marker-end':'url(#tip)',fill:'none',class:'rim'})
 if(n.label){
 const lx=m+offset*.75*sy,ly=j-offset*.75*sx
 const width=Math.min(154,n.label.length*8.5+26)
 el(g,'rect',{x:lx-width/2,y:ly-36,width,height:28,rx:14,fill:'#fff',stroke:'#deded9'})
 el(g,'text',{x:lx,y:ly-17,'font-size':14,'text-anchor':'middle',...(n.label.length>15?{textLength:138,lengthAdjust:'spacingAndGlyphs'}:{})},n.label)
 }
}
function overview(){
 const screens=nodes().filter(n=>n.kind==='screen').length
 const links=data.length-nodes().length
 $('example').hidden=!exampleActive
 $('purpose').textContent=exampleActive?'Turn screenshots into a user flow':screens+' screen'+(screens===1?'':'s')+' · '+links+' connection'+(links===1?'':'s')
 $('explain').textContent=exampleActive?'Try the example or add your own screens to replace it.':data.length?'Drag to move. Select a screen or arrow to edit it.':'Add screenshots in order to connect them automatically.'
 $('focusItem').hidden=$('join').hidden=find(selected)?.kind==='edge'
 $('quickSave').classList.toggle('changed',dirty)
}
function draw(){
 overview()
 world.replaceChildren()
 world.setAttribute('font-family','Segoe UI, Arial, sans-serif')
 world.setAttribute('fill','#292a28')
 const defs=el(world,'defs')
 el(el(defs,'marker',{id:'tip',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'}),'path',{d:'M0 0L10 5 0 10Z',fill:'#676863'})
 data.filter(n=>n.kind==='edge').forEach(link)
 let count=0
 for(const n of nodes()){
   const [w,h]=size(n),g=group(n)
   g.setAttribute('transform','translate('+n.x+' '+n.y+')')
   if(n.kind==='screen'){
     const box={width:w,height:h,rx:23}
     el(g,'rect',{...box,x:0,y:7,fill:'#000',opacity:.06})
     el(g,'rect',{...box,fill:'white'})
     el(el(defs,'clipPath',{id:'clip'+n.id}),'rect',box)
     el(g,'image',{...box,href:n.src||illustrations[n.sample],'clip-path':'url(#clip'+n.id+')'})
     el(g,'rect',{...box,fill:'none',stroke:'#21251d','stroke-opacity':.4,'stroke-width':1.4,class:'rim'})
     el(g,'rect',{x:0,y:-43,width:33,height:27,rx:7,fill:'#282925'})
     el(g,'text',{x:16,y:-24,fill:'#fff','font-size':14,'text-anchor':'middle'},String(++count).padStart(2,'0'))
     const title=el(g,'text',{x:44,y:-23,'font-size':18,'font-weight':600},n.label)
     if(title.getComputedTextLength()>238){title.setAttribute('textLength',236);title.setAttribute('lengthAdjust','spacingAndGlyphs')}
   }else if(n.kind==='note'){
     el(g,'rect',{width:w,height:h,rx:8,fill:'#fff1ae',stroke:'#e9ce60',class:'rim'})
     words(g,n.label,w/2,h/2,20)
   }else{
     el(g,'path',{d:'M106 0L212 82 106 164 0 82Z',fill:'#f0eaff',stroke:'#9377cf','stroke-width':2,class:'rim'})
     words(g,n.label,106,82,12)
   }
 }
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 $('context').hidden=!find(selected)||tool!=='select'
 $('empty').hidden=!!data.length||tool!=='select'
 $('export').disabled=!data.length
 view()
}
function bounds(){
 const r=world.getBBox()
 return {x:r.x-45,y:r.y-45,w:r.width+90,h:r.height+90}
}
function view(){
 world.setAttribute('transform','translate('+dx+' '+dy+') scale('+k+')')
 $('percent').textContent=Math.round(k*100)+'%'
}
function workArea(){
 const top=$('overview').offsetHeight+28
 const bottom=$('tools').offsetHeight+40+(board.clientWidth<850?48:0)
 return {top,space:Math.max(105,board.clientHeight-top-bottom)}
}
function fit(){
 const r=bounds(),W=board.clientWidth,H=board.clientHeight
 const {top,space}=workArea()
 k=data.length?Math.max(.02,Math.min(1.3,(W-20)/r.w,space/r.h)):1
 dx=(W-r.w*k)/2-r.x*k;dy=top+(space-r.h*k)/2-r.y*k;view()
}
function zoom(f,x=board.clientWidth/2,y=board.clientHeight/2){
 const z=Math.max(.02,Math.min(4,k*f))
 dx=x-(x-dx)*z/k;dy=y-(y-dy)*z/k;k=z;view()
}
$('focusItem').onclick=()=>{
 const n=find(selected)
 if(!n||n.kind==='edge')return
 const [w,h]=size(n),{top,space}=workArea(),margin=n.kind==='screen'?50:0
 k=Math.max(.02,Math.min(2.5,(board.clientWidth-42)/w,(space-20)/(h+margin)))
 dx=board.clientWidth/2-(n.x+w/2)*k
 dy=top+space/2-(n.y+(h-margin)/2)*k
 selected=null;draw()
}
$('join').onclick=()=>{
 const start=find(selected)
 if(!start||start.kind==='edge')return
 mode('connect');connect(start)
}
$('quickSave').onclick=()=>$('save').click()
function mode(next){
 tool=next;source=null;selected=null
 document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===next))
 board.style.cursor=next==='select'?'default':next==='hand'?'grab':'crosshair'
 hint(({connect:'Choose the first item',decision:'Click to place a decision',note:'Click to place a note',hand:'Drag to pan · V to select'})[next]||'',true)
 draw()
}
function edit(n=find(selected),fresh=false){
 if(!n)return
 const label=$('label')
 $('heading').textContent=({edge:'Connection label',screen:'Screen name',decision:'Decision',note:'Note'})[n.kind]
 label.maxLength=({edge:22,screen:24,decision:26,note:88})[n.kind]
 label.value=n.label;label.required=n.kind!=='edge'
 $('form').onsubmit=e=>{
  e.preventDefault()
  const value=label.value.trim()
  if(!value&&label.required){label.value='';label.reportValidity();return}
  remember();if(fresh)data.push(n)
  n.label=value;$('editor').close();mode('select');selected=n.id;draw()
 }
 $('editor').showModal();label.select()
}
function remove(){
 if(!find(selected))return
 remember();data=data.filter(n=>![n.id,n.from,n.to].includes(selected));selected=null;draw()
}
function connect(n){
 if(!n||n.kind==='edge')return
 if(!source){source=n.id;hint('Choose the destination',true);draw();return}
 if(source===n.id||data.some(e=>e.from===source&&e.to===n.id)){hint('Choose another destination',true);return}
 if(!find(source)){mode('select');return}
 const e=edge(find(source),n);remember();data.unshift(e);mode('select');selected=e.id;draw();hint('Connected · Edit to add a label')
}
function pos(e){
 const box=board.getBoundingClientRect()
 return [e.clientX-box.left,e.clientY-box.top]
}
board.onpointerdown=e=>{
 if(drag||e.button!==0)return
 board.focus({preventScroll:true})
 const n=find(e.target.closest('[data-id]')?.dataset.id)
 const [x,y]=pos(e)
 if(tool==='connect')return connect(n)
 if(tool==='note'||tool==='decision'){
  const a=item(tool,0,0,''),[w,h]=size(a)
  a.x=(x-dx)/k-w/2;a.y=(y-dy)/k-h/2
  edit(a,true);return
 }
 selected=tool==='hand'?null:n?.id
 const obj=find(selected)
 drag={id:e.pointerId,x,y,dx,dy,obj,ox:obj?.x,oy:obj?.y,old:clone()}
 board.setPointerCapture(e.pointerId);draw()
}
board.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const [x,y]=pos(e),mx=x-drag.x,my=y-drag.y
 if(!drag.obj){dx=drag.dx+mx;dy=drag.dy+my;view()}
 else if(drag.obj.kind!=='edge'&&(Math.abs(mx)+Math.abs(my)>3||drag.changed)){
   drag.changed=true;drag.obj.x=drag.ox+mx/k;drag.obj.y=drag.oy+my/k;draw()
 }
}
board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(drag.changed){remember(drag.old);draw()}
 drag=null
}
board.ondblclick=()=>{if(tool==='select')edit()}
board.onwheel=e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.12),...pos(e))}
$('edit').onclick=()=>edit();$('remove').onclick=remove
$('cancel').onclick=()=>$('editor').close()
$('help').onclick=()=>$('tips').showModal();$('close').onclick=()=>$('tips').close()
$('plus').onclick=()=>zoom(1.2);$('minus').onclick=()=>zoom(1/1.2);$('fit').onclick=fit
$('undo').onclick=()=>historyStep(past,future);$('redo').onclick=()=>historyStep(future,past)
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>mode(b.dataset.tool))
function arrange(list,y=0){
 let x=0
 for(const n of list){
  n.x=x;n.y=y;x+=size(n)[0]+180
 }
}
$('layout').onclick=()=>{
 if(!data.length)return
 remember();arrange(nodes());mode('select');fit();hint('Arranged in creation order · Undo to restore')
}
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input,textarea'))return
 const key=e.key.toLowerCase(),cmd=e.ctrlKey||e.metaKey
 if(cmd){
  if(key==='z'||key==='y'){e.preventDefault();$(e.shiftKey||key==='y'?'redo':'undo').click()}
  if(key==='s'){e.preventDefault();$('save').click()}
  return
 }
 const shortcuts={v:'select',h:'hand',c:'connect',d:'decision',n:'note',escape:'select'}
 if(shortcuts[key]){mode(shortcuts[key]);menus();return}
 if(key==='f')fit()
 const focus=e.target.closest('[data-id]')?.dataset.id
 const n=find(focus||selected)
 if(!n)return
 if(focus)selected=focus
 if(key==='delete'){remove();mode('select')}
 if(focus&&key==='enter'){e.preventDefault();tool==='connect'?connect(n):edit(n)}
 if(key.startsWith('arrow')&&n.kind!=='edge'){
  e.preventDefault();remember();const step=e.shiftKey?10:1
  n.x+=step*((key==='arrowright')-(key==='arrowleft'));n.y+=step*((key==='arrowdown')-(key==='arrowup'))
  draw();world.querySelector('[data-id="'+n.id+'"]').focus()
 }
}
function menus(which){
 for(const id of ['file','export']){
  const list=$(id+'s')
  list.hidden=which!==id||!list.hidden
  $(id).setAttribute('aria-expanded',!list.hidden)
 }
}
document.addEventListener('click',e=>menus(e.target.closest('button')?.id))
function reset(list,title,isExample=false){
 if(dirty&&!confirm('Replace unsaved changes? Save a project first to keep them.'))return
 exampleActive=isExample;data=list;past=[];future=[];$('title').value=title;dirty=false;mode('select');fit()
}
$('title').oninput=()=>{dirty=true;exampleActive=false;overview()}
$('new').onclick=()=>reset([],'Untitled flow');$('sample').onclick=()=>reset(sample(),'Trail discovery',true)
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
const readImage=src=>new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=src})
async function add(files){
 const list=[...files].filter(f=>['image/png','image/jpeg','image/webp'].includes(f.type))
 if(!list.length)return hint('Choose a PNG, JPEG or WebP image.')
 hint('Preparing screens…',true)
 const batch=[]
 for(const file of list){
  const url=URL.createObjectURL(file)
  try{
   const img=await readImage(url),c=document.createElement('canvas')
   const scale=Math.min(1,1600/img.width,3200/img.height)
   c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
   c.getContext('2d').drawImage(img,0,0,c.width,c.height)
   const h=Math.max(50,Math.min(2000,280*c.height/c.width))
   const n=item('screen',0,0,file.name.replace(/\.[^.]+$/,'').slice(0,24)||'Screen',{h,src:c.toDataURL('image/png')})
   batch.push(n)
  }catch{}finally{URL.revokeObjectURL(url)}
 }
 if(!batch.length)return hint('Could not read these images.')
 remember()
 if(past.at(-1).exampleActive){
   data=[];$('title').value='Untitled flow'
 }
 arrange(batch,data.length?Math.max(...nodes().map(n=>n.y+size(n)[1]))+160:0)
 data.push(...batch)
 batch.slice(1).forEach((n,i)=>data.push(edge(batch[i],n)))
 mode('select');fit();hint(batch.length+' screens added'+(files.length>batch.length?' · Some files were skipped':''))
}

$('import').onclick=$('choose').onclick=()=>$('pictures').click()
$('pictures').onchange=e=>{add([...e.target.files]);e.target.value=''}
document.ondragover=e=>{e.preventDefault();board.classList.add('drag')}
document.ondragleave=()=>board.classList.remove('drag')
document.ondrop=e=>{e.preventDefault();board.classList.remove('drag');add(e.dataTransfer.files)}
document.onpaste=e=>{if(!e.target.matches('input,textarea')&&e.clipboardData.files.length)add(e.clipboardData.files)}
$('open').onclick=()=>$('project').click()
$('project').onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file)return
 const p=JSON.parse(await file.text())
 if(p.version!==1||typeof p.title!=='string'||!Array.isArray(p.items))throw Error()
 const ids=new Set(),boxes=new Set()
 for(const n of p.items){
  if(!['screen','note','decision','edge'].includes(n.kind)||typeof n.label!=='string'||n.label.length>100||typeof n.id!=='string'||!/^\w{1,40}$/.test(n.id)||ids.has(n.id)||![n.x,n.y].every(Number.isFinite))throw Error()
  ids.add(n.id);if(n.kind!=='edge')boxes.add(n.id)
  if(n.kind==='screen'){
    if(!Number.isFinite(n.h)||n.h<50||n.h>2000)throw Error()
    if(n.src){
     if(typeof n.src!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(n.src))throw Error()
     await readImage(n.src)
    }else if(![0,1,2].includes(n.sample))throw Error()
  }
 }
 if(p.items.some(n=>n.kind==='edge'&&(!boxes.has(n.from)||!boxes.has(n.to)||n.from===n.to)))throw Error()
 reset(p.items,p.title.slice(0,60))
 }catch{hint('Unable to open this FlowSnap project.')}finally{e.target.value=''}
}
function download(blob,suffix){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=($('title').value.replace(/[^\w -]/g,'').trim()||'FlowSnap')+suffix
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('save').onclick=()=>{
 download(new Blob([JSON.stringify({version:1,title:$('title').value,items:data})],{type:'application/json'}),'.flowsnap.json')
 dirty=false;overview();hint('Project download requested')
}
function diagram(){
 const r=bounds(),root=document.createElementNS(ns,'svg')
 r.w=Math.max(r.w,100+$('title').value.length*20)
 root.setAttribute('viewBox',[r.x,r.y-50,r.w,r.h+50].join(' '))
 root.setAttribute('width',Math.ceil(r.w));root.setAttribute('height',Math.ceil(r.h+50))
 el(root,'rect',{x:r.x,y:r.y-50,width:r.w,height:r.h+50,fill:'white'})
 el(root,'text',{x:r.x+44,y:r.y+1,'font-family':'Arial','font-size':23,'font-weight':700},$('title').value)
 const copy=world.cloneNode(true)
 copy.removeAttribute('transform')
 copy.querySelectorAll('[data-id]').forEach(g=>{g.removeAttribute('class');g.removeAttribute('tabindex')})
 root.append(copy);return root
}
$('svg').onclick=()=>download(new Blob([new XMLSerializer().serializeToString(diagram())],{type:'image/svg+xml'}),'.svg')
$('png').onclick=async()=>{
 try{
 const svg=diagram(),images=[...svg.querySelectorAll('image')]
 for(const im of images){
  if(im.getAttribute('href').startsWith('data:image/svg')){
   const pic=await readImage(im.getAttribute('href')),buffer=document.createElement('canvas')
   buffer.width=560;buffer.height=1088;buffer.getContext('2d').drawImage(pic,0,0,560,1088)
   im.setAttribute('href',buffer.toDataURL())
  }
 }
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}))
 const image=await readImage(url);URL.revokeObjectURL(url)
 const c=document.createElement('canvas'),scale=Math.min(2,8192/Math.max(image.width,image.height),Math.sqrt(24000000/(image.width*image.height)))
 c.width=Math.ceil(image.width*scale);c.height=Math.ceil(image.height*scale)
 c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 c.toBlob(blob=>blob?download(blob,'.png'):hint('Try exporting SVG instead.'))
 }catch{hint('PNG export failed. Try SVG.')}
}
$('pdf').onclick=async()=>{
 const paper=$('paper');paper.replaceChildren(diagram())
 await Promise.all([...paper.querySelectorAll('image')].map(img=>img.decode?.().catch(()=>{})))
 window.print()
}
window.addEventListener('resize',fit)
mode('select');fit()
