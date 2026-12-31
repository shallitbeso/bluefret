const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// Load the same shared script scope as the browser, without the UI or audio.
const source = ['music.js', 'connect.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '../docs', file), 'utf8')
).join('\n')
const {lesson, chords, arpeggios, scales, makeStudy, studies, sequences, progressionChords} =
  vm.runInNewContext(source + '\n;({lesson,chords,arpeggios,scales,makeStudy,studies,sequences,progressionChords})')
const keys = Array.from({length:12}, (_,i) => i)

test('CAGED anchors, ascending pitches and coverage in all keys', () => {
  const anchors = ['52','53','631','641','42']
  for (const layout of ['chart','legacy']) for (const root of keys) for (const type of arpeggios.keys()) for (const pos of anchors.keys()) {
    const a = lesson({mode:1, root, type, pos, layout})
    const p = a.points
    assert.equal(p.filter(n=>n.i===0).map(n=>6-n.s).join(''), layout==='chart'&&type===0&&pos===4?'641':anchors[pos])
    assert.equal(new Set(p.map(n=>n.s)).size, 6)
    assert.equal(new Set(p.map(n=>n.i)).size, a.degrees.length)
    assert.ok(p.every((n,i)=>n.name && n.f>=0 && n.f<=20 && (!i || n.m>p[i-1].m)))
    if (a.degrees.includes('9')) {
      const ninths = p.filter(n=>n.degree==='9')
      assert.equal(ninths.length, layout==='chart'&&pos>=3?3:2)
      assert.ok(ninths.every(n=>n.m%12===(root+2)%12))
    }
  }
})

test('Drop 2 on three adjacent string sets in all four inversions', () => {
  for (const root of keys) for (const type of chords.keys()) for (let pos=3;pos<15;pos++) {
    const p=lesson({mode:0,root,type,pos}).points
    assert.equal(p[0].i,(pos-3)%4)
    assert.equal(new Set(p.map(n=>n.i)).size,4)
    assert.ok(p.every((n,i)=>n.s===Math.floor((pos-3)/4)+i && n.name && n.f>=0 && n.finger<=4))
    const closed=[p[1].m,p[2].m,p[0].m+12,p[3].m]
    assert.ok(closed.every((m,i)=>!i || m>closed[i-1]))
    assert.ok(closed[3]-closed[0]<12)
  }
})

test('Single- and double-octave scales end on the expected tonic', () => {
  for (const root of keys) for (const type of scales.keys()) for (const pos of [0,1,2]) {
    const p=lesson({mode:2,root,type,pos}).points
    assert.equal(p[0].m%12,root)
    assert.equal(p.at(-1).m-p[0].m, pos===2?24:12)
    assert.ok(p.every((n,i)=>n.name && (!i || n.m>p[i-1].m)))
  }
})

test('All 1,080 ii–V–I studies use five distinct positions and match the selected ending', () => {
  for (const key of keys) for (const level of studies.keys()) for (const ending of [0,1,2]) {
    const positions=new Set()
    let reference
    for(let pos=0;pos<5;pos++){
      const s=makeStudy(level,key,pos,ending)
      assert.ok(s.bars.every(bar=>bar.title && !bar.title.includes('undefined')))
      assert.equal(s.bars.length,ending===2?3:4)
      const pitches=s.bars.flatMap(b=>b.slots).filter(Boolean)
      positions.add(pitches.map(n=>[n.s,n.f].join(':')).join(','))
      const contour=pitches.map(n=>n.m-pitches[0].m).join(',')
      reference??=contour
      assert.equal(contour,reference)
      if(ending!==2){
        const vi=s.bars[3]
        assert.equal(vi.root,(key+9)%12)
        assert.equal(vi.type,ending===0?1:2)
        assert.ok(Math.abs(pitches.at(-1).m-pitches[0].m)<=2)
      }
      for (const b of s.bars) {
        assert.ok(b.points.every(n=>n.name && n.finger>=1 && n.finger<=4 && n.f>=b.range[0] && n.f<=b.range[1]))
        assert.equal(b.slots.length,level===5?8:4)
        assert.deepEqual(new Set(b.backing.map(n=>n.m%12)),new Set(b.pcs))
      }
    }
    assert.equal(positions.size,5)
  }
})

