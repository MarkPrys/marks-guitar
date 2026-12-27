const $=id=>document.getElementById(id)
const beat=60/135,bar=4*beat,duration=179.5
const atBar=n=>(n+2)*bar-.012
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const sections=[],rows=[],chords=[],phrases=[]
let section
function part(name){
 section={name,start:rows.length}
 sections.push(section)
}
function line(n,type,cues=[]){
 const row={n,type,cues,section,index:rows.length,t:n===-2?0:atBar(n)}
 rows.push(row)
 for(const [t,end,text] of cues)phrases.push({t,end,text,row})
}
part('Вступ')
line(-2,'count')
part('Куплет 1')
line(0,'verse',[[4.05,5.67,'Під весіннім дощем'],[5.67,7.44,'блиск твого волосся'],[7.44,9.18,'зупиняє час']])
line(4,'verse',[[11,12.48,'На тобі було'],[12.78,14.9,'сьогодні так мало'],[15.34,16.3,'прикрас']])
line(8,'verse',[[17.98,20.05,'Твої холодні руки'],[20.87,22.26,'пришвидшують'],[22.26,24.5,'мого серця звуки']])
line(12,'verse',[[25.07,27.54,'Ну чому ж ти біля дверей,'],[27.54,30.79,'коли ніхто не стукав?']])
function chorus(n,t){
 line(n,'chorus',[[t[0],t[1],'Останній раз'],[t[1],t[2],'я обійму тебе'],[t[2],t[3],'поглядом.'],[t[4],atBar(n+4),'Вогонь,']])
 line(n+4,'chorus',[[atBar(n+4),t[5],'що лишила ти мені,'],[t[6],t[7],'він так опалює мене'],[t[8],t[9],'зсередини.']])
}
part('Приспів')
chorus(16,[32.65,33.94,35.27,36.71,37.95,40.39,41.07,42.96,43.85,45.46])
chorus(24,[46.88,48.17,49.5,50.94,52.14,54.6,55.3,57.18,58.12,59.6])
part('Куплет 2')
line(32,'verse',[[61.14,62.93,'Бо ти розуміла,'],[62.93,64.72,'як я можу мовчати.']])
line(36,'verse',[[67.81,69.9,'Бо ти розуміла,'],[69.9,71.65,'я пробачу і буду'],[72.26,73.5,'пробачати.']])
line(40,'verse',[[75.03,77.8,'Щоб тільки змінились чати.'],[78.6,81.41,'Говорити, а не мовчати.']])
line(44,'verse',[[81.55,84.1,'Так боляче втрачати'],[84.9,88.6,'того, хто вчив тебе літати.']])
part('Бридж')
line(48,'bridge',[[89.29,91.09,'Я для тебе прикраса,'],[91.09,93.17,'ти для мене прекрасна.']])
line(52,'bridge',[[96.44,98.14,'Я за тебе життя,'],[98.14,101.14,'ти хотіла просто кохатись.']])
line(56,'bridge',[[103.51,105.25,'Я для тебе прикраса,'],[105.25,107.48,'ти для мене прекрасна.']])
line(60,'bridge',[[110.61,112.38,'Я за тебе життя,'],[112.38,115.07,'ти хотіла просто кохатись,'],[115.07,116.93,'а я назавжди.']])
part('Фінальний приспів')
chorus(64,[118.01,119.24,120.54,122.19,122.83,125.72,126.11,128.44,128.77,130.9])
chorus(72,[131.89,133.41,134.79,136.29,137,139.76,140.55,142.54,142.96,145.19])
part('Соло')
for(let n=80;n<96;n+=4)line(n,'solo')
line(96,'end')
rows.forEach((r,i)=>{
 r.end=rows[i+1]?.t??duration
 r.section.end=r.end
 r.section.t=rows[r.section.start].t
 if(r.type!=='count')for(let j=0;j<(r.type==='end'?1:4);j++)chords.push({row:r,j,t:atBar(r.n+j)})
})
const shapes={
 Am:['x02210','002310'],F:['133211','134211'],Fmaj7:['xx3210','003210'],
 C:['x32010','032010'],G:['320003','210003'],Em:['022000','023000']
}
const recorded={verse:['Am','F','C','G'],chorus:['F','F','Am','G'],bridge:['F','F','Am','Am'],solo:['F','F','Am','G'],end:['F']}
const manual={...recorded,chorus:['F','G','Am','Em'],bridge:['Am','F','C','G']}
let easy=true,follow=true
function shapeName(c){
 const tabs=$('arrangement').value==='tabs'
 const name=!tabs&&c.row.n===60&&c.j===3?'C':(tabs?manual:recorded)[c.row.type][c.j]
 return name==='F'&&easy?'Fmaj7':name
}
function diagram(name){
 const [frets,fingers]=shapes[name]
 let s='<svg viewBox="0 0 112 102" aria-hidden="true">'
 for(let i=0;i<5;i++)s+='<path d="M11 '+(19+19*i)+'h90" stroke="#71817b" stroke-width="'+(i?1:3)+'"/>'
 for(let i=0;i<6;i++){
  const x=11+18*i,y=9.5+19*Number(frets[i])
  s+='<path d="M'+x+' 19v76" stroke="#71817b"/>'
  if(frets[i]==='0'||frets[i]==='x')s+='<text x="'+x+'" y="14" font-size="15" text-anchor="middle" fill="currentColor">'+(frets[i]==='0'?'○':'×')+'</text>'
  else s+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="currentColor"/><text x="'+x+'" y="'+(y+4)+'" font-size="11" fill="white" text-anchor="middle">'+fingers[i]+'</text>'
 }
 return s+'</svg><small>'+frets+'</small>'
}
function el(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
for(const s of sections){
 s.btn=el($('jump'),'button',s.name)
 s.btn.onclick=()=>jump(s.t,true)
 const h=el($('sheet'),'h3',s.name)
 el(h,'small',time(s.t))
 for(const r of rows.filter(r=>r.section===s)){
  r.el=el($('sheet'),'div','','line')
  r.el.onclick=()=>jump(r.t)
  if(r.type==='count')el(r.el,'small','Два удари перед вступом гітари')
  else{
   const group=el(r.el,'div','','chords')
   for(const c of chords.filter(c=>c.row===r)){
    c.btn=el(group,'button')
    c.btn.onclick=e=>{e.stopPropagation();jump(c.t)}
   }
   if(!r.cues.length)el(r.el,'small',r.type==='end'?'Останній акорд · затихання':'Гітарне соло · '+(1+(r.n-80)/4)+' / 4')
   else{
    const words=el(r.el,'div','','words')
    for(const cue of phrases.filter(p=>p.row===r)){
     cue.el=el(words,'span',cue.text)
     cue.el.onclick=e=>{e.stopPropagation();jump(cue.t)}
     words.append(' ')
    }
   }
  }
 }
}
function redraw(){
 for(const c of chords)c.btn.textContent=shapeName(c)
 $('shapes').replaceChildren()
 $('shapes').style.gridTemplateColumns='repeat('+($('arrangement').value==='tabs'?5:4)+',minmax(0,1fr))'
 for(const name of ['Am',easy?'Fmaj7':'F','C','G','Em']){
  const b=el($('shapes'),'button',name)
  b.id='form'+name;b.innerHTML+=diagram(name)
  b.title='Перейти до найближчого '+name
  b.onclick=()=>{
   const list=chords.filter(c=>shapeName(c)===name)
   const hit=list.find(c=>c.t>pos+.05)||list[0]
   if(hit)jump(hit.t,true)
  }
  b.hidden=!chords.some(c=>shapeName(c)===name)
 }
 $('legend').textContent=(easy?'Замість F грай Fmaj7 без баре. ':'F — баре на 1-му ладу. ')+'× — пропусти, ○ — відкрита струна. Цифри на точках — пальці.'
 $('hint').textContent=($('arrangement').value==='tabs'?'Послідовності зі скриншота, згруповані за фразами запису.':'Спрощені акорди за басом і гармонією запису.')+' Соло показує акомпанемент.'
 paint(true)
}
let pos=0,playing=false,frame=0,lastRow,lastChord,lastPhrase,lastPitch=-1,rate=1,base=0
let shownPlaying=null
let player=null,original=null,stems=null,voiceGain,bandGain,externalURL,lead=0
const offline=!!window.localSong
const now=()=>performance.now()/1000
const formatNote=m=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B'][m%12]+(Math.floor(m/12)-1)
function pitch(){
 if(!window.melody)return
 const i=Math.round(pos*25)
 if(i===lastPitch)return
 lastPitch=i
 const canvas=$('pitch'),p=canvas.getContext('2d')
 p.clearRect(0,0,720,200)
 const y=m=>180-(m-48)*8.8
 for(const m of [48,55,60,67]){
  p.fillStyle='#ffffff25';p.fillRect(45,y(m),675,1)
  p.fillStyle='#c2d5ce';p.font='19px sans-serif';p.fillText(formatNote(m),7,y(m)+6)
 }
 p.lineWidth=5;p.lineCap='round'
 for(let j=i-60;j<i+135;j++){
  const a=window.melody[j],b=window.melody[j+1]
  if(!a||!b||Math.abs(a-b)>5)continue
  p.strokeStyle=j<i?'#ff9b67':'#b1dccc'
  p.beginPath();p.moveTo(252+(j-i)*3.45,y(a));p.lineTo(252+(j-i+1)*3.45,y(b));p.stroke()
 }
 p.fillStyle='#ffcb9c';p.fillRect(251,0,2,200)
 const m=window.melody[i]
 $('note').textContent=m?formatNote(Math.round(m)):'—'
}
function reveal(r,force){
 const rect=r.el.getBoundingClientRect(),top=$('bar').offsetHeight+18
 if(force||rect.top<top||rect.bottom>innerHeight-30)scrollTo({top:Math.max(0,scrollY+rect.top-top-42),behavior:force?'instant':'smooth'})
}
function paint(force=false){
 const r=rows.findLast(o=>o.t<=pos)||rows[0],c=chords.findLast(o=>o.t<=pos)
 const phrase=phrases.find(p=>p.t<=pos&&pos<p.end)
 if(force||r!==lastRow){
  lastRow?.el.classList.remove('active');lastRow?.section.btn.classList.remove('on')
  r.el.classList.add('active');r.section.btn.classList.add('on')
  if(follow&&playing&&r!==lastRow)reveal(r,false)
  lastRow=r
 }
 if(force||lastChord!==c){
  lastChord?.btn.classList.remove('on')
  c?.btn.classList.add('on')
  for(const b of $('shapes').children)b.classList.toggle('on',!!c&&b.id==='form'+shapeName(c))
  $('position').textContent=r.section.name+(c?' · '+shapeName(c):'')
  lastChord=c
 }
 if(phrase!==lastPhrase){
  lastPhrase?.el.classList.remove('on');phrase?.el.classList.add('on');lastPhrase=phrase
 }
 const n=Math.floor((pos-atBar(0))/beat+1e-6)
 const pulse=(n%4+4)%4
 for(const [i,d] of Array.from($('dots').children).entries())d.classList.toggle('lit',i===pulse&&pos>=atBar(-1)&&pos<atBar(97))
 const next=phrases.find(p=>p.t>pos)
 const msg=next&&!phrase&&next.t-pos<beat*4?'До співу · '+Math.ceil((next.t-pos)/beat):Math.round(135*rate)+' BPM · '+(pos>=atBar(97)?'затихання':'доля '+(pulse+1)+'/4')
 $('status').textContent=playing?msg:'Пробіл · '+(pos>0&&pos<duration?'продовжити':'грати')
 if(shownPlaying!==playing){
  shownPlaying=playing
  $('play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9Z"/></svg>'
 }
 $('elapsed').textContent=time(pos);$('seek').value=pos
 pitch()
}
function place(){
 base=now()-pos/rate
 if(player){
  player.playbackRate=rate
  player.preservesPitch=true
  player.currentTime=pos+lead
 }
}
function pause(){
 playing=false;cancelAnimationFrame(frame);player?.pause();paint()
}
function begin(){
 if(pos>=duration-.02||player?.ended)jump(0)
 playing=true;place()
 if(player)player.play().catch(e=>{
  if(e.name==='AbortError')return
  pause();$('status').textContent='Запис не відтворюється. Перевір формат файлу.'
 })
 if(follow)reveal(rows.findLast(o=>o.t<=pos)||rows[0],false)
 cancelAnimationFrame(frame);tick()
}
function jump(t,scroll=false){
 pos=Math.max(0,Math.min(duration,t));place();paint(true)
 if(scroll)reveal(lastRow,true)
}
function tick(){
 if(!playing)return
 const t=player?Math.max(0,player.currentTime-lead):(now()-base)*rate
 const loop=$('loop').value
 const scope=loop==='line'?lastRow:loop==='part'?lastRow.section:{t:0,end:duration}
 if(loop!=='off'&&(t>=scope.end||player?.ended)){
  jump(scope.t)
  if(player?.paused)player.play().catch(pause)
 }else if(t>=duration||player?.ended){
  pos=Math.min(duration,t);pause();return
 }else{pos=t;paint()}
 frame=requestAnimationFrame(tick)
}
function toggle(){if(playing)pause();else begin()}
function move(by){jump(rows[Math.max(0,Math.min(rows.length-1,lastRow.index+by))].t,true)}
function changePlayer(target){
 if(player===target)return
 const run=playing
 pause();player=target;place()
 if(run)begin()
}
function mix(){
 ready()
 if(!voiceGain){
  // One stereo file carries the two mono stems on separate channels.
  // Both gains share the same playback clock even at slower speeds.
  const source=ctx.createMediaElementSource(stems),split=ctx.createChannelSplitter(2)
  source.connect(split)
  voiceGain=ctx.createGain();bandGain=ctx.createGain()
  split.connect(voiceGain,0);split.connect(bandGain,1)
  voiceGain.connect(ctx.destination);bandGain.connect(ctx.destination)
 }
 voiceGain.gain.setTargetAtTime(+$('voice').value/100,ctx.currentTime,.01)
 bandGain.gain.setTargetAtTime(+$('band').value/100,ctx.currentTime,.01)
 changePlayer(stems)
 presets()
}
function presets(){
 $('original').classList.toggle('on',player===original)
 $('voiceOnly').classList.toggle('on',player===stems&&+$('band').value===0)
 $('bandOnly').classList.toggle('on',player===stems&&+$('voice').value===0)
}
if(offline){
 $('mix').hidden=false;$('external').hidden=true;$('pitchBox').hidden=false
 original=new Audio(window.localSong.mix)
 stems=new Audio(window.localSong.stems)
 player=original
 $('sing').onclick=()=>{
  const next=phrases.find(p=>p.t>pos+1)||phrases[0]
  jump(Math.max(next.row.t,next.t-beat),true)
  if(!playing)begin()
 }
 $('original').onclick=()=>{changePlayer(original);presets()}
 $('voiceOnly').onclick=()=>{$('voice').value=100;$('band').value=0;mix()}
 $('bandOnly').onclick=()=>{$('voice').value=0;$('band').value=100;mix()}
 $('voice').oninput=$('band').oninput=mix
 presets()
}
$('choose').onclick=()=>{pause();$('upload').click()}
$('upload').onchange=()=>{
 const file=$('upload').files[0]
 if(!file)return
 $('upload').value=''
 pause()
 if(externalURL)URL.revokeObjectURL(externalURL)
 externalURL=URL.createObjectURL(file)
 const record=new Audio()
 record.onloadedmetadata=()=>{
  lead=/\.mov$/i.test(file.name)?.066:0
  changePlayer(record)
  $('fileStatus').textContent=file.name+' · '+(Math.abs(record.duration-180)>2?'Час запису відрізняється, збіг приблизний.':'Синхронізація за версією MOV.')
 }
 record.onerror=()=>{player=null;$('fileStatus').textContent='Браузер не підтримує цей файл. Спробуй MP3 або M4A.'}
 record.src=externalURL
}
$('play').onclick=toggle
$('prev').onclick=()=>move(-1)
$('next').onclick=()=>move(1)
$('follow').onclick=()=>{follow=!follow;$('follow').setAttribute('aria-pressed',follow);if(follow)reveal(lastRow,true)}
$('easy').onclick=()=>{easy=!easy;$('easy').setAttribute('aria-pressed',easy);redraw()}
$('seek').oninput=()=>jump(+$('seek').value)
$('seek').onchange=()=>{if(follow)reveal(lastRow,true)}
$('speed').onchange=()=>{rate=+$('speed').value;place();paint()}
$('arrangement').onchange=redraw
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||$('tuning').open)return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();return}
 if(e.target.matches('input,select'))return
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();move(e.code==='ArrowLeft'?-1:1)}
})
new ResizeObserver(()=>document.documentElement.style.setProperty('--offset',($('bar').offsetHeight+18)+'px')).observe($('bar'))
window.addEventListener('pagehide',pause)
setupTuning('standard',pause)
redraw()
