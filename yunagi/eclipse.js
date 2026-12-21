'use strict';
// 時計の太陽。針の先の半円と、文字盤に鋲で留められた半円は同じ大きさ。
const Eclipse=(()=>{
 const {pen,tile,starPoints}=WindowArt;
 const {round:R,floor,abs,sin,cos,sqrt,PI}=Math;
 const ink='#130e1a',night='#201728',rust='#7b4634',tan='#c1854a',cream='#ffe8a0';
 const soft=(t,a,b)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
 const at=(angle,r)=>[208+sin(angle)*r,101-cos(angle)*r];
 function brass(p,x,y,X,Y){return p.gradient(x,y,X,Y,['#4a2927','#c28142','#ffe69a','#b06135','#743d32','#ae7444','#4d2732'])}
 function hourNumber(g,x,y,n){
    const {box,dot,line}=pen(g);
    const text=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][n];
    let w=0;
    for(let c of text)w+=c==='I'?4:7;
    x=R(x)-floor(w/2);y=R(y)-4;
    for(let c of text){
      const col=n%3===0?'#fff0bd':'#d9b77f';
      if(c==='I'){
        box(x,y,3,1,col);box(x+1,y+1,1,7,col);box(x,y+8,3,1,col);x+=4
      }else if(c==='X'){
        line(x,y,x+5,y+8,col);line(x+1,y,x+5,y+7,col);
        line(x+5,y,x,y+8,col);
        for(let b of [x,x+4])for(let j of [y,y+8])box(b,j,2,1,col);x+=7
      }else{
        line(x,y,x+3,y+8,col);line(x+1,y,x+3,y+7,col);
        line(x+5,y,x+3,y+8,col);box(x,y,2,1,col);box(x+4,y,2,1,col);x+=7
      }
    }
 }
 function spindle(g,x,y,w,h){
   const p=pen(g),{box,gradient,edge,jewel,line}=p;
   box(x-1,y-1,w+2,h+2,ink);
   box(x,y,w,h,gradient(x,0,x+w,0,['#311923','#54272b','#8a4634','#673035','#2f1621','#522832']));
   for(const a of [.15,.33,.6,.88])box(x+R(w*a),y,1,h,'#170f2250');
   box(x+1,y+1,1,h-2,'#e293546c');
   for(const i of [0,h-9]){
     box(x-3,y+i,w+6,9,ink);box(x-2,y+i+1,w+4,6,brass(p,x,0,x+w,0));
     box(x-4,y+i+5,w+8,2,'#43202a');box(x-3,y+i+5,w+6,1,'#d19051')
   }
 }
 function brace(g,x,y,w,h){
   const {box,gradient,line,rand}=pen(g);
   box(x,y,w,h,ink);
   box(x+1,y+1,w-2,h-2,gradient(0,y,0,y+h,['#51232c','#b06846','#653032','#3d1d26','#2c1921']));
   box(x+1,y+2,w-2,1,'#c98251');
   box(x+2,y+5,w-4,1,'#2a162495');
   for(let i=0;i<w/3;i++)box(x+rand()*(w-4),y+3+rand()*(h-6),3,1,'#f0a2691a')
 }
 function dial(g){
   const p=pen(g),{box,dot,line,edge,fill,oval,disc,gradient,halo,jewel,rand}=p;
   box(0,0,416,312,'#050510');halo(208,147,212,'#5c34434e');
   // 胡桃のケースと、鉄柵の納まる左右の柱
   box(121,5,174,259,gradient(121,0,295,0,['#24131c','#452127','#341c29','#4b2327','#2b1621']));
   for(let a=0;a<180;a++)box(126+rand()*160,9+rand()*200,1,3+rand()*25,rand()>.5?'#ffdea00d':'#0d040e2b');
   brace(g,110,0,197,12);brace(g,118,13,180,8);
   brace(g,122,176,173,12);
   box(154,188,109,72,ink);box(156,189,105,70,gradient(0,189,0,257,['#150f1b','#271a26','#0a0a14']));
   for(let i of [-1,1]){
     const x=208+83*i;
     spindle(g,x-5,18,11,161);

     spindle(g,208+66*i-8,188,17,74);
     for(let pos of [-1,1]){
       let X=a=>208+R(a*i),Y=a=>101+R(a*pos);
       // 縁の蔓模様を四隅に彫る。
       for(let j=0;j<4;j++){

         const A=X(71-j*7),B=Y(53+j*6);
         fill([A,B,A+i*4,B+pos*4,A,B+pos*9,A-i*3,B+pos*6],j%2?'#99503a':'#be7342','#381b29');
         dot(A,B+pos*4,cream)
       }
       const xx=X(68),yy=Y(69);
       disc(xx,yy,8,ink);disc(xx,yy,7,brass(p,xx-8,yy-7,xx+7,yy+7));disc(xx,yy,5,night);
       jewel(xx,yy,5,'#982737');dot(xx,yy+1,'#ed5f3b')
     }
     const axis=208+66*i;
     jewel(axis,225,7,bronzeColor(i));jewel(axis,225,4,'#984131');
     line(axis,204,axis,216,tan);line(axis,234,axis,245,tan);
     function bronzeColor(i){return i<0?'#965538':'#6c3d31'}
   }
   brace(g,122,257,173,11);brace(g,112,267,193,11);
   for(let j=0;j<3;j++)box(96-j*6,278+j*2,224+j*12,2,'#0a0711');
   // 機械式時計の文字盤
   const ring=(r,c)=>disc(208,101,r,c);
   ring(92,ink);ring(90,gradient(132,23,265,191,['#d88f43','#6e3c32','#a46537','#48202a','#775140']));
   ring(88,'#301928');ring(86,gradient(0,15,0,189,['#f9d48b','#c2804a','#8d5335','#d98f59']));
   ring(84,'#311c26');ring(82,gradient(0,20,0,181,['#2b1927','#42232c','#241824']));
   ring(78,'#995934');ring(77,'#231523');
   ring(65,'#865033');ring(64,ink);ring(62,'#98603a');
   ring(61,gradient(0,40,0,164,['#18192d','#2b2940','#352038']));
   for(let i=0;i<60;i++){
     const a=PI*i/30,marked=i%5===0;
     if(marked){
       hourNumber(g,...at(a,71),i/5);
       jewel(...at(a,81),2.5,tan)
     }
     line(...at(a,78),...at(a,marked?84:80),marked?cream:tan)
   }
   for(let i=0;i<160;i++){
     const a=rand()*PI*2,r=sqrt(rand())*59;
     dot(...at(a,r),['#ffc56e49','#dda26f37','#cdbaa752'][i%3])
   }
   for(let i=0;i<12;i++){
     let a=i*PI/6;
     edge([...at(a-.20,61),...at(a,38),...at(a+.20,61)],'#82533a68');
     if(i!==6)disc(...at(a,55),1.3,'#965d43');
     if(i%3!==0)fill(starPoints(...at(a+PI/14,49),3,.3,4),'#a68164')
   }
   for(let n of [36,35,31,30])ring(n,n%2===0?'#544048':'#211827');
   ring(29,gradient(0,71,0,131,['#282542','#342238']));
   for(let i=0;i<24;i++){
     let a=i*PI/12;
     line(...at(a,30),...at(a,34),i%2?'#886449':'#49313c')
   }
   fill(starPoints(208,101,31,.37,8),'#74404561','#795040');
   fill(starPoints(208,101,25,.34,8),'#75434477','#65403a');
   halo(208,101,47,'#c068412f')
 }
 // 半分の太陽は、片方が短針の先に、もう片方が文字盤に固定されている。
 function half(g,angle,sign,lit){
   const p=pen(g),{box,dot,line,edge,fill,disc,gradient,halo}=p;
   const [x,y]=at(angle,51);
   const dx=sin(angle)*sign,dy=-cos(angle)*sign;
   const map=(u,v)=>[x+dx*v+dy*u,y+dy*v-dx*u];

   const c=lit?cream:'#fac45c';
   for(let i=-3;i<=3;i++){
     let q=i*PI/7;
     const ray=(phi,r)=>map(r*sin(phi),r*cos(phi));
     fill([...ray(q-.22,8),...ray(q,13),...ray(q+.22,8)],lit?'#ffde6a':tan,ink);
     line(...ray(q,8),...ray(q,11.5),c)
   }
   let shape=[];for(let t=-12;t<=12;t++)shape.push(...map(9*sin(t*PI/24),9*cos(t*PI/24)));
   fill(shape,gradient(x-9,y,x+9,y,lit?['#e8ad3e','#fff9ac','#ffca65']:['#a05b32','#e49e3c','#d88b2c']),ink);
   shape=[];for(let t=-12;t<=12;t++)shape.push(...map(7*sin(t*PI/24),7*cos(t*PI/24)));
   edge(shape,lit?'#fffabf':cream);
   line(...map(-9,0),...map(9,0),lit?'#ffea76':'#6a3528');
   line(...map(-7,1),...map(7,1),lit?'#fff4ab':'#ffdd7b')
 }
 function hands(g,hour){
   const p=pen(g),{box,dot,line,edge,fill,disc,gradient,jewel,halo}=p;
   const a=PI*hour/6;
   const tip=(u,v)=>[208+sin(a)*v+cos(a)*u,101-cos(a)*v+sin(a)*u];
   // 細く青みがかった長針は１２の位置で停止。
   fill([208,39,212,52,210,58,210,107,212,113,208,121,204,113,206,107,206,58,204,52],gradient(204,0,212,0,['#4f4b63','#d5d3cf','#5a5064']),ink);
   line(208,44,208,107,'#f3ece4');line(208,52,208,59,'#5a566a');
   // 短針の青い象嵌
   const pts=[[0,-21],[-5,-14],[-3,-6],[-3,22],[-7,29],[-4,35],[-2,39],[0,42],[2,39],[4,35],[7,29],[3,22],[3,-6],[5,-14]];
   fill(pts.flatMap(([u,v])=>tip(u,v)),gradient(...tip(-7,0),...tip(7,0),['#864531','#ffde80','#e69235','#834229']),ink);
   line(...tip(-1,-13),...tip(-1,26),cream);
   fill([...tip(0,23),...tip(4,29),...tip(0,36),...tip(-4,29)],'#7d3028',ink);
   line(...tip(-1,28),...tip(0,26),'#ffdc89');
   half(g,PI,1,hour===6);half(g,a,-1,hour===6);
   disc(208,101,10,ink);disc(208,101,9,brass(p,199,95,217,107));disc(208,101,7,'#331e2b');
   disc(208,101,5,'#862b31');disc(207,100,3,'#dd5a33');box(205,98,3,2,cream)
 }
 function bob(g,freed){
   const p=pen(g),{box,dot,line,fill,disc,gradient,halo,jewel}=p;
   box(204,193,9,19,ink);box(205,193,7,19,brass(p,205,0,212,0));
   box(202,203,13,5,ink);box(203,204,11,3,brass(p,202,0,214,0));
   if(freed){line(208,208,208,212,tan);line(206,212,208,212,cream);return}
   fill(starPoints(208,229,23,.66,8),brass(p,183,0,231,0),ink);
   fill(starPoints(208,229,20,.59,8),'#f6a440',rust);
   disc(208,229,15,ink);disc(208,229,14,tan);disc(208,229,13,'#fdd777');disc(208,229,11,'#ffc64b');
   disc(206,227,9,'#ffe18e');disc(204,224,4,cream);
   halo(208,229,30,'#ffbb4d70')
 }
 function cage(g,slide){
   const p=pen(g),{box,gradient,jewel,disc}=p;
   for(let d of [-1,1]){
     const x=208+d*R(42*slide);
     g.save();g.beginPath();g.rect(156,190,105,67);g.clip();
     for(let j of [2,20,36,50]){
       let left=x+d*j-2;
       box(left-1,190,7,67,'#0b0710df');
       box(left,190,5,67,brass(p,left,0,left+5,0));
       for(let i of [196,247]){
         box(left-2,i,9,6,ink);box(left-1,i+1,7,4,brass(p,left-1,0,left+5,0))
       }
     }
     for(let y of [213,240]){
       const a=x+(d<0?-52:0);
       box(a,y-1,53,7,ink);box(a+1,y,51,5,gradient(0,y,0,y+6,['#f2c47a','#ac693e','#4a2927']));
       for(let j of [3,20,36,49])jewel(x+d*j,y+2,2.2,'#ba7044')
     }
     g.restore()
   }
 }
 function board(g,images,s,t){
   const d=s.dusk,hour=d.hour||10,mag=g.canvas.width/416;
   g.save();g.scale(mag,mag);g.imageSmoothingEnabled=false;
   const solving=s.fx?.kind==='unlockSun',u=solving?s.fx.u:(d.sunOpen||d.sun)?1:0;
   g.drawImage(tile(g,'clockCase',416,312,dial),0,0);
   g.drawImage(tile(g,'clockHand'+hour,416,312,ctx=>hands(ctx,hour)),0,0);
   const missing=!!d.sun&&!solving;
   g.drawImage(tile(g,'clockBob'+missing,416,312,ctx=>bob(ctx,missing)),0,0);
   const slide=soft(u,.32,.94);
   const {halo,dot,line,disc}=pen(g);
   if(hour===6){
     halo(208,152,24,'#fdbf558f');
     if(u>0&&u<1){
       const y=152+77*soft(u,.12,.41);
       halo(208,y,31,'#ffbd57b0');
       g.save();g.globalAlpha=sin(PI*u);
       halo(208,y,48,'#ffc96288');disc(208,y,2,cream);
       for(let j=0;j<16;j++){
         const angle=j*PI/8+u,dist=(u*4+j/3)%1;
         dot(208+sin(angle)*22*dist,y+cos(angle)*20*dist,'#ffec99')
       }
       g.restore()
     }
     if(!missing)halo(208,229,41,'#ffb53985')
   }
   if(slide===0||slide===1)g.drawImage(tile(g,'clockLatch'+slide,416,312,ctx=>cage(ctx,slide)),0,0);
   else cage(g,slide);
   g.restore()
 }
 function basin(g){
   const {box,dot,line,edge,fill,oval,disc,gradient,jewel,rand}=pen(g);
   // 暗い御影石に水の跡が白く残る。手前の縁に彫りこんだ小さな月。
   oval(40,46,28,5,'#05081285');
   const stone=(x,y,w,h,parts)=>{
     const grad=gradient(x,0,x+w,0,['#181826','#4f5164','#6e6c7a','#4f5366','#242435']);
     box(x,y,w,h,ink);box(x+1,y,w-2,h-1,grad);
     box(x+1,y,w-2,2,'#aaa3a38e');
     for(let j=1;j<parts;j++){let pos=R(x+w*j/parts);
       box(pos-1,y,1,h-1,'#232235bf');box(pos,y,1,h-2,'#8f8b9b83')
     }
   };
   stone(16,43,48,7,5);stone(19,38,42,7,4);
   stone(9,30,62,11,6);
   for(let y=21;y<=35;y++){
     const w=R(73-.17*(y-25)*(y-25));
     box(40-w*.5,y,w,1,gradient(9,0,73,0,['#2c2b39','#5d6070','#767287','#45425a','#1e1b30']))
   }
   for(let d of [-1,1]){
     line(40+18*d,30,40+14*d,38,'#313044');
     line(40+32*d,25,40+24*d,36,'#312b3c')
   }
   oval(40,22,39,14,'#13131c');oval(40,20,39,14,'#626273');
   oval(40,18,39,14,'#918e99');oval(40,17,39,14,'#afa699');
   oval(40,17,37,13,'#878899');oval(40,17,34,11,'#212133');
   oval(40,18,32,10,gradient(0,8,0,29,['#161728','#33374d','#5c5c70']));
   oval(40,21,29,7,'#5b5a63');oval(40,22,26,6,'#424352');
   for(let i=0;i<14;i++){
     const a=i*PI/7;
     line(40+cos(a)*34,17+sin(a)*11,40+cos(a)*39,17+sin(a)*14,'#504958');
     if(i<=7)line(40+cos(a)*39,17+sin(a)*14,40+cos(a)*39,22+sin(a)*14,'#232336')
   }
   for(let i=0;i<165;i++){
     const r=rand(),u=rand()*PI*2,x=40+cos(u)*(35+4*r),y=17+sin(u)*(11+3*r);
     dot(x,y,i%3?'#3a354848':'#e4dbbaaf')
   }
   for(let i=0;i<117;i++){
     const x=13+54*rand(),y=17+rand()*7;
     dot(x,y,i%3?'#83839794':'#292639a8')
   }
   for(let d of [-1,1])for(let j=0;j<7;j++)dot(40+d*(8+j*3),38-j%2,'#918da0');
   jewel(40,37,6,'#51475d');jewel(40,37,4,'#9996a7');dot(39,37,'#ffeed5')
 }
 function water(g,phase,level,moon){
   const {box,dot,line,edge,fill,oval,disc,gradient,halo,rand}=pen(g);
   const y=R(16+level*5),deep=1-level;
   if(deep>.02){
     g.save();g.globalAlpha=Math.min(1,deep*4);
     const w=R(33-level*8),h=R(10-level*5);
     oval(40,y,w,h,gradient(0,y-h,0,y+h,['#111a3a','#203a5e','#365b7b','#213555']));
     for(let i=0;i<30;i++){
       const a=rand()*2*PI,r=rand()*.90;
       const dx=cos(a)*w*r,dy=sin(a)*h*r;
       box(40+dx+sin(phase*2+dy)*2,y+dy,1+rand()*4,1,i%2?'#a3deff51':'#0a173652')
     }
     g.restore()
   }
   if(!moon)return;
   const w=deep*1.3,cy=y-R(1.8*level);
   halo(40,cy,18,deep>0?'#93cfec72':'#fceec762');
   for(let j=-7;j<=7;j++){
     let a=R(w*sin(phase*2+j*.61));
     for(let x=-8;x<=8;x++){
       const d=x*x+j*j,cut=(x-3.7)**2+(j+2.5)**2;
       if(d>61||cut<38)continue;
       dot(40+a+x,cy+j,deep>.05?(d>50?'#8bbbe0':cut<57?'#bad3fd':'#e5f3ff'):(d>49?'#6d7096':cut<57?'#becae4':'#f5f1e8'))
     }
   }
   if(deep>.05){
     box(35+sin(phase)*2,y+3,7,1,'#5c8dc98b');
     box(28+cos(phase)*2,y-1,8,1,'#dadfff83');
     box(44,y+1,9,1,'#a5c5f48e')
   }else{
     const a=sin(phase*3);
     if(a>0){line(34,cy-2*a,34,cy+2*a,cream);line(34-a,cy,34+a,cy,cream)}
   }
 }
 function valve(g){
    const p=pen(g),{box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=p;
    box(5,28,26,10,ink);box(6,29,24,7,'#43404f');
    for(let x=8;x<=27;x+=4)box(x,30,2,5,'#100f19');
    box(13,6,10,24,ink);box(14,7,8,23,brass(p,14,0,22,0));
    for(let y of [6,24]){box(11,y,14,5,ink);box(12,y,12,3,brass(p,12,0,24,0))}
    box(0,9,36,12,ink);box(1,10,34,10,brass(p,0,10,0,20));
    for(let x of [2,29]){
      box(x,7,5,16,ink);box(x+1,8,3,14,brass(p,0,8,0,22))
    }
    disc(18,15,10,ink);disc(18,15,8,'#613733');disc(18,15,6,'#241822')
 }
 function wheel(g,u){
    const p=pen(g),{box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=p;
    for(let i=0;i<6;i++){
      const a=i*PI/3+u*PI*2.5,x=18+sin(a)*11,y=15-cos(a)*11;
      for(let j of [-1,0,1])line(18+j,15,x+j,y,j?'#843138':'#d8643a');
      line(18,14,x,y-1,'#e5894c')
    }
    for(let i=0;i<93;i++){
      const a=i*PI*2/93,x=sin(a),y=-cos(a);
      for(let r of [14,13,12,11,10])dot(18+x*r,15+y*r,({14:ink,13:'#7e2d32',12:'#b54c34',11:'#df7239',10:'#591f2a'})[r])
    }
    const phi=u*PI*2.5;
    jewel(18+sin(phi)*12,15-cos(phi)*12,3,cream);
    disc(18,15,5,ink);disc(18,15,4,brass(p,14,12,22,18));disc(18,15,2,'#6e3726');
    line(17,15,19,15,ink)
 }
 function prop(g,images,s,t,o){
   if(o.id!=='wellMoon'&&o.id!=='grate')return false;
   const d=s.dusk,drain=s.fx?.kind==='drain'?s.fx.u:d.drain?1:0;
   const waterLevel=soft(drain,.12,.98),rotation=soft(drain,0,.49);
   g.save();g.translate(R(o.x),R(o.y));
   if(o.id==='wellMoon'){
     g.translate(-40,-52);
     g.drawImage(tile(g,'wellBody',80,52,basin),0,0);
     water(g,t,waterLevel,!d.luna)
   }else{
     g.translate(-18,-38);
     g.drawImage(tile(g,'valveBlock',36,38,valve),0,0);
     if(rotation===0||rotation===1)g.drawImage(tile(g,'valveWheel'+rotation,36,38,ctx=>wheel(ctx,rotation)),0,0);
     else wheel(g,rotation)
   }
   g.restore();return true
 }
 return {prop,board,dial,bob,cage}
})();
