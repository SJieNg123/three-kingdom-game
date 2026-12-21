function guanModel(){
 let b=new Model
 b.ball('#b8492b',0,.141,-.05,.229,.284,.224);b.ball(hair,0,.155,.063,.254,.29,.232)
 b.cyl(jade,0,.385,.015,.206,.282,.267,12)
 b.ball(silk,0,.5,.064,.204,.111,.208,-.27)
 b.cyl(silk,0,.321,0,.283,.29,.096,12,1,0,0,.12)
 b.cyl('#075238',0,.388,0,.26,.288,.076,12,1,0,0,-.16)
 b.cyl(gold,0,.277,0,.29,.294,.021,12,.989)
 b.stone(gold,0,.334,-.283,.099,.109,.047);b.stone('#239a79',0,.336,-.321,.072,.073,.032)
 b.stone('#ca5830',0,.113,-.275,.056,.09,.048)
 for(let s of [-1,1]){
 b.line(black,v(.022*s,.189,-.278),v(.185*s,.237,-.21),.024,.033)
 b.line(black,v(.181*s,.237,-.21),v(.226*s,.239,-.177),.03,.002)
 b.ball('#ffe0af',s*.095,.151,-.256,.063,.014,.012,0,.38*s,.18*s)
 b.ball(black,s*.076,.148,-.269,.019,.016,.012)
 b.line(hair,v(.004*s,.052,-.278),v(.164*s,.006,-.248),.023,.047)
 b.line(hair,v(.164*s,.006,-.248),v(.23*s,-.312,-.355),.047,.005)
 b.line(hair,v(.188*s,.129,-.13),v(.145*s,-.239,-.263),.074,.066)
 b.ball('#b84e2c',s*.217,.085,-.009,.053,.077,.045)
 }
 b.add(warriorHead,gilt)
 b=new Model
 for(let j=-5;j<=5;j++){
 let t=j/5,c=j%2?'#19141a':'#2c2023'
 b.line(c,v(t*.151,0,-.01*cos(j)),v(t*.195,-.313,-.175-.023*cos(j)),.061,.065)
 b.line(c,v(t*.195,-.313,-.175-.023*cos(j)),v(t*.151,-.654+abs(t)*.132,-.203-.018*cos(j)),.066,.039)
 b.line(c,v(t*.151,-.654+abs(t)*.132,-.203-.018*cos(j)),v(t*.111,-.888+abs(t)*.202,-.329-.027*cos(j)),.043,.003)
 }
 b.add(beardJoint,matte)
 b=new Model
 for(let s of [-1,1]){
 for(let i=0;i<10;i++){
 function thread(j,k){let u=j/10;return v(s*(.04+.61*u+.11*sin(u*4))+.055*k,.06+.16*sin(u*7)-.37*u+k*.024,.103*j)}
 b.quad(thread(i,-1),thread(i,1),thread(i+1,1),thread(i+1,-1),i%2?jade:silk)
 b.line(gold,thread(i,1),thread(i+1,1),.009)
 }}
 b.add(ribbons,gilt)
 b=new Model
 b.line('#153a31',v(-1.74,0,0),v(1.717,0,0),.054,.061,10)
 for(let j=-8;j<8;j++)b.line(j%3?brass:gold,v(j*.194,0,0),v(j*.194+.051,0,0),.066)
 b.line(gold,v(-1.69,0,0),v(-2.04,0,0),.103,.002)
 let spine=[[1.63,.05],[1.84,.22],[1.99,.477],[2.04,.247],[2.48,.29],[2.86,.465],[3.09,.696],[3.01,.341],[2.895,.08],[2.65,-.179],[2.29,-.31],[1.98,-.331],[1.74,-.22],[1.61,-.055]]
 for(let s of [-1,1]){
 let mid=v(2.197,.071,.104*s)
 for(let i=0;i<spine.length;i++){
 let [x,y]=spine[i],[u,w]=spine[(i+1)%spine.length],a=v(x,y,0),z=v(u,w,0)
 b.tri(a,z,mid,i<6?'#476664':i<12?'#c4dde2':'#396959')
 let l=a.clone().lerp(mid,.23),r=z.clone().lerp(mid,.23)
 l.z+=.007*s;r.z+=.007*s
 b.quad(a,l,r,z,i<6?gold:ivory)
 }
 b.line(gold,v(1.784,.009,.074*s),v(2.08,.13,.11*s),.041,.021)
 b.line(gold,v(2.08,.13,.11*s),v(2.42,.09,.096*s),.023,.003)
 }
 b.stone(gold,1.701,.018,0,.24,.185,.15)
 for(let s of [-1,1])b.stone(jade,1.757,.045,.135*s,.082,.064,.042)
 b.add(dragonArm,gilt)
}
guanModel()
const silkNormal=gilt.clone(),silkDark=gilt.clone()
silkNormal.color.set('#96f6c6');silkDark.color.set('#c190ff');silkDark.emissive.set('#21083b')
const luTorso=body.children.find(o=>o.isMesh&&o!==cape)
let scholar=false,running=false,blocking=false,guardLeft=0,guardBroken=false,runLocked=false,guardPose=0,guardGlow=0
let qinTail=0,songIndex=0,exposed=0,blown=0,blowX=0,blowZ=0
let guest=0
const playerId=()=>guest||id17()
const warriorNames=['呂布','關羽','諸葛亮','張遼','周瑜','趙雲','張飛','黃忠']
const scholarHead=group(head),robe=group(body),fan=group(halberd),qin=group(hero)
const inkBlue='#202b41',ivorySilk='#fff2cb',aqua='#157f78'
function scholarlyAttire(){
 let m=new Model
 m.ball('#e8a375',0,.159,-.056,.213,.261,.221)
 m.ball(hair,0,.197,.083,.235,.247,.206)
 m.cyl(inkBlue,0,.429,.013,.213,.273,.386,10,.941)
 m.cyl('#293f54',0,.328,.013,.271,.288,.094,12,.991)
 for(let y of [.287,.385,.617])m.cyl(gold,0,y,.013,y>.4?.219:.283,y>.4?.221:.284,.017)
 for(let i=-2;i<=2;i++)m.line('#58778a',v(i*.067,.375,-.2),v(i*.057,.608,-.171),.015)
 m.stone(gold,0,.336,-.273,.066,.076,.035);m.stone('#32baa1',0,.339,-.298,.051,.059,.027)
 for(let s of [-1,1]){
 m.line(hair,v(.025*s,.2,-.271),v(.163*s,.227,-.208),.013,.021)
 m.ball(black,s*.089,.167,-.251,.047,.015,.012,0,s*.37,.14*s)
 m.line(hair,v(0,.064,-.272),v(.117*s,.031,-.261),.021,.021)
 m.line(hair,v(.117*s,.031,-.261),v(.159*s,-.117,-.258),.023,.003)
 m.line(inkBlue,v(s*.08,.34,.249),v(s*.24,-.17,.42),.056,.039)
 m.line(inkBlue,v(s*.24,-.17,.42),v(s*.39,-.41,.58),.038,.007)
 }
 m.line(hair,v(0,-.042,-.177),v(0,-.257,-.271),.107,.065)
 m.line(hair,v(0,-.257,-.271),v(.035,-.562,-.391),.071,.002)
 m.add(scholarHead,matte)
 m=new Model
 m.cyl(ivorySilk,0,.44,0,.53,.341,.796,14,.707)
 m.cyl('#d6e5df',0,-.384,0,.415,.657,.82,14,.774)
 for(let s of [-1,1]){
 m.line(inkBlue,v(.356*s,.81,-.253),v(-.216*s,.069,-.287),.068,.068,6)
 m.line(gold,v(.304*s,.81,-.295),v(-.251*s,.069,-.33),.009)
 m.ball(inkBlue,.529*s,.749,0,.245,.183,.287)
 for(let i=0;i<3;i++)m.ball(i===1?gold:ivorySilk,.56*s,.706-i*.075,0,.25,.089,.304)
 }
 m.cyl(inkBlue,0,.036,0,.409,.452,.175,14,.84)
 m.cyl(aqua,0,.034,0,.451,.455,.051,14,.84)
 m.stone(gold,0,.029,-.379,.142,.121,.056)
 m.cyl(aqua,0,-.731,0,.65,.666,.074,14,.775)
 m.cyl(brass,0,-.782,0,.666,.668,.035,14,.775)
 m.add(robe,matte)
 m=new Model
 m.line('#4c231d',v(-.22,0,0),v(.49,0,0),.037,.059)
 m.line(gold,v(.16,0,0),v(.46,0,0),.071,.061)
 for(let i=-5;i<=5;i++){
 let a=i*.118,l=1.23-.012*i*i
 let axis=v(cos(a),sin(a),0),perp=v(-sin(a),cos(a),0)
 let point=(t,w,z)=>v(.192,0,i*.007+z).addScaledVector(axis,t*l).addScaledVector(perp,w)
 for(let s of [-1,1])for(let j=0;j<9;j++){
 let t=j/9,u=(j+1)/9
 let plume=(f)=>point(f,s*.098*sin(f*PI)**.64,.036*f)
 m.quad(point(t,0,.042*t),plume(t),plume(u),point(u,0,.042*u),j<2?aqua:j===2?gold:i%2?'#f5f8ed':'#c6e2dd')
 }
 m.line('#b5a685',point(.078,0,.009),point(.975,0,.057),.011,.004)
 }
 m.stone(aqua,.29,0,.074,.122,.099,.055);m.add(fan,matte)
 m=new Model
 m.box('#421b18',0,0,0,2.07,.139,.488)
 m.box('#7d3127',0,.072,0,2.06,.043,.46)
 for(let s of [-1,1]){
 m.box(inkBlue,s*1.03,.013,0,.112,.187,.504)
 m.box(gold,s*.912,.1,0,.033,.069,.43)
 m.box('#492018',s*.742,-.215,0,.087,.401,.361)
 m.box(gold,s*.742,-.391,0,.107,.023,.391)
 }
 for(let i=-3;i<=3;i++)m.line('#fff0bd',v(-.93,.143,i*.053),v(.93,.143,i*.053),.006)
 for(let i=-6;i<=6;i++)m.stone(ivory,i*.127,.104,-.203,.014,.011,.014)
 m.add(qin,gilt)
}
scholarlyAttire()
const skyCape=capeTex(3)
function rigCopy(){
 const root=hero.clone(true),lookup=new Map()
 function mapNodes(a,b){
 lookup.set(a,b)
 for(let i=0;i<a.children.length;i++)mapNodes(a.children[i],b.children[i])
 }
 mapNodes(hero,root)
 const of=o=>lookup.get(o)
 const copy={hero:root,body:of(body),head:of(head),halberd:of(halberd),tassel:of(tassel),cape:of(cape),beardJoint:of(beardJoint),ribbons:of(ribbons),
 arms:arms.map(({s,arm,elbow})=>({s,arm:of(arm),elbow:of(elbow)})),
 legs:legs.map(({s,leg,knee})=>({s,leg:of(leg),knee:of(knee)})),
 plumes:plumes.map(({o,s})=>({s,o:of(o)})),fan:of(fan),qin:of(qin),robe:of(robe),
 oldHead:oldHead.map(of),oldBlade:of(oldBlade),dragonArm:of(dragonArm),warriorHead:of(warriorHead),scholarHead:of(scholarHead),luTorso:of(luTorso)}
 for(let o of [copy.cape,...copy.plumes.map(x=>x.o)])o.geometry=o.geometry.clone()
 copy.cape.material=cape.material.clone()
 root.visible=false;scene.add(root)
 return copy
}
const playerRig={hero,body,head,halberd,tassel,cape,beardJoint,ribbons,arms,legs,plumes,fan,qin,robe,oldHead,oldBlade,dragonArm,warriorHead,scholarHead,luTorso}
const rivalRig=rigCopy()
function dress(r,id,dark){
 let strategist=id===2
 r.oldHead.forEach(o=>o.visible=id===0)
 r.oldBlade.visible=id===0;r.tassel.visible=!strategist
 r.warriorHead.visible=id===1;r.dragonArm.visible=id===1
 r.scholarHead.visible=r.fan.visible=r.robe.visible=strategist
 r.luTorso.visible=!strategist
 r.luTorso.material=id===1?(dark?silkDark:silkNormal):gilt
 r.warriorHead.traverse(o=>{if(o.isMesh)o.material=dark?silkDark:gilt})
 r.dragonArm.children[0].material=dark?silkDark:gilt
 r.cape.material.map=strategist?skyCape:id===0?normalCape:dark?darkCape:greenCape
 for(let {arm} of r.arms){arm.children.find(o=>o.isMesh).visible=!strategist;arm.getObjectByName("sleeve").visible=strategist}
 for(let {elbow} of r.arms)elbow.children.find(o=>o.isMesh).material=strategist?scholarSleeve:gilt
 r.hero.scale.set(id===1?1.084:1,1,id===1?1.03:1)
}
const scholarSleeve=new T.MeshLambertMaterial({color:0xefe7cd,side:T.DoubleSide})
for(let r of [playerRig,rivalRig])for(let {arm} of r.arms){
 let m=new Model
 m.cyl('#f0f1de',0,-.17,0,.174,.209,.443,10)
 m.cyl(inkBlue,0,-.367,0,.215,.216,.066,10)
 m.cyl(gold,0,-.323,0,.214,.218,.013,10)
 let o=m.add(arm,matte);o.name='sleeve';o.visible=false
}
function specialPose(r,state,f,a){
 let {hero,body,head,arms,legs,halberd,robe,fan,qin}=r
 let {scholar,ult,attack,streak,ride,guardPose,running}=state
 let song=scholar&&ult>=0,seat=song?smooth(ult/.35)*(1-smooth((ult-2.76)/.24)):0
 let block=guardPose>.003?guardPose:0
 if(running){body.rotation.x-=.103;body.position.y+=.04*sin(2*state.walk)}
 if(scholar){
 body.rotation.y*=.8
 robe.scale.y=1-seat*.39-ride*.19
 let sweep=attack?sin(a*PI):0,sign=streak%2?1:-1
 let right=arms[1]
 right.arm.rotation.x=.44+sweep*.97;right.arm.rotation.z=.36+sign*.7*sin(a*TAU)*sweep
 right.elbow.rotation.x=1.39-.52*sweep
 halberd.rotation.set(.12,.59+sign*1.25*sin(a*TAU)*sweep,.99-.68*sweep)
 fan.rotation.x=.21+.31*sin(a*PI)
 }
 qin.visible=song&&seat>.01
 halberd.visible=!song
 if(song){
 let lift=ride*.64
 body.position.y=lerp(body.position.y,.37,seat)
 body.rotation.set(-.135,.02*sin(time*6),0);head.rotation.set(-.21+.045*cos(time*11),0,0)
 qin.position.set(0,.435+.02*lift,-.661)
 qin.scale.setScalar(max(.001,seat))
 for(let {s,leg,knee} of legs){
 leg.position.y=lerp(leg.position.y,.33,seat)
 leg.rotation.set(1.22,0,s*.91)
 knee.rotation.set(-.47,s*1.54,-s*1.44)
 }
 for(let {s,arm,elbow} of arms){
 arm.rotation.set(.48+.1*sin(14*time+s),.08,s*(.11+.21*sin(time*5+s)))
 elbow.rotation.set(.94+.16*sin(time*22+s),0,0)
 }
 }else head.rotation.x=0
 if(block>0){
 body.rotation.x-=block*.16
 for(let {s,arm,elbow} of arms){
 arm.rotation.x=lerp(arm.rotation.x,.75,block);arm.rotation.z=lerp(arm.rotation.z,-s*.24,block)
 elbow.rotation.x=lerp(elbow.rotation.x,1.64,block)
 }
 let rot=halberd.rotation
 rot.set(lerp(rot.x,.1,block),lerp(rot.y,.07,block),lerp(rot.z,scholar?1.96:.27,block))
 }
 if(scholar||block>0)halberd.position.copy(v(0,-.38,0).applyQuaternion(arms[1].elbow.quaternion).add(v(0,-.394,0)).applyQuaternion(arms[1].arm.quaternion).add(arms[1].arm.position))
}

