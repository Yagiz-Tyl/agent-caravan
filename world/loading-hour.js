/* Agent Caravan, see LICENSE and NOTICE */
{let e;try{e=localStorage.getItem("caravan-saat")}catch{}const t=new Date,a=t.getHours()+t.getMinutes()/60,g=6+1.35*Math.cos((t-new Date(t.getFullYear(),5,21))/502e7);document.getElementById("yukle").dataset.gun=e&&e!="saat"?e:a<12.8-g-.6||a>12.8+g+.6?"gece":a<13.8-g?"dogum":a>11.6+g?"batim":"gunduz"}
