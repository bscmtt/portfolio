import * as T from 'three'
import {Parts,label} from './models'
import type {Arrival} from './arrival'
import {print,texture} from './art'
import {platform} from './room'

const dark='#1c253d',metal='#86a4bd',linen='#fff0cc',purple='#53566e',mint='#477d77'
const flat:[number,number,number]=[0,0,0]

const smooth=T.MathUtils.smoothstep

function restaurant(root:T.Group){
  platform(root,true)
  const m=new Parts()
  m.box('#563a31',[5.6,3,.18],[0,1.51,-1.34],.075)
  for(let i=0;i<22;i++)m.box('#936449',[.075,2.95,.07],[-2.63+i*.25,1.5,-1.22])
  m.box('#254b4d',[5.54,1,.43],[0,.54,-.93],.1)
  m.box('#37605a',[5.54,.24,.94],[0,.49,-.55],.09)
  m.box('#2b2926',[3.11,1.05,.076],[0,2.24,-1.13],.035)
  label(root,print('ComforTables',dark,linen),2.92,.47,[0,2.49,-1.083])
  const service=new T.Group()
  root.add(service)
  ;[-1.74,0,1.74].map((x,i)=>{
    if(i!==1){
      const offset=x*1.22
      m.wire(dark,[[offset,2.37,.28],[offset,2.88,.28],[offset,2.88,-1.23]])
      m.add(new T.CylinderGeometry(.108,.29,.26,32),'#bb6540',[offset,2.16,.28])
      m.drum(linen,.24,.055,[offset,2.017,.28],flat)
      m.drum('#c39b60',.049,.14,[offset,2.35,.28],flat)
    }
    m.drum('#9f6849',.79,.125,[x,.97,.45],flat)
    m.drum(dark,.083,.9,[x,.47,.45],flat)
    m.drum(dark,.38,.07,[x,.035,.45],flat)
    for(const z of [.04,.87]){
      m.drum(linen,.235,.05,[x,1.055,z],flat)
      m.box(metal,[.04,.024,.33],[x+.32,1.05,z])
    }
    for(const dx of [-.26,.26])for(const z of [1.32,1.91])
      m.box(dark,[.069,.58,.069],[x+dx,.29,z])
    m.box(mint,[.7,.12,.76],[x,.59,1.6],.05)
    m.box(mint,[.7,.65,.1],[x,.88,1.95],.05)
    m.box(dark,[.29,.21,.062],[x,1.15,.42],.03)
    label(root,print('0'+(i+1),dark,linen),.27,.18,[x,1.15,.46]).name='table'+(i+1)
    m.finish(root).name='table'+(i+1)
    // Brass fixtures, stemware and folded napkins.
    for(const z of [.04,.87]){
      m.box('#d6b69b',[.09,.027,.29],[x-.32,1.06,z],.01)
      m.drum('#d8e6e3',.063,.014,[x+.41,1.05,z+.13],flat)
      m.drum('#a3b1b1',.011,.125,[x+.41,1.11,z+.13],flat)
      m.add(new T.CylinderGeometry(.062,.04,.097,14),'#b6ced0',[x+.41,1.213,z+.13])
      if(i===1){
        const dish=new Parts()
        dish.drum('#bc5d29',.185,.038,[0,.02,0],flat)
        dish.drum('#f3c878',.16,.012,[0,.042,0],flat)
        for(let j=0;j<4;j++)dish.drum('#8c3822',.038,.017,[.10*Math.cos(1.6*j),.052,.10*Math.sin(1.6*j)],flat)
        dish.finish(service).position.set(0,0,z)
      }
    }

    m.finish(root)
  })
  const ticket=label(root,print('02  /  2 × Margherita',dark,'#faca91'),2.92,.47,[0,2.018,-1.081])
  const glow=new T.PointLight('#ffc184',0,2.3)
  glow.position.set(0,1.94,.39)
  root.add(glow)
  return (_t:number,{show}:Arrival)=>{
    glow.intensity=.45+1.6*smooth(show,.04,.28)
    ticket.scale.y=smooth(show,.08,.28)
    const served=smooth(show,.28,.66)
    service.visible=served>0
    service.position.set(-2.6*(1-served),1.09+.32*(1-served),0)
    service.scale.setScalar(smooth(show,.32,.46))
  }
}

