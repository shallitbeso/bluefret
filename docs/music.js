const tunings=[40,45,50,55,59,64], roots=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const mod=x=>(x%12+12)%12
// Intervals are spelled diatonically. Positions run from the sixth to the first string.
// Each grip contains offsets from the root fret followed by the left-hand fingers.
const chords=[
 ['大七和弦','maj7','1 3 5 7',[[0,2,1,2,null,'1324'],[0,null,1,1,0,null,'1231'],[0,2,2,2,'1333']],'大七度离高八度的根音只差半音。先弹七音，再弹高八度的根音，听听旋律如何落稳。'],
 ['小七和弦','m7','1 ♭3 5 ♭7',[[0,2,0,1,null,'1312'],[0,null,0,0,0,null,'2333'],[0,2,1,1,'1423']],'小三度决定了小调色彩。把它和同根音的属七和弦交替弹奏，只移动三音。'],
 ['属七和弦','7','1 3 5 ♭7',[[0,2,0,2,null,'1314'],[0,null,0,1,0,null,'1121'],[0,2,1,2,'1324']],'三音和降七音相隔三全音。弹完属七和弦，再弹根音高纯四度的大七和弦，听张力如何消解。'],
 ['半减七和弦','m7♭5','1 ♭3 ♭5 ♭7',[[0,1,0,1,null,'1213'],[0,null,0,0,-1,null,'2341'],[0,1,1,1,'1222']],'从小七和弦出发，把五音降低半音。半减七常用作小调 ii–V–i 里的第一个和弦。'],
 ['减七和弦','dim7','1 ♭3 ♭5 𝄫7',[[0,1,-1,1,null,'2314'],[0,null,-1,0,-1,null,'3142'],[0,1,0,1,'1324']],'四个音依次相隔小三度。把整个指型平移三品，听相同的四个音怎样重新排列。'],
 ['大六和弦','6','1 3 5 6',[[0,2,-1,2,null,'2314'],[0,null,-1,1,0,null,'2143'],[0,2,0,2,'1314']],'用六音代替大七音，试着把大六和弦放在一段大调进行的结尾。'],
 ['小六和弦','m6','1 ♭3 5 6',[[0,2,-1,1,null,'2413'],[0,null,-1,0,0,null,'2133'],[0,2,0,1,'1312']],'小三度与大六度构成三全音。试着在小调乐句的结尾停在这个和弦上。']
]
const arpeggios=[...chords,['属九和弦','9','1 3 5 ♭7 9','在属七琶音的基础上加入大九度。']]
const dropStrings=['6–3 弦','5–2 弦','4–1 弦'],inversions=['原位','第一转位','第二转位','第三转位']
// Closed voices [a,b,c,d] become [c-12,a,b,d]. For bass i, the
// low-to-high degree indices are i, i+2, i+3, i+1 (modulo four).
function dropTwo(pos,pcs,point){
 const start=Math.floor((pos-3)/4),bass=(pos-3)%4
 const order=[0,2,3,1].map(d=>(d+bass)%4)
 let midi=tunings[start]+mod(pcs[bass]-tunings[start])
 const frets=order.map((i,j)=>{
  if(j)midi+=mod(pcs[i]-pcs[order[j-1]])
  return midi-tunings[start+j]
 })
 if(Math.min(...frets)<0)for(let j=0;j<4;j++)frets[j]+=12
 // A barre must never cross a lower fretted note or an open string.
 const fingers=[0,0,0,0]
 let next=0
 for(const f of [...new Set(frets)].filter(Boolean).sort((a,b)=>a-b)){
  let finger=0
  frets.forEach((n,j)=>{
   if(n<f)finger=0
   if(n===f){if(!finger)finger=++next;fingers[j]=finger}
  })
 }
 return frets.map((f,j)=>point(start+j,f,fingers[j]))
}
const scales=[
 ['大调音阶','Ionian','1 2 3 4 5 6 7','在大七和弦上练习。把第 1、3、5、7 级放在强拍，其余音用来衔接。'],
 ['多利亚调式','Dorian','1 2 ♭3 4 5 6 ♭7','适合小七和弦。先弹小七琶音，再加上大六度，感受多利亚调式的亮色。'],
 ['混合利底亚调式','Mixolydian','1 2 3 4 5 6 ♭7','适合属七和弦。先弹三音和降七音，再用相邻音阶音引向这两个音。'],
 ['利底亚调式','Lydian','1 2 3 ♯4 5 6 7','在大七和弦上，把升四级当作旋律的停留音，和自然四级比较。'],
 ['自然小调','Aeolian','1 2 ♭3 4 5 ♭6 ♭7','对比自然小调和多利亚调式。只改变第六级，听它与五音的距离。'],
 ['弗里几亚调式','Phrygian','1 ♭2 ♭3 4 5 ♭6 ♭7','反复练习降二级到根音的半音下行，听清它和自然小调的区别。'],
 ['洛克里亚调式','Locrian','1 ♭2 ♭3 4 ♭5 ♭6 ♭7','在半减七和弦上练习。先找到降五音，再向下经过四音回到小三音。'],
 ['旋律小调','Melodic minor','1 2 ♭3 4 5 6 7','爵士旋律小调上行、下行使用相同的音。留意小三度和大七度的组合。'],
 ['和声小调','Harmonic minor','1 2 ♭3 4 5 ♭6 7','把第六级到第七级单独拿出来慢练。这两个音之间相隔三个半音。'],
 ['小调五声音阶','Minor pentatonic','1 ♭3 4 5 ♭7','先用根音、小三音和四音做问句，再从降七音向下弹作回答。'],
 ['布鲁斯音阶','Blues','1 ♭3 4 ♭5 5 ♭7','在四音和五音中间加入降五音。把它当作经过音，再试着滑向五音。'],
 ['属七比波普音阶','Bebop dominant','1 2 3 4 5 6 ♭7 7','从根音开始连续弹八分音符，在降七级与根音之间加入大七级，让和弦音落在正拍。']
]
const modes=['和弦','琶音','音阶'], grips=['五弦根音','六弦根音','四弦根音'], paths=['五弦起 · 单八度','六弦起 · 单八度','六弦起 · 双八度']
// Movable major-seventh reference shapes, low to high strings.
// Each entry gives fret offsets from the open form. The octave is fixed
// before altering the 3rd, 5th and 7th for the other chord qualities.
const caged=[
 {label:'C 型',key:0,frets:[[0,3],[2,3],[2],[0],[0,1],[0,3]]},
 {label:'A 型',key:9,frets:[[0],[-1,0],[-1,2],[1,2],[2],[0]]},
 {label:'G 型',key:7,frets:[[2,3],[2],[0],[-1,0],[0,3],[2,3]]},
 {label:'E 型',key:4,frets:[[0],[-1,2],[1,2],[1],[0],[-1,0]]},
 {label:'D 型',key:2,frets:[[2],[0],[-1,0],[-1,2],[2,3],[2]]}
]
// C reference fingerings, sixth to first string. Keep the choice of string
// even when an equivalent pitch lies closer on a neighbouring string.
const illustratedShapes={
 maj7:{
  A:[[3,7],[3,7],[5],[4,5],[5],[3,7]],
  G:[[7,8],[7],[5,9],[5],[5,8],[7,8]],
  E:[[7,8],[7,10],[9,10],[9],[8],[7,8]],
  D:[[8,12],[10],[9,10],[9,12],[12],[8,12]],
  C:[[12,15],[14,15],[14],[12],[12,13],[12,15]]
 },
 m7:{
  A:[[3,6],[3,6],[5],[3,5],[4],[3,6]],
  G:[[6,8],[6],[5,8],[5,8],[8],[6,8]],
  E:[[8,11],[10],[8,10],[8],[8,11],[8,11]],
  D:[[11],[10,13],[10,13],[12],[11,13],[11]],
  C:[[15],[13,15],[13],[12,15],[13,16],[15]]
 },
 '7':{
  A:[[3],[1,3],[2,5],[3,5],[5],[3,6]],
  G:[[6,8],[7],[5,8],[5,9],[8],[6,8]],
  E:[[8],[7,10],[8,10],[9],[8,11],[8]],
  D:[[12],[10,13],[10,14],[12],[11,13],[12]],
  C:[[12,15],[13,15],[14],[12,15],[13],[12,15]]
 },
 '9':{
  A:[[3,6],[3,5],[2,5],[3,5],[3,5],[3,6]],
  G:[[6,8],[5,7],[5,8],[5,7],[5,8],[6,8]],
  E:[[8,10],[7,10],[8,10],[7,9],[8,11],[8,10]],
  D:[[10,12],[10,13],[10,12],[9,12],[11,13],[10,12]],
  C:[[12,15],[13,15],[12,14],[12,15],[13,15],[12,15]]
 }
}
const shapeVariants={
 'm7♭5':['m7',[7],'从小七开始，把每个 5 降低一品，变成 ♭5。'],
 dim7:['m7',[7,10],'先从小七降五音得到半减七，再把 ♭7 降低一品，变成 𝄫7。'],
 '6':['7',[10],'从属七开始，把每个 ♭7 降低一品，变成 6。'],
 m6:['m7',[10],'从小七开始，把每个 ♭7 降低一品，变成 6。']
}
function illustratedShape(root,pos,symbol,point){
 const letter=caged[pos].label[0]
 const [family,lower,change]=shapeVariants[symbol]||[symbol,[],'']
 const layout=illustratedShapes[family][letter]
 const notes=layout.map((row,s)=>row.map(f=>f-Number(lower.includes(mod(tunings[s]+f)))))
 // Register all qualities against the same anchor, including the high C form.
 const anchor={A:3,G:5,E:8,D:10,C:12}[letter]
 let shift=root-(root+anchor>12?12:0)
 // Leave room for the lowest altered degree so changing quality never jumps an octave.
 const lowest={A:0,G:4,E:7,D:8,C:11}[letter]
 if(shift+lowest<0)shift+=12
 const first=Math.max(1,Math.min(...notes.flat())+shift)
 const last=Math.max(...notes.flat())+shift
 const index=Math.max(first,Math.min(first+1,last-3))
 function place(s,f){
  const fret=f+shift
  const hand=Math.max(1,Math.min(index,notes[s][0]+shift))
  const finger=fret===0?0:Math.min(4,Math.max(1,fret-hand+1))
  return point(s,fret,finger)
 }
 const points=notes.flatMap((row,s)=>row.map(f=>place(s,f)))
 // Only the G forms of maj7 and dominant 7 show a second location for E.
 const alternate=letter==='G'?(family==='maj7'?place(3,9):family==='7'?place(4,5):null):null
 return {points,alternate,change}
}
function arpeggioShape(root,pos,degrees,point){
 const shape=caged[pos], major=[0,4,7,11]
 const notes=shape.frets.flatMap((frets,s)=>frets.map(offset=>{
  let d=major.indexOf(mod(tunings[s]+offset-shape.key))
  let f=offset+interval(degrees[d])-major[d],string=s
  // Move selected lowered degrees to the same pitch on the adjacent string.
  if((d===3 && (f < -1 || (pos===0 && f<0))) || (d===1 && f===-2)){
   f+=tunings[s]-tunings[s-1];string--
  }
  return {s:string,f}
 }))
 if(degrees.includes('9')){
  // One ninth in each octave, on the strings nearest the shape's roots.
  const ninths=[[[2,0],[4,3]],[[1,2],[4,0]],[[1,0],[3,2]],[[0,2],[3,-1]],[[2,2],[5,0]]]
  for(let [s,f] of ninths[pos])notes.push({s,f})
  notes.sort((a,b)=>tunings[a.s]+a.f-tunings[b.s]-b.f)
 }
 let lo=Math.min(...notes.map(n=>n.f)),hi=Math.max(...notes.map(n=>n.f))
 let shift=mod(root-shape.key)
 if(shift+lo<0)shift+=12
 const first=Math.max(1,shift+Math.min(hi-3,lo+1))
 return notes.map(({s,f})=>{
  f+=shift
  // Shift the hand for the whole string if two adjacent frets would share a finger.
  let frets=notes.filter(n=>n.s===s).map(n=>n.f+shift).filter(Boolean)
  let index=Math.max(1,Math.min(Math.min(...frets),Math.max(first,Math.max(...frets)-3)))
  let finger=f===0?0:Math.min(4,Math.max(1,f-index+1))
  return point(s,f,finger)
 })
}
const natural=[0,2,4,5,7,9,11],letters='CDEFGAB'
function interval(s){let degree=Number(s.at(-1))-1;return natural[degree%7]+Math.floor(degree/7)*12+(s.includes('𝄫')?-2:s.includes('♭')?-1:s.includes('♯')?1:0)}
function spell(root,degree,rootName=roots[root]){
 let n=(letters.indexOf(rootName[0])+Number(degree.at(-1))-1)%7
 let d=mod(root+interval(degree)-natural[n]+6)-6
 return letters[n]+(d>0?'♯'.repeat(d):d===-2?'𝄫':'♭'.repeat(-d))
}
function lesson(o){
 let {mode,root,type,pos}=o, row=[chords,arpeggios,scales][mode][type]
 let degrees=row[2].split(' '), pcs=degrees.map(d=>mod(root+interval(d))), names=degrees.map(d=>spell(root,d,o.rootName))
 const layout=mode===1&&pos<caged.length&&o.layout!=='legacy'?'chart':'legacy'
 let points=[],alternate=null,change=''
 function point(s,f,finger){let m=tunings[s]+f,i=pcs.indexOf(m%12);return {s,f,m,i,finger,name:names[i],degree:degrees[i]}}
 if(!mode&&pos>=3){
  points=dropTwo(pos,pcs,point)
 }else if(!mode){
  let start=[1,0,2][pos],shape=row[3][pos],steps=shape.slice(0,-1),fingers=shape.at(-1),fi=0
  let base=mod(root-tunings[start])
  if(base+Math.min(...steps)<1)base+=12
  steps.forEach((x,j)=>{if(x!==null)points.push(point(start+j,base+x,fingers[fi++]))})
 }else if(mode===1 && pos<caged.length){
  if(layout==='chart'){
   const shape=illustratedShape(root,pos,row[1],point)
   points=shape.points;alternate=shape.alternate;change=shape.change
  }else points=arpeggioShape(root,pos,degrees,point)
 }else{
  // The three older octave exercises remain available via prior bookmarks.
  let route=mode===1?pos-caged.length:pos
  let s=route===0?1:0,base=mod(root-tunings[s]);if(base<2)base+=12
  // Keep each run in a compact position, shifting one fret at the B string.
  let offsets=degrees.map(interval)
  if(route===2)offsets.push(...offsets.map(x=>x+12))
  offsets.push(route===2?24:12)
  for(let offset of offsets){
   let m=tunings[s]+base+offset,best=Infinity,p
   for(let j=s;j<6;j++){
    let f=m-tunings[j],idx=f-base+2-(j>=4?1:0)
    if(f<1||f>20||idx<0||idx>5)continue
    let cost=idx===0?3:idx===5?4:Math.abs(idx-2.5)
    if(cost<best){best=cost;p=point(j,f,Math.min(4,Math.max(1,idx)))}
   }
   points.push(p)
  }
 }
 return {root,type,mode,pos,layout,points,alternate,change,names,degrees,pcs,point,title:(o.rootName||roots[root])+(mode===2?' '+row[1]:row[1])+(!mode&&pos>=3&&points[0].i?'/'+points[0].name:''),name:row[0].replace('和弦',m=>mode===1?'琶音':m),tip:row.at(-1)}
}
const sequences=[
 ['大调 ii–V–I','ii7 V7 Imaj7',[[2,1,0],[7,2,1],[0,0,0]],'听第二个和弦的七音向下走半音，落到主和弦的三音。'],
 ['小调 ii–V–i','iiø7 V7 i6',[[2,3,0],[7,2,1],[0,6,0]],'先把小调的三个和弦弹熟，再对比大调 ii–V–I 的收尾。'],
 ['循环进行 I–vi–ii–V','Imaj7 vi7 ii7 V7',[[0,0,0],[9,1,1],[2,1,0],[7,2,1]],'打开循环，让最后的属七和弦自然回到开头的主和弦。'],
 ['爵士布鲁斯 · 12 小节','I7 IV7 I7 I7 IV7 IV7 I7 VI7 ii7 V7 I7 V7',[[0,2,0],[5,2,1],[0,2,0],[0,2,0],[5,2,1],[5,2,1],[0,2,0],[9,2,1],[2,1,0],[7,2,1],[0,2,0],[7,2,1]],'每个和弦弹一小节。先数清四拍，再试着只在第二拍和第四拍轻扫。']
]
if(typeof module!=='undefined')module.exports={lesson,chords,arpeggios,scales,roots}
