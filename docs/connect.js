// Each bar contains quarter- or eighth-note slots, in semitones from C3.
// null holds the preceding note. Every position keeps the complete line in one register.
const studies=[
 ['引导音','每小节只弹两次。听清两个半音下行，{0} 落到 {1}，{2} 落到 {3}。',[[5,null,12,null],[11,null,5,null],[4,null,11,null]]],
 ['加入五音','在两个引导音之间加上五音。第 4 拍让声音延续，换和弦时不要停顿。',[[5,9,12,null],[11,7,5,null],[4,7,11,null]]],
 ['四音琶音','每拍弹一个音。第一个和弦从根音起，接下来的和弦从三音起。留意每个小节最后一个音怎样接到下一个小节。',[[2,5,9,12],[11,14,7,5],[4,7,11,12]]],
 ['改变方向','每次换和弦都改变方向。前两个和弦共用 {2}，换和弦时在同一品再弹一次，听它从小三音变成降七音。',[[14,12,9,5],[5,7,11,14],[12,11,7,4]]],
 ['加入属九音','第二小节从三音下行，经过九音 {4}、五音、降七音，再落到主和弦的三音 {3}。',[[2,5,9,12],[11,9,7,5],[4,7,11,12]]],
 ['八分音符','把每拍分成三等份，弹第一份和第三份。后一个音稍微加重，接向下一拍。',[[2,5,9,12,14,17,14,12],[11,14,17,21,19,14,9,5],[4,7,11,12,16,12,11,12]]]
]
function studyPositions(key){
 // Keep each of the five movable shapes within the first 16 frets.
 return Array.from({length:5},(_,id)=>{
  const raw=2+id*2+(key===11?-1:key)
  const start=mod(raw-1)+1
  return {id,start,end:start+4,trans:start-2-id*2}
 }).sort((a,b)=>a.start-b.start)
}
// Turnarounds use either the diatonic vi7 or the secondary dominant V7/ii.
function makeStudy(level,key,position=0,ending=0){
 const lines=studies[level][2].slice()
 if(ending!==2){
  const third=ending===1?13:12
  const returns=[
   [third,null,7,null], [third,7,4,null], [third,9,7,4],
   [4,7,9,third], [third,9,7,4], [third,16,19,16,third,9,7,4]
  ]
  lines.push(returns[level])
 }
 const {start,end,trans}=studyPositions(key).find(pos=>pos.id===position)
 // Keep the same fingering for repeated notes across chord boundaries.
 const pitches=new Map()
 for(const offset of new Set(lines.flat())){
  if(offset===null)continue
  const midi=48+trans+offset
  const choices=tunings.map((open,s)=>({s,f:midi-open})).filter(n=>n.f>=start&&n.f<=end)
  const note=choices.find(n=>n.f!==end)||choices[0]
  pitches.set(offset,note)
 }
 for(const p of pitches.values()){
  const index=[...pitches.values()].some(n=>n.s===p.s&&n.f===end)?start+1:start
  p.finger=Math.max(1,p.f-index+1)
 }
 const bars=lines.map((line,j)=>{
  const root=mod(key+[2,7,0,9][j]),type=[1,level>=4?7:2,0,ending===1?2:1][j]
  let base=lesson({mode:1,type,root,pos:1,rootName:spell(key,['2','5','1','6'][j])})
  const slots=line.map(offset=>{
   if(offset===null)return null
   const {s,f,finger}=pitches.get(offset)
   return base.point(s,f,finger)
  })
  let points=slots.filter(Boolean).filter((p,i,a)=>a.findIndex(n=>n.m===p.m)===i)
  let backing=type===7?[0,4,10,14,19].map(n=>({m:43+(key===11?-1:key)+n})):lesson({mode:0,type,root,pos:[0,1,0,1][j]}).points
  return {...base,points,slots,backing,study:true,range:[start,end]}
 })
 let targets=[bars[0].names[3],bars[1].names[1],bars[1].names[3],bars[2].names[1],bars[1].names[4]]
 const exit=bars.at(-1).slots.filter(Boolean).at(-1),entry=bars[0].slots[0]
 const link='从 '+bars.at(-1).title+' 的 '+exit.name+' 接回 '+bars[0].title+' 的 '+entry.name+'。'
 return {bars,link,tip:studies[level][1].replace(/\{(\d)\}/g,(_,i)=>targets[i])}
}
if(typeof module!=='undefined')module.exports={makeStudy,studies}
