import type { Ride } from './skate'
import { laptop } from './projects'
import type { Arrival } from './arrival'
import * as T from 'three'
import { Parts } from './models'

const skin='#edb693', cheek='#f2bf9e', hair='#1a141c', shirt='#7891b4'
const denim='#191d2d', black='#11131e', cuff='#a4bbd6', gold='#efb658'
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
  oval(skin,[0,.337,0],[.364,.394,.326])
  oval(cheek,[0,.25,.079],[.326,.297,.264])
  oval(skin,[0,.222,.34],[.043,.044,.034])
  m.wire('#672f2a',[[-.082,.139,.322],[-.016,.12,.324],[.061,.132,.322],[.098,.159,.319]],.009)
  const eyes=joint(head,0,.301,0)
  for(const s of [-1,1]){
    oval(skin,[s*.345,.246,-.01],[.067,.091,.058])
    oval('#d18e73',[s*.373,.25,.027],[.032,.053,.022])
    m.wire(hair,[[s*.069,.391,.319],[s*.158,.427,.291],[s*.235,.405,.242]],.019)
  }
  // Fade above the ears, swept fringe and a longer nape.
  oval('#33252a',[0,.466,-.049],[.38,.323,.34])
  oval(hair,[0,.359,-.196],[.354,.367,.216])
  for(let i=0;i<11;i++){
    const a=i*.59
    oval(hair,[.274*Math.cos(a),.608+.035*Math.sin(i*3),.253*Math.sin(a)-.04],
      [.151,.163,.147],[.13,a,.24])
    oval(hair,[.235*Math.cos(a),.166+.048*Math.sin(i*4),-.241],[.103,.145,.105])
  }
  for(let i=0;i<6;i++)oval(i%2?hair:'#241b22',[-.27+i*.101,.59+.04*Math.cos(i),.227],
    [.09,.142,.094],[.2,0,-.52])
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
    oval('#251817',[s*.143,0,.312],[.041,.062,.025])
    oval('#fff6de',[s*.143-.009,.021,.334],[.012,.013,.008])
  }
  m.finish(eyes)
  const limbs=[-1,1].map(s=>{
    const shoulder=joint(hips,s*.243,.378)
    m.box(shirt,[.18,.335,.207],[0,-.082,0],.083)
    adult.push(m.finish(shoulder))
    oval(skin,[0,-.17,0],[.073,.128,.077])
    m.box(cotton,[.188,.221,.209],[0,-.031,0],.066)
    m.drum(rib,.094,.021,[0,-.124,0],[0,0,0])
    child.push(m.finish(shoulder))
    const elbow=joint(shoulder,0,-.222)
    m.drum(cuff,.101,.092,[0,-.024,0],[0,0,0])
    m.drum(black,.07,.045,[0,-.215,0],[0,0,0])
    adult.push(m.finish(elbow))
    oval(skin,[0,-.135,0],[.071,.153,.075])
    oval(cheek,[0,-.298,.014],[.077,.104,.082])
    oval(skin,[-s*.044,-.277,.081],[.037,.057,.032])
    m.finish(elbow)
    const palmOpen=joint(elbow,0,-.32,.014)
    if(s===-1){
      for(let j=0;j<4;j++){
        const length=[.112,.14,.151,.13][j]
        m.box(skin,[.035,length,.063],[(j-1.5)*.043,-.043-length*.38,0],.017,[0,0,(j-1.5)*.11])
      }
      m.finish(palmOpen)
    }
    const thigh=joint(hips,s*.116,-.013)
    m.box(denim,[.21,.323,.26],[0,-.081,0],.074)
    m.finish(thigh)
    const knee=joint(thigh,0,-.195)
    m.box(denim,[.192,.254,.217],[0,-.074,0],.056)
    m.finish(knee)
    const ankle=joint(knee,0,-.19)
    m.box('#ebe5d7',[.201,.142,.311],[0,-.027,.049],.057)
    m.box('#aaa89f',[.21,.051,.329],[0,-.099,.054],.021)
    m.finish(ankle)
    return {s,thigh,knee,ankle,shoulder,elbow,palmOpen}
  })
  const computer=new T.Group()
  root.add(computer)
  const lid=new T.Group()
  computer.add(lid)
  lid.position.z=-.42
  const screen=laptop(lid)
  const hand=new T.Vector3(), palm=new T.Vector3()
  m.drum(skin,.033,.15,[0,.068,0],[0,0,0])
  oval(cheek,[0,.144,0],[.033,.036,.033])
  const finger=m.finish(root)
  // Solve the two bone chain in torso coordinates, with elbows pointing out.
  const aim=new T.Vector3(),bend=new T.Vector3(),down=new T.Vector3(0,-1,0)
  const q=new T.Quaternion(),inv=new T.Quaternion()
  function grasp(side:number,point:T.Vector3,amount:number){
    if(!amount)return
    const {shoulder,elbow}=limbs[side===1?1:0]
    hips.worldToLocal(aim.copy(point)).sub(shoulder.position)
    const distance=Math.max(.083,aim.length())
    aim.normalize()
    const stretch=Math.max(1,Math.min(1.37,distance/.521))
    const d=Math.min(.521,distance/stretch)
    const along=(d*d+.222**2-.30**2)/(2*d)
    bend.set(side*.68,-1,-.38)
    bend.addScaledVector(aim,-bend.dot(aim)).normalize()
    bend.multiplyScalar(Math.sqrt(Math.max(0,.222**2-along**2))).addScaledVector(aim,along)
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
    shades.position.set(0,.762,.256).applyQuaternion(head.quaternion).add(head.position)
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
      pair.scale.setScalar(1+(scale*1.35-1)*f)
      pair.localToWorld(grip.set(.242,0,-.04))
    }
    glasses.position.set(0,.301,.382).applyQuaternion(head.quaternion).add(head.position)
    glasses.quaternion.copy(head.quaternion)
    transfer(shades,2.52,study.shades,.85,target)
    transfer(glasses,1.60,1-study.glasses,0,other)
    grasp(1,target.lerp(other,study.change),study.adjust)
  }
  function animate(time:number, stride:number, run:number, jump:number, land:number, cue:Arrival){
    const {turn,reach,study,connect,spin,hold,typing}=cue
    const {pose,grip,lift:throwArm,watch,bounce}=cue.pack
    const young=cue.station===1
    for(const piece of adult)piece.visible=!young
    for(const piece of child)piece.visible=young
    head.scale.setScalar(young ? 1.055 : 1)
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
    const blink=(1-cue.face)*Math.max(0,Math.cos(time*1.94+2.3))**110
    eyes.scale.y=1-.94*blink
    eyes.position.x=.006*Math.sin(time*1.19)
    head.rotation.set(-.1+.055*Math.sin(time*1.55)-jump*.19,.22*Math.sin(time*.91)*(1-run),.074*Math.sin(time*1.73)+.055*cue.finish.offer)
    head.rotation.y-=.32*turn
    head.rotation.x+=.2*Math.sin(Math.PI*cue.net.signal)-.18*Math.sin(Math.PI*cue.net.flow)
    head.rotation.x+=.10*cue.drawer.open+.10*cue.drawer.tap-.23*cue.play+.22*cue.nod-.16*cue.check+.49*read+.25*adjust
    head.rotation.x+=.12*inspect+.36*cue.type-.42*spin-.1*keys
    head.rotation.x+=.22*grip-.51*watch-.27*throwArm
    head.rotation.y+=.36*pose-.44*watch
    head.rotation.y=T.MathUtils.lerp(head.rotation.y,.03,cue.face)
    hips.position.y=.515-.028*cue.finish.sit-.085*land-.055*inspect+.014*Math.sin(time*2.7)+.035*run*Math.cos(2*phase)-.026*walking
    hips.rotation.set(.16*run+.21*inspect+.12*cue.type,.097*Math.sin(phase)*run,-.035*Math.sin(time*1.52))
    hips.rotation.x+=.12*study.sit+.32*cue.finish.lean+.13*cue.finish.keys+.10*cue.finish.offer-.16*throwArm
    if(cue.station===4)hips.rotation.x-=.21*spin
    if(pose)pack.localToWorld(opening.set(0,.29,0))
    for(const {s,thigh,knee,ankle,shoulder,elbow,palmOpen} of limbs) {
      const swing=s*Math.sin(phase)*run
      const lift=Math.max(0,s*Math.cos(phase))*run
      thigh.scale.setScalar(1)
      thigh.rotation.set(0,0,0)
      knee.rotation.set(0,0,0)
      ankle.rotation.set(0,0,0)
      thigh.rotation.x=-.68*swing-.54*lift-.7*jump-.67*land-.53*inspect-1.52*sit
      knee.rotation.x=.06+1.14*lift+.84*jump+1.34*land+1.06*inspect+1.46*sit
      const footstep=step*2*Math.PI+(s===1 ? Math.PI : 0)
      thigh.rotation.x-=.46*Math.sin(footstep)*walking
      knee.rotation.x+=.68*Math.max(0,Math.sin(footstep))*walking
      ankle.rotation.x=-thigh.rotation.x-knee.rotation.x-.25*lift+(cue.station===4 ? .21*spin : 0)
      shoulder.scale.setScalar(1)
      shoulder.rotation.x=.77*swing-.08
      shoulder.rotation.z=s*(.143+.055*Math.sin(time*2)+1.2*jump)
      elbow.rotation.x=-.27-.47*run
      const active=s===-1
      const support=active
      if(cue.station===5 && hold){
        // Support one edge of the base on the palm. The other hand strikes the keys.
        if(support){
          shoulder.rotation.x-=.4*hold
          elbow.rotation.x-=.74*hold
        }else{
          shoulder.rotation.x-=.98*hold+.18*typing
          shoulder.rotation.z-=.36*hold
          elbow.rotation.x-=.57*hold-.08*typing
        }
      }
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
        shoulder.rotation.x-=.55*sit+.36*keys+.12*s*keys*study.tap
        shoulder.rotation.z+=s*(.05*adjust-.35*keys)
        elbow.rotation.x-=.34*adjust+.79*sit+.04*keys
      }else if(cue.station===4){
        if(active){
          shoulder.rotation.x-=1.48*spin
          shoulder.scale.setScalar(1+.33*spin)
          shoulder.rotation.z-=.16*spin
          elbow.rotation.x-=.06*spin
        }
      }else if(active && cue.station!==5){
        shoulder.rotation.x-=1.13*reach+.61*spin
        shoulder.rotation.z-=.38*reach+.16*spin
        elbow.rotation.x-=.24*inspect+.23*reach
      }
      // Offer the right hand, thumb up, with a slight bend in the elbow.
      const offer=s===-1 ? cue.finish.offer : 0
      shoulder.rotation.x-=.78*offer+.24*cue.finish.sit
      shoulder.rotation.z-=.47*offer
      elbow.rotation.x-=.68*offer+.24*cue.finish.sit
      elbow.rotation.z=0
      elbow.rotation.y=-1.38*offer
      palmOpen.visible=offer>0
      palmOpen.scale.setScalar(offer)
      if(cue.station===1 && cue.pack.cycle<2 ? !active : active) elbow.localToWorld(hand.set(0,-.3,.014))
      if(support && hold && cue.station===5) elbow.localToWorld(palm.set(0,-.3,.014))
    }
    finger.visible=spin>0
    if(spin){
      finger.position.copy(hand)
      root.worldToLocal(finger.position)
      finger.scale.y=spin*(cue.station===4 ? 1.48 : 1)
      if(cue.station===4)finger.localToWorld(hand.set(0,.164,0))
    }
    computer.visible=hold>0
    if(hold){
      if(cue.station===2){
        // The middle of the laptop base stays on the raised index finger.
        computer.position.copy(hand)
        root.worldToLocal(computer.position)
        computer.position.y+=.074+.103*spin
        computer.rotation.y=Math.PI-.15+cue.angle
        computer.scale.setScalar(.161*hold)
      }else{
        root.worldToLocal(palm)
        computer.position.copy(palm)
        computer.position.x+=.23*hold
        computer.position.y+=.072*hold
        computer.scale.setScalar(.166*hold)
        computer.rotation.y=Math.PI-.15
      }
      screen(time)
    }
    shades.scale.setScalar(1)
    eyewear(null,cue)
    return hand
  }
  // Solve the legs in board coordinates. The front foot stays over the truck
  // while the rear foot leaves the deck, pushes past it and comes back.
  const goal=new T.Vector3(),axis=new T.Vector3(0,1,0),shin=new T.Quaternion()
  function skate({ride,push,stroke,air,pitch,manual,carve,direction,release,flick,bend:load}:Ride){
    if(!ride)return
    const mix=T.MathUtils.lerp
    const tuck=.09+.054*Math.abs(carve)+.15*load+.06*push
    hips.position.y=mix(hips.position.y,.516-tuck,ride)
    hips.rotation.set(mix(hips.rotation.x,.15+.14*load,ride),
      mix(hips.rotation.y,direction*(.31+.25*push),ride),
      mix(hips.rotation.z,-direction*(.09+.18*push)-.58*pitch+.10*direction*manual,ride))
    head.rotation.y=mix(head.rotation.y,direction*(.72-.17*push),ride)
    head.rotation.x=mix(head.rotation.x,.03+.18*load+.22*release,ride)
    head.rotation.z+=ride*(.14*carve-.22*pitch)
    for(const {s,thigh,knee,ankle,shoulder,elbow} of limbs){
      const front=(1+s*direction)/2
      const kick=(1-front)*push
      goal.set(s*(.29+.033*front+.033*release+.088*front*flick)+direction*kick*(.43-.55*stroke),
        .125-.184*kick+.128*release+.05*front*flick,.024+.254*kick+.13*front*flick)
      goal.sub(hips.position).applyQuaternion(inv.copy(hips.quaternion).invert()).sub(thigh.position)
      const length=goal.length()
      const d=T.MathUtils.clamp(length,.06,.3848)
      aim.copy(goal).normalize()
      const along=(d*d+.195**2-.19**2)/(2*d)
      bend.set(s*.65,.05,1)
      bend.addScaledVector(aim,-bend.dot(aim)).normalize()
      bend.multiplyScalar(Math.sqrt(Math.max(0,.195**2-along**2))).addScaledVector(aim,along)
      aim.multiplyScalar(d).sub(bend).normalize()
      q.setFromUnitVectors(down,bend.normalize())
      thigh.quaternion.slerp(q,ride)
      thigh.scale.setScalar(mix(1,Math.min(1.33,length/d),ride))
      shin.setFromUnitVectors(down,aim)
      knee.quaternion.slerp(inv.copy(q).invert().multiply(shin),ride)
      q.setFromAxisAngle(axis,direction*(.08+.5*front+.96*kick))
      ankle.quaternion.slerp(q.premultiply(inv.copy(hips.quaternion).invert()).premultiply(shin.invert()),ride)
      shoulder.rotation.x=mix(shoulder.rotation.x,.19-.56*front+.32*kick,ride)
      shoulder.rotation.z=mix(shoulder.rotation.z,s*(.63+.27*front+.53*air+.41*manual+.23*s*carve+.19*push),ride)
      elbow.rotation.x=mix(elbow.rotation.x,-.4-.32*load,ride)
    }
  }
  return {animate,grasp,eyewear,skate}
}
