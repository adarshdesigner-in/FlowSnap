// Card styling is local to the preview and never mutates the diagram.
;(()=>{
 const modal=$('studio'),canvas=$('proof'),ctx=canvas.getContext('2d')
 const fields=['ground','inkColor','accentColor','brandColor']
 const palettes={Mint:['#eff7f5','#102f30','#15746b','#bc4016'],Peach:['#fff1e6','#482619','#b33912','#96330f'],Night:['#152039','#ffffff','#80e6cf','#ffab89']}
 let screens=[],images=[],revision=0
 const val=id=>$(id).value.trim()
 function palette(name){fields.forEach((id,i)=>$(id).value=palettes[name][i])}
 function text(str,x,y,size,width,color=val('inkColor'),weight=700,align='left'){
  ctx.fillStyle=color
  ctx.textAlign=align
  ctx.font=weight+' '+size+'px "Segoe UI",Arial,sans-serif'
  ctx.fillText(str,x,y,width)
 }
 function contrast(a,b){
  const luminance=h=>h.slice(1).match(/../g).reduce((sum,v,i)=>{
   const s=parseInt(v,16)/255
   return sum+[.2126,.7152,.0722][i]*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4)
  },.05)
  const ratio=luminance(a)/luminance(b)
  return Math.max(ratio,1/ratio)
 }
 function render(){
  if(!images.length)return
  const bg=val('ground'),ink=val('inkColor'),accent=val('accentColor'),style=val('arrowStyle')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1200,1500)
  text(val('brand'),68,88,43,650,val('brandColor'))
  text(val('headline'),64,201,76,1070)
  text(val('deck'),68,267,35,1064,ink,400)
  const indices=[+$('firstShot').value,+$('lastShot').value]
  images.forEach((img,i)=>{
   const x=images.length===1?600:i?918:282
   const scale=Math.min((images.length===1?1064:428)/img.naturalWidth,953/img.naturalHeight)
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale,y=390+(953-h)/2
   text(String(indices[i]+1).padStart(2,'0')+'   '+screens[indices[i]].label,x-w/2,y-30,32,Math.max(215,w))
   ctx.save()
   ctx.beginPath();ctx.roundRect(x-w/2,y,w,h,Math.min(34,w/10,h/10));ctx.clip()
   ctx.drawImage(img,x-w/2,y,w,h)
   ctx.restore()
  })
  if(images.length===2){
   const words=val('actionText').split(/\s+/)
   const split=words.length>1?Math.ceil(words.length/2):1
   text(words.slice(0,split).join(' '),600,825,28,182,ink,650,'center')
   text(words.slice(split).join(' '),600,861,28,182,ink,650,'center')
   if(style!=='None'){
    ctx.save();ctx.lineWidth=7;ctx.strokeStyle=accent;ctx.lineCap='round';ctx.lineJoin='round'
    if(style==='Dashed')ctx.setLineDash([13,14])
    ctx.beginPath();ctx.moveTo(535,909);ctx.lineTo(665,909);ctx.stroke();ctx.setLineDash([])
    for(const dir of style==='Double'?[1,-1]:[1]){
     const end=600+65*dir
     ctx.beginPath();ctx.moveTo(end-22*dir,887);ctx.lineTo(end,909);ctx.lineTo(end-22*dir,931);ctx.stroke()
    }
    ctx.restore()
   }
  }
  text(val('credit'),68,1441,28,1064,ink,600)
  const low=(val("brand")&&contrast(bg,val("brandColor"))<3)||contrast(bg,ink)<4.5||(images.length===2&&style!=='None'&&contrast(bg,accent)<3)
  $('cardStatus').textContent=low?'Low contrast. Try a lighter or darker color.':'Card settings apply only to this export.'
 }
 async function load(){
  const token=++revision
  const a=+$('firstShot').value,b=+$('lastShot').value
  const link=data.find(n=>n.kind==='edge'&&n.from===screens[a].id&&n.to===screens[b]?.id)
  $('actionText').value=link?.label||''
  $('arrowStyle').disabled=$('actionText').disabled=b<0
  $('saveCard').disabled=true;images=[];ctx.clearRect(0,0,1200,1500)
  $('cardStatus').textContent='Preparing preview…'
  try{
   const ready=await Promise.all((b<0?[a]:[a,b]).map(i=>readImage(screens[i].src||illustrations[screens[i].sample])))
   if(token!==revision)return
   images=ready;render();$('saveCard').disabled=false
  }catch{if(token===revision)$('cardStatus').textContent='Could not load this screen. Choose another.'}
 }
 function resetCard(){
  palette('Mint')
  $('headline').value=$('title').value
  $('brand').value='FlowSnap'
  $('deck').value=$('credit').value=''
  $('arrowStyle').value='Solid'
  $('firstShot').value='0';$('lastShot').value=screens.length>1?'1':'-1'
  load()
 }
 $('creative').onclick=()=>{
  screens=data.filter(n=>n.kind==='screen')
  if(!screens.length)return hint('Add a screen to create a card.')
  for(const id of ['firstShot','lastShot']){
   $(id).replaceChildren()
   if(id==='lastShot')$(id).add(new Option('Single screen','-1'))
   screens.forEach((n,i)=>$(id).add(new Option((i+1)+' · '+n.label,i)))
  }
  modal.showModal();resetCard()
 }
 modal.oninput=e=>{
  if(e.target.id==='firstShot'||e.target.id==='lastShot'){
   if($('firstShot').value===$('lastShot').value){
    const other=e.target.id==='firstShot'?'lastShot':'firstShot'
    $(other).value=String((+e.target.value+1)%screens.length)
   }
   load()
  }else render()
 }
 modal.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{palette(b.dataset.theme);render()})
 $('restoreCard').onclick=resetCard
 $('dismissCard').onclick=()=>modal.close()
 modal.onclose=()=>{if(!modal.open){revision++;images=[];screens=[]}}
 $('saveCard').onclick=()=>canvas.toBlob(blob=>{
  if(blob)download(blob,'-card.png')
  $('cardStatus').textContent=blob?'PNG download requested.':'Export failed. Try again.'
 })
})()
