// Additive plucked-string model. Shorter decay for the upper partials,
// with pick position and a mellow neck pickup shaping the spectrum.
let ctx,master,room,bus,tones=new Map(),frame,playing='',transport=null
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
  // Keep the fundamental in tune and stretch only the higher partials.
  let f=freq*k*Math.sqrt(1+.000013*(k*k-1))
  if(f>=sr/2)break
  let amplitude=Math.sin(k*.61)*Math.sin(k*.38)*1.8/(k**1.35)/(1+(f/2600)**2)
  amplitude*=k===1?1.45:.78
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

// Mix one dry pass. AudioBufferSourceNode repeats it on the audio thread,
// so page timers and animation frames never drive the audio clock.
function renderPass(pattern){
 const rate=ctx.sampleRate
 const frames=Math.round(rate*60*pattern.beats/prefs.bpm)
 const buffer=ctx.createBuffer(1,frames,rate),out=buffer.getChannelData(0)
 const perBeat=frames/pattern.beats
 pattern.steps.forEach((notes,i)=>{
  for(const {m,beats,gain=1,delay=0} of notes){
   const input=sample(m).getChannelData(0)
   const start=Math.round(pattern.times[i]*perBeat+delay*rate)
   const hold=Math.round(beats*perBeat)
   const end=Math.min(input.length,hold+Math.round(.2*rate),frames-start)
   const decay=Math.exp(-1/(rate*.037))
   let level=.62*gain
   for(let j=0;j<end;j++){
    if(j>=hold)level*=decay
    out[start+j]+=input[j]*level
   }
  }
 })
 // Avoid a discontinuity at the repeat boundary, even at the fastest tempo.
 const fade=Math.round(.004*rate)
 for(let i=0;i<fade;i++)out[frames-1-i]*=i/fade
 return buffer
}
function clickTrack(seconds){
 const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.round(4*seconds*rate),rate)
 const data=buffer.getChannelData(0)
 for(let i=0;i<4;i++){
  const start=Math.round(i*data.length/4)
  for(let j=0;j<.055*rate;j++){
   const time=j/rate
   data[start+j]=.24*Math.sin(2*Math.PI*(i?890:1350)*time)*Math.pow(.0001/.24,time/.055)
  }
 }
 return buffer
}
function releaseTransport(){
 cancelAnimationFrame(frame)
 if(!transport)return
 const old=transport
 transport=null
 old.source.onended=null
 old.source.stop(ctx.currentTime+.025)
 if(old.click)old.click.stop(ctx.currentTime+.025)
}
function stop(redraw=true){
 releaseTransport();playing=''
 silence()
 if(redraw){clearLight();updatePlayer()}
}
function beatAt(t,now=ctx.currentTime){
 return Math.max(-t.pattern.countIn,(now-t.origin)/t.seconds)
}
function paintBeat(){
 const t=transport
 if(!t||document.hidden)return
 const {pattern,end}=t
 const beat=beatAt(t,ctx.currentTime+.001)
 if(ctx.currentTime>=end){finishPass(t);return}
 if(beat<0){
  const n=Math.floor(beat)+pattern.countIn
  if(n!==t.last){
   $('#primary').textContent='预备 '+(n+1)+' / '+pattern.countIn
   showBeat(n); t.last=n
  }
 }else{
  const phase=beat%pattern.beats
  let step=pattern.times.length-1
  while(step>0&&pattern.times[step]>phase)step--
  if(t.last!==step||!t.started){
   if(!t.started)updatePlayer()
   t.started=true;t.last=step
   pattern.paint(step)
   showBeat(Math.floor(beat)%4)
  }
 }
 frame=requestAnimationFrame(paintBeat)
}
function finishPass(t){
 if(transport!==t)return
 if(!t.loop)t.pattern.paint(t.pattern.steps.length-1)
 stop()
}
function playPass(pattern){
 const previous=transport
 const buffer=previous&&previous.bpm===prefs.bpm?previous.source.buffer:renderPass(pattern)
 const seconds=buffer.duration/pattern.beats
 const clickBuffer=prefs.metro?clickTrack(seconds):null
 // When tempo or loop changes, continue at the same musical position.
 const now=ctx.currentTime
 const beat=previous?beatAt(previous,now):-pattern.countIn
 if(previous&&now>=previous.end){finishPass(previous);return}
 if(previous){releaseTransport();silence();sound()}
 const start=now+(previous ? .008 : .055)
 const origin=start-beat*seconds,when=Math.max(start,origin)
 const offset=(Math.max(0,beat)%pattern.beats)*seconds
 const source=ctx.createBufferSource()
 source.buffer=buffer;source.loop=prefs.loop;source.connect(bus)
 const end=prefs.loop?Infinity:when+buffer.duration-offset
 const t=transport={source,pattern,seconds,origin,end,bpm:prefs.bpm,loop:prefs.loop}
 source.onended=()=>finishPass(t)
 for(let i=Math.ceil(beat);i<0;i++)tick(origin+i*seconds,i===-pattern.countIn)
 source.start(when,offset)
 if(clickBuffer){
  // Keep four-beat accents independent of odd-length arpeggios.
  const click=t.click=ctx.createBufferSource()
  click.buffer=clickBuffer;click.loop=true;click.connect(bus)
  click.start(when,(Math.max(0,beat)%4)*clickBuffer.duration/4)
  if(Number.isFinite(end))click.stop(end)
 }
 paintBeat()
}
function refreshTransport(){
 if(transport)playPass(transport.pattern)
}
function syncVisuals(){
 cancelAnimationFrame(frame)
 if(!transport||document.hidden)return
 if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume()
 transport.last=null
 paintBeat()
}
document.addEventListener('visibilitychange',syncVisuals)
function beatGrid(length,unit,swing=false){
 return Array.from({length},(_,i)=>swing&&unit===.5&&i%2 ? Math.floor(i/2)+2/3 : i*unit)
}
function startPattern(kind,steps,unit,paint,countIn=0,swing=false){
 stop();sound();playing=kind;updatePlayer()
 playPass({steps,times:beatGrid(steps.length,unit,swing),paint,countIn,beats:steps.length*unit})
}
function run(kind){
 if(playing===kind){stop();return}
 const prog=page===1,block=prog?progression():[current()],split=kind==='split'
 const direction=directions[mode]
 let line=block[0].points
 if(split&&direction===1)line=line.slice().reverse()
 if(split&&direction===2)line=line.concat(line.slice(0,-1).reverse())
 const steps=split?line.map(p=>[{m:p.m,beats:.94}]):
  block.flatMap(item=>[item.points.map((p,i)=>({m:p.m,beats:3.86,gain:.63,delay:i*.018})),[],[],[]])
 startPattern(kind,steps,1,j=>{
  const part=split?0:Math.floor(j/4)
  if(prog&&activeBar!==part){activeBar=part;refreshBoard()}
  light(split?[line[j]]:block[part].points)
 })
}
