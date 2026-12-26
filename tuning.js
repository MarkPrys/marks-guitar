const standardNotes=[40,45,50,55,59,64]
const notes=[...standardNotes]
const hz=m=>440*2**((m-69)/12)
let ctx,voices=[]
function silence(){
 if(!ctx)return
 const t=ctx.currentTime
 for(const g of voices){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.009)}
 voices=[]
}
function tone(midi,t,len,ref=false){
 const gain=ctx.createGain(),f=hz(midi)
 voices.push(gain)
 gain.connect(ctx.destination)
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(ref?.19:.076,t+.007)
 gain.gain.exponentialRampToValueAtTime(.0001,t+len)
 ;[1,.43,.18,.09,.04].forEach((a,i)=>{
  const osc=ctx.createOscillator(),level=ctx.createGain()
  osc.frequency.value=f*(i+1)
  level.gain.value=a
  osc.connect(level).connect(gain)
  osc.start(t);osc.stop(t+len)
 })
}
function ready(){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}

function setupTuning(defaultMode, beforeOpen=()=>{}){
 const get=id=>document.getElementById(id)
 const modal=document.createElement('dialog')
 modal.id='tuning'
 modal.setAttribute('aria-labelledby','tuningTitle')
 modal.innerHTML=`
  <div class="tuningHead"><h2 id="tuningTitle">Налаштування гітари</h2><button aria-label="Закрити" id="closeTuning">×</button></div>
  <div class="modes">
   <button id="standard">E Standard<small>Стандартний</small></button>
   <button id="flat">E♭ Standard<small>На пів тону нижче</small></button>
  </div>
  <p id="guide"></p>
  <p>Почни з найтовстішої струни (6). Натисни на ноту й порівняй її з відкритою струною.</p>
  <div id="strings"></div>
  <p id="sharpNames">Ті самі ноти з дієзами — D♯ · G♯ · C♯ · F♯ · A♯ · D♯.</p>
  <small>Для тюнера вибери Chromatic і A4 = 440 Гц. Після налаштування перевір усі струни ще раз. Кнопки дають еталонний звук без мікрофона.</small>`
 document.body.append(modal)
 const key='marks-guitar-tuning'
 const card=get('tuneCard')
 function remember(mode){
  try{localStorage.setItem(key,mode)}catch{}
 }
 function select(mode){
  silence()
  const standard=mode==='standard'
  const names=standard?Array.from('EADGBE'):['E♭','A♭','D♭','G♭','B♭','E♭']
  get('standard').setAttribute('aria-pressed',standard)
  get('flat').setAttribute('aria-pressed',!standard)
  get('sharpNames').hidden=standard
  get('guide').textContent=standard?
   'Якщо гітара в E♭, підтягни кожну струну на пів тону. У стандартному строї ті самі форми акордів звучать на пів тону вище за запис Nutshell.':
   'Для гри під запис Nutshell послаб кожну струну на пів тону від стандартного строю. Каподастр не потрібен.'
  if(card){
   get('tuneLabel').textContent=standard?'E Standard':'E♭ Standard'
   card.querySelector('strong').textContent=standard?'Стандартний стрій':'Стрій на пів тону нижче'
   card.querySelector('small').textContent=names.join(' · ')+' · Без каподастра'
  }
  get('strings').replaceChildren()
  names.forEach((name,i)=>{
   notes[i]=standardNotes[i]-(standard?0:1)
   const b=document.createElement('button')
   b.innerHTML='<small>'+ (6-i)+' стр.</small>'+name+'<small>'+hz(notes[i]).toFixed(1)+' Гц</small>'
   b.onclick=()=>{
    remember(mode)
    ready();silence();tone(notes[i],ctx.currentTime,5,true)
    get('strings').querySelectorAll('button').forEach(el=>el.classList.toggle('on',b===el))
   }
   get('strings').append(b)
  })
 }
 for(const mode of ['standard','flat']){
  get(mode).onclick=()=>{
   select(mode)
   remember(mode)
  }
 }
 function restore(){
  let saved
  try{saved=localStorage.getItem(key)}catch{}
  select(['standard','flat'].includes(saved)?saved:defaultMode)
 }
 restore()
 window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
 get('tune').onclick=()=>{beforeOpen();modal.showModal()}
 if(card)card.onclick=get('tune').onclick
 get('closeTuning').onclick=()=>modal.close()
 modal.onclose=()=>{silence();get('strings').querySelector('.on')?.classList.remove('on')}
}
