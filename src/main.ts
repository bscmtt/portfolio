import {profile} from './profile'
const one = <E extends Element=HTMLElement>(s:string)=>document.querySelector<E>(s)!
const sections = [...document.querySelectorAll('section')]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const fallback = one<HTMLImageElement>('.fallback')
const view = one('#view')
const language = one('#lang')
const elements=[...document.querySelectorAll<HTMLElement>('[data-en]')]
const it=elements.map(el=>el.textContent!)
const copy=one<HTMLButtonElement>('#copy')
const email=one<HTMLAnchorElement>('.email a')
const statusText=one('.email [role=status]')
let clearStatus=0
copy.hidden=!navigator.clipboard?.writeText
copy.onclick=async()=>{
  const english=document.documentElement.lang==='en'
  try{
    await navigator.clipboard.writeText(email.textContent!)
    statusText.textContent=english?'Copied':'Copiata'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(email)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    statusText.textContent=english?'Copy the selected address':'Copia l’indirizzo selezionato'
  }
  clearTimeout(clearStatus)
  clearStatus=window.setTimeout(()=>statusText.textContent='',2200)
}
const originalTitle=document.title
const description=one<HTMLMetaElement>('meta[name="description"]')
const italianDescription=description.content
const homeSources=fallback.srcset
function translate(english:boolean) {
  document.documentElement.lang=english?'en':'it'
  document.title=english?'Mattia Boschini · Linux systems and web infrastructure':originalTitle
  description.content=english?'Mattia Boschini’s portfolio, from industrial automation to Linux servers for ComforTables and Dental, web development and computer science in Ferrara.':italianDescription
  one('header nav').ariaLabel=english?'Main':'Principale'
  language.textContent=english?'IT':'EN'
  document.querySelectorAll<HTMLAnchorElement>('a[download]').forEach(el=>el.href='/Mattia-Boschini-'+(english?'EN':'IT')+'.pdf')
  copy.title=copy.ariaLabel=english?'Copy email':'Copia email'
  statusText.textContent=''
  language.lang=english?'it':'en'
  language.ariaLabel=english?'IT · Italiano':'EN · English'
  one('#projects').textContent=english?'Projects':'Progetti'
  elements.forEach((el,i)=>el.textContent=english?el.dataset.en!:it[i])
}
language.onclick=()=>{
  const english=document.documentElement.lang==='it'
  translate(english)
  sync()
  try {localStorage.setItem('mattia-language',english?'en':'it')} catch { /* optional preference */ }
}
try {if(localStorage.getItem('mattia-language')==='en')translate(true)} catch { /* Italian by default */ }

