// Orders and timed effects share the campaign clock. The duel, council,
// map and pause screens all suspend it.
let ops14=null
const titles14=['救援先鋒','護送糧車','奇襲糧倉']
const plans14=['火矢齊發','疾行軍','固守援護']
const buffs14=['火矢','疾行','援護']
const events14=['山雨驟至','援兵趕到','敵軍擂鼓']
const effects14=['敵方弓箭威力減半','我方各軍獲得補兵與糧草','敵軍步卒攻勢加快']
const running14=(i)=>ops14?.stage===i&&!ops14.result[i]
const activeBuff14=i=>!!ops14&&ops14.until[i]>warClock
const incident14=i=>ops14?.event===i&&ops14.endEvent>warClock
const ambushers14=Array.from({length:18},(_,i)=>({id:500+i,raider:true,health:0,shown:false}))
function reset14(){
 let src=camps()[0],depot=camps().find(c=>c.post===1&&c.owned),grain=camps().find(c=>c.post===1&&!c.owned)
 let length=dirDistance(src,depot)
 ops14={stage:0,result:[0,0,0],details:['','',''],deadline:65,stageAt:0,source:src,depot,grain,
 assisted:0,need:18+level*3,charge:2,until:[0,0,0],ready:0,casts:0,
 cart:{x:src.x,z:src.z,ux:(depot.x-src.x)/length,uz:(depot.z-src.z)/length,length,travel:0,hp:100,hit:0,ambush:false,trigger:rand(.46,.58)},
 campfire:{x:grain.x+pick([-1,1])*12*land251,z:grain.z-10*land251},ignite:0,burn:0,cut:0,
 track:true,autoRoute:null,deck:[0,1,2],event:-1,nextEvent:rand(20,30),endEvent:0,events:0,open:false,
 popup:'',untilPop:0,arrived:false}
 for(let a of ambushers14){a.shown=false;a.health=0}
 $('council14').hidden=true
 report('軍令傳至，速解'+src.name+'之圍',1)
}
function alert14(t,span=3.2){
 let s=ops14;s.popup=t;s.untilPop=warClock+span
}
function record14(win,detail){
 let s=ops14,i=s.stage
 if(i>2||s.result[i])return
 s.result[i]=win?1:-1;if(win&&s.result.every(v=>v>0))chest19();s.details[i]=detail;s.stageAt=warClock
 if(win)s.charge=min(3,s.charge+1)
 let word=titles14[i]+(win?'成功':'失敗')
 report(word+'，'+detail,win?2:-2);alert14(word+'　'+detail,4.5)
 if(s.autoRoute&&s.autoRoute===pin){pin=null;if(gate)planTrip();else{route=[];goalTown=null}}
 s.autoRoute=null
 if(i===1)for(let e of ambushers14){e.shown=false;e.health=0}
}
function rescue14(e){
 let s=ops14
 if(!running14(0)||town!==s.source||contested(town)||!live(blueArmy[0])||blueArmy[0].at!==town||e.raider)return
 let captain=friendly.find(q=>q.army===blueArmy[0]&&q.leader)
 if(!captain||captain.health<=0||dirDistance(captain,e)>16)return
 s.assisted++
}
function saveVanguard14(ok){
 let f=blueArmy[0]
 if(ok){
 changeSpirit(f,14);f.men=min(f.max,f.men+28)
 for(let q of friendly)if(q.army===f&&q.leader)q.health=620
 record14(true,allied22(0)+'軍恢復戰力')
 }else{
 if(live(f)){changeSpirit(f,-14);takeLoss(f,min(32,f.men))}
 record14(false,'先鋒受挫')
 }
}
function escort14(){
 let s=ops14,w=s.cart
 s.track=true;s.stage=1;s.deadline=warClock+88;s.stageAt=warClock
 w.travel=5;w.x=s.source.x+w.ux*w.travel;w.z=s.source.z+w.uz*w.travel
 report('糧車出發，護送至'+s.depot.name,1)
 alert14('糧車就緒　請靠近護送',3)
}
function finishEscort14(ok){
 if(ok){
 for(let a of blueArmy)if(live(a)){a.food=SACK;changeSpirit(a,6)}
 hp=min(100,hp+25)
 record14(true,'全軍補糧，回復體力')
 }else{
 for(let a of blueArmy)if(live(a)){a.food=max(0,a.food-18);changeSpirit(a,-6)}
 record14(false,'我軍損失糧草')
 }
}
function ambush14(){
 let w=ops14.cart
 w.ambush=true
 let size=10+level*2+difficulty*2
 for(let i=0;i<size;i++){
 let e=ambushers14[i],lane=i%2?1:-1,dx=lane*rand(4.7,9.4),side=rand(-3.6,3.6)
 unitStats(e,i%4===1?SPEAR:SWORD)
 Object.assign(e,{x:w.x+w.ux*dx+w.uz*side,z:w.z+w.uz*dx-w.ux*side,y:0,dir:atan2(w.ux*lane,w.uz*lane),
 shown:true,mode:0,charge:0,guard:0,wait:rand(.5,1.35),run:i,tilt:0,roll:0,clock:0,contact:false,exposed:0,
 vx:0,vz:0,vy:0,spin:0,twist:0,buff0:0,buff1:0,buff2:0,size:1,color:rgb('#ffad80')})
 for(let k=0;k<4;k++)emit(2,e.x,.63,e.z,rand(-2,2),1,rand(-2,2),.75,1.99,'#be997c')
 }
 report('伏兵截糧！守住糧車',-2);alert14('伏兵突襲　擊退截糧部隊',2.9);bannerCry()
}
function enemies14(){return ambushers14.reduce((n,e)=>n+Number(e.shown&&e.health>0),0)}
function cartFight14(dt,w){
 for(let e of ambushers14){
 if(!e.shown)continue
 e.clock+=dt;e.exposed=max(0,e.exposed-dt)
 if(e.mode){
 e.vy-=21*dt;e.y+=e.vy*dt;e.tilt+=e.spin*dt;e.roll+=e.twist*dt
 let x=e.x+dt*e.vx,z=e.z+dt*e.vz
 if(onField(x,z)){e.x=x;e.z=z}
 if(e.y<=0){
 e.y=0;e.tilt=PI/2;e.roll=0;e.vx=e.vz=0
 if(e.mode===1){e.mode=2;e.clock=0;if(dirDistance(e,p)<21)sfx('land')}
 if(e.health<=0&&e.clock>.64)e.shown=false
 else if(e.health>0&&e.clock>(e.downFor||.25)){e.mode=0;e.tilt=0;e.wait=.52;e.downFor=0}
 }
 continue
 }
 let t=e.id%3===0&&dirDistance(e,p)<10?p:w
 let d=dirDistance(e,t)||.001,u=(t.x-e.x)/d,z=(t.z-e.z)/d
 e.dir=atan2(-u,-z);e.wait-=dt
 let range=t===w?2.18:e.reach
 if(e.charge>0){
 let a=e.charge;e.charge+=dt*e.will*(incident14(2)?1.28:1)
 if(a<.47&&e.charge>=.47&&d<range+.5){
 if(t===p){if(jumpY<1.2)hurtHero(e.atk)}
 else{
 w.hp=max(0,w.hp-e.atk*(activeBuff14(2)?.126:.34));w.hit=.25
 if(dirDistance(w,p)<22){smallSparks(w,'#ffa32d');note(151,49,.17,.13)}
 }}
 if(e.charge>.76){e.charge=0;e.wait=rand(1.08,1.84)}
 }else if(d>range-.17){
 let v=dt*(3.42+.08*(e.id%5));e.x+=u*v;e.z+=z*v;e.run+=v*4
 }else if(e.wait<=0)e.charge=.001
 for(let a of ambushers14){
 if(a===e||!a.shown||a.mode)continue
 let dx=e.x-a.x,dz=e.z-a.z,n=hypot(dx,dz)||.001
 if(n<.93){e.x+=dx/n*(.93-n)*.4;e.z+=dz/n*(.93-n)*.4}
 }
 }
}
function drive14(dt){
 let s=ops14,w=s.cart
 if(!w.ambush&&w.travel>=w.length*w.trigger)ambush14()
 if(w.ambush)cartFight14(dt,w)
 if(w.hp<=0||s.deadline<=warClock){finishEscort14(false);return}
 w.hit=max(0,w.hit-dt)
 if(dirDistance(w,p)>15||enemies14()||contested(s.source)&&w.travel<28*land251)return
 w.travel=min(w.length-4,w.travel+dt*5.55*(activeBuff14(1)?1.25:1))
 w.x=s.source.x+w.ux*w.travel;w.z=s.source.z+w.uz*w.travel
 if(w.travel>=w.length-4&&s.depot.owned&&!s.depot.red)finishEscort14(true)
}
function raid14(){
 let s=ops14;s.track=true;s.stage=2;s.stageAt=warClock;s.deadline=warClock+125
 report('突襲'+s.grain.name+'，切斷敵軍糧道',1)
}
function finishRaid14(ok,fire=false){
 let s=ops14
 if(ok){
 s.cut=warClock+40
 for(let f of forces)if(!f.blue&&live(f)){f.food=0;f.starving=true;changeSpirit(f,-7)}
 if(fire){s.burn=warClock+12;sfx('boom');shake=.17;flash=.6}
 record14(true,'敵軍斷糧四十秒')
 }else{
 for(let f of forces)if(!f.blue&&live(f)){f.food=SACK;changeSpirit(f,6)}
 record14(false,'敵軍獲得補給')
 }
}
function surprise14(){
 let s=ops14
 let all=s.deck.filter(n=>n!==s.event)
 s.event=pick(all);s.events++;s.nextEvent=warClock+rand(36,54);s.endEvent=warClock+(s.event===1?7:18)
 if(s.event===1){
 for(let a of blueArmy)if(live(a)){a.men=min(a.max,a.men+22);a.food=SACK;changeSpirit(a,4)}
 }
 report(events14[s.event]+'，'+effects14[s.event],s.event===2?-1:1)
}
function advance14(dt){
 let s=ops14
 if(!s||roundEnd||bout)return
 if(warClock>=s.nextEvent)surprise14()
 if(running14(0)){
 let f=blueArmy[0]
 if(!live(f)||s.deadline<=warClock)saveVanguard14(false)
 else if(s.assisted>=s.need||s.source.owned&&f.at===s.source)saveVanguard14(true)
 }else if(s.stage===0&&s.source.owned&&!s.source.red&&warClock>=s.stageAt+1.8)escort14()
 else if(running14(1))drive14(dt)
 else if(s.stage===1&&warClock>=s.stageAt+4)raid14()
 else if(running14(2)){
 if(s.grain.owned){finishRaid14(true);return}
 if(s.deadline<=warClock){finishRaid14(false);return}
 let near=dirDistance(p,s.campfire)<4.5
 s.ignite=near&&(keys.has('KeyX')||automatic)&&!mounted&&jumpY===0?min(3,s.ignite+dt):max(0,s.ignite-dt*2)
 if(s.ignite>=3-1e-6)finishRaid14(true,true)
 }
 if(automatic&&running14(1)&&(!pin||pin===s.autoRoute)&&!raidAlarm&&!guide14()&&gate&&!pin){
 s.track=true
 if(!guide14()){pin=s.autoRoute=s.cart.travel>s.cart.length/2?s.depot:s.source;planTrip(pin)}
 }
 if(automatic&&s.charge&&warClock>=s.ready&&!climb&&!cutTime&&ult<0){
 if(hp<48||running14(1)&&s.cart.hp<55)cast14(2)
 else if(contested(town)&&!town.siege.defend&&town.siege.hp>520)cast14(0)
 else if(enemies14()>=6&&dirDistance(p,s.cart)<11)cast14(0)
 }
}
function driveAuto14(){
 let s=ops14,w=s.cart,dx=w.x-p.x,dz=w.z-p.z
 let e=null,best=1e3
 for(let a of ambushers14)if(a.shown&&a.health>0){
 let r=dirDistance(a,p)
 if(r<best){best=r;e=a}
 }
 if(e){
 if(best<3.46){
 if(!attack)p.dir=atan2(p.x-e.x,p.z-e.z)
 dx=dz=0
 }else{dx=e.x-p.x;dz=e.z-p.z}
 return [dx,dz,best<4.94,canCast17()&&best<9]
 }
 if(hypot(dx,dz)<2.1){dx=w.ux;dz=w.uz}
 return [dx,dz,false,false]
}
function cast14(id){
 let s=ops14
 if(!s||s.ready>warClock||!s.charge||phase!=='play'||bout||roundEnd||cutTime||climb)return false
 if(id===0){
 let landed=false,target=p
 if(contested(town)){
 let st=town.siege;target=outward(st.port,0,st.defend?st.dist:.3);if(st.defend&&!st.ram&&!st.cat)return false
 if(st.defend){for(let k of ['ram','cat'])if(st[k])hurtMachine(town,k,104)}
 else woundGate(town,330,'火矢')
 landed=true
 }else{
 for(let e of [...(gate||!armyHere?[]:enemies),...ambushers14]){
 if(e.raider&&!e.shown||e.escaped||e.health<=0||dirDistance(e,p)>14.5)continue
 hitUI(e);e.health=max(0,e.health-dmg(181,resistance(e)));landed=true
 if(!e.health)onTroopDeath(e)
 hurl(e,p,4.85);e.vy=4.8;strikeFX(e,true)
 }
 if(landed)capture()
 }
 if(!landed)return false
 s.volley={x:target.x,z:target.z,t:1.24}
 sfx('boom');shake=.16
 }else if(id===1){s.until[1]=warClock+25;note(214,492,.58,.27);note(416,782,.46,.21,.14)}
 else{
 hp=min(100,hp+25)
 if(running14(1))s.cart.hp=min(100,s.cart.hp+35)
 s.until[2]=warClock+18;note(327,331,.7,.29);note(491,493,.67,.25,.16)
 }
 s.charge--;s.casts++;s.ready=warClock+16
 report('軍師施計・'+plans14[id],1);alert14('施計成功　'+plans14[id],2.5)
 if(s.open)panel14(false)
 return true
}

