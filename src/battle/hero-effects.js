function styleGuest(){
 dress22()
 zhang.visible=guest===3;zhou.visible=guest===4
 if(zhang.visible){for(let o of oldHead)o.visible=false;luTorso.material=navy;cape.material.map=skyCape}
 if(zhou.visible){scholarHead.visible=false;cape.material.map=normalCape}
 robe.traverse(o=>{if(o.isMesh){o.userData.normal??=o.material;o.material=zhou.visible?crimson:o.userData.normal}})
 $('hud').dataset.who=playerId()
}
function skinHero(){
 let purple=demon>0
 dress(playerRig,scholar?2:guan?1:0,purple);tintBlade19()
 styleGuest()
 $('hud').classList.toggle('strategist',scholar)
 document.querySelector('#crest b').textContent=guest>=5?warriorNames[guest][0]:scholar?'葛':guan?'關':'呂'
 $('name').firstChild.nodeValue=purple?'魔關羽':warriorNames[playerId()]
 $('hud').classList.toggle('transformed',purple)
 $('fire').lastChild.nodeValue=guest>=5?battleNames22[guest-5]:scholar?'琴音':guan?'魔化':'炎爆'
 $('flash').style.background=guest>=5?palette22[guest-5]:scholar?'#bfffe0':guan?'#e5beff':'#fff6bd'
}
function demonPower(){
 demon=skill18(0,3)?28:20;wx=p.x;wz=p.z;wd=p.dir;wave=0;flash=.59;shake=.17
 skinHero();note(128,35,.82,.74);note(810,142,.62,.47,0,1.42);note(221,505,1.23,.22,.03,0,'triangle')
 for(let i=0;i<135;i++){
 let a=i*2.399,r=rand(.1,1.39)
 emit(0,p.x+sin(a)*r,.13,p.z+cos(a)*r,sin(a)*3.36,rand(3,13),cos(a)*3.36,.8,.032,i%2?'#e2b4ff':'#b53fff')
 }
}
function soulArc(){
 let a=canvas(1024,256),g=a.createLinearGradient(0,0,0,256)
 for(let [t,c] of [[0,'#14062800'],[.24,'#24043655'],[.5,'#150423e7'],[.72,'#08020c'],[.79,'#591391'],[.83,'#ac46ff'],[.865,'#fffaff'],[.894,'#d371ff'],[.92,'#5e00b7'],[1,'#33126900']])g.addColorStop(t,c)
 a.fillStyle=g;a.fillRect(0,0,1024,256)
 for(let i=0;i<51;i++){a.fillStyle=i%3?'#f0bbff99':'#360156aa';a.fillRect(rand(-50,985),rand(60,240),rand(38,228),rand(.5,3))}
 g=a.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#fff0');g.addColorStop(.18,'#fff');g.addColorStop(.82,'#fff');g.addColorStop(1,'#fff0')
 a.globalCompositeOperation='destination-in';a.fillStyle=g;a.fillRect(0,0,1024,256)
 return tex(a)
}
const shadowSlash=soulArc()
const stormRays=batch(new T.CylinderGeometry(1,1,1,4),new T.MeshBasicMaterial({color:0xf3caff}),112)
const stormGlow=batch(stormRays.geometry,new T.MeshBasicMaterial({color:0x9136ff,transparent:true,blending:T.AdditiveBlending,opacity:.58,depthWrite:false}),112)
const soulWaves=batch(new T.RingGeometry(.77,1,28),new T.MeshBasicMaterial({transparent:true,opacity:.87,depthWrite:false,side:T.DoubleSide}),COUNT+2)
const soulCores=batch(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0x230737,transparent:true,opacity:.77,depthWrite:false}),COUNT+2)
const souls=Array.from({length:COUNT+2},()=>({life:0}))
let soulId=0
function shatter(e){
 if(!demon)return
 let q=souls[soulId++%souls.length]
 Object.assign(q,{x:e.x,y:1+(e.y||0)+climbY,z:e.z,life:.43})
 for(let i=0;i<13;i++){
 let a=i*2.4
 emit(0,q.x,q.y,q.z,cos(a)*4.7,rand(-1,6.4),sin(a)*4.7,.38,.043,i%2?'#eaafff':'#9126fd')
 }
 emit(1,q.x,q.y,q.z,0,0,0,.36,3.5,'#c15bff')
}
function renderStorm(dt){
 let i=0,j=0
 for(let q of souls)if(q.life>0){
 q.life=max(0,q.life-dt)
 let age=1-q.life/.43,r=.33+age*1.11,k=sin(PI*age)*.721
 put(soulCores,j,q.x,q.y,q.z,k,k*.71,k,null)
 put(soulWaves,j++,q.x,q.y,q.z,r,r*.76,1,age<.42?'#f1c6ff':'#9628ff',true)
 }
 flush(soulCores,j);flush(soulWaves,j)
 if(demon&&hero.visible){
 let phase=Math.floor(time*17)
 for(let s=0;s<5;s++){
 let a=phase*.41+s*2.4,last
 for(let k=0;k<=10;k++){
 let u=k/10,r=.84+.201*sin(phase*9+s*10+k*13.4),t=a+u*1.88+.21*cos(phase*8+s+k*7.93)
 let point=v(p.x+r*sin(t),hero.position.y+.16+u*2.61+.12*sin(t*21),p.z+r*cos(t))
 if(last){
 let d=point.clone().sub(last)
 dummy.position.copy(point).lerp(last,.5)
 dummy.scale.set(.014,d.length(),.014);dummy.quaternion.setFromUnitVectors(up,d.normalize());dummy.updateMatrix();stormRays.setMatrixAt(i,dummy.matrix)
 dummy.scale.x=dummy.scale.z=.052;dummy.updateMatrix();stormGlow.setMatrixAt(i++,dummy.matrix)
 }
 last=point
 }
 }}
 flush(stormRays,i);flush(stormGlow,i)
}

function cloth(t,speed,atk,cape,plumes){
 let p=cape.geometry.attributes.position;
 for(let j=0;j<=26;j++)for(let i=0;i<=24;i++){
 let x=i/12-1,y=j/26,f=y*y;
 p.setXYZ(j*25+i,x*(.36+y*.48)-y*(.34+.43*y+.26*sin(t*3-y*5)+atk*.49),.8-y*(1.56+.14*cos(x*2.5))+f*(.16*sin(t*4+x*2)+.44*speed+.27*atk),.251+y*(.57+.85*speed)+.13*sin(11*x+4*y-t*3)*(.26+y)+.13*sin(y*7-t*4)*y+.23*(1-x*x)*y)
 }p.needsUpdate=true;cape.geometry.computeVertexNormals()
 for(let {o,s} of plumes){
 let p=o.geometry.attributes.position
 for(let i=0;i<=36;i++){
 let u=i/36,a=pow(u,.85),w=.012+.061*sin(PI*u)**.55
 for(let j=-1;j<=1;j++){
 p.setXYZ(i*3+1+j,s*(.2+a*(.94+.11*sin(t*2+u*6)))+j*w*cos(u*PI),.52+sin(a*2.97)*(.96-.16*speed)+.14*a*cos(t*3+u*6+s)+w*j*sin(u*PI)*-s,.07+1.33*u*u+.59*u*speed+atk*.5*u+.05*abs(j))
 }}
 p.needsUpdate=true;o.geometry.computeVertexNormals()
 }
}
const enemies=[],parts=[]
