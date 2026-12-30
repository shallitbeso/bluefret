// Each bar contains quarter- or eighth-note slots, in semitones from C3.
// null holds the preceding note. These studies transpose as one guitar position.
const studies=[
 ['引导音','每小节只弹两次。听清两个半音下行，{0} 落到 {1}，{2} 落到 {3}。',[[5,null,12,null],[11,null,5,null],[4,null,11,null]]],
 ['加入五音','在两个引导音之间加上五音。第 4 拍让声音延续，换和弦时不要停顿。',[[5,9,12,null],[11,7,5,null],[4,7,11,null]]],
 ['四音琶音','每拍弹一个音。第一个和弦从根音起，后两个从三音起。留意每个小节最后一个音怎样接到下一个小节。',[[2,5,9,12],[11,14,7,5],[4,7,11,12]]],
 ['改变方向','先下行，再上行，最后下行。前两个和弦共用 {2}，换和弦时在同一品再弹一次，听它从小三音变成降七音。',[[14,12,9,5],[5,7,11,14],[12,11,7,4]]],
 ['加入属九音','第二小节从三音下行，经过九音 {4}、五音、降七音，再落到主和弦的三音 {3}。',[[2,5,9,12],[11,9,7,5],[4,7,11,12]]],
 ['八分音符','每拍平均弹两个音。先把速度调慢，保持换弦时的节奏。最后切到「仅伴奏」，独立弹完整段。',[[2,5,9,12,14,17,14,12],[11,14,17,21,19,14,9,5],[4,7,11,12,16,12,11,12]]]
]
const studyStrings={2:1,4:2,5:2,7:2,9:3,11:3,12:3,14:4,16:4,17:4,19:5,21:5}
function makeStudy(level,key){
 let trans=key===11?-1:key
 const bars=studies[level][2].map((line,j)=>{
  const root=mod(key+[2,7,0][j]),type=[1,level>=4?7:2,0][j]
  let base=lesson({mode:1,type,root,pos:1,rootName:spell(key,['2','5','1'][j])})
  const slots=line.map(offset=>{
   if(offset===null)return null
   const s=studyStrings[offset],f=48+trans+offset-tunings[s]
   return base.point(s,f,f-trans-(s>=4?2:1))
  })
  let points=slots.filter(Boolean).filter((p,i,a)=>a.findIndex(n=>n.m===p.m)===i)
  let backing=type===7?[0,4,10,14,19].map(n=>({m:43+trans+n})):lesson({mode:0,type,root,pos:[0,1,0][j]}).points
  return {...base,points,slots,backing,study:true,range:[trans+2,trans+6]}
 })
 let targets=[bars[0].names[3],bars[1].names[1],bars[1].names[3],bars[2].names[1],bars[1].names[4]]
 return {bars,tip:studies[level][1].replace(/\{(\d)\}/g,(_,i)=>targets[i])}
}
if(typeof module!=='undefined')module.exports={makeStudy,studies}