function* targets14(){
 if(!gate&&armyHere)yield* enemies
 for(let e of ambushers14)if(e.shown)yield e
 if(!contested(town))for(const e of columns252)if(!e.band252.blue&&e.health>0)yield e
}
function drawRaiders14(i){
 for(let e of ambushers14){
 if(!e.shown||i>=COUNT+62||ult>=0&&obstruct17(e))continue
 let c=e.charge>.26&&e.charge<.5?rgb('#ff5826'):e.color
 let step=e.mode?0:sin(e.run)*.46
 put(shadows,i+1,e.x,.023,e.z,1.55,1.13,1,'#130c06',false,-PI/2)
 put(parts[0],i,e.x,e.y+.79,e.z,1,1,1,c,false,e.tilt,e.dir,e.roll)
 for(let j=0;j<2;j++)joint(parts[1],2*i+j,j?.141:-.141,.027,0,j?step:-step,0,j?.105:-.105,c)
 gear(e,i,c);i++
 }
 return i
}
const wagon14=(()=>{
 const root=group(scene),wheels=[],frame=new Model
 let oak='#9f592d',trim='#f1b54d',dark='#482518',cloth='#0f5283'
 for(let k=-3;k<=3;k++)frame.box(oak,k*.25,.84,0,.23,.14,2.68)
 for(let s of [-1,1]){
 frame.box(dark,s*.6,.68,-.77,.14,.17,4.1,-.045)
 for(let j=0;j<3;j++){
 frame.box(j===2?trim:oak,s*.87,1+j*.183,0,.1,.137,2.74)
 frame.box(j===2?trim:dark,0,1+j*.183,s*1.29,1.78,.137,.09)
 }
 for(let k of [-1,1]){
 frame.box(dark,.89*s,1.11,1.31*k,.13,.83,.13)
 frame.box(trim,.89*s,1.49,1.31*k,.15,.11,.15)
 let wheel=group(root,s*1.05,.601,k*.86),m=new Model
 for(let j=0;j<14;j++){
 let a=j*TAU/14
 m.box(dark,0,.53*cos(a),.53*sin(a),.18,.137,.256,a)
 m.box(trim,.097*s,.525*cos(a),.525*sin(a),.024,.041,.255,a)
 if(j%2===0)m.line(oak,v(0,0,0),v(0,.5*cos(a),.5*sin(a)),.049)
 }
 m.cyl(trim,0,0,0,.131,.131,.31,12,1,0,0,PI/2);m.add(wheel);wheels.push(wheel)
 }
 }
 for(let k=-1;k<=1;k++)for(let j of [-1,0,1]){
 let x=.41*j,y=j?1.35:1.83,z=k*.78
 frame.ball(j?'#d9aa64':'#ffda8c',x,y,z,.436,.367,.391)
 frame.cyl(oak,x,y+.31,z,.112,.104,.104,9)
 frame.cyl('#deaf71',x,y+.395,z,.18,.093,.123,9)
 }
 frame.box(cloth,0,1.18,1.39,.75,.6,.045)
 frame.box(trim,0,1.18,1.424,.324,.324,.03,0,0,PI/4)
 frame.box(cloth,0,1.18,1.45,.225,.225,.03,0,0,PI/4)
 frame.cyl(dark,.78,2.14,-1.19,.042,.06,2.67)
 frame.cyl(trim,.78,3.58,-1.19,.001,.109,.318)
 frame.add(root)
 let f=group(root,.78,3.33,-1.19),b=new Model
 b.box(cloth,.5,-.48,0,1,.96,.044)
 for(let i of [-.88,-.07])b.box(trim,.5,i,0,1,.046,.07)
 b.box(trim,.5,-.48,0,.44,.44,.072,0,0,PI/4)
 b.box(cloth,.5,-.48,0,.293,.293,.082,0,0,PI/4)
 b.add(f)
 root.visible=false
 return {root,wheels,f}
})()
const cache14=(()=>{
 let r=group(scene),m=new Model
 for(let i=-1;i<=1;i++)for(let j=0;j<2-abs(i);j++){
 let x=i*.95,y=.52+j,z=0
 m.cyl('#a95e29',x,y,z,.46,.44,1,12)
 for(let h of [-.36,.36])m.cyl('#4a3023',x,y+h,z,.47,.47,.085,12)
 m.box('#a5251a',x,y,.459,.41,.41,.045,0,0,PI/4)
 m.box(gold,x,y,.486,.22,.22,.035,0,0,PI/4)
 }
 m.add(r);r.visible=false;return r
})()
const circle14=mesh(new T.RingGeometry(.957,1,64),new T.MeshBasicMaterial({color:0xffdf61,side:T.DoubleSide,transparent:true,opacity:.84,depthWrite:false}),scene,false)
circle14.rotation.x=-PI/2;circle14.visible=false
const rain14=batch(boxG,new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false}),360)
const bolts14=batch(boxG,new T.MeshBasicMaterial(),52)
function draw14(dt){
 let s=ops14,w=s.cart,h=wagon14,tag=$('tag14'),a=0,b=0
 h.root.visible=cache14.visible=circle14.visible=false
 tag.hidden=true
 if(!bout&&running14(1)&&dirDistance(w,p)<65){
 h.root.visible=true;h.root.position.set(w.x,.013*sin(w.travel*6),w.z)
 h.root.rotation.y=atan2(-w.ux,-w.uz)
 h.root.rotation.z=w.hit*.33*sin(time*41)
 for(let r of h.wheels)r.rotation.x=-w.travel/.6
 h.f.rotation.y=-.83+.31*sin(5*time)
 circle14.position.set(w.x,.057,w.z);circle14.visible=true
 circle14.scale.setScalar(2.47+.13*sin(time*4));circle14.material.color.set(w.hit?'#ff4025':'#8beaff')
 if(w.hp<42&&dt>0)emit(2,w.x,1.61,w.z,0,1.9,.46,1.65,1.2,'#493629')
 }
 let at=s.campfire
 if(!bout&&(running14(2)||s.burn>warClock)&&dirDistance(at,p)<55){
 cache14.visible=true;cache14.position.set(at.x,0,at.z)
 circle14.visible=running14(2);circle14.position.set(at.x,.05,at.z);circle14.scale.setScalar(4.5);circle14.material.color.set('#ffb734')
 if(dt>0&&(s.ignite>0||s.burn>warClock)){
 for(let k=0;k<3;k++)emit(1,at.x+sin(time*42+k),.49,at.z+cos(time*38+k)*.44,.3,k+2,.18,.77,1.22+k*.5,k===1?'#ffe26d':'#ff5012')
 emit(2,at.x,1,at.z,1.5,3,.6,2.12,2.2,'#453531')
 }
 }
 if(!bout&&dt>0){
 if(activeBuff14(1)&&speed>.1){
 let f=cos(p.dir)*.6,g=sin(p.dir)*.6
 for(let i of [-1,1])emit(0,p.x+i*f,jumpY+.22,p.z-i*g,g*7,1.4,f*7,.32,.059,'#8fffea')
 }
 if(activeBuff14(2)){
 let t=time*4
 for(let i of [-1,1])emit(1,p.x+i*cos(t)*1.04,.66+ride+jumpY,p.z+i*sin(t)*1.04,0,1.7,0,.4,.3,'#a2ceff')
 }
 }
 if(incident14(0)&&!bout){
 for(;a<360;a++)put(rain14,a,p.x+((a*21.43+time*3)%29)-14,13-(a*3.31+time*22)%13,p.z+((a*17.33)%27)-14,.014,.51,.014,'#bfe4ff',false,0,0,.13)
 }
 flush(rain14,a)
 if(s.volley&&s.volley.t>0&&!bout){
 let t=s.volley;t.t-=dt
 for(let i=0;i<52;i++){
 let y=(t.t-.014*i)*23
 if(y<0)continue
 let x=t.x+sin(i*6.76)*i*.19-y*.41,z=t.z+cos(i*6.76)*i*.19
 put(bolts14,b++,x,y,z,.065,1.72,.065,i%2?'#fff388':'#ff852a',false,0,0,.39)
 if(y<1.7)emit(1,x,.55,z,0,.95,0,.32,2.06,'#ff742a')
 }
 }
 flush(bolts14,b)
 let o=running14(1)?w:running14(2)?at:null
 if(!o||bout||cutTime||dirDistance(p,o)>48)return
 let q=v(o.x,o===w?4.05:2.83,o.z).project(camera)
 if(q.z<0||q.z>1||abs(q.x)>.78||q.y>.66||q.y<-.51)return
 tag.hidden=false;tag.style.left=960+960*q.x+'px';tag.style.top=540-540*q.y+'px'
 tag.textContent=o===w?'糧車　'+Math.ceil(w.hp)+'%':dirDistance(p,o)>4.5?'引火點':mounted?'按 Z 下馬':'按住 X 點火　'+Math.floor(s.ignite/3*100)+'%'
}
function map14(a,X,Y){
 let s=ops14
 if(!s||s.result[s.stage])return
 let q=[s.source,s.depot,s.grain][s.stage]
 a.save();a.strokeStyle='#ffe077';a.lineWidth=4
 if(running14(1)){
 let w=s.cart
 a.setLineDash([5,6]);a.beginPath();a.moveTo(X(w.x),Y(w.z));a.lineTo(X(q.x),Y(q.z));a.stroke()
 a.setLineDash([]);a.fillStyle='#ffda55';a.fillRect(X(w.x)-8,Y(w.z)-8,16,16)
 }
 a.setLineDash([12,5]);a.beginPath();a.arc(X(q.x),Y(q.z),(q.post?32:43)+3*sin(warClock*4),0,TAU);a.stroke();a.restore()
}

