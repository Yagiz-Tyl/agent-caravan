// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Gives the loading picture the right hour before the big script arrives. src/daylight.js knows it exactly.
{let m;try{m=localStorage.getItem('caravan-saat')}catch{}const d=new Date(),h=d.getHours()+d.getMinutes()/60,u=6+1.35*Math.cos((d-new Date(d.getFullYear(),5,21))/5.02e9);document.getElementById('yukle').dataset.gun=m&&m!='saat'?m:h<12.8-u-.6||h>12.8+u+.6?'gece':h<13.8-u?'dogum':h>11.6+u?'batim':'gunduz'}
