import * as T from 'three'

export function texture(draw: (g: CanvasRenderingContext2D) => void, w = 512, h = 384) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// A tiny hand-drawn desktop. Everything on the monitor is rendered locally.
export function desktop() {
  return texture(g => {
    const rect = (color: string, x: number, y: number, w: number, h: number) => {
      g.fillStyle = color
      g.fillRect(x,y,w,h)
    }
    const sky = g.createLinearGradient(0,0,0,268)
    sky.addColorStop(0,'#1365d2')
    sky.addColorStop(.63,'#51b7ff')
    sky.addColorStop(1,'#c7ebff')
    g.fillStyle = sky
    g.fillRect(0,0,512,384)
    // Stepped silhouettes and dithered highlights, like a low-resolution game.
    const cloud = (x: number,y: number,s: number) => {
      const rows = [[9,6],[7,10],[6,13],[2,18],[1,21],[0,24],[2,20],[6,10]]
      rows.forEach(([a,b],i) => rect(['#fff','#fff','#fff','#f8fcff','#effaff','#e9f7ff','#cfe6ff','#b9dbff'][i],x+a*s,y+i*s,b*s,s))
    }
    cloud(78,75,5)
    cloud(168,90,3)
    cloud(335,31,7)
    cloud(296,76,4)
    cloud(213,148,2)
    cloud(420,151,3)
    let seed = 12
    const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (let x=0; x<512; x+=2) {
      const y = Math.round(242 - 59*Math.cos((x-167)*.0069))
      const edge = Math.round(331 - 97*Math.sin((x-140)*.0042))
      rect('#4884a5',x,221+Math.floor(10*Math.sin(x*.04)+noise()*6),2,160)
      rect('#a9df44',x,y,2,172)
      for(let j=y+5; j<356; j+=3) {
        const c = (j-y)/138+noise()*.135
        rect(c<.23?'#95d83c':c<.41?'#75c733':c<.68?'#55b331':'#329132',x,j,2,3)
      }
      rect('#378e2c',x,edge,2,165)
      for(let j=edge+6; j<356; j+=3) {
        rect(noise()+(j-edge)/48>1.3?'#1c7d39':'#309431',x,j,2,3)
      }
    }
    for (let i=0;i<3;i++) {
      const y=25+i*65
      rect('#23306999',28,y+4,30,23)
      if (i===0) {
        rect('#dce5ef',25,y,29,23)
        rect('#154781',28,y+3,23,16)
        rect('#75d6ff',30,y+4,19,12)
        rect('#f8ede4',30,y+24,18,3)
      } else if (i===1) {
        rect('#eab235',25,y,14,7)
        rect('#ffdc5a',25,y+4,30,21)
        rect('#fff499',25,y+7,30,4)
      } else {
        rect('#fff',26,y,28,26)
        rect('#122036',28,y+5,24,19)
        g.font='bold 14px monospace'
        g.fillStyle='#9cf485'
        g.fillText('>_',31,y+19)
      }
      g.textAlign='center'
      g.font='bold 12px monospace'
      g.fillStyle='#182859'
      g.fillText(['PC','Mod','cmd'][i],41,y+43)
      g.fillStyle='white'
      g.fillText(['PC','Mod','cmd'][i],40,y+42)
      g.textAlign='left'
    }
    rect('#2058c8',0,353,512,31)
    rect('#4e8dff',0,353,512,3)
    rect('#36a440',0,353,100,31)
    rect('#80dc77',0,353,100,3)
    rect('#1a8bea',435,353,77,31)
    g.font='italic bold 22px sans-serif'
    g.fillStyle='white'
    g.fillText('start',31,376)
    g.font='bold 16px monospace'
    g.fillText('12:00',449,375)
    for (let i=0;i<4;i++) rect(['#ff643c','#78d232','#6da3ff','#ffdb44'][i],10+i%2*8,362+Math.floor(i/2)*8,7,7)
    for(let i=0;i<384;i+=3) rect('#001d4311',0,i,512,1)
  })
}

// A single reusable CRT texture. The keyboard and simulation use the same clock.
export function physicsPreview(background:T.CanvasTexture){
  const map=texture(g=>g.drawImage(background.image,0,0))
  const g=(map.image as HTMLCanvasElement).getContext('2d')!
  let frame=-1
  function draw(show:number){
    const next=Math.round(Math.min(show,.62)*120)
    if(next===frame)return
    frame=next
    g.drawImage(background.image,0,0)
    if(next>=74){map.needsUpdate=true;return}
    const t=next/120
    const applied=t>=.175
    g.save()
    g.globalAlpha=1-T.MathUtils.smoothstep(t,.55,.615)
    g.fillStyle='#153977'
    g.fillRect(77,33,408,304)
    g.fillStyle='#2963ce'
    g.fillRect(80,36,402,42)
    g.fillStyle='white'
    g.font='bold 30px monospace'
    g.fillText('game.cfg',93,67)
    g.fillStyle='#f27849'
    g.fillRect(447,42,27,27)
    g.fillStyle='#121f36'
    g.fillRect(81,78,400,255)
    g.fillStyle='#bbecfd'
    g.font='bold 43px monospace'
    g.fillText('jump =',98,128)
    const value=t<.068?'2':t<.109?'':t<.142?'1':'12'
    g.fillStyle=applied?'#8bffbd':'#ffb255'
    g.fillText(value+(applied?'':'_'),285,128)
    g.fillStyle='#466387'
    g.fillRect(97,300,367,4)
    const cycle=applied?(t-.175)/.245:t/.175
    const arc=cycle<1?cycle:Math.min(1,(cycle-1)/.55)
    const height=applied?(cycle<1?115:35):20
    const y=281-height*4*arc*(1-arc)
    const x=applied?151+241*Math.min(1,cycle/1.55):151
    g.fillStyle='#081523'
    g.beginPath();g.ellipse(x,297,18+(281-y)*.06,4,0,0,Math.PI*2);g.fill()
    g.fillStyle='#ff8a40'
    g.beginPath();g.arc(x,y,19,0,Math.PI*2);g.fill()
    g.fillStyle='#ffe0a6'
    g.beginPath();g.arc(x-6,y-7,5,0,Math.PI*2);g.fill()
    g.restore()
    map.needsUpdate=true
  }
  return {map,draw}
}

export function print(text: string, background: string, color: string) {
  return texture(g => {
    g.fillStyle = background
    g.fillRect(0,0,512,128)
    g.fillStyle = color
    g.textAlign='center'
    g.font='bold 75px monospace'
    g.fillText(text,256,89,456)
  },512,128)
}
