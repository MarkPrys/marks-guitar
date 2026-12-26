// Each line contains four chord positions. Vertical bars separate lyric cues.
// The repeated verse and chorus are written out in the supplied sheets.
const back=["I came back|to let you|know","Got a thing for you|and I can't let|go"]
const verse2=["My friends|wonder what is|wrong with me","Well I'm in a daze|from your|love, you see",...back]
const refrain="Make me do for|love what I would not|do"
const chorus=word=>[
 "What you won't do,|do for|love",
 "You've tried everything|but you "+word+" give|up",
 "In my woooooooorld|only|you",
 refrain
]
const songParts=[
 ['Вступ',['','']],
 ['Куплет 1',["I guess you|wonder where I've|been","I searched to|find a love|within",...back]],
 ['Куплет 2',verse2],
 ['Передприспів 1',["Some people|go around the world|for love","But they may never find|what they dream|of"]],
 ['Приспів 1',chorus("don't")],
 ['Куплет 2 · повтор',verse2],
 ['Передприспів 2',["But then I|only want the|best it's true","I can't believe the things|I do for|you"]],
 ['Приспів 2',chorus("won't")],
 ['Завершення',[refrain,'Make me doooo for|love what I would not|do',refrain,'']]
]
// Form name, frets from low E to high E, fingers. Capo frets are relative.
const arrangements={
 easy:[
  ['D','xxx232','000132'],['C♯','xxx121','000132'],['F♯m','xxx222','000123'],
  ['B','xxx442','000341'],['B','xxx442','000341']
 ],
 full:[
  ['Dmaj7','xx0222','000123'],['C♯7♭9','x4343x','031420'],['F♯m7','xx4220','004120'],
  ['B7','x21202','021304'],['B','xxx442','000341']
 ],
 capo:[
  ['C','x32010','032010'],['B7','x21202','021304'],['Em','022000','012000'],
  ['A7','x02020','002030'],['A','x02220','001230']
 ]
}
const arrangementTips={
 easy:'Лише струни 3, 2, 1. Зсунь форму D на один лад до головки грифа для C♯. У F♯m постав три пальці поряд на 2-му ладу.',
 full:'Акорди з табів. Стандартний стрій, без каподастра. У C♯7♭9 пропусти обидві крайні струни.',
 capo:'Каподастр на 2-му ладу. Лади й назви форм вказано від каподастра. У тренажері його висоту вже враховано.'
}
function makeSong(mode){
 const list=[]
 songParts.forEach(([title,lines],s)=>{
  const sectionStart=list.length
  lines.forEach((lyric,line)=>{
   const repeat=s===8&&line===3?21:1
   const short=(s===0||s===3||s===6)&&line===1
   const major=(s===4||s===7)&&line===0
   const words=lyric.split('|')
   for(let pass=1;pass<=repeat;pass++){
    const rowStart=list.length
    ;[0,1,2,major?4:3].forEach((shape,col)=>{
     const [label,frets,fingers]=arrangements[mode][shape]
     list.push({title,sectionStart,s,line,rowStart,repeat,pass,col,label,
      original:arrangements.full[shape][0],mute:short&&col===3,word:words[col]||'',
      frets:[...frets].map(f=>f==='x'?f:+f),fingers,capo:mode==='capo'?2:0})
    })
   }
  })
 })
 return list
}
