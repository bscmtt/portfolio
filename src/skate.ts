import * as T from 'three'
import { Parts } from './models'

const smooth=T.MathUtils.smoothstep
export const deckHeight=.197

export function skating(stage:number,p:number,direction:number){
  const u=p-stage
  const ride=stage===0 || stage===2 ? 0 : smooth(u,.055,.19)*(1-smooth(u,.825,.96))
  const forward=(1+direction)*.5
  const beat=(t:number)=>smooth(t,.115,.22)*(1-smooth(t,.31,.43))
  // Between UniFE and the rack, clear the shoes before the deck rolls.
  // Use chapter progress so reversing a swipe retraces the same trick.
  const flipTime=stage===3 ? u : 0
  const lift=T.MathUtils.clamp((flipTime-.265)/.53,0,1)
  const jump=4*lift*(1-lift)
  const release=smooth(flipTime,.285,.405)*(1-smooth(flipTime,.64,.755))
  const spin=T.MathUtils.clamp((flipTime-.335)/.385,0,1)
  const flip=2*Math.PI*(spin-.72*Math.sin(2*Math.PI*spin)/(2*Math.PI))
  const preload=smooth(flipTime,.16,.245)*(1-smooth(flipTime,.255,.34))
  const landing=smooth(flipTime,.735,.797)*(1-smooth(flipTime,.8,.89))
  const flick=smooth(flipTime,.287,.36)*(1-smooth(flipTime,.36,.51))
  const push=(forward*beat(u)+(1-forward)*beat(1-u))*(stage===3 ? 1-smooth(u,.14,.245) : 1)
  const stroke=forward*smooth(u,.19,.33)+(1-forward)*smooth(1-u,.19,.33)
  const manual=stage===5 ? smooth(u,.39,.53)*(1-smooth(u,.69,.8)) : 0
  const kickPitch=.31*smooth(flipTime,.225,.301)*(1-smooth(flipTime,.31,.435))
    -.13*smooth(flipTime,.652,.744)*(1-smooth(flipTime,.744,.802))
  const pitch=kickPitch+direction*.24*manual
  // Rotate about the loaded truck until the wheels leave the surface.
  const pivot=.48*Math.abs(Math.sin(pitch))*(1-jump)
  const carve=Math.sin(2*Math.PI*u)
  return {ride,push,stroke,air:jump,pitch,pivot,manual,carve,direction,flip,release,flick,bend:.62*preload+.55*landing+.22*jump}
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
  const contact=wheels.map(()=>new T.Vector3())
  function tires(){
    wheels.forEach((wheel,i)=>deck.localToWorld(contact[i].set(wheel.position.x,-deckHeight,0)))
    return contact
  }
  function roll({ride,flip,release}:Ride,x:number){
    deck.visible=ride>0
    if(!ride)return
    deck.rotation.x=-flip
    deck.position.y=-.27*release
    deck.scale.set(ride,ride,ride)
    for(const wheel of wheels)wheel.rotation.z=-x/(.073*1.35)
  }
  return {roll,tires}
}
