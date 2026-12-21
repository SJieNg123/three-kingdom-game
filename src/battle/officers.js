// Each battle uses a single, independent officer. The base values are the spear template.
const officerTiers=[[10,20,1.25,1],[15,25,1.5,1.25],[25,35,2,1.5]]
const officerNames=[['韓烈','趙嶽','梁靖','曹烈'],['秦霜','凌雁','杜若','雲瑤']]
const weaponNames=['長矛','長劍','弓箭']
let general=null,entryTime=0,cutTime=0,morale=0,jumpY=0,jumpV=0,jumpBuffer=0,landTime=0,airSlash=0
const officerMat=armor(.85)
function officerModel(female){
 const root=group(scene),pivot=group(root),torso=group(pivot),helm=group(torso,0,.81,0),tail=group(helm,0,.428,.125),cloak=group(torso,0,.703,.21)
 const plate=female?'#a01a59':'#1459a4',edge=female?'#ffdc94':'#ebefff',skin=female?'#ffbd92':'#d99365',dark='#181627',hair='#1a1118',sash=female?'#ff5586':'#2399ee'
 let b=new Model
 b.cyl(plate,0,.399,0,.484,female?.23:.343,.72,12,.684)
 for(let i=0;i<4;i++){
 let r=(female?.264:.362)+i*(female?.051:.029)
 b.cyl(i%2?dark:plate,0,.148+i*.127,0,r+.05,r,.134,12,.73)
 b.cyl(edge,0,.092+i*.127,0,r+.022,r+.015,.021,12,.74)
 }
 b.cyl(gold,0,.018,0,.363,.379,.138,12,.783)
 b.cyl(dark,0,.019,0,.38,.393,.074,12,.775)
 b.stone(gold,0,0,-.29,.136,.114,.075)
 b.stone(gold,0,.519,-.34,.159,.187,.075)
 b.stone(plate,0,.519,-.402,.078,.12,.037)
 b.cyl(sash,0,.747,0,.321,.452,.118,10,.75)
 for(let j=0;j<10;j++){
 let ang=j*TAU/10
 for(let i=0;i<3;i++){
 let r=.388+i*.052
 b.box(i%2?plate:dark,sin(ang)*r,-.148-i*.12,cos(ang)*r*.85,r*.61,.167,.064,0,ang,0)
 b.box(edge,sin(ang)*r,-.223-i*.12,cos(ang)*r*.85,r*.61,.026,.071,0,ang,0)
 }}
 for(let s of [-1,1]){
 b.line(edge,v(.036*s,.462,-.34),v(.366*s,.69,-.222),.044)
 for(let i=0;i<3;i++){
 let r=.224+i*.016;b.cyl(plate,s*(.442+i*.032),.713-i*.08,0,r-.05,r,.125,8,1.11)
 b.cyl(edge,s*(.442+i*.032),.661-i*.08,0,r,r,.026,8,1.11)
 }
 b.stone(gold,s*.474,.765,0,.23,.131,.247)
 b.line(edge,v(s*.512,.77,0),v(.827*s,.943,.06),.122,.006)
 b.stone(plate,s*.474,.691,-.211,.126,.11,.061)
 }
 b.add(torso,officerMat)
 b=new Model
 b.ball(skin,0,.164,-.058,.218,.253,.223)
 b.ball(hair,0,.252,.026,.258,.264,.246)
 b.cyl(gold,0,.283,0,.27,.277,.062,10)
 b.stone(plate,0,.294,-.258,.068,.092,.044)
 for(let s of [-1,1]){
 b.line(hair,v(s*.024,.189,-.283),v(s*.157,.221,-.235),.017,.012)
 b.ball(dark,s*.087,.166,-.259,.044,.015,.013)
 b.line(hair,v(s*.202,.262,-.102),v(s*.221,-.106,-.119),.075,.023)
 b.ball(gold,s*.226,.047,-.057,.035,.069,.031)
 b.line(edge,v(s*.12,.285,-.166),v(s*.301,.496,.016),.056,.004)
 }
 b.box('#8a291e',0,.064,-.253,.087,.017,.017)
 if(female){
 b.ball(hair,0,.456,.094,.164,.168,.157)
 b.line(gold,v(-.24,.422,.05),v(.24,.471,.02),.023)
 }else{
 b.cyl(plate,0,.388,0,.134,.274,.192,10)
 b.cyl(gold,0,.497,0,.087,.128,.077,10)
 b.line(hair,v(0,.04,-.186),v(0,-.163,-.246),.096,.017)
 }
 b.add(helm,officerMat)
 b=new Model
 let path=female?[v(0,0,0),v(.02,.196,.236),v(.073,.136,.477),v(.158,-.245,.636),v(.27,-.54,.727)]:[v(0,0,-.121),v(0,.278,-.064),v(.024,.346,.237),v(.063,.203,.571),v(.147,-.132,.732)]
 for(let i=0;i<4;i++)b.line(female?hair:'#ddebff',path[i],path[i+1],i===0?.076:.12,i===3?.008:.12)
 b.add(tail,officerMat)
 b=new Model
 for(let s of [-1,1]){
 b.quad(v(0,0,0),v(.36*s,0,0),v(.568*s,-1.27,.419),v(0,-1.43,.453),plate)
 b.line(edge,v(.36*s,0,0),v(.568*s,-1.27,.419),.019)
 b.line(edge,v(.568*s,-1.27,.419),v(0,-1.43,.453),.028)
 }
 b.add(cloak,matte)
 const limbs=[]
 for(let s of [-1,1]){
 let leg=group(pivot,.193*s,-.01,0),knee=group(leg,0,-.491,0)
 b=new Model;b.cyl(dark,0,-.253,0,.157,.128,.51);b.add(leg,officerMat)
 b=new Model;b.cyl(plate,0,-.215,0,.14,.098,.42);b.ball(dark,0,-.414,-.056,.146,.125,.223)
 b.stone(edge,0,0,-.087,.132,.148,.112);b.cyl(gold,0,-.324,0,.116,.116,.045,8)
 b.add(knee,officerMat)
 b=new Model;b.cyl(dark,0,0,0,.107,.134,1,8);let upper=b.add(torso,officerMat)
 b=new Model;b.cyl(plate,0,0,0,.101,.132,1,8);b.cyl(edge,0,.392,0,.115,.119,.085,8)
 let lower=b.add(torso,officerMat)
 b=new Model;b.ball(dark,0,0,0,.122,.127,.123);let fist=b.add(torso,officerMat)
 limbs.push({s,leg,knee,upper,lower,fist})
 }
 b=new Model
 b.line(plate,v(0,-1.27,0),v(0,1.67,0),.046,.041)
 b.cyl(gold,0,1.469,0,.094,.077,.162,8)
 b.cyl('#f6361c',0,1.268,0,.053,.113,.317,7)
 b.cyl(ivory,0,1.878,0,.005,.103,.616,5,.62)
 b.cyl(gold,0,-1.24,0,.069,.054,.191,6)
 let weapons=[b,swordModel(),archerModel()].map(m=>m.add(torso,officerMat))
 weapons[1].scale.setScalar(1.32);weapons[2].scale.setScalar(1.27)
 root.visible=false
 return {root,pivot,torso,tail,cloak,limbs,weapons}
}
const captainModels=[officerModel(false),officerModel(true)]
let targetRing=mesh(new T.RingGeometry(.92,.959,48),new T.MeshBasicMaterial({color:0xff4b17,side:T.DoubleSide,transparent:true,opacity:.93}),scene,false)
targetRing.rotation.x=-PI/2;targetRing.visible=false
function initChampion(g,id){
 Object.assign(g,{champion:id,name:warriorNames[id],female:false,kind:id===2?BOW:id===1?SWORD:SPEAR,
 attack:0,swing:0,streak:0,cast:-1,castCD:5,hit:false,pulses:0,dark:0,slots:6,exposed:0,guardWait:2.3,wait:.91})
 return g
}
function championPose(g){
 let id=g.champion,r=rivalRig,dead=g.health<=0
 let falling=dead?smooth((3-cutTime)/2.45):g.knockTime>0?smooth(g.knockAge/.46)*smooth(g.knockTime/.29):0
 let h=g.airTime>0&&!dead?3.12*sin(PI*clamp(g.knockAge/1.15)):0
 if(r.id!==id||r.dark!==(g.dark>0)){
 r.id=id;r.dark=g.dark>0;dress(r,id,r.dark)
 }
 r.hero.visible=(!dead&&!gate)||cutTime>0
 r.hero.position.set(g.x,.27*falling+h,g.z)
 r.hero.rotation.set(1.54*falling,g.dir,0,'YXZ')
 if(g.rollTime>0&&!dead){
 let u=1-g.rollTime/.55,spin=g.rollSide*TAU*smooth(u)
 r.hero.rotation.z=spin;r.hero.position.y+=.92*(1-cos(spin))-.19*sin(PI*u)
 }else if(!dead)r.hero.rotation.x+=g.flinch*.26
 targetRing.visible=!dead&&!gate;targetRing.position.set(g.x,.043,g.z)
 animateRig(r,{scholar:id===2,ult:g.cast,attack:g.attack,streak:g.streak,swing:g.swing,walk:g.walk,speed:g.gait,
 ride:0,guardPose:g.blockPose,landTime:0,jumpY:0,running:g.gait>.85})
 if(g.dark>0&&r.hero.visible){
 for(let j=0;j<3;j++){
 let a=time*9+2.1*j
 emit(0,g.x+.59*cos(a),rand(.14,1.63),g.z+.59*sin(a),cos(a),5,sin(a),.3,.042,'#b367ff')
 }}
}
function blastPlayer(g,force){
 if(mounted&&steed21.has(8)){smallSparks(p,'#ccbaff');return}
 let d=hypot(p.x-g.x,p.z-g.z)||1
 blowX=(p.x-g.x)/d*force;blowZ=(p.z-g.z)/d*force;blown=.65;jumpV=10;stagger19(true)
}
function enemyPulse(g,i){
 let r=pulseRadius(i)
 pluck(i);gust(g,r,TAU,'song')
 if(hypot(p.x-g.x,p.z-g.z)>r||ult>=0||roundEnd||cutTime>0)return
 if(blockHit(true))return
 if(i===5){exposed=0;blastPlayer(g,20);return}
 hurtHero(officerPower231(g)*pulseScale(i),true,true)
 if(i===0)exposed=2.51
}
function rivalAI(g,dt,d,u,w){
 let id=g.champion,ranged=id===2
 g.walk+=dt*(1+g.gait*11);g.wait-=dt*g.will;g.guardWait-=dt;g.castCD-=dt
 g.dark=max(0,g.dark-dt)
 if(g.cast>=0){
 g.cast+=dt
 if(ranged){
 while(g.pulses<6&&g.cast+.000001>=(g.pulses+1)*.5)enemyPulse(g,g.pulses++)
 }else if(!g.pulses&&g.cast>=.52){
 g.pulses=1
 if(id===0){
 gust(g,12.95,TAU,'fire');sfx('boom');shake=.16
 if(d<=12.95&&hurtHero(officerPower231(g)*4.8))blastPlayer(g,12)
 }else{g.dark=20;gust(g,4.5,TAU,'dark');note(412,108,.56,.34)}
 }
 if(g.cast>=(ranged?3:1.63)){g.cast=-1;g.castCD=id===1?23:15;g.wait=.49}
 return
 }
 if(g.attack>0){
 g.attack=max(0,g.attack-dt)
 if(!g.hit&&g.attack<=g.swing*.655){
 g.hit=true
 let r=g.streak===4?6.37:5.13
 if(ranged)gust(g,windReach[g.streak],windAngle[g.streak],'wind')
 else gust(g,r,g.streak===4?TAU:PI*1.32,g.dark?'dark':'gold')
 if((ranged?inFan(g,p,g.streak):d<=r)&&jumpY<1.78)hurtHero(officerPower231(g)*(g.dark?1.3:1)*(g.streak===4?2.92:1),ranged)
 }
 if(!g.attack)g.wait=g.streak===4?1.85:.103
 return
 }
 g.dir=atan2(-u,-w)
 if(g.guard>0){g.guard=max(0,g.guard-dt);if(!g.guard)g.guardWait=rand(3,4.7)}
 else if(g.castCD<=0&&d<12.95&&!g.dark){
 g.cast=0;g.pulses=0;g.gait=0
 msg(g.name+'　'+['炎爆','魔化','空城絕響'][id],1.45)
 sfx('charge');return
 }else if(g.wait<=0&&d<(ranged?9.8:4.66)){
 g.streak=g.streak%4+1;g.attack=g.swing=g.streak===4?.62:.412;g.hit=false;g.gait=0
 sfx('swish');return
 }else if(g.guardWait<=0&&d<7.1&&g.wait>.3){
 g.guard=.94;g.slots=6;g.guardWait=4
 }
 let radial=clamp((d-(ranged?7.6:2.62))*1.32,-.76,1)
 let pace=3.65*(g.guard?.8:d>10?1.15:1),side=sin(time*1.6)*(ranged?.35:.12)
 g.gait=min(1,hypot(radial,side))
 g.x=clamp(g.x+pace*dt*(u*radial-w*side),town.x-20.5*land251,town.x+20.5*land251)
 g.z=clamp(g.z+pace*dt*(w*radial+u*side),town.z-20.5*land251,town.z+20.5*land251)
}

