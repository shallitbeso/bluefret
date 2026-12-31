const course={ending:0,position:0,straight:0,step:0,key:0}
const savedPractice=read('connect',{})
for(const k of Object.keys(course))course[k]=savedPractice[k]??course[k]
let barIndex=0,backOnly=0,hideHints=false,study
function loadStudy(save=true){
 barIndex=0
 study=makeStudy(course.step,course.key,course.position,course.ending)
 if(save)write('connect',course)
}
loadStudy(false)
function regionUI(){
 const regions=studyPositions(course.key).map(({id,start,end})=>{
  return '<button data-do="region" data-id="'+id+'" aria-pressed="'+(course.position===id)+'">'+start+'–'+end+' 品</button>'
 }).join('')
 const feel=course.step===5?group('feel',['Swing','平直'],course.straight):''
 return '<div class="regions"><span>把位</span><div class="segmented regions-list">'+regions+'</div>'+feel+'<button data-do="hints" aria-pressed="'+hideHints+'">'+(hideHints?'显示指板':'隐藏指板')+'</button></div>'
}
function scoreText(p){return !p?'—':hideHints?'·':[p.name,p.degree,p.finger][display]}
function studyUI(){
 const steps=studies.map(([title],i)=>'<button data-do="step" data-id="'+i+'" aria-label="'+title+'" aria-pressed="'+(course.step===i)+'">'+title+'</button>').join('')
 const vi=spell(course.key,'6')
 const ending=select('ending','进行',['ii–V–I–vi · '+vi+'m7','ii–V–I–VI7 · '+vi+'7','ii–V–I'],course.ending)
 const score=study.bars.map((bar,j)=>'<div class="phrase" data-bar="'+j+'" aria-current="'+(barIndex===j)+'"><button data-do="barStudy" data-id="'+j+'">'+bar.title+'<small>'+['ii','V','I',course.ending===1?'VI7':'vi'][j]+'</small></button><div class="pitches">'+bar.slots.map((p,k)=>'<button data-do="pitch" data-id="'+(j*8+k)+'" '+(p?'aria-label="'+bar.title+' 第 '+(k+1)+' 格 '+(hideHints?'试听':p.name+' '+(6-p.s)+' 弦 '+p.f+' 品')+'"':'disabled')+'>'+scoreText(p)+'</button>').join('')+'</div></div>').join('')
 return '<div class="path-steps">'+steps+'</div><div class="filters study-filters">'+select('studyKey','调性',roots.map(n=>n+' 大调'),course.key)+ending+group('backOnly',['示范跟弹','仅伴奏'],backOnly)+group('display',['音名','级数','指法'],display)+'</div>'+regionUI()+'<div class="score '+(course.ending===2?'':'four ')+(course.step===5?'eighth':'')+'">'+score+'</div>'
}
function selectStudyBar(i){
 if(i===barIndex)return
 barIndex=i
 refreshBoard()
 all('.phrase').forEach((el,k)=>el.setAttribute('aria-current',i===k))
}
function startStudy(){
 if(playing==='study'){stop();return}
 selectStudyBar(0)
 const bars=study.bars,n=bars[0].slots.length,unit=4/n
 const swing=n===8&&!course.straight
 const steps=bars.flatMap(bar=>bar.slots.map((p,k)=>{
  let notes=k===0?bar.backing.map((q,h)=>({m:q.m,delay:h*.012,beats:3.78,gain:backOnly ? .48 : .23})):[]
  if(p&&!backOnly){
   const length=swing?(k%2?1/3:2/3):unit
   const gain=swing?(k%2?1.14:.96):1.04
   notes.push({m:p.m,beats:length*(bar.slots[k+1]===null?1.9:.92),gain})
  }
  return notes
 }))
 startPattern('study',steps,unit,idx=>{
  const j=Math.floor(idx/n),k=idx%n,bar=bars[j]
  selectStudyBar(j)
  // A return mid-hold must show the sustained pitch immediately.
  const p=bar.slots[k]||bar.slots[k-1]
  if(p)light([p])
  all('.pitches .now').forEach(el=>el.classList.remove('now'))
  all('.pitches button')[idx].classList.add('now')
 },4,swing)
}
