const $=id=>document.getElementById(id)
const audio=$('audio'), storageKey='marks-guitar.bobby.chart'
let chart=[],current=0,training=false,deadline=0,left=0,timer
let url,start=null,end=null,frame,loaded=false
const pitch={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const mod=n=>(n%12+12)%12
function parseChord(text){
 const m=/^([A-G])([b#]?)(maj|min|m|M|dim|aug|°|\+)?(6|7|9|11|13|add9|add11)?(\/[A-G][b#]?)?$/.exec(text)
 if(!m)return null
 const [_,name,accidental,quality,extension]=m
 const minor=quality==='m'||quality==='min'
 const dim=quality==='dim'||quality==='°'
 const aug=quality==='aug'||quality==='+'
 const root=mod(pitch[name]+(accidental==='#'?1:accidental==='b'?-1:0))
 const label=name+accidental+(dim?'dim':aug?'aug':minor?'m':'')
 return {label,text,pitches:[root,mod(root+(minor||dim?3:4)),mod(root+(dim?6:aug?8:7))]}
}
// Evaluate the six inversions/string assignments, preferring low frets,
// open strings and short moves from the previous hand position.
function fingering(chord,previous){
 let best,score=Infinity
 for(const a of chord.pitches)for(const b of chord.pitches)for(const c of chord.pitches){
  if(new Set([a,b,c]).size!==3)continue
  const frets=[a,b,c].map((n,i)=>mod(n-notes[i+3]))
  const pressed=frets.filter(Boolean)
  const span=pressed.length?Math.max(...pressed)-Math.min(...pressed):0
  if(span>3)continue
  const move=previous?frets.reduce((sum,n,i)=>sum+Math.abs(n-previous[i]),0):0
  const cost=Math.max(...frets)+span*.7+pressed.length*.65+move*.3
  if(cost<score){score=cost;best=frets}
 }
 return best
}
function diagram(item){
 const frets=item.frets
 const first=Math.max(1,Math.max(...frets)-3)
 const order=[0,1,2].filter(i=>frets[i]).sort((a,b)=>frets[a]-frets[b])
 let svg='<svg viewBox="0 0 204 148" role="img" aria-label="Лади від третьої струни до першої — '+frets.join(', ')+'">'
 for(let i=0;i<5;i++)svg+='<path d="M32 '+(24+26*i)+'h140" stroke="#738982" stroke-width="'+(!i&&first===1?3:1)+'"/>'
 if(first>1)svg+='<text x="16" y="41" font-size="12">'+first+'</text>'
 for(let i=0;i<6;i++){
  const x=32+28*i,f=frets[i-3]
  svg+='<path d="M'+x+' 24v104" stroke="#536a64" stroke-width="'+(2-i*.23)+'"/>'
  svg+='<text text-anchor="middle" x="'+x+'" y="144" font-size="12">'+(6-i)+'</text>'
  if(!f)svg+='<text x="'+x+'" y="16" text-anchor="middle" font-size="17">'+(i<3?'×':'○')+'</text>'
  else {
   const y=37+(f-first)*26
   svg+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="#ad4321"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="14" fill="white">'+(order.indexOf(i-3)+1)+'</text>'
  }
 }
 $('diagram').innerHTML='<small>'+(chart.length?'Акорд '+(current+1)+' з '+chart.length:'Приклад форми')+'</small><b>'+item.label+'</b>'+svg+'</svg><small>Лади · × × × '+frets.join(' ')+'</small>'
}
function currentItem(){
 if(chart.length)return chart[current]
 const item=parseChord('Am')
 item.frets=fingering(item)
 return item
}
function render(){
 $('tuningName').textContent=notes[0]===40?'E Standard':'E♭ Standard'
 let previous
 for(const item of chart){
  item.frets=fingering(item,previous)
  previous=item.frets
 }
 diagram(currentItem())
}
function select(i){
 current=i
 for(const [idx,b] of Array.from($('sequence').children).entries())b.classList.toggle('on',idx===i)
 const b=$('sequence').children[i]
 if(b&&training)$('sequence').scrollTop=b.offsetTop-$('sequence').children[0].offsetTop
 diagram(currentItem())
}
function preview(){
 ready()
 practice.playFrets(['x','x','x',...currentItem().frets])
}
function stopTraining(reset=true){
 if(training)left=Math.max(0,deadline-performance.now())
 if(reset)left=0
 training=false
 clearTimeout(timer)
 practice.stop()
 $('train').textContent=left?'▶ Продовжити':'▶ Вправа'
}
function step(){
 if(!training)return
 if(current===chart.length-1&&!$('loop').checked){stopTraining();select(0);return}
 select((current+1)%chart.length)
 runChord()
}
function runChord(){
 preview()
 const ms=left||240000/Math.max(35,Math.min(160,Number($('bpm').value)||60))
 left=0;deadline=performance.now()+ms;timer=setTimeout(step,ms)
}
function train(){
 if(training){stopTraining(false);return}
 if(!chart.length)return
 audio.pause();training=true
 $('train').textContent='Ⅱ Пауза'
 runChord()
}
function build(){
 const clean=$('input').value.replaceAll('♯','#').replaceAll('♭','b').split(/[\s,|;]+/).filter(Boolean)
 const parsed=clean.map(parseChord)
 const invalid=parsed.indexOf(null)
 if(invalid>=0){
  $('message').textContent='Не вдалося прочитати «'+clean[invalid]+'». Введи лише назви акордів без тексту пісні.'
  return
 }
 if(!clean.length){$('message').textContent='Введи хоча б один акорд.';return}
 stopTraining();current=0;chart=parsed
 $('sequence').replaceChildren()
 chart.forEach((item,i)=>{
  const button=document.createElement('button')
  const original=document.createElement('small')
  original.textContent=item.text
  button.append(original,item.label)
  button.onclick=()=>{stopTraining();select(i);preview()}
  $('sequence').append(button)
 })
 $('drill').hidden=false
 $('message').textContent='Угорі — твій запис, унизу — спрощений акорд.'
 render();select(0)
 try{localStorage.setItem(storageKey,clean.join(' '))}catch{}
}
$('preview').onclick=()=>{stopTraining();preview()}
$('build').onclick=build
$('train').onclick=train
$('bpm').onchange=()=>{
 $('bpm').value=Math.min(160,Math.max(35,Math.round(Number($('bpm').value)||60)))
 if(training){stopTraining();train()}else left=0
}
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function marker(t){return time(t)+','+Math.floor(t*10)%10}
function clear(){
 start=null;end=null
 $('loopStatus').textContent=''
 $('clear').hidden=true
}
function update(){
 if(!loaded)return
 if(end!==null&&audio.currentTime>=end)audio.currentTime=start
 $('track').value=audio.currentTime/audio.duration*10000
 $('time').textContent=time(audio.currentTime)
}
function tick(){
 update()
 if(!audio.paused)frame=requestAnimationFrame(tick)
}
function toggle(){
 if(!loaded)return
 if(!audio.paused){audio.pause();return}
 stopTraining()
 if(end!==null&&audio.currentTime<start)audio.currentTime=start
 audio.play().catch(()=>{$('info').textContent='Не вдалося запустити запис. Спробуй інший файл.'})
}
audio.onplay=()=>{cancelAnimationFrame(frame);$('play').textContent='Пауза';tick()}
audio.onpause=()=>{cancelAnimationFrame(frame);$('play').textContent='Грати'}
audio.onended=()=>{if(end!==null){audio.currentTime=start;toggle()}}
$('pick').onclick=()=>$('file').click()
$('file').onchange=()=>{
 const f=$('file').files[0]
 if(!f)return
 stopTraining();audio.pause();loaded=false;clear()
 $('file').value=''
 if(url)URL.revokeObjectURL(url)
 $('player').hidden=audio.hidden=true
 $('info').textContent=f.name
 audio.onerror=()=>{$('info').textContent='Браузер не підтримує цей запис. Спробуй MP3, WAV або MP4.'}
 audio.onloadedmetadata=()=>{
  if(!Number.isFinite(audio.duration)||audio.duration<=0){audio.onerror();return}
  loaded=true;$('player').hidden=false;audio.hidden=!audio.videoWidth
  audio.preservesPitch=true;audio.playbackRate=parseFloat($('rate').value)
  $('duration').textContent=time(audio.duration)
  update()
 }
 url=URL.createObjectURL(f);audio.src=url
}
$('play').onclick=audio.onclick=toggle
$('rate').onchange=()=>audio.playbackRate=parseFloat($('rate').value)
$('track').oninput=()=>{
 const t=audio.duration*$('track').value/10000
 if(end!==null&&(t<start||t>=end))clear()
 audio.currentTime=t;update()
}
$('a').onclick=()=>{
 clear();start=audio.currentTime;$('clear').hidden=false
 $('loopStatus').textContent='A · '+marker(start)
}
$('b').onclick=()=>{
 if(start===null||audio.currentTime-start<.25){$('loopStatus').textContent='Спершу познач A, а потім B далі в записі.';return}
 end=audio.currentTime
 $('loopStatus').textContent='↻ '+marker(start)+' – '+marker(end)
 audio.currentTime=start;update()
}
$('clear').onclick=clear
function stopAll(){audio.pause();stopTraining()}
setupTuning('standard',stopAll)
$('tuning').addEventListener('close',render)
window.addEventListener('pagehide',stopAll)
window.addEventListener('pageshow',render)
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||$('tuning').open||e.target.matches('textarea,select,input[type=number]'))return
 if(e.code==='Space'){
  e.preventDefault()
  if(e.repeat)return
  if(training||left||!loaded)train()
  else toggle()
 }
 if(loaded&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();clear()
  audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+(e.code==='ArrowRight'?5:-5)));update()
 }
})
render()
try{$('input').value=localStorage.getItem(storageKey)||''}catch{}
if($('input').value)build()
