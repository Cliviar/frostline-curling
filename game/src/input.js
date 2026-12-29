let hitMode=false,dragging=''
function primary(){
 if(phase==='aim'){release();hitMode=false}
 else if(phase==='end'){
  if(lastScore.length)hammer=1-lastScore[0].team
  startEnd()
 }else if(phase==='final')newMatch()
}
function preset(n){
 hitMode=n===2
 let target=stones.filter(s=>s.team).sort((a,b)=>distance(a)-distance(b))[0]
 const [x,y]=[[596,237],[tee,mid],[target?.x??tee,target?.y??mid]][n]
 plan=aimAt(x,y,plan.turn,hitMode)
}
function flip(){
 if(hitMode){
  const [x,y]=coastToContact(deliver(0,plan)).at(-1)
  const target=stones.find(s=>Math.hypot(x-s.x,y-s.y)<42)
  if(target){
   const aim=traceShot(plan,target.x).at(-1)
   const reverse=traceShot({...plan,turn:-plan.turn},target.x).at(-1)
   plan.line=clamp(plan.line+(aim.y-reverse.y)/(target.x-57),-.51,.51)
   plan.turn*=-1
   return
  }
 }
 const end=traceShot(plan).at(-1)
 const mirror=traceShot({...plan,turn:-plan.turn}).at(-1)
 plan.line=clamp(plan.line+Math.atan2(end.y-mid,end.x-57)-Math.atan2(mirror.y-mid,mirror.x-57),-.51,.51)
 plan.turn*=-1
}
function adjust(x,y){
 if(dragging==='weight')plan.weight=410+1090*clamp((x-641)/258,0,1)
 if(dragging==='aim')plan=aimAt(clamp(x,425,1117),clamp(y,119,527),plan.turn,hitMode)
}
function coords(e){
 const rect=canvas.getBoundingClientRect()
 return [(e.clientX-rect.left)*1200/rect.width,(e.clientY-rect.top)*750/rect.height]
}
function findButton(x,y){return buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)}
canvas.onpointerdown=e=>{
 unlock()
 const [x,y]=coords(e),b=findButton(x,y)
 if(b){b.action();sound(440,.05,.04);return}
 if(help)return
 if(phase==='moving')held=true
 if(phase!=='aim')return
 dragging=y>669&&y<706&&x>625&&x<917?'weight':y>=103&&y<544?'aim':''
 adjust(x,y)
}
window.onpointermove=e=>{
 const [x,y]=coords(e)
 canvas.style.cursor=findButton(x,y)?'pointer':phase==='aim'&&y>103&&y<544?'crosshair':'default'
 if(!help&&phase==='aim')adjust(x,y)
}
window.onpointerup=window.onpointercancel=()=>{held=false;dragging=''}
window.onblur=()=>{held=fast=false;dragging=''}
window.onkeydown=e=>{
 unlock()
 const key=e.key.toLowerCase()
 if(key==='escape'||key==='h'){if(!e.repeat)help=!help;return}
 if(help)return
 if(key===' ')held=true
 if(key==='f')fast=true
 if(key==='enter'&&!e.repeat)primary()
 if(phase!=='aim')return
 if(key==='c'&&!e.repeat)flip()
 if(key==='arrowup'||key==='arrowdown')plan.line=clamp(plan.line+(key==='arrowup'?-.004:.004),-.51,.51)
 if(key==='arrowleft'||key==='arrowright')plan.weight=clamp(plan.weight+(key==='arrowleft'?-4:4),410,1500)
}
window.onkeyup=e=>{
 if(e.key===' ')held=false
 if(e.key.toLowerCase()==='f')fast=false
}
