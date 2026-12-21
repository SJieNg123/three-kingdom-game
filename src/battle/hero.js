function blade(){
 let b=new Model
 b.line('#5a1713',v(-1.76,0,0),v(2.22,0,0),.043,.052,10)
 for(let s of [-1,1])for(let i=0;i<7;i++){let x=i*.24*s;b.line(i%2?brass:gold,v(x,0,0),v(x+.05,0,0),.055)}
 b.line(brass,v(-1.78,0,0),v(-1.96,0,0),.088,.005);b.line(gold,v(1.62,0,0),v(2.18,0,0),.1,.056)
 let edge=[[1.69,0],[1.8,.18],[1.5,.39],[1.93,.33],[2.32,.17],[2.5,.079],[2,.14],[1.97,0]];
 for(let s of [-1,1])for(let j of [-1,1]){
 let mid=v(1.97,s*.213,j*.075)
 for(let i=0;i<edge.length;i++){
 let p=edge[i],q=edge[(i+1)%edge.length],a=v(p[0],p[1]*s,0),d=v(q[0],q[1]*s,0)
 b.tri(a,d,mid,i<2?brass:i<5?ivory:steel);b.line(gold,a,d,.016,.014,4)
 }
 let p=v(2.3,0,.081*j),q=v(2.32,.131*s,0);b.tri(v(2.08,0,0),p,q,gold);b.tri(v(2.98,0,0),p,q,s>0?ivory:silver)
 }
 b.stone(gold,1.86,0,0,.2,.14,.145);b.stone(ruby,1.87,0,.119,.076,.074,.061)
 b.add(halberd,gilt);
 let tassel=new Model
 for(let i=0;i<17;i++){let t=rand(.42,.88),u=rand(-.1,.12);tassel.line(i%3?ruby:'#ff5733',v(0,0,0),v(-.47*t,-.5*t,u),.056,.044);tassel.line(ruby,v(-.47*t,-.5*t,u),v(-.98*t,(-.38+rand(-.22,.24))*t,u*1.3),.042,.004)}
 let o=tassel.add(halberd,gilt);o.position.x=1.6;return o
}
let tassel=blade();
function capeTex(style=0){
 let a=canvas(768,896),g=a.createLinearGradient(0,0,120,896);let colors=[['#750817','#e51713','#bf1112','#650714'],['#083328','#118352','#075c42','#052c25'],['#1b0538','#732590','#371051','#190627'],['#345462','#eef9ed','#b2d5d2','#346470']][style]
 for(let [i,t] of [0,.26,.58,1].entries())g.addColorStop(t,colors[i])
 a.fillStyle=g;a.fillRect(0,0,768,896)
 for(let i=0;i<768;i++){a.fillStyle='rgba(255,143,49,'+rand(0,.09)+')';a.fillRect(i,0,1,896)}
 a.lineWidth=6;a.strokeStyle=style===2?'#c8a6ff':'#ffae3e';a.strokeRect(22,-30,724,846);a.lineWidth=2;a.strokeRect(32,-30,704,835)
 a.translate(384,342);
 for(let s of [-1,1]){
 a.save();a.scale(s,1)
 a.fillStyle=style===3?'#1e6873':style===2?'#c298ff':'#ffb53f';a.beginPath();a.moveTo(0,-114);a.lineTo(34,-52);a.lineTo(12,30);a.lineTo(55,-15);a.quadraticCurveTo(34,60,0,153);a.fill()
 for(let i=0;i<5;i++){
 a.save();a.translate(35+i*4,22-i*29);a.rotate(-i*.13)
 a.beginPath();a.moveTo(0,28);a.bezierCurveTo(35,-22,110,5,135+i*13,-84);a.bezierCurveTo(125,7,28,-1,5,55);a.fill();a.restore()
 }
 a.beginPath();a.moveTo(25,142);a.bezierCurveTo(70,65,165,108,157,0);a.bezierCurveTo(188,110,54,116,0,217);a.fill()
 for(let i=0;i<8;i++){a.beginPath();a.moveTo(0+i*44,458);a.lineTo(23+i*44,418);a.lineTo(46+i*44,458);a.stroke()}
 a.restore()
 }
 a.resetTransform();a.globalCompositeOperation='destination-out';for(let i=0;i<45;i++){let x=rand(0,768);a.beginPath();a.moveTo(x,896);a.lineTo(x+rand(0,35),rand(768,891));a.lineTo(x+rand(1,23),896);a.fill()}
 return tex(a)
}
const cape=mesh(new T.PlaneGeometry(1,1,24,26),new T.MeshLambertMaterial({map:capeTex(),side:T.DoubleSide,alphaTest:.4}),body);
cape.frustumCulled=false;
function buildHero(){
 let b=new Model;
 b.cyl(black,0,.43,0,.48,.287,.74,12,.646)
 for(let i=0;i<5;i++){let y=.17+i*.126,r=.355+i*.029;b.cyl(steel,0,y,0,r,r-.028,.142,12,.71);b.cyl(brass,0,y-.064,0,r-.02,r-.026,.025,12,.72)}
 b.cyl(coal,0,.028,0,.366,.385,.16,12,.79)
 for(let y of [-.071,.105])b.cyl(gold,0,y,0,.392,.389,.04,12,.79)
 for(let i=0;i<12;i++){
 let a=TAU*i/12
 b.stone(gold,.384*sin(a),.02,.3*cos(a),.069,.07,.058);
 for(let j=0;j<4;j++){
 let r=.415+.046*j,y=-.122-.107*j;
 b.box(j%2?black:'#383541',sin(a)*r,y,cos(a)*r*.81,r*.54,.136,.08,0,a,0)
 b.box(j===3?gold:brass,sin(a)*(r+.013),y-.064,cos(a)*(r+.013)*.81,r*.53,.023,.082,0,a,0)
 }
 }
 b.cyl(ruby,0,.81,0,.344,.46,.148,12,.86)
 b.ball('#cf855a',0,.83,0,.17,.18,.17)
 for(let s of [-1,1]){
 b.ball(ruby,.33*s,.78,.203,.19,.11,.108)
 b.stone(gold,.33*s,.772,.28,.093,.09,.054)
 b.line(gold,v(0,.17,-.29),v(.309*s,.71,-.29),.046)
 }
 b.add(body,gilt);
 let h=new Model;h.ball('#e19364',0,.176,-.033,.213,.266,.215);h.ball(deep,0,.253,.048,.252,.264,.238);
 h.cyl(coal,0,.316,0,.18,.275,.25,12,.99);h.cyl(gold,0,.23,0,.283,.28,.072,12,.98)
 for(let i=0;i<3;i++){let r=.254+.021*i;h.cyl(black,0,.16-i*.079,.107,r-.025,r,.091,12,.65);h.cyl(brass,0,.116-i*.079,.107,r,r,.017,12,.66)}
 h.cyl(gold,0,.49,.035,.083,.194,.125,10);h.stone(ruby,0,.548,.037,.077,.096,.075)
 h.stone(deep,0,.002,-.157,.091,.089,.088)
 for(let s of [-1,1]){
 h.line(deep,v(s*.029,.188,-.256),v(.16*s,.222,-.216),.019,.015)
 h.ball(deep,.089*s,.164,-.231,.042,.014,.012)
 h.line(gold,v(.14*s,.305,-.175),v(.35*s,.489,-.095),.085,.017)
 h.line(gold,v(.096*s,.306,.199),v(.196*s,.54,.088),.063,.054)
 h.stone(gold,.22*s,.16,-.063,.06,.116,.061)
 let a=canvas(128,1024);a.fillStyle='#551419';a.fillRect(0,0,128,1024)
 for(let i=0;i<31;i++){a.fillStyle=i%2?'#17151b':'#aa2212';a.beginPath();a.moveTo(0,i*34);a.lineTo(64,i*34-38);a.lineTo(128,i*34);a.lineTo(128,i*34+32);a.lineTo(64,i*34-6);a.lineTo(0,i*34+32);a.fill()
 a.fillStyle='#ffe5a5';a.beginPath();a.ellipse(65,i*34,16,6,0,0,TAU);a.fill()}
 a.fillStyle='#fda839';a.fillRect(61,0,6,1024)
 let plume=mesh(new T.PlaneGeometry(1,1,2,36),new T.MeshLambertMaterial({map:tex(a),side:T.DoubleSide}),head);plume.frustumCulled=false;plumes.push({o:plume,s})
 let leg=group(hero,s*.218,.965,0),knee=group(leg,0,-.5,0);
 let l=new Model;l.cyl(black,0,-.215,0,.17,.139,.51);l.add(leg,gilt);
 l=new Model;l.cyl(deep,0,-.222,0,.149,.111,.398);l.ball(black,0,-.434,-.077,.158,.126,.246)
 l.stone(brass,0,0,-.084,.175,.169,.131)
 for(let i=0;i<4;i++){let r=.158-i*.009;l.cyl(i%2?steel:black,0,-.085-i*.079,0,r,r-.012,.079);l.cyl(gold,0,-.088-i*.079,0,r+.002,r,.015)}
 l.add(knee,gilt);legs.push({leg,knee,s})
 let arm=group(body,.454*s,.702,0),elbow=group(arm,0,-.394,0)
 let a1=new Model;
 a1.cyl(black,0,-.19,0,.136,.117,.407)
 for(let i=0;i<4;i++){let r=.253-.012*i,y=.049-i*.086;
 a1.cyl(black,s*.04,y,0,r-.048,r,.109,8,1.08);a1.cyl(gold,s*.04,y-.05,0,r,r+.012,.026,8,1.08)
 for(let j=0;j<6;j++)a1.stone(brass,s*(.04+r*.92*sin(j*PI/5)),y,r*cos(j*PI/5),.024,.024,.027)
 }
 a1.stone(gold,.083*s,.096,0,.241,.14,.267)
 a1.stone(black,.089*s,.125,0,.214,.132,.238)
 for(let i=-1;i<=1;i++)a1.line(gold,v(s*.14,.14,i*.14),v(s*.414,.332-abs(i)*.06,i*.22),.092,.003)
 a1.add(arm,gilt);
 let a2=new Model;a2.cyl(steel,0,-.157,0,.158,.102,.34,9);a2.ball(black,0,-.386,0,.123,.126,.131)
 for(let y of [-.028,-.276,-.34])a2.cyl(gold,0,y,0,y>-.1?.165:.124,y>-.1?.165:.133,.048,9)
 a2.add(elbow,gilt);arms.push({arm,elbow,s})
 }
 h.add(head,gilt)
}
buildHero()