let current=-1, position=0
let select: ((index:number,jump?:boolean)=>void)|undefined
let progress=0
let positions:number[]=[]
function sync() {
  positions=sections.map(el=>el.getBoundingClientRect().top)
  const next=positions.findIndex(y=>y>0)
  position=next<=0 ? (next===0?0:sections.length-1)
    : next-positions[next]/(positions[next]-positions[next-1])
  if(select && view.parentElement!.classList.contains('ready')) {
    select(motion.matches?Math.round(position):position)
    paint(motion.matches?Math.round(position):progress)
  } else {
    paint(position)
    select?.(position)
  }
}
function paint(value:number) {
  progress=value
  const animated=select && view.parentElement!.classList.contains('ready') && !motion.matches
  document.documentElement.classList.toggle('running',Boolean(animated))
  const flight=!animated ? 0 : Math.min(1,Math.max(0,(Math.abs(value-Math.round(value))-.023)*5.5))
  document.documentElement.style.setProperty('--flight',String(flight))
  document.documentElement.style.setProperty('--route',String(value/(sections.length-1)))
  const chapter=animated ? value : position
  const index=Math.round(chapter)
  document.documentElement.classList.toggle('travelling',Boolean(animated && (Math.abs(chapter-index)>.065)))
  sections.forEach((el,i)=>{
    const offset=i-chapter
    const opacity=motion.matches?1:Math.max(0,1-flight*1.65)*Math.min(1,Math.max(0,(.5-Math.abs(offset))*3.6))
    const shift=motion.matches || opacity===0 ? 0 : -positions[i]+offset*80
    if(opacity===0 && el.style.getPropertyValue('--visible')==='0')return
    el.style.setProperty('--drift',(offset*48)+'px')
    el.style.setProperty('--shift',shift+'px')
    el.style.setProperty('--visible',String(opacity))
  })
  if(current===index)return
  // Transparent chapters remain in the document, but only visible actions take focus.
  sections.forEach((section,i)=>{
    const article=section.querySelector('article')!
    article.inert=i!==index
    if(i===index)article.removeAttribute('aria-hidden')
    else article.setAttribute('aria-hidden','true')
  })
  sections[current]?.classList.remove('active')
  sections[index].classList.add('active')
  current=index
  const chapterId=sections[index].id
  document.documentElement.dataset.chapter=chapterId
  if(!view.parentElement!.classList.contains('ready'))showFallback()
}
function showFallback(){
  if(current===0 && fallback.srcset===homeSources)return
  fallback.srcset=current===0?homeSources:''
  fallback.src=['/pc.webp','/line.webp','/books.webp','/rack.webp','/code.webp','/mac.webp'][current]+'?v=6final'
}
// Keep normal skating between neighbours, skip intermediate scenes on shortcuts.
document.querySelectorAll<HTMLAnchorElement>('header a[href^="#"]').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button!==0)return
    const index=sections.findIndex(section=>'#'+section.id===link.hash)
    if(index<0 || Math.abs(index-current)<=1)return
    event.preventDefault()
    if(location.hash!==link.hash)history.pushState(null,'',link.hash)
    sections[index].scrollIntoView({behavior:'instant'})
    select?.(index,true)
    progress=index
    sync()
  })
})
view.addEventListener('webglcontextlost',showFallback,true)
const redirects:Record<string,string>={'#pc':'#home','#automazione':'#codice','#rete':'#server','#menu':'#sviluppo','#dental':'#sviluppo','#comfortai':'#sviluppo'}
function resolveChapter(){
  const hash=redirects[location.hash]
  if(hash) location.replace(hash)
}
resolveChapter()
// Resolve deep links before the first WebGL frame, without a smooth scroll from home.
sections.find(section=>'#'+section.id===location.hash)?.scrollIntoView({behavior:'instant'})
addEventListener('hashchange',resolveChapter)
sync()
document.documentElement.classList.add('js')
addEventListener('scroll',sync,{passive:true})
// A wheel burst is a single gesture. A second gesture can reverse the ride,
// but cannot queue up unseen chapters behind the current destination.
function advance(dir:number) {
  const index=Math.round(position)
  if(!motion.matches && select && (index-progress)*dir>.035)return
  sections[index+dir]?.scrollIntoView({behavior:'instant'})
  sync()
}
let lastWheel=0, wheelDir=0, wheelDistance=0, stepped=false
addEventListener('wheel',e=>{
  if(document.querySelector('dialog[open]') || e.ctrlKey || !e.cancelable || Math.abs(e.deltaY)<=Math.abs(e.deltaX))return
  const now=performance.now(),dir=Math.sign(e.deltaY)
  const pixels=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  if(now-lastWheel>160 || dir!==wheelDir){wheelDistance=0;stepped=false}
  lastWheel=now
  wheelDir=dir
  e.preventDefault()
  if(stepped)return
  wheelDistance+=pixels
  if(wheelDistance<9)return
  stepped=true
  advance(dir)
},{passive:false})
addEventListener('resize',sync)
motion.addEventListener('change',sync)
document.fonts.ready.then(sync)
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
  const dir=['ArrowDown','ArrowRight','PageDown'].includes(e.key)?1:['ArrowUp','ArrowLeft','PageUp'].includes(e.key)?-1:0
  if(dir) {
    e.preventDefault()
    if(!e.repeat)advance(dir)
  }
})
// Keep the first paint independent of Three.js and allow immediate navigation.
function startup(){
  let seen=false
  try{seen=localStorage.getItem('mb-intro')==='seen'}catch{}
  const overlay=one('#startup')
  const root=document.documentElement
  if(seen || motion.matches || location.hash || window.scrollY>0){
    overlay.remove()
    return ()=>{}
  }
  view.append(overlay)
  root.classList.add('starting')
  const events=new AbortController()
  let finished=false
  const finish=(skip=false)=>{
    if(finished)return
    finished=true
    try{localStorage.setItem('mb-intro','seen')}catch{}
    events.abort()
    root.classList.remove('starting')
    if(skip)overlay.remove()
    else {
      overlay.classList.add('done')
      window.setTimeout(()=>overlay.remove(),450)
    }
  }
  for(const event of ['pointerdown','wheel','keydown','scroll']){
    addEventListener(event,()=>finish(true),{passive:true,signal:events.signal})
  }
  motion.addEventListener('change',()=>finish(true),{signal:events.signal})
  const start=performance.now()
  window.setTimeout(()=>finish(),3200)
  return ()=>window.setTimeout(()=>finish(),Math.max(0,1580-(performance.now()-start)))
}
const reveal=startup()
profile()
function loadScene(){
  const canvas=document.createElement('canvas')
  if(canvas.getContext('webgl2',{alpha:true,antialias:true})) {
    import('./scene').then(async ({scene})=> {
      // Let input and the first paint run between module evaluation and scene setup.
      await new Promise(resolve=>setTimeout(resolve,0))
      select=scene(view,motion,motion.matches?current:position,paint,canvas)
      requestAnimationFrame(reveal)
    }).catch(()=>{
      view.parentElement!.classList.remove('ready')
      showFallback()
      reveal()
    })
  }else {
    fallback.decode().then(reveal,reveal)
  }
}
const dossier=one<HTMLDialogElement>('#profilo')
if(dossier.open)dossier.addEventListener('close',loadScene,{once:true})
else loadScene()
