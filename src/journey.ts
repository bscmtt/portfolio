import * as T from 'three'
import { label } from './models'
import { print } from './art'

const smooth=T.MathUtils.smoothstep
export function journey(world:T.Scene){
  const edge=new T.Group(), floor=new T.Group(), sky=new T.Group()
  world.add(edge,floor,sky)
  const slab=new T.BoxGeometry(.48,.16,1.08)
  const mark=new T.BoxGeometry(.45,.02,.05)
  const navy=new T.MeshStandardMaterial({color:'#233a59'})
  const orange=new T.MeshBasicMaterial({color:'#ff883f'})
  const cyan=new T.MeshBasicMaterial({color:'#6cdfff'})
  function tile(parent:T.Group,x:number,z:number,alt=false){
    const block=new T.Mesh(slab,navy)
    block.position.set(x,-.08,z)
    const stripe=new T.Mesh(mark,alt?cyan:orange)
    stripe.position.set(0,.085,.48)
    block.add(stripe)
    parent.add(block)
    return block
  }
  for(let i=0;i<11;i++)tile(edge,5.75+i*.5,1.54)
  const landing=Array.from({length:15},(_,i)=>tile(floor,13+i*.5,1.54,true))
  const trail=new T.BoxGeometry(.015,1,.015)
  for(let i=0;i<54;i++){
    const line=new T.Mesh(trail,i%5?cyan:orange)
    line.position.set((i%2?1:-1)*(.95+i*1.73%2.6),4-i*5.31%20,-1-i%3)
    line.scale.y=.12+i*.27%1
    sky.add(line)
  }
  for(const [i,s] of ['01','{}','</>','10','[]','01'].entries()){
    label(sky,print(s,'#0b101c','#78dafa'),.72,.3,[(i%2?1:-1)*(1.55+i%3*.55),-i*2.35,-.4])
  }
  // Fade the trails in place so they never converge on the guide.
  const skyBlue=cyan.clone(), skyGold=orange.clone()
  const fades=new Set<T.Material>()
  for(const item of sky.children){
    const part=item as T.Mesh<T.BufferGeometry,T.Material>
    if(part.material===cyan || part.material===orange){
      part.material=part.material===cyan ? skyBlue : skyGold
    }
    part.material.transparent=true
    part.material.depthWrite=false
    fades.add(part.material)
  }
  return (p:number,x:number)=>{
    const u=p-2
    const fall=smooth(u,0,.19)*(1-smooth(u,.81,1))
    const flight=smooth(u,.21,.36)*(1-smooth(u,.66,.74))
    // Move the scenery up relative to the tracking camera. Reverse scroll retraces the same arc.
    const depth=14*T.MathUtils.clamp((u-.23)/.51,0,1)**2
    edge.visible=floor.visible=sky.visible=fall>0
    edge.position.y=depth+fall-1
    floor.position.y=depth-14+fall-1
    sky.position.set(x,depth,0)
    if(flight)for(const material of fades)material.opacity=flight
    sky.visible=flight>0
    landing.forEach((block,i)=>{
      const k=smooth(u,.49+i*.019,.64+i*.019)
      block.position.y=-.08-2*(1-k)
      block.scale.setScalar(k)
    })
    const land=smooth(u,.738,.782)*(1-smooth(u,.782,.91))
    return {fall,flight,land}
  }
}
