import type { Arrival } from './arrival'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { desktop, physicsPreview, print, texture } from './art'

const ivory = '#e5dfcb', trim = '#aaa699', dark = '#252d3b', silver = '#8996a6'
const orange = '#ff803d', blue = '#437cda', black = '#111726'
type Vec = [number,number,number]
type Host = T.Object3D

// Project grain in object space so it stays attached when props move.
const timber=new Set(['#c18b62','#754832','#92614f','#865749','#905c49','#9f6849','#563a31','#936449','#75422e'])
let grain:T.CanvasTexture|undefined
function surface(){
  if(grain)return grain
  const map=texture(g=>{
    const pixels=g.createImageData(512,512)
    let seed=814
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const i=(y*512+x)*4
      const u=x*Math.PI/128,v=y*Math.PI/256
      const knot=Math.sin(3*u+2*Math.cos(v*2))*1.6+Math.sin(7*u+v)
      const veins=118*v+4*Math.sin(v*9)+knot+2*Math.cos(u*2)
      const shade=x<256 ? 221+14*Math.sin(veins)+9*Math.sin(veins*.5)+24*noise() : 239+31*noise()
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=shade
      pixels.data[i+3]=255
    }
    g.putImageData(pixels,0,0)
  },512,512)
  map.wrapT=T.RepeatWrapping
  grain=map
  return map
}

// Bake the little parts of each rigid body into one draw call.
export class Parts {
  parts: T.BufferGeometry[] = []
  add(geo: T.BufferGeometry, color: string, p: Vec, r: Vec = [0,0,0]) {
    const mesh = geo.index ? geo.toNonIndexed() : geo
    const wood=timber.has(color)
    mesh.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)))
    mesh.translate(...p)
    const rgb = new T.Color(color)
    const count = mesh.attributes.position.count
    const colors = new T.BufferAttribute(new Float32Array(count*3),3)
    const uv=new T.BufferAttribute(new Float32Array(count*2),2)
    const pos=mesh.attributes.position
    for(let i=0;i<count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      const u=.5+.49*Math.sin(.63*x+.49*y+.11*z)
      uv.setXY(i,(wood?0:.5)+u*.5,wood?.52*z+.36*y:.97*z+.82*y)
      const occlusion=.88+.12*T.MathUtils.smoothstep(y,-.1,.42)
      colors.setXYZ(i,rgb.r*occlusion,rgb.g*occlusion,rgb.b*occlusion)
    }
    mesh.setAttribute('uv',uv)
    mesh.setAttribute('color',colors)
    this.parts.push(mesh)
  }
  box(c: string, size: Vec, p: Vec, round=0, rot?: Vec) {
    this.add(round ? new RoundedBoxGeometry(...size,round<.035?1:2,round) : new T.BoxGeometry(...size),c,p,rot)
  }
  drum(c: string,r: number,length: number,p: Vec,rot: Vec=[Math.PI/2,0,0]) {
    this.add(new T.CylinderGeometry(r,r,length,32),c,p,rot)
  }
  wire(c: string, pts: Vec[], r=.027) {
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),48,r,8),c,[0,0,0])
  }
  finish(host: Host) {
    const mesh = new T.Mesh(mergeGeometries(this.parts), new T.MeshStandardMaterial({vertexColors:true,map:surface(),roughness:.72,metalness:.055}))
    mesh.castShadow = mesh.receiveShadow = true
    host.add(mesh)
    this.parts = []
    return mesh
  }
}

export function label(host: Host,map: T.Texture,w:number,h:number,p:Vec) {
  const panel = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  panel.position.set(...p)
  host.add(panel)
  return panel
}

export function lamp(host:Host, c:string, p:Vec, r=.036) {
  const led = new T.Mesh(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:c}))
  led.position.set(...p)
  host.add(led)
  return led
}

