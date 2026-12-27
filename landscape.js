function landscape(){
 let seed=607
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 let art=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#4c777e"/><stop offset=".44" stop-color="#efa77d"/><stop offset=".64" stop-color="#ffce96"/><stop offset=".65" stop-color="#779492"/><stop offset="1" stop-color="#203f47"/></linearGradient>
 <linearGradient id="shade"><stop stop-color="#0e2527"/><stop offset=".32" stop-color="#102827" stop-opacity=".91"/><stop offset=".73" stop-color="#102827" stop-opacity="0"/></linearGradient>
 <filter id="noise"><feTurbulence baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs><rect width="1440" height="270" fill="url(#sky)"/><circle cx="1020" cy="111" r="52" fill="#ffdfa6"/>`
 for(let i=0;i<30;i++)art+='<ellipse cx="'+random()*1440+'" cy="'+(55+random()*84)+'" rx="'+random()*180+'" ry="'+random()*2+'" fill="#fff1ce" opacity=".14"/>'
 for(let i=0;i<4;i++){
  const y=162+4*i
  let d='M0 '+y
  for(let x=0;x<=1440;x+=2){
   const h=7+6*Math.sin(x/131+i)+4*Math.cos(x/31)+random()*8+(.8-i*.11)*Math.max(0,Math.abs(x-1020)-130)*.22
   d+='L'+x+' '+Math.round(y-h)
  }
  art+='<path d="'+d+'V'+y+'Z" fill="'+['#806e60','#596963','#385452','#203f43'][i]+'"/>'
 }
 for(let i=0;i<390;i++){
  const light=i<168
  const y=174+96*random(),x=light?1020+(random()-.5)*(62+(y-174)*1.6):1440*random()
  art+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(random()*31+1)+'" ry="'+(.3+random()*.65)+'" fill="'+(light?'#ffd391':'#bdd7c7')+'" opacity="'+(light?.36:.16)+'"/>'
 }
 let trees=''
 for(let i=0;i<93;i++){
  const x=1175+random()*295,h=(x-1160)*(.23+.56*random()),y=222-32*Math.cos((x-1150)/180)
  trees+='M'+x+' '+y+'l0 -'+h
  for(let j=1;j<=6;j++)trees+='l'+h*j*.026+' '+h*.21+'h-'+h*j*.052+'l'+h*j*.026+' -'+h*.06
  trees+='Z'
 }
 art+='<path fill="#102e32" d="M1160 196L1440 169V270H1300Z'+trees+'"/>'
 document.getElementById('art').innerHTML=art+'<rect width="1440" height="270" fill="url(#shade)"/><rect width="1440" height="270" filter="url(#noise)" opacity=".07"/>'
}
landscape()
