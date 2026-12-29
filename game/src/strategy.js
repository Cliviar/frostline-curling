const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function traceShot(plan,until=Infinity){
 const stone=deliver(0,plan),path=[]
 for(let i=0;i<1000;i++){
  slideAndCurl(stone,false)
  if(i%4===0)path.push({...stone})
  if(stone.x>=until||!stone.vx||stone.x>1130)break
 }
 path.push(stone)
 return path
}
function aimAt(x,y,turn,hit=false){
 let weight=hit?clamp(x+340,975,1500):clamp(Math.hypot(x-57,y-mid)+4,410,1100)
 let line=Math.atan2(y-mid,x-57)
 for(let i=0;i<4;i++){
  const end=traceShot({weight,line,turn},hit?x:Infinity).at(-1)
  if(!hit)weight=clamp(weight+Math.hypot(x-57,y-mid)-Math.hypot(end.x-57,end.y-mid),410,1150)
  line=clamp(line+(y-end.y)/Math.max(400,x-57),-.51,.51)
 }
 return {weight,line,turn}
}
function predictContact(plan){
 const shot=deliver(0,plan),board=[...stones.map(s=>({...s})),shot]
 const tracks=new Map(board.map(s=>[s,[]]))
 for(let i=0;i<1200;i++){
  const moving=advance(board)
  for(const s of board)if(s.hit&&i%3===0&&(s.vx||s.vy))tracks.get(s).push([s.x,s.y])
  if(!moving)break
 }
 return {tracks,foul:protectedRemoval(board,shot)}
}

// Recompute from actual velocity after each interval of brushing.
function coastToContact(stone,brush=false){
 const s={...stone},points=[[s.x,s.y]]
 while(s.vx||s.vy){
  slideAndCurl(s,brush)
  points.push([s.x,s.y])
  if(s.x>1123||s.y<118||s.y>528||stones.some(o=>o!==stone&&Math.hypot(o.x-s.x,o.y-s.y)<42))break
 }
 return points
}

// Compare the actual scoring consequences of lifting the brooms or continuing.
function projectedCount(brush){
 const shot={...active}
 const board=stones.map(s=>s===active?shot:{...s})
 while(advance(board,brush&&!shot.hit?shot:null)){}
 if(thrown<3&&board.filter(s=>s!==shot).length<backup.length)return 'RESET'
 const list=countHouse(board)
 return list.length?names[list[0].team].toUpperCase()+' +'+list.length:'BLANK'
}
