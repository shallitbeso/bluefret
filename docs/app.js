const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
const icons={
 guitar:'<path d="M14 8l5-5 2 2-5 5M15 9c-2-3-6-2-7 1-.4 1.2-.8 1.5-2 1.7C1 12.6 2 18 4 20s7.4 3 8.4-2c.2-1.2.5-1.6 1.7-2 3-1 4-5 1-7ZM18 3l3 3M6 16l2 2"/><circle cx="11" cy="13" r="1.5"/>',
 music:'<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
 ear:'<path d="M3 14v-3a9 9 0 1 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
 heart:'<path d="M20.6 4.9a5.4 5.4 0 0 0-7.6 0l-1 1-1-1A5.4 5.4 0 0 0 3.4 12.6L12 21l8.6-8.4a5.4 5.4 0 0 0 0-7.7Z"/>',
 settings:'<path d="M10 2h4l.7 2.4 2 .9L19 4.1 21.8 7l-1.2 2.3.8 2 2.1.6v3.6l-2.4.7-.8 2 1.2 2.1-2.9 2.8-2.2-1.2-2 .8-.6 2.2H10l-.7-2.3-2-.9L5 22.9l-2.7-2.8L3.5 18l-.9-2-2.1-.7v-3.7l2.2-.7 1-2L2.5 7l2.8-2.9 2.1 1.2 2-.9Z" transform="translate(1.5 .25) scale(.87)"/><circle cx="12" cy="12" r="3.4"/>',
 grid:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16M3 9h18M3 15h18"/>',
 arp:'<path d="M3 19h4m1-5h4m1-5h4m1-5h3" stroke-width="3"/>',
 scale:'<path d="M3 18V9m6 9V5m6 13v-6m6 6V3" stroke-width="2.7"/>',
 book:'<path d="M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4.2q0-2.7 2.4-1.4l13 7.8q2 1.4 0 2.8l-13 7.8Q5 22.5 5 19.8Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 repeat:'<path d="M17 2l4 4-4 4M21 6H7a4 4 0 0 0-4 4v1M7 22l-4-4 4-4M3 18h14a4 4 0 0 0 4-4v-1"/>',
 metro:'<path d="M4 20 9 3h6l5 17H4Zm3-10h9m-5 6 10-11M9 16h6"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 check:'<path d="M4 12l5 5L20 6"/>',bulb:'<path d="M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 4h4"/>',
 down:'<path d="m6 9 6 6 6-6"/>',wave:'<path d="M2 10v4M6 6v12M10 3v18m4-14v10m4-12v14m4-10v6"/>'
}
function icon(n,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[n]+'</svg>'}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon,21))
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('bf-'+k))??d}catch{return d}}
const write=(k,d)=>{try{localStorage.setItem('bf-'+k,JSON.stringify(d))}catch{notice('浏览器未启用本地存储，本次更改仅在当前页面生效')}}
let prefs={volume:70,bpm:80,metro:false,loop:false,others:true,chartOthers:false,arpLayout:'chart',reverse:false,...read('prefs',{})}
let favorites=read('favorites',[]),mode=0,root=0,types=[0,0,0],positions=[0,1,0],display=1,page=0,activeBar=0,progType=0,progRoot=0,direction=0,lastVolume=70
// Numeric positions in pre-CAGED bookmarks meant single/double octave paths.
favorites=favorites.map(o=>o.mode===1?{...o,pos:o.caged?o.pos:o.pos+caged.length,caged:true,layout:o.layout||'legacy'}:o)
const shapeOrder=[1,2,3,4,0] // A G E D C, preserving existing bookmark indices.
const otherKey=()=>page===0&&mode===1&&positions[1]<5&&prefs.arpLayout==='chart'?'chartOthers':'others'
let normalPos=0,dropPos=11
const isDrop=o=>o.mode===0&&o.pos>=3
const dropIndex=pos=>Math.floor((pos-3)/4)
const shapeLabel=o=>isDrop(o)?'Drop 2 · '+dropStrings[dropIndex(o.pos)]+' · '+inversions[(o.pos-3)%4]:o.mode===1?(caged[o.pos]?.label||paths[o.pos-caged.length]):(o.mode===2?paths:grips)[o.pos]
let quizLevel=0,question=null,score=[0,0],flash,toastTimer
const pages=['基础练习','和弦进行','听力训练','琶音连接'],hashes=['practice','progressions','ear','connect']
function notice(s){clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),1900)}
function options(){return {mode,root,type:types[mode],pos:positions[mode],layout:prefs.arpLayout}}
function progression(){return sequences[progType][2].map(([r,type,pos])=>lesson({root:mod(progRoot+r),type,pos,mode:0}))}
function current(){return page===3?study.bars[barIndex]:page===1?progression()[activeBar]:lesson(options())}
function select(id,label,items,selected){
 return '<label class="select '+id+'"><span>'+label+'</span><select id="'+id+'" aria-label="'+label+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i==selected?'selected':'')+'>'+n+'</option>').join('')+'</select>'+icon('down',16)+'</label>'
}
function group(id,items,sel){return '<div class="segmented '+id+'">'+items.map((t,i)=>'<button data-do="'+id+'" data-id="'+i+'" aria-pressed="'+(i===sel)+'">'+t+'</button>').join('')+'</div>'}
const favId=o=>[o.mode,o.root,o.type,o.pos,o.mode===1?o.layout:''].join('-')
function favButton(l){let on=favorites.some(o=>favId(o)===favId(l));return '<button class="fav" data-do="favorite" aria-label="'+(on?'取消收藏':'收藏指型')+'" aria-pressed="'+on+'" title="'+(on?'取消收藏':'收藏指型')+'">'+icon('heart',21)+'</button>'}
function tabs(){return '<div class="tabline"><div class="tabs">'+modes.map((m,i)=>'<button aria-pressed="'+(mode===i)+'" data-do="tab" data-id="'+i+'">'+icon(['grid','arp','scale'][i],21)+m+'</button>').join('')+'</div></div>'}
function filters(){
 let choices=[chords,arpeggios,scales][mode]
 let drop=mode===0&&positions[0]>=3
 let shapeControl=mode===1?'<div class="shape-pick" role="group" aria-label="CAGED 指型">'+group('shape',shapeOrder.map(i=>caged[i].label),shapeOrder.indexOf(positions[1]))+'</div>':select('position','指型',mode===0?grips:paths,positions[mode])
 if(mode===0)shapeControl=group('voicing',['常用','Drop 2'],+drop)+(drop?select('strings','弦组',dropStrings,dropIndex(positions[0])):shapeControl)
 let more=''
 if(mode===1){
  let l=current(),frets=l.points.map(p=>p.f)
  let range=Math.min(...frets)+'–'+Math.max(...frets)+' 品'
  more='<div class="arp-layout">'+group('layout',['图示指型','原版指型'],+(l.layout==='legacy'))+'<span>'+range+(l.alternate?' · 虚线圈为同音备选':'')+'</span></div>'
 }
 if(drop){
  let notes=current().points.map(p=>p.degree).join(' · ')
  more='<div class="drop-options">'+group('inversion',inversions,(positions[0]-3)%4)+'<span>从低到高　<b>'+notes+'</b></span></div>'
 }
 return '<div class="filters '+(mode===1?'arp-filters':mode===0?'chord-filters':'')+'">'+select('root','根音',roots,root)+select('type',modes[mode]+'类型',choices.map(r=>r[0].replace('和弦',mode===1?'琶音':'和弦')+(mode===2?'':' ('+r[1]+')')),types[mode])+shapeControl+group('display',['音名','级数','指法'],display)+'</div>'+more
}
function sequenceUI(){
 let seq=sequences[progType]
 return '<div class="filters progress">'+select('progRoot','调性',roots,progRoot)+select('progType','进行',sequences.map(s=>s[0]),progType)+group('display',['音名','级数','指法'],display)+'</div><div class="measures '+(progType===3?'long':'')+'">'+progression().map((l,i)=>'<button data-do="bar" data-id="'+i+'" aria-pressed="'+(activeBar===i)+'"><span>'+seq[1].split(' ')[i]+'</span>'+l.title+'</button>').join('')+'</div>'
}
// Phones get the whole neck in a swipeable strip. Wider screens show a 12-fret window.
const slideQuery=matchMedia('(max-width:720px),(max-height:500px) and (pointer:coarse)')
const neckFrets=20
function board(l){
 let fs=l.range||l.points.map(p=>p.f),highest=Math.max(...fs),lowest=Math.min(...fs)
 let slide=slideQuery.matches,span=slide?neckFrets:12
 let start=slide?0:Math.max(0,highest-span)
 let end=start+span,open=slide||lowest===0
 let muted=s=>!l.mode&&!l.points.some(p=>p.s===s)
 let stringName=s=>'<span class="tuning">'+('EADGBE'[s])+'</span>'+(muted(s)?'<span class="dead">×</span>':'')
 let left=p=>(prefs.reverse?100-p:p)+'%',fx=f=>left((f-start-.5)*100/span)
 let shapeTag=l.study?'':l.mode===1?'<span class="shape-tag">'+shapeLabel(l)+'</span>':''
 let html='<div class="board-title"><div class="identity"><strong>'+l.title+'</strong>'+shapeTag+(l.study?'':favButton(l))+'<span class="mini-notes">'+l.names.join('　')+'</span></div><div class="legend"><span><i></i>根音</span><span><i></i>'+(l.mode===2?'音阶音':'和弦音')+'</span>'+(!l.study&&display!==2?'<button data-do="others" title="显示其他音位" aria-label="其他音位" aria-pressed="'+prefs[otherKey()]+'"><b class="switch"></b>其他音位</button>':'')+'</div></div>'
 if(l.study&&hideHints)return '<div class="blind"><strong>'+l.title+'</strong><span>在 '+l.range.join('–')+' 品找出旋律。点击上面的圆点可单独试听。</span></div>'
 // String names stay put while the neck moves underneath.
 if(slide)html+='<div class="slide '+(prefs.reverse?'reverse':'')+'"><div class="string-names">'+[5,4,3,2,1,0].map(s=>'<div style="top:'+((5-s)*20)+'%">'+stringName(s)+'</div>').join('')+'</div>'
 html+='<div class="scroll" tabindex="0" aria-label="交互吉他指板'+(slide?'，左右滑动查看其他品位':'')+'"><div class="neck-area '+(open?'has-open ':'')+(prefs.reverse?'reverse':'')+'"><div class="neck '+(start===0?'nut':'')+'">'
 if(open)html+='<span class="fret-num open-zero" title="空弦">0</span>'
 for(let f=start+1;f<=end;f++){
  html+='<span class="fret-num" style="left:'+fx(f)+'">'+f+'</span>'
  if(f<end)html+='<span class="wire" style="left:'+left((f-start)*100/span)+'"></span>'
  for(let h of (f%12===0?[30,70]:[3,5,7,9].includes(f%12)?[50]:[]))html+='<span class="inlay" style="left:'+fx(f)+';top:'+h+'%"></span>'
 }
 for(let s=5;s>=0;s--){
  html+='<div class="string" style="top:'+((5-s)*20)+'%;--weight:'+(1.25+(5-s)*.47)+'px">'+(slide?'':stringName(s))
  for(let f=open?0:start+1;f<=end;f++){
   let alt=!l.study&&l.alternate?.s===s&&l.alternate.f===f?l.alternate:null
   let main=l.points.find(p=>p.f===f&&p.s===s),p=main||alt||l.point(s,f)
   if(!main&&!alt&&(l.study||f===0||p.i<0||display===2||!prefs[otherKey()]))continue
   let label=(6-s)+'弦 '+f+'品 '+p.name+' '+p.degree+'级'+(main?' 指法 '+p.finger:alt?' 同音备选':'')
   html+='<button data-do="note" data-s="'+s+'" data-f="'+f+'" title="'+label+'" aria-label="'+label+'" class="note '+(f===0?'open-zero ':'')+(main?(p.i===0?'tonic':'main'):alt?'equivalent':'ghost')+'" style="'+(f===0?'':'left:'+fx(f))+'">'+[p.name,p.degree,p.finger][display]+'</button>'
  }
  html+='</div>'
 }
 return html+'</div></div></div>'+(slide?'</div>':'')
}
function player(){
 return '<div class="player"><div class="playbuttons"><button id="primary" class="primary" data-do="start"></button>'+(!page&&!mode?'<button id="split" class="secondary" data-do="split"></button>':page===0?select('direction','方向',['上行','下行','上下行'],direction):'')+'<button class="square" id="loop" data-do="loop" aria-label="循环播放" title="循环播放">'+icon('repeat',21)+'</button></div><b class="divider"></b><div class="tempo"><button data-do="metro" id="metro" aria-label="节拍器" title="开启或关闭节拍器">'+icon('metro',23)+'</button><div class="counter"><button data-do="slower" aria-label="减速">−</button><label><input type="number" id="bpm" aria-label="每分钟拍数" min="35" max="220" value="'+prefs.bpm+'"> BPM</label><button data-do="faster" aria-label="加速">+</button></div><div class="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>'+volume()+'</div>'
}
function volume(){return '<div class="volume"><button data-do="mute" aria-label="静音或恢复声音">'+icon(prefs.volume?'volume':'mute',22)+'</button><input id="volume" type="range" min="0" max="100" value="'+prefs.volume+'" style="--v:'+prefs.volume+'%" aria-label="音量"></div>'}
function updatePlayer(){
 if(!$('#primary'))return
 let mainKind=page===3?'study':page===1?'sequence':mode?'split':'chord',on=playing===mainKind
 $('#primary').innerHTML=icon(on?'stop':'play',19)+(on?'停止播放':page===3?(backOnly?'播放伴奏':'播放示范'):page===1?'播放进行':'播放'+modes[mode])
 if($('#split'))$('#split').innerHTML=icon(playing==='split'?'stop':'music',18)+(playing==='split'?'停止播放':'分解播放')
 for(let k of ['metro','loop'])$('#'+k).setAttribute('aria-pressed',prefs[k])
}
function shapeTip(l){
 let anchors=l.points.filter(p=>p.i===0).map(p=>(6-p.s)+' 弦'+(p.f?' '+p.f+' 品':'空弦'))
 return shapeLabel(l)+'的根音在 '+anchors.join('、')+'。'+(l.change||(l.type===7?'先弹属七琶音，再加上九音 '+l.names[4]+'。试着从 9 走向 3，听它和属七琶音的区别。':'先弹橙色根音，再从最低音逐个上行，听到根音时轻轻加重。'))
}
function details(l){
 if(l.study)return studyFooter()
 let tip=page===1?sequences[progType][3]:l.mode===1?shapeTip(l):l.tip
 if(isDrop(l))tip=shapeLabel(l)+'。从低到高依次弹 '+l.points.map(p=>p.name).join('、')+'。固定弦组切换转位，先唱出每次变化的低音，再弹整个和弦。'
 let linked=''
 if(!page&&l.mode!==2){
  let match=[0,1,2,6,null,0,7,2][l.type]
  if(match!=null)linked='<button class="text-link related" data-do="related" data-id="'+match+'">'+icon('scale',16)+'练习 '+roots[l.root]+' '+scales[match][0]+'</button>'
 }
 return '<div class="below"><article><h2>'+icon('music',20)+l.name+' · 构成音</h2><div class="degrees">'+l.names.map((n,i)=>'<button data-do="degree" data-id="'+i+'"><strong>'+n+'</strong><span>'+l.degrees[i]+'</span></button>').join('')+'</div></article><article><h2>'+icon('bulb',21)+'练习提示</h2><p>'+tip+'</p><button class="text-link" data-do="lesson">'+icon('book',17)+'分步练习</button>'+linked+'</article></div>'
}
function render(){
 $('#nav').innerHTML=[0,3,1,2].map(i=>'<a href="#'+hashes[i]+'" '+(i===page?'aria-current="page"':'')+'>'+icon(['guitar','music','ear','arp'][i],20)+pages[i]+'</a>').join('')
 $('#heading').textContent=['爵士吉他练习室','爵士和弦进行','爵士听力训练','琶音连接练习'][page]
 $('#eyebrow').textContent=['JAZZ GUITAR STUDIO','CHORD PROGRESSIONS','EAR TRAINING','CONNECTING ARPEGGIOS'][page]
 if(page===2){drawQuiz();return}
 let l=current()
 $('#view').innerHTML='<section class="panel">'+(page===0?tabs():'')+'<div class="inside">'+(page===0?filters():page===3?studyUI():sequenceUI())+'<div id="board">'+board(l)+'</div></div>'+player()+'</section><section id="details">'+details(l)+'</section>'
 updatePlayer();centerBoard()
}
// Rendering replaces the scroller, so its position and the shape it was centred on live here.
// During an automatic glide neckLeft already holds the destination, so a redraw cannot cut it short.
let neckLeft=0,neckShape='',gliding=false,touchedNeck=-Infinity
const browsingNeck=()=>performance.now()-touchedNeck<2500
for(let type of ['pointerdown','touchmove','wheel','keydown'])document.addEventListener(type,e=>{if(e.target.closest?.('.slide .scroll')){touchedNeck=performance.now();gliding=false}},{passive:true})
document.addEventListener('scroll',e=>{if(!gliding&&e.target.matches?.('.slide .scroll'))neckLeft=e.target.scrollLeft},{capture:true,passive:true})
function scrollNeck(sc,left,smooth){
 left=Math.max(0,Math.min(left,sc.scrollWidth-sc.clientWidth))
 if(slideQuery.matches){neckLeft=left;gliding=true}
 sc.scrollTo({left,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})
}
// Horizontal extent of some notes in scroller coordinates.
function noteExtent(sc,notes){
 let edge=sc.getBoundingClientRect().left-sc.scrollLeft,rects=notes.map(n=>n.getBoundingClientRect())
 return [Math.min(...rects.map(r=>r.left))-edge,Math.max(...rects.map(r=>r.right))-edge]
}
function centerBoard(){
 let sc=$('.scroll')
 if(!sc)return
 let l=current(),shape=[slideQuery.matches,prefs.reverse,page,l.study?l.range:favId(l)].join()
 let first=!neckShape
 if(slideQuery.matches){
  scrollNeck(sc,neckLeft)
  // Changing labels or the active bar within one position keeps the current view.
  if(shape===neckShape||(playing&&browsingNeck()))return
 }
 neckShape=shape
 let notes=all('.note:not(.ghost)')
 if(l.study&&slideQuery.matches)notes=all('.fret-num').filter(n=>+n.textContent>=l.range[0]&&+n.textContent<=l.range[1])
 if(!notes.length||sc.scrollWidth<=sc.clientWidth)return
 let [from,to]=noteExtent(sc,notes)
 scrollNeck(sc,(from+to-sc.clientWidth)/2,slideQuery.matches&&!first)
}
function refreshBoard(){
 let l=current()
 $('#board').innerHTML=board(l)
 $('#details').innerHTML=details(l)
 all('.measures button').forEach((e,i)=>e.setAttribute('aria-pressed',i===activeBar))
 centerBoard()
}
function clearLight(){clearTimeout(flash);all('.pitches .now').forEach(el=>el.classList.remove('now'));all('.lit,.beats .on').forEach(n=>n.classList.remove('lit','on'))}
function showBeat(b){all('.beats i').forEach((el,i)=>el.classList.toggle('on',i===b))}
function light(points){
 all('.lit').forEach(n=>n.classList.remove('lit'))
 for(let p of points){
  let n=$('.note[data-s="'+p.s+'"][data-f="'+p.f+'"]')
  if(n)n.classList.add('lit')
  document.querySelectorAll('.degrees button')[p.i]?.classList.add('lit')
 }
 // Follow the music, unless the player is looking at another part of the neck.
 let sc=$('.scroll'),lit=all('.note.lit')
 if(!sc||!lit.length||browsingNeck())return
 let [from,to]=noteExtent(sc,lit)
 if(from<sc.scrollLeft||to>sc.scrollLeft+sc.clientWidth)scrollNeck(sc,(from+to-sc.clientWidth)/2,slideQuery.matches)
}
function hear(points){
 stop();sound();if(points.length===1)pluck(points[0].m,ctx.currentTime);else strum(points,ctx.currentTime)
 light(points);flash=setTimeout(clearLight,1050)
}
const modal=$('#modal')
function popup(title,body){
 modal.innerHTML='<div class="modal-title"><h2 id="dialogHeading">'+title+'</h2><button data-do="close" aria-label="关闭">'+icon('close',23)+'</button></div><div class="modal-body">'+body+'</div>'
 if(!modal.open)modal.showModal()
}
function saved(){
 popup('我的收藏',favorites.length?favorites.map((o,i)=>{
  let l=lesson(o)
  return '<div class="saved"><button data-do="recall" data-id="'+i+'"><strong>'+l.title+'</strong><span>'+l.name+' · '+shapeLabel(o)+(o.mode===1&&o.pos<5?(o.layout==='legacy'?' · 原版':' · 图示'):'')+'</span></button><button data-do="remove" aria-label="移除收藏" data-id="'+i+'">'+icon('close')+'</button></div>'
 }).join(''):'<p>点击指板上方的爱心，收藏常练的和弦、琶音和音阶。</p>')
}
function settings(){
 popup('练习设置','<div class="setting">左手吉他指板<button data-do="left" aria-label="左手吉他指板" aria-pressed="'+prefs.reverse+'"><b class="switch"></b></button></div><div class="setting">显示其他音位<button data-do="others" aria-label="显示其他音位" aria-pressed="'+prefs[otherKey()]+'"><b class="switch"></b></button></div><div class="setting">播放时开启节拍器<button data-do="metro" aria-label="播放时开启节拍器" aria-pressed="'+prefs.metro+'"><b class="switch"></b></button></div><p>使用标准调弦，六弦至一弦依次为 E A D G B E。收藏与设置保存在当前浏览器。</p>')
}
function lessonSteps(){
 let l=current(),t=page===1?['先听一遍完整进行，跟着节拍数到四，每小节的第一拍只弹根音。','每小节弹一次完整和弦。换和弦前让手指贴近琴弦，缩短移动距离。','打开循环，第二遍只弹每个和弦的三音和七音，听相邻和弦之间的连接。']:mode===0?['切到「指法」，按实色圆点把手指放好。逐弦拨响，确认每个音都清楚。','切到「级数」，分解播放，依次唱出 '+l.points.map(p=>p.degree).join('、')+'。再同时弹响这个和弦。','点下方按钮，在相同根音上练习琶音。注意和弦中各音的排列顺序可能与琶音不同。']:mode===1?[shapeTip(l),'选择「上下行」，每拍弹一个音。上行时依次唱出 '+l.points.map(p=>p.degree).join('、')+'，下行时原路返回。','保持 '+l.title+' 不变，切到 '+caged[(l.pos+1)%5].label+'。找出两个指型共有的音，试着从这里换把。']:['以 60 BPM 上行，遇到根音时停一下，记住它在每根弦上的位置。','下行时先唱下一个音，再弹出来核对。连续弹准三次后把速度提高 5 BPM。','选三个相邻的音，自编一句两小节的旋律。保留节奏，把最后一个音改成根音。']
 popup('分步练习 · '+(page===1?'和弦进行':l.title),t.map((v,i)=>'<div class="step"><b>'+(i+1)+'</b><p>'+v+'</p></div>').join('')+'<button class="primary" data-do="advance">'+(page===1||mode===2?'开始慢练':mode===1?(l.type===7?'对比属七和弦':'回到和弦'):'练习同名琶音')+'</button>')
}
const quizSets=[[0,1,2],[0,1,2,3,4,5,6]]
function makeQuestion(){
 let set=quizSets[quizLevel],type=set[Math.floor(Math.random()*set.length)]
 question={root:Math.floor(Math.random()*12),mode:0,type,pos:0,answer:null}
}
function drawQuiz(){
 let answered=question?.answer!=null
 let txt=answered?(question.type===question.answer?'答对了！':'再听听这两个和弦'):'你听到了哪种和弦？'
 $('#view').innerHTML='<section class="panel quiz"><div class="quiz-top">'+group('level',['基础三种','进阶七种'],quizLevel)+'<span>答对 '+score[0]+' / '+score[1]+' 题</span></div><div class="quiz-body"><div class="sound-mark">'+icon('wave',44)+'</div><h2>'+txt+'</h2><p>'+(answered?'正确答案为 '+lesson(question).title+' · '+lesson(question).names.join('、'):'听清和弦的色彩，再选择和弦类型。')+'</p><div class="listen"><button class="primary" data-do="listen">'+icon('play',17)+(question?'再听一遍':'播放题目')+'</button>'+(answered&&question.type!==question.answer?'<button class="secondary" data-do="compare">听我的选择</button>':'')+'</div><div class="answers">'+quizSets[quizLevel].map(i=>'<button '+(!question||answered?'disabled':'')+' data-do="answer" data-id="'+i+'" class="'+(answered?(question.type===i?'right':question.answer===i?'wrong':''):'')+'"><strong>'+chords[i][1]+'</strong>'+chords[i][0]+'</button>').join('')+'</div>'+(answered?'<div class="listen"><button class="secondary" data-do="inspect">查看指板</button><button class="primary" data-do="next">下一题</button></div>':'')+'</div><div class="quiz-foot"><button data-do="reset">重新计分</button>'+volume()+'</div></section>'
}
function setType(v){
 types[mode]=v
 if(mode===0)types[1]=v
 if(mode===1){
  types[0]=v===7?2:v
  if(v===7&&positions[1]>=5)positions[1]=1
 }
}
function openLesson(o){
 mode=o.mode;setType(o.type);root=o.root;positions[mode]=o.pos
 if(mode===1&&o.layout)prefs.arpLayout=o.layout
 if(mode===0){if(o.pos>=3)dropPos=o.pos;else normalPos=o.pos}
 modal.close();page=0;location.hash='practice';stop(false);render()
}
function saveVolume(v){
 prefs.volume=v;if(ctx)master.gain.setTargetAtTime(v/100,ctx.currentTime,.01)
 if(v)lastVolume=v
 $('#volume').value=v;$('#volume').style.setProperty('--v',v+'%')
 $('[data-do=mute]').innerHTML=icon(v?'volume':'mute',22);write('prefs',prefs)
}
function tempo(v){prefs.bpm=Math.max(35,Math.min(220,Math.round(v||prefs.bpm)));$('#bpm').value=prefs.bpm;write('prefs',prefs);refreshTransport()}
document.addEventListener('input',e=>{if(e.target.id==='volume')saveVolume(+e.target.value)})
document.addEventListener('change',e=>{
 let v=+e.target.value
 if(e.target.id==='bpm'){tempo(v);return}
 switch(e.target.id){
  case 'root':root=v;break
  case 'ending':course.ending=v;loadStudy();break
  case 'studyKey':course.key=v;loadStudy();break
  case 'type':setType(v);break
  case 'position':positions[mode]=v;if(!mode)normalPos=v;break
  case 'strings':positions[0]=dropPos=3+4*v+(dropPos-3)%4;break
  case 'direction':direction=v;break
  case 'progRoot':progRoot=v;activeBar=0;break
  case 'progType':progType=v;activeBar=0;break
  default:return
 }
 stop(false);render()
})
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]')
 if(!b){if(e.target===modal)modal.close();return}
 let a=b.dataset.do,i=Number(b.dataset.id)
 switch(a){
  case 'tab':mode=i;if(mode===1&&positions[1]>=5)positions[1]=1;break
  case 'shape':positions[1]=shapeOrder[i];break
  case 'layout':
   prefs.arpLayout=i?'legacy':'chart'
   if(positions[1]>=5)positions[1]=1
   write('prefs',prefs);break
  case 'voicing':positions[0]=i?dropPos:normalPos;break
  case 'inversion':positions[0]=dropPos=3+4*dropIndex(dropPos)+i;break
  case 'display':display=i;break
  case 'note':hear([current().point(+b.dataset.s,+b.dataset.f)]);return
  case 'degree':hear([current().points.find(p=>p.i===i)]);return
  case 'region':course.position=i;loadStudy();break
  case 'feel':course.straight=i;loadStudy();break
  case 'hints':hideHints=!hideHints;render();syncVisuals();return
  case 'step':course.step=i;loadStudy();break
  case 'backOnly':backOnly=i;break
  case 'barStudy':stop();selectStudyBar(i);hear(study.bars[i].backing);return
  case 'pitch':{
   let j=Math.floor(i/8),k=i%8;stop();selectStudyBar(j);hear([study.bars[j].slots[k]]);all('.phrase')[j].querySelectorAll('.pitches button')[k].classList.add('now');return
  }
  case 'finishStep':stop();finishStep();break
  case 'again':modal.close();course.step=0;loadStudy();break
  case 'start':if(page===3){startStudy();return}run(page===1?'sequence':mode?'split':'chord');return
  case 'split':run('split');return
  case 'slower':tempo(prefs.bpm-5);return
  case 'faster':tempo(prefs.bpm+5);return
  case 'mute':saveVolume(prefs.volume?0:lastVolume);return
  case 'loop':case 'metro':case 'others':case 'left':{
   let k=a==='left'?'reverse':a==='others'?otherKey():a;prefs[k]=!prefs[k];write('prefs',prefs)
   if(a==='metro'||a==='loop'){
    updatePlayer();refreshTransport()
    if(!modal.open)notice((a==='metro'?'节拍器':'循环播放')+(prefs[k]?'已开启':'已关闭'))
   }else if(page!==2)refreshBoard()
   if(modal.open)settings()
   return
  }
  case 'bar':activeBar=i;refreshBoard();hear(current().points);return
  case 'settings':settings();return
  case 'close':modal.close();return
  case 'favorite':{
   let {mode,root,type,pos,layout}=current(),o={mode,root,type,pos,layout,caged:mode===1},idx=favorites.findIndex(f=>favId(f)===favId(o))
   if(idx>=0)favorites.splice(idx,1);else favorites.unshift(o)
   write('favorites',favorites);b.outerHTML=favButton(o);notice(idx>=0?'已取消收藏':'已加入我的收藏');return
  }
  case 'saved':saved();return
  case 'remove':favorites.splice(i,1);write('favorites',favorites);saved();if(page!==2)refreshBoard();return
  case 'recall':openLesson(favorites[i]);return
  case 'related':mode=2;types[2]=i;positions[2]=0;break
  case 'lesson':lessonSteps();return
  case 'advance':modal.close();if(!page&&mode!==2){setType(types[mode]);mode=1-mode;if(positions[1]>=5)positions[1]=1;break}tempo(60);stop();$('.panel').scrollIntoView({block:'end'});run(page?'sequence':'split');return
  case 'level':quizLevel=i;question=null;score=[0,0];break
  case 'reset':question=null;score=[0,0];break
  case 'next':case 'listen':case 'compare':{
   if(!question||a==='next')makeQuestion()
   let l=lesson({...question,type:a==='compare'?question.answer:question.type})
   stop(false);sound();strum(l.points,ctx.currentTime);drawQuiz();return
  }
  case 'answer':if(!question||question.answer!=null)return;question.answer=i;score[1]++;if(question.type===i)score[0]++;drawQuiz();return
  case 'inspect':openLesson(question);return
 }
 stop(false);render()
 if(['advance','related','finishStep','again'].includes(a))$('.panel').scrollIntoView({block:'start'})
})
function route(){stop(false);if(location.hash==='#arpeggios')mode=1;page=Math.max(0,hashes.indexOf(location.hash.slice(1)));render()}
window.addEventListener('hashchange',route)
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!e.repeat&&!modal.open&&!e.target.closest('button,select,input,a')){
  e.preventDefault();if(playing)stop();else if(page===2)$('[data-do=listen]').click();else $('#primary').click()
 }
})
slideQuery.addEventListener('change',()=>{if(page!==2)refreshBoard()})
window.addEventListener('DOMContentLoaded',route)
