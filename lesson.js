const $=id=>document.getElementById(id)
const audio=$('audio'), storageKey='marks-guitar.bobby.chart'
let chart=[],current=0,training=false,deadline=0,left=0,timer
let url,start=null,end=null,frame,loaded=false
const pitch={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const mod=n=>(n%12+12)%12
function parseChord(text){
 const m=/^([A-G])([b#]?)(maj|min|m|M|dim|aug|°|\+)?(6|7b9|7|9|11|13|add9|add11)?(\/[A-G][b#]?)?$/.exec(text)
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
let muteTimer,source='chart',own=[],currentLine
const jumps=[]
function diagram(item){
 const frets=item.frets
 const first=Math.max(1,Math.max(...frets.filter(Number.isFinite))-3)
 const order=[0,1,2,3,4,5].filter(i=>Number.isFinite(frets[i])&&frets[i]).sort((a,b)=>frets[a]-frets[b])
 let svg='<svg viewBox="0 0 204 148" role="img" aria-label="Лади від шостої струни — '+frets.join(', ')+'">'
 for(let i=0;i<5;i++)svg+='<path d="M32 '+(24+26*i)+'h140" stroke="#738982" stroke-width="'+(!i&&first===1?3:1)+'"/>'
 if(first>1)svg+='<text x="16" y="41" font-size="12">'+first+'</text>'
 for(let i=0;i<6;i++){
  const x=32+28*i,f=frets[i]
  svg+='<path d="M'+x+' 24v104" stroke="#536a64" stroke-width="'+(2-i*.23)+'"/>'
  svg+='<text text-anchor="middle" x="'+x+'" y="144" font-size="12">'+(6-i)+'</text>'
  if(!f||f==='x')svg+='<text x="'+x+'" y="16" text-anchor="middle" font-size="17">'+(f==='x'?'×':'○')+'</text>'
  else {
   const y=37+(f-first)*26
   svg+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="#ad4321"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="14" fill="white">'+(item.fingers?.[i]||order.indexOf(i)+1)+'</text>'
  }
 }
 $('diagram').innerHTML='<small>'+(item.mute?'Заглуши після удару':item.capo?'Від каподастра':item.original?'З табів · '+item.original:'Тризвук')+'</small><b>'+item.label+(item.mute?'*':'')+'</b>'+svg+'</svg><small>Лади · '+frets.join(' ')+'</small>'
}
function el(tag,parent,text=''){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function showSong(){
 $('sheet').replaceChildren()
 $('jump').replaceChildren()
 jumps.length=0
 let row,buttons,words
 chart.forEach((item,i)=>{
  if(item.sectionStart===i){
   el('h3',$('sheet'),item.title)
   const jump=el('button',$('jump'),item.title)
   jump.onclick=()=>jumpTo(i,true)
   jumps.push(jump)
  }
  if(item.pass>1){
   const ref=chart[i-4*(item.pass-1)]
   item.row=ref.row;item.button=ref.button;item.counter=ref.counter
   return
  }
  if(!item.col){
   row=el('div',$('sheet'));row.className='line'
   buttons=el('div',row);buttons.className='cells'
   words=el('div',row);words.className='lyric'
   if(item.repeat>1)row.counter=el('small',row,'× '+item.repeat)
  }
  item.row=row;item.counter=row.counter
  item.button=el('button',buttons,item.label+(item.mute?'*':''))
  if($('version').value!=='full')el('small',item.button,item.original+(item.mute?'*':''))
  if($('version').value==='easy')el('small',item.button,item.frets.slice(3).join('')).className='frets'
  if(item.word){
   item.span=el('span',words,item.word)
   words.append(' ')
  }
  const go=()=>jumpTo(chart[current].row===item.row?chart[current].rowStart+item.col:i,false,true)
  item.button.onclick=go
  if(item.span)item.span.onclick=go
 })
}
function render(){
 const standard=notes[0]===40
 $('tuningName').textContent=standard?'E Standard':'E♭ → налаштуй E'
 $('tuningName').classList.toggle('warn',!standard)
 if($('version').value==='own'){
  let previous
  for(const item of chart){
   previous=fingering(item,previous)
   item.frets=['x','x','x',...previous]
  }
 }
 if(chart.length)select(current)
}
function showLine(force){
 const row=chart[current]?.row
 if(!row)return
 const top=$('transport').getBoundingClientRect().height+18,rect=row.getBoundingClientRect()
 if(force||rect.top<top||rect.bottom>innerHeight-35){
  scrollTo({top:Math.max(0,scrollY+rect.top-top-40),behavior:force?'instant':'smooth'})
 }
}
function select(i){
 const old=chart[current]
 old?.button?.classList.remove('on')
 old?.span?.classList.remove('on')
 old?.row?.classList.remove('active')
 if(old?.counter)old.counter.textContent='× '+old.repeat
 current=i
 const item=chart[i]
 item.button.classList.add('on')
 item.span?.classList.add('on')
 item.row?.classList.add('active')
 jumps.forEach((b,n)=>b.classList.toggle('on',item.s===n))
 if(item.counter)item.counter.textContent='Повтор '+item.pass+' / '+item.repeat
 $('scrub').value=i
 $('playing').textContent=(item.title||'Мої акорди')+' · '+item.label+(item.mute?'*':'')+' · '+item.frets.join(' ')
 const next=chart[nextIndex()]
 $('upcoming').textContent=item.mute?'Удар і заглуши':(item.repeat>1?item.pass+'/21 · ':'')+(next?'Далі '+next.label:'Кінець')
 diagram(item)
 if(training&&item.row!==currentLine)showLine(false)
 currentLine=item.row
 if(training&&!item.row)$('sequence').scrollTop=item.button.offsetTop-chart[0].button.offsetTop
}
function preview(){
 if(!chart.length)return
 ready()
 const item=chart[current]
 clearTimeout(muteTimer)
 practice.playFrets(item.frets.map(n=>n==='x'?n:n+(item.capo||0)))
 if(item.mute)muteTimer=setTimeout(practice.stop,180)
}
function stopTraining(reset=true){
 if(training)left=Math.max(0,deadline-performance.now())
 if(reset)left=0
 training=false
 clearTimeout(timer);clearTimeout(muteTimer)
 practice.stop()
 $('train').textContent=left?'▶ Далі':'▶ Грати'
}
function nextIndex(){
 const item=chart[current],n=current+1,mode=$('loop').value
 if(mode==='line'&&item.row&&chart[n]?.rowStart!==item.rowStart)return item.rowStart
 if(mode==='section'&&item.row&&chart[n]?.s!==item.s)return item.sectionStart
 if(n===chart.length&&mode!=='off')return 0
 return n
}
function step(){
 if(!training)return
 const n=nextIndex()
 if(n>=chart.length){stopTraining();select(0);return}
 select(n);runChord()
}
function runChord(){
 const ms=left||($('version').value==='own'?240000:120000)/Number($('bpm').value||60)
 if(!left||!chart[current].mute)preview()
 left=0;deadline=performance.now()+ms;timer=setTimeout(step,ms)
}
function train(){
 if(training){stopTraining(false);return}
 if(!chart.length)return
 source='chart'
 audio.pause();training=true
 $('train').textContent='Ⅱ Пауза'
 showLine(false);runChord()
}
function jumpTo(i,scroll=false,sound=false){
 if(!chart.length)return
 const resume=training
 stopTraining();source='chart'
 select(Math.max(0,Math.min(chart.length-1,i)))
 if(scroll)showLine(true)
 if(resume)train()
 else if(sound)preview()
}
function changeVersion(keep=false){
 const mode=$('version').value,custom=mode==='own'
 const idx=keep&&chart[current]?.row?current:0
 stopTraining()
 source='chart'
 chart=custom?own:makeSong(mode)
 current=idx
 $('tip').textContent=arrangementTips[mode]||''
 $('help').textContent=(mode==='full'?'':'Дрібним шрифтом — акорди з табів. ')+'* Один удар і відразу заглуши струни долонею. Навчальний ритм — по дві долі на акорд. Пробіл — грати або призупинити.'
 $('sheet').hidden=$('jump').hidden=$('help').hidden=custom
 $('custom').hidden=!custom
 $('side').hidden=!chart.length
 for(const id of ['train','prev','next','scrub'])$(id).disabled=!chart.length
 $('scrub').max=Math.max(0,chart.length-1)
 if(!custom)showSong()
 else{
  $('sequence').replaceChildren()
  chart.forEach((item,i)=>{
   item.button=el('button',$('sequence'))
   el('small',item.button,item.text)
   item.button.append(item.label)
   item.button.onclick=()=>jumpTo(i,false,true)
  })
 }
 if(!chart.length){$('playing').textContent='Введи свої акорди';$('upcoming').textContent=''}
 render()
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
 own=parsed;changeVersion()
 $('message').textContent='Угорі — твій запис, унизу — спрощений акорд.'
 try{localStorage.setItem(storageKey,clean.join(' '))}catch{}
}
function move(direction){
 const item=chart[current]
 if(item)jumpTo(item.row?Math.min(chart.length-4,item.rowStart+4*direction):current+direction,true)
}
$('preview').onclick=()=>{stopTraining();preview()}
$('build').onclick=build
$('train').onclick=train
$('prev').onclick=()=>move(-1)
$('next').onclick=()=>move(1)
$('loop').onchange=()=>{if(chart.length)select(current)}
$('scrub').oninput=()=>jumpTo(+$('scrub').value)
$('scrub').onchange=()=>showLine(true)
$('version').onchange=()=>changeVersion(true)
$('record').onclick=()=>{
 $('media').hidden=!$('media').hidden
 if($('media').hidden){audio.pause();source='chart'}
 else $('media').scrollIntoView({block:'center'})
}
$('tuningName').onclick=()=>$('tune').click()
new ResizeObserver(()=>document.documentElement.style.setProperty('--offset',($('transport').offsetHeight+18)+'px')).observe($('transport'))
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
 source='media'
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
  source='media';loaded=true;$('player').hidden=false;audio.hidden=!audio.videoWidth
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
  if(source==='chart'||!loaded)train()
  else toggle()
 }
 if(source==='chart'&&['ArrowLeft','ArrowRight'].includes(e.code)&&!e.target.matches('input,select')){
  e.preventDefault();move(e.code==='ArrowRight'?1:-1);return
 }
 if(source==='media'&&loaded&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();clear()
  audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+(e.code==='ArrowRight'?5:-5)));update()
 }
})
try{
 $('input').value=localStorage.getItem(storageKey)||''
 if($('input').value){
  const stored=$('input').value.split(' ').map(parseChord)
  if(stored.every(Boolean))own=stored
 }
}catch{}
changeVersion()
