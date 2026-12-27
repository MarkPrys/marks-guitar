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
// The ^ sign pins a bar to its syllable. Separate pickups, rests and held
// vowels let the chord grid stay independent of the sung word onsets.
function line(n,type,lyrics=[]){
 const row={n,type,cues:[],section,index:rows.length,t:n===-2?0:atBar(n)}
 rows.push(row)
 let j=0
 for(const [t,word,finish] of lyrics){
  const cue={t,word,row,end:finish}
  if(word.includes('^'))cue.chord=j++
  row.cues.push(cue)
  if(t!==null)phrases.push(cue)
 }
 if(lyrics.length&&j!==4)throw Error('Missing chord at bar '+n)
}
const rest=()=>[null,'^···']
const hold=()=>[null,'^—']
part('Вступ')
line(-2,'count')
part('Куплет 1')
line(0,'verse',[rest(),[4.05,'Під'],[4.39,'весіннім'],[4.95,'до^щем'],[5.72,'блиск'],[6.04,'твого'],[6.48,'воло^сся'],[7.43,'зупиняє'],[8.51,'час.',9.18],hold()])
line(4,'verse',[rest(),[11,'На'],[11.28,'тобі'],[11.97,'було',12.46],hold(),[12.78,'сьогодні'],[13.73,'так'],[14.14,'^мало',14.91],[15.34,'прикрас.',16.29],hold()])
line(8,'verse',[[17.98,'^Твої'],[18.4,'холодні'],[19.15,'ру^ки',20.04],[20.87,'приш^видшують'],[22.22,'мого'],[22.82,'сер^ця'],[23.75,'звуки.',24.51]])
line(12,'verse',[[25.07,'^Ну'],[25.31,'чому'],[25.94,'ж'],[26.07,'ти'],[26.38,'бі^ля'],[26.99,'дверей,'],[27.98,'коли'],[28.5,'^ніхто'],[29.35,'не'],[29.75,'сту^кав?',30.8]])
// All four sung refrains have the same rhythm, with small variations.
function chorus(n,t){
 const a=atBar(n),b=atBar(n+4)
 line(n,'chorus',[rest(),[t[0],'Останній'],[a+1.49,'раз'],hold(),[a+1.96,'я'],[a+2.17,'обійму'],[a+2.92,'тебе'],[a+3.51,'^поглядом.',t[3]],rest()])
 line(n+4,'chorus',[[t[4],'Вогонь,'],[a+6.48,'що'],[a+6.84,'ли^шила'],[b+.46,'ти'],[b+.73,'мені,',t[5]],[t[6],'^він'],[b+2.24,'так'],[b+2.53,'опалює'],[b+3.18,'ме^не',t[7]],[t[8],'зсе^редини.',t[9]]])
}
part('Приспів')
chorus(16,[32.65,33.94,35.27,36.71,37.95,40.39,41.07,42.96,43.85,45.46])
chorus(24,[46.88,48.17,49.5,50.94,52.14,54.6,55.3,57.18,58.12,59.6])
part('Куплет 2')
line(32,'verse',[rest(),[61.14,'Бо'],[61.34,'ти'],[61.67,'розу^міла,'],[62.92,'як'],[63.15,'я'],[63.41,'можу'],[63.77,'мов^чати.',64.72],rest()])
line(36,'verse',[[67.81,'^Бо'],[68,'ти'],[68.42,'розумі^ла,'],[69.94,'я'],[70.09,'пробачу'],[70.89,'і'],[71.12,'^буду',71.65],[72.26,'проба^чати.',73.5]])
line(40,'verse',[rest(),[75.03,'Щоб'],[75.52,'тільки'],[75.96,'змі^нились'],[77.05,'чати.',77.8],rest(),[78.6,'Говорити,'],[79.79,'а'],[79.98,'^не'],[80.47,'мовчати.',81.35]])
line(44,'verse',[[81.52,'Так',81.77],[81.77,'^боляче',82.58],[83.03,'втра^чати',84.1],[84.9,'то^го,'],[85.78,'хто'],[86.15,'вчив'],[86.59,'тебе'],[87.12,'^літати.',88.6]])
part('Бридж')
function bridge(n,last){
 const a=atBar(n),b=atBar(n+4)
 line(n,'bridge',[rest(),[a+.41,'Я'],[a+.66,'для'],[a+.91,'тебе'],[a+1.38,'прикра^са,'],[a+2.05,'ти'],[a+2.22,'для'],[a+2.44,'мене'],[a+3.15,'пре^красна.',a+4.31],rest()])
 const tail=last?[[b+5.11,'а'],[b+5.32,'^я'],[b+5.86,'назавжди.',116.93]]:[hold()]
 line(n+4,'bridge',[rest(),[b+.44,'Я'],[b+.71,'за'],[b+.91,'тебе'],[b+1.42,'жит^тя,'],[b+2.04,'ти'],[b+2.35,'хотіла'],[b+3.31,'про^сто'],[b+4.12,'кохатись'+(last?',':'.'),b+5.11],...tail])
}
bridge(48,false)
bridge(56,true)
part('Фінальний приспів')
chorus(64,[118.01,119.24,120.54,122.19,122.83,125.72,126.11,128.44,128.77,130.9])
chorus(72,[131.89,133.41,134.79,136.29,137,139.76,140.55,142.54,142.96,145.19])
part('Соло')
for(let n=80;n<96;n+=4)line(n,'solo')
line(96,'end')
phrases.forEach((p,i)=>{p.end??=phrases[i+1]?.t??duration})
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
  r.el.onclick=()=>jump(Math.min(r.t,r.cues[0]?.t??r.t))
  if(r.type==='count')el(r.el,'small','Два удари перед вступом гітари')
  else{
   const hits=chords.filter(c=>c.row===r)
   function attach(parent,c){
    c.btn=el(parent,'button')
    c.btn.title='Перейти до удару · '+time(c.t)
    c.btn.onclick=e=>{
     e.stopPropagation()
     jump(c.t)
     if(!playing)previewChord(shapeName(c))
    }
   }
   if(!r.cues.length){
    const group=el(r.el,'div','','chords')
    hits.forEach(c=>attach(group,c))
    el(r.el,'small',r.type==='end'?'Останній акорд · затихання':'Гітарне соло · '+(1+(r.n-80)/4)+' / 4')
   }else{
    const words=el(r.el,'div','','words')
    for(const cue of r.cues){
     const token=el(words,'span','','token')
     const prior=r.cues[r.cues.indexOf(cue)-1]
     if(prior?.end&&cue.t-prior.end>.6)el(token,'span','· ','breath')
     const split=cue.word.split('^')
     cue.el=el(token,'span',split[0],cue.t===null?'quiet':'syllable')
     if(cue.chord!==undefined){
      const pivot=el(cue.el,'span',split[1],'pivot')
      attach(pivot,hits[cue.chord])
      if(cue.chord===3||split[1].length<3)token.classList.add('space')
     }
     if(cue.t!==null)token.onclick=e=>{e.stopPropagation();jump(cue.t)}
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
   if(!playing)previewChord(name)
  }
  b.hidden=!chords.some(c=>shapeName(c)===name)
 }
 $('legend').textContent=(easy?'Замість F грай Fmaj7 без баре. ':'F — баре на 1-му ладу. ')+'× — пропусти, ○ — відкрита струна. Цифри на точках — пальці.'
 $('hint').textContent=($('arrangement').value==='tabs'?'Послідовності зі скриншота, згруповані за фразами запису.':'Спрощені акорди за басом і гармонією запису.')+' Соло показує акомпанемент.'
 paint(true)
}
let pos=0,playing=false,frame=0,lastRow,lastChord,lastPhrase,lastPitch=-1,rate=1,base=0
let lockedRow={t:0,end:duration}
function lockLine(){
 const r=phrases.find(p=>p.t<=pos&&pos<p.end)?.row??lastRow
 const first=o=>Math.min(o.t,o.cues[0]?.t??o.t)
 const next=rows[r.index+1]
 lockedRow={t:first(r),end:next?first(next):duration}
}
$('loop').onchange=lockLine
let shownPlaying=null
let player=null,original=null,stems=null,voiceGain,bandGain,externalURL,lead=0
const offline=!!window.localSong
const now=()=>performance.now()/1000
// The browser plays the same chord shapes as the diagram when no track is loaded.
let stroke=null,clickGain=null
function stopInstrument(){
 practice.stop()
 if(clickGain){clickGain.gain.setTargetAtTime(0,ctx.currentTime,.004);clickGain=null}
 stroke=null
}
function previewChord(name){
 ready()
 practice.playFrets([...shapes[name][0]])
}
function countClick(first){
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
 clickGain=gain
 osc.type='triangle'
 osc.frequency.value=first?970:740
 gain.gain.setValueAtTime(.19*Number($('guitarLevel').value)/100,t)
 gain.gain.exponentialRampToValueAtTime(.00001,t+.11)
 osc.connect(gain).connect(ctx.destination)
 osc.start(t);osc.stop(t+.12)
}
function playExercise(c){
 if(!playing||player)return
 if(!c){
  const count=pos<atBar(-1)?-1:pos<atBar(-1)+beat*2?0:1
  if(count!==stroke&&count>=0)countClick(count===0)
  stroke=count
  return
 }
 const name=shapeName(c)
 const brush=c.row.type!=='end'&&pos-c.t>=2*beat
 const key=c.t+'-'+name+'-'+brush
 if(stroke===key)return
 practice.playFrets([...shapes[name][0]],brush&&stroke===c.t+'-'+name+'-false')
 stroke=key
}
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
 playExercise(c)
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
  if(phrase&&phrase.row!==r&&playing&&follow)reveal(phrase.row,false)
  lastPhrase?.el.classList.remove('on');phrase?.el.classList.add('on');lastPhrase=phrase
 }
 const n=Math.floor((pos-atBar(0))/beat+1e-6)
 const pulse=(n%4+4)%4
 for(const [i,d] of Array.from($('dots').children).entries())d.classList.toggle('lit',i===pulse&&pos>=atBar(-1)&&pos<atBar(97))
 const next=phrases.find(p=>p.t>pos)
 const change=chords.find(o=>o.t>pos)
 const toChange=change?Math.ceil((change.t-pos)/beat):0
 $('coming').textContent=change&&toChange<=4?'Далі '+shapeName(change)+' · '+toChange:''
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
 stopInstrument()
 playing=false;cancelAnimationFrame(frame);player?.pause();paint()
}
function begin(){
 if(pos>=duration-.02||player?.ended)jump(0)
 stopInstrument()
 if(!player||player===stems)ready()
 // Skip only the quiet lead-in of the known session, not a user-selected file.
 if(pos===0&&(!player||offline))jump(player===stems&&+$('band').value===0?atBar(0):atBar(-1))
 playing=true;place()
 if(player)player.play().catch(e=>{
  if(e.name==='AbortError')return
  pause();$('status').textContent='Запис не відтворюється. Перевір формат файлу.'
 })
 if(follow)reveal(rows.findLast(o=>o.t<=pos)||rows[0],false)
 cancelAnimationFrame(frame);tick()
}
function jump(t,scroll=false,relock=true){
 stopInstrument()
 pos=Math.max(0,Math.min(duration,t));place();paint(true)
 if(relock)lockLine()
 if(scroll)reveal(lastRow,true)
}
function tick(){
 if(!playing)return
 const t=player?Math.max(0,player.currentTime-lead):(now()-base)*rate
 const loop=$('loop').value
 const scope=loop==='line'?lockedRow:loop==='part'?lastRow.section:{t:0,end:duration}
 if(loop!=='off'&&(t>=scope.end||player?.ended)){
  const repeatStart=scope.t===0&&(!player||offline)?atBar(-1):scope.t
  jump(repeatStart,false,false)
  if(player?.paused)player.play().catch(pause)
 }else if(t>=duration||player?.ended){
  pos=Math.min(duration,t);pause();return
 }else{pos=t;paint()}
 frame=requestAnimationFrame(tick)
}
function toggle(){if(playing)pause();else begin()}
function move(by){
 const from=lastPhrase?.row??lastRow
 const target=rows[Math.max(0,Math.min(rows.length-1,from.index+by))]
 jump(Math.min(target.t,target.cues[0]?.t??target.t),true)
 reveal(target,true)
}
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
function useGuitar(message){
 pause()
 if(externalURL)URL.revokeObjectURL(externalURL)
 externalURL=null;lead=0;player=null
 $('volumeLabel').hidden=false
 $('backToGuitar').hidden=true
 $('fileStatus').textContent=message||'Звучать навчальні акорди. Для співу під запис вибери свій аудіофайл.'
}
$('backToGuitar').onclick=()=>useGuitar()
$('choose').onclick=()=>{pause();$('upload').click()}
$('upload').onchange=()=>{
 const file=$('upload').files[0]
 if(!file)return
 $('upload').value=''
 pause()
 useGuitar('Відкриваю запис…')
 externalURL=URL.createObjectURL(file)
 const record=new Audio(),fileURL=externalURL
 record.onloadedmetadata=()=>{
  if(fileURL!==externalURL)return
  lead=/\.mov$/i.test(file.name)?.066:0
  changePlayer(record)
  $('volumeLabel').hidden=true;$('backToGuitar').hidden=false
  $('fileStatus').textContent=file.name+' · '+(Math.abs(record.duration-180)>2?'Час запису відрізняється, збіг приблизний.':'Синхронізація за версією MOV.')
 }
 record.onerror=()=>{if(externalURL===fileURL)useGuitar('Файл недоступний. Увімкнено навчальну гітару. Можна вибрати MP3 або M4A.')}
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
lockLine()
