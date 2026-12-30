let course=read('connect',{step:0,key:0,done:[]}),barIndex=0,backOnly=0,study=makeStudy(course.step,course.key)
function loadStudy(){
 barIndex=0
 study=makeStudy(course.step,course.key)
 write('connect',course)
}
function scoreText(p){return !p?'—':[p.name,p.degree,p.finger][display]}
function studyUI(){
 const steps=studies.map(([title],i)=>'<button data-do="step" data-id="'+i+'" aria-label="第 '+(i+1)+' 步 '+title+'" aria-pressed="'+(course.step===i)+'"><b>'+(course.done.includes(i)?icon('check',15):i+1)+'</b><span>'+title+'</span></button>').join('')
 const score=study.bars.map((bar,j)=>'<div class="phrase" data-bar="'+j+'" aria-current="'+(barIndex===j)+'"><button data-do="barStudy" data-id="'+j+'">'+bar.title+'<small>'+['ii','V','I'][j]+'</small></button><div class="pitches">'+bar.slots.map((p,k)=>'<button data-do="pitch" data-id="'+(j*8+k)+'" '+(p?'aria-label="'+bar.title+' 第 '+(k+1)+' 格 '+p.name+' '+(6-p.s)+' 弦 '+p.f+' 品"':'disabled')+'>'+scoreText(p)+'</button>').join('')+'</div></div>').join('')
 return '<div class="path-steps">'+steps+'</div><div class="study-info"><h2>第 '+(course.step+1)+' 步 · '+studies[course.step][0]+'</h2><p>'+study.tip+'</p></div><div class="filters study-filters">'+select('studyKey','调性',roots.map(n=>n+' 大调'),course.key)+group('backOnly',['示范跟弹','仅伴奏'],backOnly)+group('display',['音名','级数','指法'],display)+'</div><div class="score '+(course.step===5?'eighth':'')+'">'+score+'</div>'
}
function studyFooter(){
 let last=course.step===studies.length-1
 return '<div class="study-footer"><div><h2>跟弹目标</h2><p>先听一遍示范，再跟着伴奏连续弹对三轮。播放前有四拍预备，长横线表示延长前一个音。</p><span>已完成 '+course.done.length+' / '+studies.length+' 步 · 手动记录</span></div><div class="study-actions">'+(course.step?'<button data-do="step" data-id="'+(course.step-1)+'" class="secondary">上一步</button>':'')+'<button data-do="finishStep" class="primary">'+(last?'完成练习':'完成并继续')+'</button></div></div>'
}
function selectStudyBar(i){
 if(i===barIndex)return
 barIndex=i
 refreshBoard()
 all('.phrase').forEach((el,k)=>el.setAttribute('aria-current',i===k))
}
function startStudy(){
 if(playing==='study'){stop();return}
 stop();sound();selectStudyBar(0)
 const bars=study.bars,n=bars[0].slots.length,unit=4/n
 const beats=n*bars.length
 playing='study'
 let cursor=-4,next=ctx.currentTime+.08
 updatePlayer()
 function schedule(){
  while(next<ctx.currentTime+.13&&next<stopAt){
   const t=next,sec=60/prefs.bpm,idx=cursor
   if(idx<0){
    tick(t,idx===-4)
    actions.push([t,()=>{$('#primary').textContent='预备 '+(idx+5)+' / 4';showBeat(idx+4)}])
    next+=sec;cursor++;continue
   }
   const j=Math.floor(idx/n)%bars.length,k=idx%n,bar=bars[j],p=bar.slots[k]
   if(k===0)bar.backing.forEach((q,h)=>pluck(q.m,t+h*.012,sec*3.78,backOnly ? .48 : .23))
   if(p&&!backOnly)pluck(p.m,t,sec*unit*(bar.slots[k+1]===null?1.9:.92),1.04)
   if(prefs.metro&&Number.isInteger(k*unit))tick(t,k===0)
   actions.push([t,()=>{
    if(idx===0)updatePlayer()
    selectStudyBar(j)
    showBeat(Math.floor(k*unit))
    if(p)light([p])
    all('.pitches .now').forEach(el=>el.classList.remove('now'))
    all('.pitches button')[j*n+k].classList.add('now')
   }])
   next+=sec*unit;cursor++
   if(!prefs.loop&&cursor%beats===0)stopAt=next
  }
 }
 startClock(schedule)
}
function finishStep(){
 let i=course.step
 if(!course.done.includes(i))course.done.push(i)
 if(i===studies.length-1){
  write('connect',course)
  popup('第六步已完成','<p>你已记录 '+course.done.length+' 个步骤。换一个调，试着先唱出换和弦时的落点，再拿起吉他。</p><button data-do="again" class="primary">从第一步复习</button>')
 }else{course.step++;loadStudy()}
}