function clock14(n){
 let t=Math.ceil(max(0,n))
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
function guide14(){
 let s=ops14
 if(!s||bout||!s.track||s.result[s.stage]||pin&&pin!==s.autoRoute)return null
 if(s.stage===1&&gate){
 let w=s.cart
 if(dirDistance(w,p)<6&&!enemies14())return s.depot
 if(dirDistance(w,p)<42||town===s.source||town===s.depot||!town&&abs((p.x-w.x)*w.uz-(p.z-w.z)*w.ux)<7)return w
 }
 if(s.stage===2&&town===s.grain)return s.campfire
 if(s.stage===0&&town===s.source&&!contested(town))return friendly.find(q=>q.leader&&q.army===blueArmy[0]&&q.health>0)
 return null
}
function point14(){
 let s=ops14
 if(!s||s.result[s.stage]||bout||phase!=='play')return
 let dest=[s.source,s.cart.travel>s.cart.length/2?s.depot:s.source,s.grain][s.stage]
 if(s.track&&(s.autoRoute&&pin===s.autoRoute||guide14()||!pin&&town===dest)){
 s.track=false;s.arrived=false
 if(pin===s.autoRoute){pin=null;if(gate)planTrip();else{goalTown=null;route=[]}}
 s.autoRoute=null;alert14('已恢復主戰場指引');return
 }
 s.track=true;s.arrived=true;pin=dest===town?null:dest;s.autoRoute=pin
 if(pin||gate)planTrip(pin);else{goalTown=null;route=[]}
 alert14('追蹤軍令　'+titles14[s.stage])
}
function hud14(){
 let s=ops14
 if(!s||bout)return
 let i=s.stage,w=s.cart,done=s.result[i],msg='',bar=0,remain=s.deadline-warClock
 if(done){
 bar=done===1?1:0;msg=i===0&&!s.source.owned?'拿下'+s.source.name+'後，護送糧車出城':s.details[i]
 }else if(!i){
 bar=clamp(s.assisted/s.need)
 msg=blueArmy[0].at!==s.source?'以 Tab 調'+allied22(0)+'軍回'+s.source.name+'會合':contested(s.source)?'攻破'+s.source.name+'城門，與'+allied22(0)+'軍會合':'在'+allied22(0)+'身邊擊破敵兵　'+min(s.need,s.assisted)+' / '+s.need
 }else if(i===1){
 bar=w.hp/100
 msg=(enemies14()?'擊退伏兵 '+enemies14()+' 人':dirDistance(p,w)>15?'靠近糧車　'+Math.round(dirDistance(p,w))+' 步':w.travel>=w.length-4?'奪回'+s.depot.name:'護送至'+s.depot.name)+'　耐久 '+Math.ceil(w.hp)+'%'
 }else{
 bar=s.ignite/3;msg=town===s.grain?'下馬進入金圈，按住 X 三秒點火':'奪取'+s.grain.name+'或前往金圈點火'
 }
 $('title14').textContent=titles14[i]
 $('stock14').textContent='×'+s.charge
 $('count14').textContent=done?done>0?'成功':'失敗':clock14(remain)
 $('count14').style.color=done?done>0?'#98e3ff':'#ff856b':remain<16?'#ff8054':'#ffedb9'
 $('go14').disabled=!!done
 $('go14').classList.toggle('on14',!!(!done&&s.track&&(guide14()||s.autoRoute&&pin===s.autoRoute||!pin&&i===0&&town===s.source)))
 $('hint14').textContent=msg
 $('meter14').style.transform='scaleX('+bar+')'
 let t=[]
 if(incident14(s.event))t.push(events14[s.event]+'　'+effects14[s.event])
 if(s.cut>warClock)t.push('敵軍斷糧 '+Math.ceil(s.cut-warClock)+' 秒')
 for(let j=1;j<3;j++)if(activeBuff14(j))t.push(buffs14[j]+' '+Math.ceil(s.until[j]-warClock)+' 秒')
 if(t.length>1)t=[t[Math.floor(warClock/2.5)%t.length]]
 $('event14').textContent=warClock<s.untilPop?s.popup:t.length?t[0]:s.ready>warClock?'計策冷卻　'+Math.ceil(s.ready-warClock)+' 秒':'按 C 查看軍令與計策'
 let next=guide14()
 if(next&&i===1&&gate){
 $('mission').textContent=enemies14()?'擊退截糧伏兵':'護送至'+s.depot.name
 $('siegeBars').style.display='none'
 }
 if(next&&!contested(town)){
 $('waypoint').hidden=dirDistance(next,p)<5||!!enemies14()
 $('waypoint').firstElementChild.style.transform='rotate('+(atan2(next.x-p.x,p.z-next.z)+follow.view)+'rad)'
 $('dest').textContent=i===1?next===w?'糧車':s.depot.name:i===2?'引火點':allied22(0)
 }
}
function panel14(open){
 let s=ops14
 if(!s||open&&(phase!=='play'||bout||cutTime||climb||mapOpen||roundEnd))return
 s.open=open;release16();keys.clear();jbuf=kbuf=jumpBuffer=0;last=performance.now()
 $('council14').hidden=!open
 if(!open){document.activeElement?.blur();if(phase==='play')unlock();hud14();return}
 if(ac)ac.suspend()
 $('region14').textContent=mission.name+'　・　'+warTime(warClock)
 let desc=[
 '攻破'+s.source.name+'城門，在先鋒附近合力擊破 '+s.need+' 名敵兵。成功後補充先鋒兵力及士氣。',
 '攻下首城後，跟隨糧車前往'+s.depot.name+'。沿途擊退伏兵，為全軍補足糧草。',
 '奪取'+s.grain.name+'，或下馬站入金圈，按住 X 三秒放火。敵軍將斷糧 40 秒。']
 $('chain14').innerHTML=titles14.map((t,j)=>{
 let now=running14(j),r=s.result[j]
 return '<article class="'+(now?'now14':'')+'"><em>'+(r?r>0?'已達成':'未達成':now?clock14(s.deadline-warClock):'待命')+'</em><strong>'+['壹','貳','參'][j]+'　'+t+'</strong><p>'+(r?s.details[j]:desc[j])+'</p></article>'
 }).join('')
 $('token14').textContent='令符　'+s.charge+' / 3'
 $('status14').textContent=!s.charge?'令符不足':s.ready>warClock?'計策冷卻中，尚餘 '+Math.ceil(s.ready-warClock)+' 秒':'按 1、2、3 施計，冷卻時間 16 秒'
 for(let b of $('plans14').children)b.disabled=!s.charge||s.ready>warClock
}
function choose14(i){
 if(ops14.open&&ops14.charge&&ops14.ready<=warClock&&!cast14(i))$('status14').textContent='附近沒有可射擊的目標，令符已保留'
}
$('open14').onclick=()=>panel14(true)
$('exit14').onclick=()=>panel14(false)
$('go14').onclick=point14
Array.from($('plans14').children).forEach((b,i)=>b.onclick=()=>choose14(i))

