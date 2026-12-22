import {room,platform} from './room'
import type { Arrival } from './arrival'
import * as T from 'three'
import { Parts, label, lamp, rack, computer, disks } from './models'
import { print, texture } from './art'

const ink='#152038', paper='#f6e8cd', violet='#7954ca', orange='#ff803d', steel='#99aec3'
const flat:[number,number,number]=[0,0,0]

export function desk(host:T.Group){
  const m=new Parts()
  platform(host,true)
  const light=new T.PointLight('#ffbb55',3,2.4)
  light.position.set(-1.54,2.54,-.48)
  host.add(light)
  const books:T.Group[]=[]
  const wood='#c18b62', brass='#ffb456'
  m.box(ink,[1.97,.086,.78],[2.04,1.115,1.54],.04)
  m.box(wood,[4.96,.17,2.52],[0,1.08,.12],.06)
  m.box('#75422e',[4.85,.1,2.43],[0,.96,.12],.03)
  for(const x of [-2.18,2.18])for(const z of [-.9,1.1])
    m.box(ink,[.15,.98,.15],[x,.49,z],.03)
  m.box('#284873',[1.18,.87,1.86],[-1.61,.48,.12],.045)
  for(const y of [.29,.69]){
    m.box(violet,[1.09,.34,.08],[-1.61,y,1.08],.025)
    m.box(steel,[.33,.047,.07],[-1.61,y,1.14],.01)
  }
  m.finish(host)
  for(let i=0;i<3;i++){
    const book=new T.Group()
    host.add(book)
    books.push(book);book.name='books'
    const color=[ink,orange,violet][i]
    book.position.set(-1.64,1.305+i*.286,.68)
    book.rotation.y=[.03,-.12,.13][i]
    m.box(paper,[1.33,.2,1.04],[0,0,0],.02)
    for(const sign of [-1,1])m.box(color,[1.42,.04,1.09],[0,sign*.115,0],.016)
    m.box(color,[1.42,.27,.12],[0,0,.52],.04)
    label(book,print(['UNIFE','ALGO','RETI'][i],color,paper),.78,.21,[0,0,.585])
    m.finish(book)
  }
  // Hinged reading lamp, notebook and pencil.
  m.drum(ink,.3,.09,[-2,1.21,-.65],flat)
  m.wire(orange,[[-2,1.24,-.65],[-2.25,2.7,-.65],[-1.73,3.06,-.55]],.054)
  m.drum(ink,.13,.2,[-2.25,2.7,-.65])
  m.add(new T.CylinderGeometry(.13,.36,.43,20),orange,[-1.67,2.90,-.55],[0,0,.41])
  m.drum('#fff1aa',.33,.055,[-1.58,2.69,-.55],[0,0,.41])
  m.box(paper,[1.18,.055,.86],[-.17,1.2,.81],.024)
  for(let i=0;i<5;i++)m.box(steel,[.83,.009,.021],[-.23,1.23,.54+.125*i])
  m.box(brass,[.97,.047,.052],[-.22,1.20,1.30],.016,[0,-.31,0])
  m.finish(host).name='light'
  const page=new T.Group()
  host.add(page);page.name='notes'
  page.position.set(-.17,1.235,.81)
  m.box('#fff7e2',[.53,.014,.83],[.27,0,0],.006)
  for(let i=0;i<5;i++)m.box(steel,[.36,.005,.014],[.27,.009,-.28+.125*i])
  m.finish(page)
  // The turning page uncovers a route from the notebook to the network port.
  const diagram=new T.Group()
  diagram.name='notes'
  host.add(diagram)
  const route=new T.CatmullRomCurve3([
    [-.04,1.255,1.08],[.23,1.255,.95],[.03,1.255,.71],[.26,1.255,.56],
    [.42,1.25,.42],[.69,1.24,.12],[.63,1.26,.42]
  ].map(p=>new T.Vector3(...p)),false,'catmullrom',.18)
  const line=new T.Mesh(new T.TubeGeometry(route,54,.023,6),new T.MeshBasicMaterial({color:'#19d9d4'}))
  diagram.add(line)
  const nodes=route.points.map(v=>{
    const dot=lamp(diagram,ink,[v.x,v.y,v.z],.055)
    dot.scale.y=.35
    return dot
  })
  const pulse=lamp(diagram,orange,[0,0,0],.065)
  const pool=new T.Mesh(new T.CircleGeometry(.7,40),new T.MeshBasicMaterial({color:'#ffdc80',transparent:true,opacity:.2,depthWrite:false}))
  pool.rotation.x=-Math.PI/2
  pool.position.set(-1.09,1.169,-.35)
  host.add(pool)
  const keyboard=new T.Group()
  host.add(keyboard)
  keyboard.name='keyboard'
  keyboard.position.set(1.44,1.172,.035)
  keyboard.rotation.y=.94
  m.box(steel,[1.92,.078,1.16],[0,.04,.55],.042)
  m.box(ink,[1.74,.015,.645],[0,.08,.428],.018)
  for(let j=0;j<4;j++)for(let i=0;i<12;i++)
    m.box(i===11&&j===2?orange:'#394461',[.121,.03,.125],[(i-5.5)*.142,.1,.2+j*.15],.012)
  m.box('#687991',[.66,.012,.293],[0,.081,.922],.021)
  m.finish(keyboard)
  const pc=new T.Group()
  keyboard.add(pc)
  pc.position.y=.08
  pc.rotation.x=-.19
  m.box(steel,[1.92,1.26,.072],[0,.63,0],.045)
  m.box(ink,[1.84,1.18,.024],[0,.63,.039],.017)
  m.box(violet,[1.75,.044,.014],[0,1.15,.056])
  m.finish(pc)
  const rows=Array.from({length:6},(_,i)=>{
    const w=[1.17,.77,1.04,.63,.94,.46][i]
    m.box(i%2?orange:'#bea4ff',[.22,.058,.02],[.11,0,0])
    m.box(paper,[w,.054,.02],[.29+w/2,0,0])
    const row=m.finish(pc)
    row.position.set(-.79+(i%3)*.105,1.005-i*.154,.062)
    return row
  })
  const chair=new T.Group()
  host.add(chair)
  m.drum(ink,.38,.07,[0,.06,0],flat)
  m.drum(steel,.075,.49,[0,.29,0],flat)
  m.box(violet,[.9,.15,.86],[0,.55,0],.07)
  m.box(ink,[.11,.76,.14],[.39,.83,0],.03)
  m.box(violet,[.17,.56,.82],[.42,1.15,0],.08)
  m.finish(chair)
  return (_t:number,cue:Arrival)=>{
    page.rotation.z=Math.PI*T.MathUtils.smoothstep(cue.study.work,.41,.69)
    diagram.visible=page.rotation.z>1.55
    const link=T.MathUtils.smoothstep(cue.show,.51,.79)
    line.geometry.setDrawRange(0,36*Math.floor(link*54))
    route.getPoint(link,pulse.position)
    nodes.forEach((v,i)=>{
      v.visible=i<4 || link>=i/6
      v.material.color.set(link>=i/6?'#005b78':ink)
    })
    pool.material.opacity=.13+.33*cue.study.sit
    chair.position.set(3.43-.91*cue.study.sit,0,.63)
    chair.position.y=.12*cue.study.sit
    chair.scale.setScalar(cue.study.sit)
    rows.forEach((row,i)=>{
      row.scale.x=1-cue.study.sit*(1-T.MathUtils.clamp(1+5*cue.study.work-i,0,1))
      row.visible=row.scale.x>.01
    })
  }
}

