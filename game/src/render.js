let buttons=[]
function button(x,y,w,h,title,action,bg='#203b5a',fg=white,size=16){
 box(x,y,w,h,bg,9)
 label(title,x+w/2,y+h/2+1,size,fg,'center',800)
 buttons.push({x,y,w,h,action})
}
function scoreboard(){
 box(18,564,520,169,'#102946',15)
 box(447,575,80,147,'#091f39',9)
 path([[32,610],[524,610]],'#365571',1)
 path([[32,666],[524,666]],'#365571',1)
 const done=['end','final'].includes(phase)
 const end=history.length+(done?0:1)
 label('END  '+end+(end<=4?' / 4':'  EXTRA'),39,592,21,mint)
 const first=Math.max(1,end-3)
 for(let i=0;i<4;i++){
  let x=293+44*i
  if(i+first===end)box(x-19,575,38,147,'#244562',7)
  label(i+first,x,592,17,i+first===end?mint:soft,'center')
 }
 label('TOTAL',487,592,14,soft,'center')
 for(let i=0;i<2;i++){
  const y=638+i*56
  box(25,y-17,4,34,colors[i],2)
  granite(rock(i,53,y),.87)
  label(names[i].toUpperCase(),83,y-6,20,colors[i], 'left',900,true)
  label(i?(clubLevel?'CPU • CLUB':'CPU • EXPERT'):'YOU',83,y+13,11,soft)
  if(hammer===i){
   box(163,y-16,103,32,mint,6)
   c.save();c.translate(179,y+1);c.rotate(.72)
   box(-2,-5,4,15,navy);box(-8,-8,16,6,navy,1);c.restore()
   label('Hammer',192,y,16,navy)
  }
  for(let j=0;j<4;j++)label(history[first+j-1]?.[i]??'·',293+44*j,y,23,white,'center')
  label(scores[i],487,y,37,white,'center',900)
 }
}
function header(){
 path([[24,68],[54,18],[66,37],[73,26],[99,68],[79,68],[58,39],[40,68]],mint,1,true)
 path([[48,68],[58,50],[71,68]],white,1,true)
 label('FROSTLINE',110,39,36,white,'left',900,true)
 label('C  U  R  L  I  N  G',113,69,16,mint)
 const done=phase==='end'||phase==='final'
 const who=done?hammer:team()
 box(356,12,247,77,"#061934c9",14)
 label(done?'END COMPLETE':who?'GOLD  /  CPU':'EMBER  /  YOU',378,34,19,colors[who])
 for(let i=0;i<5;i++){
  const x=393+i*37
  if(!done&&i>=Math.floor(thrown/2))granite(rock(who,x,65),.67)
  else disk(x,65,10,'#0c2243','#7997af',2)
 }
 const live=countHouse(stones)
 label(done?'RESULT':'COUNTING',921,31,14,soft,'center')
 label(live.length?names[live[0].team].toUpperCase()+'  +'+live.length:'BLANK',921,60,23,live.length?colors[live[0].team]:white,'center',900)
 button(1023,26,88,43,muted?'Muted':'Sound',()=>muted=!muted)
 button(1121,26,58,43,'?',()=>help=true,undefined,white,22)
}
function controls(){
 const aim=phase==='aim',done=['end','final'].includes(phase)
 if(done){
  label(phase==='final'?(scores[0]>scores[1]?'Victory!':'Gold wins'):'End '+history.length+' complete',568,605,35,white,'left',900,true)
  label(lastScore.length?names[lastScore[0].team]+' scores '+lastScore.length+'  •  '+(phase==='final'?'Final score   '+scores.join(' – '):names[1-lastScore[0].team]+' takes hammer'):'Blank end  •  Hammer stays',568,664,19,mint)
  button(940,606,234,80,phase==='final'?'Play again':'Next end   ›',primary,mint,navy,23)
  return
 }
 const title=aim?'Plan your shot':phase==='rest'?notice:phase==='thinking'?'Gold is lining up':team()?(sweeping?'Gold sweeps':'Gold delivers'):sweeping?'Sweeping!':'Stone in motion'
 label(title,565,588,26,mint,'left',900,true)
 label('STONE  '+(1+Math.floor(thrown/2))+' / 5',1175,588,17,soft,'right')
 if(aim){
  button(566,619,89,43,'Guard',()=>preset(0))
  button(661,619,89,43,'Draw',()=>preset(1))
  button(756,619,104,43,'Take-out',()=>preset(2),hitMode?mint:undefined,hitMode?navy:white)
  button(871,619,92,43,plan.turn>0?'↻  CW':'↺  CCW',flip)
  button(979,619,196,78,'THROW   ›',primary,mint,navy,22)
  label('Weight',566,687,16)
  box(641,683,258,8,'#27445f',4)
  let w=(plan.weight-410)/1090*258
  box(641,683,w,8,mint,4)
  box(742,679,2,16,white)
  disk(641+w,687,8,white)
  label(Math.round(plan.weight/8.38)+'%',962,687,16,mint,'right')
  label('Click ice to aim   •   Arrows fine-tune   •   C curl   •   Enter throw',566,720,15,soft)
 }else{
  const human=!team()&&phase==='moving'&&!active.hit&&stones.includes(active)
  box(565,614,608,73,human?'#16475b':'#142f50',12)
  label(human?(sweeping?'BRUSHING   /   + GLIDE   − CURL':'HOLD SPACE OR MOUSE TO SWEEP'):'HOLD  F  TO FAST-FORWARD',587,650,20,human?mint:white)
  if(active&&stones.includes(active)){
   const speed=Math.hypot(active.vx,active.vy)
   label((speed/114).toFixed(2)+' m/s',1151,646,21,white,'right')
   for(let i=0;i<24;i++)box(1032+i*5,664,3,7,i<speed/24?mint:'#365a76',1)
  }
  if(human){
   const coast=coastToContact(active).at(-1),hot=coastToContact(active,true).at(-1)
   const spread=Math.round(Math.hypot(hot[0]-coast[0],hot[1]-coast[1])*100/114)
   label('Sweep forecast   •   '+spread+' cm between forecast markers',566,715,16,soft)
  }else label(thrown<3?'Opening protection   •   No removals for the first three shots':'Hammer throws last   •   Only the closest team scores',566,715,16,soft)
 }
}
function drawGuide(){
 const line=coastToContact(deliver(0,plan))
 const [x,y]=line.at(-1),end={x,y}
 const contact=stones.some(s=>Math.hypot(x-s.x,y-s.y)<42)
 let foul=false
 if(contact){
  const result=predictContact(plan)
  foul=result.foul
  for(const [s,track] of result.tracks){
   if(track.length<2)continue
   path(track,"#09214088",5)
   c.setLineDash([8,5]);path(track,colors[s.team],3);c.setLineDash([])
   disk(...track.at(-1),8,colors[s.team],navy,2)
  }
 }

 path(line,'#092a5070',6)
 c.setLineDash([10,9]);path(line,'#ffffff',3);c.setLineDash([])
 const accent=foul?'#ff8787':mint
 disk(x,y,22,foul?'#ff878760':'#72ffcd60',navy,3)
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const tick=[[x+dx*19,y+dy*19],[x+dx*29,y+dy*29]]
  path(tick,navy,5)
  path(tick,accent,2)
 }
 disk(end.x,end.y,17,null,white,2)
 disk(end.x,end.y,4,navy)
 granite(deliver(0,plan))
 const type=foul?'PROTECTED':contact?(plan.weight>1100?'TAKE-OUT':'TAP'):y<118||y>528?'WIDE':end.x>1123?'LONG':end.x<426?'SHORT':distance(end)<=228?'DRAW':'GUARD'
 box(34,151,166,38,navy,8)
 label(type,117,171,17,accent,'center')
}
function brushTrail(t){
 if(trail.length<2)return
 path(trail.map(p=>[p.x,p.y]),'#ffffff9a',16)
 c.save()
 c.lineCap='round'
 const swaths=[]
 for(let i=0;i<trail.length;i++){
  const p=trail[i]
  if(!p.sweeping)continue
  if(!trail[i-1]?.sweeping)swaths.push([])
  swaths.at(-1).push([p.x,p.y])
 }
 for(const strip of swaths){
  const fade=grad(strip[0][0]-1,0,strip.at(-1)[0]+1,0,'#00a8cc21','#00adbea3','#00b5babd')
  path(strip,'#08719c26',57)
  path(strip,fade,51)
  path(strip,fade,37)
  for(let sign of [-1,1]){
   for(let i=0;i<4;i++){
    const stroke=strip.map(([x,y])=>[x,y+sign*(12+i*3)+7*Math.sin(x/16+i/3)])
    path(stroke,'#edffff9c',1.6)
   }
   strip.forEach(([x,y],i)=>{
    const h=19+17*Math.abs(Math.sin(i*31.49))
    if(i%2===0)disk(x,y+sign*h,1.1+Math.cos(i*13),white)
    if(i%29===0){
     path([[x-5,y+sign*h],[x+5,y+sign*h]],white,2)
     path([[x,y+sign*h-5],[x,y+sign*h+5]],white,2)
    }
   })
  }
  path(strip.map(([x,y])=>[x,y+18*Math.sin(x/11)]),'#deffffe0',3)
 }
 c.restore()
 path(trail.map(p=>[p.x,p.y]),'#ffffffaa',3)
 if(phase==="moving"&&!active.hit&&stones.includes(active)){
  const forecast=coastToContact(active)
  {
   const brushed=coastToContact(active,true)
   const [x,y]=brushed.at(-1),[u,v]=forecast.at(-1)
   if(Math.hypot(x-u,y-v)>16){
    c.setLineDash([3,6]);path(brushed,'#007780',4);c.setLineDash([])
    disk(x,y,19,'#63ffda60','#007780',2)
    disk(x,y,5,'#007780')
   }
  }
  path(forecast,"#ffffff99",5)
  c.setLineDash([8,7]);path(forecast,navy,2.5);c.setLineDash([])
  disk(...forecast.at(-1),19,"#77ffd660",navy,2)
 }
 if(sweeping){
  c.save()
  c.shadowColor=mint;c.shadowBlur=16
  disk(active.x,active.y,26,null,navy,5)
  disk(active.x,active.y,26,null,mint,3)
  c.restore()
  for(let j of [-1,1]){
   c.save();c.translate(active.x+49,active.y+j*(31+19*Math.sin(t/45)));c.rotate(-j*.5);c.scale(1,j*clamp(((j>0?538-active.y:active.y-109)-45)/110,.24,1))
   c.shadowColor='#06274a66';c.shadowBlur=7;c.shadowOffsetY=6
   box(-4,0,8,114,'#132b47',3);box(-2,0,2,107,'#9dc4d4')
   c.shadowColor='transparent'
   for(let k=0;k<3;k++)box(-4,60+k*6,8,3,mint)
   box(-5,85,10,31,colors[team()],3)
   for(let i=-19;i<=19;i+=2)box(i,-15,1.5,9,'#167d91')
   box(-23,-10,46,19,navy,5);box(-20,-7,40,7,mint,3)
   disk(0,2,4,'#94b5ce',navy)
   for(let i=0;i<17;i++)disk(24*Math.sin(i*74+t/90),-16-10*Math.cos(i*20+t/80),i%3*.7,white)
   c.restore()
  }
 }
}
function shotReadout(){
 if(phase!=='moving'||!active||active.hit||!stones.includes(active))return
 box(28,132,245,106,'#092444ee',10)
 label('PROJECTED COUNT',45,151,14,soft)
 for(let i=0;i<2;i++)box(37,166+34*i,227,31,i===+sweeping?'#27546e':'#102c48',6)
 for(let i=0;i<2;i++){
  const result=projectedCount(!!i)
  const color=i?mint:white,h=182+i*34
  disk(51,h,6,i?mint:null,color,2)
  label(i?'Sweep':'Glide',65,h,16,color)
  label(result,252,h,17,color,'right',900,true)
 }
}
function guideBook(){
 box(0,0,1200,750,'#02102ac9')
 box(242,90,716,574,navy,24)
 label('How to play',290,145,36,mint,'left',900,true)
 const lines=[
 'Play red against Gold for four ends. Tied matches go to extra ends.',
 'Each end starts with a guard and a back stone. Throw five each.',
 'Hammer throws last. Scoring hands the hammer to the other team.',
 'Score one for every stone touching the house closer to the button',
 'than the nearest opposing stone. A blank keeps the hammer.',
 'Click ice for a draw. Select Take-out, then click a stone to hit it.',
 'Use ↑ ↓ for aim, ← → for weight, C to reverse curl. Enter throws.',
 'Hold Space or mouse during delivery to go farther and curl less.',
 'Clear the hog line. Avoid the sides and back line. Removing any',
 'stone on the first three throws forfeits the shot and resets play.'
 ]
 lines.forEach((s,i)=>label(s,290,206+32*i+Math.floor(i/5)*18,19,white,'left',500))
 button(494,565,175,58,clubLevel?'CPU • Club':'CPU • Expert',()=>clubLevel=!clubLevel)
 button(290,565,192,58,'Restart match',()=>{help=false;newMatch()})
 button(681,565,227,58,'Back to ice',()=>help=false,mint,navy,20)
}
function render(t){
 buttons=[]
 c.drawImage(ice,0,0,1200,750)
 c.save();c.beginPath();c.rect(0,103,1200,440);c.clip()
 if(phase==="aim")drawGuide()
 else {brushTrail(t);shotReadout()}
 if(phase==='end'||phase==='final')measureEnd()
 for(const s of countHouse(stones)){
  disk(s.x,s.y,25,null,'#12345888',5)
  disk(s.x,s.y,25,null,white,3)
 }
 stones.forEach(s=>granite(s))
 burst=burst.filter(b=>t-b.t<320)
 for(const b of burst){
  const f=(t-b.t)/320
  c.save()
  c.globalAlpha=1-f
  for(let i=0;i<14;i++){
   const a=i*2.4,r=(18+i*4)*Math.sqrt(Math.max(0,f))
   disk(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,1+i%3,white)
  }
  c.restore()
  disk(b.x,b.y,Math.max(1,60*f),null,'rgba(255,255,255,'+(1-f)+')',5)
 }
 c.restore()
 header();scoreboard();controls()
 if(help){buttons=[];guideBook()}
}

function measureEnd(){
 const ranked=stones.filter(s=>distance(s)<=house+radius).sort((a,b)=>distance(a)-distance(b))
 const rows=ranked.slice(0,lastScore.length+1)
 if(!rows.length)return
 const height=62+rows.length*41,top=mid-height/2
 box(34,top,290,height,'#092444f5',14)
 label('FROM BUTTON',55,top+30,17,mint)
 label('DISTANCE',302,top+30,13,soft,'right')
 rows.forEach((s,i)=>{
  const y=top+66+41*i,scored=lastScore.includes(s)
  if(scored)box(45,y-18,268,36,'#204360',6)
  granite(rock(s.team,68,y),.66)
  label(scored?names[s.team]+'   +1':'Closest rival',94,y,17,scored?colors[s.team]:soft)
  label((distance(s)/114).toFixed(2)+' m',302,y,18,white,'right')
  if(scored){
   c.setLineDash([4,6])
   path([[tee,mid],[s.x,s.y]],navy,3)
   c.setLineDash([])
  }
 })
}
