import * as T from 'three'
import {elevation,lane,slope,span,bend,heading} from './terrain'
const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp

// One lens for the whole route. Its target moves from the rider to the exhibit.
export function descent(camera:T.PerspectiveCamera){
  const focus=new T.Vector3(),eye=new T.Vector3()
  return (stage:number,u:number,x:number,runner:number,z:number,hop:number,h:number,aspect:number,still:boolean,landing:number,greeting:number,person:T.Vector3)=>{
    const follow=still?0:smooth(u,.014,.33)*(1-smooth(u,.67,.986))
    const side=stage===4?smooth(u,.34,.51)*(1-smooth(u,.54,.73)):0
    const dive=stage===2?smooth(u,.22,.46)*(1-smooth(u,.55,.78)):0
    const theta=mix(.22,1.55-.235*side+.072*Math.sin(u*2*Math.PI)*Math.sin(Math.PI*u)**2,follow)
    const radius=mix(14.8,5.75+.7*side,follow)
    const lift=mix(4.95,1.75-3.1*slope(runner+1.1)+.22*dive-.095*landing,follow)
    focus.set(mix(x,runner+.55,follow),elevation(runner)+1.22+.22*hop+.12*follow-.053*landing,mix(.32,lane+bend(runner+.9)+.37*(z-lane-bend(runner)),follow))
    // Hold the server in frame while the signal lights the city.
    const delta=stage+u-4
    focus.x-=.52*(x-3*span)*(1-smooth(Math.abs(delta),.035,.235))
    const gallery=1-smooth(Math.abs(stage+u-5),.03,.30)
    focus.y+=.39*gallery
    eye.set(-Math.sin(theta)*radius,mix(lift,1.58,gallery),Math.cos(theta)*radius)
    // Ease to eye level while keeping the clasp below the face.
    if(greeting){
      focus.x=mix(focus.x,person.x-.285,greeting)
      focus.y=mix(focus.y,person.y+1.39,greeting)
      focus.z=mix(focus.z,person.z+.22,greeting)
      eye.x=mix(eye.x,-1.51,greeting)
      eye.y=mix(eye.y,1.08,greeting)
      eye.z=mix(eye.z,6.32,greeting)
      h=mix(h,Math.max(1.35,1.58/aspect),greeting)
    }
    const axis=focus.x+eye.x
    eye.z+=follow*(bend(axis)-bend(runner+.9))
    camera.position.copy(focus).add(eye)
    camera.lookAt(focus)
    camera.rotateZ(-.10*heading(runner+1)*follow+.022*Math.sin(u*2*Math.PI)*Math.sin(Math.PI*u)**2*follow)
    camera.aspect=aspect
    camera.fov=2*Math.atan(mix(h,2.77+.28*dive,follow)/eye.length())*180/Math.PI
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
}