function dental(root:T.Group){
  platform(root)
  const m=new Parts()
  m.box('#abcfdb',[5.46,3,.2],[0,1.5,-1.36],.085)
  m.box('#f5fcff',[5.19,.93,.8],[0,.49,-.83],.04)
  for(let i=0;i<6;i++){
    m.box(metal,[.815,.8,.04],[-2.09+i*.835,.49,-.408],.02)
    m.box(linen,[.33,.047,.05],[-2.09+i*.835,.78,-.37])
  }
  m.box(dark,[1.72,1.1,.14],[1.44,2,-1.18],.055)
  label(root,print('Dental',dark,linen),1.31,.38,[1.44,2.22,-1.1])
  m.drum(metal,.64,.24,[0,.15,1],flat)
  m.drum(linen,.25,.68,[0,.56,1],flat)
  m.box(mint,[1.6,.31,1.03],[0,1,1],.145)
  m.box(mint,[1.43,.31,1.03],[-1.2,1.46,1],.145,[0,0,-.8])
  m.box(mint,[.54,.24,.68],[-1.79,2.05,1],.1,[0,0,-.8])
  m.box(mint,[1.12,.21,.9],[1.22,.72,1],.095,[0,0,-.54])
  m.wire(linen,[[-2.26,1,-.85],[-2.26,2.84,-.74],[-1.13,3.04,.93],[-.81,2.69,1]],.065)
  m.box(linen,[.79,.18,.55],[-.77,2.64,1],.087,[0,0,.32])
  for(const s of [-1,1])m.drum('#fff1aa',.11,.07,[-.77+s*.18,2.53+s*.054,1], [0,0,.32])
  m.finish(root)
  const slot=label(root,print('10:30',dark,'#83e3c9'),1.44,.52,[1.44,1.79,-1.084])
  const lampLight=new T.PointLight('#dbf9ff',0,2.5)
  lampLight.position.set(-.77,2.38,1)
  root.add(lampLight)
  m.box('#dde8e9',[5.38,.075,.94],[0,.99,-.8],.018)
  for(const x of [-1.4,-1.18,-.96]){
    m.drum('#f4f4ed',.084,.26,[x,1.145,-.8],flat)
    m.drum('#425c76',.053,.06,[x,1.305,-.8],flat)
    m.drum(mint,.086,.084,[x,1.148,-.8],flat)
  }
  m.drum(metal,.043,1.61,[1.98,.805,-.1],flat)
  m.box('#eaf3f3',[1.04,.068,.62],[1.83,1.61,-.1],.026)
  for(let i=0;i<4;i++)m.box(dark,[.56,.026,.022],[1.84,1.66,-.32+i*.118])
  m.wire(metal,[[1.65,1.61,.12],[1.77,.67,.23],[2.25,.41,.27],[2.26,1.61,.10]],.021)
  m.finish(root)
  return (_t:number,{show}:Arrival)=>{
    slot.scale.y=smooth(show,.12,.34)
    lampLight.intensity=2.8*smooth(show,.31,.62)
  }
}

