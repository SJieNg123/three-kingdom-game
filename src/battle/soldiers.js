function soldiers(){
 let b=new Model,iron='#394052',trim='#ab8754',blue='#55313a',cloth='#713433',skin='#d69264'
 b.cyl(blue,0,.07,0,.209,.316,.352,7,.82)
 b.cyl(iron,0,.386,0,.306,.211,.436,8,.71)
 b.cyl(trim,0,.201,0,.237,.234,.07,8,.78)
 for(let i=0;i<3;i++)b.cyl('#596174',0,.311+i*.089,0,.247+i*.019,.26+i*.019,.022,8,.76)
 b.cyl(blue,0,.593,0,.214,.248,.105,8,.95)
 b.box(skin,0,.761,-.052,.273,.305,.267);
 b.box(coal,0,.799,-.19,.239,.031,.014);b.box(skin,0,.766,-.204,.05,.051,.03)
 b.box('#241f2b',0,.666,-.187,.204,.08,.042)
 b.cyl('#444857',0,.924,0,.119,.223,.223,8);
 b.cyl(trim,0,.835,0,.222,.237,.039,8)
 b.cyl(iron,0,.736,.114,.198,.236,.233,8,.57)
 b.cyl(trim,0,1.052,0,.048,.084,.057,6)
 b.line('#ae2414',v(0,1.066,0),v(.025,1.17,.041),.042,.08)
 b.line('#951110',v(.025,1.17,.041),v(.057,1.123,.272),.079,.019)
 for(let s of [-1,1]){
 b.box(iron,.162*s,.716,-.022,.067,.24,.18);
 b.line(cloth,v(s*.263,.529,0),v(s*.384,.209,-.087),.11,.085)

 b.cyl('#505468',s*.31,.519,0,.116,.16,.173,6,1.22);b.cyl(trim,s*.31,.426,0,.163,.163,.028,6,1.22)
 b.box(iron,s*.234,.011,0,.104,.28,.349,0,0,s*.23)
 }
 parts.push(batch(b.geo(),matte,(COUNT+144),true))
 b=new Model
 b.cyl(blue,0,-.192,0,.123,.099,.419,6)
 b.cyl(iron,0,-.533,.051,.107,.082,.34,6,1.04,-.21)
 b.box(deep,0,-.719,.006,.196,.155,.303)
 b.cyl(trim,0,-.425,.023,.108,.109,.041,6)
 parts.push(batch(b.geo(),matte,(COUNT+144)*2,true))
 b=new Model
 b.line('#744328',v(0,-1.04,0),v(0,1.398,0),.031,.027,5)
 b.cyl('#bc301c',0,1.21,0,.034,.074,.212,5);b.cyl(trim,0,1.365,0,.045,.039,.102,6);b.cyl(silver,0,1.559,0,.001,.073,.344,4,.61)
 parts.push(batch(b.geo(),matte,(COUNT+144),true))
 for(let item of [swordModel(),archerModel(),shieldModel()])parts.push(batch(item.geo(),matte,(COUNT+144),true))
 b=new Model;b.cyl(iron,0,0,0,.071,.091,1,6)
 parts.push(batch(b.geo(),matte,(COUNT+144)*2,true))
 b=new Model;b.box(skin,0,0,0,.13,.129,.145)
 parts.push(batch(b.geo(),matte,(COUNT+144)*2,true))
}
soldiers()
const shadows=sprites(smokeMap,(COUNT+144)+2,.91);
let p={x:0,z:7,dir:0},time=0,phase='ready',automatic=false,hitStop=0,shake=0,flash=0,hurt=0,combo=0,kills=0,record=0,comboTime=0,pop=0,ult=-1,burst=false,step=0,attack=0,streak=0,swing=0,hit=false,speed=0,walk=0,energy=100,hp=100,invul=0,notify=0;
function spawn(e,first){
 let a,r,ox=townX(),oz=townZ();
 if(first){e.callIn=rand(20,40);e.stamp13=0}
 if(first&&(!town||town.id===0&&abs(p.z)<19)){
 let i=e.id;let row=i<14?0:1+~~((i-14)/20),j=i<14?i:i-14-(row-1)*20
 a=lerp(-1.63,1.63,(j+rand(-.28,.28))/(row?19:13));r=(row?5.96+row*1.78:4.85)+rand(-.47,.56)
 if(level===0){
 let side=i%2?1:-1
 e.x=p.x+side*(2.12+i%9*.89)+rand(-.39,.39)
 e.z=p.z-3.8-Math.floor(i/9)*1.63+rand(-.52,.52)
 }else{
 if(level===1){a=i*2.3999632;r=4.2+Math.sqrt(i/144)*12.3}
 e.x=p.x+sin(a)*r;e.z=p.z-cos(a)*r
 }
 }else{
 for(let i=0;i<48;i++){
 e.x=ox+rand(-19,19)*land251;e.z=oz+rand(-19,19)*land251
 let d=hypot(e.x-p.x,e.z-p.z)
 if(d>(first?4:12)&&d<(first?38*land251:22))break
 }
 }
 Object.assign(e,{x:clamp(e.x,ox-21*land251,ox+21*land251),z:clamp(e.z,oz-21*land251,oz+21*land251),y:0,dir:atan2(e.x-p.x,e.z-p.z),run:rand(0,6.28),mode:0,clock:0,vx:0,vz:0,vy:0,tilt:0,roll:0,charge:0,wait:rand(.4,2),size:rand(.89,1.013),speed:rand(1.57,2.85)*(level===1?1.31:1)})
 unitStats(e,roster23(e.id)??(e.id%24===6?BANNER:e.id%16===3?THROWER:[SPEAR,SWORD,SHIELD,SPEAR,BOW,SWORD,SPEAR,SHIELD,SWORD,BOW][e.id%10]))
 if(first&&e.kind===ELITE23&&!chief23(e)){
  const c=enemies[e.id-e.id%48+10],s=e.id%48===11?-1:1
  e.x=clamp(c.x+cos(c.dir)*1.6*s+sin(c.dir),ox-21*land251,ox+21*land251)
  e.z=clamp(c.z-sin(c.dir)*1.6*s+cos(c.dir),oz-21*land251,oz+21*land251)
 }
}
for(let i=0;i<COUNT;i++){let e={id:i};spawn(e,true);enemies.push(e)}
const mat=new M,local=new T.Object3D;
function joint(batch,i,x,y,z,rx,ry,rz,c){
 local.position.set(x,y,z);local.rotation.set(rx,ry,rz);local.updateMatrix();mat.multiplyMatrices(dummy.matrix,local.matrix);batch.setMatrixAt(i,mat);batch.setColorAt(i,c)
}
const gearCounts=new Uint16Array(7)
function armTo(id,s,x,y,z,c){
 let end=v(x,y,z),start=v(.38*s,.209,-.087),delta=end.clone().sub(start)
 local.position.copy(start).lerp(end,.5);local.scale.set(1,delta.length(),1)
 local.quaternion.setFromUnitVectors(up,delta.normalize());local.updateMatrix()
 mat.multiplyMatrices(dummy.matrix,local.matrix);parts[6].setMatrixAt(id,mat);parts[6].setColorAt(id,c)
 local.scale.set(1,1,1)
 joint(parts[7],id,x,y,z,0,0,0,c)
}
