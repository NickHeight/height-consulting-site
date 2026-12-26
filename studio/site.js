(() => {
const $ = (s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const phone=matchMedia('(max-width:760px)')
const menu=$('#menu')
$('#open').onclick=e=>{if(!menu.showModal)return;e.preventDefault();menu.showModal()}
menu.onclick=e=>{if(e.target===menu||e.target.closest('a'))menu.close()}
const openFragment=()=>{
 const target=document.getElementById(location.hash.slice(1))
 if(target?.matches('details')){target.open=true;target.scrollIntoView()}
}
openFragment()
addEventListener('hashchange',openFragment)
const videos=all('video')
videos.forEach(v=>{
 const button=$('button',v.parentElement)
 if(v.closest('.orbit') && phone.matches)v.poster='/studio/phone.webp'
 if(v.closest('.orbit')){
   const label=$('.hero .legend b')
   const stages=['Website enquiry','Lead qualified','Assigned to sales','Client portal · 1 of 3 done','Client portal · 2 of 3 done','Client portal · 3 of 3 done','Follow-up complete']
   const caption=(time)=>{
     const stage=[69,95,148,166,184,218].filter(frame=>frame<=time*30).length
     if(label.textContent!==stages[stage])label.textContent=stages[stage]
   }
   if(v.requestVideoFrameCallback){
     const present=(_,frame)=>{
       caption(frame.mediaTime)
       v.requestVideoFrameCallback(present)
     }
     v.requestVideoFrameCallback(present)
   }else{
     v.addEventListener('timeupdate',()=>caption(v.currentTime))
   }
 }
 button.hidden=false
 let stop=false, visible=false, requested=false
 const sync=()=>{
   if(!visible || document.hidden || stop || (!requested && (reduced.matches||navigator.connection?.saveData)))v.pause()
   else v.play().catch(()=>{})
 }
 const update=()=>{
   button.textContent=v.paused?'▶':'Ⅱ'
   button.setAttribute('aria-label',v.paused?'Play film':'Pause film')
 }
 v.onpause=v.onplay=update
 button.onclick=()=>{requested=v.paused;stop=!requested;sync()}
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',()=>{requested=false;sync()})
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.12}).observe(v)
})
const sectors=all('[data-sector]')
function filter(id){
 const rows=all('[data-group]')
 for(const el of rows)el.hidden=id!=='0'&&el.dataset.group!==id
 sectors.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sector===id)))
 const n=rows.filter(r=>!r.hidden).length
 $('#matches').textContent=n+' service'+(n===1?'':'s')
}
sectors.forEach(b=>b.onclick=()=>{
 const url=new URL(location.href),id=b.dataset.sector
 filter(id)
 if(id==='0')url.searchParams.delete('focus')
 else url.searchParams.set('focus',id)
 history.replaceState(history.state,'',url)
})
const params=new URLSearchParams(location.search)
if(sectors.length)filter(['1','2','3'].includes(params.get('focus'))?params.get('focus'):'0')
for(const demo of all('[data-demo]')){
 const cases=all('[data-case]',demo), buttons=all('[data-pick]',demo), filters=all('[data-filter]',demo)
 const show=i=>{
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   cases.forEach((row,j)=>row.hidden=j!==i)
   $('[data-none]',demo).hidden=i!==-1
 }
 buttons.forEach((b,j)=>b.onclick=()=>show(j))
 for(const row of cases){
  const choices=all('[data-choose]',row), results=all('[data-result]',row)
  const choose=i=>{
   choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   results.forEach((r,j)=>r.hidden=i!==j)
  }
  choose(-1)
  choices.forEach((b,i)=>b.onclick=()=>choose(i))
 }
 show(0)
 for(const input of filters)input.onchange=()=>{
   buttons.forEach(b=>b.hidden=filters.some(f=>f.value && b.dataset[f.dataset.filter]!==f.value))
   const shown=buttons.filter(b=>!b.hidden)
   $('[data-count]',demo).textContent=shown.length+' of '+buttons.length+' shown'
   show(buttons.indexOf(shown.find(b=>b.getAttribute('aria-pressed')==='true')||shown[0]))
 }
}
if($('#compose')){
 const topics={"service-crm-sales": "CRM & Sales", "service-ai-receptionist": "AI Receptionist", "service-business-portals": "Business Portals", "service-ai-operations": "AI Operations", "service-construction-intelligence": "Construction Intelligence", "service-ai-assurance": "AI Assurance"}
 const key=params.get('utm_content')
 if(Object.hasOwn(topics,key)){
  const name=topics[key]
  $('#topic').textContent='Interested in '+name+'? Tell Nick about one task, the tools you use and where you get stuck.'
  $('#compose').href+='&body='+encodeURIComponent('Hi Nick, I would like to discuss '+name+'.\n\nThe task I want to improve is ...\nThe tools we use are ...')
 }
}
if(!window.gsap||reduced.matches)return
const mm=gsap.matchMedia()
mm.add('(prefers-reduced-motion:no-preference)',()=>{
 const lenis=window.Lenis&&matchMedia('(hover:hover)').matches?new Lenis({autoRaf:true,anchors:true,lerp:.14}):null
 if(!location.hash){
  gsap.from('.copy > *, .intro h1',{y:18,opacity:.65,duration:1.05,stagger:.065,ease:'power2.out'})
 }
 if(window.ScrollTrigger && $('.story')){
  gsap.registerPlugin(ScrollTrigger)
  gsap.from('.story aside',{y:54,ease:'none',scrollTrigger:{trigger:'.story',start:'top bottom',end:'center center',scrub:.85}})
 }
 return ()=>lenis?.destroy()
})
})()