export function computer(host: Host) {
  const m = new Parts()
  const x = -.69
  m.box(trim,[2.36,.15,1.8],[x,.1,.02],.07)
  m.drum(ivory,.84,.29,[x,.285,.03],[0,0,0])
  m.box('#c3bfae',[2.7,2.4,1.74],[x,1.78,-.46],.22)
  m.box(trim,[3.32,2.76,.22],[x,1.76,.27],.095)
  m.box(ivory,[3.37,2.81,.77],[x,1.76,.73],.16)
  m.box('#beb9a8',[3,2.29,.12],[x,1.87,1.07],.06)
  m.box('#645f58',[2.9,2.2,.11],[x,1.87,1.135],.052)
  m.box('#172134',[2.83,2.13,.105],[x,1.87,1.154],.052)
  const image=desktop()
  const preview=physicsPreview(image)
  const screen = label(host,image,2.73,2.045,[x,1.87,1.209])
  // Slightly convex picture tube with rounded corners.
  const tube = new T.PlaneGeometry(2.73,2.045,64,48)
  const pos = tube.attributes.position
  for (let i=0;i<pos.count;i++) {
    const u=pos.getX(i),v=pos.getY(i)
    const a=Math.max(0,Math.abs(u)-1.245),b=Math.max(0,Math.abs(v)-.9025)
    const k=1-Math.min(1,.12/Math.hypot(a,b))
    pos.setXYZ(i,u-Math.sign(u)*a*k,v-Math.sign(v)*b*k,.082*(1-(u/1.365)**2)*(1-(v/1.023)**2))
  }
  screen.geometry.dispose()
  screen.geometry=tube
  screen.name='desktop'
  const bios=texture(g=>{
    g.fillStyle='#141329';g.fillRect(0,0,512,384)
    g.font='bold 80px monospace';g.fillStyle='#a383ff';g.fillText('mb.',171,192)
    g.fillStyle='#ffaa6b';g.font='20px monospace';g.fillText('bscmtt / boot',179,244)
  })
  label(host,print('bscmtt','#303843','#f3eee1'),.46,.112,[x-1.11,.57,1.117])
  for(let i=0;i<4;i++) m.box(trim,[.108,.06,.037],[x+.57+i*.153,.57,1.122],.014)
  m.drum(trim,.111,.06,[x+1.356,.58,1.117])
  m.drum('#f6f1dc',.084,.062,[x+1.356,.58,1.13])
  lamp(host,'#85ff74',[x+1.165,.58,1.123],.026)
  for(let i=0;i<21;i++) m.box('#847f74',[.045,.009,1.07],[x-.94+i*.094,2.985,-.49])

  // Tower, optical drive, floppy slot, power switch and side ventilation.
  const tx=1.77
  m.box('#c9c6bb',[1.28,3.21,2.46],[tx,1.65,-.33],.092)
  m.box(trim,[1.295,3.2,.08],[tx,1.65,.79],.033)
  m.box(ivory,[1.34,3.26,.24],[tx,1.65,.934],.07)
  for(let i=0;i<3;i++){
    m.box('#999689',[1.146,.322,.07],[tx,2.934-i*.33,1.047],.022)
    m.box('#d4d0c0',[1.106,.289,.076],[tx,2.934-i*.33,1.058],.018)
  }
  m.box('#77776c',[.965,.053,.02],[tx,2.98,1.096])
  m.box(ivory,[.92,.025,.02],[tx,2.98,1.105])
  m.box(trim,[.157,.054,.03],[tx+.411,2.85,1.114],.012)
  m.box(dark,[.76,.057,.022],[tx,2.29,1.095])
  m.box(trim,[.12,.06,.02],[tx+.36,2.193,1.1])
  m.drum('#8c8d89',.186,.042,[tx,1.65,1.05])
  m.finish(host)
  m.drum(orange,.146,.069,[tx,1.65,1.073])
  m.drum('#fc9650',.096,.011,[tx,1.65,1.106])
  const power=m.finish(host)
  power.name='power'
  const activity=lamp(host,'#76ff89',[tx+.325,1.65,1.056])
  const disk=lamp(host,'#ffb04c',[tx+.439,1.65,1.056])
  for(let i=0;i<9;i++) m.box('#777267',[.99,.022,.015],[tx,.28+i*.063,1.055])
  for(let i=0;i<16;i++) m.box('#686862',[.012,.49,.032],[tx+.641,.63,-1.23+i*.077])
  m.box(blue,[.22,.24,.02],[tx-.378,1.08,1.06],.01)
  label(host,print('XP','#2660be','#ffffff'),.175,.081,[tx-.378,1.08,1.073])
  // Separate keycaps and the mouse cable.
  m.box('#a9a69b',[3.31,.154,1.026],[x,.112,2.03],.06)
  m.box(ivory,[3.3,.093,1.012],[x,.18,2.03],.044)
  for(let j=0;j<5;j++)for(let i=0;i<19;i++){
    if(j===4 && i>3 && i<11) continue
    const space = j===4 && i===3
    const wide = space?8:1
    if(j===2 && i===13)continue
    const c = i===0&&j===0?orange:j===0||i===0||i>=13||j===4?'#b9b6aa':'#f3edda'
    m.box(c,[.16*wide-.017,.103,.155],[x-1.48+(i+(wide-1)/2)*.16+(i>14?.08:0),.262,1.651+j*.19],.021)
  }
  m.wire(trim,[[1.6,.105,1.98],[1.87,.05,1.36],[2.65,.05,1.25],[2.85,.05,.17],[2.23,.12,-1.3]])
  m.wire(trim,[[x,.12,1.67],[x-.2,.05,1.23],[-1.85,.07,1.14],[-2.64,.04,.5],[-2.37,.06,-1.22],[-1.73,.27,-1.27]])
  m.box(ivory,[.53,.29,.85],[1.59,.18,2.09],.143,[0,-.17,0])
  m.box('#8d8c84',[.017,.015,.29],[1.61,.326,1.97],0,[0,-.17,0])
  m.finish(host)
  m.box(orange,[.143,.103,.155],[x+.6,.262,2.031],.021)
  const enter=m.finish(host)
  return (time:number,cue:Arrival)=>{
    const age=time-(host.parent!.userData.boot??-10)
    power.position.z=age<.19?-.038:0
    disk.visible=age<1.1 && Math.sin(age*32)>0
    const editing=age>1.3 && cue.show<.62
    if(editing)preview.draw(cue.show)
    screen.material.map=age<.94?bios:editing?preview.map:image
    enter.position.y=editing?-.058*Math.max(0,1-Math.abs(cue.show-.175)/.021):0
    screen.scale.y=.012+.988*T.MathUtils.smoothstep(age,.15,.41)
    screen.material.color.setScalar(age<.15?.01:age<.35?2:1)
    activity.visible=cue.finish.power>0 && (cue.response>0 || Math.sin(6*time)+Math.sin(11*time)>-.82)
  }
}

