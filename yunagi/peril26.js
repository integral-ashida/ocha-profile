'use strict';
// 戻った時にだけ、床と壁の境目が変わる。
// 進行度はすべてイベント側から受け取り、停止・再開で破片が飛び直さないようにする。
const Peril26=(()=>{
 const {round:R,sin,cos,PI,floor}=Math;
 const limit=n=>Math.min(1,Math.max(0,n)),q=(u,a,b)=>limit((u-a)/(b-a));
 function ramp(u,a,b){const v=q(u,a,b);return v*v*(3-2*v)}
 function alpha(g,n,fn){if(n>0){g.save();g.globalAlpha*=limit(n);fn();g.restore()}}
 function dark(g,x,y,u){alpha(g,u,()=>{g.fillStyle='#050309';g.fillRect(x,y,416,312)})}
 function pin(g,x,y,a){
   const {line,dot}=WindowArt.pen(g),w=R(3*cos(a)),h=R(3*sin(a));
   line(x-w,y-h+1,x+w,y+h+1,'#3e0711');line(x-w,y-h,x+w,y+h,'#bd2c27');
   line(x-w,y-h,x-w/4,y-h/4,'#ff8754');dot(x+w,y+h,'#f3aea1')
 }
 function girl(g,img,x,y,action){
   const {box,line,dot}=WindowArt.pen(g);
   g.save();g.translate(R(x),R(y));g.imageSmoothingEnabled=false;
   if(!action){
     box(-8,-2,16,3,'#14120c63');box(-6,-3,12,5,'#19150e47');
     g.drawImage(img.akari,32,0,32,32,-16,-31,32,32)
   }else{
     const wave=R(3*sin(action*15));
     for(const d of [-1,1]){
       const w=d<0?wave:-wave;
       line(3*d,-9,5*d,-3+w,'#592321');line(2*d,-9,4*d,-3+w,'#ecbc95');
       box(d>0?3:-7,-4+w,4,3,'#591c21');box(d>0?3:-7,-2+w,4,1,'#f1debd')
     }
     g.drawImage(img.akari,32,1,32,23,-16,-31,32,23);
     for(const d of [-1,1]){
       const h=R(4+d*wave),l=d*10;
       line(4*d,-13,l,-15-h,'#471829');line(4*d,-12,l,-14-h,'#ffd9ad');
       box(l-1,-16-h,3,3,'#ffdfbb');dot(l,-17-h,'#ffe5d0')
     }
     box(-1,-16,2,2,'#611c22');box(-1,-15,2,1,'#a13838');
     if(action>.08)box(-6,-25,4,2,'#774030')
   }
   g.restore()
 }
 function fissure(g,img,u,p,X,Y){
   const {box,dot,fill,edge,line,rand}=WindowArt.pen(g);
   const x=R(p.x),y=R(p.y)-1,v=ramp(u,.205,.402),f=q(u,.33,.813),eye=ramp(u,.24,.7);
   dark(g,X,Y,.44*ramp(u,.08,.29));
   g.save();g.translate(x,y);
   for(let j=0;j<11;j++){
     const open=q(u,.013+j*.012,.15+j*.012),a=j*.571,steps=5+R(rand()*3);
     let xx=0,yy=0;
     for(let i=0;i<steps;i++){
       const r=(5+rand()*2)*(i+1),dx=R(r*cos(a)+rand()*5-3),dy=R((r*sin(a)+rand()*5-3)*.76);
       if(i>=steps*open){if(i===3)rand();continue}
       line(xx,yy,dx,dy,'#08060e');line(xx,yy+1,dx,dy+1,'#674837');
       if(i===3)line(dx,dy,dx+rand()*9-5,dy-6,'#08060e');
       xx=dx;yy=dy
     }
   }
   // 側壁を斜め下に延ばし、砕けた踏み板の後ろに縦穴が残る。
   if(v>0){
     let hull=[];
     for(let i=0;i<18;i++){
       const a=i*PI/9,r=(36+rand()*9)*v;
       hull.push(R(cos(a)*r),R(sin(a)*r*.56))
     }
     fill(hull,'#07060b','#735340');
     for(let j=0;j<18;j++){
       let x0=hull[2*j],y0=hull[2*j+1],x1=hull[(2*j+2)%36],y1=hull[(2*j+3)%36];
       if(y0<0){
         const d=R((13+rand()*12)*v);
         fill([x0,y0,x1,y1,x1*.57,y1+d,x0*.57,y0+d],j&1?'#2d201e':'#161219','#0d0b16');
         line(x0+1,y0+1,x1-1,y1+1,'#77533c')
       }
     }
     const grad=g.createRadialGradient(0,2,1,0,2,36);
     grad.addColorStop(0,'#000003');grad.addColorStop(1,'#00000300');box(-38,-36,76,76,grad);
   }
   for(let j=0;j<23;j++){
     const a=j*2.4,w=2+rand()*5,vv=q(u,.189+.16*rand(),.52+.16*rand()),r=R((17+rand()*17)*(1-vv**2));
     if(!vv||vv>=1)continue;
     const h=w*(1-vv),z=R(cos(a)*r),b=R(sin(a)*r*.51-40*vv+52*vv*vv);
     alpha(g,1-vv**2,()=>{
       const tilt=sin(a)*h*.6;
       fill([z-h*1.3,b-tilt,z+h*1.4,b+tilt,z+h*.6,b+tilt+h*.62,z-h*1.1,b-tilt+h*.52],'#553525','#130f17');
       line(z-h*1.3,b-tilt,z+h*1.4,b+tilt,'#a27954')
     })
   }
   // 縁が迫り、周囲の明かりが消えていく。人物だけが深く落ちる。
   dark(g,X-x,Y-y,eye*.89);
   const size=Math.max(2,R(32*(1-f**1.35))),air=R(3*sin(PI*q(u,.25,.42)));
   if(f<1){
     g.save();g.translate(0,R(6*q(u,.18,.32)+15*f-air));g.scale(size/32,size/32);
     alpha(g,1-ramp(f,.48,1),()=>girl(g,img,0,0,f));g.restore()
   }
   if(f>.08){alpha(g,1-ramp(u,.62,.83),()=>pin(g,R(-5-22*f+31*f*f),R(-20-20*f+51*f*f),f*11))}
   g.restore();dark(g,X,Y,ramp(u,.67,.86))
 }
 // 旧い石の壁。二枚の金具が合わさる瞬間だけ継ぎ目がずれる。
 function slab(g){
   const {box,line,edge,fill,dot,rand,gradient}=WindowArt.pen(g);
   box(0,0,134,146,'#100d16');
   for(let j=0;j<9;j++){
     for(let k=0;k<5;k++){
       const x=k*35-(j&1?19:0),y=j*16+1,color=['#463843','#564044','#423541','#3b303c','#342a34'][floor(rand()*5)];
       box(x,y,34,15,color);box(x,y,34,1,'#85675f');box(x,y+1,1,13,'#705957');box(x+32,y+1,2,14,'#16162050');
       box(x,y+12,34,3,'#07091039');box(x+1,y+14,31,1,'#1e1721');
       for(let h=0;h<20;h++)box(x+rand()*32,y+rand()*14,rand()*5+1,1,rand()>.54?'#e3b68212':'#080d1832')
     }
   }
   box(0,0,134,146,gradient(0,0,134,0,['#000007eb','#09061076','#310e1910']));
   for(let y of [6,74,120]){
     box(0,y-2,134,19,'#100b13');box(0,y,134,12,'#31212a');box(0,y,134,1,'#673f36');box(0,y+1,134,2,'#56392e');
     box(0,y+10,134,1,'#170e17');
     for(let x=10;x<134;x+=17){
       box(x-1,y+5,5,5,'#1b1316');box(x,y+5,3,3,'#9a795e');box(x,y+5,2,1,'#d7b88c');box(x,y+7,3,1,'#614539')
     }
   }
   for(let [x,w,c] of [[112,20,'#16131b'],[114,14,'#4b3231'],[115,1,'#725044'],[118,5,'#311919'],[124,2,'#9e724a'],[129,2,'#3a2d30'],[131,2,'#674b3a']])box(x,0,w,146,c);
   for(let y of [18,103]){
     fill([107,y,119,y-13,132,y-13,132,y+13,119,y+13],'#67503f','#1d151c');
     edge([109,y,120,y-11,131,y-11],'#ad8a5f');
     fill([112,y,121,y-8,129,y-8,129,y+8,121,y+8],'#3e2926','#271620');
     box(119,y-3,6,6,'#20161a');box(120,y-3,5,5,'#885f45');box(120,y-3,4,1,'#c99e74')
   }
   for(let j=0;j<26;j++)box(126+rand()*6,rand()*138,1,rand()*11,'#420e18a8');
   box(0,0,134,146,gradient(0,0,0,146,['#07060adb','#0c071212','#22081a05','#06040bd6']))
 }
 function crush(g,img,u,p,X,Y){
   const {box,dot,fill,line,rand,halo,gradient}=WindowArt.pen(g);
   const x=R(p.x),y=R(p.y);
   const slabArt=WindowArt.tile(g,'peril26-wall',134,146,slab);
   const move=ramp(u,.069,.325),close=q(u,.421,.562)**2,hit=q(u,.553,.616),slide=ramp(u,.628,.89);
   const shake=R(6*sin(PI*hit)*sin(u*161)),gap=R((74-53*move)*(1-close)+2*slide);
   dark(g,X,Y,.8*ramp(u,0,.2));
   g.save();g.translate(x+shake,y+R(shake*.5));
   if(hit===0)girl(g,img,0,-R(2*sin(PI*move)),0);
   for(let d of [-1,1]){
     g.save();g.scale(d,1);
     box(gap-11,-95,30,126,gradient(gap-11,0,gap+9,0,['#06030800','#1007118a','#060306']));
     g.globalAlpha=ramp(u,.01,.119);g.scale(-1,1);
     box(-460-gap,-105,370,146,gradient(-160-gap,0,-90-gap,0,['#06050af0','#090710bb','#0b071000']));
     g.drawImage(slabArt,-134-gap,-105);g.restore()
   }
   if(u>.553){
     const flood=q(u,.554,.72);
     for(let i=0;i<31;i++){
       let dx=R((rand()-.5)*36*flood),yy=R(-17+rand()*28-19*flood+29*flood**2),h=1+rand()*5;
       box(dx,yy,1,h*(1+slide),i%2?'#710a139c':'#4e0812cd')
     }
     box(-2,-28,4,63,gradient(0,-28,0,35,['#53061100','#840c1c','#38040c']));
     for(let i=0;i<37;i++){
       const v=q(u,.554,.68+.21*rand());let dx=R(106*(rand()-.5)*v),dy=R(-15+v*(rand()*48-66)+54*v**2);
       if(v<1)line(dx,dy,dx*.94,dy+1,i%5?'#a9271e':'#67202a')
     }
     for(let i=0;i<4;i++)box(1+R(rand()*6)-4,0,1,42*slide*rand(),'#931627');
     const v=q(u,.554,.76),hop=q(u,.76,.852);
     pin(g,-4-25*v-4*hop,-18+39*v*v-13*sin(PI*v)-5*sin(PI*hop),v*12.8-3*hop)
   }
   g.restore();dark(g,X,Y,ramp(u,.837,.983))
 }
 // 読んだ人の肖像が、見開きの挿絵に刷り込まれる。
 function cover(g){
   const {box,gradient,fill,line,edge,rand,oval}=WindowArt.pen(g);
   box(0,0,134,181,'#151016');box(1,1,132,179,'#69452c');
   box(2,2,130,177,gradient(0,0,134,168,['#562127','#231018','#481626','#180c18']));
   for(let j=0;j<1200;j++)box(rand()*131,rand()*176,rand()*3,1,j%2?'#a9644b18':'#1205183d');
   for(let d of [9,12]){
     edge([d,d,133-d,d,133-d,180-d,d,180-d,d,d],d===9?'#bf8e58':'#793732')
   }
   for(let i=0;i<4;i++){
     g.save();g.translate(i&1?133:0,i&2?180:0);g.scale(i&1?-1:1,i&2?-1:1);
     fill([2,2,32,2,27,9,18,14,9,26,2,32],'#94623d','#341d1b');
     edge([3,26,7,19,20,6,28,3],'#f0c374');edge([4,14,11,10,13,4],'#664329');
     box(5,5,3,3,'#412a25');box(5,5,2,2,'#efb75a');
     g.restore()
   }
   for(let d of [39,37,32])oval(67,90,d,d+12,d===39?'#947347':d===37?'#3f1520':'#171021');
   for(let j=0;j<24;j++){
     const a=PI*j/12;line(67+34*cos(a),90+44*sin(a),67+36*cos(a),90+47*sin(a),'#d9ae72')
   }
   fill([41,90,54,83,62,80,68,83,73,80,94,90,77,99,62,101],'#b68651','#562929');
   edge([41,90,68,91,94,90],'#381a1b');
   for(let j=0;j<9;j++){let x=49+j*4;line(x-1,88,x+1,94,'#4e2b22')}
   box(5,34,1,112,'#a0724994');box(6,34,2,112,'#130911')
 }
 function leaf(g){
   const {box,gradient,edge,line,rand,oval,fill}=WindowArt.pen(g);
   box(0,0,126,174,gradient(0,0,126,0,['#826346','#c9a47b','#dcbd89','#e2bf95','#b08a6e','#492e2b']));
   box(0,0,126,174,gradient(0,0,0,174,['#56231e58','#24101a00','#75432814','#51221f66']));
   for(let i=0;i<1200;i++)box(rand()*125,rand()*171,rand()*2,1,i%2?'#7b372726':'#ffdf9b2b');
   for(let i=0;i<54;i++)oval(rand()*122,rand()*173,rand()*3,rand()*4,'#61222122');
   for(let d of [5,8])edge([d,d,125-d,d,125-d,173-d,d,173-d,d,d],'#542724');
   for(let sy of [1,-1]){
     g.save();if(sy<0){g.translate(0,173);g.scale(1,-1)}
     for(let x of [12,109]){
       box(x,12,5,5,'#43192b');box(x+1,13,3,3,'#ad734b');
       for(let j=0;j<3;j++)line(x+7-j,12,x,19-j,'#6b2526')
     }
     for(let d=0;d<2;d++){
       const y=15+3*d;line(25,y,47,y,'#855238');line(77,y,100,y,'#855238');
       fill([50,y,62,y-3,74,y,62,y+2],'#672d25')
     }
     for(let i=0;i<4;i++){
       const lo=18+rand()*12,hi=84+rand()*18;
       for(let x=lo;x<hi;x+=2+rand()*4){
         const h=1+rand()*2;box(x,25+i*5,1+rand()*4,h,'#542624ab')
       }
     }
     g.restore()
   }
   // 香草の飾り罫。墨が濡れている。
   for(let s of [-1,1]){
     g.save();g.translate(62,87);g.scale(s,1);
     for(let j=0;j<56;j++){
       const y=j-28,x=42+R(4*cos(y*.13));
       box(x,y,1,1,'#572521');
       if(!(j%7)){line(x,y,x-5,y-4,'#642722');line(x,y+1,x+4,y-4,'#642722')}
     }
     g.restore()
   }
 }
 function face(g,x,y,t){
   const {box,oval,fill,edge,line,rand,halo}=WindowArt.pen(g);
   const height=R(3+35*ramp(t,.371,.568)-33*ramp(t,.649,.729));
   const w=R(37+18*ramp(t,.29,.506));
   g.save();g.translate(x,y);
   const top=[],bottom=[];
   for(let j=0;j<=2*w;j++){
     const dx=j-w,v=dx/w,arc=1-v*v,r=R(height*arc**.57),b=R((7+3*sin(t*8))*arc);
     const ty=b-r,by=b+r;
     top.push(dx,ty);bottom.push(dx,by);
     box(dx,ty-4-rand()*3,1,by-ty+8+rand()*4,'#621727');
     box(dx,ty-1,1,by-ty+3,'#2a0b1a');
     if(j%5===3)box(dx,by+2,1,rand()*13+2,'#68171aab')
   }
   oval(1,3,w-2,height,'#080510');
   for(let j=2;j<top.length-3;j+=10){
     let x=top[j],a=top[j+1],b=bottom[j+1],h=R(Math.min(2+(b-a)*.32,9+rand()*6));
     fill([x,a,x+5,a,x+2,a+h],'#ebcd9b','#4f2421');
     fill([x,b,x+5,b,x+4,b-h*.72],'#c0916e','#42191c');
     line(x+1,a+1,x+2,a+h*.5,'#fff2bc')
   }
   if(height>14){
     halo(0,2,24,'#6618208e');
     for(let i=0;i<28;i++)box(Math.round(rand()*30-15),rand()*20-8,1,1,'#ffdf812e')
   }
   edge(top,'#320813');edge(bottom,'#3d101b');
   g.restore()
 }
 function openBook(g,img,u){
   const {box,line,rand,fill,edge,halo,oval,gradient}=WindowArt.pen(g);
   const hide=1-ramp(u,.904,1),gain=ramp(u,0,.076);
   const page=WindowArt.tile(g,'peril26-leaf',126,174,leaf);
   const leather=WindowArt.tile(g,'peril26-bind',134,181,cover);
   dark(g,0,0,gain*.96);
   const close=ramp(u,.636,.739),approach=ramp(u,.29,.59),width=R(133*cos(close*PI));
   const slam=sin(PI*q(u,.728,.786));
   const c=208+R(65*close);
   g.save();g.translate(c,155+R(12*(1-gain)+slam*3));
   g.globalAlpha=gain*hide;
   halo(-47,-15,193,'#8e291e60');halo(48,41,130,'#7e191d55');
   function side(w,front){
     if(!w)return;
     g.save();
     if(front){g.scale(-w/134,1);g.translate(-134,-91)}
     else {g.scale(w/134,1);g.translate(0,-91)}
     g.drawImage(leather,0,0);
     if(front){
       for(let n=4;n>=1;n--){box(6,4+n,128,174,n%2?'#603c33':'#b18b61')}
       g.drawImage(page,8,2);
     }else{
       box(127,1,6,179,'#260d1a');
       for(let i of [8,15,46,139,166]){box(126,i,7,4,'#563323');box(126,i,7,1,'#e0a06b')}
     }
     g.restore()
   }
   side(-134,true);side(width,width>0);
   if(width>0){
     g.save();g.beginPath();g.rect(-125,-85,125+width*.92,167);g.clip();
     // 見開きの左に明莉の絵が浮かび、右ページの口に引かれる。
     const x=-63+R(73*ramp(u,.515,.688)),y=R(32-3*sin(approach*PI));
     oval(-63,0,38,43,'#301420ab');oval(-63,0,36,41,'#a67558');
     for(let h=-31;h<=31;h+=9)line(-63+h,-22,-63+h,28,'#612d284c');
     for(let j=0;j<86;j++){const xx=-94+rand()*61,yy=rand()*51-22;line(xx,yy,xx+4,yy-4,'#481e242d')}
     const h=R(75*ramp(u,.119,.337));
     g.save();g.beginPath();g.rect(-114,-40,180,h);g.clip();
     oval(x,28,23,4,'#28101aab');
     g.save();g.translate(x,y-3);g.scale(2,2);girl(g,img,0,0,u>.52?u-.51:0);g.restore();
     box(x-17,-30,35,62,'#70291c25');
     if(u>.417&&u<.64){box(x-2,-4,4,4,'#50101b');box(x-2,-1,3,1,'#f18472')}
     g.restore();
     g.save();g.scale(width/134,1);
     face(g,61,-2,u);
     g.restore();
     for(let d of [-1,1]){
       let trunk=R(96*approach);
       for(let i=0;i<trunk;i++){
         const xx=43-i,yy=d*(5+7*sin(i*.095+5*u)+9*i/trunk);
         box(xx,yy,1,4,d===1?'#511520':'#2e0d17');
         box(xx,yy+1,1,1,'#9e2124')
       }
     }
     if(u>.22)box(-2,-88,3,177,'#2b0b1680');
     g.restore()
   }else{
     if(u>.739){
       const run=q(u,.74,.88),hop=sin(PI*q(u,.867,.924));
       pin(g,-83-11*run,88+21*run*run-5*hop,run*7.2+hop*.7);
       for(let j=0;j<19;j++){
         let x=-123+rand()*91;
         box(x,86,rand()*3,rand()*20*q(u,.737,.95),'#681421')
       }
     }
   }
   g.restore()
 }
 function over(g,images,s,t,m,x,y){
   const k=s.fx?.kind,u=s.fx?.u;
   if(k!=='void26'&&k!=='crush26')return;
   g.save();g.imageSmoothingEnabled=false;
   (k==='void26'?fissure:crush)(g,images,u,s.kids[0],x,y);
   g.restore()
 }
 function board(g,images,s,t){
   if(s.fx?.kind!=='book26')return;
   g.save();g.imageSmoothingEnabled=false;g.scale(g.canvas.width/416,g.canvas.height/312);
   openBook(g,images,s.fx.u);g.restore()
 }
 return {over,board}
})();

