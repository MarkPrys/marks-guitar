// The practice instruments use the current tuning. No audio files are fetched.
const practice=(()=>{
 const samples=new Map()
 const guitar=new Set()
 let bus,body,stroke=-1,piano
 const sampleRate=24000
 const control=id=>document.getElementById(id)
 const setting='nutshell.mix.v1'
 const options=['guitarLevel','guideLevel','guideMode','brush']
 function init(){
  if(bus)return
  bus=ctx.createGain()
  body=ctx.createGain()
  // Parallel soundboard resonances, followed by short stereo reflections.
  body.connect(bus)
  for(const [freq,q,amount] of [[103,4,.65],[204,3,.54],[390,2,.34],[760,1,.16]]){
   const f=ctx.createBiquadFilter(),level=ctx.createGain()
   f.type='bandpass';f.frequency.value=freq;f.Q.value=q;level.gain.value=amount
   body.connect(f).connect(level).connect(bus)
  }
  for(const [time,pan] of [[.019,-.62],[.032,.62],[.055,-.4],[.078,.4]]){
   const d=ctx.createDelay(),p=ctx.createStereoPanner(),g=ctx.createGain()
   d.delayTime.value=time;p.pan.value=pan;g.gain.value=.12*Math.exp(-time*12)
   body.connect(d).connect(p).connect(g).connect(bus)
  }
  const master=ctx.createDynamicsCompressor()
  master.threshold.value=-12;master.knee.value=9;master.ratio.value=4
  master.attack.value=.003;master.release.value=.16
  bus.connect(master);master.connect(ctx.destination)
  volumes()
 }
 function volumes(){
  if(!bus)return
  bus.gain.setTargetAtTime(control('guitarLevel').value/100,ctx.currentTime,.015)
 }
 // Damped modes of a picked string. The contact point suppresses different
 // harmonics per string, and the higher partials disappear first.
 function pluck(midi,string){
  const key=midi+':'+string
  if(samples.has(key))return samples.get(key)
  const f=hz(midi),len=Math.round(sampleRate*5.2)
  const buffer=ctx.createBuffer(1,len,sampleRate),data=buffer.getChannelData(0)
  const point=.154+.009*string
  for(let n=1;n<=32&&n*f<9200;n++){
   const w=2*Math.PI*f*n*Math.sqrt(1+.000018*(n*n-1))/sampleRate
   const decay=1.05+string*.088+.26*(n-1)+.031*n*n
   const r=Math.exp(-decay/sampleRate),a=2*r*Math.cos(w),b=r*r
   const amp=.42*Math.sin(Math.PI*n*point)/Math.pow(n,1.12)
   let x=0,y=amp*Math.sin(w)
   const end=Math.min(len,Math.ceil(8*sampleRate/decay))
   for(let j=0;j<end;j++){
    data[j]+=y
    const next=a*y-b*x;x=y;y=next
   }
  }
  let noise=0,seed=7919+midi
  for(let j=0;j<sampleRate*.055;j++){
   seed=seed*16807%2147483647
   noise=.41*noise+.59*(seed/1073741824-1)
   data[j]=(data[j]+noise*.084*Math.exp(-j/275))*Math.min(1,j/30)
  }
  for(let j=1;j<=1200;j++)data[len-j]*=j/1200
  samples.set(key,buffer)
  return buffer
 }
 function play(buffer,group,output,gain,pan,delay,offset=0){
  if(offset>=buffer.duration)return
  const src=ctx.createBufferSource(),level=ctx.createGain(),p=ctx.createStereoPanner()
  src.buffer=buffer;p.pan.value=pan
  const t=ctx.currentTime+delay+.003
  level.gain.setValueAtTime(0,t)
  level.gain.linearRampToValueAtTime(gain,t+(offset?.015:.001))
  src.connect(level).connect(p).connect(output)
  group.add(src)
  src.onended=()=>group.delete(src)
  src.fade=()=>{
   const now=ctx.currentTime
   level.gain.cancelScheduledValues(now)
   level.gain.setTargetAtTime(0,now,.012)
   src.stop(now+.065)
  }
  src.start(t,offset)
 }
 function release(group){
  for(const src of group)src.fade()
  group.clear()
 }
 function chord(name,soft=false,offset=0){
  playFrets(Array.from(shapes[name][0]),soft,offset)
 }
 function playFrets(frets,soft=false,offset=0){
  init()
  if(!soft)release(guitar)
  const order=soft?[5,4,3,2]:[0,1,2,3,4,5]
  const picked=order.filter(i=>frets[i]!=='x')
  const buffers=picked.map(i=>pluck(notes[i]+Number(frets[i]),i))
  let delay=0
  picked.forEach((i,k)=>{
   const strength=(soft?.17:.32)*(k===0?1.12:1)*(1-.025*i)
   play(buffers[k],guitar,body,strength,(i-2.5)*.084,Math.max(0,delay-offset),Math.max(0,offset-delay))
   delay+=(soft?.009:.015)*(.84+Math.random()*.32)
  })
 }
 function stop(){
  piano?.stop()
  release(guitar)
  stroke=-1
 }
 function playLead(){
  if(control('guideMode').value==='off')return
  // The practice grid has twelve beats per sung line. Transform every
  // onset and release together so changing BPM never changes pitch.
  if(!piano){
   const firstBeat=events[sections[1].start].beat
   const score=pianoScore((line,t)=>firstBeat+12*line+leadBeat(line,t))
   piano=createPiano(score)
  }
  piano.update(pos*bpm/60,bpm/60,notes[0]-39,Number(control('guideLevel').value)/100)
 }
 function start(e,offset){
  init()
  stroke=Math.floor(offset*bpm/120+1e-6)
  const soft=stroke>0&&control('brush').checked&&current!==N-1
  chord(e.name,false,offset)
  if(soft)chord(e.name,true,Math.max(0,offset-stroke*120/bpm))
 }
 function beat(e,b){
  playLead()
  const n=Math.floor((b-e.beat)/2)
  if(n>stroke&&n>0&&control('brush').checked&&current!==N-1)chord(e.name,true)
  stroke=n
 }
 function save(){
  const data={pianoVersion:1}
  for(const id of options)data[id]=id==='brush'?control(id).checked:control(id).value
  try{localStorage.setItem(setting,JSON.stringify(data))}catch{}
 }
 if(!control('guideMode')){
  control('guitarLevel').oninput=volumes
  return {playFrets,stop}
 }
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(setting))||{}}catch{}
 // Carry over guitar settings, but retire old speech presets and loud levels.
 if(!['piano','off'].includes(saved.guideMode)||!saved.pianoVersion){
  if(saved.guideMode!=='off')saved.guideMode='piano'
  delete saved.guideLevel
 }
 function guideUI(){
  const off=control('guideMode').value==='off'
  control('guideLevel').disabled=off
  control('voiceHint').textContent=off?'Партію фортепіано вимкнено.':'Фортепіано веде мелодію голосу в обох куплетах. Щоб почути її окремо, зменш гучність гітари до нуля.'
  if(off)piano?.stop()
 }
 for(const id of options){
  const el=control(id)
  if(id==='brush')el.checked=saved[id]!==false
  else if(saved[id]!==undefined)el.value=saved[id]
  el.oninput=()=>{
   volumes();save()
   if(id==='guideMode')guideUI()
  }
 }
 guideUI()
 return {chord,stop,start,beat}
})()
