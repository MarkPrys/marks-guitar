function landscape(){
let seed=111,random=()=>((seed=seed*16807%2147483647)/2147483647)
let art='<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#536c69"/><stop offset=".6" stop-color="#f8ae79"/><stop offset="1" stop-color="#ffdfae"/></linearGradient><linearGradient id="shade"><stop stop-color="#0e2324"/><stop offset=".32" stop-color="#102827" stop-opacity=".93"/><stop offset=".71" stop-color="#102827" stop-opacity="0"/></linearGradient><filter id="noise"><feTurbulence baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter></defs><rect width="1440" height="270" fill="url(#sky)"/><circle cx="1020" cy="111" r="63" fill="#ffda9d"/>'
for(let i=0;i<36;i++) art+='<ellipse cx="'+(random()*1440)+'" cy="'+(55+random()*85)+'" rx="'+(random()*170)+'" ry="'+random()*2+'" fill="#ffdfa1" opacity=".18"/>'
;['#937e68','#706f60','#445c54','#294744','#142f30','#0b2123'].forEach((color,k)=>{
let d='M0 270',trees=''
for(let x=0;x<=1440;x+=2){
let y=106+19*k+20*Math.sin(x/117+k*.77)+11*Math.cos(x/44+k)+5*Math.sin(x/17+k)+random()*4+24*Math.cos((x-1020)/120)-Math.max(x-1170,0)*.26
d+='L'+x+' '+Math.round(y)
if(k>2 && random()<.48){
let h=(3+random()**3*(k===5?56:k===4?24:12))*(1+Math.max(0,x-1250)/140)
trees+='M'+x+' '+y
for(let j of [-1,1]){trees+='M'+x+' '+y+'v-'+h;for(let i=1;i<=6;i++)trees+='l'+j*h*i*.027+' '+h*.21+'h'+(-j*h*i*.027)+'v-'+h*.05;trees+='Z'}
}}
art+='<path fill="'+color+'" d="'+d+'V270Z'+trees+'"/>'
})
document.getElementById('art').innerHTML=art+'<rect width="1440" height="270" fill="url(#shade)"/><rect width="1440" height="270" filter="url(#noise)" opacity=".085"/>'
}
landscape()
