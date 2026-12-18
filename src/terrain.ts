import * as T from 'three'

const smooth=T.MathUtils.smoothstep
// Horizontal distance from the standing pose, in chapters. Each curve meets
// the floor with a horizontal tangent, including when traversed in reverse.
const origin=2.035
const profiles=[
  [0,0,0], [1.12,.73,-.12], [0,0,0],
  [-.72,-.74,.1], [1.02,-.8,.08], [.18,1.25,0]
]
export function terrain(stage:number,x:number){
  const u=T.MathUtils.clamp((x-origin)/8-stage+1,0,1)
  const [rise,bend,bias]=profiles[stage] ?? profiles[0]
  const arc=Math.sin(Math.PI*u)**2
  const crest=Math.sin(Math.PI*(u+bias*arc))**2
  return {y:rise*crest,z:bend*arc}
}

export function runningTrack(world:T.Scene){
  const count=32
  const slab=new T.InstancedMesh(new T.BoxGeometry(.37,.13,1.05),
    new T.MeshStandardMaterial({color:'#233a59'}),count)
  const stripe=new T.InstancedMesh(new T.BoxGeometry(.22,.025,.055),
    new T.MeshBasicMaterial({color:'#a383ff'}),count)
  world.add(slab,stripe)
  const m=new T.Object3D()
  for(const obj of [slab,stripe]){
    obj.frustumCulled=false
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  // Sample the fixed roadway just once per crossing. Only its reveal changes.
  let current=-1
  const road=Array.from({length:count},()=>({center:0,y:0,z:0,pitch:0}))
  return (stage:number,x:number,run:number)=>{
    const strength=stage===2 ? 0 : smooth(run,.005,.20)
    slab.visible=stripe.visible=strength>0
    if(!strength)return
    if(current!==stage){
      current=stage
      road.forEach((tile,i)=>{
        const center=origin+(stage-1)*8+(i-5.5)*.4
        const left=terrain(stage,center-.2),right=terrain(stage,center+.2)
        tile.center=center
        tile.y=(left.y+right.y)/2
        tile.z=1.54+(left.z+right.z)/2
        tile.pitch=Math.atan2(right.y-left.y,.4)
      })
    }
    for(let i=0;i<count;i++){
      const {center,y,z,pitch}=road[i]
      const scale=strength*(1-smooth(Math.abs(center-x),2.18,3.55))
      const height=y-.035*(1-scale)
      m.rotation.z=pitch
      m.scale.set(scale/Math.cos(m.rotation.z),scale,scale)
      m.position.set(center,height-.065*scale,z)
      m.updateMatrix()
      slab.setMatrixAt(i,m.matrix)
      m.position.set(center,height+.009*scale,z+.465*scale)
      m.updateMatrix()
      stripe.setMatrixAt(i,m.matrix)
    }
    slab.instanceMatrix.needsUpdate=stripe.instanceMatrix.needsUpdate=true
  }
}
