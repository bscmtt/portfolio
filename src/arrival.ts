import { MathUtils } from 'three'

const smooth=MathUtils.smoothstep
const readingTime=6.2
export const duration=(station:number)=>station===0 ? 2.6 : station===2 ? 7.5 : readingTime

// One reach, wind-up and throw per disk. Each cycle starts with the front disk.
function packing(seconds:number,weight:number){
  const cycle=MathUtils.clamp((seconds-.26)/1.56,0,2)
  const phase=cycle%1
  const pose=smooth(seconds,0,.46)*(1-smooth(seconds,3.35,3.82))*weight
  const grip=smooth(phase,0,.20)*(1-smooth(phase,.56,.81))*pose
  const lift=smooth(phase,.30,.51)*(1-smooth(phase,.54,.79))*pose
  const watch=smooth(phase,.34,.63)*(1-smooth(phase,.76,.98))*pose
  const bounce=Math.sin(Math.PI*smooth(phase,.84,.99))*pose
  return {cycle,pose,grip,lift,watch,bounce}
}
// Each prop and the corresponding gesture share a single, interruptible clock.
export function arrival(station:number, seconds:number, weight:number) {
  // Keep the original laptop choreography on its own clock.
  const elapsed=Math.min(1,seconds/duration(station))
  const factory=station===2 ? smooth(seconds,3.32,3.94) : 0
  const u=station===2 ? MathUtils.clamp((seconds-3.8)/3.7,0,1) : elapsed
  const pulse=(a:number,b:number,c:number,d:number)=>
    smooth(u,a,b)*(1-smooth(u,c,d))*weight
  const pack=packing(station===2 ? seconds : 0,station===2 ? weight : 0)
  const turn=station===4 ? smooth(elapsed,0,.105)*(1-smooth(elapsed,.86,1))*weight : station===3 ? pulse(.01,.17,.85,.995) : station===2 ? pack.pose+pulse(0,.21,.76,1) : station===6 ? 0 : pulse(0,.21,.76,1)
  const reach=station===6 ? 0 : pulse(.12,.32,.61,.83)
  const response=station===1 ? pulse(.32,.39,.79,.9) : pulse(.29,.43,.69,.88)
  const press=station===1 ? pulse(.085,.29,.4,.65) : 0
  const letters=Math.floor(5*smooth(u,.4,.64))
  const wave=station===6 ? pulse(.09,.23,.65,.79) : 0
  const waveAngle=.51+.49*Math.sin(5*Math.PI*smooth(u,.16,.74))
  const face=station===6 ? pulse(.01,.14,.9,1) : 0
  const spin=station===2 ? pulse(.1,.26,.74,.9) : station===4 ? pulse(.31,.43,.664,.765) : 0
  const angle=station===2 ? smooth(u,.26,.74)*4*Math.PI : 0
  const hold=station===2 || station===5 ? pulse(.04,.2,.79,.96) : 0
  const type=station===5 ? pulse(.2,.24,.31,.36)+pulse(.41,.44,.49,.53)+pulse(.58,.61,.68,.72) : 0
  const typing=type*Math.sin(seconds*19.46)
  const written=station===5 ? smooth(u,.19,.33) : 1
  const game=station===5 ? u : 0
  const play=station===5 ? pulse(.32,.405,.93,1) : 0
  const connect=station===4 ? pulse(.01,.085,.31,.405) : 0
  const drawer={
    reach:station===4 ? pulse(.02,.104,.309,.364) : 0,
    open:station===4 ? pulse(.106,.182,.258,.321) : 0,
    key:station===4 ? pulse(.175,.204,.228,.255) : 0,
    tap:station===4 ? pulse(.20,.214,.218,.236) : 0
  }
  // The rack leaves the floor only after the drawer is closed.
  const networkTime=station===4 ? elapsed : 0
  const net={
    lift:smooth(networkTime,.337,.44)*weight,
    rotation:smooth(networkTime,.435,.671)*4*Math.PI,
    vanish:smooth(networkTime,.663,.722)*weight,
    signal:smooth(networkTime,.689,.805)*weight,
    reveal:smooth(networkTime,.723,.821)*weight,
    flow:smooth(networkTime,.797,.999)*weight
  }
  const verify=station===4 ? pulse(.21,.229,.303,.33) : 0
  const check=station===4 ? pulse(.217,.241,.27,.325) : 0
  const nod=station===6 ? pulse(.79,.88,.89,1) : station===1 ? pulse(.69,.75,.76,.84) : 0
  const study={
    sit:station===3 ? pulse(.24,.38,.63,.76) : 0,
    approach:station===3 ? pulse(0,.15,.85,1) : 0,
    adjust:station===3 ? pulse(0,.09,.296,.36)+pulse(.64,.704,.91,1) : 0,
    shades:station===3 ? pulse(.09,.18,.82,.91) : 0,
    change:station===3 ? pulse(.18,.211,.789,.82) : 0,
    glasses:station===3 ? pulse(.211,.296,.704,.789) : 0,
    keys:station===3 ? pulse(.34,.4,.6,.66) : 0,
    work:smooth(u,.37,.63),
    read:station===3 ? pulse(.31,.36,.4,.45)+pulse(.56,.61,.64,.69) : 0,
    tap:Math.sin(seconds*18)
  }
  return {station,pack,face,waveAngle,written,game,play,drawer,net,verify,study,press,letters,nod,factory,check,turn,reach,response,wave,spin,angle,hold,type,typing,connect}
}
export type Arrival=ReturnType<typeof arrival>
