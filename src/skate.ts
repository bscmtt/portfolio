import * as T from 'three'
import { Parts } from './models'

const smooth=T.MathUtils.smoothstep
export const deckHeight=.197

// All poses depend on distance along the road, so a reversal retraces the trick.
export function skating(stage:number,p:number,meters:number){
  const u=p-stage
  const ride=smooth(u,.045,.18)*(1-smooth(u,.82,.955))
  const trick=stage===2
  const kickflip=false
  const launch=trick ? .328 : 2
  const land=launch+.398
  const lift=T.MathUtils.clamp((u-launch)/(land-launch),0,1)
  const jump=4*lift*(1-lift)
  const pop=smooth(u,launch-.05,launch+.024)*(1-smooth(u,launch+.029,launch+.189))
  const catchBoard=smooth(lift,.63,.87)
  const release=kickflip ? smooth(lift,.025,.21)*(1-catchBoard) : 0
  const flip=kickflip ? Math.PI*2*smooth(lift,.125,.78) : 0
  const preload=smooth(u,launch-.144,launch-.03)*(1-smooth(u,launch-.03,launch+.035))
  const landing=smooth(u,land-.043,land+.032)*(1-smooth(u,land+.032,land+.147))
  const flick=kickflip ? smooth(lift,.03,.24)*(1-smooth(lift,.27,.54)) : 0
  // The foot sweeps backwards by the distance the wheels travel in contact.
  const stroke=smooth(meters,1.87,3.10)
  const push=smooth(meters,.69,1.92)*(1-smooth(meters,3.05,4.52))
  const manual=0
  const pitch=.345*pop-.088*catchBoard*(1-smooth(lift,.86,1))+.18*manual
  const pivot=.48*Math.abs(Math.sin(pitch))*(1-jump)
  const carve=Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)**2
  return {ride,push,stroke,air:jump,pitch,pivot,manual,carve,direction:1,flip,release,flick,
    bend:.76*preload+.86*landing+.41*jump,landing}
}
export type Ride=ReturnType<typeof skating>

export function skateboard(root:T.Group){
  const deck=new T.Group()
  root.add(deck)
  const m=new Parts(), orange='#ff803d',grip='#30234c',steel='#aeb8bf'
  // Bent maple laminate with a dark grip surface and rounded kicks at both ends.
  for(const [color,y,h] of [['#623abc',-.041,.048],[grip,-.01,.021]] as const){
    m.box(color,[1.12,h,.43],[0,y,0],.009)
    m.finish(deck)
    for(const side of [-1,1]){
      const tip=new T.Group()
      deck.add(tip)
      tip.position.set(side*.55,y,0)
      tip.rotation.z=side*.31
      m.box(color,[.18,h,.43],[side*.09,0,0],.009)
      m.drum(color,.215,h,[side*.18,0,0],[0,0,0])
      m.finish(tip)
    }
  }
  for(const s of [-1,1]){
    m.box(steel,[.129,.065,.185],[s*.48,-.088,0],.012)
    m.drum(steel,.026,.434,[s*.48,-.124,0])
    for(const z of [-.08,.08])m.drum(steel,.014,.006,[s*.48,.002,z],[0,0,0])
  }
  m.box(orange,[.053,.006,.42],[.61,.024,0],.002,[0,0,.31])
  m.finish(deck)
  const wheels=[-1,1].map(s=>{
    for(const z of [-.205,.205]){
      m.drum(orange,.073,.092,[0,0,z])
      m.drum(grip,.033,.098,[0,0,z])
      m.drum(steel,.013,.105,[.043,0,z])
    }
    const axle=m.finish(deck)
    axle.position.set(.48*s,-.124,0)
    return axle
  })
  function roll({flip,release}:Ride,x:number){
    deck.rotation.set(-flip,0,0)
    deck.position.set(0,-.27*release,0)
    deck.scale.setScalar(1)
    for(const wheel of wheels)wheel.rotation.z=-x/(.073*root.scale.x)
  }
  return {roll,deck}
}
