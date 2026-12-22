import * as T from 'three'
import {Parts,label} from './models'
import {texture} from './art'

export function platform(root:T.Group,wood=false){
  const p=new Parts()
  p.box('#242039',[5.96,.21,4.54],[0,-.17,.54],.095)
  p.box('#8864dc',[5.88,.043,4.48],[0,-.079,.54],.019)
  for(let i=0;i<15;i++){
    const c=wood?['#92614f','#865749','#905c49']:['#394260','#343e5c','#35405b']
    p.box(c[i%3],[.386,.064,4.4],[(i-7)*.39,-.032,.54],.012)
  }
  for(let i=0;i<3;i++)p.box('#ff944d',[.13,.052,.025],[-2.65+i*.18,-.16,2.81])
  p.finish(root)
}

export function room(root:T.Group,retro:boolean){
  platform(root,true)
  const p=new Parts(),ink='#302745',cream='#ffdfab'
  p.box('#51456b',[5.85,3.54,.18],[0,1.77,-1.59],.08)
  p.box(ink,[5.8,.21,.08],[0,.105,-1.46])
  p.box(ink,[2.57,2.42,.12],[-1.42,2.29,-1.46],.055)
  const sky=texture(g=>{
    const f=g.createLinearGradient(0,0,0,384)
    f.addColorStop(0,'#6555af')
    f.addColorStop(.58,'#ff8b67')
    f.addColorStop(1,'#ffd180')
    g.fillStyle=f;g.fillRect(0,0,512,384)
    g.fillStyle=cream;g.beginPath();g.arc(127,121,55,0,7);g.fill()
    for(let i=0;i<26;i++){
      g.fillStyle='#ffdac440';g.fillRect(i*127%510,i*41%192,16+i*3,3)
    }
    for(let j=0;j<2;j++)for(let i=0;i<17;i++){
      const y=188+j*63+(i*71+j*33)%88
      g.fillStyle=j?'#342950':'#844c70';g.fillRect(i*32,y,33,210)
      g.fillRect(i*32+4,y-8,14,9)
      g.fillStyle=cream
      for(let k=0;k<8;k++)if((i+k)%3)g.fillRect(i*32+6+k%2*13,y+9+Math.floor(k/2)*15,6,6)
    }
  })
  label(root,sky,2.39,2.19,[-1.42,2.29,-1.39])
  p.box(ink,[.065,2.27,.09],[-1.42,2.29,-1.33])
  p.box(ink,[2.44,.07,.08],[-1.42,2.28,-1.33])
  p.box('#93759b',[2.7,.09,.38],[-1.42,1.13,-1.31],.027)
  p.box(ink,[2.52,.1,.51],[1.39,2.58,-1.27],.034)
  for(let i=0;i<8;i++){
    const h=.34+(i*7%5)*.069
    p.box([cream,'#df6943','#9e87ff',ink][i%4],[.134,h,.32],[.36+i*.147,2.63+h/2,-1.26],.012)
    p.box(cream,[.09,.023,.02],[.36+i*.147,2.73,-1.1])
  }
  // A tiny second deck on the shelf.
  p.box('#ef773a',[.9,.064,.26],[2.07,2.8,-1.23],.032)
  for(const x of [1.79,2.35])p.drum(cream,.072,.29,[x,2.71,-1.23])
  if(retro){
    // Warm task light clipped to the desk, clear of the speakers and PC.
    p.box('#614739',[.18,.08,.28],[-2.49,1.24,-.86],.022)
    p.wire('#443e45',[[-2.49,1.24,-.86],[-2.52,2.46,-.84],[-2.16,2.74,-.62],[-1.85,2.65,-.43]],.024)
    p.add(new T.CylinderGeometry(.076,.205,.211,24),'#ce6837',[-1.83,2.57,-.41],[0,0,.25])
    p.drum('#fff1bd',.165,.019,[-1.804,2.465,-.41],[0,0,.25])
    const lamp=new T.PointLight('#ffca8d',1.33,2.35)
    lamp.position.set(-1.79,2.41,-.39)
    root.add(lamp)
    for(const x of [-1.32,1.96]){
      p.box('#b9af98',[.39,.83,.5],[x,1.62,-.13],.055)
      for(const y of [1.47,1.81]){
        p.drum(ink,.142,.042,[x,y,.131])
        p.drum('#625568',.087,.049,[x,y,.139])
      }
    }
    p.add(new T.TorusGeometry(.24,.016,8,36),cream,[-1.91,1.241,.77],[Math.PI/2,0,0])
    p.add(new T.RingGeometry(.055,.24,48),'#b2c7ee',[-1.91,1.243,.77],[-Math.PI/2,0,0])
    p.box('#dc6d43',[.47,.5,.47],[-2.12,1.46,-.32],.07)
    for(let i=-2;i<=2;i++)p.add(new T.SphereGeometry(1,10,8).scale(.1,.34,.105),'#3c927e',[-2.12+i*.11,1.87-.045*Math.abs(i),-.32+i*.06],[0,0,-i*.45])
    p.wire(ink,[[1.54,1.29,-1],[2.76,.92,-1.15],[2.52,.06,-.6],[2,.065,-.81]],.035)
  }
  p.finish(root)
  const glow=new T.PointLight(retro?'#ff9961':'#9a8bff',5,4)
  glow.position.set(-2.2,2.53,-.85)
  root.add(glow)
}