export function experience(host:Host){
  const factory=new T.Group()
  host.add(factory)
  factory.scale.setScalar(.70/.78)
  factory.position.x=-.23
  const conveyor=line(factory)
  const m=new Parts()
  const laptop=new T.Group()
  host.add(laptop)
  laptop.name='linePC'
  laptop.position.set(2.82,1.32,1.53)
  laptop.rotation.y=.89
  m.box(dark,[1.83,.09,1.14],[0,-.05,0],.035)
  m.box(silver,[.16,1.24,.19],[0,-.7,0],.023)
  m.box(dark,[1.15,.095,.8],[0,-1.27,0],.038)
  m.box(silver,[1.7,.068,1.02],[0,.034,0],.03)
  for(let i=0;i<11;i++)for(let j=0;j<4;j++)
    m.box(i===10&&j===2?orange:black,[.118,.029,.105],[(i-5)*.136,.081,-.316+j*.122],.011)
  m.box('#647189',[.56,.012,.235],[0,.071,.304],.019)
  m.finish(laptop)
  const lid=new T.Group()
  laptop.add(lid)
  lid.position.set(0,.068,-.48)
  lid.rotation.x=-.21
  m.box(dark,[1.7,1.08,.068],[0,.54,0],.045)
  m.box(black,[1.59,.966,.018],[0,.54,.037])
  m.finish(lid)
  label(lid,print('PLC  A-03',black,'#dddfff'),1.24,.29,[0,.836,.05])
  const fault=label(lid,print('STOP',black,'#ff815e'),1.12,.34,[0,.493,.05])
  const ready=label(lid,print('RUN',black,'#72f3be'),1.12,.34,[0,.493,.05])
  const bars=Array.from({length:9},(_,i)=>lamp(lid,'#72f3be',[(i-4)*.152,.18,.052],.048))
  return (time:number,cue:Arrival)=>{
    conveyor(time,cue)
    fault.visible=cue.show>=.22 && cue.show<.49
    ready.visible=!fault.visible
    bars.forEach((v,i)=>v.material.color.set(fault.visible?'#ff6839':i===Math.floor(time*12)%9?'#ffffff':'#41bc97'))
  }
}

