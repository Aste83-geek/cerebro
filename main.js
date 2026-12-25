const people=[
 ['Cyclope','Anchorage',-149.9003,61.2181,'cyclope.webp',{
  'Identité civile':'Scott Summers',
  'Lieu de naissance':'Anchorage, Alaska, États-Unis',
  'Pouvoir mutant':'Ses yeux émettent des rayons rougeâtres d’énergie cinétique. Dans les comics classiques, ces rayons frappent sans brûler. Des traumatismes subis dans l’enfance rendent leur contrôle difficile.',
  'Alias et surnoms':'Cyclope (Cyclops en VO), « Slim », Slym Dayspring',
  'Créateurs':'Stan Lee et Jack Kirby (Uncanny X-Men nº 1, septembre 1963)',
  'Physique':'1,85 m, cheveux châtains',
  'Affiliations':'Leader historique des X-Men, membre de X-Factor (Facteur-X) et des Cinq Phénix, dirigeant d’Utopia dans les comics.',
  'Famille et proches':'Frère d’Alex Summers (Havok) et de Gabriel Summers (Vulcain), Scott a partagé sa vie avec Madelyne Pryor et Jean Grey. Il est le père de Nathan (Cable).'
 }],
 ['Havok','Honolulu',-157.8583,21.3069,'havok.webp',{
  'Identité civile':'Alexander « Alex » Summers',
  'Lieu de naissance':'Honolulu, Hawaï, États-Unis',
  'Pouvoir mutant':'Comme une batterie vivante, Havok absorbe l’énergie cosmique ambiante, notamment l’énergie stellaire, les rayons X et les rayons gamma. Il la libère sous forme d’ondes de plasma très destructrices, souvent canalisées par ses bras ou régulées par son costume.',
  'Alias et surnoms':'Havok, Mutant X, Magistrat Summers, Prince Goblyn, Alex Blanding, Tron',
  'Créateurs':'Arnold Drake et Don Heck. Neal Adams est également associé aux débuts du personnage (Uncanny X-Men nº 54, mars 1969)',
  'Physique':'Environ 1,82 m, cheveux blonds et yeux marron',
  'Affiliations':'X-Men, Facteur-X / X-Factor Investigations, Starjammers, Uncanny Avengers, Confrérie des mauvais mutants, Défenseurs.',
  'Famille et proches':'Fils de Christopher Summers (Corsaire) et de Katherine Anne Summers. frère de Scott Summers (Cyclope) et Gabriel Summers (Vulcain). Il a longtemps été en couple avec Lorna Dane (Polaris).'
 }]
]
const initialView=[-143,41]
const c=earth.getContext('2d'),proj=geo.geoOrthographic(),path=geo.geoPath(proj,c),grid=geo.geoGraticule10()
let land,w,h,r,x,y,lon=initialView[0],lat=initialView[1],z=1,drag,lock=false,timer,selected
function hide(){clearTimeout(timer);bio.hidden=true;lock=false;selected?.classList.remove('active')}
function show(i,pinned){
 hide();lock=pinned;directory.hidden=true
 const [name,city,a,b,portrait,fields]=people[i]
 selected=pins.children[i]
 selected.classList.add('active')
 const rows=Object.entries(fields).map(([label,value])=>
  `<dt>${label}</dt><dd>${value}</dd>`).join('')
 bio.innerHTML=`<button aria-label="Fermer" class="round">×</button><div class="profile"><img src="${portrait}" alt="${name}"><div><div class="small">${city}</div><h2>${name}</h2></div></div><dl>${rows}</dl>`
 bio.scrollTop=0
 bio.firstChild.onclick=hide;bio.hidden=false
 let [u,v]=proj([a,b]),bw=bio.offsetWidth
 bio.style.left=Math.max(8,Math.min(w-bw-8,u<w/2?u+18:u-bw-18))+'px'
 bio.style.top=Math.max(8,Math.min(h-bio.offsetHeight-10,v-bio.offsetHeight/2))+'px'
}
function leave(){clearTimeout(timer);if(!lock)timer=setTimeout(hide,420)}
bio.onmouseenter=()=>clearTimeout(timer);bio.onmouseleave=leave
people.forEach(([name,city,a,b],i)=>{
 let el=document.createElement('button');el.className='pin';el.style.cssText='left:0;top:0;will-change:transform';el.ariaLabel=name+' · '+city;el.onpointerenter=e=>{if(!drag&&!lock&&directory.hidden&&e.pointerType==='mouse')show(i,false)};el.onpointerleave=leave;el.onclick=()=>show(i,true);pins.append(el)
 let item=document.createElement('button');item.innerHTML=name+'<small>'+city+'</small>';item.onclick=()=>{lon=a;lat=b;flush();show(i,true)};directory.append(item)
})

