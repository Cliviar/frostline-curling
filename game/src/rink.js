const canvas=document.querySelector('canvas'),screen=canvas.getContext('2d')
const ice=document.createElement('canvas')
ice.width=2400;ice.height=1500
let c=ice.getContext('2d')
c.scale(2,2);screen.scale(2,2)
const navy='#102845',mint='#6bffda',white='#f4fbff',soft='#a3bfd6',colors=['#ff4351','#ffce32']
function box(x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function disk(x,y,r,color,stroke,width=1){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2)
 if(color){c.fillStyle=color;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function path(points,color,w=1,fill=false){
 c.beginPath()
 points.forEach(([x,y])=>c.lineTo(x,y))
 if(fill){c.fillStyle=color;c.fill()}
 else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
}
function label(str,x,y,size,color=white,align='left',weight=700,italic=false){
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
 c.font=(italic?'italic ':'')+weight+' '+size+'px Arial,sans-serif'
 c.fillText(str,x,y)
}
function grad(x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
 return g
}
let seed=3399
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function mountainRange(){
 box(0,0,1200,750,grad(0,0,0,110,'#07172e','#155378','#65c7ce'))
 for(let i=0;i<170;i++)disk(rand()*1200,rand()*90,rand(),white)
 for(let x=310;x<1000;x++){
  const y=26+12*Math.sin(x/42)+6*Math.sin(x/21)
  box(x,0,1,y+25,grad(x,0,x,y+25,"#19ffdf00","#40ffc640","#83ffe100"))
 }
 c.shadowColor='#ffeab7';c.shadowBlur=35
 disk(756,34,21,'#fff6ce')
 c.shadowBlur=0
 for(let j=0;j<2;j++){
  for(let x=-80;x<1320;x+=55+rand()*80){
   const y=13+rand()*39+j*26
   path([[x-125,104],[x-42,y+26],[x,y],[x+20,y+18],[x+34,y+21],[x+116,104]],j?'#143759':'#30648b',1,true)
   path([[x, y],[x-42,y+26],[x-70,y+51],[x-28,y+37],[x-18,y+42],[x-8,y+24],[x+6,y+31]],j?'#33648b':'#79b3d0',1,true)
   path([[x-40,y+25],[x,y],[x+32,y+22],[x+8,y+14],[x+10,y+22],[x-5,y+12],[x-18,y+23],[x-17,y+18]],j?'#83b2cb':'#e2f6ff',1,true)
  }
 }
 for(let x=0;x<1200;x+=rand()*10+2){
  const h=10+rand()*40
  for(let i=0;i<3;i++){
   const y=97-h+i*h*.22,w=h*(.12+i*.05)
   path([[x,y],[x-w,y+h*.57],[x+w,y+h*.57]],'#09213e',1,true)
  }
 }
 box(0,0,1200,98,grad(270,0,870,0,'#071933ef','#05173200','#07193300','#071933ee'))
}
function paintSheet(){
 mountainRange()
 box(0,95,1200,456,grad(0,95,0,551,'#88adc6','#d7edf8','#f6fcff','#d9edf9','#87adc4'))
 box(0,95,1200,8,'#071f3c')
 box(0,97,1200,3,'#62efd7')
 for(let x=0;x<1200;x+=96){
  box(x,103,1,440,'#4785b312')
  disk(x+9,108,2,'#557894')
 }
 for(const [r,col] of [[207,'#1065c4'],[141,'#f5fbff'],[77,'#dd3549'],[26,white]]){
  disk(tee,mid,r,grad(720,180,1040,490,col,col,r===207?'#102f80':col),'#16406560',2)
  disk(tee,mid,r-3,null,'#ffffff55')
 }
 // Measuring marks around the outer ring
 c.save();c.translate(tee,mid)
 for(let i=0;i<72;i++){
  c.rotate(Math.PI/36)
  box(-1,188+(i%3?8:0),2,i%3?6:14,'#dcfaff99')
 }
 c.restore()
 box(403,103,8,440,'#c23853cc')
 box(1101,103,2,440,'#27507388')
 box(894,103,2,440,'#14395780')
 box(0,322,1200,2,'#14395780')
 for(let x=45;x<1200;x+=30){
  const h=x%90===45?13:6
  box(x,115,1.5,h,'#19446b65');box(x,531-h,1.5,h,'#19446b65')
 }
 // Reflections of the overhead light banks in the running surface.
 c.save()
 c.beginPath();c.rect(0,109,1200,428);c.clip()
 for(let x=-80;x<1400;x+=303){
  for(const w of [0,53,72]){
   const u=x+w
   path([[u,109],[u+46,109],[u-113,537],[u-159,537]],
     grad(0,109,0,537,'#ffffff44','#ffffff04','#ffffff20'),1,true)
  }
 }
 c.restore()
 for(let i=0;i<4700;i++){
  const x=rand()*1200,y=103+rand()*440
  path([[x,y],[x+rand()*91-40,y+rand()*65-32]],i%3?'#ffffff30':'#1242770e',rand()*1.2)
 }
 for(let i=0;i<58000;i++)disk(rand()*1200,103+rand()*440,rand()*.95,i%2?'#ffffff66':'#16548714')
 c.save();c.translate(1160,mid);c.rotate(-Math.PI/2)
 label('F R O S T L I N E     /     0 1',0,0,18,'#21558477','center',900,true)
 c.restore()
 label('HOG',388,150,13,'#a13651','right')
 label('BACK',1116,150,13,'#395878')
 for(let y of [199,447]){
  c.save();c.translate(207,y);c.globalAlpha=.16
  for(let i=0;i<6;i++){
   c.rotate(Math.PI/3)
   path([[0,0],[0,44]],'#336696',5)
   path([[-12,24],[0,34],[12,24]],'#336696',5)
  }
  c.restore()
 }
 for(const y of [104,537]){
  box(0,y,1200,5,"#17426988")
  for(let x=14;x<1200;x+=96)box(x,y+1,66,2,"#b8fff6")
 }
 box(0,543,1200,207,'#071932')
 box(0,544,1200,4,'#4081a5')
 c=screen
}
function granite(s,scale=1){
 c.save();c.translate(s.x,s.y);c.scale(scale,scale)
 const gold=s.team,col=colors[gold],dark=gold?'#b95a04':'#9a102c'
 c.shadowColor='#06113398';c.shadowBlur=13;c.shadowOffsetY=8
 disk(0,1,21,'#08162a')
 c.shadowColor='transparent'
 disk(0,-1,20,grad(-8,-19,9,17,'#e2f3ff','#7c94ae','#33465b','#192333','#96abc2'))
 for(let i=0;i<78;i++){
  const r=18+i%3
  disk(Math.cos(i*2.4)*r,-1+Math.sin(i*2.4)*r,.65,i%2?'#ffffff80':'#091b3c80')
 }
 disk(0,-2,17,dark,'#132538',1.5)
 disk(0,-3,16,grad(0,-19,0,13,gold?'#fff992':'#ff9990',col,dark))
 c.beginPath();c.arc(0,-3,14,3.7,4.8);c.strokeStyle='#ffffff99';c.lineWidth=2;c.stroke()
 disk(0,-3,12,null,'#ffffff66')
 c.rotate(s.angle)
 box(-15,-5,30,11,'#210c1cb0',5)
 for(const x of [-10,10])disk(x,-3,5.4,dark,'#fff7',1)
 box(-14,-8,28,9,grad(0,-8,0,1,'#fff8d8',col,dark),4)
 box(-10,-7,19,1.6,'#fffbe7bd',1)
 c.restore()
}
