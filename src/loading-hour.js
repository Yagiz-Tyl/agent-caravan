// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Picks the loading picture for this hour before the big script arrives, and shows it once it is here. src/daylight.js knows the hour exactly.
{let m;try{m=localStorage.getItem('caravan-saat')}catch{}const d=new Date(),h=d.getHours()+d.getMinutes()/60,u=6+1.35*Math.cos((d-new Date(d.getFullYear(),5,21))/5.02e9);const g=m&&m!='saat'?m:h<12.8-u-.6||h>12.8+u+.6?'gece':h<13.8-u?'dogum':h>11.6+u?'batim':'gunduz';
const y=document.getElementById('yukle'),ad={gece:'night',dogum:'sunrise',batim:'sunset',gunduz:'day'}[g]??'day';y.dataset.gun=g
for(const[v,son,c]of[['--r',innerWidth<innerHeight*.9?'-tall':'','resim'],['--c','-tortoise','kap']]){const i=new Image,u=new URL(y.dataset.kok+`loading-${ad}${son}.webp`,document.baseURI).href;i.fetchPriority='high';i.onload=()=>{y.style.setProperty(v,`url("${u}")`);y.classList.add(c)};i.src=u}}