test('C reference charts from strings 6 to 1, in A G E D C order', () => {
  const charts = {
    maj7: ['3,7 3,7 5 4,5 5 3,7','7,8 7 5,9 5 5,8 7,8','7,8 7,10 9,10 9 8 7,8','8,12 10 9,10 9,12 12 8,12','12,15 14,15 14 12 12,13 12,15'],
    m7: ['3,6 3,6 5 3,5 4 3,6','6,8 6 5,8 5,8 8 6,8','8,11 10 8,10 8 8,11 8,11','11 10,13 10,13 12 11,13 11','15 13,15 13 12,15 13,16 15'],
    '7': ['3 1,3 2,5 3,5 5 3,6','6,8 7 5,8 5,9 8 6,8','8 7,10 8,10 9 8,11 8','12 10,13 10,14 12 11,13 12','12,15 13,15 14 12,15 13 12,15'],
    '9': ['3,6 3,5 2,5 3,5 3,5 3,6','6,8 5,7 5,8 5,7 5,8 6,8','8,10 7,10 8,10 7,9 8,11 8,10','10,12 10,13 10,12 9,12 11,13 10,12','12,15 13,15 12,14 12,15 13,15 12,15']
  }
  for (const [symbol,forms] of Object.entries(charts)) {
    const type=arpeggios.findIndex(row=>row[1]===symbol)
    forms.forEach((frets,index)=>{
      const pos=(index+1)%5
      const a=lesson({mode:1,root:0,type,pos})
      assert.equal([0,1,2,3,4,5].map(s=>a.points.filter(n=>n.s===s).map(n=>n.f).join(',')).join(' '), frets)
      if(pos===2 && ['maj7','7'].includes(symbol)){
        const alt=a.alternate
        assert.equal([6-alt.s,alt.f].join('/'),symbol==='maj7'?'3/9':'2/5')
        assert.equal(a.points.filter(n=>n.m===alt.m).length,1)
      }else assert.equal(a.alternate,null)
    })
  }
})

test('Changing quality moves only the indicated degree on the same string',()=>{
  for(const root of keys) for(let pos=0;pos<5;pos++){
    const get=symbol=>lesson({mode:1,root,pos,type:arpeggios.findIndex(row=>row[1]===symbol)})
    for(const [from,to,degree] of [['m7','m7♭5','5'],['m7♭5','dim7','♭7'],['7','6','♭7'],['m7','m6','♭7']]){
      const a=get(from),b=get(to)
      assert.equal(b.points.length,a.points.length)
      a.points.forEach((n,i)=>{
        assert.equal(b.points[i].s,n.s)
        assert.equal(b.points[i].f,n.f-Number(n.degree===degree))
      })
      if(b.alternate)assert.equal(b.points.filter(n=>n.m===b.alternate.m).length,1)
    }
  }
})

test('Shell chords use only root, third and seventh or sixth on both string sets', () => {
  const intervals=[[4,11],[3,10],[4,10],[3,10],[3,9],[4,9],[3,9]]
  for(const root of keys) for(const type of chords.keys()) for(const pos of [15,16]){
    const shell=lesson({mode:0,root,type,pos})
    const [third,upper]=intervals[type]
    const p=shell.points, fifthString=pos===15
    assert.deepEqual(Array.from(p,n=>n.s),fifthString?[1,2,3]:[0,2,3])
    assert.equal(p[0].m%12,root)
    assert.deepEqual(Array.from(p,n=>n.m-p[0].m),fifthString?[0,third,upper]:[0,upper,third+12])
    assert.equal(shell.names.length,3)
    assert.ok(p.every(n=>n.f>=1 && n.f<=14 && n.finger>=1 && n.finger<=4 && shell.names[n.i]===n.name))
    assert.deepEqual(new Set(p.map(n=>n.i)),new Set([0,1,2]))
    assert.ok(shell.degrees.every(d=>!d.includes('5')))
  }
})

test('ii–V–I cycles end on VI7 or vi7 in every key', () => {
  const dominant=sequences.findIndex(s=>s[1]==='ii7 V7 Imaj7 VI7')
  const minor=sequences.findIndex(s=>s[1]==='ii7 V7 Imaj7 vi7')
  for(const key of keys){
    for(const [index,lastType] of [[dominant,2],[minor,1]]){
      const bars=progressionChords(key,index)
      assert.deepEqual(Array.from(bars,b=>(b.root-key+12)%12),[2,7,0,9])
      assert.deepEqual(Array.from(bars,b=>b.type),[1,2,0,lastType])
      const last=bars[3]
      const sounded=new Set(last.points.map(n=>(n.m-last.root)%12))
      assert.deepEqual(sounded,new Set([0,lastType===2?4:3,7,10]))
      assert.equal(last.names[1].at(0),bars[2].names[0].at(0))
    }
  }
  assert.deepEqual(Array.from(progressionChords(0,dominant),b=>b.title),['Dm7','G7','Cmaj7','A7'])
  assert.deepEqual(Array.from(progressionChords(0,minor),b=>b.title),['Dm7','G7','Cmaj7','Am7'])
  assert.deepEqual(Array.from(progressionChords(6,dominant),b=>b.title),['G♯m7','C♯7','F♯maj7','D♯7'])
})