export function disks(host:Host) {
  const items = ['index.html','script.js'].map((name,i)=>{
    const disk = new T.Group()
    const m = new Parts()
    m.box(['#805ad8','#292c3c'][i],[2.7,2.78,.21],[0,0,0],.07)
    m.box(black,[1.88,1.03,.026],[-.09,.859,.111],.013)
    m.box('#c9cdd5',[1.71,1.02,.04],[0,.87,.13],.02)
    m.box('#293033',[.33,.827,.012],[.501,.873,.156])
    m.box(ivory,[2.12,1.41,.03],[0,-.654,.111],.014)
    for(let j=0;j<3;j++)m.box('#8192a3',[1.93,.014,.012],[0,-.596-j*.215,.13])
    m.box(orange,[2.115,.2,.04],[0,-1.255,.122])
    for(const s of [-1,1])m.box(black,[.143,.152,.04],[s*1.21,-1.157,.11])
    label(disk,print(name,ivory,'#24394f'),1.8,.4,[0,-.29,.135])
    m.finish(disk)
    disk.rotation.z=(1-i)*.3
    host.add(disk)
    return disk
  })
  const release=items.map(()=>new T.Vector3())
  const target=new T.Vector3(), gripPoint=new T.Vector3()
  const smooth=T.MathUtils.smoothstep
  return (_t:number,cue:Arrival,hand:T.Vector3,opening:T.Vector3)=>{
    const {cycle,pose}=cue.pack
    if(pose){
      host.worldToLocal(gripPoint.copy(hand))
      host.worldToLocal(target.copy(opening))
    }
    items.forEach((disk,i)=>{
      const phase=cycle-(1-i)
      disk.visible=phase<.96
      if(!disk.visible)return
      const take=smooth(phase,.035,.225)*pose
      const fly=T.MathUtils.clamp((phase-.405)/.52,0,1)
      disk.position.set(1.86+i*.13,1.235+i*.054,.99)
      disk.rotation.set(-Math.PI/2*(1-take),0,(i-.5)*.32)
      disk.scale.setScalar(.19)
      if(!take)return
      if(!fly){
        release[i].copy(gripPoint)
        release[i].x-=.19
        release[i].y+=.19
      }
      disk.position.lerp(release[i],take)
      disk.scale.setScalar(T.MathUtils.lerp(.19,.25,take))
      disk.rotation.z=T.MathUtils.lerp(disk.rotation.z,-.18,take)
      if(fly){
        // Finish horizontally above the opening before the downward part of the arc.
        const arc=4*fly*(1-fly)
        const height=disk.position.y
        disk.position.lerp(target,smooth(fly,0,.79))
        disk.position.x+=.96*Math.sin(Math.PI*smooth(fly,.13,.98))
        disk.position.y=T.MathUtils.lerp(height,target.y-.23,fly)+(2.18+.1*(1-i))*arc
        disk.rotation.z+=Math.PI*2*smooth(fly,0,.85)
        disk.rotation.y=1.77*smooth(fly,.82,.955)
        disk.scale.multiplyScalar(1-.8*smooth(fly,.91,1))
      }
    })
  }
}

