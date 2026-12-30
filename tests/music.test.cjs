const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// Load the same shared script scope as the browser, without the UI or audio.
const source = ['music.js', 'connect.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '../docs', file), 'utf8')
).join('\n')
const {lesson, chords, arpeggios, scales, makeStudy, studies} =
  vm.runInNewContext(source + '\n;({lesson,chords,arpeggios,scales,makeStudy,studies})')
const keys = Array.from({length:12}, (_,i) => i)

test('CAGED anchors, ascending pitches and coverage in all keys', () => {
  const anchors = ['52','53','631','641','42']
  for (const root of keys) for (const type of arpeggios.keys()) for (const pos of anchors.keys()) {
    const a = lesson({mode:1, root, type, pos})
    const p = a.points
    assert.equal(p.filter(n=>n.i===0).map(n=>6-n.s).join(''), anchors[pos])
    assert.equal(new Set(p.map(n=>n.s)).size, 6)
    assert.equal(new Set(p.map(n=>n.i)).size, a.degrees.length)
    assert.ok(p.every((n,i)=>n.name && n.f>=0 && n.f<=20 && (!i || n.m>p[i-1].m)))
    if (a.degrees.includes('9')) {
      const ninths = p.filter(n=>n.degree==='9')
      assert.equal(ninths.length, 2)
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
      assert.ok(!s.tip.includes('undefined') && !s.link.includes('undefined'))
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