function scanner(root:T.Group){
  platform(root)
  const m=new Parts()
  m.box(dark,[4.6,.68,2.78],[0,.37,.45],.15)
  m.box(metal,[3.98,.1,2.4],[0,.74,.45],.04)
  m.box(linen,[2.45,.04,2.03],[0,.82,.48])
  // The illustrative scan and its JSON output use the same sample field.
  const record={id:2048}
  const paper=label(root,texture(g=>{
    g.fillStyle='#fff9eb';g.fillRect(0,0,512,512)
    g.fillStyle=dark;g.font='bold 54px monospace';g.fillText('DOC.',34,76)
    g.fillRect(34,99,444,4)
    g.fillStyle='#9ee5d8';g.fillRect(28,124,457,91)
    g.fillStyle=dark;g.font='bold 60px monospace';g.fillText('ID  '+record.id,46,190)
    for(let i=0;i<5;i++){
      g.fillStyle=i%2?'#a1aeb7':'#6c7d8b'
      g.fillRect(34,255+i*34,i===4?232:438,12)
    }
    for(let i=0;i<32;i++)g.fillRect(310+i*5,436,1+i%4,45)
  },512,512),2.42,2,[0,.85,.48])
  paper.rotation.x=-Math.PI/2
  for(const x of [-2,2])m.box(purple,[.27,1.94,.37],[x,1.57,-.72],.074)
  m.box('#474358',[4.3,.74,.45],[0,2.49,-.72],.084)
  label(root,print('ComfortAI',dark,linen),3.7,.56,[0,2.49,-.49])
  m.finish(root)
  const beam=new T.Mesh(new T.BoxGeometry(2.62,.045,.086),new T.MeshBasicMaterial({color:'#27ffe7'}))
  root.add(beam)
  m.box(dark,[3.64,.76,.14],[0,1.89,-.71],.032)
  m.finish(root)
  const readout=label(root,print('OCR',dark,'#99f5db'),1.4,.51,[0,1.84,-.59])
  const result=label(root,print(JSON.stringify(record),dark,'#99f5db'),3.52,.62,[0,1.84,-.59])
  const traceLight=new T.PointLight('#5cfeec',0,1.1)
  root.add(traceLight)
  return (_t:number,{show}:Arrival)=>{
    beam.position.set(0,.91,-.5+2*smooth(show,0,.7))
    traceLight.position.copy(beam.position)
    traceLight.position.y+=.21
    traceLight.intensity=.68*(1-smooth(show,.57,.72))
    readout.scale.y=1-smooth(show,.35,.47)
    result.scale.y=smooth(show,.47,.66)
  }
}

// Three businesses share one cutaway model and a single scroll stop.
export function projects(root:T.Group){
  const rooms=[restaurant,dental,scanner].map((build,i)=>{
    const part=new T.Group()
    root.add(part)
    const tick=build(part)
    const scale=i===0?.73:.45
    part.scale.setScalar(scale)
    part.position.set([0,-1.39,1.39][i],i===0?1.82:.12,i===0?-.38:.36)
    return tick
  })
  const frame=new Parts()
  frame.box('#283345',[5.75,.16,2.55],[0,.008,.38],.045)
  frame.box('#354057',[5.75,.115,2.62],[0,1.713,.35],.03)
  for(const x of [-2.82,0,2.82]){
    frame.box('#586579',[.078,1.65,.1],[x,.865,1.58],.012)
    frame.box('#586579',[.078,1.65,.1],[x,.865,-.79],.012)
  }
  frame.box('#e2bd87',[5.68,.026,.046],[0,1.67,1.67])
  // Recessed upper floor, brick piers and a shared cornice frame the shops.
  frame.box('#283345',[5.65,1.68,.10],[0,.85,-.86])
  frame.box('#3c4656',[4.69,.13,2.72],[0,4.11,-.18],.025)
  frame.box('#efb880',[4.53,.036,.042],[0,4.051,1.19])
  for(const s of [-1,1]){
    frame.box('#704e40',[.17,2.32,2.52],[s*2.15,2.91,-.21],.035)
    frame.box('#91634a',[.26,2.29,.21],[s*2.15,2.91,1.06],.025)
    for(let i=0;i<9;i++)frame.box('#634539',[.27,.02,.22],[s*2.15,1.91+i*.24,1.06])
    frame.box('#293548',[.44,.38,1.81],[s*2.54,1.94,.37],.032)
    for(let i=0;i<7;i++){
      frame.add(new T.SphereGeometry(.19,10,7).scale(1,1.1+.52*Math.sin(i*3),1.35),
        i%2?'#416856':'#567865',[s*2.54,2.17,-.37+.24*i])
    }
  }
  frame.finish(root)
  return (time:number,cue:Arrival)=>{
    rooms.forEach((tick,i)=>{
      const show=smooth(cue.show,.19*i,.19*i+.54)
      tick(time,{...cue,show})
    })
  }
}
