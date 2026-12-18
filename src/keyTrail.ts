import { terrain } from './terrain'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { texture } from './art'

const smooth=T.MathUtils.smoothstep

// The first five keys rise beneath the CRT. The rest follow the first run.
export function keyTrail(world:T.Scene){
  const letters='QWERTYUIOP↵'
  const n=letters.length, pitch=.84
  const size=new T.Vector3()
  const trail=new T.Group()
  world.add(trail)
  const batch=(w:number,h:number,d:number,r:number,color:string)=>{
    const mesh=new T.InstancedMesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color}),n)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    trail.add(mesh)
    return mesh
  }
  const cap=batch(.787,.275,1.04,.057,'white')
  const base=batch(.817,.11,1.09,.035,'#263957')
  const stem=batch(.56,.185,.73,.02,'#a383ff')
  const ivory=new T.Color('#eee6d0'),orange=new T.Color('#ff803d'),violet=new T.Color('#a383ff'),tint=new T.Color()
  // A shared atlas keeps the legends readable from the low camera angle.
  const atlas=texture(g=>{
    g.fillStyle='#19273e'
    g.font='bold 92px monospace'
    g.textAlign='center'
    g.textBaseline='middle'
    for(let i=0;i<n;i++)g.fillText(letters[i],i*128+64,68)
  },128*n,128)
  const ink=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false})
  const labels=Array.from(letters,(_,i)=>{
    const plane=new T.PlaneGeometry(.31,.31)
    const uv=plane.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/n)
    const label=new T.Mesh(plane,ink)
    trail.add(label)
    return label
  })
  const matrix=new T.Matrix4()
  return (p:number,runner:number,feet:()=>T.Vector3[])=>{
    const jump=p<1
    const reveal=jump ? smooth(p,.43,.70)*(1-smooth(p,.909,1))
      : smooth(p,1,1.14)*(1-smooth(p,1.83,2))
    trail.visible=reveal>0
    if(!trail.visible)return 0
    const soles=feet()
    let depression=0
    const count=jump ? 5 : n
    cap.count=base.count=stem.count=count
    for(let i=0;i<n;i++){
      const label=labels[i]
      label.visible=i<count
      if(!label.visible)continue
      const x=2.035+pitch*(jump ? i-4 : i)
      const build=jump ? smooth(p,.29+.078*i,.48+.078*i) :
        1-smooth(Math.abs(x-runner),2.02,3.54)
      const scale=build*reveal
      const lift=1-build
      const ground=terrain(jump ? 0 : 1,x)
      let press=0
      for(const foot of soles){
        const contact=(1-smooth(foot.y-ground.y,.02,.22))*(1-smooth(Math.abs(foot.x-x),.12,.58))
        press=Math.max(press,contact)
      }
      const floor=ground.y-.31*(1-scale)
      depression=Math.max(depression,press*scale)
      const y=floor-(.137+.123*press)*scale
      const z=1.54+ground.z
      base.setMatrixAt(i,matrix.makeScale(scale,scale,scale).setPosition(x,floor-.48*scale,z))
      stem.setMatrixAt(i,matrix.makeScale(scale,scale,scale).setPosition(x,floor-.354*scale,z))
      cap.setMatrixAt(i,matrix.makeRotationX(-.46*lift).scale(size.setScalar(scale)).setPosition(x,y,z))
      cap.setColorAt(i,tint.copy(i===count-1 ? orange : ivory).lerp(violet,press))
      label.rotation.x=-.46*lift
      label.position.set(0,.03,.523).applyEuler(label.rotation).multiplyScalar(scale)
      label.position.x=x
      label.position.y+=y
      label.position.z+=z
      label.scale.setScalar(scale)
      label.visible=scale>.15
    }
    cap.instanceColor!.needsUpdate=true
    for(const mesh of [cap,stem,base])mesh.instanceMatrix.needsUpdate=true
    return depression*.114
  }
}
