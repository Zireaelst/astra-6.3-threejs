import {Run,region} from './run'
export const mix={master:68,music:62,effects:66,ambient:52,mute:false}
export class Sound{
 context?:AudioContext
 private master!:GainNode
 private music!:GainNode
 private effects!:GainNode
 private wind!:GainNode
 private filter!:BiquadFilterNode
 private next=0
 private beat=0
 private note=0
 start(){
 if(this.context){void this.context.resume();return}
 const a=this.context=new AudioContext()
 const bus=(target:AudioNode)=>{const g=a.createGain();g.gain.value=0;g.connect(target);return g}
 this.master=bus(a.destination);this.music=bus(this.master);this.effects=bus(this.master);this.wind=bus(this.master)
 const buffer=a.createBuffer(1,a.sampleRate*5,a.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const source=a.createBufferSource();source.buffer=buffer;source.loop=true
 this.filter=a.createBiquadFilter();this.filter.Q.value=.4
 source.connect(this.filter).connect(this.wind);source.start()
 void a.resume()
 }
 private tone(freq:number,duration:number,vol:number,attack:number,bus:GainNode,end=freq){
 const a=this.context!,now=a.currentTime,s=a.createOscillator(),g=a.createGain()
 s.frequency.value=freq;s.frequency.exponentialRampToValueAtTime(end,now+duration)
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(vol,now+attack)
 g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 s.connect(g).connect(bus);s.start();s.stop(now+duration)
 }
 cue=(event:string)=>{
 if(!this.context)return
 const pitch=[587,740,880,1109,1319,1175,880,740]
 if(event==='light'||event==='pass')this.tone(pitch[this.note++%8],1.23,.085,.019,this.effects)
 else if(event==='jump')this.tone(190,.45,.067,.07,this.effects,590)
 else this.tone(event==='step'?95:144,event==='hit'?.43:.12,event==='step'?.048:.17,.009,this.effects,36)
 }
 update(r:Run,o:typeof mix,playing:boolean){
 if(!this.context)return
 const now=this.context.currentTime
 const set=(a:AudioParam,v:number)=>a.setTargetAtTime(v,now,.18)
 set(this.master.gain,o.mute?0:o.master/100)
 set(this.music.gain,o.music/100*(playing?1:.42))
 set(this.effects.gain,o.effects/100)
 set(this.wind.gain,o.ambient/100*(.19+r.speed*.018))
 const b=Math.floor(r.d/region)%3
 const f=Math.max(0,1-(region-r.d%region)/130)
 const wind=[490,960,300]
 set(this.filter.frequency,wind[b]*(1-f)+wind[(b+1)%3]*f+r.speed*11)
 if(this.next>now)return
 this.next=now+(r.zen?.84:.73-r.flow*.14)
 const j=this.beat++%32,base=146.83*2**([0,-5,-2,-7][Math.floor(j/8)]/12)
 if(j%8===0)for(const k of [.5,1,1.498,2.003]){
 this.tone(base*k,10,.105,1.4,this.music)
 this.tone(base*k*1.003,9,.041,1.6,this.music)
 }
 const melody=[0,7,12,16,14,7,9,4,7,12,19,16,14,12,7,9]
 if(j%2===0||r.flow>.7){
 const f=293.66*2**((melody[(Math.floor(j/2)+5*b)%16]+(b===1?12:0))/12)
 this.tone(f,3.6,.041+.028*r.flow,.13,this.music)
 if(b===1)this.tone(f*1.5,2.6,.026,.29,this.music)
 if(b===2&&j%4===0)this.tone(base/2,1.6,.13,.06,this.music,base*.49)
 this.tone(f*2.001,1.8,.009,.07,this.music)
 }
 }
}