// Le halo reste indépendant du canevas animé.
const halo=document.createElement('div')
halo.style.cssText='position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle closest-side,#021945ef,#053885f5 78%,#057dd4 96.5%,#6aeaff);box-shadow:0 0 44px #099bff;outline:1.8px solid #caffff'
earth.before(halo)
const tile=document.createElement('canvas')
tile.width=tile.height=3
const brush=tile.getContext('2d')
brush.fillStyle='#49caffba'
brush.fillRect(0,0,3,3)
brush.fillStyle='#b9ffff'
brush.fillRect(0,0,1.35,1.35)
const dots=c.createPattern(tile,'repeat')
let frame=0, previousRadius=0
function schedule(){
 if(!frame) frame=requestAnimationFrame(draw)
}
function flush(){
 if(frame) cancelAnimationFrame(frame)
 draw()
}
function draw(){
 frame=0
 r=Math.min(w*.422,h*.343)*z
 x=w/2
 y=h*.465
 const extent=Math.max(previousRadius,r)+4
 c.clearRect(x-extent,y-extent,2*extent,2*extent)
 if(previousRadius!==r){
  Object.assign(halo.style,{left:x-r+'px',top:y-r+'px',width:2*r+'px',height:2*r+'px'})
  previousRadius=r
 }
 proj.scale(r).translate([x,y]).rotate([-lon,-lat])
 c.beginPath()
 path(grid)
 c.strokeStyle='#72ddff88'
 c.lineWidth=.8
 c.stroke()
 if(land){
  // Une seule projection pour le remplissage et le trait de côte.
  c.beginPath()
  path(land)
  c.fillStyle=dots
  c.fill()
  c.strokeStyle='#c1ffff'
  c.lineWidth=.95
  c.stroke()
 }
 const d=Math.PI/180
 people.forEach(([, ,a,b],i)=>{
  const el=pins.children[i]
  const behind=Math.sin(lat*d)*Math.sin(b*d)+Math.cos(lat*d)*Math.cos(b*d)*Math.cos((lon-a)*d)<.035
  if(el.hidden!==behind) el.hidden=behind
  if(behind)return
  const [u,v]=proj([a,b])
  el.style.transform='translate3d('+(u-16)+'px,'+(v-16)+'px,0)'
 })
}
onresize=()=>{
 hide()
 w=innerWidth
 h=innerHeight
 const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(3000000/(w*h)))
 earth.width=Math.round(w*scale)
 earth.height=Math.round(h*scale)
 earth.style.width=w+'px'
 earth.style.height=h+'px'
 c.scale(scale,scale)
 previousRadius=0
 flush()
}
onresize()
fetch('land.json').then(res=>res.json()).then(data=>{
 land=geo.feature(data,data.objects.land)
 schedule()
})
earth.onpointerdown=e=>{
 if(!e.isPrimary || e.button!==0)return
 hide()
 directory.hidden=true
 earth.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,lon,lat,e.pointerId]
 earth.style.cursor='grabbing'
}
earth.onpointermove=e=>{
 if(!drag||drag[4]!==e.pointerId)return
 lon=drag[2]-(e.clientX-drag[0])*58/r
 lat=Math.max(-90,Math.min(90,drag[3]+(e.clientY-drag[1])*58/r))
 schedule()
}
earth.onlostpointercapture=earth.onpointercancel=earth.onpointerup=e=>{
 if(drag&&drag[4]===e.pointerId){drag=null;earth.style.cursor=''}
}
function zoom(delta){
 hide()
 z=Math.max(.65,Math.min(2.2,z+delta))
 schedule()
}
plus.onclick=()=>zoom(.15)
minus.onclick=()=>zoom(-.15)
earth.onwheel=e=>{
 if(e.ctrlKey)return
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?h:1)
 zoom(-Math.max(-.12,Math.min(.12,delta*.001)))
}
reset.onclick=()=>{[lon,lat]=initialView;z=1;zoom(0)}
list.onclick=()=>{hide();directory.hidden=!directory.hidden}
onkeydown=e=>{if(e.key==='Escape'){hide();directory.hidden=true}}
full.hidden=!document.fullscreenEnabled;full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(matchMedia('(pointer:coarse)').matches)document.querySelector('.hint').lastChild.textContent='Glissez pour tourner · Touchez un point'
