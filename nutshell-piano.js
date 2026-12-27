// Vocal transcription from the supplied Nutshell.mov, in seconds from its audio start.
// Each line has a pickup and three changes, followed by sung phrases. Pairs in a
// phrase are onset and MIDI key. The final time lifts the key before the breath.
// In layered passages the piano follows one foreground voice.
const nutshellLead = [
 [[60.80,67.76,70.70,71.32],
  [60.91,58,61.10,59,61.22,61,62.36,63,62.59,57,63.26,59,63.38,57,63.56,54,65.41],
  [66.37,59,66.79,59,67.08,59,67.42,61,67.71,58,69.53]],
 [[71.59,78.55,81.43,82.10],
  [71.68,59,71.93,61,73.22,57,73.91,54,74.83,51,75.72],
  [76.93,54,77.16,54,77.60,54,77.93,54,78.30,54,78.58,53,79.02,51,80.72]],
 [[82.75,89.19,92.05,92.69],
  [82.84,52,83.00,61,83.30,61,83.62,58,84.03,54,85.10],
  [85.59,49,85.84,58,86.00,61,86.19,58,86.57,54,87.26,54,87.53,57,88.02,59,88.42,59,88.95,61,89.20,58,90.68]],
 [[92.96,99.85,102.69,103.34],
  [93.03,49,93.22,59,93.41,61,94.08,56,94.43,57,94.74,57,95.28,54,96.19,51,97.03],
  [98.43,51,98.61,54,98.86,54,99.13,54,99.43,53,99.94,53,100.24,51,101.80]],
 [[103.77,110.43,113.24,113.90],
  [103.79,71,105.20,70,105.34,68,105.57,66,106.41,64,107.15,66,108.57],
  [109.13,71,110.31,69,110.91,70,112.22]],
 [[114.36,121.01,123.86,124.49],
  [114.40,71,115.79,70,115.96,68,116.14,66,118.50,64,119.09],
  [119.73,71,120.93,73,121.18,70,122.91]],
 [[124.80,131.60,134.44,135.10],
  [124.92,59,125.09,61,126.26,63,126.54,57,127.20,59,127.33,57,127.51,54,129.56],
  [130.27,59,130.65,59,131.09,59,131.34,59,131.62,58,133.39]],
 [[135.32,142.18,145.01,145.66],
  [135.43,59,135.73,61,136.88,57,137.60,54,138.39,51,139.38],
  [140.79,51,141.00,54,141.36,54,141.65,54,141.91,53,142.24,53,142.58,51,143.84]],
 [[146.11,152.72,155.54,156.21],
  [146.43,59,146.58,61,146.84,61,147.16,58,147.64,54,148.70],
  [149.32,51,149.52,61,149.74,58,150.12,54,151.27,54,151.53,59,151.93,59,152.15,59,152.43,61,152.76,58,154.41]],
 [[156.65,163.18,166.01,166.67],
  [157.05,59,157.27,61,157.48,61,157.74,56,158.17,57,158.44,57,158.96,54,159.31,51,160.48],
  [161.74,51,161.91,54,162.30,54,162.59,54,162.93,53,163.22,53,163.58,51,165.09]],
 [[167.07,173.90,176.55,177.22],
  [167.09,71,168.48,70,168.65,68,168.84,66,169.67,64,170.59,67,171.63],
  [172.34,71,173.46,69,173.87,70,175.34]],
 [[177.65,184.43,187.25,187.88],
  [177.66,71,179.05,70,179.23,68,179.42,66,181.85,64,182.31],
  [182.98,71,184.40,70,185.03,71,186.10]]
]
// Keep the sung rhythm relative to the chord changes when practising at a fixed BPM.
function leadBeat(line,t){
 const start=nutshellLead[line][0][0]
 const end=nutshellLead[line+1]?.[0][0]??188.34
 return 12*(t-start)/(end-start)
}
function pianoScore(convert=(_,t)=>t){
 const score=[]
 for(const [line,[, ...phrases]] of nutshellLead.entries()){
  for(const phrase of phrases){
   for(let i=0;i<phrase.length-1;i+=2){
    const [start,key,end]=phrase.slice(i,i+3)
    const velocity=end-start<.2?.62:i===0?1:.86
    score.push({start:convert(line,start),key,end:convert(line,end),velocity})
   }
  }
 }
 return score
}