// Two rotary joints keep the gripper level while it follows a passing parcel.
function robotArm(host:Host){
  const m=new Parts()
  const base=new T.Group(), upper=new T.Group(), forearm=new T.Group(), wrist=new T.Group()
  host.add(base)
  base.position.set(-2.67,1.96,-1.25)
  m.drum(dark,.51,.18,[-2.67,.09,-1.25],[0,0,0])
  m.drum(orange,.31,1.65,[-2.67,.99,-1.25],[0,0,0])
  m.drum(black,.39,.2,[-2.67,1.78,-1.25],[0,0,0])
  m.finish(host)
  const l1=1.56, l2=1.43
  function link(parent:T.Group,child:T.Group,length:number,width:number){
    parent.add(child)
    m.box(silver,[length,width,.34],[length/2,0,0],.09)
    m.box(dark,[length*.53,.085,.36],[length/2,0,0],.026)
    m.drum(dark,width*.72,.46,[0,0,0])
    m.drum(silver,width*.49,.49,[0,0,0])
    m.drum(black,width*.24,.51,[0,0,0])
    m.finish(child)
  }
  link(base,upper,l1,.43)
  link(upper,forearm,l2,.35)
  forearm.position.x=l1
  forearm.add(wrist)
  wrist.position.x=l2
  m.drum(dark,.21,.4,[0,0,0])
  m.drum(silver,.12,.26,[0,-.2,0],[0,0,0])
  m.drum(blue,.26,.1,[0,-.36,0],[0,0,0])
  m.drum(black,.22,.07,[0,-.43,0],[0,0,0])
  m.finish(wrist)
  const status=lamp(wrist,'#ff803d',[0,0,.207],.075)
  return (t:number)=>{
    const phase=((t*.84+1.38+1.04)%2.08)-1.04
    const track=1-T.MathUtils.smoothstep(Math.abs(phase),.32,1.04)
    const press=1-T.MathUtils.smoothstep(Math.abs(phase),.21,.69)
    const dx=1.29+phase*track, dz=1.25, dy=1.51-.51*press
    const reach=Math.hypot(dx,dz)
    const bend=-Math.acos(T.MathUtils.clamp((reach*reach+dy*dy-l1*l1-l2*l2)/(2*l1*l2),-1,1))
    const shoulder=Math.atan2(dy,reach)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend))
    base.rotation.y=-Math.atan2(dz,dx)
    upper.rotation.z=shoulder
    forearm.rotation.z=bend
    wrist.rotation.z=-shoulder-bend
    status.material.color.set(press>.98?'#71ff98':'#ff803d')
  }
}

