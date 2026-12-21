// Each mesh is shared across the entire battlefield, including all three
// detachments. The hands and feet reuse the original infantry batches.
const kit23={}
function kitBatch23(key,b,n=COUNT,mat=matte,shadow=true){
 const obj=batch(b instanceof Model?b.geo():b,mat,n,shadow)
 obj.count=0;kit23[key]=obj;return obj
}
function resetBatches23(){for(const key in kit23)kit23[key].count=0}
function finishBatches23(){for(const key in kit23){let b=kit23[key];flush(b,b.count)}}
function make23(){
 const iron='#31344b',pale='#8bacc2',hide='#63382a',dark='#241c23',red='#b82417',jade='#238b7a',sun='#ffcb5d'
 let b=new Model
 // Warhorse in a dark half-barding with a crimson saddle cloth.
 b.stone(hide,0,1.19,0,.422,.47,1.09)
 b.stone(hide,0,1.22,.57,.436,.445,.516)
 b.stone(hide,0,1.24,-.569,.39,.485,.536)
 b.line(hide,v(0,1.23,-.62),v(0,1.973,-1.04),.358,.225,8)
 b.line(dark,v(0,1.51,-.402),v(0,2.15,-.99),.18,.118)
 b.line(hide,v(0,2,-1.036),v(0,1.61,-1.53),.233,.144,8)
 b.stone(dark,0,1.615,-1.517,.17,.146,.156)
 b.line(sun,v(0,1.85,-1.22),v(0,1.794,-1.30),.211,.211,8)
 b.line(iron,v(0,2.126,-1.19),v(0,1.934,-1.397),.154,.096)
 b.line(dark,v(0,1.36,.939),v(0,.60,1.49),.124,.197)
 b.line(dark,v(0,.60,1.49),v(0,.24,1.54),.19,.038)
 b.box(red,0,1.45,0,.84,.224,1.13)
 b.stone(dark,0,1.576,0,.452,.177,.605)
 for(let s of [-1,1]){
  b.line(hide,v(s*.123,2.075,-1),v(s*.163,2.362,-.99),.084,.009)
  b.stone(black,s*.188,1.955,-1.216,.055,.05,.059)
  b.line(sun,v(s*.136,1.67,-1.427),v(s*.32,1.918,-.31),.018)
  b.box(red,s*.396,1.215,.042,.063,.664,1.09)
  b.box(sun,s*.398,.9,.042,.073,.067,1.1)
  for(let j=0;j<3;j++){
   b.box(iron,s*(.363+j*.026),1.42-.14*j,-.69,.119,.18,.58)
   b.box(sun,s*(.363+j*.026),1.34-.14*j,-.69,.123,.026,.59)
  }
 }
 kitBatch23('horse',b)
 b=new Model
 b.line(hide,v(0,0,0),v(0,-.47,.054),.163,.095)
 b.line(dark,v(0,-.43,.054),v(0,-.97,-.023),.083,.069)
 b.cyl(sun,0,-.728,.018,.09,.085,.08,6)
 b.box(black,0,-.987,-.051,.185,.142,.251)
 kitBatch23('legs',b,COUNT*4)
 b=new Model
 for(let j=0;j<4;j++){
  b.cyl(j%2?iron:'#4c5671',0,.23+j*.1,0,.293+j*.022,.325+j*.022,.15,8,.815)
  b.cyl(pale,0,.182+j*.1,0,.328+j*.022,.333+j*.022,.025,8,.815)
 }
 b.cyl(iron,0,.94,0,.16,.283,.248,8)
 b.cyl(pale,0,.847,0,.289,.295,.063,8)
 b.box(iron,0,.698,-.185,.304,.143,.09)
 for(let j=-2;j<=2;j++)b.box(pale,j*.05,.681,-.234,.019,.113,.026)
 for(let s of [-1,1]){
  b.line(pale,v(.176*s,.899,0),v(.369*s,1.237,.1),.102,.007)
  for(let j=0;j<3;j++){
   b.box(iron,s*(.355+.04*j),.617-.108*j,0,.306,.151,.508,0,0,-s*.22)
   b.box(pale,s*(.355+.04*j),.558-.108*j,0,.329,.026,.524,0,0,-s*.22)
   b.box(iron,s*(.264+.023*j),.111-.115*j,0,.197,.157,.45)
  }
 }
 b.stone(sun,0,.514,-.324,.092,.122,.046)
 kitBatch23('coat',b)
 b=new Model
 b.cyl(hide,0,.24,0,.048,.049,1.72,7)
 b.box(iron,0,.956,0,.806,.329,.334)
 for(let s of [-1,1]){
  b.box(pale,.322*s,.956,0,.139,.405,.396)
  b.box(sun,.182*s,.956,0,.036,.348,.345)
 }
 b.stone(sun,0,.956,-.168,.093,.099,.041)
 kitBatch23('maul',b)
 b=new Model
 b.box(hide,0,0,0,.132,.119,1.21)
 b.box(jade,0,.09,-.19,.222,.177,.398)
 b.line(sun,v(0,.185,.23),v(0,.185,-.819),.018)
 b.line(silver,v(0,.185,-.78),v(0,.185,-.955),.059,.002)
 for(let s of [-1,1]){
  b.line(sun,v(0,0,-.5),v(s*.412,0,-.44),.064,.041)
  b.line(jade,v(s*.412,0,-.44),v(s*.69,0,-.2),.051,.025)
  b.line(ivory,v(s*.69,0,-.2),v(0,.113,.239),.009)
 }
 kitBatch23('bow',b)
 b=new Model
 b.cyl(jade,0,.881,0,.23,.241,.093)
 b.box(jade,0,.148,.234,.502,.849,.152)
 for(let j=-2;j<=2;j++)b.line(ivory,v(j*.066,.35,.285),v(j*.114,.91,.366),.024)
 b.cyl(jade,0,.58,0,.26,.248,.102,8,1.05)
 kitBatch23('pack',b)
 b=new Model
 b.cyl(sun,0,.872,0,.24,.251,.086)
 b.stone(sun,0,.951,-.216,.069,.161,.042)
 b.cyl(red,0,.573,0,.282,.284,.14)
 b.cyl(sun,0,.207,0,.262,.27,.083)
 for(let s of [-1,1]){
  b.line(sun,v(.14*s,.89,0),v(.362*s,1.176,.178),.089,.007)
  b.cyl(sun,s*.321,.554,0,.135,.192,.194,7,1.23)
  b.tri(v(.356*s,.55,.18),v(.373*s,-.356,.527),v(0,.54,.18),red)
  b.tri(v(0,.54,.18),v(.373*s,-.356,.527),v(0,-.417,.532),red)
 }
 kitBatch23('mantle',b)
 b=new Model
 b.line(red,v(0,1.02,.03),v(0,1.556,.208),.069,.148)
 b.line(red,v(0,1.556,.208),v(0,1.426,.777),.151,.01)
 b.cyl(sun,0,.478,0,.353,.31,.207,8,.87)
 kitBatch23('crest',b)
 const signal=new T.MeshBasicMaterial({transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide})
 kitBatch23('warning',boxG,COUNT*3,signal,false)
 kitBatch23('circle',new T.RingGeometry(.9,1,40),COUNT*2,signal,false)
 kitBatch23('seal',new T.OctahedronGeometry(.166),COUNT,new T.MeshBasicMaterial(),false)
}
make23()
function attach23(key,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const b=kit23[key];joint(b,b.count++,x,y,z,rx,ry,rz,c)
}
function warn23(e){
 const dx=-sin(e.dir),dz=-cos(e.dir),b=kit23.warning,r=kit23.circle
 if(e.kind===IRON23){
  const x=e.x+dx*2.35,z=e.z+dz*2.35
  put(r,r.count++,x,.054,z,1.87,1.87,1,'#ff7721',false,-PI/2)
  const size=1.87*(1-e.lane23/e.gap23)
  put(r,r.count++,x,.062,z,size,size,1,'#ffdc86',false,-PI/2)
 }else if(e.lock23===p&&e.stage23===1){
  const horse=e.kind===RIDER23,len=horse?e.travel23:21
  const x=e.x+dx*len*.5,z=e.z+dz*len*.5
  for(let s of horse?[-1,1]:[0])put(b,b.count++,x-dz*s,.055,z+dx*s,.061,.024,len,horse?'#ff4d20':'#a1ff83',false,0,e.dir)
 }
}
function body23(e,i,c,k,stride){
 const riding=e.kind===RIDER23&&!e.mode&&!e.unhorsed23,heavy=e.kind===IRON23
 const rush=e.stage23===2&&riding,jolt=riding?.059*abs(sin(e.run)):0
 put(shadows,i+1,e.x,.017,e.z,1.67*k,(riding?3.32:1.39)*k,1,'#160b09',false,-PI/2,0,e.dir)
 if(riding||e.boltAway23>0){
  const h=kit23.horse,leg=kit23.legs,loose=!riding
  const yaw=loose?e.hdir23:e.dir,d=loose?(1.04-e.boltAway23)*8.1:0
  const q=loose?k*smooth(e.boltAway23/.36):k
  put(h,h.count++,loose?e.hx23-sin(yaw)*d:e.x,k*jolt,loose?e.hz23-cos(yaw)*d:e.z,q,q,q,'#ffffff',false,0,yaw)
  for(let s of [-1,1])for(let n of [-1,1]){
   let phase=e.run+2*d+(s===1?PI:0)+(n===1?PI:0)
   let a=sin(phase)*(rush||loose?.77:.43)*(loose?1:min(1,hypot(e.vx,e.vz)*.47))
   joint(leg,leg.count++,s*.248,1.04+abs(a)*.082,n*.601,a,0,s*.072,rgb('#ffffff'))
  }
 }
 const f=e.mode?0:heavy&&e.stage23?.16:rush?.31:.12*sin(PI*clamp(e.charge/.55))
 put(parts[0],i,e.x,e.y+(riding?1.66+jolt:.789-stride*stride*.23)*k,e.z,k,k,k,c,false,e.tilt-f,e.dir,e.roll)
 for(let s=0;s<2;s++)joint(parts[1],2*i+s,(s?1:-1)*(riding?.278:.141),.027,0,riding?.54:s?stride:-stride,0,(s?1:-1)*(riding?.55:.105),c)
}
function arms23(e,i,c){
 const white=rgb('#ffffff'),t=e.charge
 let rx=.29,ry=.31,rz=-.338,lx=-rx,ly=ry,lz=rz
 if(e.kind===RIDER23){
  let a=e.stage23===2?1:e.stage23?1-e.lane23/e.gap23:sin(PI*clamp((t-.33)/.43))
  rz-=a*.29;ry+=a*.155;rx=.424
  joint(parts[2],gearCounts[2]++,rx,ry,rz,-.33-1.30*a,-.1,.21,c)
 }else if(e.kind===IRON23){
  attach23('coat',white)
  const raise=e.stage23?smooth(1-e.lane23/e.gap23):0,down=e.swing23?sin(PI*clamp(e.swing23/.50)):0
  rx=.154;lx=-.15;ry=ly=.32+.59*raise-.29*down;rz=lz=-.43-.26*down
  attach23('maul',white,0,ry,rz,-.32+.88*raise-1.34*down,0,e.guard?1.36:.49)
 }else if(e.kind===BOLT23){
  attach23('pack',white)
  rx=.125;lx=-.09;ry=ly=e.stage23?.454:.224;lz=-.626;rz=-.198
  attach23('bow',white,0,ry,-.44,e.stage23?-.16*clamp(e.swing23/.14):-.394,0,0)
 }else{
  attach23('mantle',white)
  if(chief23(e)){
   attach23('crest',white)
   if(!e.mode&&!gate)attach23('seal',rgb('#ffd654'),0,1.98+.09*sin(time*4),0,0,time*3,.23)
  }else if(!e.mode&&formation23(e)>1)attach23('circle',rgb('#ffd763'),0,-.736,0,-PI/2)
  const cut=sin(PI*clamp((t-.17)/.46))
  rx-=cut*.39;rz-=.29*cut;ly+=cut*.29
  joint(parts[3],gearCounts[3]++,rx,ry,rz,-.57-cut*1.25,0,-.65+cut*1.19,c)
  joint(parts[3],gearCounts[3]++,lx,ly,lz,-.36+.56*cut,0,.57-.74*cut,c)
 }
 armTo(i*2,1,rx,ry,rz,c);armTo(i*2+1,-1,lx,ly,lz,c)
}

