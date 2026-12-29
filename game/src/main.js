paintSheet()
newMatch()
let previous=performance.now(),accumulator=0
function frame(now){
 if(!help){
  accumulator+=Math.min(.1,(now-previous)/1000)*(fast?5:1)
  while(accumulator>=dt){step();accumulator-=dt}
 }
 previous=now
 iceSound(now)
 render(now)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
