let clubLevel=true
// Evaluate the same collisions, out-of-play lines and protection as live play.
function simulateDelivery(initial,plan,side){
 const shooter=deliver(side,plan),board=[...initial.map(s=>({...s})),shooter]
 while(advance(board,shouldBrush(shooter,plan)?shooter:null)){}
 if(shooter.x<426&&!shooter.hit&&board.includes(shooter))board.splice(board.indexOf(shooter),1)
 return {board,shooter}
}
function evaluateDelivery(plan){
 const {board,shooter}=simulateDelivery(stones,plan,1)
 if(protectedRemoval(board,shooter))return -Infinity
 const scoring=countHouse(board)
 const points=(scoring[0]?.team?1:-1)*scoring.length
 const margin=scores[1]-scores[0]+points
 if(thrown===9){
  if(history.length>=3)return Math.sign(margin)*30+points
  return points*4+(points===0?(scores[1]>=scores[0]?3:1):0)
 }
 let value=points*(thrown===8?3:1.35)
 for(const s of board){
  if(distance(s)>house+radius){
   // Prefer a centre guard when stealing, corner cover with last rock.
   if(s.team&&s.x<680&&thrown<5){
    const lane=hammer===1?105:0
    value+=.85*Math.exp(-Math.abs(Math.abs(s.y-mid)-lane)/60)
   }
   continue
  }
  const covered=board.some(g=>g.x<s.x-65&&Math.abs(g.y-s.y)<34)
  value+=(s.team?1:-1)*(.35+1-distance(s)/235+(covered?.85:0))
 }
 return value
}
// Test whether a draw or a nose hit can reverse a promising position.
function bestEmberReply(plan){
 const {board}=simulateDelivery(stones,plan,1)
 const leader=countHouse(board)[0]
 let worst=Infinity
 for(const turn of [-1,1]){
  const replies=[aimAt(tee,mid,turn),aimAt(tee-36,mid+turn*37,turn)]
  if(leader?.team&&thrown>=2)replies.push(aimAt(leader.x,leader.y,turn,true))
  if(thrown===8){
   for(const s of board)if(s.team&&distance(s)<230){
    for(const offset of [-18,18])replies.push(aimAt(s.x,s.y+offset,turn,true))
   }
  }
  for(const reply of replies){
   const result=simulateDelivery(board,reply,0)
   if(thrown<2&&result.board.filter(s=>s!==result.shooter).length<board.length)continue
   const list=countHouse(result.board)
   const swing=(list[0]?.team?1:-1)*list.length
   worst=Math.min(worst,swing)
  }
 }
 return Number.isFinite(worst)?worst:0
}
// Strike the near stone off centre to drive it through a second target.
function bankTargets(targets){
 for(const front of stones){
  const behind=stones.filter(s=>!s.team&&s.x>front.x+35)
  if(front.team&&front.x<tee-80)behind.push({x:tee,y:mid})
  for(const goal of behind){
   const dx=goal.x-front.x,dy=goal.y-front.y,d=Math.hypot(dx,dy)
   if(dx/d<.61)continue
   const x=front.x-42*dx/d,y=front.y-42*dy/d
   targets.push([x,y,true])
   if(front.team)targets.push([x,y,false,d*1.08*(d/dx)**2])
  }
 }
}
function chooseComputerShot(){
 const targets=[[tee,mid],[843,270],[843,376],[777,mid],[911,367],[911,279]]
 for(const s of stones){
  if(s.team&&distance(s)<190){
   targets.push([626,s.y])
   // Freeze against backing and spread counters out of double-hit range.
   targets.push([s.x-43,s.y],[tee,mid+(s.y>mid?-93:93)])
  }
  if(s.x<680)targets.push([825,s.y])
  if(!s.team&&s.x>650){
   targets.push([s.x-42,s.y],[s.x+50,s.y])
   if(thrown>=3)for(const dy of [-13,0,13])targets.push([s.x,s.y+dy,true])
  }
 }
 // Promote a friendly guard or clear an opposing block.
 if(thrown>=3)for(const s of stones){
  if(s.x>=690)continue
  targets.push([s.x,s.y,true])
  if(s.team)targets.push([tee,s.y])
 }
 targets.push([610,mid],[615,218],[615,428])
 if(!clubLevel&&thrown>=3)bankTargets(targets)
 const candidates=[]
 for(const [x,y,hit,extra] of targets)for(const turn of [-1,1]){
  const plan=aimAt(x,y,turn,hit)
  if(extra){
   plan.weight=Math.min(1500,plan.weight+extra)
   for(let pass=0;pass<2;pass++){
    const end=traceShot(plan,x).at(-1)
    plan.line+=(y-end.y)/(x-57)
   }
  }
  const center=evaluateDelivery(plan)
  if(!Number.isFinite(center))continue
  let value=center*2
  for(const sign of [-1,1]){
   value+=evaluateDelivery({...plan,line:plan.line+sign*.014,weight:plan.weight-sign*12})
   if(!clubLevel)value+=evaluateDelivery({...plan,line:plan.line+sign*.019,weight:plan.weight+sign*17})
  }
  value+=Math.random()*.35
  if(Number.isFinite(value))candidates.push({value,plan})
 }
 const shortlist=candidates.sort((a,b)=>b.value-a.value).slice(0,8)
 if(!clubLevel&&thrown<9){
  for(const option of shortlist){
   const reply=bestEmberReply(option.plan)
   const preserveLead=history.length>=3&&scores[1]>scores[0]
   const finalReply=history.length>=3&&thrown===8
   option.value+=reply*(thrown===8?18:preserveLead?6:3)
   if(finalReply)option.value+=100*Math.sign(scores[1]-scores[0]+reply)
  }
 }
 const choice=shortlist.sort((a,b)=>b.value-a.value)[0]?.plan??aimAt(600,245,1)
 const intended={...choice}
 choice.line+=(Math.random()-.5)*(clubLevel?.083:.047)
 choice.weight+=(Math.random()-.5)*(clubLevel?68:40)
 return correctDelivery(choice,intended)
}

// Compare short sweeping intervals against the intended result after all rolls.
function shouldBrush(s,shot){
 return !s.hit&&s.x>=shot.begin&&s.x<shot.stop
}
function correctDelivery(actual,intended){
 const ideal=simulateDelivery(stones,intended,1).shooter
 let best=actual,high=-Infinity
 for(const [begin,stop] of [[0,0],[385,510],[520,740],[250,620],[580,950]]){
  const option={...actual,begin,stop}
  const {shooter,board}=simulateDelivery(stones,option,1)
  if(protectedRemoval(board,shooter))continue
  const error=Math.hypot(shooter.x-ideal.x,shooter.y-ideal.y)
  const merit=evaluateDelivery(option)-Math.min(error,100)*.013
  if(merit>high){high=merit;best=option}
 }
 return best
}
