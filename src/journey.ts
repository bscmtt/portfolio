import * as T from 'three'
import {Parts,label} from './models'
import {print,texture} from './art'
import {span,lane,elevation,slope} from './terrain'

const ink='#152038',rail='#4f5c69',amber='#ff954d',cyan='#75dbdf',cream='#ffdfb1'
const accents=[amber,cyan,'#94acf8','#b899fa','#efb274']
const smooth=T.MathUtils.smoothstep

// Each gallery is built once. Geometry never wraps past the camera.
export function journey(world:T.Scene){
  const sections:T.Group[]=[]
  const foreground:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[]
  const road=new Parts()
  const wash=texture(g=>{
    const gradient=g.createRadialGradient(128,128,0,128,128,127)
    gradient.addColorStop(0,'#ffecbf42')
    gradient.addColorStop(.58,'#ffefcc20')
    gradient.addColorStop(1,'#ffefd200')
    g.fillStyle=gradient
    g.fillRect(0,0,256,256)
  },256,256)
  const pool=new T.MeshBasicMaterial({map:wash,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const plane=new T.PlaneGeometry(3.1,4.12)
  for(let j=-4;j<5*span+6;j++){
    const x=j+.5,stage=Math.min(4,Math.max(0,Math.floor(x/span)))
    const y=elevation(x),pitch=slope(x)
    const w=1/Math.cos(pitch)
    const r:[number,number,number]=[0,0,pitch]
    const home=x<13 || x>4*span+14
    const wood=x<13?1-smooth(x,6,13):smooth(x-4*span,14,21)
    road.box(j%2?'#343e49':'#363f4b',[w+.015,.18,4.14],[x,y-.101,lane],0,r)
    // At the threshold the individual boards end at staggered steel joints.
    if(home)for(let k=0;k<12;k++){
      if(wood<(k*7%12+.5)/12)continue
      const tone=['#92614f','#865749','#905c49'][Math.abs(j+5*k)%3]
      road.box(tone,[w-.005,.042,.341],[x,y-.022,lane+(k-5.5)*.345],0,r)
    }
    for(const s of [-1,1]){
      road.box(ink,[w+.02,.25,.18],[x,y-.12,lane+s*2.08],0,r)
      road.box(wood>.5?'#b98c65':accents[stage],[w-.025,.025,.048],[x,y+.006,lane+s*1.95],0,r)
      if(j%3===0 && wood<.4)for(let k=-1;k<=1;k++)road.box(rail,[.066,.022,.21],[x+k*.13,y+k*.13*Math.tan(pitch),lane+s*1.65],0,r)
    }
  }
  for(let i=0;i<=5;i++){
    const x=i*span,y=elevation(x)
    road.box(ink,[8,.25,3.54],[x,y-.137,-1.34])
    road.box(rail,[7.96,.04,.14],[x,y-.02,.35])
    for(let k=-2;k<=2;k++)road.box(amber,[.08,.025,.35],[x+k*.19,y,.65])
    const sign=new T.Group()
    world.add(sign)
    sign.position.set(x-3.23,y,-1.9)
    road.box(rail,[.09,2.7,.09],[x-3.23,y+1.35,-1.9])
    label(sign,print('0'+i,ink,accents[Math.min(i,4)]),.87,.56,[0,2.49,.07])
    sign.rotation.y=-.63
  }
  const jump=span+2.035+.53*span
  road.box(ink,[.32,.16,4],[jump,elevation(jump)+.07,lane])
  for(let k=-6;k<=6;k++)road.box(amber,[.33,.012,.16],[jump,elevation(jump)+.153,lane+k*.31])
  road.finish(world).castShadow=false

  for(let i=0;i<5;i++){
    const section=new T.Group()
    sections.push(section)
    world.add(section)
    const near=new Parts(),far=new Parts()
    for(let n=0;n<6;n++){
      const x=i*span+5.25+2.9*n,y=elevation(x)
      const domestic=i===0 && n<3
      const street=i===3 && n>=2 || i===4 && n===0
      const lounge=i===4 && n>0
      const accent=domestic || lounge?cream:accents[i]
      const incline=slope(x)
      const length=2.96/Math.cos(incline)
      const along:[number,number,number]=[0,0,incline]
      const arch=near
      const spot=new T.Mesh(plane,pool)
      spot.rotation.order='ZXY'
      spot.rotation.set(-Math.PI/2,0,slope(x))
      spot.position.set(x,y+.017,lane)
      section.add(spot)
      for(const s of [-1,1]){
        const m=s>0?near:far
        const z=lane+s*2.58
        if(domestic || lounge){
          const wall=domestic?['#a28376','#927878','#666573'][n]:'#584340'
          m.box(wall,[length,5.04,.16],[x,y+2.32,z+s*.24],0,along)
          m.box(domestic && n===2?rail:'#51372f',[length,.27,.12],[x,y+.11,z+s*.1],0,along)
          m.box('#322b37',[.125,4.67,.17],[x-1.36,y+2.27-1.36*Math.tan(incline),z+s*.05])
          if(domestic){
            // Recessed doors and picture rails disappear into the conduit run.
            m.box('#41343a',[1.61,2.83,.11],[x,y+1.33,z+s*.076])
            m.box(n===2?rail:'#724e42',[1.43,2.69,.13],[x,y+1.32,z-s*.016])
            m.box('#dbad72',[.22,.058,.096],[x+.48,y+1.15,z-s*.125])
            m.box('#d0b388',[length,.09,.13],[x,y+3.09,z+s*.1],0,along)
          }else{
            for(let k=0;k<8;k++){
              const dx=(k-3.5)*.34
              m.box(k%2?'#76513e':'#855b44',[.31,3.98,.09],[x+dx,y+2.24+dx*Math.tan(incline),z+s*.115])
            }
            m.box(cream,[length,.047,.09],[x,y+.34,z],0,along)
          }
          m.box('#3e3033',[.3,.74,.15],[x-.97,y+2.2,z])
          m.box('#ffca87',[.2,.53,.19],[x-.97,y+2.2,z-s*.11])
          continue
        }
        if(street){
          // The rack's horizontal strips become inhabited windows above shops.
          const h=7+((n*3+s+3)%5)
          m.box(n%2?'#33374f':'#3e4256',[2.91,h,1.9],[x,y+h/2-.22,z+s*1.44])
          for(let row=0;row<Math.floor((h-3)/1.26);row++)for(let k=-1;k<=1;k++){
            const lit=(row*3+k+n+s+8)%5
            m.box(lit===1?'#e4ad73':lit===2?'#91aec8':'#18253c',[.58,.81,.065],[x+k*.83,y+3.57+row*1.26,z+s*.45])
          }
          m.box('#101d2d',[2.67,2.16,.11],[x,y+1.17,z+s*.42])
          for(const d of [-1,0,1])m.box('#886548',[.046,2.15,.06],[x+d*.82,y+1.17,z+s*.335])
          m.box(rail,[2.8,.11,.68],[x,y+2.45,z+s*.19])
          m.box(n%2?cream:cyan,[2.55,.064,.057],[x,y+2.37,z-s*.086])
          m.box('#676977',[length,.17,.76],[x,y+.005,z+s*.016],0,along)
          continue
        }
        m.box(ink,[.22,4.64,.24],[x,y+2.3,z])
        m.box(rail,[.24,1.5,.23],[x,y+4.94,z-s*.48],0,[-s*.74,0,0])
        m.box(accent,[.24,.62,.255],[x,y+3.56,z])
        m.box(rail,[.32,.48,.36],[x,y+.24,z])
        // Continuous cable runs and bolted steel bases link the tunnel bays.
        for(const h of [.44,4.07,4.23,4.39]){
          m.box(h<1?rail:ink,[2.96/Math.cos(incline),.084,.093],[x,y+h,z+s*.11],0,[0,0,incline])
        }
        m.box(rail,[.43,.088,.48],[x,y+.045,z])
        for(const dx of [-.118,.118])m.drum('#9a958e',.035,.069,[x+dx,y+.097,z-s*.18],[0,0,0])
        if(i===0 || i===1 && n===0){
          m.box(rail,[2.94,.18,.98],[x,y+.85,z+s*.56])
          for(const d of [-.8,.43]){
            m.box('#a9623b',[.85,.74,.72],[x+d,y+1.3,z+s*.58])
            m.box(cream,[.13,.755,.73],[x+d,y+1.3,z+s*.58])
          }
          m.box(amber,[2.92,.1,.1],[x,y+3.1,z+s*.53])
        }else if(i===1 && n<5){
          m.box('#163c48',[2.93,6.1,.2],[x,y+2,z+s*.59])
          for(let k=0;k<8;k++)m.box(k%3?cyan:amber,[.027,5.9,.04],[x-1.1+k*.31,y+2,z+s*.46])
          m.box(ink,[1.76,1.55,.18],[x,y+2,z+s*.36])
          m.box('#455279',[1.24,1.19,.21],[x,y+2,z+s*.32])
          for(let k=0;k<6;k++)for(const d of [-1,1])m.box(amber,[.18,.065,.09],[x+d*.95,y+1.42+k*.22,z+s*.3])
        }else{
          m.box(ink,[2.83,4.5,.62],[x,y+2.25,z+s*.51])
          for(let k=0;k<9;k++){
            m.box(k%2?'#344864':'#25344c',[2.6,.38,.12],[x,y+.4+k*.45,z+s*.17])
            m.box(k%3?cyan:amber,[.14,.074,.04],[x-.92,y+.4+k*.45,z+s*.095])
            m.box(rail,[1.34,.04,.04],[x+.26,y+.4+k*.45,z+s*.095])
          }
          for(let k=0;k<3;k++){
            const h=3.73-k*.19
            const cable=new T.CatmullRomCurve3([
              new T.Vector3(x-.98,y+h,z+s*.08),new T.Vector3(x-.81,y+h-.29,z-s*.14),
              new T.Vector3(x+.59,y+h-.24,z-s*.18),new T.Vector3(x+.92,y+h-.46,z+s*.08)
            ])
            m.add(new T.TubeGeometry(cable,10,.021,5),[cyan,'#5874b4','#eb9456'][k],[0,0,0])
          }
        }
      }
      if(street)continue
      if(domestic || lounge){
        arch.box(domestic?'#987f70':'#362e38',[length,.14,5.49],[x,y+4.51,lane],0,along)
        arch.box('#332f38',[.25,.12,5.26],[x,y+4.36,lane])
        arch.box(cream,[.21,.06,domestic?.87+n*.54:2.33],[x,y+4.265,lane])
        continue
      }
      arch.box(ink,[2.95/Math.cos(slope(x)),.08,3.75],[x,y+5.59,lane],0,[0,0,slope(x)])
      arch.box(rail,[.23,.2,3.33],[x,y+5.48,lane])
      arch.box(n%3?accent:cream,[.24,.054,2.55],[x,y+5.36,lane])
    }
    const wall=near.finish(section)
    wall.castShadow=false
    wall.material.transparent=true
    wall.material.depthWrite=false
    foreground.push(wall)
    far.finish(section).castShadow=false
  }
  return (x:number,cameraZ:number)=>{
    sections.forEach((g,i)=>g.visible=x>i*span-43 && x<(i+1)*span+11)
    const opacity=1-smooth(cameraZ,lane+1.12,lane+2.32)
    for(const mesh of foreground){
      mesh.visible=opacity>.001
      mesh.material.opacity=opacity
      mesh.material.depthWrite=opacity>.995
    }
  }
}
