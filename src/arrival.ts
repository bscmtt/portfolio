import { MathUtils } from 'three'

const smooth=MathUtils.smoothstep
const lengths=[0,4.7,3.05,3.55,2.45,2.4,4.2]
export const duration=(station:number)=>lengths[station]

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
export function arrival(station:number, seconds:number, weight:number,city=0,memories=0) {
  const home=station===1
  const elapsed=Math.min(1,seconds/duration(station))
  // The childhood scene opens at the keyboard, after the dismount and swivel.
  const u=home ? Math.min(1,seconds/1.82) : elapsed
  const pulse=(a:number,b:number,c:number,d:number)=>
    smooth(u,a,b)*(1-smooth(u,c,d))*weight
  const pack=packing(memories,home && memories>0 ? weight : 0)
  const turn=home || station===6 ? 0 : station===3 ? pulse(0,.14,.87,1) : station===4 ? pulse(0,.12,.76,1) : pulse(0,.29,.62,1)
  const reach=station===2 ? pulse(.22,.40,.505,.69) : station===5 ? .29*pulse(.13,.41,.62,.91) : 0
  const response=home ? pulse(.04,.18,.72,1) : 0
  const letters=Math.floor(5*smooth(u,.12,.58))
  const end=home || station===6 ? weight : 0
  const seat=home ? 1 : smooth(u,0,.18)
  const look=home?smooth(u,.56,.94):smooth(u,.31,.52)
  const rise=station===6?smooth(u,.43,.58):0
  const step=station===6?smooth(u,.49,.68):0
  const face=look*end*(1-pack.pose)
  const finish={
    approach:seat*end,
    sit:seat*end*(1-pack.pose)*(1-rise),
    backStep:.58*(1-seat),
    stand:home?pack.pose:step*end,
    lean:home ? .42*pulse(.02,.23,.47,.8) : station===6 ? .4*pulse(.26,.41,.46,.56) : 0,
    seatX:home ? .92 : 1.68,
    seatZ:2.06,
    yaw:home?Math.PI-.64-.77*look*end:2.63-3.33*look,
    offer:station===6?smooth(u,.585,.795)*end:0,

    greeting:station===6?smooth(u,.40,.73)*end:0,
    keys:(home?1-smooth(u,.51,.73):smooth(u,.10,.18)*(1-smooth(u,.27,.36)))*end*(1-pack.pose),
    power:1,output:home?1:smooth(u,.1,.33),
    weight:end
  }
  // The key press sends the packet, then the buildings rise and light up.
  const action=(a:number,b:number,c:number,d:number)=>
    smooth(city,a,b)*(1-smooth(city,c,d))*weight
  const connect=action(0,.09,.29,.4)
  const drawer={
    reach:action(.01,.1,.29,.37),
    open:action(.09,.17,.245,.32),
    key:action(.16,.2,.225,.255),
    tap:action(.19,.21,.22,.24)
  }
  const net={
    lift:.18*smooth(city,.32,.49),
    rotation:.4*smooth(city,.36,.59),
    vanish:smooth(city,.42,.64),
    signal:smooth(city,.37,.59),
    reveal:smooth(city,.53,.74),
    flow:smooth(city,.66,1)
  }
  const verify=action(.21,.23,.29,.33)
  const check=action(.21,.24,.28,.34)
  const nod=station===6 ? .70*pulse(.77,.83,.85,.92) : (station===5 || home) ? .56*pulse(.68,.81,.82,.99) : 0
  const study={
    sit:station===3 ? pulse(.25,.37,.65,.76) : 0,
    approach:station===3 ? pulse(0,.15,.85,1) : 0,
    adjust:station===3 ? pulse(0,.09,.296,.36)+pulse(.64,.704,.91,1) : 0,
    shades:station===3 ? pulse(.09,.18,.82,.91) : 0,
    change:station===3 ? pulse(.18,.211,.789,.82) : 0,
    glasses:station===3 ? pulse(.211,.296,.704,.789) : 0,
    keys:station===3 ? pulse(.34,.4,.6,.66) : 0,
    work:station===3 ? smooth(u,.37,.63)*weight : 0,
    read:station===3 ? pulse(.31,.36,.4,.45)+pulse(.56,.61,.64,.69) : 0,
    tap:Math.sin(seconds*18)
  }
  return {station,show:elapsed,presenting:elapsed*weight,pack,face,finish,drawer,net,verify,study,letters,nod,check,turn,reach,response,connect}
}
export type Arrival=ReturnType<typeof arrival>
