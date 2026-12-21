// Red Hare. The rider and horse share the ground contact and heading.
let mounted=false,ride=0,runClock=0,charging=false,strideClock=0,hoofBeat=0,rideBob=0,guan=false,demon=0
const mountRoot=group(scene),horseBack=group(mountRoot),neckJoint=group(horseBack,0,1.49,-.71),horseTail=group(horseBack,0,1.67,1.08),horseLegs=[]
mountRoot.visible=false
function redHare(){
 const chestnut='#a52c19',sorrel='#c34824',dark='#6d1911',mane='#301216',ink='#1c1619',leather='#40211f',trim='#e6ad54'
 let m=new Model
 // Tapered sections create a continuous barrel and tapered haunches.
 let ribs=[[-1.22,1.39,.05,.05],[-1.09,1.41,.32,.36],[-.76,1.42,.453,.529],[-.53,1.42,.456,.51],[.04,1.36,.443,.465],[.46,1.4,.412,.45],[.82,1.44,.495,.51],[1.08,1.44,.394,.412],[1.25,1.44,.09,.12]]
 function rib([z,y,w,h],u){return v(w*cos(u),y+h*sin(u),z)}
 for(let j=1;j<ribs.length;j++)for(let k=0;k<16;k++){
 let a=k*PI/8,b=a+PI/8
 let col=sin(a)<-.55?dark:sin(a)>.34?sorrel:chestnut
 m.quad(rib(ribs[j-1],a),rib(ribs[j],a),rib(ribs[j],b),rib(ribs[j-1],b),col)
 }
 for(let s of [-1,1]){
 m.ball(chestnut,s*.29,1.33,-.735,.228,.423,.341,-.22)
 m.ball(sorrel,s*.278,1.41,.779,.254,.48,.376,.19)
 // Quilted saddle blanket, gold hem and hanging scales.
 m.box('#531722',s*.445,1.527,.133,.061,.562,1.159,-.05,0,s*.06)
 for(let i=0;i<7;i++){
 let z=-.36+i*.167,y=1.44+.113*abs(i-3)/3
 m.box(i%2?ink:'#312632',s*.492,y,z,.054,.535,.16)
 m.box(trim,s*.496,y-.238,z,.059,.045,.166)
 m.stone(trim,s*.535,y+.088,z,.021,.032,.031)
 }
 m.stone('#e4a447',s*.544,1.47,.12,.035,.205,.205)
 m.stone('#912318',s*.562,1.47,.12,.034,.15,.15)
 m.stone(gold,s*.585,1.47,.12,.031,.078,.078)
 m.line(ink,v(.448*s,1.725,-.68),v(.49*s,1.333,-.96),.072)
 m.line(leather,v(.49*s,1.333,-.96),v(0,1.26,-1.189),.081)
 m.line(ink,v(.436*s,1.74,.568),v(.534*s,1.49,.79),.061)
 m.line(ink,v(.534*s,1.49,.79),v(.256*s,1.43,1.226),.056)
 for(let i=0;i<4;i++){
 let u=i/4
 m.stone(trim,s*(.54-u*.249),1.49-.06*u,.81+.44*u,.061,.058,.064)
 }
 m.line(trim,v(s*.47,1.331,-.96),v(0,1.27,-1.25),.019)
 m.ball('#ad1a15',s*.505,1.287,.81,.065,.123,.063)
 }
 m.ball(leather,0,1.814,.059,.49,.121,.5)
 for(let z of [-.389,.43]){
 m.ball(ink,0,1.89,z,.408,.192,.099)
 m.line(gold,v(-.375,1.928,z),v(.375,1.928,z),.035)
 }
 m.stone(gold,0,1.278,-1.206,.146,.175,.063)
 m.add(horseBack,gilt)
 m=new Model
 m.ball(chestnut,0,.32,-.27,.332,.71,.386,-.54)
 m.line(sorrel,v(0,.23,-.32),v(0,.945,-.587),.358,.213,12)
 m.ball(sorrel,0,.935,-.695,.245,.31,.323)
 m.ball(chestnut,0,.764,-.98,.204,.25,.434,-.53)
 m.ball('#4f211c',0,.55,-1.288,.212,.16,.2,-.4)
 for(let i=0;i<11;i++){
 let u=i/10,y=1.179-.945*u,z=-.55+.671*u
 m.line(i%3?mane:'#511816',v(0,y,z),v(0,y+.055,z+.307),.132,.081)
 m.line(mane,v(0,y+.055,z+.307),v(.042*sin(2*i),y-.152,z+.54),.088,.007)
 }
 for(let s of [-1,1]){
 m.line(chestnut,v(.129*s,1.13,-.651),v(.19*s,1.475,-.638),.089,.008)
 m.line(mane,v(.144*s,1.182,-.723),v(.185*s,1.406,-.684),.039,.01)
 m.ball(ink,.219*s,.975,-.895,.055,.051,.072)
 m.stone('#ffcb56',s*.267,.991,-.91,.016,.019,.029)
 m.ball(ink,.142*s,.6,-1.428,.047,.039,.03)
 m.line(leather,v(s*.15,1.225,-.551),v(s*.253,.805,-.708),.051)
 m.line(leather,v(s*.253,.805,-.708),v(s*.203,.55,-1.232),.033)
 m.line(trim,v(s*.242,1.04,-.89),v(0,1.074,-1.044),.036)
 m.stone(gold,s*.253,.8,-.706,.06,.091,.083)
 m.stone(trim,s*.213,.54,-1.229,.044,.074,.07)
 m.line(ink,v(s*.21,.54,-1.223),v(s*.106,.765,-1.291),.048)
 m.line('#552d21',v(s*.202,.558,-1.219),v(s*.334,.267,-.59),.018)
 m.line('#552d21',v(s*.334,.267,-.59),v(s*.363,.688,.39),.019)
 }
 m.line(trim,v(-.13,.77,-1.289),v(.13,.77,-1.289),.047)
 m.line(gold,v(0,1.128,-.967),v(0,.856,-1.21),.092,.021)
 m.stone(ruby,0,1.056,-1.084,.055,.077,.04)
 m.add(neckJoint,gilt)
 m=new Model
 for(let i=-3;i<=3;i++){
 let a=v(i*.034,.01,0),b=v(i*.054,-.29,.375),c=v(i*.044,-.77,.58),d=v(i*.059,-1.117+.051*i,.767+.085*cos(i*3))
 m.line(mane,a,b,.081,.099);m.line(i%2?mane:'#541617',b,c,.105,.071);m.line(mane,c,d,.08,.003)
 }
 m.add(horseTail,matte)
 for(let front of [true,false])for(let s of [-1,1]){
 let thigh=group(mountRoot,s*.302,1.345,front?-.747:.812),shin=group(thigh,0,-.618,0),foot=group(shin,0,-.541,0)
 m=new Model
 m.line(chestnut,v(0,0,0),v(0,-.61,0),front?.185:.217,.098,9)
 m.ball(chestnut,0,-.592,0,.125,.148,.122)
 m.add(thigh,matte)
 m=new Model
 m.line(dark,v(0,0,0),v(0,-.51,0),.098,.061,9)
 m.cyl(ink,0,-.31,0,.091,.082,.345)
 for(let y of [-.143,-.456])m.cyl(trim,0,y,0,.103,.101,.041)
 m.add(shin,gilt)
 m=new Model
 m.ball('#eaa36e',0,-.044,0,.092,.119,.082);m.cyl(ink,0,-.13,-.042,.1,.129,.139,9,1.26)
 m.add(foot,matte)
 horseLegs.push({thigh,shin,foot,s,front})
 }
}
redHare()
// Only nearby portions of the battlefield contribute to scene drawing.
function nearTerrain(){
 for(let q of atlas.tiles){
 q.mesh.visible=p.x>q.x-142&&p.x<q.x+q.w+142&&p.z>q.z-142&&p.z<q.z+q.h+142
 }
}
function terrainPiece(obj,x,z,w,h){
 atlas.tiles.push({mesh:obj,x,z,w,h})
}
const relayMounts=[-1,1].map(side=>{
 let o=mountRoot.clone(true)
 let id=horseBack.children.indexOf(neckJoint)
 let neck=o.children[0].children[id]
 o.scale.setScalar(.94);o.rotation.y=-side*1.08
 scene.add(o)
 return {o,neck,side}
})
// Relay horses retain their original geometry. Change only the player's vertex colors on deployment.
let steed21=window.mount21.get(),ride21
const dyes21=[
 ['#a52c19','#c34824','#6d1911','#301216','#531722','#511816','#541617'],
 ['#eee6d7','#fffaf2','#aa9784','#c9bfb6','#037887','#d1c8be','#bac4ca'],
 ['#282432','#42414c','#19151b','#141422','#522576','#252130','#201c29'],
 ['#d59643','#f3be69','#9b6124','#f4e1bc','#1a6745','#eed4a1','#fff2db'],
 ['#692b16','#943d21','#461715','#1e1011','#a21b14','#301912','#241414'],
 ['#757d8e','#aeb4c8','#434559','#212539','#182c54','#222c3d','#262938']
].map(row=>row.map(s=>rgb(s)))
const parts21=[]
mountRoot.traverse(obj=>{
 if(!obj.isMesh)return
 obj.geometry=obj.geometry.clone()
 const attr=obj.geometry.attributes.color,lookup=[]
 for(let i=0;i<attr.count;i++){
  const k=dyes21[0].findIndex(t=>Math.abs(t.r-attr.getX(i))+Math.abs(t.g-attr.getY(i))+Math.abs(t.b-attr.getZ(i))<1e-5)
  if(k!==-1)lookup.push(i,k)
 }
 if(lookup.length)parts21.push({attr,lookup})
})
const crest21=new Model()
for(let s of [-1,1]){
 crest21.line(gold,v(0,1.05,-1.04),v(s*.225,1.32,-.94),.059,.009)
 crest21.line(gold,v(0,1.06,-1.04),v(s*.302,1.035,-.86),.042,.01)
}
crest21.stone(ivory,0,1.1,-1.069,.057,.077,.04)
const crown21=crest21.add(neckJoint,gilt)
function prepare21(){
 steed21=window.mount21.get()
 ride21={distance:0,kos:0,saddle:false}
 crown21.visible=steed21.king
 for(const {attr,lookup} of parts21){
  for(let j=0;j<lookup.length;j+=2){
   const c=dyes21[steed21.c][lookup[j+1]]
   attr.setXYZ(lookup[j],c.r,c.g,c.b)
  }
  attr.needsUpdate=true
 }
 $('earned21').hidden=true
}
function rideKill21(){
 if(!mounted)return
 ride21.kos++
 if(steed21.has(5)&&ride21.kos%10===0){
  hp=min(heroBase.health,hp+5);smallSparks(p,'#91ffa2')
 }
}
function saddleModel21(){
 const b=new Model()
 b.ball('#b12b15',0,.03,0,.46,.15,.33)
 for(const s of [-1,1]){
  b.box('#601f0f',0,-.13,s*.31,.74,.45,.081,0,0,0)
  b.box(gold,0,-.338,s*.31,.76,.046,.098)
  b.ball('#612714',s*.347,.2,0,.121,.21,.31)
  b.ball(gold,s*.35,.33,0,.109,.09,.28)
  b.stone(gold,0,-.12,s*.37,.129,.133,.055)
 }
 return b
}
function post21(){
 const l=items[3]
 l.live=!tour18.demo
 l.x=[-12,12,0][level]*land251;l.z=[3,5,-12][level]*land251
 l.root.position.set(l.x,0,l.z)
}
function pin21(a,X,Y){
 const l=items[3]
 if(!l.live)return
 a.save();a.translate(X(l.x),Y(l.z));a.fillStyle='#3a1b06';a.strokeStyle='#ffe29e';a.lineWidth=2.4
 a.beginPath();a.arc(0,0,18,0,TAU);a.fill();a.stroke()
 a.fillStyle='#ffdf76';a.textAlign='center';a.textBaseline='middle';a.font='26px war';a.fillText('鞍',0,0);a.restore()
}

