// Original sample screens, rendered entirely offline.
function exampleScreen(page) {
  const ink='#153d32', cream='#fffdf5'
  const txt=(x,y,s,size=14,c=ink,w=500,serif=false)=>'<text x="'+x+'" y="'+y+'" font-family="'+(serif?'Georgia':'Arial')+'" font-size="'+size+'" fill="'+c+'" font-weight="'+w+'">'+s+'</text>'
  const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
  const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  function scene(x,y,w,h,warm=false){
    let trees=''
    for(let j=0;j<36;j++){
      const a=j*8, z=24+Math.sin(j*17)*14+Math.abs(a-138)*.31
      trees+='<path transform="translate('+a+' '+(280-Math.abs(a-138)*.25)+') scale('+(z/80)+')" fill="#103e35" d="M0 -80L-9 -45L-5 -47L-14 -22L-9 -25L-18 0H18L9 -25L14 -22L5 -47L9 -45Z"/>'
    }
    return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 280 280" preserveAspectRatio="xMidYMid slice">'+rect(0,0,280,280,warm?'#ffc99b':'#a5d7d5')+circle(178,83,34,'#fff1bb')+
    '<path fill="'+(warm?'#e68656':'#64a6a9')+'" d="M0 80L70 135L133 64L173 120L220 87L280 136V280H0Z"/><path fill="#fff6dd" d="M98 103L133 64L161 103L140 89L137 102L122 86Z"/><path fill="#397c76" d="M0 97L119 168L166 145L220 107L280 148V280H0Z"/><path fill="#205b50" d="M0 125L70 158L124 190L280 135V280H0Z"/><path fill="#8cd3c3" d="M0 180H280L175 214L195 280H55L120 212Z"/><path stroke="#daf2d8" d="M54 190h60m13 0h24m-51 8h80m-42 6h55m-70 8h33"/>'+trees+'<path fill="#103e35" d="M0 230Q145 294 280 230V280H0Z"/></svg>'
  }
  let s=rect(0,0,280,544,cream)
  if(page===0){
    s+=rect(0,0,280,544,ink)+scene(0,0,280,325,true)+rect(0,304,280,70,'#103e35')+rect(0,330,280,214,'#103e35')
    s+=txt(22,56,'△  roam',22,ink,700)+txt(22,365,'Find your',39,cream,500,true)+txt(22,406,'next trail.',39,cream,500,true)+txt(23,438,'Explore the outdoors at your pace.',14,'#c6ddd1')+rect(21,464,238,50,'#e0f58f',25)+txt(43,495,'Explore trails',16,ink,700)+txt(216,496,'→',23)
  } else if(page===1){
    s+=txt(19,67,'Discover',32,ink,600,true)+circle(239,56,18,'#e0f1c1')+txt(231,62,'☼',19)+rect(17,88,246,40,'#eeefe8',20)+txt(34,113,'⌕    Search trails',15,'#576661')
    s+=rect(17,144,60,31,ink,16)+txt(38,164,'All',13,cream)+txt(94,164,'Nearby',14)+txt(170,164,'Popular',14)
    s+=scene(18,191,244,145)+txt(18,365,'Alpine Lake',21,ink,600,true)+txt(210,364,'★ 4.9',14)+txt(18,387,'Moderate   ·   6.4 km   ·   2 h 15 min',13,'#55695e')+scene(18,407,244,75,true)+rect(0,482,280,62,cream)+txt(24,516,'Explore',14,ink,700)+txt(120,516,'Saved',14)+txt(202,516,'Profile',14)
  } else {
    s+=scene(0,0,280,284)+circle(36,54,17,cream)+txt(26,60,'←',20)+circle(244,54,17,cream)+txt(235,61,'♡',20)+rect(0,255,280,290,cream,26)
    s+=txt(19,301,'Alpine Lake',28,ink,600,true)+txt(20,330,'★ 4.9   ·   128 reviews',14)+rect(20,350,240,1,'#ddd')
    ;['6.4 km','2h 15m','340 m'].forEach((v,i)=>{s+=txt(20+84*i,382,v,17,ink,700)+txt(20+84*i,403,['Distance','Duration','Elevation'][i],13,'#52645d')})
    s+=txt(20,442,'Moderate   ·   Loop trail',14)+rect(20,465,240,49,ink,25)+txt(93,495,'Start hike  →',16,cream,700)
  }
  s+=txt(20,21,'9:41',12,ink,700)+txt(217,21,'▴  ▰',14,ink,700)+rect(93,531,94,4,page?ink:cream,2)
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="280" height="544">'+s+'</svg>')
}

