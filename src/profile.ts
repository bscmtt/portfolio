// The dossier is an ordinary HTML document fragment. Deep links work before 3D loads.
export function profile(){
  const panel=document.querySelector<HTMLDialogElement>('#profilo')!
  const entry=document.querySelector<HTMLAnchorElement>('#quick')!
  const language=document.querySelector<HTMLButtonElement>('#quick-lang')!
  const back=document.querySelector<HTMLButtonElement>('#back')!
  const current=()=>document.documentElement.dataset.chapter || 'home'
  let origin=current()
  const localize=()=>{
    const english=document.documentElement.lang==='en'
    language.textContent=english?'IT':'EN'
    language.ariaLabel=english?'Italiano':'English'
  }
  function show(){
    if(panel.open)return
    origin=current()
    localize()
    panel.showModal()
    panel.scrollTop=0
    back.focus({preventScroll:true})
    document.dispatchEvent(new Event('profile-open'))
  }
  function leave(id=origin){
    panel.close()
    if(location.hash==='#profilo')history.replaceState(null,'','#'+id)
    entry.focus({preventScroll:true})
  }
  entry.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
    e.preventDefault()
    if(location.hash!=='#profilo')history.pushState(null,'','#profilo')
    show()
  }
  language.onclick=()=>{document.querySelector<HTMLButtonElement>('#lang')!.click();localize()}
  panel.querySelector<HTMLButtonElement>('#to-cases')!.onclick=()=>{
    const heading=panel.querySelector<HTMLElement>('#case-list')!
    heading.focus({preventScroll:true})
    heading.scrollIntoView({block:'start',behavior:'instant'})
  }
  back.onclick=()=>leave()
  panel.oncancel=e=>{e.preventDefault();leave()}
  panel.querySelector<HTMLAnchorElement>('.brand')!.onclick=()=>leave('home')
  addEventListener('hashchange',()=>{
    if(location.hash==='#profilo')show()
    else if(panel.open)panel.close()
  })
  if(location.hash==='#profilo')show()
}
