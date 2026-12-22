import {MathUtils} from 'three'

export const span=24
export const lane=2.46
const smooth=MathUtils.smoothstep
// Landings are level. The long drop crosses the circuit gallery.
export function elevation(x:number){
  let y=0
  for(let i=0;i<5;i++)y-=[1.6,7,1.2,1.8,.8][i]*smooth(x-i*span,5,20)
  return y
}
export function slope(x:number){
  return Math.atan2(elevation(x+.45)-elevation(x-.45),.9)
}

const curves=[1.74,-2.36,1.42,-1.62,1.91]
export function bend(x:number){
  const i=Math.floor(x/span)
  const phase=Math.PI*MathUtils.clamp((x-i*span-3)/18,0,1)
  return (curves[i]??0)*Math.sin(phase)**2
}
export const heading=(x:number)=>Math.atan2(bend(x+.25)-bend(x-.25),.5)