// A soft piano key. The higher partials die away first. Two slightly detuned
// strings sustain the fundamental after the felt hammer has left the strings.
function createPiano(score){
 const samples=new Map(),active=new Set()
 let output,cursor=0,previous=-1
 function sample(key){
  if(samples.has(key))return samples.get(key)
  const sr=24000,buffer=ctx.createBuffer(1,6*sr,sr),data=buffer.getChannelData(0)
  const f=hz(key)
  for(const [i,weight] of [1,.64,.36,.19,.14,.071,.024,.016,.018,.024,.018,.012].entries()){
   const n=i+1
   const freq=f*n*Math.sqrt(1+.00014*(n*n-1))
   const decay=.52+.08*i+.095*i*i+(key-49)*.012
   const length=Math.min(data.length,Math.ceil(8*sr/decay))
   for(const [spread,amount] of [[-.00062,.72],[.00077,.28]]){
    const step=2*Math.PI*freq*(1+spread)/sr
    const radius=Math.exp(-decay/sr),a=2*radius*Math.cos(step),b=radius*radius
    const phase=n*n*.63
    let x=Math.sin(phase)*amount*weight,y=Math.sin(phase+step)*amount*weight
    for(let j=0;j<length;j++){
     data[j]+=y
     const next=a*y-b*x;x=y;y=next
    }
   }
  }
  // Brief, low-passed hammer noise gives quiet keys a distinct onset.
  const balance=Math.pow(2,(55-key)/36)
  let seed=key*1451,hammer=0
  for(let j=0;j<data.length;j++){
   const t=j/sr
   if(t<.09){
    seed=seed*16807%2147483647
    hammer=.71*hammer+.29*(seed/1073741824-1)
    data[j]+=(.32*hammer+.16*Math.sin(2*Math.PI*114*t))*Math.exp(-t/.015)
   }
   data[j]*=(1-Math.exp(-t/.004))*(.055+.043*Math.exp(-t*19))*balance
  }
  samples.set(key,buffer)
  return buffer
 }
 function play(note,position,rate,shift){
  const key=note.key+shift,source=ctx.createBufferSource(),env=ctx.createGain()
  source.buffer=sample(key)
  source.connect(env).connect(output)
  const offset=Math.max(0,(position-note.start)/rate)
  const start=ctx.currentTime+Math.max(0,(note.start-position)/rate)
  const end=start+(note.end-Math.max(position,note.start))/rate
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(note.velocity,Math.min(end,start+.009))
  env.gain.setTargetAtTime(0,end,.068)
  source.start(start,offset)
  source.stop(end+.42)
  const item={source,env}
  active.add(item)
  source.onended=()=>active.delete(item)
 }
 function stop(){
  previous=-1
  for(const {source,env} of active){
   const t=ctx.currentTime
   env.gain.cancelScheduledValues(t)
   env.gain.setTargetAtTime(0,t,.005)
   source.stop(t+.03)
  }
  active.clear()
 }
 function update(position,rate,shift,level){
  if(!level){if(previous>=0)stop();return}
  if(!output){
   output=ctx.createGain()
   output.gain.value=0
   output.connect(ctx.destination)
  }
  if(previous>=0&&(position<previous-.04||position>previous+.45))stop()
  if(previous<0){
   cursor=0
   while(cursor<score.length&&score[cursor].end<=position)cursor++
  }
  previous=position
  output.gain.setTargetAtTime(level,ctx.currentTime,.012)
  while(cursor<score.length&&score[cursor].start<=position+.14*rate){
   const note=score[cursor++]
   if(note.end>position)play(note,position,rate,shift)
  }
 }
 return {update,stop}
}
