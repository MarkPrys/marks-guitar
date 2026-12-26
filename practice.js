// The practice instruments use the current tuning. No audio files are fetched.
const practice=(()=>{
 const samples=new Map()
 const guitar=new Set(),guide=new Set()
 let bus,body,voice,spoken,stroke=-1
 const sampleRate=24000
 const control=id=>document.getElementById(id)
 const setting='nutshell.mix.v1'
 const options=['guitarLevel','guideLevel','guideMode','brush']
 function init(){
  if(bus)return
  bus=ctx.createGain()
  voice=ctx.createGain()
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
  bus.connect(master);voice.connect(master);master.connect(ctx.destination)
  volumes()
 }
 function volumes(){
  if(!bus)return
  bus.gain.setTargetAtTime(control('guitarLevel').value/100,ctx.currentTime,.015)
  voice.gain.setTargetAtTime((control('guideLevel')?.value??0)/100,ctx.currentTime,.015)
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
 // A single, unchanging chord tone marks an entrance. Vowel colour comes
 // from the formants, independently of the song's vocal melody.
 function vowel(round){
  const midi=notes[4]+3
  const key='guide'+midi+round
  if(samples.has(key))return samples.get(key)
  const len=sampleRate*1.65,buf=ctx.createBuffer(1,len,sampleRate),data=buf.getChannelData(0)
  const f=hz(midi),formants=round?[[345,95,1],[780,120,.5],[2250,200,.11]]:[[740,145,1],[1160,155,.66],[2500,220,.2]]
  const wave=new Float32Array(2048)
  for(let n=1;n<=15;n++){
   let weight=.11
   for(const [freq,width,level] of formants)weight+=level*Math.exp(-.5*((f*n-freq)/width)**2)
   for(let i=0;i<wave.length;i++)wave[i]+=Math.sin(2*Math.PI*i*n/wave.length)*weight/n
  }
  let phase=0,peak=0
  for(let i=0;i<len;i++){
   const t=i/sampleRate
   phase+=f*(1+.004*Math.sin(2*Math.PI*5.1*t)*Math.min(t*2,1))/sampleRate
   const env=Math.min(1,t/.085)*Math.min(1,(1.65-t)/.52)*Math.exp(-t*.24)
   data[i]=wave[Math.floor(phase*wave.length)%wave.length]*env
   peak=Math.max(peak,Math.abs(data[i]))
  }
  for(let i=0;i<len;i++)data[i]*=.24/peak
  samples.set(key,buf)
  return buf
 }
 function stopGuide(){
  release(guide)
  if(spoken){spoken=null;window.speechSynthesis.cancel()}
 }
 function stop(){
  stopGuide();release(guitar);stroke=-1
 }
 function cue(e,offset){
  stopGuide()
  const mode=control('guideMode').value
  if(!e.fragment||e.row.section===sections[4]||mode==='off'||Number(control('guideLevel').value)===0)return
  const text=e.fragment.textContent.trim(),round=text.startsWith('Whoo')
  if(mode==='words'&&!round){
   if(offset>.22)return
   const u=new SpeechSynthesisUtterance(text)
   u.lang='en-US'
   const english=speechSynthesis.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang))
   if(english)u.voice=english
   u.rate=Math.max(.78,Math.min(1.65,bpm/86))
   u.volume=control('guideLevel').value/100
   u.onend=()=>{if(spoken===u)spoken=null}
   u.onerror=()=>{
    if(spoken!==u)return
    spoken=null
    control('guideMode').value='vowel'
    control('voiceHint').textContent='Озвучення слів недоступне. Увімкнено вокаліз.'
    if(playing&&!muted&&!local&&events[current]===e)play(vowel(false),guide,voice,1,0,0)
   }
   spoken=u
   speechSynthesis.speak(u)
  }else play(vowel(round),guide,voice,1,0,0,offset)
 }
 function start(e,offset){
  init()
  stroke=Math.floor(offset*bpm/120+1e-6)
  const soft=stroke>0&&control('brush').checked&&current!==N-1
  chord(e.name,false,offset)
  if(soft)chord(e.name,true,Math.max(0,offset-stroke*120/bpm))
  cue(e,offset)
 }
 function beat(e,b){
  const n=Math.floor((b-e.beat)/2)
  if(n>stroke&&n>0&&control('brush').checked&&current!==N-1)chord(e.name,true)
  stroke=n
 }
 function save(){
  const data={}
  for(const id of options)data[id]=id==='brush'?control(id).checked:control(id).value
  try{localStorage.setItem(setting,JSON.stringify(data))}catch{}
 }
 if(!control('guideMode')){
  control('guitarLevel').oninput=volumes
  return {playFrets,stop}
 }
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(setting))||{}}catch{}
 for(const id of options){
  const el=control(id)
  if(id==='brush')el.checked=saved[id]!==false
  else if(saved[id]!==undefined)el.value=saved[id]
  el.oninput=()=>{
   volumes();save()
   if(id==='guideMode'||id==='guideLevel'&&spoken)stopGuide()
   if(id==='guideMode')control('voiceHint').textContent=el.value==='off'?'Голос вимкнено. Стеж за відліком перед рядком.':el.value==='words'?'Англійський голос читає текст. На протяжних звуках лунає вокаліз.':'Вокаліз на одній ноті позначає місця входу.'
  }
 }
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
  control('guideMode').querySelector('[value=words]').disabled=true
  if(control('guideMode').value==='words')control('guideMode').value='vowel'
 }
 return {chord,stop,start,beat}
})()