export function menu(host:T.Group) {
  const m=new Parts()
  m.box(ink,[2.94,4,.27],[0,2,0],.13)
  label(host,texture(g=>{
    g.fillStyle=paper
    g.fillRect(0,0,400,560)
    g.fillStyle=ink
    g.font='bold 54px monospace'
    g.fillText('MENU',32,80)
    g.fillStyle=orange
    g.fillRect(32,101,336,7)
    for(const [i,name] of ['Pizza','Pasta','Insalata','Gelato'].entries()){
      const y=178+i*104
      g.fillStyle=ink
      g.font='bold 32px monospace'
      g.fillText(name,35,y)
      g.fillText(['8,50','9,00','6,00','4,50'][i],291,y)
      g.fillStyle=steel
      g.fillRect(35,y+18,207,9)
      g.fillRect(35,y+36,139,8)
    }
  },400,560),2.65,3.71,[0,2,.14])
  m.finish(host)
  m.box('#38ffc7',[3.2,.047,.085],[0,0,.225],.02)
  for(const x of [-1.56,1.56])m.box(orange,[.15,.24,.31],[x,0,.17],.04)
  const scan=m.finish(host)
  return(t:number)=>{scan.position.y=1.77+1.43*Math.sin(1.63*t)}
}

export function systems(host:T.Group){
  const cabinet=new T.Group(),city=new T.Group()
  host.add(cabinet,city)
  const server=rack(cabinet),lights=network(city)
  const tip=new T.Vector3(),release=new T.Vector3(0,1.95,1.18),inlet=new T.Vector3(-1.94,.32,1.56)
  const packet=lamp(host,orange,[0,0,0],.115)
  return (t:number,cue:Arrival,_hand:T.Vector3,_opening:T.Vector3,second:T.Vector3)=>{
    const {lift,rotation,vanish,reveal,signal}=cue.net
    cabinet.visible=vanish<1
    if(cabinet.visible){
      const size=(1-.685*lift)*(1-vanish)
      // The base of the rack spreads into a street block as its height falls.
      cabinet.scale.set(1+.39*vanish,size,1+.12*vanish)
      cabinet.rotation.y=rotation
      tip.set(.15,.38,.24)
      cabinet.position.copy(tip).multiplyScalar(lift)
      cabinet.position.y-=.05*size*lift
      server(t,cue,second)
      if(!signal)release.set(0,1.95,1.18).add(cabinet.position)
    }
    packet.visible=signal>0 && signal<1
    if(packet.visible){
      packet.position.lerpVectors(release,inlet,signal)
      packet.position.y+=.88*4*signal*(1-signal)
    }
    const district=Math.max(reveal,.91*vanish)
    city.visible=district>0
    if(!city.visible)return
    city.scale.set(.74+.26*district,district,.8+.2*district)
    lights(t,cue,district)
  }
}

