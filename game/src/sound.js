let brush,rasp,audio,filter,pan,noise,muted=false
function unlock(){
 if(audio){if(audio.state==='suspended')audio.resume();return}
 audio=new AudioContext()
 const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const source=audio.createBufferSource()
 filter=audio.createBiquadFilter()
 noise=audio.createGain();noise.gain.value=0
 filter.type='bandpass';filter.frequency.value=1800
 source.buffer=buffer;source.loop=true
 pan=audio.createStereoPanner()
 source.connect(filter).connect(noise).connect(pan).connect(audio.destination);source.start()
 brush=audio.createGain();brush.gain.value=0
 rasp=audio.createBiquadFilter();rasp.type='bandpass';rasp.Q.value=1.8
 source.connect(rasp).connect(brush).connect(pan)
 rumble=runningBand(source)
}
function sound(freq,duration,volume=.09,bend=.74){
 if(!audio||muted)return
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=freq
 osc.frequency.exponentialRampToValueAtTime(freq*bend,t+duration)
 gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+duration)
}
function clack(a,b,v){
 const force=Math.min(1,v/320)
 graniteCrack(a.x,force)
 stoneRing((a.x+b.x)/2,force)
 burst.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,t:performance.now()})
}
function iceSound(t){
 if(!audio)return
 let speed=0,center=0,total=0
 for(const s of stones){
  const v=Math.hypot(s.vx,s.vy)
  speed=Math.max(speed,v/500)
  center+=s.x*v
  total+=v
 }
 rumble(speed)
 const stroke=Math.abs(Math.cos(t/45))
 brush.gain.setTargetAtTime(sweeping&&!muted&&!help?.025+.19*stroke**2:0,audio.currentTime,.012)
 rasp.frequency.setTargetAtTime(1350+2200*stroke,audio.currentTime,.015)
 const level=muted||help||phase!=="moving"?0:.088*Math.sqrt(speed)*(1-.24*(active?.heat||0))*(.92+.08*Math.sin(t/19))
 filter.frequency.setTargetAtTime(530+980*speed,audio.currentTime,.03)
 pan.pan.setTargetAtTime(((total?center/total:600)-600)/950,audio.currentTime,.06)
 noise.gain.setTargetAtTime(level,audio.currentTime,.025)
}
function graniteCrack(x,force){
 if(!audio||muted)return
 const t=audio.currentTime,src=audio.createBufferSource()
 const env=audio.createGain(),position=audio.createStereoPanner()
 const data=audio.createBuffer(1,Math.ceil(audio.sampleRate*.045),audio.sampleRate)
 const samples=data.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 src.buffer=data
 position.pan.value=(x-600)/850
 env.gain.setValueAtTime(.32*force,t)
 env.gain.exponentialRampToValueAtTime(.0001,t+.039)
 src.connect(env).connect(position).connect(audio.destination)
 // A short, muffled reflection from the boards.
 const echo=audio.createDelay(),wall=audio.createBiquadFilter(),tail=audio.createGain()
 echo.delayTime.value=.055+.02*position.pan.value
 wall.frequency.value=1850
 tail.gain.value=.24
 position.connect(echo).connect(wall).connect(tail).connect(audio.destination)
 src.start()
}

// Inharmonic resonances share the collision's position and decay independently.
function stoneRing(x,force){
 if(!audio||muted)return
 const t=audio.currentTime,position=audio.createStereoPanner()
 position.pan.value=(x-600)/850
 position.connect(audio.destination)
 for(const [hz,decay,level] of [[208,.21,.18],[705,.14,.15],[1563,.08,.08],[2780,.05,.05]]){
  const tone=audio.createOscillator(),env=audio.createGain()
  tone.frequency.value=hz*(.986+.028*Math.random())
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(level*force,t+.002)
  env.gain.exponentialRampToValueAtTime(.00001,t+decay)
  tone.connect(env).connect(position)
  tone.start(t);tone.stop(t+decay)
 }
}

// Low running-band rumble with a pulse tied to handle rotation.
function runningBand(source){
 const low=audio.createBiquadFilter(),level=audio.createGain()
 low.type='bandpass'
 low.Q.value=2.7
 level.gain.value=0
 source.connect(low).connect(level).connect(pan)
 return speed=>{
  const t=audio.currentTime
  const texture=.84+.16*Math.cos((active?.angle||0)*7)
  low.frequency.setTargetAtTime(115+190*speed,t,.045)
  level.gain.setTargetAtTime(muted||help?0:.24*texture*Math.sqrt(speed),t,.03)
 }
}
let rumble
