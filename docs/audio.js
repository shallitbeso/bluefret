// Additive plucked-string model. Shorter decay for the upper partials,
// with pick position and a mellow neck pickup shaping the spectrum.
let ctx,master,room,bus,tones=new Map(),timer,frame,playing='',beat=0,actions=[],stopAt=Infinity
function sound(){
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  master=ctx.createGain()
  let limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-12;limiter.ratio.value=4;limiter.attack.value=.004
  master.connect(limiter).connect(ctx.destination)
  room=ctx.createConvolver()
  let ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.42),ctx.sampleRate)
  for(let c=0;c<2;c++){
   let a=ir.getChannelData(c)
   for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4)
  }
  room.buffer=ir
  let wet=ctx.createGain();wet.gain.value=.085;room.connect(wet).connect(master)
 }
 if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume()
 master.gain.value=prefs.volume/100
 if(!bus){bus=ctx.createGain();bus.connect(master);bus.connect(room)}
 return ctx
}
function sample(m){
 if(tones.has(m))return tones.get(m)
 let sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.round(sr*3.9),sr),a=b.getChannelData(0)
 let freq=440*2**((m-69)/12)
 for(let k=1;k<=16;k++){
  let f=freq*k*Math.sqrt(1+.000013*k*k)
  let amplitude=Math.sin(k*.61)*Math.sin(k*.38)*1.8/(k**1.35)/(1+(f/2600)**2)
  let w=2*Math.PI*f/sr,decay=Math.exp(-(1.03+.235*k+.00042*f)/sr)
  let y=0,prev=-Math.sin(w)*amplitude,coef=2*Math.cos(w)*decay
  for(let i=0;i<a.length;i++){a[i]+=y;let x=coef*y-prev*decay*decay;prev=y;y=x}
 }
 let n=0
 for(let i=0;i<a.length;i++){
  let t=i/sr
  n=.81*n+.19*(Math.random()*2-1)
  a[i]=(a[i]+n*.16*Math.exp(-t*85))*Math.min(1,t*420)*Math.min(1,(a.length-i)/300)
 }
 if(tones.size>40)tones.delete(tones.keys().next().value)
 tones.set(m,b)
 return b
}
function pluck(m,when,len=2.8,level=1){
 let src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=sample(m);src.connect(g).connect(bus)
 g.gain.setValueAtTime(.62*level,when)
 g.gain.setTargetAtTime(.0001,when+len,.037)
 src.start(when);src.stop(when+len+.2)
}
function strum(points,when,len=2.9){
 points.forEach((p,i)=>pluck(p.m,when+i*.018,len,.63))
}
function tick(when,accent){
 let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=accent?1350:890
 g.gain.setValueAtTime(.24,when);g.gain.exponentialRampToValueAtTime(.0001,when+.055)
 o.connect(g).connect(bus);o.start(when);o.stop(when+.06)
}
function silence(){
 if(bus){let old=bus;old.gain.setTargetAtTime(0,ctx.currentTime,.009);setTimeout(()=>old.disconnect(),100);bus=null}
}
function stop(redraw=true){
 clearInterval(timer);cancelAnimationFrame(frame);playing='';actions=[];stopAt=Infinity
 silence()
 if(redraw){clearLight();updatePlayer()}
}
function run(kind){
 if(playing===kind){stop();return}
 stop();sound();playing=kind;updatePlayer()
 let next=ctx.currentTime+.06,index=0
 const prog=page===1,block=prog?progression():[current()],split=kind==='split'
 let line=block[0].points
 if(split&&direction===1)line=line.slice().reverse()
 if(split&&direction===2)line=line.concat(line.slice(0,-1).reverse())
 let count=split?line.length:4*block.length
 function schedule(){
  while(next<ctx.currentTime+.13&&next<stopAt){
   let dur=60/prefs.bpm,t=next,j=index%count,b=j%4,part=split?0:Math.floor(j/4)
   let item=block[part]
   if(prefs.metro)tick(t,index%4===0)
   if(split)pluck(line[j].m,t,dur*.94)
   else if(!b)strum(item.points,t,dur*3.86)
   actions.push([t,()=>{
    if(prog&&activeBar!==part){activeBar=part;refreshBoard()}
    showBeat(indexForLight)
    if(split||!b)light(split?[line[j]]:item.points)
   }])
   const indexForLight=index%4
   next+=dur;index++
   if(!prefs.loop&&index%count===0)stopAt=next
  }
 }
 startClock(schedule)
}
function startClock(schedule){
 function draw(){
  while(actions.length&&actions[0][0]<=ctx.currentTime+.012)actions.shift()[1]()
  if(ctx.currentTime>=stopAt){stop();return}
  frame=requestAnimationFrame(draw)
 }
 schedule();timer=setInterval(schedule,30);draw()
}
