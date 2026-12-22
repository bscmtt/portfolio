import {descent} from './descent'
import {platform} from './room'
import { skateboard, skating, deckHeight } from './skate'
import { elevation, slope, lane, span, bend, heading } from './terrain'
import { arrival, duration, type Arrival } from './arrival'
import { journey } from './journey'
import * as T from 'three'
import { experience } from './models'
import { texture } from './art'
import { desk, systems, workstation } from './projects'
import {projects} from './labs'
import { guide } from './guide'

const smooth=T.MathUtils.smoothstep
const mix=T.MathUtils.lerp

export function scene(view: HTMLElement, motion: MediaQueryList, initial: number, onProgress:(value:number)=>void, canvas:HTMLCanvasElement) {
  const dossier=document.querySelector<HTMLDialogElement>('#profilo')!
  dossier.addEventListener('close',schedule)
  const mobile=matchMedia("(pointer: coarse), (max-width: 760px)")
  const renderer = new T.WebGLRenderer({canvas,antialias:true, alpha:true})
  canvas.setAttribute('aria-hidden','true')
  view.append(canvas)
  renderer.shadowMap.enabled = !mobile.matches
  renderer.shadowMap.type = T.PCFShadowMap
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera(36,1,.08,80)
  const fog=new T.Fog(0x0b101c,11,43)
  world.fog=fog
  camera.position.set(0,6.6,17)
  camera.lookAt(0,1.56,0)
  const key = new T.DirectionalLight('#ffead6',2.85)
  key.position.set(-4,8,6)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:1,far:23})
  key.shadow.radius=3
  key.shadow.normalBias=.012
  key.shadow.bias=-.0002
  // Light passing over the rider follows the spacing of the fixtures.
  const overhead=new T.PointLight('#ffdcad',0,5.2)
  world.add(overhead)
  const rim = new T.DirectionalLight('#abcaf3',3.05)
  rim.position.set(4,4,-3)
  world.add(key,rim,new T.HemisphereLight('#dae9ff','#a88c72',1.43))
  const shadow=texture(g=>{
    const f=g.createRadialGradient(128,128,0,128,128,127)
    f.addColorStop(0,'#000b')
    f.addColorStop(.63,'#0006')
    f.addColorStop(1,'#0000')
    g.fillStyle=f
    g.fillRect(0,0,256,256)
  },256,256)
  function shade(w:number,d:number) {
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
    mesh.rotation.x=-Math.PI/2
    world.add(mesh)
    return mesh
  }
  // A changing light count recompiles every shader mid-ride. Dark spares keep it constant.
  // Four is the most that neighbouring rooms ever light together.
  const spares=Array.from({length:4},()=>new T.PointLight(0,0,1))
  world.add(...spares)
  let quality=1,slow=0
  const builders = [(root:T.Group)=>workstation(root,true),(root:T.Group)=>{platform(root);return experience(root)},desk,systems,projects,workstation]
  const models = new Map<number,{root:T.Group, tick:(t:number,cue:Arrival,hand:T.Vector3,opening:T.Vector3,second:T.Vector3)=>void, contact:ReturnType<typeof shade>, lights:number}>()
  function prepare(id:number) {
    const cached=models.get(id)
    if(cached)return cached
    const root=new T.Group()
    const tick=builders[id](root)
    if(id===1)platform(root)
    const contact=shade(6.7,6.7)
    world.add(root)
    root.visible=contact.visible=false
    const model={root,tick,contact,lights:root.getObjectsByProperty('isPointLight',true).length}
    models.set(id,model)
    return model
  }
  const mattia = new T.Group()
  world.add(mattia)
  // Bake the centerline into the static corridor once, leaving the exhibits level.
  const firstBay=world.children.length
  const route=journey(world)
  const point=new T.Vector3(),inverse=new T.Matrix4()
  world.updateMatrixWorld(true)
  for(const bay of world.children.slice(firstBay))bay.traverse(obj=>{
    if(!(obj instanceof T.Mesh))return
    const geometry=obj.geometry.clone()
    const pos=geometry.attributes.position
    inverse.copy(obj.matrixWorld).invert()
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld)
      point.z+=bend(point.x)
      point.applyMatrix4(inverse)
      pos.setXYZ(i,point.x,point.y,point.z)
    }
    obj.geometry=geometry
  })
  const chase=descent(camera)
  const opening=new T.Vector3()
  const second=new T.Vector3()
  const board=skateboard(mattia)
  const {animate,eyewear,grasp,skate,handshake}=guide(mattia,opening)
  const hand=new T.Vector3()
  const foot=shade(2.2,1.3)
  const parked=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-.27)
  const rest=new T.Vector3()
  let screenX=0,screenY=0,expandX=1,expandY=1
  let previous=0, elapsed=0, frame=0, aspect=1, context=true
  let settled=-1, seconds=0
  let city=0
  // World stations are one-based. The first desk is at x=0.
  let goal=initial+1, progress=initial+1, speed=0
  // Build scenes and shaders at the stops, nearest first, never during a run.
  let pending=false
  function warmScenes(){
    if(pending || document.hidden || !context)return
    const id=Math.max(0,Math.round(progress)-1)
    const next=[1,2,-1,3,4,5,-2,-3,-4,-5].map(d=>id+d).find(i=>i>=0 && i<builders.length && !models.has(i))
    if(next===undefined)return
    pending=true
    const warm=()=>{
      pending=false
      if(Math.abs(goal-progress)<.01 && context && !document.hidden){
        prepare(next)
        renderer.compile(world,camera)
      }
    }
    if(typeof requestIdleCallback==='function')requestIdleCallback(warm,{timeout:800})
    else setTimeout(warm,180)
  }
  function select(index:number,jump=false) {
    index+=1
    if(jump){ progress=index; speed=0; settled=-1; city=0 }
    goal=index
    schedule()
  }

  function schedule() {
    if(!frame && context && !document.hidden && !dossier.open) frame=requestAnimationFrame(draw)
  }
  function draw(now:number) {
    frame=0
    const idle=settled>=0 && seconds>=duration(settled) && progress===goal
    if(idle && !motion.matches && now-previous<48){schedule();return}
    const dt=Math.min(.06,(now-previous)/1000)
    if(!idle && previous && now-previous<160 && !motion.matches){
      slow=Math.max(0,slow+(dt>.033?1:-1))
      if(slow>=15 && quality>.65){quality-=.2;slow=0;resize()}
    }
    previous=now
    elapsed+=dt
    const still=motion.matches
    const start=progress
    // Even a long touch fling must reach each intermediate landing.
    const waypoint=goal>start ? Math.min(goal,Math.floor(start+.035)+1)
                              : Math.max(goal,Math.ceil(start-.035)-1)
    const remaining=waypoint-start
    const gapToGoal=Math.abs(remaining)
    const near=Math.abs(start-Math.round(start))
    const downhill=-slope((start-1)*span+2.035)*Math.sign(remaining)
    const speedLimit=mix(.46,.59+.24*downhill,smooth(near,.035,.26))
    // Roll out of a newly reached stop gently. Reversals remain immediate.
    const departure=settled===4 ? smooth(city,.88,1) : smooth(seconds,.17,.62)
    const limit=settled<0 || settled===1 || settled===6 ? speedLimit : mix(settled===4?.023:.038,speedLimit,departure)
    // Ease into motion and brake on approach, including a mid-swipe reversal.
    const desired=T.MathUtils.clamp(remaining*8.6,-limit,limit)
    speed+=(desired-speed)*(1-Math.exp(-dt*(speed*desired<0?34:17)))
    if(still || gapToGoal<.0008 || (speed*remaining>0 && Math.abs(speed*dt)>=gapToGoal)){
      progress=still?goal:waypoint
      speed=0
    }else{
      progress=T.MathUtils.clamp(start+speed*dt,1,builders.length)
    }
    const gapHere=Math.abs(progress-Math.round(progress))
    if(start!==progress)onProgress(progress-1)
    const t=still?0:elapsed
    const station=Math.round(progress)
    if(still || Math.abs(progress-station)>.22 || settled!==station) settled=-1
    if(!still && gapHere<=.035 && settled!==station) {
      settled=station
      seconds=0
    }
    if(settled>=0 && (station!==1 || !document.documentElement.classList.contains("starting"))) seconds+=dt
    if(settled>=0)warmScenes()
    const active=settled>=0 && seconds<duration(station) ? String(settled) : ''
    if(view.dataset.arrival!==active) view.dataset.arrival=active
    const weight=settled===station ? 1-smooth(gapHere,.035,.155) : 0
    // Representative poses for reduced motion and the static WebP renders.
    const snapshot=still ? ({1:.4,2:.51,3:1.65,4:1.55,5:2.4,6:4.2} as Record<number,number>)[station] : 0
    if(Math.abs(progress-4)>.48){city=0}
    else if(still)city=1
    else if(settled===4 || city>0){
      // Keep the skyline legible through fast wheel gestures, without locking scroll.
      city=Math.min(1,city+dt/(Math.abs(goal-4)>.25?1.32:1.95))
    }
    const phaseName=city===0?'rack':city<.32?'console':city<.73?'building':city<1?'lighting':'city'
    if(view.dataset.network!==phaseName)view.dataset.network=phaseName
    const age=settled===1 && !still ? (Math.min(3.35,Math.max(0,(seconds-2.14)*1.36))) : 0
    const cityFrame=city
    const cue=arrival(station,snapshot || (settled===station?seconds:0),snapshot ? 1 : weight,station===4?cityFrame:0,age)
    // A quick departure completes the display without rewinding the order.
    if(station===5 && settled===station && Math.abs(goal-station)>.25){
      cue.show=Math.max(cue.show,smooth(seconds,.01,.58))
    }
    if(station===1)cue.response*=1-smooth(progress,1.04,1.11)
    const {pose}=cue.pack
    const stage=Math.min(builders.length-1,Math.floor(progress))
    const u=progress-stage
    const phase=u-.35*Math.sin(2*Math.PI*u)/(2*Math.PI)
    const distance=stage-1+phase
    const run=Math.sin(Math.PI*u)**2
    const travel=distance*span
    const runner=travel+2.035
    const trick=skating(stage,progress,phase*span)
    const f=cue.finish
    const {ride,air:hop}=trick
    const ground={y:elevation(runner),z:bend(runner)+(lane-1.54)*ride+.49*trick.carve}
    board.roll(trick,runner)
    const h=Math.max(5.8,7.28/aspect)*(.5-.02*pose-.025*cue.study.sit-.037*cityFrame*(1-smooth(Math.abs(progress-4),.045,.24)))
    key.position.set(travel-4.9,ground.y+7,4.7+bend(runner))
    const fixture=T.MathUtils.clamp(Math.round((runner-(stage-1)*span-5.25)/2.9),0,5)
    const lightX=(stage-1)*span+5.25+fixture*2.9
    overhead.position.set(lightX,elevation(lightX)+4.72,lane+bend(lightX))
    overhead.intensity=ride*(4.4+3.1*run)
    key.target.position.set(travel,ground.y,bend(runner))
    key.target.updateMatrixWorld()
    foot.visible=true
    foot.material.opacity=1-.65*hop
    {
      const size=1.28-.14*(1-smooth(progress,1,1.5))
      mattia.scale.setScalar(size)
      const dx=2.035-.65*cue.study.sit-.45*cue.drawer.reach+.33*cue.drawer.open-.215*cue.drawer.key-.38*cue.connect
      mattia.position.set(travel+dx,ground.y+.63*hop+.103*cue.study.sit,1.54+ground.z-.37*cue.drawer.reach+.63*cue.drawer.open-.49*cue.drawer.key-.68*cue.study.approach-.49*cue.study.sit)
      mattia.rotation.y=-.29+.29*cue.face-.88*cue.turn-.24*cue.drawer.reach-.35*pose
      const pitch=slope(runner)
      if(station===5)mattia.rotation.y-=.19*smooth(cue.presenting,.57,.99)
      mattia.rotation.y=mix(mattia.rotation.y,-heading(runner)-Math.atan2(.49*Math.PI*(Math.sin(2*Math.PI*u)**2+2*run*Math.cos(2*Math.PI*u)),span*(1-.35*Math.cos(2*Math.PI*u))),ride)
      mattia.rotation.z=ride*(pitch*(1-hop)+trick.pitch)
      mattia.position.y+=ride*(size*(deckHeight+trick.pivot)+.27*trick.release)
      foot.position.set(travel+dx,.032+ground.y,mattia.position.z)
      foot.rotation.y=-pitch
      foot.scale.set(1+.46*ride,1,1)
      hand.copy(animate(t,travel*.56,Math.sqrt(run)*(1-ride),.73*hop,0,cue,smooth(progress,1.31,1.64)))
      skate(trick)
    }
    // Objects have fixed stations in world space. Only neighbours need geometry.
    for(let i=0;i<builders.length;i++){
      const offset=i-distance
      const k=offset>-.54 && offset<1.88 ? 1 : 0
      if(!k&&!models.has(i)) continue
      const {root,contact,tick}=prepare(i)
      const localCue=i===station-1?cue:arrival(i+1,0,0,i===3?cityFrame:0)
      root.visible=contact.visible=k>0
      if(!k)continue
      const size=[.86,.78,.82,.8,.86,.81][i]*k
      root.position.set(i*span-(i===0?.12:.68),elevation(i*span),-.73)
      root.rotation.y=[.16,-.22,-.18,-.43,.05,.16][i]
      root.scale.setScalar(size)
      if(i===3)root.rotation.y+=.42*localCue.net.reveal
      contact.scale.set(size*(i===3 ? .74+.26*cue.net.reveal : 1),size,1)
      contact.material.opacity=i===3 ? 1-cue.net.lift*(1-cue.net.reveal) : 1
      contact.position.set(root.position.x,root.position.y+.006,root.position.z+(i===0?.55:0))
      if((i===0 || i===5) && i===station-1 && f.weight){
        if(pose){
          mattia.worldToLocal(hand)
          mattia.worldToLocal(opening)
        }
        const seat=root.localToWorld(second.set(f.seatX+f.backStep+.84*f.stand-.27*pose,i===0 ? .07*f.sit : 0,f.seatZ+.73*f.stand-.84*pose))
        mattia.position.lerp(seat,f.approach)
        const turn=root.rotation.y+f.yaw-2.37*pose+.96*cue.pack.lift-mattia.rotation.y
        mattia.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*f.approach
        if(pose){
          const pickup=root.localToWorld(second.set(2.07,1.36,1.11))
          const reach=cue.pack.grip*(1-cue.pack.lift)
          grasp(1,pickup,reach)
          mattia.localToWorld(hand).lerp(pickup,reach)
          mattia.localToWorld(opening)
        }
        for(const side of [-1,1]){
          const key=root.localToWorld(second.set((i===0 ? .4 : 1.28)-side*.25,1.38+.027*side*cue.study.tap,(i===0 ? .97 : 1.08)+side*.12))
          grasp(side,key,f.keys)
        }
        foot.position.x=mattia.position.x
        foot.position.z=mattia.position.z
      }
      if(i===1 && cue.station===2 && cue.reach){
        const laptop=root.getObjectByName('linePC')!
        const tap=Math.sin(Math.PI*smooth(cue.show,.413,.535))
        grasp(-1,laptop.localToWorld(second.set(.57,.286-.105*tap,.025)),cue.reach)
      }
      if(i===2 && cue.station===3){
        eyewear(root,cue)
        const keyboard=root.getObjectByName('keyboard')
        if(keyboard && cue.study.keys){
          for(const side of [-1,1]){
            const beat=side*cue.study.tap
            const point=keyboard.localToWorld(second.set(-side*.288+.038*Math.sin(13*t+side),.178+.033*beat,.58+.052*Math.sin(10*t+side)))
            grasp(side,point,cue.study.keys)
          }
        }
      }
      tick(t,localCue,hand,opening,second)
      if(i===3 && cue.drawer.reach)grasp(1,second,cue.drawer.reach)
    }
    let free=spares.length
    for(const {root,lights} of models.values())if(root.visible)free-=lights
    spares.forEach((light,i)=>light.visible=i<free)
    handshake(f)
    const greeting=f.greeting
    const phaseNameFinal=f.offer>.995 && greeting>.98?'done':f.offer>0?'reach':''
    if(view.dataset.greeting!==phaseNameFinal)view.dataset.greeting=phaseNameFinal
    // The deck stays beside Mattia during stops and rolls under his feet.
    if(ride<1){
      const deck=board.deck
      rest.set(runner-.30,ground.y+mattia.scale.x*deckHeight,2.39)
      mattia.worldToLocal(rest)
      deck.position.lerp(rest,1-ride)
      deck.quaternion.slerp(mattia.quaternion.clone().invert().multiply(parked),1-ride)
    }
    const lens=camera
    chase(stage,u,travel,runner,1.54+ground.z,hop,h,aspect,still,trick.landing,greeting,mattia.position)
    const full=still?0:smooth(gapHere,.038,.29)
    route(runner,camera.position.z-bend(camera.position.x))
    fog.near=mix(18,8,full)
    const sx=mix(1,expandX,full),sy=mix(1,expandY,full)
    canvas.style.maskImage=full===1?'none':`linear-gradient(to right,rgba(0,0,0,${full}) 0%,black 11%,black 89%,rgba(0,0,0,${full}) 100%),linear-gradient(black 90%,rgba(0,0,0,${full}))`
    canvas.style.transform=full ? `translate(${screenX*full}px,${screenY*full}px) scale(${sx},${sy})` : ''
    if(full){
      const portrait=Math.min(1,aspect*sx/sy/.73)
      const fit=mix(1,portrait,full)
      lens.projectionMatrix.elements[0]*=sy/sx*fit
      lens.projectionMatrix.elements[5]*=fit
      lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
    }
    renderer.render(world,lens)
    view.parentElement!.classList.add('ready')
    if(!still)schedule()
  }
  function resize() {
    const {clientWidth:w,clientHeight:h}=view
    if(!w||!h) return
    aspect=w/h
    const box=view.getBoundingClientRect()
    const width=document.documentElement.clientWidth
    screenX=(width-w)/2-box.left
    screenY=(innerHeight-h)/2-box.top
    expandX=width/w
    expandY=innerHeight/h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile.matches ? 1.5 : 2)*quality)
    renderer.setSize(w,h,false)
    schedule()
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    context=false
    cancelAnimationFrame(frame)
    frame=0
    view.parentElement!.classList.remove('ready')
  })
  canvas.addEventListener('webglcontextrestored',()=>{context=true;schedule()})
  document.addEventListener('visibilitychange',schedule)
  motion.addEventListener('change',schedule)
  new ResizeObserver(resize).observe(view)
  resize()
  select(initial)
  return select
}