function network(host:T.Group){
  const m=new Parts(), fibreColor='#ab89ff', beaconColor='#caadff'
  const step=T.MathUtils.smoothstep
  // A cutaway city block. The fibre runs return to the distribution cabinet.
  m.box(ink,[5.08,.35,3.04],[0,.24,0],.15)
  m.box('#405675',[4.96,.14,2.96],[0,.43,0],.06)
  for(const z of [-.83,.23])m.box('#23334d',[4.62,.02,.94],[0,.51,z],.01)
  for(let i=0;i<10;i++)m.box(paper,[.21,.02,.045],[-2.14+i*.45,.525,.94])
  m.box(ink,[.57,.29,.12],[-2,.31,1.52],.04)
  m.finish(host)
  const blocks=[[1.39,-.61,1.26],[.84,.22,.85],[.36,-.76,2.26],[-.44,.22,1.49],[-.74,-.74,1.85],[-1.55,-.55,1.05]]
  // Each amber drive indicator travels to one actual window on a facade.
  const leds=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:'#ffc279'}),30)
  leds.frustumCulled=false
  host.add(leds)
  const pixel=new T.Object3D()
  const from=new T.Vector3(),to=new T.Vector3()
  const rackAxis=new T.Vector3(0,1,0)
  const towers=blocks.map(([x,z,h],i)=>{
    m.box(i%2?violet:'#6587ad',[.72,h,.68],[x,.53+h/2,z],.048)
    m.box(ink,[.78,.09,.75],[x,.55+h,z],.025)
    m.box(steel,[.4,.15,.38],[x,.66+h,z],.03)
    if(i===2)m.drum(steel,.04,.48,[x,.94+h,z],flat)
    const building=new T.Group()
    host.add(building)
    m.finish(building)
    for(let y=.74;y<h+.48;y+=.26){
      for(const dx of [-.19,0,.19])m.box('#ffffff',[.115,.115,.025],[x+dx,y,z+.345])
      m.box('#ffffff',[.022,.094,.42],[x+.361,y,z])
    }
    const windows=m.finish(building)
    const path=new T.CatmullRomCurve3([new T.Vector3(-2,.31,1.59),new T.Vector3(-1.83,.16+.038*i,1.57),new T.Vector3(x,.16+.038*i,1.57),new T.Vector3(x,.54,1.31),new T.Vector3(x,.55,z+.38)],false,'catmullrom',.16)
    const fibre=new T.Mesh(new T.TubeGeometry(path,34,.016,5),new T.MeshBasicMaterial({color:fibreColor}))
    host.add(fibre)
    const signal=lamp(host,orange,[0,0,0],.068)
    return {path,fibre,windows,signal,building,lit:new T.Color(i%2?fibreColor:beaconColor)}
  })
  const beacon=lamp(host,orange,[.36,3.44,-.76],.087)
  const waves=[.26,.49,.72].map(r=>{
    m.add(new T.TorusGeometry(r,.046,8,28,1.84),beaconColor,[0,0,0],[0,0,.65])
    const ring=m.finish(host)
    ring.position.copy(beacon.position)
    ring.material.emissive.set('#5935a0')
    return ring
  })
  const barrier=new T.Group()
  host.add(barrier)
  barrier.position.set(-1.06,.53,1.04)
  barrier.rotation.y=-.46
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    m.box(i%2?'#f57236':'#ffaf50',[.49,.246,.21],[(j-1)*.52+(i%2-.5)*.24,.14+i*.28,0],.025)
  m.finish(barrier)
  const blocked=Array.from({length:3},()=>{
    m.add(new T.OctahedronGeometry(.145),'#ff4c43',[0,0,0])
    const bit=m.finish(host)
    bit.material.emissive.set('#bc2522')
    return bit
  })
  return (t:number,cue:Arrival,district:number)=>{
    const {flow}=cue.net
    const transition=step(cue.net.vanish+.45*cue.net.reveal,0,1.45)
    leds.visible=transition>0 && flow<.72
    towers.forEach(({path,fibre,windows,signal,building,lit},i)=>{
      const rise=step(district,.02+i*.026,.79+i*.022)
      building.scale.y=Math.max(.001,rise)
      building.position.y=.53*(1-rise)
      if(leds.visible){
        const [x,z,height]=blocks[i]
        for(let j=0;j<5;j++){
          const row=j<2?j:j+1
          const level=Math.floor(j/2)
          from.set(-1.047+(5-i)*.319,(.446+row*.536)*(1-.685*cue.net.lift),1.395)
          from.applyAxisAngle(rackAxis,cue.net.rotation)
          to.set(x+(j%2?0:-.19),.74+Math.min(level,Math.floor((height-.26)/.26))*.26,z+.366)
          pixel.position.lerpVectors(from,to,transition)
          pixel.position.y+=Math.sin(Math.PI*transition)*(.36+.07*j)
          pixel.position.divide(host.scale)
          pixel.scale.set(.158-.043*transition,.034+.081*transition,.018)
          pixel.scale.divide(host.scale).multiplyScalar(1-step(flow,.59,.72))
          pixel.updateMatrix()
          leds.setMatrixAt(i*5+j,pixel.matrix)
        }
      }
      const f=step(flow,i*.07,.24+i*.07)
      windows.material.color.set('#243857').lerp(lit,step(f,.49,.95))
      fibre.geometry.setDrawRange(0,30*Math.floor(f*34))
      signal.visible=f>0
      path.getPoint(f===1 ? (t*.55+i*.19)%1 : f,signal.position)
    })
    if(leds.visible)leds.instanceMatrix.needsUpdate=true
    beacon.visible=flow>.31
    waves.forEach((w,i)=>w.scale.setScalar(step(flow,.31+i*.065,.4+i*.065)*(1+.046*Math.sin(t*5-i))))
    barrier.visible=flow>.48
    barrier.scale.y=step(flow,.48,.67)
    blocked.forEach((bit,i)=>{
      const f=step(flow,.56+.064*i,.85+.064*i)
      bit.visible=f>0 && f<1
      bit.position.set(-1.83-1.42*Math.abs(f*2-1),.87+.34*i+Math.max(0,f-.5)*1.58,1.16)
      bit.rotation.set(4*f,6*f,3*f)
      bit.scale.setScalar(Math.sin(Math.PI*f))
    })
  }
}