function relayHorses(){
 for(let {o,neck,side} of relayMounts){
 o.visible=town?.post===2
 if(o.visible){
 o.position.set(town.x+side*11.74*land251,0,town.z-6.21*land251)
 neck.rotation.x=.11*Math.sin(time*2+side)+.14
 }
 }
}

function horsePose(){
 mountRoot.visible=ride>.001&&hero.visible
 if(!mountRoot.visible)return
 mountRoot.position.set(p.x,jumpY-.07*(1-ride),p.z);mountRoot.rotation.y=p.dir
 mountRoot.scale.setScalar(.42+.58*ride)
 horseBack.position.y=rideBob
 horseBack.rotation.x=speed*.044*sin(strideClock+.35)
 neckJoint.rotation.x=.066*sin(time*2.7)+speed*(.087+.11*sin(strideClock))
 horseTail.rotation.x=-.59*speed+.121*sin(time*5)
 horseTail.rotation.y=.244*cos(time*4.5)
 for(let {thigh,shin,foot,s,front} of horseLegs){
 let a=strideClock+(front?0:PI*.94)+s*.77
 let lift=max(0,sin(a)),bend=front?-1:1
 let flex=speed*(.096+lift*.91)+smooth(jumpY)*.57
 thigh.rotation.x=(front?.053:-.216)+speed*cos(a)*.573-bend*flex*.41
 shin.rotation.x=(front?-.109:.414)+bend*flex
 foot.rotation.x=-thigh.rotation.x-shin.rotation.x
 let reach=.618*cos(thigh.rotation.x)+.541*cos(thigh.rotation.x+shin.rotation.x)
 thigh.position.y=lerp(1.34,reach+.192+lift*.271,speed*.77+.23)+rideBob*.22
 }
}
const oldHead=head.children.slice(),oldBlade=halberd.children[0],warriorHead=group(head),dragonArm=group(halberd)
const beardJoint=group(warriorHead,0,.042,-.21),ribbons=group(warriorHead,0,.34,.212)
const normalCape=cape.material.map,greenCape=capeTex(1),darkCape=capeTex(2)
const jade='#106949',silk='#168251',hair='#1e1519'
