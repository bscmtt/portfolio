import { skateboard, skating, deckHeight } from './skate'
import { terrain, runningTrack } from './terrain'
import { arrival, duration, type Arrival } from './arrival'
import { journey } from './journey'
import * as T from 'three'
import { experience } from './models'
import { texture } from './art'
import { desk, code, systems, workstation } from './projects'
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
  const builders = [(root:T.Group)=>workstation(root,true),experience,desk,systems,code,workstation]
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
  const opening=new T.Vector3()
  const second=new T.Vector3()
  const board=skateboard(mattia)
  const {animate,eyewear,grasp,skate}=guide(mattia,opening)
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
  let settled=-1, seconds=0
  let facing=1
  let secured=false
  // World stations are one-based. The first desk is at x=0.
  let goal=initial+1, progress=initial+1, speed=0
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
    index+=1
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
      progress=T.MathUtils.clamp(start+speed*dt,1,builders.length)
    }
    if(start!==progress) onProgress(progress-1)
    yaw=still?target:yaw+(target-yaw)*(1-Math.exp(-dt*12))
    const t=still?0:elapsed
    const station=Math.round(progress)
    const gap=Math.max(Math.abs(goal-station),Math.abs(progress-station))
    if(still || Math.abs(progress-station)>.22 || settled!==station) settled=-1
    if(!still && gap<.035 && settled!==station) {
      settled=station
      seconds=0
    }
    if(settled>=0 && (station!==1 || !document.documentElement.classList.contains("starting"))) seconds+=dt
    if(settled>=0 && seconds<1)warmNeighbours()
    const active=settled>=0 && seconds<duration(station) ? String(settled) : ''
    if(view.dataset.arrival!==active) view.dataset.arrival=active
    const weight=settled===station ? 1-smooth(Math.abs(progress-station),.035,.22) : 0
    // Representative poses for reduced motion and the static WebP renders.
    const snapshot=still ? ({1:.24,2:2.82,3:3.2,4:3.43,5:3.89,6:7.5} as Record<number,number>)[station] : 0
    const cue=arrival(station,snapshot || seconds,snapshot ? 1 : weight)
    const {pose}=cue.pack
    const distance=progress-1
    const run=Math.sin(Math.PI*(distance%1))**2
    const travel=distance*8
    const {flight,fall,land}=route(progress,travel)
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
    const f=cue.finish
    // Keep rolling through the last snap point, then let the deck coast independently.
    if(stage===5 && progress>5.825 && goal===6)trick.ride=1
    if(f.weight)trick.ride=f.ride
    const {ride,air:hop}=trick
    const coasting=f.weight>0 && f.coast>0 && f.coast<6
    board.roll(trick,runner,coasting ? f.coast : 0)
    const focus=.075*ride+.36*ground.y+.27*hop-.22*ground.z+1.37-.24*flight-.1*run+.31*pose
    const h=Math.max(5.55,6.9/aspect)*(.5-.037*run-.048*pose-.056*cue.study.sit-.022*f.offer)
    camera.top=h
    camera.bottom=-h
    camera.left=-h*aspect
    camera.right=h*aspect
    const gaze=travel+1.12*curve+.06*f.offer
    const orbit=curve*3.1*Math.sin(2*Math.PI*(progress%1))
    camera.position.set(gaze+orbit,focus+5.04+1.24*run-5*flight,17)
    camera.lookAt(gaze,focus,0)
    camera.updateProjectionMatrix()
    key.position.x=travel-4
    key.target.position.x=travel
    key.target.updateMatrixWorld()
    foot.visible=flight===0 && hop<.5
    path.visible=distance>0
    {
      const size=1.28+.11*run-.14*(1-smooth(progress,1,1.5))
      mattia.scale.setScalar(size)
      const dx=2.035-retreat-.49*cue.study.sit-.45*cue.drawer.reach+.33*cue.drawer.open-.215*cue.drawer.key-.38*cue.connect+(station===4 ? -.52 : .26)*cue.spin
      mattia.position.set(travel+dx,ground.y+.82*hop,1.54+ground.z-.37*cue.drawer.reach+.63*cue.drawer.open-.49*cue.drawer.key-.68*cue.study.approach-.37*cue.study.sit)
      mattia.rotation.y=-.29+.29*cue.face-.88*cue.turn-.24*cue.drawer.reach+(station===4 ? -.12 : .19)*cue.spin-.35*pose+run*(.29+1.59*facing)-1.95*flight
      const ahead=terrain(stage,runner+.15)
      const behind=terrain(stage,runner-.15)
      mattia.rotation.y-=curve*Math.atan2(ahead.z-behind.z,.30)
      mattia.rotation.z=.17*flight+.29*curve*Math.atan2(ahead.y-behind.y,.30)
      if(ride){
        const back=terrain(stage,runner-.48*size)
        const front=terrain(stage,runner+.48*size)
        const slope=Math.atan2(front.y-back.y,.96*size)
        mattia.rotation.y=mix(mattia.rotation.y,-Math.atan2(front.z-back.z,.96*size),ride)
        mattia.rotation.z=mix(mattia.rotation.z,slope*(1-hop)+trick.pitch,ride)
        mattia.position.y+=ride*(size*(deckHeight+trick.pivot)+(front.y+back.y)/2-ground.y+.22*hop+.27*trick.release)
      }
      mattia.position.y+=.36*f.hop
      mattia.position.x-=.49*smooth(f.coast,0,2.52)*f.weight
      foot.position.set(travel+dx,.015+ground.y,mattia.position.z)
      foot.scale.set(1+.46*ride,1,1)
      hand.copy(animate(t,(rolling ? runner-2.035 : travel)*.56,Math.sqrt(run)*(1-flight)*(1-.55*hop),flight+.73*hop+.47*f.hop,land+f.land,cue))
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
      const size=[.86,.78,.86,.86,.84,.86][i]*k
      root.position.set(i*8-.68,-.35*(1-k)-(i===3 ? .68 : .12)*curve,-.48-(i===3 ? 2.45 : .68)*curve)
      root.rotation.y=[0,-.22,-.18,-.55,.23,0][i]+yaw+.045*Math.sin(t*.64)-offset*.92
      if(i===0 || i===5)root.rotation.y=yaw-offset*.92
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
          const key=root.localToWorld(second.set((i===0 ? .4 : 1.28)-side*.25,1.42+.04*side*cue.study.tap,(i===0 ? .97 : 1.08)+side*.12))
          grasp(side,key,f.keys)
        }
        if(coasting){
          const deck=board.deck
          mattia.worldToLocal(deck.position.set(runner+f.coast,1.28*deckHeight,1.54))
          deck.quaternion.copy(mattia.quaternion).invert()
        }
        foot.position.x=mattia.position.x
        foot.position.z=mattia.position.z
      }
      if(i===2 && cue.station===3)eyewear(root,cue)
      tick(t,cue,hand,opening,second)
      if(i===3 && cue.drawer.reach)grasp(1,second,cue.drawer.reach)
    }
    if(path.visible) {
      path.material.opacity=(.18+.75*run)*(1-fall)*(rolling ? 1-smooth(run,0,.24) : 1)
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
