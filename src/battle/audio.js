// Procedural audio
let ac,master,noise,beat=0,nextDrum=0,lastLand=0,muted=false
function unlock(){
 if(!ac){
 let C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 ac=new C;master=ac.createGain();master.gain.value=muted?0:.51;let compressor=ac.createDynamicsCompressor();master.connect(compressor);compressor.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume()
}
function note(start,end,length,gain,delay=0,noisy=0,type='sine'){
 if(!ac||muted||ac.state!=='running')return
 let t=ac.currentTime+delay,g=ac.createGain(),s=noisy?ac.createBufferSource():ac.createOscillator(),filter
 if(noisy){s.buffer=noise;filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=noisy;s.connect(filter);filter.connect(g)}else{s.type=type;s.connect(g)}
 let f=(filter||s).frequency;f.setValueAtTime(start,t);f.exponentialRampToValueAtTime(end,t+length*.78)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(gain,t+min(.03,length*.08));g.gain.exponentialRampToValueAtTime(.0001,t+length);g.connect(master);s.start(t);s.stop(t+length+.02)
}
function sfx(name){
 if(name==='swish'){note(510,5100,.22,.48,0,.6);note(1900,133,.39,.69,.069,.9);note(255,52,.36,.18,.04)}
 if(name==='hit'){note(2410,828,.28,.96,0,.47);note(124,32,.32,.75);for(let f of [1027,1971,2723])note(f,f*.77,.21,.083,.01,'','triangle')}
 if(name==='charge'){note(83,446,.57,.65);note(109,3200,.72,.67,0,1.6)}
 if(name==='boom'){note(180,24,1.4,1.15);note(3500,51,1.94,1.53,0,.46);note(141,26,1.52,.83,.16);note(867,48,1.58,1.25,.23,.68)}
 if(name==='land'&&time>lastLand+.069){lastLand=time;note(83,54,.19,.34);note(619,96,.28,.37,0,.49)}
 if(name==='win')for(let i=0;i<5;i++)note([220,277,330,440,660][i],[220,277,330,440,660][i],1.25,.27,.16*i,0,'triangle')
}
function drums(){
 if(!ac||ac.currentTime<nextDrum)return
 nextDrum=ac.currentTime+.224;beat=(beat+1)%16;
 if([1,4,7,9,12,14,15,0].includes(beat)){let heavy=beat===1||beat===9;
 note(heavy?126:164,heavy?48:76,.59,heavy?.72:.32);note(720,97,.285,.33,0,.88);note(193,108,.37,.11,.014)}
}
const keys=new Set();let jbuf=0,kbuf=0,autoClock=0,roundEnd=0,airborne=0,gate=false,broken=false,doorTime=0
function msg(t,d=1){$('message').textContent=t;notify=d}
