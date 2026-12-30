const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const audio=fs.readFileSync(path.join(__dirname,'../docs/audio.js'),'utf8')

function environment(){
  let raf,visibility
  const events=[]
  const ctx={
    sampleRate:24000,currentTime:0,state:'running',
    createBuffer(c,n,sr){
      const data=new Float32Array(n)
      return {duration:n/sr,getChannelData:()=>data}
    },
    createBufferSource(){
      return {connect(){},start(...args){events.push(args)},stop(){}}
    }
  }
  const doc={hidden:false,addEventListener(type,f){if(type==='visibilitychange')visibility=f}}
  const player=vm.runInNewContext(audio+`
   ctx=clock
   ;({beatGrid,renderPass,playPass,beatAt,get transport(){return transport}})
  `,{
    clock:ctx,document:doc,prefs:{bpm:80,loop:true,metro:false},
    cancelAnimationFrame(){raf=null},requestAnimationFrame(f){raf=f;return 1},
    updatePlayer(){},showBeat(){}
  })
  return {player,ctx,events,frame:()=>raf?.(),visible(on){doc.hidden=!on;visibility()}}
}

test('Swing audio and highlights share a 2:1 grid, with straight eighths available',()=>{
  const {player,ctx}=environment()
  for(const swing of [true,false]){
    const times=player.beatGrid(32,.5,swing)
    const steps=times.map((_,i)=>i%2?[{m:60,beats:.25}]:[])
    const pass=player.renderPass({times,steps,beats:16})
    assert.equal(pass.duration,12)
    const data=pass.getChannelData(0)
    for(let beat=0;beat<16;beat++){
      assert.equal(times[beat*2],beat)
      const start=Math.round((beat+(swing?2/3:1/2))*.75*ctx.sampleRate)
      assert.ok(data.slice(start-100,start).every(n=>n===0))
      assert.ok(data.slice(start,start+100).some(n=>Math.abs(n)>.001))
    }
  }
})

test('No background animation is needed to stay in the loop or recover the current step',()=>{
  const {player,ctx,events,frame,visible}=environment()
  const seen=[]
  const times=player.beatGrid(32,.5,true)
  player.playPass({times,steps:times.map(()=>[{m:60,beats:.2}]),beats:16,countIn:0,paint:i=>seen.push(i)})
  const t=player.transport
  assert.equal(t.source.loop,true)
  visible(false)
  ctx.currentTime=t.origin+120.45
  frame()
  assert.equal(seen.length,1)
  visible(true)
  assert.equal(seen.at(-1),0)
  ctx.currentTime=t.origin+120.51
  frame()
  assert.equal(seen.at(-1),1)
  visible(false)
  ctx.currentTime=t.origin+1200+10
  visible(true)
  assert.equal(seen.at(-1),26)
  assert.equal(events.length,1)
})
