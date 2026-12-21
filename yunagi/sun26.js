'use strict';
// 画用紙のひと。寝台から見た、鏡の中のお迎え。
const Sun26=(()=>{
 const {pen,tile,starPoints}=WindowArt,{round:R,PI,sin,cos,min,max,abs}=Math;
 const ink='#180f1b',gold='#c28e4f',warm='#ffe4a6';
 const rise=(u,a,b)=>{const p=min(1,max(0,(u-a)/(b-a)));return p*p*(3-2*p)};
 function drawing(g){
   const {box,dot,line,edge,fill,disc,oval,gradient,rand,halo}=pen(g);
   const rust='#a95136',ocher='#b06e38',denim='#576075',coal='#513d40',blue='#374766';
   const wash=gradient(20,15,168,317,['#c79768','#f2d899','#ebcb99','#e4be90','#cf9e70']);
   fill([32,18,266,15,384,19,386,169,383,272,365,290,31,294,28,187],wash,'#774930');
   edge([35,20,383,21,383,27],'#fae7b1a4');
   function cr(p,c=coal,w=1){
      for(let k=0;k<=w;k++){
        let prev;
        for(let i=0;i<p.length;i+=2){
          const a=p[i]+(k?(rand()-.5)*1.85:0),b=p[i+1]+(k?(rand()-.5)*2:0);
          if(prev){
            const [x,y]=prev,n=Math.ceil(Math.hypot(x-a,y-b)/6);
            for(let j=0;j<n;j++){
              const q=(j+1)/n;
              const X=x*(1-q)+a*q+(rand()-.5)*.9,Y=y*(1-q)+b*q+(rand()-.5)*.9;
              line(prev[0],prev[1],X,Y,c+(k?'8e':'f0'));prev=[X,Y];
              if(rand()>.6)dot(X+rand()*4-2,Y+rand()*4-2,c+'8e')
            }
          }
          prev=[a,b]
        }
      }
   }
   function shape(p,c,outline=coal){fill(p,c);cr([...p,p[0],p[1]],outline,2)}
   function ring(x,y,w,h,c=coal,bg){
     if(bg)oval(x,y,w,h,bg);
     const p=[];for(let i=0;i<=40;i++)p.push(x+sin(PI*i/20)*w,y+cos(PI*i/20)*h);cr(p,c,2)
   }
   let marks=[
    [[0,5,10,4],[6,0,6,16,2,15,1,12,6,10,12,8,16,9,16,12,14,15,11,15],[13,2,17,5]],
    [[0,5,9,4],[6,0,6,9,5,12,3,12,1,10,2,8,4,8,5,13,6,16,13,16,15,15,15,11],[13,3,16,6]],
    [[1,6,9,5,10,8,9,14,8,16,6,15],[6,0,4,10,1,16],[13,3,17,9]],
    [[4,0,12,2],[1,6,13,5,2,16,7,11,10,11,11,16,17,15]]
   ];
   marks.forEach((glyph,i)=>glyph.forEach(p=>cr(p.map((v,n)=>v+(n%2?[28,29,27,29][i]:163+i*25)),rust,2)));
   cr([155,49,228,48,258,49],rust,0);
   cr([292,34,288,30,285,32,287,35,292,39,290,42,286,42,285,39,292,34],coal);
   cr([298,43,300,39,300,30,307,30,307,42,304,41],coal);cr([300,34,307,34],coal);cr([300,38,307,38],coal);
   cr([318,30,318,41],coal);cr([324,30,324,41],coal);
   cr([331,31,340,31,340,42,331,42,331,31],coal);cr([331,36,340,36],coal);
   shape([50,250,51,84,66,63,87,56,217,56,248,67,256,89,256,250],'#b48049');
   shape([58,242,59,89,71,71,91,64,216,65,241,74,248,91,247,242],'#92a5a3',denim);
   for(let i=0;i<50;i++){const a=81+rand()*152,b=88+rand()*117;cr([a,b,a-18,b+24],rand()<.5?'#aec0b2':'#b8bbb2',0)}
   cr([61,198,245,198],denim);cr([60,200,245,202],denim);
   shape([89,228,88,88,101,76,160,76,177,91,179,229],'#995445');
   shape([96,220,95,147,171,147,171,220],'#603f36');
   cr([132,144,132,196],ocher,3);
   for(let i=0;i<8;i++)cr([132+sin(i*PI/4)*10,196+cos(i*PI/4)*10,132+sin(i*PI/4)*16,196+cos(i*PI/4)*16],'#f0b348',2);
   ring(132,196,10,11,ocher,'#fcca53');
   ring(132,120,45,45,coal,'#c28839');ring(132,120,40,41,coal,'#f5dda2');
   for(let i=1;i<13;i++){
     const a=i*PI/6,tx=132-sin(a)*34,ty=120-cos(a)*34;
     const text=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i];
     let q=tx+([...text].reduce((n,c)=>n+(c==='I'?3:5),0)-1)/2;
     for(const j of text){
       if(j==='I')line(q,ty-3,q,ty+3,coal);
       else if(j==='V'){line(q,ty-3,q-2,ty+3,coal);line(q-4,ty-3,q-2,ty+3,coal)}
       else{line(q,ty-3,q-4,ty+3,coal);line(q-4,ty-3,q,ty+3,coal)}
       q-=j==='I'?3:5
     }
   }
   shape([132,119,135,138,132,149,130,139],'#426088',blue);
   shape([132,120,125,131,126,142,132,132],'#b24936','#943127');
   ring(132,120,2,2,coal,'#b67e3e');
   cr([88,172,74,172],rust,4);cr([73,166,73,178],rust,3);
   ring(69,164,4,5,rust);ring(69,180,4,5,rust);
   // 母の髪の結い目と襟。四階の女の人と同じ臙脂の服。
   ring(200,121,10,10,coal,'#573f39');ring(213,129,17,19,coal,'#ebac7b');
   shape([193,129,197,116,206,110,219,109,228,119,222,123,210,119,198,135],'#553b37');
   cr([205,129,206,132]);cr([220,128,220,132]);cr([209,140,214,142,219,139],rust);
   cr([203,198,203,217,197,217,204,216],coal,3);cr([222,196,222,217,229,217],coal,3);
   cr([201,157,192,174,184,184],ocher,3);cr([221,156,234,169,235,188],ocher,4);
   shape([199,154,205,146,219,147,225,152,223,170,238,201,212,204,188,202,202,171],'#9a4136');
   cr([201,150,211,161,220,150],'#f8deac',2);cr([201,169,222,169],'#6f3332',3);
   for(let i=0;i<5;i++)cr([202+i*5,172,193+i*10,198],'#b35c46',1);
   for(let [x,y,h] of [[65,136,40],[65,151,22],[163,237,71],[180,237,37],[198,237,21]]){
      line(x,y,x+h*.72,y-h,'#fffde889');line(x+1,y,x+1+h*.72,y-h,'#fffde86b')
   }
   cr([269,186,268,252,274,252,274,185,269,186],ocher,3);
   cr([362,155,364,251,370,251,369,155,362,155],ocher,3);
   ring(366,152,4,4,ocher,'#c2894b');
   shape([274,211,362,213,362,236,273,235],'#b98963');
   shape([317,190,343,178,360,180,361,213,328,217],'#efe1b9',denim);
   shape([293,197,310,164,329,172,332,207],'#7589a1',blue);
   ring(313,145,21,21,coal,'#e5ac7b');
   shape([294,141,295,125,308,118,325,118,338,137,334,152,346,167,325,170,322,153,317,137,305,140,306,133],'#493739');
   cr([300,145,300,148],coal,2);cr([312,145,312,148],coal,2);cr([301,156,306,158,310,155],rust);
   cr([319,126,315,118,322,120,326,124,333,118,335,125,324,126],rust,2);
   cr([308,173,285,170,272,157],ocher,2);cr([318,181,310,196,300,183],ocher,3);
   shape([274,193,298,186,327,192,349,208,360,210,357,222,276,223],'#7b93a5',blue);
   for(let i=0;i<5;i++)cr([281+i*10,195,283+i*10,219],'#b0c3c4',2);
   cr([278,208,334,208],'#b0c3c4',2);
   for(let i=0;i<5600;i++)dot(33+rand()*347,23+rand()*248,rand()>.55?'#50244017':'#fff7cc30');
   edge([33,258,198,258,383,254],'#66402a30');edge([31,259,197,259,383,255],'#ffffcc4d');
   shape([366,290,364,271,383,272],'#d0ab7c','#a97245')
 }
 function hands(g,p){
   const {line,fill,disc,gradient,dot}=pen(g);
   for(let m=0;m<2;m++){
     const a=m?PI*p:PI*p/12,l=m?58:43;
     const at=(x,y)=>[208+sin(a)*y+cos(a)*x,101-cos(a)*y+sin(a)*x];
     const c=m?['#435278','#e3f3ef','#4e6988']:['#6e2431','#ff9b68','#a32926'];
     const shape=m?[[0,l],[4,l-14],[2,l-18],[2,-6],[3,-12],[0,-16],[-3,-12],[-2,-5],[-2,l-18],[-4,l-14]]:
           [[0,l],[7,29],[4,23],[3,18],[3,-3],[5,-9],[0,-11],[-5,-9],[-3,-3],[-3,18],[-4,23],[-7,29]];
     fill(shape.flatMap(([x,y])=>at(x,y)),gradient(...at(-5,0),...at(5,0),c),ink);
     line(...at(-1,2),...at(-1,l-5),m?'#ffffed':'#ffdf87');
     line(...at(1,10),...at(1,l-8),m?'#839db5':'#eb5e3e')
   }
   disc(208,101,8,ink);disc(208,101,7,gold);disc(208,101,5,'#673222');
   disc(208,101,4,'#a32e32');disc(207,100,2,'#ea6954');dot(206,99,'#fffed4')
 }
 function cabinet(g){
   const p=pen(g),{box,disc,halo,gradient,line,edge,jewel}=p;
   Eclipse.dial(g);
   box(113,105,36,59,'#25162414');
   const gloss=gradient(0,190,0,256,['#cc8e4128','#ffdf8026','#5225343b']);
   box(157,193,102,63,gloss);
   // 赤い巻き鍵。絵の中では左から出ている。
   const a='#ea9460';
   for(let k of [-1,1]){
     const y=213+k*13;
     disc(301,y,11,ink);disc(301,y,10,'#863024');disc(301,y,9,a);
     disc(301,y+1,8,'#ac3927');disc(301,y,6,ink);
     line(298,y-9,302,y-9,warm)
   }
   box(276,208,20,10,ink);box(276,209,19,8,'#963333');box(276,209,18,2,'#ef9360');
   box(281,206,4,14,'#9b4730');box(281,206,1,13,a);
   box(291,200,6,27,'#5e1b24');box(292,200,4,24,'#bd513c');box(292,200,1,24,'#f69c5c');
   jewel(294,213,5,'#c35a38');halo(296,212,26,'#fe8e3532');
   box(137,281,140,3,'#13101b');
 }
 function late(g,u){
   // すりガラスに映る影は一度しか通らない。歩みは消えたあとも半歩だけ続く。
   const p=pen(g),{box,fill,edge,disc,oval,halo,gradient,line}=p;
   if(u<.12)return;
   const vision=rise(u,.2,.95)*(1-rise(u,2.41,2.89));
   if(vision){
     g.save();g.beginPath();g.arc(208,101,61,0,PI*2);g.clip();
     g.globalAlpha=vision*.84;
     const sky=gradient(0,39,0,165,['#3f243b','#923e40','#dd7847','#fee082','#87453e']);
     box(145,39,126,128,sky);
     disc(239,121,11,'#ffe585');halo(239,121,31,'#ffd894c4');
     for(let i=-1;i<2;i++){
       const a=182+39*i;
       edge([a,146,a,122,a+10,127,a+19,128,a+29,127,a+39,122],'#563234');
       box(a-1,115,3,32,'#4f2832');
       for(let j=6;j<37;j+=6)box(a+j,127-abs(j-20)*.25,1,20,'#582934')
     }
     box(144,141,127,21,'#462637');
     const x=R(124+166*rise(u,.29,2.48)),y=143+R(sin(u*12));
     g.save();g.beginPath();g.rect(x-5,66,42,96);g.clip();
     pair26(g,x,y,x,0);
     g.restore();
     box(146,38,125,124,gradient(0,39,0,167,['#22193787','#fe974717','#43162137']));
     g.restore()
   }
   const t=rise(u,2.4,2.52)*(1-rise(u,2.77,3.76));
   if(t){
     g.save();g.globalAlpha=.7*t;g.translate(182,102);
     const c='#ffd6a77d';
     fill([-10,4,-14,-1,-15,-7,-13,-8,-9,-2,-7,-3,-8,-14,-6,-15,-4,-6,-2,-6,-2,-18,1,-17,2,-6,4,-6,6,-15,8,-13,7,-3,9,-4,12,-10,14,-8,12,-1,9,6,5,11,3,17,-5,16,-6,10],c);
     for(let i=1;i<4;i++)line(-7+i*4,2,-9+i*4,7,'#fffcd528');
     halo(0,0,26,'#ffeeb841');g.restore()
   }
 }
 function board(ctx,img,s,t){
   const b=s.board;
   if(!b||!['sunClock','sunSketch'].includes(b.type))return;
   const frame=tile(ctx,'sun28buf',416,312,()=>{}),g=frame.getContext('2d');
   const {line,fill,disc,box,halo,gradient}=pen(g),d=s.dusk;
   g.save();g.imageSmoothingEnabled=false;
   if(b.type==='sunSketch'){
     box(0,0,416,312,'#0b0912');halo(209,154,218,'#53283347');
     g.drawImage(tile(g,'sun28sketch',416,312,drawing),0,0)
   }else{
     const u=b.clear?t-b.match:-10,turn=rise(t-b.turn,0,.155),q=d.sunHalf28;
     const a=b.start+(q-b.start)*turn;
     g.drawImage(tile(g,'sun28case',416,312,cabinet),0,0);
     const latch=rise(u,2.75,3.64);
     Eclipse.bob(g,false);
     const e=t-b.miss;
     if(e>0&&e<.23)g.translate(R(sin(e*81)),0);
     Eclipse.cage(g,latch);
     if(latch>0)halo(208,229,39,'#ffc3526c');
     late(g,u);
     hands(g,a);
     if(u>0)halo(208,229,56,'#fba0432d')
   }
   g.restore();ctx.save();ctx.imageSmoothingEnabled=false;
   ctx.drawImage(frame,0,0,ctx.canvas.width,ctx.canvas.height);
   if(b.type==='sunSketch'){
      ctx.fillStyle='#614943';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='400 36px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
      ctx.fillText('かがみに　おかあさんが　うつるじかん',613,817)
   }
   ctx.restore()
 }
 function prop(g,img,s,t,o){
   const {x,y,id}=o,d=s.dusk;
   if(id==='sunSketch'){
      const {box,dot,fill,halo}=pen(g);
      box(x-26,y-43,55,45,'#190e19aa');
      box(x-26,y-46,53,45,'#422328');
      g.drawImage(tile(g,'sun28sketch',416,312,drawing),30,18,354,273,x-25,y-45,51,43);
      dot(x-21,y-41,ink);dot(x+20,y-42,ink);halo(x,y-28,33,'#ffd59822');
      return true
   }
   if(id!=='sunCase')return false;
   const {box,line,disc,dot,halo}=pen(g);
   const a=d.sun?11:d.sunHalf28||0;
   WindowArt.prop(g,img,{...s,dusk:{...d,hour:a/2||12}},t,{...o,id:'brassSun'});
   disc(x,y-62,7,'#eed098');
   line(x,y-62,x+sin(PI*a/12)*6,y-62-cos(PI*a/12)*6,'#8f2327');
   line(x,y-62,x,y-62-cos(PI*a)*8,'#2e2532');
   dot(x,y-62,gold);box(x+18,y-26,7,2,'#a73e28');dot(x+20,y-26,'#f1b550');
   box(x+21,y-29,2,8,'#d9894a');disc(x+24,y-29,2,'#b44b30');disc(x+24,y-29,1,ink);
   disc(x+24,y-22,2,'#b44b30');disc(x+24,y-22,1,ink);
   if(d.sun){
     const k=sin(t*4.55);
     box(x-1,y-36,5,3,'#231824');line(x+1,y-37,x+1+k*2,y-34,gold);dot(x+k*2,y-34,warm)
   }
   return true
 }
 function over(){}
 return {prop,over,board}
})();
