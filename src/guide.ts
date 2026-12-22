import type { Ride } from './skate'
import type { Arrival } from './arrival'
import * as T from 'three'
import { Parts } from './models'

const skin='#d59c78', cheek='#dfa985', hair='#271f1c', shirt='#57718a'
const denim='#191d2d', black='#11131e', cuff='#849aac', gold='#efb658'
type V=[number,number,number]
const joint=(parent:T.Group,x:number,y:number,z=0)=>{
  const child=new T.Group()
  parent.add(child)
  child.position.set(x,y,z)
  return child
}

// Small articulated portrait. The same stride drives the run in both directions.
export function guide(root:T.Group, opening:T.Vector3) {
  const m=new Parts()
  function oval(c:string,p:V,r:V,rot?:V) {
    m.add(new T.SphereGeometry(1,20,14).scale(...r),c,p,rot)
  }
  const adult:T.Object3D[]=[],child:T.Object3D[]=[]
  const cotton='#eee8d7', rib='#464776'
  const hips=joint(root,0,.52)
  m.box(denim,[.432,.193,.302],[0,.016,0],.082)
  m.drum(skin,.111,.251,[0,.51,0],[0,0,0])
  m.finish(hips)
  m.box(black,[.45,.065,.321],[0,.061,0],.031)
  m.box('#b3b0a7',[.088,.057,.024],[0,.06,.162],.008)
  m.box(black,[.059,.031,.024],[0,.06,.169])
  m.wire(gold,[[.096,.067,.17],[.17,-.049,.169],[.235,-.062,.056],[.225,.061,-.076]],.007)
  m.box(shirt,[.494,.401,.347],[0,.282,0],.106)
  m.box('#627d9f',[.023,.285,.015],[0,.235,.174],.006)
  m.box('#6a84a6',[.119,.118,.016],[.132,.29,.17],.008)
  for(const y of [.158,.233,.308])m.drum('#f8ece0',.009,.013,[0,y,.187])
  oval(skin,[0,.442,.129],[.09,.102,.049])
  for(const s of [-1,1])m.box(cuff,[.1,.156,.06],[.093*s,.423,.14],.016,[.15,0,s*.49])
  adult.push(m.finish(hips))
  m.box(cotton,[.484,.46,.344],[0,.247,0],.094)
  m.drum(rib,.138,.034,[0,.476,0],[0,0,0])
  child.push(m.finish(hips))
  // The straps follow the torso. The bag has an open top and a separate front pocket.
  const straps=joint(hips,0,0)
  const pack=joint(hips,0,.21,-.53)
  const navy='#282b39', edge='#171a27', trim='#a383ff'
  for(const side of [-1,1]){
    m.wire(navy,[[side*.19,.01,-.25],[side*.21,.24,.14],[side*.17,.44,.10],
      [side*.16,.47,-.07],[side*.19,.35,-.37]],.036)
    m.box(trim,[.066,.068,.025],[side*.19,.3,.15],.008)
  }
  m.finish(straps)
  m.box(edge,[.48,.46,.18],[0,0,.27],.055)
  m.box(navy,[.62,.39,.45],[0,-.074,0],.075)
  m.box(edge,[.55,.025,.36],[0,.128,0],.009)
  for(const side of [-1,1]){
    m.box(navy,[.62,.22,.056],[0,.18,side*.198],.022)
    m.box(navy,[.055,.22,.4],[side*.282,.18,0],.024)
    m.box(trim,[.61,.035,.056],[0,.29,side*.198],.016)
    m.box(trim,[.056,.035,.4],[side*.282,.29,0],.016)
    m.box('#45435b',[.09,.21,.33],[side*.302,-.09,0],.04)
    m.box(trim,[.096,.025,.31],[side*.306,-.04,0],.012)
  }
  m.box('#38394c',[.51,.30,.13],[0,-.05,-.247],.055)
  m.box(trim,[.46,.03,.024],[0,.029,-.314],.01)
  m.box('#f3e5c7',[.14,.074,.02],[0,-.07,-.32],.01)
  m.finish(pack)
  const head=joint(hips,0,.511)
  oval(skin,[0,.337,0],[.34,.394,.326])
  oval(cheek,[0,.25,.079],[.291,.292,.264])
  oval(skin,[0,.222,.34],[.043,.056,.042])
  m.wire('#672f2a',[[-.082,.139,.322],[-.016,.12,.324],[.061,.132,.322],[.098,.159,.319]],.009)
  const brows=joint(head,0,0)
  const eyes=joint(head,0,.301,0)
  for(const s of [-1,1]){
    oval(skin,[s*.32,.246,-.01],[.067,.091,.058])
    oval('#d18e73',[s*.35,.25,.027],[.032,.053,.022])
  }
  m.finish(head)
  for(const s of [-1,1]){
    m.wire(hair,[[s*.069,.421,.319],[s*.158,.436,.291],[s*.228,.405,.242]],.014)
  }
  m.finish(brows)
  // Fade above the ears, swept fringe and a longer nape.
  oval('#332622',[0,.46,-.049],[.347,.323,.337])
  oval(hair,[0,.359,-.196],[.354,.367,.216])
  for(let i=0;i<19;i++){
    const a=2*Math.PI*i/19
    oval(i%3?hair:'#392922',[.268*Math.cos(a),.585+.02*Math.sin(i*3),.254*Math.sin(a)-.055],
      [.096,.153,.102],[.13,a,.38])
    oval(hair,[.235*Math.cos(a),.204+.027*Math.sin(i*4),-.241],[.084,.146,.094])
  }
  for(let i=0;i<14;i++){
    const x=-.286+i*.042
    oval(i%3?hair:'#3c2b21',[x,.621+.052*Math.sin(6*x),.29-.92*x*x],
      [.045,.151,.062],[.24,0,-.69])
  }
  m.finish(head)
  for(const s of [-1,1])m.add(new T.TorusGeometry(.036,.0084,8,24),gold,[s*.38,.176,.025],[0,s*.51,0])
  adult.push(m.finish(head))
  const shades=joint(hips,0,0)
  adult.push(shades)
  // Each pair travels independently between the desk and the head.
  const glasses=joint(hips,0,0)
  for(const s of [-1,1]){
    m.add(new T.TorusGeometry(.136,.016,8,32).scale(1,.86,1),black,[s*.157,0,0],[0,s*.14,0])
    m.wire(black,[[s*.29,.034,-.02],[s*.36,.046,-.16],[s*.36,.01,-.36]],.013)
    m.box(gold,[.043,.032,.03],[s*.291,.029,-.021],.012)
  }
  m.wire(black,[[-.032,.021,0],[0,.036,.012],[.032,.021,0]],.014)
  m.finish(glasses)
  for(const s of [-1,1]){
    m.box(black,[.28,.157,.068],[s*.162,0,0],.032,[-.62,s*.27,0])
    m.box('#314157',[.232,.119,.039],[s*.162,.02,.022],.019,[-.62,s*.27,0])
    m.wire(black,[[s*.27,0,-.045],[s*.39,-.138,-.182],[s*.371,-.403,-.35]],.016)
  }
  m.box(black,[.1,.024,.044],[0,.028,.035],.01)
  m.finish(shades)
  for(const s of [-1,1]){
    oval('#f5e1ca',[s*.143,0,.305],[.066,.041,.018])
    oval('#3b2822',[s*.143,0,.319],[.034,.041,.015])
    oval('#160f11',[s*.143,0,.331],[.020,.026,.008])
    oval('#fff6de',[s*.143-.009,.021,.334],[.009,.01,.006])
  }
  m.finish(eyes)
  const limbs=[-1,1].map(s=>{
    const shoulder=joint(hips,s*.243,.378)
    m.box(shirt,[.16,.366,.188],[0,-.099,0],.074)
    adult.push(m.finish(shoulder))
    oval(skin,[0,-.17,0],[.073,.128,.077])
    m.box(cotton,[.179,.241,.198],[0,-.031,0],.066)
    m.drum(rib,.094,.021,[0,-.124,0],[0,0,0])
    child.push(m.finish(shoulder))
    const elbow=joint(shoulder,0,-.256)
    m.drum(cuff,.101,.092,[0,-.024,0],[0,0,0])
    m.drum(black,.07,.045,[0,-.215,0],[0,0,0])
    adult.push(m.finish(elbow))
    oval(skin,[0,-.135,0],[.071,.153,.075])
    oval(cheek,[0,-.284,.014],[.077,.086,.082])
    m.finish(elbow)
    for(let i=0;i<4;i++)oval(skin,[s*.016,-.338+.005*Math.abs(i-1.5),-.046+i*.039],[.055,.052,.025])
    oval(skin,[-s*.044,-.277,.081],[.037,.057,.032])
    m.finish(elbow).name='fingers'
    const thigh=joint(hips,s*.116,-.013)
    m.box(denim,[.20,.397,.23],[0,-.128,0],.074)
    m.wire('#394153',[[s*.094,-.01,.023],[s*.101,-.12,.015],[s*.092,-.251,.02]],.004)
    m.finish(thigh)
    const knee=joint(thigh,0,-.283)
    m.box(denim,[.177,.331,.197],[0,-.117,0],.063)
    m.box('#303544',[.18,.043,.202],[0,-.227,0],.019)
    m.finish(knee)
    const ankle=joint(knee,0,-.273)
    m.box('#ebe5d7',[.201,.142,.311],[0,-.027,.049],.057)
    m.box('#aaa89f',[.21,.051,.329],[0,-.099,.054],.021)
    for(let j=0;j<3;j++)m.box('#c3b9ab',[.134,.014,.022],[0,.044,.014+j*.039],.005)
    m.box('#493f3b',[.165,.04,.021],[0,-.046,-.104],.008)
    m.finish(ankle)
    return {s,thigh,knee,ankle,shoulder,elbow}
  })
  const hand=new T.Vector3()
  // Solve the two bone chain in torso coordinates, with elbows pointing out.
  const aim=new T.Vector3(),bend=new T.Vector3(),down=new T.Vector3(0,-1,0)
  const q=new T.Quaternion(),inv=new T.Quaternion()
  function grasp(side:number,point:T.Vector3,amount:number){
    if(!amount)return
    const {shoulder,elbow}=limbs[side===1?1:0]
    hips.worldToLocal(aim.copy(point)).sub(shoulder.position)
    const distance=Math.max(.083,aim.length())
    aim.normalize()
    const stretch=Math.max(1,Math.min(1.37,distance/.555))
    const d=Math.min(.555,distance/stretch)
    const along=(d*d+.256**2-.30**2)/(2*d)
    bend.set(side*.68,-1,-.38)
    bend.addScaledVector(aim,-bend.dot(aim)).normalize()
    bend.multiplyScalar(Math.sqrt(Math.max(0,.256**2-along**2))).addScaledVector(aim,along)
    aim.multiplyScalar(d).sub(bend).normalize()
    q.setFromUnitVectors(down,bend.normalize())
    shoulder.scale.setScalar(1+amount*(stretch-1))
    shoulder.quaternion.slerp(q,amount)
    aim.applyQuaternion(inv.copy(q).invert())
    elbow.quaternion.slerp(q.setFromUnitVectors(down,aim),amount)
  }
  const facePos=new T.Vector3(),place=new T.Vector3(),target=new T.Vector3(),other=new T.Vector3()
  const rest=new T.Quaternion(),deskRot=new T.Quaternion(),worldRot=new T.Quaternion()
  function eyewear(desk:T.Group|null,cue:Arrival){
    const {study}=cue
    glasses.visible=!!desk
    shades.position.set(0,.762,.256).multiplyScalar(head.scale.x).applyQuaternion(head.quaternion).add(head.position)
    shades.quaternion.copy(head.quaternion)
    if(!desk)return
    desk.getWorldQuaternion(worldRot)
    deskRot.copy(hips.getWorldQuaternion(rest)).invert().multiply(worldRot)
    const scale=desk.getWorldScale(place).x/hips.getWorldScale(facePos).x
    function transfer(pair:T.Group,x:number,f:number,angle:number,grip:T.Vector3){
      desk!.localToWorld(place.set(x,1.30,1.72))
      hips.worldToLocal(place)
      pair.position.lerp(place,f)
      pair.position.y+=.19*Math.sin(Math.PI*f)
      pair.position.z+=.28*Math.sin(Math.PI*f)
      rest.setFromAxisAngle(aim.set(1,0,0),angle).premultiply(deskRot)
      pair.quaternion.slerp(rest,f)
      pair.scale.setScalar(T.MathUtils.lerp(head.scale.x,scale,f))
      pair.localToWorld(grip.set(.242,0,-.04))
    }
    glasses.position.set(0,.301,.382).multiplyScalar(head.scale.x).applyQuaternion(head.quaternion).add(head.position)
    glasses.quaternion.copy(head.quaternion)
    transfer(shades,2.52,study.shades,.85,target)
    transfer(glasses,1.60,1-study.glasses,0,other)
    grasp(1,target.lerp(other,study.change),study.adjust)
  }
  function animate(time:number, stride:number, run:number, jump:number, land:number, cue:Arrival,age:number){
    const {turn,reach,study,connect}=cue
    const presenting=cue.station===5 ? T.MathUtils.smoothstep(cue.presenting,.54,.93)*(1-run) : 0
    const {pose,grip,lift:throwArm,watch,bounce}=cue.pack
    for(const piece of adult){
      piece.visible=age>0
      if(piece instanceof T.Mesh){
        piece.material.transparent=age<1
        piece.material.opacity=age
      }
    }
    for(const piece of child){
      piece.visible=age<1
      if(piece instanceof T.Mesh){
        piece.material.transparent=age>0
        piece.material.opacity=1-age
      }
    }
    head.scale.setScalar(.81-.138*age)
    straps.visible=pack.visible=pose>0
    straps.scale.setScalar(pose)
    pack.scale.setScalar(pose)
    pack.position.y=.21-.052*bounce
    pack.rotation.x=.14*bounce
    const {adjust,keys,read}=study
    const sit=study.sit+cue.finish.sit
    const inspect=.62*connect-.57*cue.drawer.reach+.56*(grip-throwArm)+.23*bounce
    // Plant the feet again at both ends of a short step towards a prop.
    const step=study.sit+cue.finish.approach+cue.finish.stand+pose+connect
    const walking=Math.abs(Math.sin(Math.PI*step))
    const phase=stride*2*Math.PI/1.16
    brows.position.y=.026*jump+.019*watch-.016*land+.016*cue.check
    const blink=Math.max(0,Math.cos(time*1.94+2.3))**110
    eyes.scale.y=1-.94*blink
    eyes.position.x=.006*Math.sin(time*1.19)-.018*watch+.012*run
    eyes.position.y=.301-.013*study.read+.011*jump
    head.rotation.set(-.065+.025*Math.sin(time*1.55)-jump*.15,.095*Math.sin(time*.91)*(1-run),.032*Math.sin(time*1.73)+.055*cue.finish.offer)
    head.rotation.y-=.39*turn+.52*cue.face+.25*presenting
    head.rotation.x+=.2*Math.sin(Math.PI*cue.net.signal)-.18*Math.sin(Math.PI*cue.net.flow)
    head.rotation.x+=.10*cue.drawer.open+.10*cue.drawer.tap+.22*cue.nod-.16*cue.check+.49*read+.25*adjust
    if(cue.station===2)head.rotation.x+=.42*reach
    head.rotation.x+=.12*inspect+.19*keys
    head.rotation.x+=.22*grip-.51*watch-.27*throwArm
    head.rotation.y+=.36*pose-.44*watch
    head.rotation.y=T.MathUtils.lerp(head.rotation.y,cue.station===6?.35:.76,cue.face)
    hips.position.y=.686-.171*sit-.028*cue.finish.sit-.085*land-.055*inspect+.005*Math.sin(time*2.7)+.035*run*Math.cos(2*phase)-.026*walking
    hips.rotation.set(.16*run+.21*inspect,.097*Math.sin(phase)*run-.17*presenting,-.016*Math.sin(time*1.52)+.039*presenting)
    hips.rotation.x+=.12*study.sit+.32*cue.finish.lean+.13*cue.finish.keys+.10*cue.finish.offer-.16*throwArm
    if(pose)pack.localToWorld(opening.set(0,.29,0))
    for(const {s,thigh,knee,ankle,shoulder,elbow} of limbs) {
      const swing=s*Math.sin(phase)*run
      const lift=Math.max(0,s*Math.cos(phase))*run
      thigh.scale.setScalar(1)
      thigh.rotation.set(0,0,0)
      knee.rotation.set(0,0,0)
      ankle.rotation.set(0,0,0)
      thigh.rotation.z=s*(.105*presenting+.11*cue.finish.greeting)
      ankle.rotation.z=-thigh.rotation.z
      thigh.rotation.x=-.68*swing-.54*lift-.7*jump-.67*land-.53*inspect-1.52*sit
      knee.rotation.x=.06+1.14*lift+.84*jump+1.34*land+1.06*inspect+1.46*sit
      const footstep=step*2*Math.PI+(s===1 ? Math.PI : 0)
      thigh.rotation.x-=.46*Math.sin(footstep)*walking
      knee.rotation.x+=.68*Math.max(0,Math.sin(footstep))*walking
      ankle.rotation.x=-thigh.rotation.x-knee.rotation.x-.25*lift
      shoulder.scale.setScalar(1)
      shoulder.rotation.x=.77*swing-.08
      shoulder.rotation.z=s*(.143+.055*Math.sin(time*2)+1.2*jump)
      elbow.rotation.x=-.27-.47*run-(s===1?.71:.13)*presenting
      shoulder.rotation.x+=(s===1?.24:-.09)*presenting
      const active=s===-1
      if(cue.station===1 && cue.pack.cycle<2){
        if(s===1){
          shoulder.rotation.x-=1.1*grip+1.29*throwArm
          shoulder.rotation.z+=.13*grip+.35*throwArm
          elbow.rotation.x-=.16*grip+.31*throwArm
        }else{
          shoulder.rotation.x+=.32*grip-.5*throwArm
          elbow.rotation.x-=.27*grip
        }
      }else if(cue.station===3){
        shoulder.rotation.x-=.55*sit
        shoulder.rotation.z+=s*(.05*adjust)
        elbow.rotation.x-=.34*adjust+.79*sit
      }else if(active){
        shoulder.rotation.x-=1.13*reach
        shoulder.rotation.z-=.38*reach
        elbow.rotation.x-=.24*inspect+.23*reach
      }
      shoulder.rotation.x-=.24*cue.finish.sit
      elbow.rotation.x-=.24*cue.finish.sit
      elbow.rotation.z=elbow.rotation.y=0
      if(cue.station===1 && cue.pack.cycle<2 ? !active : active) elbow.localToWorld(hand.set(0,-.3,.014))
    }
    shades.scale.setScalar(age*head.scale.x)
    eyewear(null,cue)
    return hand
  }
  // Solve the legs in board coordinates. The front foot stays over the truck
  // while the rear foot leaves the deck, pushes past it and comes back.
  const goal=new T.Vector3(),axis=new T.Vector3(0,1,0),shin=new T.Quaternion()
  function skate({ride,push,stroke,air,pitch,manual,carve,direction,release,flick,bend:load}:Ride){
    if(!ride)return
    const mix=T.MathUtils.lerp
    const tuck=.079+.027*Math.abs(carve)+.148*load+.078*push
    hips.position.y=mix(hips.position.y,.687-tuck,ride)
    hips.rotation.set(mix(hips.rotation.x,.15+.14*load,ride),
      mix(hips.rotation.y,direction*(.42+.18*push-.11*air),ride),
      mix(hips.rotation.z,-direction*(.09+.18*push)-.58*pitch+.10*direction*manual,ride))
    head.rotation.y=mix(head.rotation.y,direction*(.81-.10*push-.08*air),ride)
    head.rotation.x=mix(head.rotation.x,.03+.18*load+.22*release,ride)
    head.rotation.z+=ride*(.093*carve-.22*pitch)
    for(const {s,thigh,knee,ankle,shoulder,elbow} of limbs){
      const front=(1+s*direction)/2
      const kick=(1-front)*push
      goal.set(s*(.29+.033*front+.033*release+.088*front*flick)+direction*kick*(.53-.82*stroke),
        .125-.193*kick+.071*release+.063*front*flick,.024+.302*kick+.13*front*flick)
      goal.sub(hips.position).applyQuaternion(inv.copy(hips.quaternion).invert()).sub(thigh.position)
      const length=goal.length()
      const d=T.MathUtils.clamp(length,.06,.5558)
      aim.copy(goal).normalize()
      const along=(d*d+.283**2-.273**2)/(2*d)
      bend.set(s*.65,.05,1)
      bend.addScaledVector(aim,-bend.dot(aim)).normalize()
      bend.multiplyScalar(Math.sqrt(Math.max(0,.283**2-along**2))).addScaledVector(aim,along)
      aim.multiplyScalar(d).sub(bend).normalize()
      q.setFromUnitVectors(down,bend.normalize())
      thigh.quaternion.slerp(q,ride)
      thigh.scale.setScalar(mix(1,Math.min(1.33,length/d),ride))
      shin.setFromUnitVectors(down,aim)
      knee.quaternion.slerp(inv.copy(q).invert().multiply(shin),ride)
      q.setFromAxisAngle(axis,direction*(.08+.5*front+.96*kick))
      ankle.quaternion.slerp(q.premultiply(inv.copy(hips.quaternion).invert()).premultiply(shin.invert()),ride)
      shoulder.rotation.x=mix(shoulder.rotation.x,.14-.34*front+.56*kick-.28*stroke*push+.23*s*carve-.3*air*s,ride)
      shoulder.rotation.z=mix(shoulder.rotation.z,s*(.24+.16*front+.91*air+.46*manual+.14*s*carve+.23*push+.22*load),ride)
      elbow.rotation.x=mix(elbow.rotation.x,-.4-.32*load,ride)
    }
  }
  const curled=limbs[0].elbow.getObjectByName('fingers')!
  const knuckles=joint(root,0,0)
  for(let j=0;j<4;j++)oval(skin,[.019,.05-j*.034,.084],[.039,.023,.082-.008*Math.abs(j-1)])
  oval(cheek,[.051,.071,.021],[.043,.036,.061],[0,-.22,.11])
  m.finish(knuckles)
  const meet=new T.Vector3(),wrist=new T.Vector3()
  function handshake(f:Arrival['finish']){
    curled.visible=f.offer<.74
    knuckles.visible=!curled.visible
    if(!knuckles.visible)return
    meet.set(-.254,.92,.514)
    grasp(-1,root.localToWorld(wrist.copy(meet)),f.offer)
    limbs[0].elbow.localToWorld(wrist.set(0,-.302,0))
    root.worldToLocal(wrist)
    knuckles.position.copy(wrist)
    knuckles.rotation.y=-.32
    knuckles.scale.setScalar(f.offer)
  }
  return {animate,grasp,eyewear,skate,handshake}
}
