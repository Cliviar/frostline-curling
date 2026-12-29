// Fixed steps in sheet coordinates. Weight is unimpeded stopping distance.
const dt=1/180, drag=135, radius=21, tee=895, mid=323, house=207
const distance=s=>Math.hypot(s.x-tee,s.y-mid)
function rock(team,x,y){
 return {team,x,y,vx:0,vy:0,angle:team?.45:-.55,spin:0,heat:0}
}
function deliver(team,{weight,line,turn}){
 const speed=Math.sqrt(2*drag*weight)
 return {...rock(team,57,mid),vx:speed*Math.cos(line),vy:speed*Math.sin(line),spin:turn}
}
function slideAndCurl(s,swept){
 const v=Math.hypot(s.vx,s.vy)
 if(!v){s.heat=s.spin=0;return}
 // The warmed running surface persists briefly after the brushes lift.
 s.heat+=((swept?1:0)-s.heat)*dt/(swept?.105:.16)
 const next=Math.max(0,v-drag*dt*(1-.16*s.heat))
 // Rotation deflects the velocity most as the running band slows.
 const heading=Math.atan2(s.vy,s.vx)+s.spin*dt*98/(v+95)*(1-.59*s.heat)
 // Integrate the arc at its midpoint, including the partial final tick.
 const a=(Math.atan2(s.vy,s.vx)+heading)/2
 const travel=(v+next)*.5*Math.min(dt,v/(drag*(1-.16*s.heat)))
 s.vx=next*Math.cos(heading)
 s.vy=next*Math.sin(heading)
 s.x+=travel*Math.cos(a)
 s.y+=travel*Math.sin(a)
 if(!next)s.spin=0
 s.angle+=s.spin*dt*Math.sqrt(v)*.13
}
function resolveContact(a,b,impact){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
 if(d>=2*radius||!d)return
 // Recover the normal at first touch before separating the overlapping pair.
 const u=a.vx-b.vx,v=a.vy-b.vy,closing=dx*u+dy*v
 const gap=4*radius*radius-d*d
 const back=closing>0?Math.min(dt,gap/(closing+Math.sqrt(closing*closing+gap*(u*u+v*v)))):0
 const length=Math.hypot(dx+back*u,dy+back*v)
 const x=(dx+back*u)/length,y=(dy+back*v)/length,p=Math.max(0,2*radius-length)/2
 // Rewind to impact and replay the remaining fraction with exit velocities.
 for(const s of [a,b]){s.x-=back*s.vx;s.y-=back*s.vy}
 a.x-=p*x;a.y-=p*y;b.x+=p*x;b.y+=p*y
 // Softer taps lose a little more speed than firm take-outs.
 const approach=u*x+v*y
 const impulse=(.97-.045*Math.exp(-approach/75))*approach
 if(impulse<=0)return
 a.vx-=impulse*x;a.vy-=impulse*y
 b.vx+=impulse*x;b.vy+=impulse*y
 // Tangential friction couples glancing hits to both handles.
 const slip=(a.vy-b.vy)*x-(a.vx-b.vx)*y+(a.spin+b.spin)*32
 const grip=Math.max(-impulse*.035,Math.min(impulse*.035,slip/6))
 a.vx+=grip*y;a.vy-=grip*x
 b.vx-=grip*y;b.vy+=grip*x
 a.spin-=grip/16;b.spin-=grip/16
 for(const s of [a,b]){s.x+=back*s.vx;s.y+=back*s.vy}
 // A redirected stone leaves the brushed lane.
 a.heat=b.heat=0
 a.hit=b.hit=true
 if(impact&&impulse>10)impact(a,b,impulse)
}
function advance(list,sweeper,impact){
 for(const s of list)if(s.vx||s.vy)slideAndCurl(s,s===sweeper)
 for(let i=0;i<list.length;i++)
  for(let j=i+1;j<list.length;j++){
   const a=list[i],b=list[j]
   if(Math.abs(a.x-b.x)<2*radius&&Math.abs(a.y-b.y)<2*radius)resolveContact(a,b,impact)
  }
 for(let i=list.length-1;i>=0;i--){
  const {x,y}=list[i]
  if(x>1123||x<17||y<118||y>528)list.splice(i,1)
 }
 return list.some(s=>s.vx||s.vy)
}
function countHouse(list){
 const sorted=list.filter(s=>distance(s)<=house+radius).sort((a,b)=>distance(a)-distance(b))
 const side=sorted[0]?.team
 const limit=distance(sorted.find(s=>s.team!==side)||{x:Infinity,y:0})
 return sorted.filter(s=>distance(s)<limit)
}