// Keep new uniforms separate from the shared duel equipment.
const navy=armor(),crimson=armor()
navy.color.set('#6896d8');crimson.color.set('#ea5743')
const zhang=group(head),zhou=group(head)
for(let helm of [zhang,zhou]){
 let m=new Model(),wei=helm===zhang
 m.ball('#dda07c',0,.157,-.048,.221,.267,.217)
 m.ball(hair,0,.23,.099,.232,.253,.206)
 for(let s of [-1,1]){
 m.line(hair,v(.023*s,.208,-.262),v(.159*s,.23,-.206),.014,.021)
 m.ball(black,s*.089,.167,-.251,.047,.015,.012,0,s*.37,.14*s)
 m.line(hair,v(.15*s,.27,.16),v(.205*s,-.14,.25),.084,.054)
 m.line(hair,v(.205*s,-.14,.25),v(.25*s,-.59,.43),.055,.006)
 }
 if(wei){
 m.cyl('#1d3553',0,.4,0,.152,.29,.358,12)
 m.cyl(gold,0,.279,0,.281,.292,.04,12)
 m.stone(gold,0,.335,-.268,.092,.152,.04)
 m.ball(hair,0,.005,-.146,.177,.184,.112)
 m.line('#21498d',v(0,.55,0),v(0,.79,.16),.07,.138)
 m.line('#1f4183',v(0,.79,.16),v(0,.87,.42),.138,.174)
 m.line('#122246',v(0,.87,.42),v(0,.37,.95),.17,.014)
 }else{
 m.ball(hair,0,.469,.073,.138,.186,.152)
 m.cyl(gold,0,.443,.044,.153,.155,.11,10)
 m.line(gold,v(-.33,.503,0),v(.31,.503,0),.017,.033)
 m.stone('#b51c17',0,.44,-.125,.052,.068,.032)
 }
 m.add(helm,matte)
}
// Personal equipment lives on the player rig, leaving the three enemy rigs intact.
const armory22=[],heads22=[],jackets22=[]
const battleNames22=['龍翔九霄','長坂怒吼','百步穿楊']
const awakened22=['銀龍裂空','虎嘯山河','萬箭穿雲']
const palette22=['#65dcff','#ff6534','#ffdc67']
const tips22=[
 '龍膽　突刺直取前排，第四段迴槍，命中八人後增傷 18% 共 5 秒。',
 '猛虎　第三段可破防，第四段橫掃。一次命中八人後增傷 18% 共 5 秒。',
 '鷹眼　十步外射擊增傷 25%。一次命中八人後增傷 18% 共 5 秒。'
]
const battleBook22=[
 {weapon:'龍膽槍',color:palette22[0],kind:'ice',names:['破雲刺','龍抬首','銀龍突陣','盤龍捲','逐電','穿月','落霜','回馬槍','龍尾掃','銀河倒懸'],style:'疾刺突陣',pair:'沿正面突進六步，長槍貫穿並擊破防禦。',fin:'旋槍挑起霜旋，捲走周圍守軍。'},
 {weapon:'丈八蛇矛',color:palette22[1],kind:'fire',names:['裂石','拔山','橫江斷','天崩地裂','猛虎下山','撼嶽','墜岩','獅吼','裂陣','萬夫莫敵'],style:'重矛破盾',pair:'雙手橫掃，震破護盾並延長倒地時間。',fin:'蛇矛砸地，掀起全周衝擊波。'},
 {weapon:'鐵胎弓',color:palette22[2],kind:'gold',names:['碎甲箭','昇空箭','貫日連珠','八方飛羽','奔雷箭','追星','墜日','回弦','流矢','落雁'],style:'遠射穿陣',pair:'張弓射出密集穿甲箭，貫穿正前方二十四步。',fin:'旋身向八方齊射，箭矢穿透盾陣。'}
]
for(let i=0;i<3;i++){
 const root=group(head),suit=group(body),arm=group(halberd)
 heads22.push(root);jackets22.push(suit);armory22.push(arm)
 root.visible=suit.visible=arm.visible=false
 const z=i===0,f=i===1,ar=i===2
 const main=z?'#afcce6':f?'#33272b':'#b97722',trim=z?'#edfaff':gold,lining=z?'#127ac2':f?'#ac180e':'#06654a'
 const locks=ar?'#e4dfd1':'#201c25'
 let m=new Model
 m.ball(f?'#b46d48':'#db9567',0,.164,-.037,.224,.278,.223)
 m.ball(locks,0,.25,.075,.25,.264,.232)
 m.cyl(f?lining:main,0,.38,0,.203,.276,.216,14)
 m.cyl(f?'#721419':trim,0,.294,0,.272,.282,.05,14)
 m.ball(locks,0,.508,.07,.15,.17,.14)
 m.stone(trim,0,.32,-.27,.093,.091,.038)
 m.stone(lining,0,.316,-.308,.044,.052,.021)
 for(let s of [-1,1]){
  m.line(locks,v(.016*s,.211,-.26),v(.179*s,.242,-.195),f?.038:.024,.018)
  m.ball(black,.082*s,.167,-.25,.041,.015,.016)
  m.line(locks,v(s*.19,.26,0),v(s*.194,.028,.018),.079,.017)
  if(!z){
   m.line(locks,v(s*.021,.085,-.268),v(s*.179,-.039,-.25),.039,.01)
   for(let j=0;j<5;j++)m.line(locks,v(s*(.045+j*.038),.04,-.196+j*.033),v(s*(.019+j*(f?.049:.022)),(f?-.36:-.64)+j*.043,-.42+j*.037),.105,.008)
  }
  if(f){
   m.line(lining,v(0,.345,.183),v(.325*s,.43,.53),.087,.079)
   m.line(lining,v(.325*s,.43,.53),v(s*.49,.135,.88),.083,.002)
  }else{
   m.line(trim,v(s*.224,.319,-.015),v(s*.29,.585,.28),.064,.007)
   m.line(main,v(s*.224,.294,.064),v(s*.278,-.046,.138),.078,.052)
  }
 }
 if(!f){
  m.cyl(trim,0,.563,.06,.098,.144,.174)
  m.line(ivory,v(0,.643,.045),v(0,.85,.395),.06,.145)
  m.line(ivory,v(0,.85,.395),v(.04,.39,.79),.145,.018)
  if(z)m.line(hair,v(0,.345,.253),v(0,-.12,.54),.174,.04)
 }
 m.add(root,gilt)
 m=new Model
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   m.ball(j===0?trim:main,s*(.477+j*.067),.741-.105*j,0,.237,.137,.312)
   m.line(trim,v(s*.433,.741-j*.106,-.282),v(s*(.65+.055*j),.72-j*.105,-.188),.024)
  }
  m.line(lining,v(.3*s,.791,-.24),v(.13*s,.32,-.318),.078)
  m.line(trim,v(.345*s,.777,-.24),v(.175*s,.31,-.316),.027)
 }
 m.stone(trim,0,.49,-.305,.178,.207,.066)
 m.stone(lining,0,.49,-.365,.103,.124,.045)
 if(ar){
  m.line('#63311e',v(.28,.09,.41),v(.49,.906,.49),.142,.158)
  m.line(gold,v(.48,.84,.48),v(.50,.91,.485),.162,.166)
  for(let j=0;j<7;j++){
   let a=v(.48+.09*cos(j),.83,.49+.09*sin(j)),b=v(.697+.12*cos(j),1.28+.08*sin(j*3),.526+.122*sin(j))
   m.line(wood,a,b,.016);m.line(ivory,b,b.clone().add(v(.07,.15,.01)),.046,.024)
  }
 }
 m.add(suit,gilt)
 m=new Model
 if(ar){
  for(let s of [-1,1]){
   let q=v(0,0,0)
   for(let j=1;j<=14;j++){
    let t=j/14,d=v(0,s*t*1.19,.38*t-.17*sin(t*PI*1.65))
    m.line(j%3===1?trim:j%3===2?main:lining,q,d,.078-t*.043,.079-t*.045)
    if(j===10||j===7)m.line(gold,d,d.clone().add(v(0,s*.27,-.23)),.099,.002)
    q=d
   }
  }
 }else{
  m.line(f?'#321410':'#1a3862',v(-1.55,0,0),v(1.96,0,0),f?.071:.046)
  m.line(trim,v(-1.55,0,0),v(-1.81,0,0),.089,.003)
  for(let j=0;j<7;j++)m.line(trim,v(j*.48-1.37,0,0),v(j*.48-1.3,0,0),.079)
  m.line(gold,v(1.54,0,0),v(1.93,0,0),.111,.084)
  let a=v(1.88,0,0)
  for(let j=1;j<=18;j++){
   let t=j/18,d=v(1.88+t*1.28,f?.134*sin(t*PI*3.7):0,0),w=(f?.163:.113)*(1-((j-1)/18)**2)
   m.line(f?(j%4===1?gold:'#a6a1a4'):ivory,a,d,w,max(.004,(f?.163:.113)*(1-t**2)))
   m.line(f?'#c62013':'#009eff',v(a.x,a.y,w),v(d.x,d.y,w*.92),.021)
   a=d
  }
  for(let j=-2;j<=2;j++)m.line(lining,v(1.6,0,0),v(1.29+.045*j,-.45-.08*cos(j),j*.114),.061,.009)
 }
 m.add(arm,gilt)
}
const strings22=[]
for(let s of [-1,1]){
 const seg=mesh(new T.CylinderGeometry(.008,.008,1,4),new T.MeshBasicMaterial({color:0xffedaa}),armory22[2],false)
 strings22.push({seg,s})
}
function dress22(){
 for(let i=0;i<3;i++)heads22[i].visible=jackets22[i].visible=armory22[i].visible=guest===i+5
 if(guest<5)return
 for(const o of oldHead)o.visible=false
 oldBlade.visible=tassel.visible=false
 cape.material.map=[skyCape,normalCape,greenCape][guest-5]
 if(guest===6)hero.scale.set(1.18,1.055,1.09)
}
function motion22(){
 if(guest<5||climb||art16.roll||hurtState19())return
 const t=attack?clamp(1-attack/swing):0,b=ult>=0?sin(PI*clamp(ult/1.63)):0
 const f=sin(t*PI),swinging=streak===4||art16.move?.span===TAU
 if(guest===7){
  let draw=art16.hold?.95:attack?smooth(t/.24)*(1-smooth((t-.26)/.1)):b
  body.rotation.y=.49+.16*draw;head.rotation.y=-body.rotation.y
  arms[1].arm.rotation.set(1.26+.14*draw-.42*guardPose,-.42,.14)
  arms[1].elbow.rotation.x=.29+.09*draw
  arms[0].arm.rotation.set(.87-.53*draw,-.28,-.35)
  arms[0].elbow.rotation.x=1.16+.85*draw
  halberd.rotation.set(-b*.95,-body.rotation.y,.34-.34*draw+.97*guardPose)
  for(const {seg,s} of strings22){
   let a=v(0,s*1.19,.38-.17*sin(PI*1.65)),d=v(0,0,.56+.52*draw)
   seg.position.lerpVectors(a,d,.5);seg.scale.y=d.distanceTo(a)
   seg.quaternion.setFromUnitVectors(up,a.sub(d).normalize())
  }
 }else if(guest===5&&ult>=0){
  body.rotation.y=TAU*smooth(ult/1.53)*3
  halberd.rotation.set(.1,.42,.18+.31*cos(ult*14))
 }else if(guest===5&&attack&&!swinging&&!art16.move?.type){
  body.rotation.y=-.28*f
  const thrust=sin(PI*smooth(t/.79))
  arms[1].arm.rotation.set(.31+thrust*.99,0,.34)
  arms[1].elbow.rotation.x=1.28-thrust*.91
  halberd.rotation.set(.08,1.55+.28*f,.33*(1-thrust))
 }else if(guest===6){
  if(ult>=0){body.rotation.x=.31*b;arms[0].arm.rotation.x=1.95*b;arms[1].arm.rotation.x=1.76*b;halberd.rotation.z=1.22*b}
  else if(attack)body.rotation.x-=.29*f
 }
 halberd.position.copy(v(0,-.38,0).applyQuaternion(arms[1].elbow.quaternion).add(v(0,-.394,0)).applyQuaternion(arms[1].arm.quaternion).add(arms[1].arm.position))
}
