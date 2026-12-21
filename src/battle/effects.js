// Recycled sparks, hot air and ground dust
const sparks=batch(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}),1250),lightFX=sprites(radial([[0,'#fff'],[.15,'#ffffffc4'],[.41,'#ffffff40'],[1,'#ffffff00']]),780,1,true),dust=sprites(smokeMap,420,.53)
sparks.renderOrder=6
const particles=Array.from({length:1600},()=>({life:0}));let cursor=0
function emit(kind,x,y,z,vx,vy,vz,life,w,c){
 let q=particles[cursor++%particles.length];Object.assign(q,{kind,x,y,z,vx,vy,vz,life,ttl:life,w,c})
}
function strikeFX(e,big){
 let {x,z}=e
 for(let i=0;i<9;i++)emit(0,x,rand(.56,1.55),z,rand(-6,6),rand(.4,8),rand(-6,6),rand(.19,.61),rand(.017,.042),scholar?(i%2?'#21ff95':'#abffdd'):demon?(i%2?'#f1d8ff':'#ba50ff'):(i%2?ivory:'#ff8820'))
 emit(1,x,1.2,z,0,1,0,.22,scholar?2:2.8,scholar?'#12ff85':demon?'#d272ff':'#ffd236')
}
function ringFire(){
 for(let i=0;i<300;i++){
 let a=rand(0,TAU),r=rand(2,22),x=sin(a),z=cos(a)
 emit(0,p.x+x,.36,p.z+z,x*r,rand(1,15),z*r,rand(.37,1.27),rand(.019,.068),i%2?gold:'#ff6a18')
 emit(1,p.x+x,.4,p.z+z,x*r*.7,rand(0,8),z*r*.7,rand(.39,.87),rand(.6,2.3),i%3?'#ff600d':'#ffcb30')
 }
}
function updateParticles(dt){
 let i=0,j=0,k=0;
 for(let q of particles){
 if(q.life<=0)continue;q.life-=dt;if(q.life<=0)continue;
 let r=q.life/q.ttl,w=q.w*sqrt(r);q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
 if(q.kind===0&&i<1250){q.vy-=12*dt;if(q.y<.02){q.y=.03;q.vy*=-.26}
 dummy.position.set(q.x,q.y,q.z);dummy.quaternion.setFromUnitVectors(up,v(q.vx,q.vy,q.vz).normalize());dummy.scale.set(w,w*(3+hypot(q.vx,q.vy,q.vz)*.54),w);dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix);sparks.setColorAt(i++,rgb(q.c))}
 if(q.kind===1&&j<640)put(lightFX,j++,q.x,q.y,q.z,w,w,1,q.c,true)
 if(q.kind===2&&k<420)put(dust,k++,q.x,q.y,q.z,w*(2-r),w,1,q.c,true)
 }
 for(let a=0;a<123;a++){
 let t=time+a*99,x=p.x+sin(a*34)*9+sin(t*.72)*1.25,z=p.z-2+cos(a*72)*7,y=(a*.913+t*.45)%5.4,w=(.034+.106*(.5+.5*sin(t*5)))*sin(y*.58)
 put(lightFX,j++,x,y,z,w,w*1.72,1,'#ffae3d',true)
 }
 let beam=war19?.beam
 if(beam&&beam.left>0){
 beam.left-=dt
 let f=smooth(beam.left/.75),w=f*(.9+.12*sin(time*15))
 for(let a=0;a<4;a++)put(lightFX,j++,beam.x,2.65,beam.z,w*(.38+a*.44),8+a*.93,1,a?'#ef962d':'#fff4c6',true)
 }
 flush(sparks,i);flush(lightFX,j);flush(dust,k)
}
function arcTex(fire){
 let a=canvas(1024,256),g=a.createLinearGradient(0,0,0,256);
 for(let [n,c] of fire?[[0,'#ff250000'],[.6,'#ff58009a'],[.83,'#ff9700e0'],[.94,'#fff886'],[1,'#fffdea']]:[[0,'#ff740000'],[.18,'#ffae1442'],[.49,'#ff690060'],[.71,'#ffb41baa'],[.81,'#fff996'],[.855,'#ffffff'],[.92,'#ffb1146a'],[1,'#ff780000']])g.addColorStop(n,c);a.fillStyle=g;a.fillRect(0,0,1024,256);
 if(!fire){
 for(let i=0;i<39;i++){a.fillStyle=i%2?'#fff6a477':'#ff8d185a';a.fillRect(rand(-50,960),rand(6,247),rand(44,634),rand(1,5))}
 g=a.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#fff0');g.addColorStop(.31,'#fff9');g.addColorStop(.78,'#fff');g.addColorStop(1,'#fff0');a.globalCompositeOperation='destination-in';a.fillStyle=g;a.fillRect(0,0,1024,256)
 }
 let t=tex(a);t.wrapS=T.RepeatWrapping;return t
}
const streakMap=arcTex(false),inferno=arcTex(true);
const bands=[];
for(let i=0;i<7;i++){
 let o=mesh(new T.PlaneGeometry(1,1,128,5),new T.MeshBasicMaterial({map:i>3?inferno:streakMap,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true}),scene,false);o.frustumCulled=false;o.renderOrder=5;bands.push(o)
}
let wave=-1,wx=0,wz=0,wd=0,wside=1,finale=false;
function effects(dt){
 let explosion=ult>=.52,age=explosion?ult-.52:wave,radius=explosion?1.3+14.8*(1-(1-clamp(age/1.04))**2):1.7+age*9
 for(let i=0;i<bands.length;i++){
 let o=bands[i],fire=i>3,ring=i===3||fire,life=explosion?.99:ring?.48:.36;
 o.visible=!scholar&&guest<5&&age>=0&&age<life&&(explosion?ring:!fire);if(!o.visible)continue
 let dark=guan&&(demon>0||explosion)
 o.material.map=dark?shadowSlash:fire?inferno:streakMap
 o.material.blending=dark?T.NormalBlending:T.AdditiveBlending
 let pos=o.geometry.attributes.position,t=age/life;
 o.material.opacity=(fire?(i===4?1:.74):i===0?1:i===3?.85:.69)*(1-t**1.48)
 for(let j=0;j<=128;j++){
 let u=j/128,a=ring?u*TAU:-wd+wside*((u-.5)*(finale?6.27:4.65)+(t-.37)*2.9+i*.085),s=sin(a),c=cos(a);
 let height=(.55+pow(.5+.5*sin(a*24-i+t*8),3)*1.83+.36*sin(a*59-t*19)+.42*cos(a*35+t*15))*(1.14+sin(a*11+t*9)*.46)*(1-t*.69)
 for(let k=0;k<=5;k++){
 let f=1-k/5,w=sin(u*PI),r=ring?radius-(i===3?f*1.6:(i-4)*.73-f*height*.47):2.69+1.87*t+.24*i-(i===0?1.29:.23)*w*f
 let y=fire?.064+height*f:ring?.087:.89+airSlash+(.62-.18*i)*s*wside+.19*cos(a*2)+.34*f+.14*i
 pos.setXYZ(k*129+j,wx+r*s,y+climbY,wz-r*c)
 }}
 pos.needsUpdate=true
 }
 if(!scholar&&ult>=0&&ult<.51){
 for(let i=0;i<7;i++){let a=rand(0,TAU),r=rand(.3,2.2);emit(0,p.x+sin(a)*r,.1,p.z+cos(a)*r,-sin(a),rand(3,7),-cos(a),.36,.033,guan?'#cf81ff':gold)}
 }
 renderStorm(dt);drawArts(dt);renderVolley22(dt)
 flare.color.set(guest>=5?palette22[guest-5]:scholar?0x55ffac:guan&&(demon||ult>=0)?0x9936ff:0xff7814)
 flare.position.set(p.x,1.83+ride,p.z+.89);flare.intensity=scholar?(ult>=0?4+6*sin(ult*TAU)**2:0):ult>=0?ult<.52?ult*29:68*(1-smooth((ult-.52)/.78)):wave>=0?8*clamp(1-wave/.32):demon?3+.9*sin(time*32):0
 $('flash').style.opacity=flash;$('blood').style.opacity=hurt;updateParticles(dt)
}
