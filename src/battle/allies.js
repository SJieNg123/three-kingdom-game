function joinCompany(f){
 if(!town||!live(f)||!f.blue||friendly.some(s=>s.army===f&&s.sector===town))return
 let center=blueArmy.indexOf(f),pos=center===0?0:center===1?-5:5
 f.anchor13=null
 for(let i=0;i<SQUAD;i++){
 let s=friendsPool[center*SQUAD+i],side=i%2?-1:1
 Object.assign(s,{army:f,sector:town,x:town.x+pos+(i?side*(2.98+Math.floor((i-1)/4)*1.71):-2.65),
 z:town.z+(town.isHome?8:5.7)+(i%4<2?-.55:2.1)+rand(-.6,.6),y:0,dir:0,run:0,charge:0,wait:rand(.12,.69),
 kind:roles13[i],tx13:null,tz13:null,rush13:0,size:i?1:1.25,mode:0,guard:0,leader:!i,health:i?94:620,respawn:0,think:0,aim:null,tilt:0,roll:0,rockCharge:0})
 if(!contested(town)){
 let a=lineOrigin13(f,town,onStation(town).indexOf(f),onStation(town).length)
 a.sin=sin(a.yaw);a.cos=cos(a.yaw);position13(s,f);s.x=s.tx13;s.z=s.tz13;s.dir=a.yaw
 }
 friendly.push(s)
 }
}
function syncFriends(){
 friendly.length=0
 if(town)for(let f of onStation(town))joinCompany(f)
 for(let e of enemies){e.mark=null;e.pickAt=0}
}
function soldierTarget(e){
 if(!friendly.length||e.id%4===0||(e.kind===BOW||e.kind===BOLT23)&&e.id%2===0)return p
 if(e.mark&&(!activeFriend(e.mark)||e.mark.sector!==town))e.mark=null
 if(e.pickAt>time)return e.mark||p
 e.pickAt=time+rand(.3,.65)
 let best=(e.x-p.x)**2+(e.z-p.z)**2
 best*=e.id%3===0?2.2:.88
 let target=null
 for(let s of friendly)if(activeFriend(s)){
 let d=(s.x-e.x)**2+(s.z-e.z)**2
 if(beats13(e.kind,s.kind))d*=.59
 if(s.leader&&town.red?.spirit>=60)d*=.66
 if(d<best){target=s;best=d}
 }
 e.mark=target
 return target||p
}
function activeFriend(s){return s.army.at===town&&s.sector===town&&s.health>0&&live(s.army)&&s.slot<s.army.men}
function smallSparks(o,color){
 for(let i=0;i<4;i++)emit(0,o.x,1.25,o.z,rand(-3,3),rand(.8,4),rand(-3,3),.22,.028,color)
}
function hurtFriend(s,value,e=null){
 if(!activeFriend(s))return
 if(e&&town?.red){
 value*=matchup13(e.kind,s.kind)*bonus13(town.red,e.kind)*(s.army.form===1?.73:1)
 if(s.guard&&e.kind!==SPEAR&&!(s.army.spirit<40&&e.kind>=RIDER23)){value*=.28;clash(s,1.14)}
 }
 s.health-=value/guard231(s.army)
 smallSparks(s,'#70ceff')
 if(s.health<=0){
 let f=s.army
 takeLoss(f,s.leader?20:1)
 if(s.leader){changeSpirit(f,-18);news231('折旗',f.name+'負傷退陣，士氣 −18',-1)}
 s.respawn=(s.leader?15:3)*(f.starving?3:!f.inSupply?1.8:1)
 }
}
function allyStrike(s,e,arrow=false){
 if(!e||e.health<=0||!arrow&&dirDistance(s,e)>3.55||e===general&&cutTime>0)return
 if(e===general&&e.rollTime>0)return
 let block=e.guard>0&&s.kind!==SPEAR&&(e.kind!==IRON23||front23(e,s))
 let hit=bonus13(s.army,s.kind)*(e===general?1:matchup13(s.kind,e.kind))*signal(town,true)*supplyPower(s.army)*(s.leader?107:38)*moralePower231(s.army)*(block?.23:1)
 smallSparks(e,block?'#87e0ff':'#ffbc62')
 if(e===general){
 e.health=max(e.champion!=null?1:0,e.health-dmg(hit*.61,captainDefense(e)))
 if(e.health<=0)onCaptainDeath(e,true)
 return
 }
 e.health-=dmg(hit,resistance(e))
 if(e.health<=0){
 fallen231(e);rescue14(e);dealFallen(town,1);aidKills++
 hurl(e,s,2.8);e.vy=3.66
 }else if(s.leader&&!block&&e.mode===0){hurl(e,s,3);e.vy=3.85;e.downFor=.28}
}
function friendsStep(dt){
 if(!town||roundEnd)return
 let red=town.red
 redDrive=red?strength(red):1
 redDef=guard231(red)
 redPower=moralePower231(red)*signal(town,false)*supplyPower(red)
 leaders13(dt,town)
 for(let s of friendly){
 let f=s.army
 if(!live(f)||f.at!==town||s.slot>=f.men)continue
 if(s.health<=0){
 if((s.respawn-=dt)>0)continue
 s.health=s.leader?620:94;s.x=town.x+rand(-6,6);s.z=town.z+18;s.charge=0;s.aim=null
 }
 const ox=s.x,oz=s.z;station13(s,dt)
 if(!town.post)collide252(town,s,ox,oz,.4,true)
 }
 for(let i=0;i<friendly.length;i++){
 let a=friendly[i];if(!activeFriend(a))continue
 for(let j=i+1;j<friendly.length;j++){
 let b=friendly[j];if(!activeFriend(b))continue
 let x=b.x-a.x,z=b.z-a.z,d=x*x+z*z
 if(d<1&&d>.0001){let k=(1/sqrt(d)-1)*.39;a.x-=k*x;b.x+=k*x;a.z-=k*z;b.z+=k*z}
 }
 }
}
const livery=(()=>{
 let b=new Model
 b.cyl('#127fee',0,.057,0,.234,.339,.38,8,.89)
 b.cyl('#94edff',0,-.098,0,.33,.345,.041,8,.89)
 b.box('#087ccc',0,.51,.22,.51,.22,.086)
 b.box('#9be9ff',0,.55,.267,.45,.046,.015)
 b.line('#5acaff',v(0,1.04,0),v(.051,1.22,.22),.095,.051)
 b.line('#1885ef',v(.05,1.22,.22),v(.08,1,.51),.083,.026)
 for(let s of [-1,1])b.cyl('#157ae1',.31*s,.566,0,.139,.193,.14,7)
 return batch(b.geo(),matte,FRIENDS)
})()
const commandFlags=(()=>{
 let b=new Model
 b.cyl(wood,-.29,.87,.31,.022,.031,2.15,6)
 b.cyl(gold,-.29,2,.31,.001,.071,.21,5)
 b.box('#0764c2',-.62,1.47,.31,.624,.84,.058)
 for(let h of [1.082,1.863])b.box(gold,-.62,h,.31,.65,.053,.066)
 b.box('#cbf6ff',-.62,1.48,.31,.328,.328,.069,0,0,.785)
 b.box('#194081',-.62,1.48,.31,.187,.187,.073,0,0,.785)
 return batch(b.geo(),matte,8)
})()
const blueDots=batch(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0x6fecff}),FRIENDS)
const unitTags=Array.from({length:4},()=>{let el=document.createElement('span');el.className='friendlyTag';$('hud').appendChild(el);return el})
function drawFriends(i){
 let j=0,k=0
 for(let tag of unitTags)tag.hidden=true
 function show(s,x,z,dir,run,charge,leader,f,far=false){
 let dx=x-p.x,dz=z-p.z,hx=camera.position.x-p.x,hz=camera.position.z-p.z
 let along=(hx*dx+hz*dz)/max(.1,hypot(hx,hz)),side=abs(hz*dx-hx*dz)/max(.1,hypot(hx,hz))
 if(ult>=0&&obstruct17({x,z}))return
 if(lift13<.28&&(along>.5&&along<hypot(hx,hz)+1&&side<1.64||side>19-along||along>11)||j>=FRIENDS)return
 let sz=leader?1.22:.96,c=charging13(f)?allySteel:leader?allySteel:allyBlue,step=.47*sin(run),swing=sin(clamp((charge-.15)/.5)*PI)
 put(shadows,i+1,x,.016,z,1.57*sz,1.22*sz,1,'#101523',false,-PI/2)
 put(parts[0],i,x,(.79-.25*step*step)*sz,z,sz,sz,sz,c,false,-.19*swing,dir,0)
 joint(livery,j,0,0,0,0,0,0,rgb('#ffffff'))
 if(leader){
 joint(commandFlags,k++,0,0,0,0,.24*sin(time*4),0,rgb('#ffffff'))
 let tag=unitTags[blueArmy.indexOf(f)],q=v(x,3.41,z).project(camera)
 if(!far&&q.z>0&&q.z<1&&abs(q.x)<.61&&q.y<.58&&q.y>-.46&&!cutTime&&ult<0){
 tag.hidden=false;tag.style.left=960+q.x*960+'px';tag.style.top=510-q.y*540+'px';tag.textContent=f.name+(charging13(f)?'・衝鋒':routing13(f)?'・潰逃':grouping13(f)?'・集結':'')
 }}
 for(let h=0;h<2;h++)joint(parts[1],2*i+h,h?.141:-.141,.027,0,h?step:-step,0,h?.105:-.105,c)
 gear(s,i,c)
 put(blueDots,j++,x,leader?2.76:2.08,z,.082,.12,.082,null)
 i++
 }
 for(let s of friendly)if(activeFriend(s))show(s,s.x,s.z,s.dir,s.run,s.charge,s.leader,s.army)
 for(let f of blueArmy)if(live(f)&&f.goal&&dirDistance(f,p)<36){
 for(let n=0;n<min(9,f.men);n++){
 let [u,w]=slots13[f.form][n]
 let x=f.x+cos(f.dir)*u+sin(f.dir)*w,z=f.z-sin(f.dir)*u+cos(f.dir)*w
 show({kind:roles13[n],id:n,charge:0,run:time*12+n},x,z,f.dir,time*12+n,0,n===1,f,true)
 }}
 drawGuard15(show)
 flush(livery,j);flush(blueDots,j);flush(commandFlags,k)
 return i
}

const warTime=n=>String(Math.floor(n/60)).padStart(2,'0')+' : '+String(Math.floor(n%60)).padStart(2,'0')
