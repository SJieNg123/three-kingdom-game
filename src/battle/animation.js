function drawMen(){
 resetBatches23();gearCounts.fill(0);stoneCount=flagCount=0
 let i=0;
 put(shadows,0,p.x,.02+climbY,p.z,2.4+ride*.32,1.62+ride*3.68,1,'#190e0b',false,-PI/2,0,p.dir)
 for(let e of enemies){
 if(bout||!armyHere||contested(town))break
 if(!e.escaped&&!e.mode&&e.stage23&&!gate)warn23(e)
 if(e.escaped||ult>=0&&obstruct17(e))continue
 let scale=(gate?clamp(retreatTime*.95):1)*e.size*(e.mode===2&&e.health<=0?clamp((1.36-e.clock)*3.6):1);
 let dx=e.x-p.x,dz=e.z-p.z
 let hx=camera.position.x-p.x,hz=camera.position.z-p.z,dist=max(.001,hypot(hx,hz)),along=(hx*dx+hz*dz)/dist,side=abs(hz*dx-hx*dz)/dist;
 if(lift13<.28&&along>.64&&along<dist+.56&&side<1.6&&e.y<1.8)scale*=clamp((side-.58)*1.53+(.84-along)*.08);
 if(cutTime>0&&general){
 let xx=camera.position.x-general.x,zz=camera.position.z-general.z
 let rx=e.x-general.x,rz=e.z-general.z
 if((rx*xx+rz*zz)>0&&abs(rx*zz-rz*xx)<1.59*hypot(xx,zz)&&hypot(rx,rz)<6.9)continue
 }
 if(scale<=.03||(lift13<.28&&!cutTime&&ult<0&&(along>dist+1.1||side>max(5,dist+3.7-along))))continue;
 let stride=e.mode?0:sin(e.run)*(phase==="ready"?.21:.50),attack=e.kind===BOW?0:sin(clamp((e.charge-.19)/.5)*PI)
 let c=e.charge>.28&&e.charge<.51?rgb('#ff9b75'):e.color
 if(e.kind>=RIDER23)body23(e,i,c,scale,stride)
 else{
 put(shadows,i+1,e.x,.017,e.z,1.52*scale,1.11*scale,1,'#160b09',false,-PI/2)
 put(parts[0],i,e.x,e.y+(.789-stride*stride*.23)*scale,e.z,scale*(e.kind===THROWER?1.26:1),scale,scale,c,false,e.tilt-.16*attack-(e.rockCharge?.75*smooth(e.rockCharge-1.9):0),e.dir,e.roll)
 for(let s=0;s<2;s++)joint(parts[1],2*i+s,s?.141:-.141,.027,0,s?stride:-stride,0,s?.105:-.105,c)
 }
 gear(e,i,c)
 if(morale>0)joint(downcast,i,0,0,0,0,0,0,rgb('#ffffff'))
 i++
 }
 finishBatches23()
 let enemyCount=i;i=bout?crowd12():contested(town)?showSiegeTroops():drawFriends(i)
 if(!bout&&!contested(town))i=drawRaiders14(i)
 if(!bout)i=drawRanks252(i)
 if(general&&(general.health>0||cutTime>0)&&!broken){
 put(shadows,i+1,general.x,.023,general.z,2.3,1.76,1,'#130a07',false,-PI/2)
 flush(shadows,i+2)
 }else flush(shadows,i+1)
 flush(downcast,morale>0?enemyCount:0);flush(parts[0],i);flush(parts[1],2*i);for(let k=2;k<=5;k++)flush(parts[k],gearCounts[k]);flush(parts[6],2*i);flush(parts[7],2*i);renderArrows();supportVisual()
}
function pose(){
 hero.position.set(p.x,jumpY+ride*.958+rideBob+(onWall25()?climbY:0),p.z);
 hero.visible=true
 if(cutTime>0&&cutTime<2.62&&cutTime>.47){
 let xx=camera.position.x-general.x,zz=camera.position.z-general.z,rx=p.x-general.x,rz=p.z-general.z
 if(rx*xx+rz*zz>0&&abs(rx*zz-rz*xx)<2.92*hypot(xx,zz)&&hypot(rx,rz)<7.2)hero.visible=false
 }
 hero.rotation.set(0,p.dir,0,"YXZ");head.rotation.x=0
 horsePose()
 animateRig(playerRig,{scholar,ult,attack,streak,swing,walk,speed,ride,guardPose,landTime,jumpY,running});if(climb)ladderPose();else pose16();pose19();motion22()
}
function animateRig(rig,state){
 let {body,head,arms,legs,beardJoint,ribbons,halberd,tassel,cape,plumes}=rig
 let {scholar,ult,attack,streak,swing,walk,speed,ride,guardPose,landTime,jumpY,running}=state
 let airbornePose=smooth(jumpY/.96),bend=landTime/.17
 beardJoint.rotation.x=-.12+.067*sin(time*3)
 ribbons.rotation.z=.135*sin(time*4)
 let t=time,a=attack?clamp(1-attack/swing):0,s=streak%2?1:-1,f=attack?sin(a*PI):0,h=ult<0?0:smooth(ult/.41)*(1-smooth((ult-.57)/.75)),b=sin(walk)
 let lean=attack?(-.84*sin(min(a*3,1)*PI)+1.41*sin(clamp((a-.14)/.86)*PI))*s:0;
 if(streak===4&&attack)lean=smooth(a)*TAU
 body.position.y=1.014+.014*sin(3*t)+speed*.068*abs(b)-.148*f-.22*h-.155*bend
 body.rotation.set(-.19*speed-.115*ride-.17*f-.15*h-.14*airbornePose-.15*bend,-.21+lean+b*.11*speed,.06*f*s)
 head.rotation.y=.19-.39*sin(lean)
 for(let {s,leg,knee} of legs){knee.rotation.y=0;leg.position.y=.964-.116*f-.16*h;leg.rotation.z=s*(.25+.14*f+.16*h);leg.rotation.x=b*.68*s*speed+s*.17+.12+.18*f+.27*h;knee.rotation.x=-.18-.72*speed*max(0,b*s)-.71*f-.82*h}
 for(let {s,leg,knee} of legs){
 leg.rotation.x=lerp(leg.rotation.x,s>0?1.19:.05,airbornePose)+.32*bend
 leg.rotation.x=lerp(leg.rotation.x,.81,ride)
 leg.rotation.z=lerp(leg.rotation.z,s*.773,ride)
 leg.position.x=s*(.218+.127*ride)
 leg.position.y-=.146*bend
 knee.rotation.x=lerp(lerp(knee.rotation.x,s>0?-1.47:-1.22,airbornePose)-.7*bend,-1.02,ride);knee.rotation.z=-s*.734*ride
 }
 for(let {s:i,arm,elbow} of arms){
 arm.rotation.y=0;arm.rotation.z=i*(.34*airbornePose+i>0?.46+.62*f+.38*h:.45+.32*f)
 arm.rotation.x=i>0?.055+.46*f+1.96*h:.31-b*speed*.45+.46*f
 elbow.rotation.x=i>0?.85+.28*f-.24*h:1.24
 }
 if(ride){
 let {arm,elbow}=arms[0]
 arm.rotation.x=lerp(arm.rotation.x,.83,ride);arm.rotation.z=lerp(arm.rotation.z,.081,ride)
 elbow.rotation.x=lerp(elbow.rotation.x,.92,ride)
 }
 let grip=v(0,-.38,0).applyQuaternion(arms[1].elbow.quaternion).add(v(0,-.394,0)).applyQuaternion(arms[1].arm.quaternion).add(arms[1].arm.position)
 halberd.position.copy(grip);halberd.rotation.order='YXZ';halberd.rotation.set(.09+.25*f,.22+.43*f+.41*sin(lean),.57+.045*sin(t*2)-.56*f+.96*h)
 tassel.rotation.z=.12*sin(6*t)+f*.73;specialPose(rig,state,f,a);cloth(t,max(speed,airbornePose*.9,ride*.62),f,cape,plumes)
}