function poseOfficer(){
 let g=general
 rivalRig.hero.visible=false
 if(!g)return
 if(g.champion!=null){championPose(g);return}
 let model=captainModels[+g.female],{root,pivot,torso,tail,cloak,limbs,weapons}=model
 let dead=g.health<=0,fall=dead?smooth((3-cutTime)/2.45):0
 let roll=g.rollTime>0?1-g.rollTime/.55:0,tuck=sin(PI*roll),step=sin(g.walk)*g.gait
 let block=g.blockPose,hit=g.flinch,draw=g.charge,melee=g.kind!==BOW
 let swing=melee?sin(PI*clamp((draw-.20)/.53)):0,aim=melee?0:smooth(draw/.4)*(1-smooth((draw-.69)/.26))
 root.position.set(g.x,0,g.z);root.rotation.y=g.dir;root.visible=(!dead&&!gate)||cutTime>0
 targetRing.visible=!dead&&!gate;targetRing.position.set(g.x,.043,g.z)
 pivot.position.y=1.012-.092*swing-.067*abs(step)-.31*tuck-.745*fall
 pivot.rotation.set(.12*hit+fall*1.53,0,tuck?g.rollSide*TAU*roll:0)
 torso.rotation.set(.29*hit-.17*swing-.35*tuck,-.43*swing-.31*aim,.055*sin(g.walk))
 tail.rotation.x=.19*sin(time*4)+.13*g.gait
 cloak.rotation.x=-.2*g.gait+.081*sin(time*4)
 if(!dead&&g.knockTime>0){
 let f=smooth(g.knockAge/.46)*smooth(g.knockTime/.29)
 pivot.rotation.x=f*1.53;pivot.position.y=1.012-.72*f+(g.airTime>0?3.12*sin(PI*clamp(g.knockAge/1.15)):.36*sin(PI*clamp(g.knockAge/.46)))
 }
 let w=weapons[g.kind];weapons.forEach(x=>x.visible=x===w&&tuck<.45)
 for(let {s,leg,knee,upper,lower,fist} of limbs){
 leg.rotation.z=s*.21
 leg.rotation.x=.185+s*step*.54+.94*tuck+.12*swing
 knee.rotation.x=-.29-.56*max(0,s*step)-1.38*tuck
 let hand=fist.position
 hand.set(.528*s,.163+.098*s*step,-.392)
 if(!melee){
 if(s<0)hand.set(-.31+.275*aim,.325+.343*aim,-.438-.312*aim)
 else hand.set(.236,.228+.417*aim,-.244+.116*aim)
 }else if(s>0){
 hand.set(.52-.181*block-(g.kind===SWORD?.46:.077)*swing,.274+.308*block+.178*swing,-.396-.263*block-.327*swing)
 }else if(block>.01)hand.set(-.52+.251*block,.194+.277*block,-.39-.184*block)
 hand.lerp(v(s*.22,.202,-.298),tuck)
 if(melee===(s>0)){
 w.position.copy(hand)
 if(!melee)w.rotation.set(-.08,0,.42*(1-aim))
 else if(g.kind===SPEAR)w.rotation.set(.41+1.17*swing-.38*block,0,-.18+1.57*block)
 else w.rotation.set(.18+1.66*swing,.13*swing,-.44+1.86*block+.99*swing)
 }
 let shoulder=v(.446*s,.655,0),elbow=shoulder.clone().lerp(hand,.49)
 elbow.y-=.172;elbow.x+=s*.157;elbow.z+=.12
 for(let [part,a,b] of [[upper,shoulder,elbow],[lower,elbow,hand]]){
 let delta=b.clone().sub(a);part.position.copy(a).lerp(b,.5);part.scale.y=delta.length();part.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 }
}
function makeOfficer(rank,female=rand()<.5,kind=pick([SPEAR,SWORD,BOW])){
 const [lo,hi,stat,will]=officerTiers[rank],maxHP=template.health*rand(lo,hi)
 let x=p.x,z=p.z
 for(let i=0;i<30;i++){
 x=clamp(p.x+pick([-1,1])*rand(2,3.65),townX()-19*land251,townX()+19*land251)
 z=clamp(p.z+(p.z<townZ()-15*land251?1:-1)*rand(4.5,6.35),townZ()-21*land251,townZ()+19*land251)
 if(hypot(x-p.x,z-p.z)>3&&!obstacles.some(o=>hypot(x-o.x,z-o.z)<o.r+1))break
 }
 return {x,z,dir:atan2(x-p.x,z-p.z),female,kind,name:pick(officerNames[+female]),
 maxHP,health:maxHP,atk:template.attack*stat,def:template.defense*stat,will:template.will*will,
 walk:0,gait:0,flinch:0,charge:0,wait:1.16,guard:0,guardWait:.67,blockPose:0,rollTime:0,rollCD:0,rollSide:1,notice:4.5}
}
function enterOfficer(){
 general=makeOfficer(difficulty)
 general.name=town.red?.name||general.name
 general.female=['韓瑩','凌霜','甄羽','夏蘭'].includes(general.name)
 general.health=general.maxHP*max(.01,1-town.duelWear)
 if(town.champion!=null)initChampion(general,town.champion)
 let g=general
 for(let j=0;j<27;j++)emit(0,g.x,.1,g.z,rand(-1.9,1.9),rand(2,8),rand(-1.9,1.9),.86,.036,gold)
 note(119,49,.6,.62);note(220,308,1.23,.18,.048,0,'triangle')
}
function officerAI(dt){
 if(!general){
 entryTime-=dt
 if(town&&!roundEnd&&!gate&&town.duels<town.officers&&(entryTime<=0||town.fallen>=8&&town.duels===0))enterOfficer()
 return
 }
 let g=general
 if(g.health<=0||roundEnd||broken)return
 g.exposed=max(0,(g.exposed||0)-dt)
 if(officerEvade19(g,dt))return
 if(g.knockTime>0){
 g.knockTime=max(0,g.knockTime-dt);g.knockAge+=dt
 g.airTime=max(0,(g.airTime||0)-dt);let power=dt*Math.exp(-3.85*max(0,g.knockAge-.42))
 g.x=clamp(g.x+power*g.ramX,town.x-21*land251,town.x+21*land251)
 g.z=clamp(g.z+power*g.ramZ,town.z-21*land251,town.z+21*land251)
 return
 }
 let dx=p.x-g.x,dz=p.z-g.z,d=max(.01,hypot(dx,dz)),u=dx/d,w=dz/d,bow=g.kind===BOW,spear=g.kind===SPEAR
 g.flinch=max(0,g.flinch-5.4*dt)
 g.blockPose=lerp(g.blockPose,+(g.guard>0),1-Math.exp(-21*dt))
 if(g.champion!=null){rivalAI(g,dt,d,u,w);return}
 
 g.dir=atan2(-dx,-dz)
 g.guardWait-=dt;g.wait-=dt*g.will
 let reach=bow?17:spear?3.35:2.52
 if(g.guard>0){
 g.guard=max(0,g.guard-dt)
 if(!g.guard)g.guardWait=rand(2.4,4.45)
 }else if(!g.charge){
 if(!bow&&g.guardWait<=0&&d<6.3)g.guard=rand(.73,1.13)
 else if(g.wait<=0&&d<=reach)g.charge=.001
 }
 if(g.charge){
 let before=g.charge,contact=bow?.67:.48
 g.charge+=dt*g.will
 if(before<contact&&g.charge>=contact){
 if(bow)fireArrow(g)
 else if(d<=reach+.31&&jumpY<1.48){
 if(bout){gust(g,reach+.32,PI*.88,'fire');sfx('swish')}
 hurtHero(officerPower231(g))
 }
 }
 if(g.charge>(bow?.97:.8)){g.charge=0;g.wait=bout?(bow?.96:.57):bow?1.35:.82}
 }
 let pace=(bow?2.55:3.65)*(g.guard?.37:g.charge?bow?.5:0:1)
 let front=clamp((d-(bow?7.63:reach-.52))*1.4,-.82,1),side=bow?.57*sin(time*1.6):.11*sin(time*2)
 g.x=clamp(g.x+dt*pace*(u*front-w*side),townX()-20.1*land251,townX()+20.1*land251)
 g.z=clamp(g.z+dt*pace*(w*front+u*side),townZ()-21.5*land251,townZ()+19.5*land251)
 for(let o of obstacles){
 let q=g.x-o.x,r=g.z-o.z,len=hypot(q,r)||.001
 if(len<o.r){g.x=o.x+q*o.r/len;g.z=o.z+r*o.r/len}
 }
 g.gait=clamp(hypot(front,side)*pace*.25)
 g.walk+=dt*(g.gait*10+1)
 if(bout)return
 for(let e of enemies)if(e.mode===0){
 let ax=e.x-g.x,az=e.z-g.z,len=hypot(ax,az)||.01
 if(len<1.23){let k=(1.23-len)*min(1,dt*16)/len;e.x+=k*ax;e.z+=k*az}
 }
}
function dodge(g){
 g.rollCD=g.kind===BOW||g.champion===2?5:5.8-.55*difficulty;g.rollTime=.55;g.charge=0;g.wait=.44;g.guard=0;g.startX=g.x;g.startZ=g.z
 let best=-1
 for(let s of [-1,1]){
 let x=clamp(g.x+3.28*cos(g.dir)*s,townX()-20*land251,townX()+20*land251),z=clamp(g.z-3.28*sin(g.dir)*s,townZ()-21*land251,townZ()+18.8*land251)
 let score=hypot(x-g.x,z-g.z)+rand(0,.3)
 if(obstacles.some(o=>hypot(o.x-x,o.z-z)<o.r+.24))score*=.15
 if(score>best){g.endX=x;g.endZ=z;g.rollSide=-s;best=score}
 }
 for(let i=0;i<7;i++)emit(2,g.x,.14,g.z,rand(-1.2,1.2),.36,rand(-1,1),.45,1.5,'#e6c8a7')
 note(1303,175,.33,.31,0,1.4)
}
function officerHit(big,radius,m=null){
 let g=general
 if(!g||g.health<=0||roundEnd||broken||hypot(p.x-g.x,p.z-g.z)>radius||g.rollTime>0)return 0
 if(g.champion==null&&!g.knockTime&&g.kind===BOW&&g.rollCD<=0){dodge(g);return 0}
 let block=g.guard>0
 if(block)clash(g,1.64)
 hitUI(g)
 if(g.champion!=null&&block&&!big&&!m?.pierce&&!powered17()){
 let cost=scholar||guest===7?1:2,stopped=g.slots>=cost
 g.slots-=cost
 if(g.slots<=0){g.guard=0;g.guardWait=4.1}
 if(stopped)return 1
 block=false
 }
 let reduced=block&&!big&&!finale&&!powered17()
 g.health=max(0,g.health-dmg(armed19(big,m,false,!big&&bout?.counter>0)*bonus22(g,m)*(!big?counter12():1)*(m?m.power:big?4.8:finale?2.92:1)*(reduced?.23:1)*(scholar&&g.exposed>0?1.25:1),captainDefense(g)))
 if(!reduced){
 strikeFX(g,big);g.flinch=1;onContact16(m,g,true);impact17(g,m,big,block,true)
 if(g.guard){g.guard=0;g.guardWait=2.75}
 }
 if(g.health===0){
 onCaptainDeath(g)
 }
 return 1
}
