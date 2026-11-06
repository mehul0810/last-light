// Original synthesized rain, wind and distant thunder. Two bounded looping
// sources; no downloaded audio and no new AudioContext or autoplay bypass.
export function createWeatherAudio(context,output){
 const c=context,master=c.createGain();master.gain.value=0;master.connect(output);
 const noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=noise.getChannelData(0);let seed=781;
 for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296)*2-1;}
 const nodes=[],active=new Set();let closed=false,enabled=false;
 function loop(type,frequency){const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();source.buffer=noise;source.loop=true;filter.type=type;filter.frequency.value=frequency;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();nodes.push(source,filter,gain);return {source,filter,gain};}
 const rain=loop('highpass',1100),wind=loop('lowpass',220);
 function target(param,value){param.cancelScheduledValues?.(c.currentTime);if(param.setTargetAtTime)param.setTargetAtTime(value,c.currentTime,.08);else param.setValueAtTime(value,c.currentTime);}
 return {
  update(state,playing){if(closed)return;enabled=!!playing;if(enabled)target(master.gain,1);else{master.gain.cancelScheduledValues?.(c.currentTime);master.gain.setValueAtTime(0,c.currentTime);}if(!enabled)for(const e of [...active]){try{e.source.stop();}catch{}e.source.onended();}const shelter=state?.sheltered ? .22 : 1;target(rain.gain.gain,(state?.rain||0)*.075*shelter);target(wind.gain.gain,(state?.wind||0)*.12*shelter);},
  thunder(){if(closed||!enabled||active.size)return;const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime;source.buffer=noise;filter.type='lowpass';filter.frequency.value=165;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.44,t+.3);gain.gain.exponentialRampToValueAtTime(.001,t+2.7);source.connect(filter);filter.connect(gain);gain.connect(master);const event={source,filter,gain};active.add(event);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();active.delete(event);};source.start(t,0,2.8);},
  dispose(){if(closed)return;closed=true;for(const n of [rain.source,wind.source,...[...active].map(e=>e.source)]){try{n.stop();}catch{}}for(const e of active){e.source.disconnect();e.filter.disconnect();e.gain.disconnect();}active.clear();for(const n of nodes)n.disconnect();master.disconnect();}
 };
}