export function workstation(host:T.Group,retro=false){
  room(host,retro)
  const m=new Parts(), metal='#354158', shell='#181c2a', trim='#a383ff'
  const wood='#c18b62'
  m.box(wood,[5.28,.16,2.4],[0,1.12,.04],.065)
  m.box('#754832',[5.18,.06,2.31],[0,1.025,.04],.02)
  for(const x of [-2.28,2.28]){
    m.box(metal,[.2,1.02,.37],[x,.54,0],.035)
    m.box(shell,[.34,.1,2.03],[x,.06,.02],.035)
  }
  m.finish(host)
  const chair=new T.Group()
  host.add(chair)
  m.drum(steel,.07,.53,[0,.31,0],flat)
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5
    m.box(metal,[.09,.075,.49],[.215*Math.sin(a),.13,.215*Math.cos(a)],.025,[0,a,0])
    m.drum(shell,.075,.088,[.43*Math.sin(a),.075,.43*Math.cos(a)],[0,a,Math.PI/2])
  }
  m.box('#433469',[.94,.17,.85],[0,.51,0],.08)
  m.box(metal,[.14,.91,.12],[0,.89,-.43],.04)
  m.box('#302949',[.96,.79,.18],[0,1.14,-.47],.09,[-.12,0,0])
  m.box(violet,[.66,.052,.04],[0,1.42,-.364],.02)
  m.finish(chair)
  const moveChair=(f:Arrival['finish'])=>{
    chair.position.set(f.seatX-(retro ? 1.03 : .79)*f.stand,0,f.seatZ-.18*f.stand)
    chair.rotation.y=f.yaw
  }
  if(retro){
    const pc=new T.Group()
    pc.scale.setScalar(.575)
    pc.position.set(.31,1.2,-.25)
    host.add(pc)
    const boot=computer(pc),pack=disks(host)
    return (t:number,cue:Arrival,hand:T.Vector3,opening:T.Vector3)=>{
      moveChair(cue.finish)
      boot(t,cue)
      pack(t,cue,hand,opening)
    }
  }
  m.box(ink,[3.43,.028,1.07],[.72,1.21,.65],.013)
  // PC below the desktop, with two recessed fans.
  m.box(shell,[.83,.96,1.7],[-1.64,.51,.27],.055)
  for(const y of [.29,.7]){
    m.drum(ink,.195,.04,[-1.64,y,1.13])
    m.add(new T.TorusGeometry(.164,.019,8,32),trim,[-1.64,y,1.16])
    m.drum(metal,.066,.032,[-1.64,y,1.16])
  }
  m.box(orange,[.09,.025,.02],[-1.36,.91,1.13])
  // Compact keyboard, mouse and wrist rest.
  m.box(metal,[1.52,.066,.56],[1.12,1.254,.86],.03)
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    if(j===3 && i>2 && i<10)continue
    m.box(i===0&&j===0?orange:i===12||j===3?violet:steel,[.097,.05,.098],[.46+i*.11,1.31,.68+j*.118],.012)
  }
  m.box(trim,[.75,.05,.098],[1.12,1.31,1.034],.02)
  m.box('#b6c4d6',[.26,.14,.4],[2.16,1.29,.82],.065)
  m.box(ink,[.035,.04,.09],[2.16,1.35,.74],.01)
  // Headphones on their stand at the left of the desk.
  m.drum(metal,.23,.05,[-2.15,1.23,.66],flat)
  m.drum(steel,.038,.86,[-2.15,1.66,.66],flat)
  m.wire(shell,[[-2.52,1.68,.66],[-2.45,2.02,.66],[-2.15,2.15,.66],[-1.85,2.02,.66],[-1.78,1.68,.66]],.06)
  for(const side of [-1,1]){
    m.drum(shell,.206,.16,[-2.15+.32*side,1.65,.66],[0,0,Math.PI/2])
    m.drum(violet,.16,.06,[-2.15+.41*side,1.65,.66],[0,0,Math.PI/2])
  }
  m.finish(host)
  const screens=[-1,1].map(side=>{
    const monitor=new T.Group()
    host.add(monitor)
    monitor.position.set(side*1.25,2.37,-.59)
    monitor.rotation.y=-side*.22
    m.box(shell,[2.52,1.54,.12],flat,.05)
    m.box(metal,[.15,.61,.14],[0,-.85,-.055],.02)
    m.box(metal,[.9,.05,.54],[0,-1.145,.01],.02)
    m.box(orange,[.07,.022,.014],[1.1,-.737,.06])
    m.finish(monitor)
    const panel=label(monitor,texture(g=>{
      g.fillStyle=side<0?'#10192c':'#1a1b30'
      g.fillRect(0,0,640,360)
      g.fillStyle='#384563'
      g.fillRect(0,0,640,44)
      for(const [i,c] of [orange,'#ffd392',trim].entries()){
        g.fillStyle=c
        g.beginPath(); g.arc(24+i*24,22,6,0,2*Math.PI); g.fill()
      }
      g.font='bold 22px monospace'
      g.fillStyle=paper
      g.fillText(side<0?'shell':'server.js',266,30)
      const rows=side<0?['$ nginx -t','  syntax is ok','  test is successful','','$ docker compose up -d','  web     running','  api     running']:['import express from "express"','','const app = express()','app.get("/health", (_, res) => {','  res.sendStatus(200)','})','app.listen(3000)']
      rows.forEach((line,i)=>{
        g.fillStyle=side<0?(line.startsWith('$')?'#ffc68b':'#83e3cc'):[trim,steel,'#ffb17a','#bcb0ff','#82ded3',paper,'#ffb17a'][i]
        g.fillText(line,28,87+i*39)
      })
    },640,360),2.39,1.375,[0,.02,.063])
    if(side<0)panel.name='terminal'
    return panel
  })
  // Uncover the command as it is typed, then reveal both service states.
  const covers=[0,1,2].map(i=>{
    const row=new T.Mesh(new T.PlaneGeometry(2.3,.15),new T.MeshBasicMaterial({color:'#10192c'}))
    row.position.set(0,-.21-i*.149,.005)
    screens[0].add(row)
    return row
  })
  return (_t:number,cue:Arrival)=>{
    const f=cue.finish
    moveChair(f)
    screens.forEach((panel,i)=>panel.material.color.setScalar(.016+.984*T.MathUtils.smoothstep(f.power,i*.2,.8+i*.2)))
    covers.forEach((row,i)=>{
      row.material.color.set('#10192c').multiplyScalar(screens[0].material.color.r)
      row.visible=f.power>0 && f.output<[.8,.89,.98][i]
      if(!i){
        row.scale.x=1-Math.floor(f.output*28)*.0215
        row.position.x=1.15*(1-row.scale.x)
      }
    })
  }
}