function line(host:Host) {
  const m = new Parts()
  for (const z of [-.79,.79]){
    for (const x of [-1.96,1.96]) {
      m.box(silver,[.19,1.31,.17],[x,.66,z],.024)
      m.box(dark,[.39,.12,.34],[x,.06,z],.038)
    }
    m.box(dark,[5.53,.48,.167],[0,1.23,z],.058)
    m.box(orange,[5.53,.134,.18],[0,1.32,z])
    for(let i=0;i<18;i++)m.drum(silver,.037,.19,[-2.55+.3*i,1.163,z])
    if(z>0)continue
    m.box(silver,[.35,2.25,.25],[.5,2.24,z],.041)
    m.box(dark,[.41,.62,.27],[.5,1.597,z],.045)
  }
  for(let i=0;i<18;i++)m.drum(silver,.142,1.53,[-2.55+.3*i,1.33,0])
  m.box(dark,[.62,.37,2.11],[.5,3.31,0],.05)
  m.box(black,[.45,.18,1.18],[.5,3.09,0],.03)
  m.drum(dark,.133,.16,[.5,3.57,.79],[0,0,0])
  const led = lamp(host,'#ff803d',[.5,3.69,.79],.115)
  label(host,print('A-03',dark,ivory),.35,.105,[.5,1.65,.93])
  m.finish(host)
  const boxes = [0,1,2].map(()=>{
    const box = new T.Group()
    m.box('#d99351',[1.08,1.01,1.06],[0,.506,0],.043)
    m.box('#f5c581',[.216,1.018,1.074],[0,.51,0],.015)
    m.box(ivory,[.41,.31,.025],[.214,.532,.537])
    for(let i=0;i<10;i++)m.box(dark,[i%3?.012:.028,.172,.03],[.059+i*.033,.531,.54])
    m.finish(box)
    host.add(box)
    return box
  })
  const scanner=new T.Mesh(new T.BoxGeometry(.045,.018,1.05),new T.MeshBasicMaterial({color:'#ffab5d'}))
  host.add(scanner)
  scanner.position.set(.5,2.50,0)
  m.box('#43536c',[1.24,2.17,.77],[-1.53,1.11,-1.05],.065)
  m.box('#95a4b3',[1.12,2.02,.08],[-1.53,1.11,-.63],.04)
  for(let i=0;i<5;i++)m.box(dark,[.74,.048,.03],[-1.53,1.23+i*.11,-.58])
  m.box(black,[.94,.41,.19],[1.73,1.04,.94],.046)
  m.finish(host)
  m.drum('#70c490',.126,.08,[1.53,1.04,1.06])
  m.finish(host).name='start'
  m.drum('#ed5e47',.126,.08,[1.94,1.04,1.06])
  m.finish(host).name='stop'
  let clock=0,previous=0
  // Guard rail, cable conduit and inspection light over the conveyor.
  for(const x of [-1.76,1.94]){
    m.box(dark,[.13,3.54,.15],[x,1.77,-1.69],.026)
    m.box(silver,[.25,.13,.32],[x,.065,-1.69],.025)
  }
  for(const y of [.44,1.09,1.74,3.48])
    m.box(dark,[3.82,.095,.105],[.09,y,-1.69])
  m.box('#64578a',[3.59,.08,.28],[.09,3.42,-1.64],.025)
  m.box('#fff2d6',[3.37,.057,.16],[.09,3.354,-1.58])
  m.wire(orange,[[-1.51,1.76,-1.41],[-1.5,2.52,-1.64],[.51,2.52,-1.64],[.51,2.52,-.89]],.032)
  for(const z of [-1.01,1.26])m.box('#cf9564',[5.59,.012,.036],[0,.011,z])
  m.finish(host)
  const beam=new T.Mesh(new T.PlaneGeometry(.046,1.05),new T.MeshBasicMaterial({color:'#6ff8ff',transparent:true,opacity:.75}))
  host.add(beam)
  const moveArm=robotArm(host)
  return (now:number,cue:Arrival)=>{
    // The box reaches the sensor, stops for diagnosis, then clears the gate.
    const fault= cue.show>=.22 && cue.show<.49
    if(cue.show<1 || !now)clock=.5/.84-2.4*.22+2.4*(Math.min(.22,cue.show)+Math.max(0,cue.show-.49))
    else clock+=Math.min(.08,Math.max(0,now-previous))
    previous=now
    const t=clock
    moveArm(t)
    let scanning=false
    boxes.forEach((box,i)=>{
      const x=(t*.84+i*2.08+3.12)%6.24-3.12
      box.position.set(x,1.475,0)
      box.scale.setScalar(Math.min(1,(3.12-Math.abs(x))/.83))
      if(Math.abs(x-.5)<.51)scanning=true
    })
    const sweep=T.MathUtils.smoothstep(cue.show,.22,.49)
    scanner.position.x=.5+(fault ? .92*(sweep-.5) : 0)
    scanner.visible=scanning
    beam.visible=fault
    beam.position.set(scanner.position.x,2.005,.561)
    led.material.color.set(fault?'#ff3e32':scanning || cue.show>.49?'#96ff9c':'#ff803d')
  }
}

