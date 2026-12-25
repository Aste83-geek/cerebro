const people=[
['Alma Morel','Paris',2.35,48.86,'Cartographe','En restaurant un plan du métro, Alma découvre une station effacée de toutes les archives. Chaque nuit, elle en relève les accès au son des rames.'],
['Malik Diop','Dakar',-17.45,14.7,'Radioamateur','Depuis le toit de sa maison, Malik capte des messages émis par un navire disparu. Il reconnaît la voix de son grand-père dans le dernier enregistrement.'],
['Nour Hassan','Le Caire',31.24,30.04,'Archéologue','Nour étudie les marques laissées par les crues du Nil. Sous une ancienne écluse, elle a retrouvé les coordonnées de douze villes.'],
['Zola Naidoo','Le Cap',18.42,-33.92,'Océanographe','Zola suit les courants de l’Atlantique Sud. Ses bouées viennent de détecter une pulsation régulière qui se déplace à contre-courant.'],
['Ravi Shah','Mumbai',72.88,19.08,'Horloger','Ravi répare les horloges de la gare centrale. Un matin, toutes se sont arrêtées à la même seconde, sauf celle que lui avait confiée une voyageuse.'],
['Inga Jónsdóttir','Reykjavík',-21.94,64.15,'Sismologue','Inga écoute les vibrations de la péninsule volcanique. Elle y a isolé un signal dont le rythme reproduit celui des marées.'],
['Lia Costa','Rio de Janeiro',-43.17,-22.91,'Photographe','Sur les négatifs hérités de sa mère, Lia repère une même silhouette à trente ans d’intervalle. Elle repart sur les lieux de chaque cliché.'],
['Elias Reed','New York',-74,40.71,'Archiviste','Elias classe les lettres jamais distribuées de Manhattan. Douze enveloppes portent la même adresse, dans une rue qui n’a jamais existé.'],
['Aiko Mori','Tokyo',139.69,35.68,'Acousticienne','Aiko enregistre le silence des temples avant l’aube. Un bourdonnement venu du sous-sol la conduit aux premières lignes du métro.'],
['Mila Torres','Lima',-77.04,-12.05,'Astronome','Mila compare les cartes du ciel de trois générations. Elle cherche une lumière qui réapparaît chaque année sous la même latitude.'],
['Noah Bell','Sydney',151.21,-33.87,'Plongeur','Noah explore les épaves de la baie. Il a remonté un compas dont l’aiguille pointe vers une île absente des cartes.'],
['Sacha Orlov','Novossibirsk',82.92,55.03,'Ingénieur','Sacha entretient les antennes de la plaine sibérienne. Par grand froid, elles dessinent sur son écran une carte lumineuse de la Terre.']]
const c=earth.getContext('2d'),proj=geo.geoOrthographic(),path=geo.geoPath(proj,c),grid=geo.geoGraticule10()
let land,w,h,r,x,y,lon=10,lat=15,z=1,drag,lock=false,timer,selected
function hide(){clearTimeout(timer);bio.hidden=true;lock=false;selected?.classList.remove('active')}
function show(i,pinned){
 hide();lock=pinned;directory.hidden=true
 let [name,city,a,b,job,story]=people[i];selected=pins.children[i];selected.classList.add('active')
 bio.innerHTML='<button aria-label="Fermer" class="round">×</button><div class="small">'+city+'</div><h2>'+name+'</h2><small>'+job+'</small><p>'+story+'</p>'
 bio.firstChild.onclick=hide;bio.hidden=false
 let [u,v]=proj([a,b]),bw=bio.offsetWidth
 bio.style.left=Math.max(8,Math.min(w-bw-8,u+bw+26<w?u+22:u-bw-22))+'px'
 bio.style.top=Math.max(8,Math.min(h-bio.offsetHeight-10,v-bio.offsetHeight/2))+'px'
}
function leave(){if(!lock)timer=setTimeout(hide,240)}
bio.onmouseenter=()=>clearTimeout(timer);bio.onmouseleave=leave
people.forEach(([name,city,a,b],i)=>{
 let el=document.createElement('button');el.className='pin';el.style.cssText='left:0;top:0;will-change:transform';el.ariaLabel=name+' · '+city;el.onpointerenter=e=>{if(!drag&&!lock&&e.pointerType==='mouse')show(i,false)};el.onpointerleave=leave;el.onclick=()=>show(i,true);pins.append(el)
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
reset.onclick=()=>{lon=10;lat=15;z=1;zoom(0)}
list.onclick=()=>{hide();directory.hidden=!directory.hidden}
onkeydown=e=>{if(e.key==='Escape'){hide();directory.hidden=true}}
full.hidden=!document.fullscreenEnabled;full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(matchMedia('(pointer:coarse)').matches)document.querySelector('.hint').lastChild.textContent='Glissez pour tourner · Touchez un point'
