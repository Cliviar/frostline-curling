let stones,hammer,thrown,history,scores,phase,plan,active,backup,trail,timer,notice,help=false
let sweeping=false,held=false,fast=false,burst=[],lastScore=[]
const names=['Ember','Gold']
function newMatch(){
 hammer=0;history=[];scores=[0,0]
 startEnd()
}
function startEnd(){
 stones=[rock(hammer,965,mid),rock(1-hammer,570,mid)]
 hitMode=false;thrown=0;trail=[];lastScore=[]
 nextThrow()
}
function team(){return thrown%2?hammer:1-hammer}
function nextThrow(){
 for(const s of stones)s.hit=false
 active=null;burst=[];sweeping=false
 plan=aimAt(867,mid+56,-1)
 phase=team()?'thinking':'aim'
 timer=1.1
}
function release(){
 backup=stones.map(s=>({...s}))
 active=deliver(team(),plan)
 stones.push(active)
 trail=[];phase='moving'
 sound(125+plan.weight*.09,.16,.065,.45)
 sound(490,.035,.025,.6)
}
function protectedRemoval(board,shooter){
 return thrown<3&&board.filter(s=>s!==shooter).length<stones.length
}
function settle(){
 if(active.x<426&&!active.hit)stones=stones.filter(s=>s!==active)
 const foul=thrown<3&&stones.filter(s=>s!==active).length<backup.length
 notice=foul?'Protected stone • reset':stones.length-(+stones.includes(active))<backup.length?'Take-out!':!stones.includes(active)?'Out of play':distance(active)<45?'On the button!':active.x<685?'Guard in place':active.hit?'Contact':'Stone set'
 if(foul)stones=backup
 phase='rest';timer=.85;sweeping=false
}
function finishEnd(){
 lastScore=countHouse(stones)
 const side=lastScore[0]?.team
 const row=[0,0]
 if(lastScore.length){
  row[side]=lastScore.length
  scores[side]+=lastScore.length
 }
 history.push(row)
 phase=history.length>=4&&scores[0]!==scores[1]?'final':'end'
 sound(540,.42)
}
function step(){
 if(phase==='moving'){
  sweeping=!!((team()?shouldBrush(active,plan):held)&&(active.vx||active.vy)&&!active.hit&&stones.includes(active))
  if(stones.includes(active)&&!active.hit)trail.push({x:active.x,y:active.y,sweeping})
  if(!advance(stones,sweeping?active:null,clack))settle()
  if(active.hit||!stones.includes(active))sweeping=false
 }else if((timer-=dt)<=0){
  if(phase==='thinking'){plan=chooseComputerShot();release()}
  else if(phase==='rest'){
   if(++thrown===10)finishEnd()
   else nextThrow()
  }
 }
}
