import { skateboard, skating, deckHeight } from './skate'
import { terrain, runningTrack } from './terrain'
import { keyTrail } from './keyTrail'
import { arrival, duration, type Arrival } from './arrival'
import { journey } from './journey'
import * as T from 'three'
import { computer, experience } from './models'
import { texture } from './art'
import { desk, code, systems, laptop } from './projects'
import { guide } from './guide'

const smooth=T.MathUtils.smoothstep
const mix=T.MathUtils.lerp

export function scene(view: HTMLElement, motion: MediaQueryList, initial: number, onProgress:(value:number)=>void, canvas:HTMLCanvasElement) {
  const mobile=matchMedia("(pointer: coarse), (max-width: 760px)")
  const renderer = new T.WebGLRenderer({canvas,antialias:true, alpha:true})
  canvas.setAttribute('aria-hidden','true')
  view.append(canvas)
  renderer.shadowMap.enabled = !mobile.matches
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const world = new T.Scene()
  const camera = new T.OrthographicCamera(-4,4,3,-3,.1,80)
  camera.position.set(0,6.6,17)
  camera.lookAt(0,1.56,0)
  const key = new T.DirectionalLight('#fff0d6',2.52)
  key.position.set(-4,8,6)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:1,far:23})
  key.shadow.normalBias=.018
  key.shadow.bias=-.0002
  const rim = new T.DirectionalLight('#83b9ff',3.4)
  rim.position.set(4,4,-3)
  world.add(key,rim,new T.HemisphereLight('#e7efff','#605b64',1.72))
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
  const builders = [computer,experience,desk,systems,code,laptop]
  const models = new Map<number,{root:T.Group, tick:(t:number,cue:Arrival,hand:T.Vector3,opening:T.Vector3,second:T.Vector3)=>void, contact:ReturnType<typeof shade>}>()
  function prepare(id:number) {
    const cached=models.get(id)
    if(cached)return cached
    const root=new T.Group()
    const tick=builders[id](root)
    const contact=shade(6.7,6.7)
    world.add(root)
    root.visible=contact.visible=false
    const model={root,tick,contact}
    models.set(id,model)
    return model
  }
  const mattia = new T.Group()
  world.add(mattia)
  const route=journey(world)
  const track=runningTrack(world)
  const keyboard=keyTrail(world)
  const opening=new T.Vector3()
  const second=new T.Vector3()
  const board=skateboard(mattia)
  const {animate,eyewear,grasp,footPositions,skate}=guide(mattia,opening)
  const hand=new T.Vector3()
  const foot=shade(2.2,1.3)
  // Recycle a short run of illuminated tiles under the traveller.
  const path=new T.InstancedMesh(new T.BoxGeometry(.202,.018,.062),
    new T.MeshBasicMaterial({color:'#ff954d',transparent:true}),19)
  world.add(path)
  path.frustumCulled=false
  const transform=new T.Matrix4()
  let yaw=0, target=0, x=0, pointer=-1
  let previous=0, elapsed=0, frame=0, aspect=1, context=true
  let settled=-1, seconds=0, packingTime=0
  let facing=1
  let secured=false
  let goal=initial, progress=initial, speed=0
  // Build neighbours between gestures instead of merging geometry during a run.
  let pending=false
  function warmNeighbours(){
    if(pending || document.hidden || !context)return
    const id=Math.max(0,Math.round(progress)-1)
    const next=[id+1,id-1].find(i=>i>=0 && i<builders.length && !models.has(i))
    if(next===undefined)return
    pending=true
    const warm=()=>{
      pending=false
      if(Math.abs(goal-progress)<.01 && context && !document.hidden)prepare(next)
    }
    if(typeof requestIdleCallback==='function')requestIdleCallback(warm,{timeout:800})
    else setTimeout(warm,180)
  }
  function select(index:number,jump=false) {
    if(Math.round(index)!==Math.round(goal)) target=0
    if(jump){ progress=index; speed=0; settled=-1 }
    goal=index
    schedule()
  }

  function schedule() {
    if(!frame && context && !document.hidden) frame=requestAnimationFrame(draw)
  }
  function draw(now:number) {
    frame=0
    const dt=Math.min(.06,(now-previous)/1000)
    previous=now
    elapsed+=dt
    const still=motion.matches
    const start=progress
    const remaining=goal-start
    const gapToGoal=Math.abs(remaining)
    const crossing=start>=2 && start<=3 && goal>=1 && goal<=3
    const pace=mobile.matches ? .78 : 1.12
    const limit=crossing ? .52 : pace+Math.max(0,gapToGoal-1)*1.8
    // Ease into motion and brake on approach, including a mid-swipe reversal.
    const desired=T.MathUtils.clamp(remaining*5,-limit,limit)
    speed+=(desired-speed)*(1-Math.exp(-dt*11))
    if(still || gapToGoal<.0008 || (speed*remaining>0 && Math.abs(speed*dt)>=gapToGoal)){
      progress=goal
      speed=0
    }else{
      progress=T.MathUtils.clamp(start+speed*dt,0,builders.length)
    }
    if(start!==progress) onProgress(progress)
    yaw=still?target:yaw+(target-yaw)*(1-Math.exp(-dt*12))
    const t=still?0:elapsed
    const station=Math.round(progress)
    const gap=Math.max(Math.abs(goal-station),Math.abs(progress-station))
    if(still || Math.abs(progress-station)>.22 || settled!==station) settled=-1
    if(!still && gap<.035 && settled!==station) {
      settled=station
      seconds=0
    }
    if(settled>=0 && (station!==0 || !document.documentElement.classList.contains("starting"))) seconds+=dt
    if(station!==0 && settled>=0 && seconds<1)warmNeighbours()
    const active=settled>=0 && seconds<duration(station) ? String(settled) : ''
    if(view.dataset.arrival!==active) view.dataset.arrival=active
    // Ease out of the packing pose as the run starts. Refill only off camera.
    if(still || Math.abs(progress-2)>.8)packingTime=0
    else if(settled===2)packingTime=seconds
    const weight=settled===station ? 1-smooth(Math.abs(progress-station),.035,.22) : 0
    // Representative poses for reduced motion and the static WebP renders.
    const snapshot=still ? ({2:5.48,3:3.2,4:3.43,5:3.89} as Record<number,number>)[station] : 0
    const cue=snapshot ? arrival(station,snapshot,1) : station===2
      ? arrival(2,packingTime,1-smooth(Math.abs(progress-2),.035,.34))
      : arrival(station,seconds,weight)
    if(station!==2 && packingTime){
      const previousPose=arrival(2,packingTime,0)
      cue.pack.cycle=Math.floor(previousPose.pack.cycle+.1)
      cue.factory=previousPose.factory
    }
    const {pose}=cue.pack
    const intro=smooth(progress,0,1)
    const launch=smooth(progress,.18,.95)
    const jump=4*launch*(1-launch)
    const distance=Math.max(0,progress-1)
    const run=Math.sin(Math.PI*(distance%1))**2
    const travel=distance*8
    const {flight,fall,land}=route(progress,travel)
    const onKeys=progress>1 && progress<2
    const stage=Math.floor(progress)
    const rolling=stage>0 && stage!==2
    const retreat=(rolling ? .96 : 1.9)*run
    const runner=travel+2.035-retreat
    const ground=terrain(stage,runner)
    const curve=rolling ? run : 0
    track(stage,runner,run)
    if(!rolling || run<.001)facing=1
    else if(Math.abs(speed)>.01)facing+=(Math.sign(speed)-facing)*(1-Math.exp(-dt*13))
    const trick=skating(stage,progress,facing)
    const {ride,air:hop}=trick
    board.roll(trick,runner)
    const focus=.075*ride+.36*ground.y+.27*hop-.22*ground.z+1.56-.24*flight-.19*intro+.19*jump-.1*run+.31*pose
    const h=Math.max(5.55,6.9/aspect)*(.5-.04*jump-.037*run-.048*pose-.056*cue.study.sit)
    camera.top=h
    camera.bottom=-h
    camera.left=-h*aspect
    camera.right=h*aspect
    const gaze=travel+1.12*curve
    const orbit=curve*3.1*Math.sin(2*Math.PI*(progress%1))
    camera.position.set(gaze+orbit,focus+5.04-1.6*jump+1.24*run-5*flight,17)
    camera.lookAt(gaze,focus,0)
    camera.updateProjectionMatrix()
    key.position.x=travel-4
    key.target.position.x=travel
    key.target.updateMatrixWorld()
    // The guide springs out of the picture tube, then runs to each stop.
    mattia.visible=launch>0
    foot.visible=launch>0 && flight===0 && hop<.5
    path.visible=distance>0
    if(mattia.visible){
      const size=smooth(launch,0,.46)*(1.28+.11*run)
      mattia.scale.setScalar(size)
      const dx=mix(-1.09,2.035,launch)-retreat-.49*cue.study.sit-.31*cue.press-.45*cue.drawer.reach+.33*cue.drawer.open-.215*cue.drawer.key-.38*cue.connect+(station===4 ? -.52 : .26)*cue.spin-1.17*pose
      mattia.position.set(travel+dx,ground.y+.82*hop+1.77*(1-launch)+1.08*jump,1.54+ground.z-.37*cue.drawer.reach+.63*cue.drawer.open-.49*cue.drawer.key-.68*cue.study.approach-.37*cue.study.sit-.87*cue.press+.98*jump)
      mattia.rotation.y=-.29+.29*cue.face-.88*cue.turn-.24*cue.drawer.reach+(station===4 ? -.12 : .19)*cue.spin-.35*pose+run*(.29+1.59*facing)+jump*.75-1.95*flight
      const ahead=terrain(stage,runner+.15)
      const behind=terrain(stage,runner-.15)
      mattia.rotation.y-=curve*Math.atan2(ahead.z-behind.z,.30)
      mattia.rotation.z=-.22*jump+.17*flight+.29*curve*Math.atan2(ahead.y-behind.y,.30)
      if(ride){
        const back=terrain(stage,runner-.48*size)
        const front=terrain(stage,runner+.48*size)
        const slope=Math.atan2(front.y-back.y,.96*size)
        mattia.rotation.y=mix(mattia.rotation.y,-Math.atan2(front.z-back.z,.96*size),ride)
        mattia.rotation.z=mix(mattia.rotation.z,slope*(1-hop)+trick.pitch,ride)
        mattia.position.y+=ride*(size*(deckHeight+trick.pivot)+(front.y+back.y)/2-ground.y+.22*hop+.27*trick.release)
      }
      foot.position.set(travel+dx,.015+ground.y,mattia.position.z)
      foot.scale.set(launch*(1+.46*ride),launch,launch)
      hand.copy(animate(t,(rolling ? runner-2.035 : travel)*.56,Math.sqrt(run)*(1-flight)*(1-.55*hop),jump+flight+.73*hop,cue.wave,land,cue))
      skate(trick)
    }
    // Objects have fixed stations in world space. Only neighbours need geometry.
    for(let i=0;i<builders.length;i++){
      const offset=i-distance
      const k=(1-smooth(Math.abs(offset),.23,.8))*(i===1?1-smooth(progress,2.05,2.29):i===2?smooth(progress,2.76,3):1)
      if(!k&&!models.has(i)) continue
      const {root,contact,tick}=prepare(i)
      root.visible=contact.visible=k>0
      if(!k){
        if(i===3)secured=false
        continue
      }
      const size=mix(1,[.78,.78,.86,.86,.84,.86][i],intro)*k
      root.position.set(i*8-.68*intro,-.35*(1-k)-(i===3 ? .68 : .12)*curve,-.48*intro-(i===3 ? 2.45 : .68)*curve)
      root.rotation.y=mix(-.43,[.25,-.22,-.18,-.55,.23,-.35][i],intro)+yaw+.045*Math.sin(t*.64)-offset*.92
      if(i===1)contact.visible=cue.pack.cycle<1.6 || cue.factory>0
      root.scale.setScalar(size)
      if(i===3){
        root.rotation.y+=.59*cue.connect+.12*cue.drawer.reach+.13*cue.drawer.open
        root.position.x+=.14*cue.connect
        if(settled===4 && weight===1){
          secured=cue.net.flow===1
        }
        if(secured)cue.net.vanish=cue.net.reveal=cue.net.signal=cue.net.flow=1
        root.rotation.y+=.42*cue.net.reveal
      }
      contact.scale.set(size*(i===3 ? .74+.26*cue.net.reveal : 1),size,1)
      contact.material.opacity=i===3 ? 1-cue.net.lift*(1-cue.net.reveal) : 1
      contact.position.set(root.position.x,.006,root.position.z+(i===0?.55:0))
      if(i===2 && cue.station===3)eyewear(root,cue)
      tick(t,cue,hand,opening,second)
      if(i===3 && cue.drawer.reach)grasp(1,second,cue.drawer.reach)
    }
    const depression=keyboard(still ? 0 : progress,mattia.position.x,ride>.5 ? board.tires : footPositions)
    if(depression){
      mattia.position.y-=depression*(1-.53*ride)
      foot.position.y-=depression
    }
    if(path.visible) {
      path.material.opacity=(.18+.75*run)*(1-fall)*(onKeys || stage>=3 ? 1-smooth(run,0,.24) : 1)
      for(let j=0;j<path.count;j++){
        const x=(j-9)*.35-travel%.35
        const scale=1-smooth(Math.abs(x),2.16,3.21)
        transform.makeScale(scale,1,scale).setPosition(travel+x,.012,2.17)
        path.setMatrixAt(j,transform)
      }
      path.instanceMatrix.needsUpdate=true
    }
    renderer.render(world,camera)
    view.parentElement!.classList.add('ready')
    // Freeze the final pose until scrolling, dragging or resizing resumes.
    if(!still && (active || progress!==goal || Math.abs(target-yaw)>.001)) schedule()
  }
  function resize() {
    const {clientWidth:w,clientHeight:h}=view
    if(!w||!h) return
    aspect=w/h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile.matches ? 1.5 : 2))
    renderer.setSize(w,h,false)
    schedule()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    pointer=e.pointerId
    x=e.clientX
  })
  canvas.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId) return
    target+=(e.clientX-x)*.012
    x=e.clientX
    schedule()
  })
  canvas.addEventListener('lostpointercapture',()=>pointer=-1)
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