export function rack(host:Host) {
  const m = new Parts()
  m.box('#324361',[2.97,3.72,2.24],[0,1.91,0],.12)
  m.box(black,[2.76,3.52,.14],[0,1.89,1.088],.052)
  // Rear vent panels become visible when the rack turns.
  for(const y of [.65,1.48,2.31,3.14]){
    m.box(black,[2.64,.72,.05],[0,y,-1.132],.024)
    for(let i=0;i<9;i++)m.box('#657996',[.072,.45,.036],[-1.1+i*.21,y,-1.162],.01)
    m.box(orange,[.35,.105,.04],[.94,y,-1.168],.016)
  }
  const lights:T.Mesh[]=[]
  for(let i=0;i<6;i++) {
    const y=.565+i*.536
    if(i===2)continue
    m.box(i===5?'#8157cd':'#62738c',[2.58,.477,.27],[0,y,1.21],.036)
    for(let j=0;j<6;j++){
      const x=-1.047+j*.319
      m.box(black,[.252,.354,.065],[x,y,1.341],.02)
      for(let k=0;k<4;k++)m.box(silver,[.02,.179,.014],[x-.06+k*.04,y+.041,1.38])
      m.box(orange,[.159,.034,.02],[x,y-.119,1.38])
    }
    for(let j=0;j<3;j++)lights.push(lamp(host,j===0?orange:'#c3aaff',[.79+j*.156,y,1.362],.038))
    for(const side of [-1,1]) m.drum(silver,.025,.09,[side*1.346,y,1.147])
  }
  m.wire(ivory,[[1.22,3.35,1.14],[2.04,3.16,1.33],[2.2,1.51,.4],[1.54,1.19,-.87],[1.39,1.72,-.94]],.052)
  label(host,print('bscmtt',black,ivory),.64,.166,[0,3.55,1.17])
  m.finish(host)
  // The keyboard slides on fixed rails and its display folds up past the bezel.
  const tray=new T.Group(), lid=new T.Group()
  host.add(tray)
  tray.add(lid)
  lid.position.set(-.12,.11,-1.03)
  m.box('#677e99',[2.3,.14,1.48],[-.12,0,-.7],.047)
  m.box(black,[2.27,.28,.13],[-.12,0,.03],.035)
  for(const x of [-1.17,.92])m.box(silver,[.06,.1,1.37],[x,-.06,-.66])
  m.box(silver,[.75,.09,.13],[.65,.01,.15],.027)
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)
    m.box(black,[.136,.055,.15],[-1.08+i*.168,.098,-.74+.204*j],.017)
  m.finish(tray)
  m.box(orange,[.405,.108,.39],[0,0,0],.035)
  m.box(ivory,[.19,.016,.045],[0,.055,0])
  const enter=m.finish(tray)
  m.box(black,[1.98,.97,.12],[0,.49,0],.068)
  m.box('#233656',[1.84,.83,.03],[0,.49,.068],.022)
  for(let i=0;i<3;i++){
    m.box('#a383ff',[.18,.067,.028],[-.72,.72-.18*i,.1])
    m.box(ivory,[.46+i*.12,.067,.028],[-.32+i*.06,.72-.18*i,.1])
  }
  m.finish(lid)
  m.box('#d4c3ff',[.24,.088,.05],[-.116,-.046,0],.017,[0,0,-.74])
  m.box('#d4c3ff',[.46,.088,.05],[.121,.022,0],.017,[0,0,.84])
  const done=m.finish(lid)
  done.position.set(.535,.5,.122)
  done.material.emissive.set('#8153d4')
  const button=new T.Vector3(), handle=new T.Vector3()
  // Fixed patch cords stay with the chassis during the spin.
  for(const [index,color] of [orange,'#a383ff'].entries()){
    const y=1.64-index*.54
    m.box(black,[.35,.37,.31],[1.36,y,1.29],.03)
    m.box(silver,[.28,.29,.035],[1.36,y,1.45],.018)
    m.box(color,[.22,.22,.33],[1.36,y,1.62],.035)
    const x=1.85+index*.24
    m.wire(color,[[1.36,y,1.76],[1.53,y-.13,1.86],[x,y-.45,1.43],[x,.53,.06],[1.43,.57+index*.47,-.91]],.056)
  }
  m.finish(host)
  return (t:number,cue:Arrival,second:T.Vector3)=>{
    const {open,reach,key,tap}=cue.drawer
    tray.position.set(0,1.61,1.32+1.54*open)
    lid.rotation.x=Math.PI*.5-1.74*T.MathUtils.smoothstep(open,.71,1)
    lid.visible=open>.67
    done.scale.setScalar(cue.verify)
    enter.position.set(.735,.147-.055*tap,-.34)
    if(reach){
      tray.localToWorld(handle.set(.73,.012,.188))
      enter.localToWorld(button.set(0,.108+.14*(1-tap),0))
      handle.lerp(button,key)
      handle.y+=.13*Math.sin(Math.PI*key)
      second.copy(handle)
    }
    lights.forEach((l,i)=>{
      const row=i>=3 && i<6
      l.visible=row ? true : Math.sin(t*(3+i%4)+i*31)>-.47
      if(row)l.scale.setScalar(1+cue.verify*(.68+.46*Math.sin(10*t-i)))
    })
  }
}