function gear(e,i,c){
 let t=e.charge,lift=e.guard>0?1:0,swipe=sin(PI*clamp((t-.12)/.51))
 let rx=.327,ry=.328,rz=-.346,lx=-.327,ly=.328,lz=-.346
 if(e.kind>=RIDER23)return arms23(e,i,c)
 if(e.kind===BANNER){
 let a=sin(e.raising*10)
 ry+=e.raising?.36:.05
 joint(standards,flagCount++,rx,ry,rz,-.12,.29*sin(time*3+e.id),e.raising?a*.93:.14*sin(time*2+e.id),rgb('#ffffff'))
 }else if(e.kind===THROWER){
 let lift=e.rockCharge?smooth((2.73-e.rockCharge)/1.22):0
 ry=ly=e.rockCharge?lerp(-.19,1.08,lift):.1
 rz=lz=lerp(-.52,-.08,lift)
 if(e.rockCharge)joint(stones,stoneCount++,0,ly+.036,lz,0,e.id,0,c)
 }else if(e.kind===SPEAR){
 let thrust=sin(PI*clamp((t-.33)/.43))
 rz-=.237*thrust
 joint(parts[2],gearCounts[2]++,rx,ry,rz,.43+.16*sin(e.id)+.055*sin(e.run)+1.14*thrust,0,.14*sin(e.id*6),c)
 }else if(e.kind===BOW){
 let aim=smooth(t/.36)*(1-smooth((t-.67)/.27))
 lx+=.26*aim;ly+=.246*aim;lz-=.255*aim
 rx-=.22*aim;ry+=.25*aim;rz+=.19*aim
 joint(parts[4],gearCounts[4]++,lx,ly,lz,0,.3*(1-aim),.43*(1-aim),c)
 }else{
 let cut=smooth((t-.18)/.26)*(1-smooth((t-.48)/.153))
 rx+=.14*swipe-.41*cut;ry+=.32*swipe-.24*cut;rz-=.26*swipe
 joint(parts[3],gearCounts[3]++,rx,ry,rz,.37+cut*1.53-swipe*.38,0,-.45+cut*1.58,c)
 if(e.kind===SHIELD){
 lx+=.264*lift;ly+=.163*lift-.118;lz-=.152*lift
 joint(parts[5],gearCounts[5]++,lx,ly,lz-.096,-.23*(1-lift),.79*(1-lift),0,lift?rgb('#ffefd1'):c)
 }
 }
 armTo(i*2,1,rx,ry,rz,c);armTo(i*2+1,-1,lx,ly,lz,c)
}

