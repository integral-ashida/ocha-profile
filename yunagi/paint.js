'use strict';
// 演出は１ドット単位、メッセージは別レイヤー。
const Afterlight=(()=>{
 const R=Math.round, PI=Math.PI;
 const b=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
 const fade=(v,a,z)=>Math.max(0,Math.min(1,(v-a)/(z-a)));
 function prop(g,img,s,t,o){
    if(o.id!=='twins')return false;
    const x=o.x,y=o.y,done=s.dusk.latch25;
    g.save();g.translate(x,y);const {box,halo,line,gradient}=WindowArt.pen(g);
    box(-43,-79,86,80,'#100f19');box(-41,-77,82,76,'#5a352b');
    for(let i of [-1,1]){
       g.save();g.scale(i,1);box(1,-75,38,74,'#926745');
       box(3,-74,35,72,'#291725');box(4,-73,33,70,'#573333');
       for(let j=0;j<4;j++)box(7+j*7,-68,1,62,'#613c36');
       box(6,-66,29,54,'#dab067');box(7,-65,27,52,'#24172a');
       box(8,-64,25,50,gradient(0,-64,0,-14,['#94a6af','#3b485a','#21182d']));
       g.beginPath();g.rect(8,-64,25,50);g.clip();
       if(!done)g.drawImage(img.akari,32,0,32,32,5,-50,32,32);
       for(let k=0;k<26;k++)box(k+8,-26-k*1.36,1,5,'#f0fbfc2b');
       if(done)for(let k=0;k<7;k++)line(19,-43,19+Math.cos(k)*32,-43+Math.sin(k)*26,'#f5eee98b');
       g.restore()
    }
    for(let i of [-1,1]){box(i*5-2,-29,5,4,'#f0ce82');box(i*5-1,-29,1,1,'#fff4c9')}
    if(!done)halo(0,-30,24,'#ffd67f25');g.restore();return true
 }
 // 曲がり角。壁紙が白いのは、この一枚だけ。
 function cross(g,img,s,t){
   const {box,halo,dot,gradient}=WindowArt.pen(g);
   const wall=WindowArt.tile(g,'oldPlaster27',240,97,b=>{
     const {rand,box,line,edge,halo,dot,gradient}=WindowArt.pen(b);
     for(let i=0;i<4;i++)b.drawImage(img.passWall,i*64,0);
     box(0,0,240,97,'#20132a65');
     box(53,3,135,84,'#100e1b');
     box(55,5,131,79,'#634334');
     box(56,6,129,77,'#281c26');
     box(59,8,123,74,'#a67f55');
     box(60,9,121,73,gradient(0,8,0,82,['#685259','#a28a75','#b79b7f','#968679','#685a58']));
     // 壁紙の継ぎ目、雨染み、はがれた隅
     for(let j=0;j<200;j++){
       let x=61+rand()*118,w=1+rand()*7,h=1+rand()*8;
       box(x,9,w,h,'#30213616');box(x,82-h,w,h,'#2e1e2b0b');
     }
     for(let j=0;j<830;j++){
       const x=60+rand()*118,y=9+rand()*70;
       box(x,y,1+rand()*2,1+rand(),j%3?'#321a2413':'#ffdfac1e')
     }
     for(let x of [96,144]){
       line(x,9,x,81,'#32171a35');line(x+1,9,x+1,81,'#fddfa02e')
     }
     for(let a of [[93,9,93,16,91,18,91,22,88,25],[160,81,155,76,155,69,152,66,152,61],[155,69,160,67,160,65],[60,66,65,64,66,61,74,59]]){
       edge(a,'#24162752');edge(a.map((v,i)=>i%2?v:v+1),'#ffe4b435')
     }
     for(let x of [56,184]){box(x,5,1,79,'#a3724385');box(x-3,4,2,80,'#170e1b')}
     for(let y of [1,85,91]){
       box(0,y,240,5,'#211622');box(0,y+1,240,1,'#76513e');box(0,y+2,240,1,'#4d3532')
     }
     for(let i of [33,207]){
       b.drawImage(img.bracket,i-(img.bracket.width>>1),68-img.bracket.height);
       halo(i,35,53,'#ffa65665')
     }
   });
   g.save();g.beginPath();g.rect(0,172,240,97);g.clip();g.drawImage(wall,0,172);
   const f=s.fx,hit=f?.kind==='palms27',pts=[[79,223,-.35,-1],[119,213,.12,-1],[161,229,.33,1]];
   if(hit||s.dusk.prints27)for(let i=0;i<3;i++){
      let u=hit?f.u-[.125,.224,.32][i]:1;if(u<0)continue;
      const [cx,cy,a,k]=pts[i];
      if(u<.135){
         const j=.135-u;
         halo(cx,cy-6,48,'rgba(255,146,94,'+j*3.6+')');
         box(0,172,240,97,'rgba(16,7,23,'+j*1.35+')')
      }
      const palm=WindowArt.tile(g,'palm27'+i,58,60,b=>print27(b,a,k,i));
      const slip=R((i===1?3:2)*Math.min(1,u*22));
      g.drawImage(palm,cx-29,cy-32+slip);
      // ついた場所から真下に細く流れる。古い跡ほど暗い。
      for(let j=0;j<3;j++){
        const h=[9,16,7,14,23,12,15,9,5][3*i+j],r=fade(u,.045+j*.043,.48+.096*j);
        if(r<=0)continue;
        const px=cx-5+j*5,py=cy+3+slip,v=R(h*r);
        box(px,py,1,v,'#680b22dc');box(px-1,py+v-1,2,2,'#6a1120');
        dot(px,py+v-1,'#bc3029')
      }
   }
   g.restore()
 }
 function print27(g,a,k,i){
   const {rand,box,dot,disc}=WindowArt.pen(g);
   const skin=new Set(),c=Math.cos(a),s=Math.sin(a);
   function put(x,y,r){
      const xx=29+R(x*k*c-y*s),yy=32+R(x*k*s+y*c);
      for(let v=-2;v<=2;v++)for(let h=-2;h<=2;h++)if(v*v+h*h<=r*r)skin.add(xx+h+(yy+v)*58)
   }
   function finger(x,y,x1,y1,x2,y2,r){
      for(let j=0;j<=20;j++){
         if(j===9&&i===1)continue;
         const u=j/20;
         put(x*(1-u)**2+2*x1*u*(1-u)+x2*u*u,y*(1-u)**2+2*y1*u*(1-u)+y2*u*u,
             r*(.93+.085*Math.cos(j*.65)))
      }
   }
   finger(-6,1,-12,-1,-14,-6,2);
   finger(-5,-5,-6,-13,-9+i,-19,1.63);
   finger(-1,-6,-2,-15,-2+i,-22,1.69);
   finger(3,-5,4,-13,6,-19+i,1.6);
   finger(7,-2,10,-9,12,-13+i,1.45);
   for(let y=-6;y<=8;y++){
     let w=[4,6,7,8,8,8,8,8,7,7,6,6,5,4,2][y+6];
     for(let x=-w;x<=w;x++){
        if(x===-1&&y>2&&i!==2)continue;
        put(x,y,0)
     }
   }
   for(const p of skin){
      const y=Math.floor(p/58),x=p%58;
      box(x,y+1,1,1,'#21071189')
   }
   for(const p of skin){
      const y=Math.floor(p/58),x=p%58;
      const n=rand();
      if(n<.054)continue;
      dot(x,y,n<.12?'#dc3724':n<.34?'#9a111f':n<.76?'#79061a':'#540c1b')
   }
   for(let j=0;j<38;j++){
      const t=rand()*6.28,r=12+rand()*13;
      const x=29+r*Math.cos(t),y=30+Math.sin(t)*r;
      box(x,y,1+(j%10===0),1+(j%7===0),'#731025aa')
   }
 }

 function over(g,img,s,t,m,spark){
    const d=s.dusk,k=s.fx?.kind,u=s.fx?.u||0;
    const {halo,box,line}=WindowArt.pen(g);
    if(m.key==='rose'){
       const a=d.pearlPaid27?1:0;
       if(a<1){
         const bottom=115-R(79*a);box(337,36,45,6,'#291b1a');
         for(let j=0;j<6;j++){
           const x=339+8*j;
           box(x-2,37,5,bottom-36,'#140e19');box(x-1,37,2,bottom-36,'#615662');
           box(x,38,1,bottom-37,'#aba094')
         }
         box(337,bottom,45,4,'#372635');box(337,bottom,45,1,'#917049');
         for(const [i,id] of ['luna','sun','star'].entries()){
           const x=343+i*16;box(x-7,bottom-21,15,15,'#1b1120');
           g.save();g.globalAlpha=d[id+'Set']?1:.57;ToyRoom.icon(g,id,x,bottom-14,14);g.restore()
         }
       }else halo(359,112,57,'#f5ac4e73');
       if(d.unlatched&&!d.pearlPaid27)Pearl27.cord(g);
       if(k==='invite25'||k==='inlay')halo(k==='invite25'?198:198+({sun:0,luna:-39,star:39}[s.fx.piece]),67,48+u*13,'rgba(255,221,149,'+Math.sin(u*PI)*.58+')')
    }
    if(m.key==='court'){
       const light=d.rescued?'#977c971c':'#ef894747';
       halo(211,123,100,light);
       if(!d.rescued)spark(g,215,75,t);
       if(k==='help25')halo(216,65,33,'rgba(255,217,182,'+.45*Math.abs(Math.sin(PI*3*u))+')')
    }
    if(m.key==='dressing25'&&!d.mirror25)spark(g,214,124,t);
    if(m.key==='porch25'){
       if(d.sealed)halo(280,105,83,'#fff0bd60');
       if(k==='breathe25')halo(117,45,40,'rgba(226,189,241,'+.34*Math.sin(PI*u)+')')
    }
 }
 function board(ctx,img,s,t){
   const k=s.fx?.kind,b=s.board?.type,u=s.fx?.u||0;
   if(k==='window25')WindowArt.board(ctx,img,s,t);
   else if(k==='again25'){
     WindowArt.board(ctx,img,{...s,fx:{u:0}},t);
     Watcher.peek(ctx,img,u)
   }else if(k==='song')ToyRoom.board(ctx,img,s,t);
   else if(['open25','seal25','etching25'].includes(k))Sunset.board(ctx,img,s,t)
 }
 return {prop,cross,over,board}
})();
