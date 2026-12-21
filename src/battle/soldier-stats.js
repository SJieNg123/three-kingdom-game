let level=2,mission={x:0,z:7,goal:300},GOAL=300,seconds=0,victory=false
const sunlight=sky.material
const moonlight=new T.MeshBasicMaterial({map:st,fog:false,depthWrite:false})
moonlight.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 skyRgb=diffuseColor.rgb;
 float luna=smoothstep(.66,.87,skyRgb.b);
 vec3 deep=vec3(.005,.018,.047)+skyRgb.g*vec3(.032,.11,.19)+skyRgb.b*vec3(.065,.12,.14);
 diffuseColor.rgb=mix(deep,vec3(.70,.92,1.),luna);
 `)
 wrapHorizon(shader)
}
function season(){
 let night=level===1,woods=level===0
 sky.material=night?moonlight:sunlight
 sun.color.set(night?0x98cbff:woods?0xffdd8b:0xffd399)
 hemi.color.set(night?0x97b1d4:0xffead9)
 hemi.groundColor.set(night?0x74586e:0xe1a18d)
 fill.color.set(night?0xa1d4ff:0xc3d9ff)
 fill.intensity=night?.67:1.05
 sun.intensity=night?1.83:woods?3.67:3.05
 scene.fog.color.set(night?0x1b394f:woods?0xf7b256:0xf49c6a)
 scene.fog.near=night?18:24;scene.fog.far=night?92:woods?118:128
 ground.material.color.set(night?0x8f9bbc:0xe4c8a9)
}
// All units use the spear infantry template. Roll each attribute separately on each spawn.
const SPEAR=0,SWORD=1,BOW=2,SHIELD=3,BANNER=4,THROWER=5,RIDER23=6,IRON23=7,BOLT23=8,ELITE23=9
const unitTypes=[
 {hp:1,atk:1,def:1,will:1,tint:'#fff7ec'},
 {hp:1,atk:1,def:1,will:1,tint:'#ffcbb9'},
 {hp:.75,atk:1.25,def:.75,will:1.1,tint:'#bafade'},
 {hp:1.25,atk:1,def:1.25,will:.8,tint:'#bddcff'},
 {hp:1,atk:0,def:1,will:0,tint:'#ffba76'},
 {hp:1.25,atk:1,def:1.25,will:.8,tint:'#cca78e'},
 {hp:1.25,atk:1.22,def:1,will:1.06,tint:'#ffcf95'},
 {hp:1.65,atk:1.42,def:1.72,will:.88,tint:'#d7edff'},
 {hp:.84,atk:.91,def:.8,will:.92,tint:'#92ffe8'},
 {hp:1.32,atk:1.16,def:1.18,will:1.13,tint:'#ffe28d'}
]
const rankNames=['簡單','普通','困難'],multipliers=[1,1.25,1.5]
let difficulty=1
const template={health:100,attack:5,defense:25,will:1}
const heroBase={health:100,attack:70,defense:40}
function unitStats(e,kind){
 e.generation=(e.generation||0)+1;e.loss231=false
 let type=unitTypes[kind],mult=multipliers[difficulty]
 e.mark=null;e.pickAt=0;e.kind=kind;e.exposed=0;e.contact=false;e.downFor=0;e.escaped=false;e.rockCharge=e.raising=e.buff0=e.buff1=e.buff2=e.roam=0
 if(kind===THROWER)e.size*=1.21
 e.unhorsed23=false;e.boltAway23=0;e.lane23=0;e.stage23=0;e.lock23=null;e.travel23=0;e.gap23=0;e.swing23=0
 if(kind===IRON23){e.size*=1.17;e.speed*=.69}
 if(kind===RIDER23)e.speed*=1.6
 if(kind===ELITE23){e.size*=chief23(e)?1.13:1.02;e.speed*=1.13}
 e.maxHP=template.health*mult*type.hp*rand(.8,1.2)
 e.health=e.maxHP
 e.atk=template.attack*mult*type.atk*rand(.8,1.2)
 e.def=template.defense*mult*type.def*rand(.8,1.2)
 e.will=template.will*mult*type.will
 e.guard=0;e.guardWait=rand(.1,1.05)
 e.reach=kind===SPEAR?2.8:kind===BOW?17:1.9
 e.slot=kind===SPEAR?rand(1.93,2.46):kind===BOW?rand(8.2,12.5):rand(1.13,1.71)
 e.wait=kind===BOW?rand(1.4,5.7):rand(.45,1.8)
 if(kind===RIDER23){e.reach=3.25;e.slot=2.56}
 if(kind===IRON23){e.reach=3.08;e.slot=2.04}
 if(kind===BOLT23){e.reach=19;e.slot=13;e.wait=rand(1.6,5.8)}
 if(kind===ELITE23){e.reach=2.56;e.slot=1.94}
 e.color=tone(type.tint,rand(.79,1.18))
}
function dmg(attackValue,defenseValue){return attackValue*100/(100+defenseValue)}
function heroAttack(){return heroBase.attack*(skill18(0,1)?1.08:1)*power17()*beaconAtk*(demon>0?1.30:1)*(powerTime>0?1.25:1)}
function heroDefense(){return heroBase.defense*(skill18(1,1)?1.2:1)*(exposed>0?.75:1)*(demon>0?1.30:1)*(guardTime>0?1.25:1)}
function swordModel(rare=false){
 let b=new Model
 b.cyl('#6a2522',0,-.012,0,.04,.041,.36,6)
 b.cyl(gold,0,.126,0,.156,.135,.059,6,.54)
 b.cyl(brass,0,-.202,0,.055,.073,.079,6)
 for(let s of [-1,1]){
 let root=v(s*.077,.17,0),edge=v(s*.066,.924,0),tip=v(0,1.187,0)
 for(let z of [-1,1]){
 let middle=v(0,.17,z*.043),end=v(0,.922,z*.029)
 b.quad(root,edge,end,middle,rare?s>0?'#ffbe31':'#fff8b1':s>0?'#ccd8df':'#f5f9ff')
 b.tri(edge,tip,end,rare?ivory:silver)
 }
 if(rare)b.line('#fff4a4',v(0,.105,0),v(s*.236,.238,0),.08,.015)
 }
 if(rare)b.stone('#ff5000',0,.15,0,.074,.094,.11)
 return b
}
function shieldModel(rare=false){
 let b=new Model
 for(let [r,z,c] of [[.487,0,'#965324'],[.465,-.036,'#f4bb5b'],[.422,-.07,rare?'#0866e9':'#233751'],[.182,-.107,'#ebae4b'],[.128,-.153,rare?'#8bffff':'#702710']]){
 b.cyl(c,0,0,z,r,r,.075,8,1,PI/2)
 }
 for(let i=0;i<8;i++){
 let a=i*PI/4,x=sin(a),y=cos(a)
 b.line(rare?'#94eaff':'#cd924b',v(x*.171,y*.171,-.115),v(x*.38,y*.38,-.115),i%2?.021:.045,.012,4)
 }
 if(rare)b.cyl('#1959c2',0,0,.052,.417,.417,.06,8,1,PI/2)
 return b
}
function archerModel(){
 let b=new Model
 for(let s of [-1,1]){
 let points=[v(0,0,0),v(0,.29*s,.043),v(0,.53*s,.179),v(0,.68*s,.345),v(0,.78*s,.289)]
 for(let i=0;i<4;i++)b.line(i===3?gold:'#b76925',points[i],points[i+1],.041-i*.005,.035-i*.005,5)
 b.line('#ffe4a5',points[4],v(0,0,.38),.009,.009,3)
 }
 b.cyl(gold,0,0,0,.05,.05,.15,6)
 return b
}
function arrowModel(){
 let b=new Model
 b.line('#ffb04d',v(0,-.57,0),v(0,.29,0),.023,.022,5)
 b.cyl('#fff8ce',0,.321,0,.003,.071,.19,4,.7)
 b.cyl('#ff5b1a',0,-.451,0,.023,.079,.2,4)
 return b.geo()
}
const missiles=Array.from({length:112},()=>({active:false}))
const flight=batch(arrowModel(),new T.MeshBasicMaterial({vertexColors:true}),missiles.length)
const flightLight=sprites(glowMap,missiles.length,.87,true)
let arrowSound=0
function fireArrow(e){
 let a=missiles.find(m=>!m.active)
 if(!a)return
 let dx=p.x-e.x,dz=p.z-e.z,dist=hypot(dx,dz)||1
 let u=dx/dist,w=dz/dist
 Object.assign(a,{active:true,bolt23:false,victim13:null,ally13:false,from13:null,x:e.x+u*.59,y:1.362,z:e.z+w*.59,vx:u*13,vz:w*13,life:1.58,attack:e===general?officerPower231(e):offensive(e),commander:e===general})
 if(time>arrowSound){note(2980,490,.26,.12,0,1.3);arrowSound=time+.23}
}
function projectiles(dt){
 for(let a of missiles){
 if(!a.active)continue
 a.x+=a.vx*dt;a.z+=a.vz*dt;a.life-=dt
 if(a.life<=0||gate&&!a.commander||roundEnd){a.active=false;continue}
 if(a.victim13){arrowHit13(a);continue}
 if(jumpY<a.y&&(a.x-p.x)**2+(a.z-p.z)**2<.52**2){
 a.active=false;hurtHero(a.attack*(incident14(0)&&!bout?.5:1),true,false,true)
 }
 }
}
function renderArrows(){
 let count=0
 for(let a of missiles){
 if(!a.active)continue
 put(flight,count,a.x,a.y,a.z,1,1,1,null,false,PI/2,0,atan2(-a.vx,a.vz))
 put(flightLight,count++,a.x,a.y,a.z,.48,.48,1,a.ally13?'#76eeff':a.bolt23?'#a4ff86':'#ff9521',true)
 }
 flush(flight,count);flush(flightLight,count)
}
const regalia=new Model
regalia.line('#563122',v(0,-.83,0),v(0,2.15,0),.045)
regalia.line(gold,v(0,2.04,0),v(0,2.36,0),.11,.003)
for(let s of [-1,1]){
 regalia.tri(v(0,1.98,0),v(.03,1.07,0),v(1.57,1.36,0),'#ffb536')
 regalia.tri(v(.04,1.91,.012*s),v(.07,1.13,.012*s),v(1.41,1.38,.012*s),'#ea260a')
 regalia.box('#ffda65',.43,1.47,.022*s,.31,.31,.011,0,0,.785)
}
const standards=batch(regalia.geo(),matte,COUNT,true)
let boulder=new Model;boulder.stone('#776459',0,0,0,.49,.42,.46)
boulder.stone('#988374',-.07,.13,.025,.427,.36,.38)
const stones=batch(boulder.geo(),matte,COUNT,true)
const impacts=batch(new T.RingGeometry(.929,1,48),new T.MeshBasicMaterial({transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide}),COUNT)
const warnings=batch(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0xff2409,transparent:true,opacity:.32,depthWrite:false}),COUNT)
const marks=batch(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),COUNT)
let stoneCount,flagCount
const boosts=['#ff572f','#5db4ff','#90ff5c'],rocks=Array.from({length:32},()=>({live:false}))
function clearSupport(){for(let r of rocks)r.live=false}
function bannerCry(){
 if(!ac||muted||ac.state!=='running')return
 note(1400,790,.18,.6,0,1.1)
 let o=ac.createOscillator(),t=ac.currentTime+.052
 o.type='sawtooth';o.frequency.setValueAtTime(119,t);o.frequency.linearRampToValueAtTime(193,t+.073);o.frequency.exponentialRampToValueAtTime(91,t+.37)
 for(let [hz,q,intensity] of [[740,5,.84],[1240,8,.58],[2670,12,.41]]){
 let f=ac.createBiquadFilter(),v=ac.createGain()
 f.type='bandpass';f.frequency.value=hz;f.Q.value=q
 v.gain.setValueAtTime(.01,t);v.gain.linearRampToValueAtTime(intensity,t+.07);v.gain.linearRampToValueAtTime(intensity*.76,t+.23);v.gain.exponentialRampToValueAtTime(.001,t+.39)
 o.connect(f);f.connect(v);v.connect(master)
 }
 o.start(t);o.stop(t+.4)
}
function rally(e){
 e.raising=1.6;e.callIn=rand(20,40);e.boon=~~rand(0,3)
 bannerCry()
 for(let b of enemies){
 if(b.health<=0||hypot(e.x-b.x,e.z-b.z)>10)continue
 b['buff'+e.boon]=12
 for(let i=0;i<3;i++)emit(0,b.x+rand(-.4,.4),.4,b.z+rand(-.4,.4),0,2.6,0,.76,.041,boosts[e.boon])
 }
}
const offensive=e=>e.atk*redPower*(fighting24(foe24,town)&&detachment24(e)?1.24:1)*formation23(e)*(e.buff0>0?1.25:1),resistance=e=>e.def*redDef*formation23(e)*(e.exposed>0?.75:1)*(e.buff1>0?1.25:1),paceOf=e=>e.speed*min(1.18,max(.68,redDrive))*(e.buff2>0?1.25:1)
function scout(e,dt){
 e.raising=max(0,e.raising-dt)
 if(e.callIn<=0)rally(e)
 if((e.roam-=dt)<=0||hypot(e.tx-e.x,e.tz-e.z)<1){
 e.tx=town.x+rand(-17,17);e.tz=town.z+rand(-17,17);e.roam=rand(4,9)
 }
 e.dir=atan2(e.x-e.tx,e.z-e.tz)
 let speed=e.raising?0:paceOf(e)*.81
 e.vx=-sin(e.dir)*speed;e.vz=-cos(e.dir)*speed;e.run+=dt*speed*4
}
function lob(e,dt){
 let dx=p.x-e.x,dz=p.z-e.z,d=hypot(dx,dz)||.01
 if(!e.rockCharge){
 e.dir=atan2(-dx,-dz)
 e.wait-=dt*e.will*redDrive*(incident14(2)?1.28:1)*(morale>0?.75:1)
 let drift=clamp((d-10)*.65,-.78,1)*paceOf(e)*.81
 e.vx=dx/d*drift;e.vz=dz/d*drift;e.run+=dt*abs(drift)*3.8
 if(d>22||e.wait>0)return
 e.tx=p.x;e.tz=p.z;e.rockCharge=3;e.vx=e.vz=0
 }else{
 e.vx=e.vz=0;e.rockCharge=max(0,e.rockCharge-dt)
 if(e.rockCharge<.000001){
 let r=rocks.find(r=>!r.live)
 if(r)Object.assign(r,{live:true,x:e.x,z:e.z,tx:e.tx,tz:e.tz,u:0,duration:.55+hypot(e.tx-e.x,e.tz-e.z)*.029,power:offensive(e)})
 e.rockCharge=0;e.wait=rand(2.25,5.5);note(360,63,.44,.25,0,.72)
 }
 }
}
function rockStep(dt){
 for(let r of rocks)if(r.live){
 r.u+=dt/r.duration
 if(r.u<1)continue
 r.live=false
 if(jumpY<.85&&hypot(p.x-r.tx,p.z-r.tz)<1.85)hurtHero(r.power,true,false,true)
 if(hypot(p.x-r.tx,p.z-r.tz)<6){note(111,32,.32,.52);note(900,108,.35,.34,0,1.3)}
 for(let i=0;i<12;i++)emit(i%2?0:2,r.tx,.16,r.tz,rand(-3,3),rand(1,6),rand(-3,3),.52,i%2?.085:1.28,i%2?'#af8974':'#fcd6a1')
 }
}
function supportVisual(){
 if(bout){for(let b of [stones,impacts,warnings,marks])flush(b,0);flush(standards,flagCount);return}
 let n=0,j=0,k=0
 function ring(x,z,r,color){put(impacts,n++,x,.064,z,r,r,1,color,false,-PI/2)}
 function danger(x,z,t){
 ring(x,z,1.85,'#ff5138')
 let radius=1.85*t
 put(warnings,j++,x,.048,z,radius,radius,1,null,false,-PI/2)
 }
 if(armyHere&&!gate)for(let e of enemies){
 if(e.health<=0)continue
 if(e.rockCharge)danger(e.tx,e.tz,1-e.rockCharge/3)
 if(e.raising>0)for(let r of [5,10])ring(e.x,e.z,r*(1-.065*sin(9*e.raising)),boosts[e.boon])
 let b=e.buff0?0:e.buff1?1:e.buff2?2:-1
 if(b>=0&&!obstruct17(e))put(marks,k++,e.x,e.y+2*e.size+.1*cos(time*4+e.id),e.z,.075,.156,.075,boosts[b])
 }
 for(let r of rocks)if(r.live){
 let u=r.u
 put(stones,stoneCount++,lerp(r.x,r.tx,u),.4+(1-u)*2.1+13*u*(1-u),lerp(r.z,r.tz,u),1.18,1.18,1.18,'#ffffff',false,9*u,4*u)
 danger(r.tx,r.tz,1)
 }
 flush(stones,stoneCount);flush(standards,flagCount);flush(impacts,n);flush(warnings,j);flush(marks,k)
}

