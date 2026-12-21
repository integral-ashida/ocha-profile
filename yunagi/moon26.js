'use strict';
// 月の廊下。隣り合う管は端が一致したときのみ水を通す。北東南西を１、２、４、８で表す。
const Moon26=(()=>{
 const {sin,cos,PI,round:R}=Math,{tile,pen}=WindowArt;
 const ease=(t,a,b)=>{let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
 const dark='#0b0914',bronze='#986048',gold='#ebbc71',pale='#fff6cb',water='#8ae7ff';
 function flow(masks){
   let n=0,enter=8,route=[];
   while(route.length<12&&masks[n]&enter){
     if(route.includes(n))break;
     route.push(n);
     const out=masks[n]^enter;
     if(out===2&&n===11){route.push(12);break}
     if((out===2&&n%4===3)||(out===8&&n%4===0))break;
     n+=({1:-4,2:1,4:4,8:-1})[out];
     enter=({1:4,2:8,4:1,8:2})[out];
   }
   return route
 }
 function pipe(g,x,y,w){
   const {box,gradient}=pen(g);
   box(x,y-4,w,9,dark);box(x,y-3,w,7,gradient(0,y-3,0,y+4,['#483036','#98644b','#5b3833','#311c24']));
   box(x,y-2,w,1,'#be8d6966');
   for(let i=x+7;i<x+w-3;i+=43){
     box(i-1,y-6,6,13,dark);box(i,y-5,4,11,bronze);box(i,y-3,4,2,'#cf9566');box(i,y+2,4,3,'#43292c')
   }
 }
 function daruma(g){
   const {box,dot,line,edge,oval,disc,gradient,fill,rand}=pen(g);
   oval(29,67,29,6,'#05040a9c');box(3,57,52,12,dark);box(5,58,48,8,'#754538');
   for(let y of [59,64,67])box(5,y,48,1,y===64?'#3e1f24':bronze);
   oval(29,58,24,4,'#250d18');oval(29,55,22,4,'#a53a29');
   const red=gradient(4,17,55,38,['#47122a','#9d1c22','#da3429','#8f101f','#510f20']);
   oval(29,35,26,26,dark);oval(29,22,21,20,dark);oval(29,35,25,25,red);oval(29,23,21,20,red);
   for(let i=0;i<110;i++){
     const a=rand()*2*PI;box(29+sin(a)*(18+5*rand()),35+cos(a)*(17+6*rand()),1,1,rand()>.5?'#ffbc505c':'#30051e61')
   }
   for(let j=0;j<2;j++){
     g.save();if(j){g.translate(58,0);g.scale(-1,1)}
     edge([10,20,13,12,20,7,26,6],'#fa6740');
     edge([8,44,14,51,17,51],gold);edge([10,40,13,45,18,47],gold);
     edge([12,39,17,42,20,45],gold);g.restore()
   }
   oval(29,23,19,15,'#671622');oval(29,23,18,14,gradient(0,10,0,39,['#ba7147','#fedca3','#db9c66','#894127']));
   for(let i of [-1,1]){
     let x=29+8*i;
     disc(x,22,6,'#522325');disc(x,22,5,'#fffadb');disc(x,22,3,'#190e1b');dot(x-i,21,pale);
     edge([29+i,19,x,15,x+6*i,14,x+8*i,17,x+6*i,15,x+3*i,16,x+2*i,16,29+3*i,20],dark);
     edge([29+i,17,x-2*i,13,x+3*i,13],dark);
     edge([x+6*i,22,x+8*i,27,x+7*i,29,x+7*i,27,x+5*i,25],dark);
     fill([29+i,28,x,30,x+3*i,29,x+5*i,28,x+3*i,31,x,32,29+i,30],dark);
     line(29+2*i,34,29+6*i,33,dark);line(29+5*i,55,29+7*i,50,gold)
   }
   line(27,26,31,26,'#8e3f30');
   // 胴の「目」
   box(25,41,9,12,gold);box(27,42,5,10,'#801326');
   box(27,45,5,1,gold);box(27,48,5,1,gold)
 }
 function iris(g,x,y,u,delta,panic=false){
   const {oval,disc,dot,edge,line,halo,gradient}=pen(g);
   const h=R(15*u);
   if(!h){edge([x-21,y-2,x-11,y+1,x+5,y+2,x+21,y-2],'#734050');return}
   oval(x,y,23,h+4,'#0a030e');oval(x,y+1,23,h+2,'#9d252d');
   oval(x,y,22,h,gradient(0,y-h,0,y+h,['#451425','#cb7760','#fff1c6','#e08760','#4c0e20']));
   g.save();g.beginPath();g.rect(x-17,y-h,34,h*2+1);g.clip();
   for(let i of [1,-1])for(let j of [-1,1])edge([x+19*i,y-1,x+17*i,y+3*j,x+12*i,y+4*j,x+8*i,y+7*j],'#9d3038');
   let px=x+R(delta*6);
   disc(px,y,11,'#4b1924');disc(px,y,9,panic?'#e81219':'#a70b22');
   for(let j=0;j<15;j++){
     const a=j/15*PI*2;line(px+sin(a)*5,y+cos(a)*5,px+sin(a)*8,y+cos(a)*8,j%2?'#652133':'#f52725')
   }
   oval(px,y,3,10,'#0e0310');disc(px-3,y-4,2,'#ffdeb4');dot(px+4,y+5,pale);g.restore();
   halo(x,y,43,'#ce1a2226')
 }
 function roundFrame(g){
   const {line,box,disc,oval,edge,dot,rand,gradient}=pen(g);
   box(5,9,62,75,dark);box(7,11,58,69,gradient(8,0,66,0,['#594458','#282337','#201d2b','#564059']));
   for(let i=0;i<3;i++){
     box(3-i,6-i,66+i*2,1,['#352739',bronze,dark][i]);box(3-i,81+i,66+i*2,1,['#43354b',bronze,dark][i])
   }
   for(let i of [8,61]){box(i,10,3,69,'#160f20');box(i+1,11,1,68,bronze)}
   for(let [x,y] of [[14,16],[14,72],[58,16],[58,72]]){disc(x,y,3,dark);disc(x,y,2,'#755041');dot(x,y-1,'#e4a965')}
   for(let [r,c] of [[35,dark],[34,'#97654c'],[33,'#543633'],[31,dark],[30,'#bc905a'],[29,'#704837'],[28,'#311b27'],[26,dark]])disc(36,44,r,c);
   for(let i=0;i<16;i++){
     let a=PI*i/8,x=R(36+sin(a)*32.7),y=R(44+cos(a)*32.7);
     disc(x,y,1,dark);dot(x,y,bronze);dot(x,y-1,gold)
   }
   for(let i=0;i<150;i++)dot(36+rand()*30-15,44+rand()*40-20,'#708dd529');
   edge([17,40,24,29,32,25],'#aeceff63');edge([41,65,50,59,55,53],'#adcbff39')
 }
 function prop(g,img,s,t,o){
   const id=o.id,d=s.dusk,e=s.eye,fx=s.fx;
   if(!id.startsWith('moon'))return false;
   const x=o.x,y=o.y,{box,oval,line,disc,gradient,edge,halo}=pen(g);
   if(id==='moonPanel'){
     pipe(g,0,96,288);
     box(x-50,25,100,91,dark);box(x-48,27,96,85,bronze);box(x-46,29,92,81,'#2c2330');
     let mask=d.plumbing||[5,3,9,6,3,12,10,10,6,5,6,9],filled=flow(mask);
     g.save();g.translate(x-40,39);
     for(let i=0;i<12;i++)joint(g,(i%4)*20+10,((i/4)|0)*20+10,mask[i],!d.drain&&filled.includes(i),false,20);
     g.restore();
     if(!d.drain){halo(x-43,51,23,'#6acdff91');disc(x-43,50,2,pale)}
   }else if(id.startsWith('moonEye')){
     g.drawImage(tile(g,'moonEyeWindow',72,88,roundFrame),x-36,y-88);
     if(!d.drain){
       const u=fx?.kind==='moonCaught'?1:e?.phase==='turn'?ease(e.u,.23,1):e?.phase==='away'?1-ease(e.u,0,.69):e?.phase==='look'?1:0;
       iris(g,x,y-44,u,Math.tanh(((s.kids[0]?.x||0)-x)/66))
     }
     pipe(g,x-90,101,180);if(x===126)pipe(g,8,101,28)
   }else if(id==='moonRed'){
     let u=fx?.kind==='moonCaught'?1:e?.phase==='look'?1:e?.phase==='turn'?e.u:e?.phase==='away'?1-e.u:0;
     const a=Math.sin(u*PI),turn=R(a*4);
     g.drawImage(tile(g,'moonDoll',58,74,daruma),x-29,y-72-turn);
     if(u<.58||d.drain){
       for(let j of [-1,1]){oval(x+8*j,y-50-turn,5,5,'#e4bc82');line(x+4*j,y-50-turn,x+12*j,y-50-turn,dark)}
     }
     if(u>.62)halo(x,y-51-turn,31,'#ff290f54');
   }else if(id.startsWith('moonTap')){
     const bit=Number(id.slice(-1)),set=d.drain||!!(d.moonTap&bit),twist=fx?.kind==='moonTwist'&&fx.bit===bit;
     Eclipse.prop(g,img,{dusk:{drain:set},fx:twist?{kind:'drain',u:fx.u*.54}:null},t,{id:'grate',x,y});
     if(set&&!twist){disc(x,y-23,4,'#18515d');disc(x,y-23,2,water);halo(x,y-23,15,'#8eceffa9')}
   }else return false;
   return true
 }
 function over(g,img,s,t,m,x,y){
   if(!['watch25','basin25','moonPump'].includes(m.key))return;
   const {box,line,halo,oval,fill,disc,rand,gradient,edge}=pen(g);
   if(m.key==='basin25'){pipe(g,151,101,123);return}
   if(m.key!=='watch25')return;
   const d=s.dusk,e=s.eye,fx=s.fx;
   const u=fx?.kind==='moonCaught'?1:e?.phase==='turn'?e.u:e?.phase==='away'?1-e.u:e?.phase==='look'?1:0;
   if(!d.drain){
     for(let i of [1,2]){
       const retract=d.moonTap&i;
       const k=fx?.kind==='moonBolt'&&fx.bit===i?ease(fx.u,.18,.58):retract?1:0;
       const a=843,b=38+i*17;
       box(a-34,b-6,11,13,dark);box(a+24,b-6,11,13,dark);
       for(let j of [-1,1]){
         let start=R(a+j*(27*k-1)),len=30-R(26*k);
         box(j<0?start-len:start,b-4,len,9,dark);box(j<0?start-len:start,b-3,len,7,gradient(0,b-3,0,b+3,['#a6998f','#53515a','#272538']))
       }
       disc(a-29,b,5,dark);disc(a-29,b,4,k===1?water:'#d34524');disc(a-29,b,2,dark)
     }
     for(let j of [216,576])if(!(d.moonTap&(j===216?1:2))){
       let a=sin(t*3+j);if(a>0){
         line(j-a*4,89,j+a*4,89,pale);line(j,89-a*4,j,89+a*4,pale);halo(j,89,14,'#ffda7a77')
       }
     }
     g.save();g.globalAlpha=.16+u*.84;
     for(const X of [126,306,486,666]){
       if(X<x-110||X>x+516)continue;
       let v=gradient(0,97,0,211,['#ff182714','#e91d1c40','#d0061922']);
       halo(X,52,78,'#fa07093c');
       fill([X-16,100,X+16,100,X+87,209,X-87,209],v);
       if(u>.65)line(X-79,205,X+79,205,'#ff361732')
     }
     if(e?.phase==='look')box(8,103,721,104,'#be131a2c');
     g.restore()
   }
   if(fx?.kind==='moonCaught'){
     const f=fx.u,a=s.kids[0],X=a.x,Y=a.y-15,z=ease(f,.03,.29),sink=ease(f,.36,.55),k=1-ease(f,.65,.87);
     g.save();g.translate(R(X),R(Y));
     halo(0,0,78,'#ee182b73');
     for(let j of [-1,1]){
       g.save();g.scale(1,j);
       let r=R(29-27*sink);
       oval(0,r+9,30*z*k,16*z*k,dark);
       for(let n=-4;n<=4;n++){
         const y=r+Math.abs(n)*2;
         fill([n*6-3,y+3,n*6+3,y+3,n*6+Math.sign(n),y-(12+rand()*6)*z],n%2?'#dabe9c':'#af978f')
       }
       g.restore()
     }
     if(sink>.84){
       oval(0,0,18,18,dark);iris(g,0,0,1,0,true);
       for(let i=0;i<43;i++){
         const a=rand()*PI*2,r=ease(f,.47,.73)*(25+rand()*52);
         box(cos(a)*r,sin(a)*r*.65,1+rand()*2,1+rand()*3,'#981527')
       }
     }
     g.restore();
     if(f>.8){g.save();g.globalAlpha=ease(f,.8,1);box(x,y,416,312,dark);g.restore()}
   }
 }
 function joint(g,x,y,bits,wet,sel,size=54){
   const {box,line,edge,disc,gradient,halo}=pen(g),w=size/2,r=size===54?8:3;
   box(x-w,y-w,size,size,dark);
   box(x-w+1,y-w+1,size-2,size-2,gradient(x-w,y-w,x+w,y+w,sel?['#cfa255','#79634a','#583e2c']:['#433342','#262438','#131225']));
   if(size===54)for(let i of [-1,1])for(let j of [-1,1]){
      let a=x+i*22,b=y+j*22;disc(a,b,2,dark);disc(a,b,1,bronze);box(a-1,b-1,2,1,'#c0955a')
   }
   const d=[0,1,2,3],dx=[0,1,0,-1],dy=[-1,0,1,0];
   for(const [p,c] of [[r+1,dark],[r,bronze],[r-1,'#cb9366'],[r-2,'#503338'],[r-3,wet?water:'#0d0e20']]){
      if(p<0)continue;
      for(let j of d)if(bits&1<<j){
        box(x+Math.min(dx[j]*w,0)-(dx[j]?0:p),y+Math.min(dy[j]*w,0)-(dy[j]?0:p),dx[j]?w:2*p+1,dy[j]?w:2*p+1,c)
      }
      disc(x,y,p,c)
   }
   if(size===54)for(let j of d)if(bits&1<<j){
      g.save();g.translate(x,y);g.rotate(j*PI/2);box(-10,-24,21,6,dark);box(-9,-23,19,4,bronze);box(-8,-22,16,1,gold);g.restore()
   }
   if(wet)halo(x,y,w,'#29bbff68');
   if(sel)for(let i of [-1,1])for(let j of [-1,1]){
      g.save();g.translate(x,y);g.scale(i,j);box(14,24,12,2,pale);box(24,14,2,12,pale);g.restore()
   }
 }
 function board(g,img,s,t){
   if(s.board?.type!=='moonPipe')return;
   const {box,line,disc,oval,halo,gradient,rand,fill}=pen(g),b=s.board,d=s.dusk;
   g.save();g.scale(g.canvas.width/416,g.canvas.width/416);g.imageSmoothingEnabled=false;
   box(0,0,416,312,'#030412ed');halo(208,156,184,'#3f455783');
   box(86,63,244,190,dark);box(88,65,240,186,gradient(87,66,330,248,['#cf9351','#654043','#392831','#c49560']));
   box(90,67,236,182,'#301f25');box(95,72,226,172,bronze);box(97,74,222,168,dark);
   for(let i=0;i<1000;i++)box(89+rand()*236,66+rand()*184,1,1,'#130d2183');
   pipe(g,25,104,75);pipe(g,316,212,71);
   box(23,100,77,7,water);halo(49,101,50,'#69ceef52');
   for(let i of [38,54,70]){let x=i+(t*19)%14;line(x-3,101,x,103,'#296783');line(x-3,105,x,103,'#296783')}
   oval(31,104,20,22,dark);disc(31,104,18,bronze);disc(31,104,16,'#24304b');disc(31,104,12,pale);disc(36,99,10,'#24304b');
   if(b.clear)box(316,209,62,7,water);
   box(365,206,14,18,dark);box(367,208,10,15,bronze);box(363,221,18,5,dark);box(364,222,16,3,gold);
   for(let j=0;j<5;j++)box(348+j*11,257,5,6,'#665752');
   if(b.clear){box(368,226,9,31,water);halo(372,241,33,'#81d7ff90')}
   else disc(372,227+((t*35)%26),2,water);
   for(let i=0;i<12;i++)joint(g,127+i%4*54,104+Math.floor(i/4)*54,d.plumbing[i],b.filled.includes(i),!b.clear&&b.index===i);
   g.restore()
 }
 return {prop,over,board,flow}
})();

