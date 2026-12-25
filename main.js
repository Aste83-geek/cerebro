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
 let el=document.createElement('button');el.className='pin';el.ariaLabel=name+' · '+city;el.onpointerenter=e=>{if(!drag&&!lock&&e.pointerType==='mouse')show(i,false)};el.onpointerleave=leave;el.onclick=()=>show(i,true);pins.append(el)
 let item=document.createElement('button');item.innerHTML=name+'<small>'+city+'</small>';item.onclick=()=>{lon=a;lat=b;draw();show(i,true)};directory.append(item)
})
function draw(){
 c.clearRect(0,0,w,h);r=Math.min(w*.422,h*.343)*z;x=w/2;y=h*.465
 proj.scale(r).translate([x,y]).rotate([-lon,-lat])
 function paint(obj,color,width){c.beginPath();path(obj);if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}}
 const sphere={type:'Sphere'}
 let g=c.createRadialGradient(x,y,0,x,y,r);['#021945ef','#053885f5','#057dd4','#6aeaff'].forEach((col,i)=>g.addColorStop([0,.78,.965,1][i],col))
 c.shadowColor='#099bff';c.shadowBlur=44;paint(sphere,g);c.shadowBlur=0
 paint(grid,'#72ddff88',.8)
 if(land){
 paint(land,'#49caffba');paint(land,'#c1ffff',.95)
 c.save();c.beginPath();path(land);c.clip();c.fillStyle='#b9ffff'
 for(let j=y-r;j<y+r;j+=3)for(let k=x-r;k<x+r;k+=3)c.fillRect(k,j,1.35,1.35)
 c.restore()}
 paint(sphere,'#caffff',1.8)
 people.forEach(([, ,a,b],i)=>{let [u,v]=proj([a,b]),el=pins.children[i],d=Math.PI/180
 el.hidden=Math.sin(lat*d)*Math.sin(b*d)+Math.cos(lat*d)*Math.cos(b*d)*Math.cos((lon-a)*d)<.035
 el.style.left=u+'px';el.style.top=v+'px'})
}
onresize=()=>{hide();w=innerWidth;h=innerHeight;let s=Math.min(devicePixelRatio,2);earth.width=w*s;earth.height=h*s;earth.style.width=w+'px';earth.style.height=h+'px';c.scale(s,s);draw()}
onresize();fetch('land.json').then(res=>res.json()).then(data=>{land=geo.feature(data,data.objects.land);draw()})
earth.onpointerdown=e=>{hide();directory.hidden=true;earth.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,lon,lat]}
earth.onpointermove=e=>{if(drag){lon=drag[2]-(e.clientX-drag[0])*65/r;lat=Math.max(-90,Math.min(90,drag[3]+(e.clientY-drag[1])*65/r));draw()}}
earth.onlostpointercapture=()=>drag=null
function zoom(delta){hide();z=Math.max(.65,Math.min(2.2,z+delta));draw()}
plus.onclick=()=>zoom(.15);minus.onclick=()=>zoom(-.15);earth.onwheel=e=>zoom(-Math.sign(e.deltaY)*.08)
reset.onclick=()=>{lon=10;lat=15;z=1;zoom(0)}
list.onclick=()=>{hide();directory.hidden=!directory.hidden}
onkeydown=e=>{if(e.key==='Escape'){hide();directory.hidden=true}}
full.hidden=!document.fullscreenEnabled;full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(matchMedia('(pointer:coarse)').matches)document.querySelector('.hint').lastChild.textContent='Glissez pour tourner · Touchez un point'
