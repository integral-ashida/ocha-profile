'use strict';
// 外から見上げる窓。人物、影、窓桟、反射を別々に描き、カメラと打音を同期させる。
const Finale=(()=>{
 const W=416,H=312, frames=new WeakMap(), {round:R,abs:A,sin:S,cos:C,PI}=Math;
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(x,a=0,b=1)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
 const mix=(x,y,k)=>x+(y-x)*k,knocks=[.62,1.1,3.28,3.67,4.02,5.45,5.80,6.34];
 function init(img,create){
   const make=(w,h)=>{let c=create(w,h).getContext('2d');c.imageSmoothingEnabled=false;return c};
   const v=make(W,H);
   function box(g,col,x,y,w=1,h=1){
     g.fillStyle=col;g.fillRect(R(x),R(y),R(w),R(h))
   }
   const blend=(g,col,x=0,y=0,w=W,h=H)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   function glow(g,x,y,r,c,sy=1){
     g.save();g.translate(x,y);g.scale(1,sy);
     const a=g.createRadialGradient(0,0,0,0,0,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
     blend(g,a,-r,-r,r*2,r*2);g.restore()
   }
   // ピクセルの輪郭。細い影もスムージングなしで塗る。
   function tools(g){
     const dot=(col,x,y,w,h)=>box(g,col,x,y,w,h);
     function line(col,p,w=1){
       g.fillStyle=col;const d=(w-1)>>1;
       for(let j=2;j<p.length;j+=2){
         const a=p[j-2],b=p[j-1],x=p[j],y=p[j+1],n=Math.max(1,Math.ceil(Math.max(A(a-x),A(b-y))));
         for(let i=0;i<=n;i++)g.fillRect(R(mix(a,x,i/n))-d,R(mix(b,y,i/n))-d,w,w)
       }
     }
     function poly(col,p){
       let max=-1000,min=1000;
       for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
       g.fillStyle=col;
       const a=[];
       for(let y=Math.ceil(min);y<max;y++){
         a.length=0;
         for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
           let b=p[k+1],d=p[j+1];
           if((b<=y&&d>y)||(b>y&&d<=y))a.push(R(mix(p[k],p[j],(y-b)/(d-b))))
         }
         a.sort((x,y)=>x-y);
         for(let i=1;i<a.length;i+=2)g.fillRect(a[i-1],y,Math.max(1,a[i]-a[i-1]),1)
       }
     }
     function oval(col,x,y,w,h){
       g.fillStyle=col;
       for(let f=-Math.ceil(h);f<=h;f++){
         let d=R(Math.sqrt(Math.max(0,1-f*f/(h*h)))*w);g.fillRect(R(x)-d,R(y)+f,d*2+1,1)
       }
     }
     return {poly,line,dot,oval}
   }
   // 二階の窓一枚は庭の原画で１４３×１２０。最後までこの枠から出ない。
   const pane=make(143,120),room=make(143,120),surface=make(143,120);
   const pale='#ead3a6',bone='#bca390',russet='#604857',shadow='#201524';
   function prepare(){
     const {poly:p,line:l,dot:d}=tools(room);
     blend(room,'#151321',0,0,143,120);
     glow(room,88,73,97,'#b96541b8',.79);glow(room,80,100,57,'#e4733f99',.95);
     // 反対側の壁。西の窓を通った光が四角く差し込む。
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       let x=33+i*29,y=55+j*24-9*i;
       p('#f8974c44',[x,y,x+26,y-8,x+26,y+14,x,y+22])
     }
     d('#38233359',0,101,143,1);d('#361a284f',0,103,143,5);
     for(let i=6;i<143;i+=7)d('#3522382a',i,0,1,120);
     const salt=room.createLinearGradient(0,0,0,120);
     salt.addColorStop(0,'#211122e9');salt.addColorStop(.52,'#21102350');salt.addColorStop(1,'#0c0c16ac');
     blend(room,salt,0,0,143,120);
     const F=tools(surface),rect=F.dot,segment=F.line;
     // ガラスに山際と梢を映し、人物より手前に置く。
     const sky=surface.createLinearGradient(0,0,0,120);
     sky.addColorStop(0,'#654053e4');sky.addColorStop(.29,'#ea775f70');sky.addColorStop(.55,'#743a431b');sky.addColorStop(1,'#25203d48');
     blend(surface,sky,0,0,143,120);
     for(let n=0;n<12;n++){
        const x=7*n-2,y=46+Math.round(S(n*8)*2);
        F.poly('#45243351',[x-1,y+2,x+4,y-1,x+9,y-2,x+13,y+1,x+9,y+6,x+6,y+7])
     }
     for(let i=0;i<18;i++){
       let x=124-i*3,y=i*5;
       segment('#251b3330',[x+9,y-10,x-5,y+5],2);
       if(i%3===0)segment('#251b3330',[x,y,x+18,y-15,x+32,y-13],1);
       for(let j=0;j<7;j++){
         let u=x+R(18*S(91*j+i))+9,v=y+R(12*C(98*i+j));
         F.poly('#19182826',[u,v,u+5,v-2,u+1,v+1,u-1,v+1])
       }
     }
     for(let n=0;n<73;n++){
       const x=(n*191+27)%143,y=(n*37+8)%120;
       rect('#ffdcaa23',x,y,1,1);
       if(n%9===0)segment('#fff3df1c',[x,y,x-2,y+6])
     }
     F.poly('#fcd9a310',[15,120,67,0,70,0,21,120]);
     F.poly('#ffd0ac0d',[64,120,115,0,124,0,82,120]);
     for(let i=0;i<2;i++){
       surface.save();if(i){surface.translate(143,0);surface.scale(-1,1)}
       const r=i?34:35;
       F.poly('#352532',[0,0,r,0,r-2,21,r-5,35,r-11,60,r-22,81,r-29,90,r-22,120,0,120]);
       F.poly('#83625e',[1,0,r-2,0,r-6,21,r-9,35,r-16,60,8,79,5,91,9,120,0,120]);
       for(let j=0;j<5;j++){
         const x=r-5-j*6,y=89;
         segment('#492e3a',[x-3,0,x-5,14,x*.67,46,x*.31,73,3,y],4);
         segment('#a48169',[x,0,x-3,20,x*.69,46,x*.35,73,3,y],1);
         segment('#e6876645',[x-1,0,x-4,20,x*.72,46,x*.35,73,3,y],2)
       }
       segment('#c88f6e',[r,0,r-3,26,r-7,43,r-12,60,r-23,80,r-29,89,r-22,120],1);
       segment('#67404c',[6,92,7,105,9,120],2);
       rect('#e59b64',1,90,5,1);rect('#4a2c37',2,91,5,1);
       surface.restore()
     }
     // 原画と同じ位置の窓桟。長い柱を一本だけ手前へ。
     for(let x of [0,39,72,104,142]){
       rect('#0d0a12a6',x-3,0,5,120);rect('#180f1d',x-1,0,3,120);
       rect('#73413b',x,0,1,120);rect('#b77752',x+1,0,1,120);
       for(let i=0;i<7;i++)rect('#3320319c',x+1,(i*47+3*x)%120,1,6)
     }
     for(let y of [0,30,60,90,119]){
       rect('#19101ae9',0,y-1,143,4);rect('#95543e',0,y-1,143,1);rect('#52343a',0,y,143,1);
       for(let x of [0,39,72,104,142]){
         rect('#190f1c',x-1,y-1,1,3);rect('#724139',x,y-1,1,2);rect('#b46b4f',x+1,y-1,1,2)
       }
       for(let i=0;i<16;i++)rect('#eb904e5a',(i*31+y)%143,y-1,4,1)
     }
   }
   prepare();
   function rhythm(t,k,delta=0){
     // ふりかぶる動きはゆっくり、ガラスに触れる直前だけ急に伸びる。
     const d=t-k-delta;
     return ease(d,-.11,0)*(1-ease(d,.055,.235))
   }
   function figure(g,t,headX,headY,twist,strength,light){
     const {line:l,dot:d,poly:p,oval:o}=tools(g);
     const branch=R(twist*3),offset=R(S(t*3)*1.2),hem=R(1.8*C(t*3)+strength*3);
     g.save();g.translate(headX,headY);
     // 首筋と肩。頬のごく一部にだけ外からの光が届く。
     p('#140e1c',[-19,50,-17,26,-13,21,-5,18,-4,11,4,11,6,17,15,20,18,24,19,52]);
     p(russet,[-17,50,-16,26,-12,21,-5,20,-4,13,4,13,6,18,14,21,16,24,17,52]);
     p('#a06a52',[5,16,14,20,17,23,18,35,16,29,13,22,6,20]);
     p('#1e1b2d',[-14,50,-12,21,-8,20,-5,24,5,24,9,19,12,20,14,50]);
     p('#41506b',[-13,49,-11,21,-9,21,-6,25,0,26,6,25,9,19,11,20,13,49]);
     p('#718199',[9,21,11,20,12,31,10,30,10,28,6,34,8,26,1,27,6,25]);
     p('#2b2f48',[-13,48,-12,31,-8,26,-9,43,-4,32,-6,48]);
     l('#9f8c80',[-9,22,-6,25,0,26,6,25,9,20]);
     for(let y of [29,35,41]){d('#1f1a29',0,y,2,2);d('#b5a599',1,y,1,1)}
     const cheek=R(-1.4*twist);
     g.translate(cheek,0);
     p('#120d1c',[-17,14+hem,-17,-4,-14,-12,-9,-16,-4,-18,4,-18,9,-16,13,-12,16,-6,17,4,18+offset,13-hem,15+offset,16-hem,10,17,5,15,-7,16,-11,15+hem]);
     p('#2c1c2d',[-11,-11,-5,-16,3,-17,9,-15,13,-11,15,-5,15,6,12,1]);
     p('#704035',[2,-18,8,-17,13,-12,15,-7,17,4,17+offset,11-hem,14,5,13,-7,11,-12]);
     p('#b36341',[6,-17,10,-16,14,-11,16,-6,14,-8,10,-15]);
     p('#2a1c28',[-16,14+hem,-15,-8,-12,-12,-13,-2,-12,9,-14,11+hem]);
     // 目は庇の影に沈む。口もとは半開き。
     g.save();g.translate(-branch,0);
     p('#66404a',[-11,-3,-8,-8,6,-7,10,-4,11,0,9,9,4,14,0,15,-5,13,-9,10]);
     p('#a37261',[-7,5,1,7,7,3,10,-2,10,5,7,10,3,13,0,14,-4,12]);
     p('#dcc1a0',[8,3,10,0,10,5,7,10,5,11,8,7]);
     d('#8d5550',-1,6,3,1);
     d('#351620',-1,9,4,1);d('#481e2a',0,10,2,1+R(strength));
     l('#d1a584',[1,12,3,11]);
     for(let i of [-1,1]){
       const x=i*5;
       d('#48313a',x-2,0,5,4);d(shadow,x-1,0,3,5);d('#dba283',x-1,4,3,1);
       const drop=ease(t,i<0?4.52:5.78,i<0?6.8:7.54);
       if(drop>0){
          const n=R(7*drop);
          for(let k=0;k<n;k++)d('#d5e3ec89',x+(k>3?-i:0),5+k,1,1);
          d('#f2e3ce',x+(n>3?-i:0),5+n,1,1)
       }
       if(light>.2){
         const eye=x+(t<7.04?-1:0);
         d('#9f7665',eye+1,2,1,1);d('#dec09c',eye,2,1,1)
       }
     }
     g.restore();
     p('#170f1f',[-14,-8,-10,-12,1,-14,10,-10,13,0,12,8,11,-1,9,-3,9,1,4,-1,2,-5,2,0,-1,0,-4,-3,-4,0,-10,1,-9,-7,-11,2,-11,13,-13,14]);
     l('#37202f',[9,-11,10,-6,11,-3]);l('#331d2a',[5,-12,6,-8,7,-5]);l('#301c29',[-6,-11,-8,-6,-9,-1]);
     // 頭を上げた拍子にだけ、明莉の赤い髪留めが光る。
     if(light>0){
       g.save();g.globalAlpha=light;
       p('#713b2f',[-15,-4,-14,-11,-9,-15,-4,-17,6,-16,11,-11,5,-12,4,-11,-5,-11,-10,-8]);
       p('#8c4b35',[-11,-11,-7,-15,1,-16,7,-14,3,-14,1,-13,-5,-13]);
       p('#381c1f',[-9,-5,-3,-12,10,-11,11,-7,9,-8,7,-3,5,-6,0,-2,-3,-4,-7,0]);
       l('#8b1920',[-14,-6,-9,-4,-6,-3],3);l('#f93322',[-14,-7,-9,-5,-6,-4],2);
       l('#ffb26c',[-13,-7,-10,-6]);
       if(light>.72){d('#fff1ce',-12,-7,1,1);glow(g,-11,-6,6,'#ff311847')}
       g.restore()
     }
     g.restore()
   }
   function hand(g,t,i,baseX,baseY,hit,dropped,memory){
     const {line:l,dot:d,poly:p,oval:o}=tools(g);
     let dist=hit;
     const x=R(baseX+i*(24+5*dist)),y=R(baseY+2*hit+(1-hit)*(i===1?7:8)+dropped);
     const elbow=R(baseY+29+Math.min(16,dropped*.53)+(1-hit)*5),elbowX=R(baseX+i*(29+1*(1-hit)));
     if(!memory){
       if(t>2){
         p('#271421',[baseX+i*12,baseY+24,baseX+i*14,baseY+19,elbowX+3*i,elbow-2,elbowX+i*2,elbow+4,elbowX-i,elbow+5]);
         p('#503747',[baseX+i*14,baseY+24,baseX+i*16,baseY+22,elbowX+i*2,elbow-1,elbowX,elbow+3]);
         l('#965a55',[baseX+i*16,baseY+21,elbowX+i*2,elbow-1]);
       }
       const ex=t>2?elbowX:x+2*i,ey=t>2?elbow:y+41;
       p('#241523',[x-i*3,y+4,x+i*3,y+4,ex+i*3,ey-1,ex+2*i,ey+3,ex-i,ey+4,ex-i*4,ey]);
       p('#684150',[x-i*2,y+5,x+i*2,y+5,ex+i*2,ey-1,ex+1*i,ey+3,ex-i*3,ey]);
       l('#975e50',[x+i*3,y+4,ex+i*2,ey-1,ex+i,ey+2]);
       l('#c38569',[x-i*1,y+4,x-i*1,y+8]);
     }
     g.save();g.translate(x,y);g.scale(i,1);
     if(!memory){
       g.globalAlpha=1;
       o('#211521',0,1,5,6);o('#a97761',0,1,4,6);
       o(hit>.58?'#eac29b':'#b58976',0,0,4,5);
       d('#965558',-1,4,3,1);d('#633947',-1,1,2,1);
     }
     const spread=hit>.5?1:0;
     for(let j=0;j<5;j++){
       const a=[-3,-3,-1,1,3][j],b=[2,-2,-3,-3,-2][j];
       const c=[-6,-4,-1,1+spread,4+spread][j],e=[-2,-8-spread,-10-spread,-9,-6][j];
       if(!memory){
         l('#281422',[a+1,b,c+1,e],2);l('#804650',[a,b,c,e],2);
         l(hit>.34?pale:bone,[a,b,c,e]);
         if(hit>.65)d('#fff1bd',c,e,1,1)
       }else{
         l('#ffdec060',[a,b,c,e],2);
         d('#ffebb773',c,e,2,1);l('#ffc77937',[c,e,c-1,b+4])
       }
     }
     if(memory)o('#ffd68d42',0,0,4,4);
     g.restore()
   }
   function behind(t){
     const g=pane,shift=ease(t,4.05,4.54)*(1-ease(t,4.83,5.33));
     const move=ease(t,1.84,2.98),emerge=ease(t,2.05,3.04),stop=ease(t,6.34,6.64);
     const strikes=knocks.map(k=>rhythm(t,k));
     const after=Math.max(...knocks.map(k=>rhythm(t,k,.07)));
     const light=ease(t,6.31,6.69),breathe=R(S(t*3)*1.05);
     const headX=R(56-18*(1-move)+3*shift+.75*S(5*t)),headY=R(77+63*(1-emerge)+3*shift-3*after-3*light+smoothFall(t)+breathe);
     function smoothFall(t){return 4*ease(t,6.36,6.53)*(1-ease(t,6.53,6.85))}
     g.drawImage(room.canvas,0,0);
     g.save();g.globalAlpha=.3+.7*move;
     if(emerge>0)figure(g,t,headX,headY,shift,after,light);
     g.restore();
     // 最初の二打は左手だけ。暗くて姿は見えない。
     for(let i of [-1,1]){
       const k=i===-1?[0,1,2,4,6,7]:[3,5,7];
       const hit=Math.max(...k.map(j=>strikes[j]));
       const enter=i===1?ease(t,3,3.55):Math.max(ease(t,.34,.59)*(1-ease(t,1.4,1.83)),ease(t,2.73,3.24));
       const press=Math.max(hit,stop*(i===1?.9:.74));
       let low=R(58*(1-enter)+8*ease(t,1.1,1.66)*(1-emerge)+(i===1?11:18)*shift+stop*(i===-1?33*ease(t,6.77,7.77):15*ease(t,7.18,8)));
       if(enter>0)hand(g,t,i,headX+R(19*(1-move)),R(78+(i===1?-3:2)+breathe*.6),press,low,false)
     }
     if(emerge>.95){
       g.save();
       g.globalAlpha=.56*ease(t,3.61,4.15)*(1-ease(t,4.34,5.04))+.37*light;
       glow(g,headX,headY+11,13,'#fae7cf62',.89);
       g.restore()
     }
     g.drawImage(surface.canvas,0,0);
     if(stop>0){
       const {line:l}=tools(g);
       for(let j of [-1,1]){
         let y=R(j===-1?33*ease(t,6.77,7.77):15*ease(t,7.18,8));
         if(y<2)continue;
         for(let x of [56+j*29-4,56+j*29,56+j*29+3]){
           const h=70+R(C(x)*2);
           l('#f1b99747',[x,h,x+1,h+y-3,x+1,h+y])
         }
       }
     }
     // 先ほどの手の跡だけが残る。
     for(let [j,k] of knocks.entries()){
       const dt=t-k;if(dt<0||dt>2)continue;
       const m=j===7?[-1,1]:[j===3||j===5?1:-1];
       for(let i of m){
          const a=1-ease(dt,.04,1.45);
          g.save();g.globalAlpha=a*.47;
          hand(g,k,i,56,78+(i===1?-3:2),1,0,true);
          g.restore()
       }
     }
     if(light>0){
       g.save();g.globalAlpha=light;
       glow(g,47,68,12,'#ff593023');g.restore()
     }
   }
   // 画面の明るさは日射と影で分け、窓ガラスにだけ遅れて光を残す。
   const dusk=make(1024,858);
   function grade(g,w,h,bright){
     if(bright){
       blend(g,'#ffc4530e',0,0,w,h);
       glow(g,w*.32,0,w*.76,'#fff4a130');
       return
     }
     g.save();
     const sky=g.createLinearGradient(0,0,w*.15,h);
     sky.addColorStop(0,'#ff9855');sky.addColorStop(.25,'#ef824f');sky.addColorStop(.65,'#9a5c6f');sky.addColorStop(1,'#514371');
     g.globalCompositeOperation='multiply';g.globalAlpha=.81;blend(g,sky,0,0,w,h);
     g.globalCompositeOperation='source-over';g.globalAlpha=1;blend(g,'#3e1b354c',0,0,w,h);
     const air=g.createLinearGradient(0,0,w*.06,h);
     air.addColorStop(0,'#ffa5669e');air.addColorStop(.32,'#ff663838');air.addColorStop(1,'#130d2a28');
     blend(g,air,0,0,w,h);glow(g,w*.71,h*.09,w*.42,'#ffaf4273');
     g.restore()
   }
   dusk.drawImage(img.garden,0,0);grade(dusk,1024,858,false);
   function dust(g,t,bright=false){
     const opacity=g.globalAlpha;
     for(let i=0;i<58;i++){
       const x=((73*i+9*t+12*S(t*.72+2*i))%442)-13,y=(39*i-5*t+3312+4*S(i+1.3*t))%328-8;
       g.globalAlpha=opacity*(.35+.35*C(i*3+t*2));box(g,bright?'#fffec5':'#ffca62',x,y,i%9?1:2,1)
     }g.globalAlpha=opacity
   }
   const beams=[false,true].map(bright=>{
     const g=make(W+24,H),{poly}=tools(g);
     for(let j=0;j<11;j++){
       const x=((j*83+76)%343)-105+2*S(j*1.7),k=j*19%25+3;
       poly(bright?'#ffec9411':'#ff974016',[x,0,x+k,0,x+196+k*1.15,312,x+183,312])
     }
     glow(g,86,0,260,bright?'#fff8a545':'#ffb3534a');
     return g.canvas
   });
   function rays(g,t,bright,force=1){
     g.save();g.globalAlpha=force*(.94+.06*S(t*.92));
     g.drawImage(beams[bright?1:0],R(S(t*.75)*4)-12,0);
     g.restore()
   }
   const shade=v.createRadialGradient(208,156,76,208,156,255);
   shade.addColorStop(0,'#17102200');shade.addColorStop(.62,'#0f0b2016');shade.addColorStop(1,'#080719a7');
   // 遠景を保ったまま、破風の窓へ寄る。
   const west=make(1024,858);
   west.drawImage(dusk.canvas,0,0);
   west.save();west.globalCompositeOperation='multiply';blend(west,'#c4abc2',0,0,1024,858);west.restore();
   blend(west,'#1a10272c',0,0,1024,858);glow(west,513,320,258,'#fe804935');
   const rim=v.createRadialGradient(208,151,21,208,153,241);
   rim.addColorStop(0,'#130e1700');rim.addColorStop(.52,'#0f0a1539');rim.addColorStop(1,'#04050cd8');
   function witness(t){
     const k=ease(t,.25,6.45),w=966*Math.pow(.502,k);
     const scale=W/w,fx=509-9*k,fy=384-64*k,dx=W/2-scale*fx,dy=H/2-scale*fy;
     v.imageSmoothingEnabled=true;
     v.drawImage(west.canvas,dx,dy,1024*scale,858*scale);
     v.imageSmoothingEnabled=false;
     behind(t);
     const a=R(dx+438*scale),b=R(dy+257*scale),rw=R(dx+581*scale)-a,rh=R(dy+377*scale)-b;
     v.drawImage(pane.canvas,a,b,rw,rh);
     const strength=Math.max(...knocks.map(q=>rhythm(t,q,.007)));
     glow(v,dx+509*scale,dy+311*scale,90*scale,'#ff713e28');
     if(strength>.2)glow(v,dx+506*scale,dy+325*scale,66*scale,'#ffbea013');
     v.save();v.globalAlpha=.32;dust(v,t);v.restore();
     blend(v,rim)
   }
   function house(t,bright){
     const w=978+8*C(t*.48),scale=W/w,fx=509+1.2*S(t*.76),fy=383+1.2*S(1.15*t);
     const dx=W/2-scale*fx,dy=H/2-scale*fy;
     v.imageSmoothingEnabled=true;
     v.drawImage(bright?img.garden:dusk.canvas,dx,dy,1024*scale,(bright?1536:858)*scale);
     v.imageSmoothingEnabled=false;
     if(!bright){
       const x=dx+439*scale,y=dy+259*scale;
       const d=.43+.08*S(.74*t)+.03*C(2.7*t);v.save();v.globalAlpha=d;
       for(let a of [0,39,71,103])for(let b of [0,30,59,89])box(v,'#ffaa4e',x+a*scale,y+b*scale,(a===0||a===103?35:28)*scale,25*scale);
       glow(v,x+72*scale,y+62*scale,108*scale,'#ff9d4799');v.restore()
     }
     if(bright)grade(v,W,H,true);
     rays(v,t,bright);
     dust(v,t,bright);blend(v,shade)
   }
   // 序章と同じ木立、門と道幅。屋外の描画関数に渡すのはエンド専用の時刻・座標のみ。
   let scene=null,lastArt,baseArt=img,uncovered;
   function field(cam,kids,door,t,art=baseArt){
     if(!scene||art!==lastArt){scene=Field.painter(v.canvas,art,create);lastArt=art}
     return scene({title:false,cam,kids,door,birds:[-8,-8],room:null,entryShot:false},t)
   }
   function child(id,y,side,dir,away,distance){
     return {id,x:Field.path(y)+side,y,dir,go:away,distance,alpha:1}
   }
   function treeLights(g,t,camera,bright){
     grade(g,W,H,bright);
     g.save();
     g.globalCompositeOperation='screen';
     for(let i=0;i<42;i++){
       const x=(29*i+41)%417+R(4*S(1.45*t+i*2)),y=(i*139+3111-R(camera.y))%327;
       const w=12+(i*73%17);g.globalAlpha=.34+.2*C(t*1.4+i*.4);
       glow(g,x,y,w,bright?'#fff1a396':'#ff952d66',.44)
     }
     g.restore();
     rays(g,t,bright,.66);dust(g,t,bright);blend(g,shade);
     // 木の葉が１、２枚、手前をかすめる。
     for(let i=0;i<10;i++){
       let a=9*i+t*1.4;
       let x=(31*t+i*197+32*S(a))%460-22,y=(58*i+24*t+16*C(a))%353-25;
       let w=2+R(A(C(a)*3));
       box(g,bright?'#515427':'#73422c',x,y,w,2);box(g,bright?'#b5ba50':'#e98d38',x+1,y,w-1,1);box(g,bright?'#94ac37':'#dd803c',x+w,y+R(S(a)),1,1)
     }
   }
   // 鏡の外へ出たほうには髪留めがない。通常の歩行シートは上書きしない。
   let substitute;
   function cast(bad){
     if(!bad)return baseArt;
     if(!substitute||substitute.teru!==baseArt.teru){
       const sheet=make(96,128);
       sheet.drawImage(img.akari,0,0);
       for(let i=0;i<3;i++){
         const u=i*32,dy=i===1?0:1;
         box(sheet,'#814935',u+10,7+dy,1,2);
         box(sheet,'#94573f',u+11,8+dy);
         box(sheet,'#8c523d',u+14,72+dy,3,1);
         box(sheet,'#73432f',u+16,73+dy);
       }
       substitute={...baseArt,akari:sheet.canvas};
     }
     return substitute
   }
   function link(a,b,cam){
     const {line:l,dot:d}=tools(v);
     const x=R(a.x)-cam.x+5,y=R(a.y)-cam.y-11,z=R(b.x)-cam.x-5,w=R(b.y)-cam.y-11;
     const mx=R((x+z)/2),my=R((y+w)/2)+1;
     l('#301d23',[x,y,mx,my,z,w],4);
     l('#cf9163',[x,y,mx,my,z,w],2);d('#f4bd87',mx-1,my-1,3,2);
   }
   function path(t,bright,bad){
     let kids=[];
     for(let id=0;id<2;id++){
       const start=.68+id*.32,end=5.19+id*.36;
       const q=sat((t-start)/(end-start));
       const walk=q<.78?q/.89:1-((1-q)**2)/.3916;
       const y=273+walk*(283+id*7),sgn=id===1?1:-1;
       const side=sgn*(7+ease(q,.04,.2)*5+ease(q,.7,.94)*(bad?6:-3));
       let dir=q<1?'down':id?(t>5.98?'left':'down'):t>6.28?'right':'down';
       const p=child(id,y,side,dir,q>0&&q<1,y-269+(id?5:0));if(id&&!bad)p.x=kids[0].x+18;p.alpha=ease(t,start-.05,start+.12);
       kids.push(p)
     }
     const door=ease(t,.22,.64)-ease(t,1.36,1.79);
     const x=320+(kids[0].x+kids[1].x-640)*.42,y=236+315*ease(t,.45,5.85);
     const art=cast(bad),camera=field({x,y},kids,door,t,art);
     if(!bad&&t>5.49)link(kids[0],kids[1],camera);
     treeLights(v,t,camera,bright);
     // 木立の陰と逆光のなかでも、背中を追ってきた緑の帽子がはっきりわかるように。
     v.save();
     for(const a of kids){
       const col=a.go?[0,1,2,1][Math.floor(a.distance/7)%4]:1,row={down:0,left:1,right:2}[a.dir];
       v.globalAlpha=a.alpha*(bright?.18:.67);
       v.drawImage(a.id?art.teru:art.akari,col*32,row*32,32,32,R(a.x)-camera.x-16,R(a.y)-camera.y-31,32,32)
     }
     v.restore()
   }
   function bird(g,t,x,y){
     const {dot:d,poly:p}=tools(g);
     if(t>5.2)return;
     const f=Math.max(0,t-2.2);
     x=x-40*f-24*f*f;y-=f*70+f*f*9;
     g.save();g.translate(R(x),R(y));
     if(!f){d('#312132',-3,0,5,1);d('#4c2335',-2,-2,1,2);d('#482335',1,-1,1,2)}
     p('#192c50',[-7,-6,-4,-11,0,-10,5,-6,12,-8,12,-6,6,-3,2,-1,-4,-1]);
     d('#194790',-3,-7,7,4);d('#347bcc',-5,-9,5,5);d('#78ceef',-4,-10,4,1);d('#151020',-5,-8,2,2);d('#ffffff',-5,-8);
     d('#274085',5,-6,5,2);d('#28a0e1',7,-7,5,1);d('#efe8ca',-5,-5,6,3);d('#e59a38',-1,-4,4,2);d('#241a29',-8,-7,3,1);
     if(f>0){
       let a=R(S(f*32)*9);
       p('#28457d',[-2,-6,0,-7,5,a-6,10,a-8,7,a-5,4,-3,1,-4]);
       d('#65a8e7',2,a*.56-8,5,2);d('#3276bf',5,a-7,3,2)
     }
     g.restore()
   }
   function home(t){
     const k=sat(t/3.26),arrive=ease(t,2.95,6.16),exit=ease(t,6.16,6.96);
     const y=616+112*(1-(1-k)**1.5);
     let a=child(0,y,-9,'down',t<3.19,y-580);
     let b=child(1,y+4,9,t>6.65?'left':'down',t<3.19,y-571);
     b.x=a.x+18;
     let n=child(2,952-184*arrive,-4+4*exit,'up',t>=3.06&&t<6.08,183*arrive);
     let kids=[a,b];if(t>2.6)kids.push(n);
     const camera=field({x:Field.path(y+22),y:y+11+18*ease(t,2,6)},kids,0,t);

     link(a,b,camera);
     bird(v,t,Field.path(733)+83-camera.x,733-11-camera.y);
     treeLights(v,t,camera,true)
   }
   return (ctx,s)=>{
     const {cut,u,ending}=s.cine;
     if(!uncovered)uncovered={...img,teru:img.bareTeru||img.teru};
     baseArt=s.dusk?.rescued&&!s.dusk?.returned?uncovered:img;
     const light=ending==='true'||ending==='special';
     const t=s.t||0;
     v.save();v.setTransform(1,0,0,1,0,0);
     if(cut==='window')witness(8*sat(u));
     else if(cut==='path')path(7*sat(u),light,ending==='bad');
     else if(cut==='home')home(8*sat(u));
     else house(t,light);
     v.restore();
     ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(v.canvas,0,0,1248,936);ctx.restore()
   }
 }
 function paint(ctx,images,create,s){
   if(!frames.has(images))frames.set(images,init(images,create));
   frames.get(images)(ctx,s)
 }
 return {paint}
})();
