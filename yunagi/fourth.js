'use strict';
// 四階の記憶。序章で立ち止まったベンチの先を、窓に残った側から見る。
// t はこのカットの冒頭からの秒数。ロードや再生中断の後にも同じ絵を返す。
const morning26=(()=>{
  const W=416,H=312,cache=new WeakMap();
  const round=Math.round,sin=Math.sin,cos=Math.cos;
  function at(t,a,b){return Math.max(0,Math.min(1,(t-a)/(b-a)))}
  function ease(t,a,b){let k=at(t,a,b);return k*k*(3-2*k)}
  function paper(g){
    function d(c,x,y,w=1,h=1){
      g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
    }
    function line(c,points,w=1){
      const a=(w-1)>>1;
      for(let j=2;j<points.length;j+=2){
        let x=points[j-2],y=points[j-1],u=points[j]-x,v=points[j+1]-y;
        let n=Math.ceil(Math.max(1,Math.abs(u),Math.abs(v)));
        for(let i=0;i<=n;i++)d(c,x+u*i/n-a,y+v*i/n-a,w,w)
      }
    }
    function p(c,points){
      let low=H+1,hi=-H;
      for(let i=1;i<points.length;i+=2){low=Math.min(low,points[i]);hi=Math.max(hi,points[i])}
      const xs=[];
      for(let y=low;y<hi;y++){
        xs.length=0;
        for(let i=0,j=points.length-2;i<points.length;i+=2){
          const a=points[j+1],b=points[i+1];
          if((a<=y&&b>y)||(b<=y&&a>y))xs.push(round(points[j]+(y-a)*(points[i]-points[j])/(b-a)));
          j=i
        }
        xs.sort((a,b)=>a-b);for(let i=1;i<xs.length;i+=2)d(c,xs[i-1],y,xs[i]-xs[i-1])
      }
    }
    return {d,p,line}
  }
  function windowFrame(g){
    const {d,p,line}=paper(g);
    // 内側の部屋は青暗い。古いガラスの欠けと反射を外の風景にだけ重ねる。
    d('#14253628',0,0,W,H);
    let shade=g.createRadialGradient(207,143,65,207,155,201);
    shade.addColorStop(0,'#1d1e3200');shade.addColorStop(.56,'#12152954');shade.addColorStop(1,'#0a0a19cd');
    d(shade,0,0,W,H);
    p('#c6d0d30b',[79,265,245,0,270,0,114,265]);
    p('#ebf6e20b',[114,278,290,0,293,0,119,278]);
    p('#fffadc0d',[178,268,349,0,365,0,246,268]);
    const frost=g.createLinearGradient(0,0,0,255);
    frost.addColorStop(0,'#859db344');frost.addColorStop(.51,'#344b6000');frost.addColorStop(.93,'#344b6016');frost.addColorStop(1,'#8992a277');
    d(frost,0,0,W,258);
    for(let i=0;i<1300;i++){
      const x=(i*213)%416,y=round(134+122*sin(i*31.257));
      if(x>124&&x<294&&y>48&&y<236)continue;
      d(i%5?'#e3dcca17':'#1118342e',x,y,1,i%13?1:3)
    }
    // 中央一枚の左右に細い袖窓。
    for(const x of [18,91,316,388]){
      d('#11132760',x-6,0,22,262);
      d('#d1c09576',x-1,0,1,262);
      d('#0c0e17',x,0,11,262);
      d('#343043',x+1,0,1,262);d('#1b1722',x+2,0,3,262);
      d('#200f14',x+6,0,3,262);d('#72645e',x+9,0,1,262);d('#1a1821',x+10,0,1,262);
      for(let n=0;n<32;n++)d('#08041180',x+1+n*7%9,n*91%253,1,n%11+4)
    }
    d('#0c0c17',0,0,W,26);d('#2e2733',0,22,W,2);
    d('#121020ce',0,26,W,3);d('#bea7766b',0,29,W,1);
    d('#19142c6a',0,30,W,3);
    d('#06060e',0,260,W,52);d('#161828',0,254,W,10);d('#858088',0,254,W,1);d('#433c45',0,256,W,1);
    d('#090a12',0,260,W,4);d('#443f49',0,264,W,1);d('#1c1c2b',0,265,W,6);
    d('#323142',0,271,W,2);d('#0b0c17',0,273,W,5);
    for(let n=0;n<150;n++)d(n%3?'#0a081041':'#6d626d2e',n*183%416,255+n*53%17,n%21+3);
    // 光を通さないカーテンの折り目。房の先は重力に沿わせる。
    for(let i=0;i<2;i++){
      g.save();if(i){g.translate(W,0);g.scale(-1,1)}
      p('#060710',[0,0,143,0,121,42,104,93,79,152,43,213,40,239,72,312,0,312]);
      p('#16111e',[0,0,139,0,121,36,95,102,80,137,48,193,34,227,64,312,0,312]);
      for(let j=0;j<6;j++){
        let x=131-18*j,u=38-6*j;
        p(j%2?'#201824':'#1b1420',[x-10,0,x+2,0,x-13,64,u,232,u+16,312,u-6,312,u-6,208,x-33,70]);
        line('#070812',[x,0,x-14,63,u,228,u+14,310],5);
        line('#3c2d3a',[x-5,0,x-21,76,u-1,209,u+8,312])
      }
      line('#594253',[139,0,119,42,102,94,77,152,41,213,39,238,69,308]);
      line('#33283a',[132,0,111,52,96,95,69,155,34,215,32,237,62,308],2);
      line('#332529',[0,224,23,225,42,227,47,226],8);
      line('#806242',[0,222,23,223,42,225,47,224]);
      line('#534037',[1,226,36,229,43,229,48,226],2);
      line('#28202b',[42,226,51,232,56,245,56,269],3);
      line('#7b5b3b',[43,226,50,232,55,246,55,270]);
      d('#221d22',52,260,8,8);d('#7f6144',53,261,6);d('#4d3b33',53,263,6,2);
      for(let j=0;j<6;j++)line(j%2?'#8a6440':'#43333a',[53+j,268,50+j*2,283+j%3]);
      g.restore()
    }
    const edges=g.createRadialGradient(206,153,121,206,147,250);
    edges.addColorStop(0,'#06051400');edges.addColorStop(.6,'#03030d3f');edges.addColorStop(1,'#030209ef');
    d(edges,0,0,W,H)
  }
  function fingers(g,t){
    if(t<=7.38)return;
    const {d,p,line}=paper(g);
    // 見ているのは小さな右手の甲。人差し指、中指、薬指、小指の順に硝子に触れる。
    const rise=ease(t,7.38,8.04);
    g.save();g.translate(272+round(8*(1-rise)),round(229+115*(1-rise)));
    const shade='#463f51',skin='#837e8a',bone='#bcb8b8',lit='#e3dfce';
    const digits=[[-12,-4,-21,-32],[-4,-8,-10,-39],[4,-5,5,-36],[11,1,19,-26]];
    const poses=digits.map(([x,y,u,v],i)=>{
      const touch=ease(t,7.73+i*.07,7.92+i*.07);
      const tip=round(v+6*(1-touch)),end=round(u+3*(1-touch));
      const joint=round((x+u)/2+1);
      const yy=round((y+v)/2);
      return {x,y,tip,end,touch,joint,yy}
    });
    // 光に近い側だけ、曇りに指の形が滲む。
    for(const {tip,end,touch} of poses){
      g.save();g.globalAlpha=touch;
      const r=g.createRadialGradient(end,tip,1,end,tip,14);
      r.addColorStop(0,'#e4f5e865');r.addColorStop(1,'#d4eef200');d(r,end-14,tip-14,28,28);g.restore()
    }
    for(const {x,y,tip,end,touch,joint,yy} of poses){
      line('#171726',[x,y,joint,yy,end,tip],8);
      line(shade,[x,y,joint,yy,end,tip],6);d('#1c1722',end-2,tip-4,6);
      line(skin,[x-1,y,joint-1,yy,end-1,tip],4);
      line(bone,[x-2,y,joint-2,yy,end-2,tip],2);
      d('#a8a1ae',end-2,tip-3,5,7);
      d('#c8c3c2',end-2,tip-2,4,4);d(lit,end-1,tip-2,3);
      d('#574755',joint-2,yy,3);d('#8d8186',joint-1,yy+2,2);
      if(touch>.7)d('#d9d0c3',end-1,tip-3,2)
    }
    p('#202031',[-16,-6,-9,-10,-6,-8,2,-10,14,0,17,27,15,35,26,83,-4,83,-5,40,-23,23,-32,9,-32,4,-30,2,-27,2,-19,11,-16,10]);
    p(skin,[-16,-6,-13,-10,-7,-6,-3,-10,4,-6,7,-8,15,1,15,23,12,33,16,40,-4,41,-6,36,-21,22,-31,8,-31,5,-29,3,-27,4,-20,12,-17,13,-14,10]);
    p('#635d70',[-12,-5,-6,4,1,6,2,0,10,2,14,9,15,17,11,34,14,39,-3,39,-10,31,-20,22,-11,25,-6,21]);
    p('#50475a',[8,13,14,12,14,23,11,32,13,38,-4,40,-7,31,2,29]);
    line(bone,[-14,-7,-15,9,-15,12,-19,13,-27,4,-30,4]);
    line('#aba2a0',[-13,0,-12,6,-9,10],2);
    line('#8d828c',[-7,-5,-4,-3,-4,7]);d(bone,0,-4,4);d('#a0999c',8,0,3,2);
    // 袖口がまだ暗がりにある。
    p('#151c2e',[-8,36,14,34,23,54,39,85,-4,85]);
    line('#445570',[-8,36,14,34,21,50],2);
    line('#2d3b57',[-6,38,15,36,19,49],3);
    p('#253250',[-5,40,4,38,11,56,14,74,4,66,5,82,-4,82]);
    line('#3d4962',[8,46,10,57,18,70],2);
    line('#20263c',[4,50,7,64,14,81],3);
    g.restore()
  }
  function init(ctx,images){
    function create(w,h){
      if(typeof document==='undefined')return new ctx.canvas.constructor(w,h);
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas
    }
    const canvas=create(W,H),g=canvas.getContext('2d');
    const paint=Field.painter(canvas,{...images},create);
    const surround=create(W,H);windowFrame(surround.getContext('2d'));
    const light=g.createRadialGradient(176,56,12,168,48,181);
    light.addColorStop(0,'#fff1a53b');light.addColorStop(1,'#ffe8b100');
    return t=>{
      // 東雲姉弟の足跡は序章と同じ。弟の反応が一呼吸だけ遅れる。
      const walk=at(t,0,3.1),y=912-140*walk;
      const call=ease(t,4.26,5),run=at(t,4.38,6.57);
      const b=y+34-23*call,ny=976-152*run;
      const kids=[
        {id:0,x:Field.path(y)-18*call,y,dir:t<3.1?'up':'down',go:t<3.1||call>0&&call<1,distance:140*walk+18*call},
        {id:1,x:Field.path(b)+18*call,y:b,dir:t<4.15?'up':'down',go:t<3.1||call>0&&call<1,distance:140*walk+31*call+8}
      ];
      if(run>0)kids.push({id:2,x:Field.path(ny),y:ny,dir:'up',go:run<1,distance:152*run});
      const drift=ease(t,0,6.42);
      paint({kids,cam:{x:276+18*drift,y:846-25*drift},birds:[-3,null],title:false,door:0,prologueOnly:true},t);
      g.fillStyle=light;g.fillRect(0,0,W,H);g.drawImage(surround,0,0);
      // 窓と人物の間にわずかな埃。視点が室内であることを残す。
      for(let i=0;i<27;i++){
        g.fillStyle='rgba(234,219,176,'+(.21+.18*cos(t*1.6+12*i))+')';
        g.fillRect(round((i*173+13+6*t)%416),round((i*97+2.5*t+6*sin(i+t))%312),1,1)
      }
      fingers(g,t);
      return canvas
    }
  }
  return function morning26(ctx,images,s,t){
    if(!cache.has(images))cache.set(images,init(ctx,images));
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache.get(images)(Math.min(8.5,Math.max(0,t))),0,0,1248,936);
    ctx.restore()
  }
})();


'use strict';
// ４階。調度品は足元を原点に、壁掛けは下辺を原点に揃える。
const Decor26=(()=>{
 const {tile,pen}=WindowArt;
 const ink='#110e19',coal='#231621',oak='#653431',edgeLight='#b57950',amber='#db9e58',cream='#ffedba',red='#ac2935';
 const sizes={blind26:[66,76],rabbit26:[21,28],summerBook:[46,41],lastBook:[46,41],mouth26:[42,34],bureau26:[83,56],family26:[59,56],blueprint26:[75,62],case26:[67,40],redCord:[17,66],ward26:[59,82],pin26:[37,30],shoe26:[38,26],peephole:[97,85],chalk26:[41,52]};
 function draw(g,id,empty){
   const {rand,box,dot,oval,disc,line,edge,fill,gradient,halo,jewel}=pen(g);
   const [w,h]=sizes[id];
   const vert=(y,H,...stops)=>gradient(0,y,0,y+H,stops);
   const lightWood=['#af754b','#643331','#854137','#68352f','#3b2225'];
   function trim(x,y,W,H){
     box(x,y,W,H,ink);
     box(x+1,y+1,W-2,H-2,vert(y,H,...lightWood));
     box(x+1,y+1,W-2,1,edgeLight);
     box(x+1,y+2,1,H-4,'#d092664f');
     for(let j=0;j<W*H/21;j++){
       const a=x+1+rand()*(W-3);
       box(a,y+2+rand()*(H-4),Math.min(x+W-a-1,1+rand()*6),1,j%3?'#210c1939':'#e4844930')
     }
   }
   function knob(x,y){
     disc(x,y+1,2,coal);disc(x,y,1,amber);dot(x,y-1,cream)
   }
   function frame(x,y,W,H){
     trim(x,y,W,H);
     box(x+2,y+2,W-4,H-4,coal);box(x+3,y+3,W-6,H-6,amber);
     box(x+4,y+4,W-8,H-8,ink);
     for(let i of [x+3,x+W-4])for(let j of [y+3,y+H-4]){disc(i,j,2,oak);dot(i,j,cream)}
   }
   function table(y,H){
     for(let x of [4,w-10]){
       trim(x,y+3,6,h-y-3);trim(x-1,h-6,8,5)
     }
     trim(3,y+H-5,w-6,11);
     trim(0,y,w,H);
     box(1,y+H-3,w-2,1,edgeLight);
     box(0,y+H,w,1,'#1c091667');
   }
   if(id==='summerBook'||id==='lastBook'){
     table(6,21);knob(22,29);
     const cover=id==='lastBook'?'#344358':'#781f2f';
     box(6,6,34,17,ink);box(7,7,32,15,cover);
     for(let i of [-1,1]){
       const x=22,X=x+i*13;
       for(let j of [2,1,0])fill([x,7+j,x+4*i,5+j,X,5+j,X,17+j,x+4*i,17+j,x,19+j],[oak,'#c79865',cream][j]);
       for(let j=0;j<4;j++)box(i>0?26:11,9+2*j,4+rand()*4,1,'#af7e56');
       line(x+i*2,7,x+i*2,17,'#debb81')
     }
     edge([23,16,24,18,24,22,26,24,26,27],red);
     box(22,7,1,12,oak);halo(23,10,21,'#ffcc6448')
   }
   if(id==='mouth26'){
     table(6,16);
     box(9,3,24,18,ink);box(10,16,22,4,'#9e734d');box(10,18,22,1,oak);
     box(9,2,24,15,'#090713');box(12,3,1,12,'#433046');
     for(let x of [10,31])for(let y of [3,15])dot(x,y,amber);
     fill([14,9,19,6,25,6,30,9,25,13,19,13],red);
     oval(22,9,6,2,'#220a18');
     for(let i=0;i<4;i++)line(18+2*i,8,18+2*i,i%3?8:10,'#dcaf8b');
     line(20,15,20,24,'#711729');dot(20,23,'#cc3942')
   }
   if(id==='rabbit26'){
     const cloth='#cea58b',ear='#ac706c';
     for(let i of [-1,1]){
       oval(10+4*i,6,3,6,ink);oval(10+4*i,6,2,5,cloth);oval(10+4*i,6,1,3,ear);
       oval(10+6*i,20,3,3,ink);oval(10+6*i,20,2,2,cloth)
     }
     oval(10,22,6,6,ink);oval(10,21,5,5,cloth);
     for(let i of [4,16]){oval(i,25,4,3,ink);oval(i,24,3,2,cloth);disc(i,25,1,ear)}
     oval(10,12,8,6,ink);oval(10,12,7,5,cloth);oval(10,11,6,4,'#e8c6a0');
     for(let i of [7,13]){box(i,11,1,2,ink);dot(i+1,11,oak)}
     dot(10,14,red);fill([6,17,14,20,14,17,6,20],red);dot(10,18,amber)
   }
   if(id==='bureau26'){
     table(8,22);
     for(let x of [3,57]){
       trim(x,29,23,26);
       for(let j of [30,41]){trim(x+1,j,21,11);knob(x+11,j+4)}
     }
     trim(25,29,33,10);knob(41,33);
     for(let j=0;j<3;j++){
       let x=9+j%2;
       box(x,15-j*4,18,5,ink);box(x+1,16-j*4,16,3,['#53384b','#41464c','#8c393c'][j]);
       for(let i of [3,14])box(x+i,16-j*4,1,3,amber)
     }
     box(32,11,15,12,'#a37e5a');box(33,10,16,12,'#d9b98a');
     for(let i=0;i<4;i++)box(35,12+i*2,5+rand()*6,1,'#885d51');
     box(57,14,8,6,ink);box(59,11,4,3,coal);line(61,15,72,0,ink);
     fill([63,11,65,4,70,0,73,0,71,6,66,10],'#ba9772');line(64,11,72,0,'#71534c');dot(58,15,'#8a7898')
   }
   if(id==='family26'){
     frame(0,0,w,h);
     box(6,6,47,44,vert(5,45,'#312034','#b07855','#462338'));
     halo(29,24,25,'#efbe7566');
     for(const [x,y,m,dress] of [[16,19,0,'#69283d'],[41,17,1,'#242032'],[28,32,2,'#47547a']]){
       const child=m===2,a=child?5:6;
       fill([x-10,49,x-9,y+10,x-4,y+6,x+4,y+6,x+9,y+10,x+10,49],dress,ink);
       fill([x-4,y+7,x+4,y+7,x,y+13],'#f1c494');dot(x,y+14,amber);
       if(!m)oval(x-5,y-5,4,5,coal);
       oval(x,y,a+1,a+2,ink);oval(x,y+1,a-1,a,'#b46c53');oval(x-1,y+1,a-2,a-1,'#df9567');
       for(let i of [-1,1]){
         box(x+2*i,y,1,2,coal);
         if(!m||child)box(x+a*i-1,y-1,2,child?7:6,ink)
       }
       line(x-1,y+4,x+1,y+4,'#954835');
       fill([x-a,y-2,x-3,y-6,x+3,y-5,x+a,y-1,x+2,y-3,x-2,y-2],coal);
       if(child)fill([x-4,y-6,x+4,y-8,x+4,y-4,x-4,y-8],red);
       if(m===1)box(x-1,y+9,3,7,coal)
     }
     for(let k=0;k<260;k++)dot(6+rand()*46,6+rand()*43,k%2?'#240d2535':'#fff6ad1b');
     box(20,51,19,3,oak);box(21,52,17,1,amber)
   }
   if(id==='blueprint26'){
     box(1,1,w-2,h-2,ink);box(2,2,71,58,vert(1,57,'#263d57','#475677','#29344d'));
     for(let i=4;i<72;i+=5)box(i,4,1,53,'#9abed12b');
     for(let j=4;j<58;j+=5)box(4,j,67,1,'#9abed12b');
     const P='#d7dfcf';
     for(let i of [3,71])for(let j of [4,56])knob(i,j);
     box(10,50,55,1,P);box(14,12,3,38,P);box(13,16,5,26,'#80afc2');
     for(let i of [16,28,42])box(12,i,8,2,P);
     edge([52,48,62,48,62,17,60,15,59,15,56,18,56,46],P);
     line(58,18,58,46,P);box(56,49,8,1,P);
     for(let j of [21,37])for(let i=21;i<56;i+=3)box(i,j,2,1,cream);
     edge([47,18,50,21,47,24],cream);edge([28,34,25,37,28,40],cream);line(56,21,56,37,cream);
     edge([29,10,43,10],P);box(32,12,8,1,P);
     for(let i=25;i<47;i+=3)box(i,54,1+rand(),2,P)
   }
   if(id==='case26'){
     trim(1,0,w-2,23);frame(3,1,w-6,20);
     box(7,5,53,12,vert(5,12,'#3c1225','#712734'));
     trim(0,17,w,21);trim(1,31,w-2,9);
     box(4,19,59,10,'#220e1b');box(5,20,57,8,'#481527');
     for(let i of [4,59]){box(i,30,4,9,amber);dot(i+2,33,oak)}
     if(!empty){
       box(18,23,29,4,ink);box(20,22,27,3,amber);box(20,22,26,1,cream);
       for(let x of [23,39]){box(x,20,4,7,oak);box(x,20,3,6,amber);box(x,20,1,6,cream)}
       line(47,24,47,20,amber);disc(47,20,2,amber);dot(46,19,cream)
     }
     knob(33,32)
   }
   if(id==='blind26'||id==='peephole'){
     const cx=w>>1;
     trim(3,5,w-6,h-8);trim(0,0,w,8);
     box(8,10,w-16,h-17,'#150f1c');
     for(let i=0;i<2;i++){
       const x=i?cx+1:9,W=cx-10;
       trim(x,10,W,h-17);box(x+3,13,W-6,h-23,'#251722');
       for(let j=13;j<h-12;j+=5){
         box(x+3,j,W-6,4,vert(j,4,'#673533','#452829','#321c26'));
         if(rand()>.45)box(x+3,j+4,W-6,1,'#96554c63')
       }
       for(let j of [16,h-20]){
         const k=i?x+W-12:x;
         box(k,j,12,3,ink);box(k+2,j+1,7,1,'#906048')
       }
     }
     if(id==='blind26'){
        box(cx-1,10,1,h-17,'#b9744f');box(cx-1,29,1,28,cream);
        halo(cx,37,22,'#ffc26974');knob(cx-4,47);knob(cx+4,47)
     }else{
       frame(17,23,63,42);
       box(22,28,53,32,vert(28,32,'#7e97ae','#f6dda7','#eee39e','#687e46','#274c3a'));
       for(let j=0;j<6;j++)box(25+rand()*29,31+rand()*9,7+rand()*10,1,'#fff7d68c');
       fill([46,48,49,48,56,59,42,59],'#dac48a');
       for(let i=22;i<75;i++){
         if(i<44||i>52)box(i,48-rand()*3,1,6,'#34533e');
         if(i%3===0)box(i,48,1,6,'#262331')
       }
       box(22,50,53,1,'#413544');
       for(let i of [-1,1])for(let j=0;j<40;j++){
         let x=cx+i*(15+rand()*7),y=38+rand()*17;
         disc(x,y,3,rand()<.5?'#284331':'#465a37');disc(x,y-2,2,'#828653')
       }
       box(21,27,55,33,vert(27,33,'#130b21cc','#190a1200','#1a0e2918','#160e24a6'))
     }
     trim(0,h-7,w,7)
   }
   if(id==='redCord'){
     for(let j=0;j<48;j++){
       let x=7+Math.round(Math.sin(j/9));
       box(x-1,j,5,1,'#340e19');box(x,j,3,1,'#991a30');dot(x+j%3,j,'#ff7659')
     }
     disc(8,49,5,ink);disc(8,49,4,red);disc(7,48,2,'#e45448');
     fill([6,53,10,53,14,64,2,64],red,ink);
     for(let i=0;i<4;i++)line(6+i,55,3+3*i,63,i<2?'#ed473e':'#681435');
     box(5,53,7,2,amber)
   }
   if(id==='ward26'){
     trim(3,4,53,75);trim(0,0,59,7);trim(2,73,55,7);
     box(8,8,43,62,ink);box(11,10,37,59,vert(10,59,'#1d1320','#411f25','#1b1421'));
     for(let x of [4,48]){
       trim(x,7,7,66);trim(x-1,76,9,6)
     }
     box(11,11,37,2,edgeLight);edge([28,11,28,10,31,10,31,13,28,15,28,17,17,22,41,22,30,17],amber);
     fill([19,20,24,19,25,24,33,24,34,19,39,20,37,31,35,35,44,59,36,62,26,61,22,63,15,59,23,35,21,31],vert(19,43,'#7388ab','#c4d3e0','#7794b4','#506e96','#889fba'),ink);
     for(let x of [19,23,29,34,39])line(29+(x-29)*.45,37,x,59,'#465979');
     box(23,34,13,3,'#485e8a');line(23,34,34,34,'#a1bfda');
     for(let j of [26,29,32])dot(29,j,cream);
     edge([20,20,20,25,22,30],cream);edge([17,58,23,61,26,59,36,60,42,58],'#dbe4d9');
     for(let j=0;j<40;j++)dot(23+rand()*12,23+rand()*34,'#fffef821')
   }
   if(id==='pin26'){
     trim(1,1,35,17);box(4,4,29,10,'#301326');
     trim(0,10,37,15);trim(1,21,35,9);
     for(let i of [5,11,17]){
       trim(i,11,6,9);box(i+1,13,4,5,i===5?amber:i===11?'#8e94af':'#6e7949')
     }
     oval(28,16,6,4,'#a62638');
     for(let i of [24,28,32]){line(i,15,i+i-28,7,cream);disc(i+i-28,7,1,'#e16561')}
     knob(18,24)
   }
   if(id==='shoe26'){
     for(let x of [10,27]){
       oval(x,12,7,12,ink);oval(x,11,6,10,'#50313a');oval(x,7,5,6,'#98604c');oval(x,7,4,5,'#1e1321');
       box(x-6,10,13,4,oak);box(x-5,10,11,1,edgeLight);box(x+3,11,3,2,amber);
       oval(x,17,6,5,'#783c3c');oval(x-2,16,3,1,'#bc7956');line(x-4,22,x+4,22,'#c89671')
     }
   }
   if(id==='chalk26'){
     for(let x of [4,32])trim(x,37,5,15);
     trim(2,43,37,4);frame(0,1,41,43);box(5,6,31,33,'#243635');
     for(let i=0;i<62;i++)box(5+rand()*26,6+rand()*32,rand()*4,1,'#eeedcf14');
     for(let x of [11,20,29]){
       const boy=x===20,y=boy?20:16,C=boy?'#dfc575':x===11?'#e4a299':'#aecbe2';
       disc(x,y,4,C);disc(x,y,3,'#223537');dot(x-1,y,cream);dot(x+1,y,cream);
       if(!boy){edge([x-4,y+2,x-4,y-2,x,y-5,x+4,y-3,x+4,y+2],C);edge([x,y+4,x-3,29,x+3,29,x,y+4],C)}
       else{box(x-4,y-4,10,2,C);line(x,y+4,x,29,C)}
       edge([x-4,25,x,y+6,x+4,25],C);edge([x-3,34,x,29,x+3,34],C)
     }
     box(24,40,6,1,cream)
   }
 }
 function prop(g,images,s,t,o){
   const {id,x,y}=o,spec=sizes[id];
   if(!spec)return false;
   const [w,h]=spec,empty=id==='case26'&&s.dusk.caseOpen;
   const {oval,halo}=pen(g);
   if(o.solid||o.bh>0||!['blind26','peephole','blueprint26','family26','redCord'].includes(id)){
     oval(x,y-1,w*.5,4,'#09031265');oval(x,y,w*.4,2,'#07020b5e')
   }
   g.drawImage(tile(g,'decor26'+id+(empty?'open':''),w,h,c=>draw(c,id,empty)),x-(w>>1),y-h);
   if(id==='summerBook'||id==='lastBook')halo(x,y-27,37,'#ffc66e2a');
   if(id==='case26'&&!empty)halo(x,y-17,14,'#fbe0a445');
   return true
 }
 return {prop}
})();



// ４階の二冊。体の具合をつけていた日記と、鏡の側に残った日記。
// 一頁が一枚の絵と一場面。開いた回数やページ送りで結末を決めない。
const Fourth26=(()=>{
 const {pen,tile}=WindowArt,{round:R,floor:F,abs,sin,cos,PI}=Math;
 const pages=[
  [
   ['七月十六日　雨','窓から見えるのは、裏の塀だけ。','きょうは、かたつむりが','上までのぼるのを見ていた。','snail'],
   ['七月二十日　晴れ','お父さんが、壁いっぱいの鏡を','つけてくれた。','寝たままでも、表の庭が見える！','glass'],
   ['七月二十三日　晴れ','夕方、鏡のわたしと','じゃんけんをした。','はじめて、わたしが勝った。','scissors'],
   ['七月二十四日　晴れ','お父さんが、窓に鍵をかけた。','あの子が鏡の中で鍵を落とすと、','わたしの足もとにも、ひとつ。','key'],
   ['七月二十五日　くもり','お母さんの手鏡を、あの子に見せた。','鏡の中は、どこまでも続く廊下。','夕方になっても、出てこなかった。','twins']
  ],[
   ['八月十一日　晴れ','きょうは歩いて、お母さんと門まで。','窓の廊下で、柱をよけたとき、','だれかと肩がぶつかった。','pillar'],
   ['八月十一日　夕方','お母さん、気がつかなかった。','あの子と手をつないで、','そのまま門を出ていった。','pair'],
   ['八月十二日、たぶん','窓をたたくのは、もうやめた。','爪がふたつ割れた。','いつまで待ったら、夜になるの。','hand'],
   ['　　　月　　　日','庭にくる子のまねをした。','その子の顔をしている間だけ、','外を歩けた。門まで、ひとりで。','gate'],
   ['　　　月　　　日','あの子が門を出られたのは、','お母さんが、わたしを','迎えに来てくれたからだ。','pair'],
   ['　　　月　　　日','わたしも、迎えに来てほしい。','','だれかを、かくしておけばいい。','pillar'],
   ['きょうの朝','赤いスカートと、緑のぼうし。','あの子たちが、また来た。','','きょうは、青い子があいてる。','ribbon']
  ]
 ];
 // 日記の余白の鉛筆画。二回目にだけ、手を引く側の背が低くなる。
 function sketch(g,type,later){
   const {edge,box,line,rand,oval,fill,disc,halo}=pen(g);
   let c='#694432cd',f='#854b3498',b='#432c24d1',r='#973937db';
   function e(p,color=c){edge(p,color);edge(p.map(v=>v+rand()*1.5-1),'#66482e43')}
   function child(x,y,h,skirt=true){
     const s=h/52;g.save();g.translate(x,y);g.scale(s,s);
     oval(0,-39,10,12,f);oval(0,-39,9,11,b);
     for(let i=-6;i<8;i+=3)e([i,-47,i+1,-40,i,-30],f);
     e([-9,-30,-6,-28,7,-29,10,-33]);
     if(skirt)fill([-5,-28,-11,-12,-2,-11,10,-12,4,-28],'#6b4e5459',c);
     else e([-5,-28,-6,-16,5,-16,5,-28]);
     e([-4,-12,-6,-2,-9,-2]);e([4,-12,5,-4,7,-3]);
     g.restore()
   }
   function arch(x,y,w,h){
     e([x,y+h,x,y+6,x+5,y+1,x+w-6,y,x+w,y+6,x+w,y+h,x,y+h],b);
     e([x+1,y+h-2,x+2,y+6,x+6,y+2,x+w-6,y+2,x+w-2,y+7,x+w-2,y+h-2,x+1,y+h-2],f)
   }
   switch(type){
    case 'snail':
      e([4,47,60,46]);e([54,37,49,34,43,36,36,41,9,42,5,46,45,45,53,41,54,37]);
      e([50,34,47,26]);e([53,36,58,29]);disc(47,25,1,c);disc(59,28,1,c);
      for(let k=0;k<17;k+=.06)box(29+k*cos(k),32+.85*k*sin(k),1,1,c);break;
    case 'glass':case 'pillar':
      arch(10,2,42,52);e([31,5,31,51]);e([13,25,49,25]);
      for(let i=1;i<8;i++)e([14+i,24,27,11+i],f);
      if(type==='pillar'){box(24,0,12,55,b);box(21,0,18,4,c);box(21,52,18,4,c);e([27,6,27,51],'#efd8a071')}break;
    case 'key':
      oval(18,16,11,10,b);oval(18,16,8,7,'#d6bb91');e([23,25,48,49,52,45,47,40,51,36,45,31,41,35,27,21,23,25]);e([27,26,48,46]);e([10,12,6,10,7,1,18,3,21,7,14,15],r);break;
    case 'twins':
      for(let i=0;i<4;i++)arch(9+4*i,4+5*i,40-8*i,50-10*i);
      oval(48,34,10,11,b);oval(48,34,8,9,'#dbc391');e([48,46,48,57,51,57,50,45],b);break;
    case 'scissors':case 'hand':
      e([18,54,19,41,13,31,6,22,9,20,20,27,18,5,22,4,26,24,34,3,38,4,34,25],b);
      e(type==='hand'?[34,25,43,9,46,10,41,29,52,21,54,24,44,38,36,44,35,53]:[34,25,40,22,43,26,47,26,46,37,37,45,36,54],b);
      e([16,25,26,30,21,37]);e([17,50,37,48]);if(type==='hand'){e([19,4,22,12,21,19],r);e([35,4,34,10],r)}break;
    case 'pair':
      child(17,54,later?32:54,!later);child(44,54,41);e([21,later?38:26,26,37,31,39,36,36,40,34],b);break;
    case 'gate':
      for(let x of [6,52]){box(x,9,6,45,c);disc(x+3,5,4,b)}
      for(let i=0;i<9;i++){let x=15+i*4;e([x,12+9*sin(i/8*PI),x,51]);disc(x,12+9*sin(i/8*PI),1,b)}
      e([10,23,31,27,55,22]);e([10,47,55,47]);break;
    case 'ribbon':
      fill([28,10,19,9,14,22,18,23,14,32,8,46,25,51,39,50,54,46,43,24,48,21,43,10,35,9,32,15,28,10],'#556180a3','#4f515e');
      e([18,25,42,25]);e([31,4,33,1,35,3,31,7,31,10]);for(let i=-2;i<=2;i++)e([31+3*i,27,30+7*i,47],'#57576773');break
   }
 }
 function spread(ctx,s,t){
    let b=s.board,k=+b.last,list=pages[k],p=list[b.page],end=b.page===list.length-1;
    const paper=tile(ctx,'paper26'+k,416,312,g=>{
       const {box,dot,line,edge,fill,oval,gradient,rand}=pen(g);
       box(0,0,416,312,gradient(0,0,380,300,['#08070b','#2b171a','#08070e']));
       const red=k?'#372532':'#502126';
       box(41,25,334,266,'#040306');box(39,20,335,266,red);box(43,22,2,262,'#af775453');box(371,23,1,259,'#956148');
       for(let j=7;j>=0;j--){box(46+j,26+j,313,244,j%2?'#755845':'#b09169');box(358+j,28+j*.56,1,241,'#714e35')}
       box(48,26,309,243,gradient(48,30,353,225,['#ad8d67','#f2dfbe','#eedbb2','#e1c49a','#d3ac7e']));
       box(48,26,22,243,gradient(48,26,70,26,['#44322e','#9e805f','#deba8a00']));
       box(49,27,307,3,'#85603b2e');box(356,27,1,241,'#85653277');
       for(let i=0;i<7000;i++){let x=49+rand()*306,y=27+rand()*240;dot(x,y,rand()<.5?'#491e1610':'#fffbe52a')}
       for(let i=0;i<116;i++){const x=rand()>.5?353-rand()*8:69+rand()*3;oval(x,29+rand()*235,rand()*3,rand()*2,'#76391514')}
       for(let i=0;i<9;i++){const y=82+i*19;line(68,y,338,y,'#77493820')}
       line(69,65,338,65,'#7d483560');line(69,67,338,67,'#7d483540');
       for(let i=0;i<8;i++){let y=40+i*30;oval(53,y,2,2,'#342221');line(44,y+1,53,y,'#bb9981');line(44,y+2,53,y+1,'#805d45')}
       fill([321,20,334,20,334,60,327,53,321,61],k?'#493c54':'#8a2830','#57212a');
       line(323,24,323,56,'#ffe2ad6c');line(332,24,332,55,'#ffe2ad6c')
    });
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(paper,0,0,1248,936);
    const style='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
    function print(str,x,y,n,ink){ctx.font='400 '+n+'px '+style;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.fillText(str,x,y)}
    const u=Math.min(1,Math.max(0,(t-b.at)/.19));
    ctx.translate(R((1-u)*7),0);
    print(p[0],226,147,41,'#6a322b');
    for(let j=1;j<p.length-1;j++)print(p[j],229,278+76*(j-1),38,'#39241c');
    ctx.drawImage(tile(ctx,'page26-'+k+'-'+b.page,64,60,g=>sketch(g,p.at(-1),k)),806,560,192,180);
    print('―  '+String(b.page+1).padStart(2,'0')+'  /  '+String(list.length).padStart(2,'0')+'  ―',496,747,25,'#886044');
    print(end?'Ｓｐａｃｅ　閉じる':'Ｓｐａｃｅ　次の頁',498,893,26,'#e4d8c2');
    if(u<1){const grad=ctx.createLinearGradient(160,0,1090,0);grad.addColorStop(0,'#37132600');grad.addColorStop(.74,'#38151046');grad.addColorStop(1,'#130c1000');ctx.globalAlpha=1-u;ctx.fillStyle=grad;ctx.fillRect(149,81,919,722)}
    ctx.restore()
 }

 // 黄昏の連窓。庭の暗い奥を同じ高さにそろえる。
 function landscape(g,w,i){
    const {rand,box,dot,line,edge,fill,oval,disc,gradient,halo}=pen(g);
    const vert=(y,h,...colors)=>gradient(0,y,0,y+h,colors);
    const iron='#140f1a',rim='#77463b',bright='#c07b4d';
    box(0,0,w,83,iron);box(4,5,w-8,69,vert(6,67,'#472a4c','#ac4854','#ff9857','#efb15f','#493039'));
    let sx=w*.69;
    halo(sx,46,46,'#ffd068c2');
    if(i===3||w>100)disc(sx,46,8,'#ffe695');
    for(let j=0;j<w*.51;j++)box(4+rand()*(w-10),rand()*26+12,Math.min(rand()*30,w*.22),rand()+.4,rand()>.5?'#ffc4803b':'#48264c40');
    for(let j=0;j<3;j++){
      const c=['#834358','#5e3145','#361e34'][j];
      for(let x=4;x<w-4;x++){
        const a=x+i*75,top=F(42+7*j+sin(a*.066+j*3)*4+3*cos(a*.15+2*j)+rand()*3);
        box(x,top,1,74-top,c)
      }
    }
    let trees=[9,w-20];if(w>100)trees.push(85,156,214,350);
    for(let x of trees){
      const y=39+F(rand()*15);box(x,y,3,23,'#190f20');
      for(let k=0;k<12;k++){
        const a=x+rand()*34-15,b=y-rand()*15;
        line(x+1,y+14,a,b,'#251226');oval(a,b,rand()*9+3,rand()*8+3,'#2f182d');
        for(let j=0;j<42;j++)box(a+(rand()-.5)*18,b+(rand()-.5)*18,2,2,rand()>.6?'#58243786':'#221427bd')
      }
    }
    if(i===1){for(let x of [21,37])line(x,24,x,57,iron);box(20,57,20,2,iron);line(8,19,42,24,iron)}
    if(w>100){
      for(let x=12;x<w-7;x+=8){line(x,58,x,72,'#1e1222');disc(x,58,1,'#281221')}
      box(5,61,w-10,2,'#311625')
    }
    for(let x=9;x<w-8;x+=3+rand()*37)line(x,10,Math.min(x+14,w-6),55,'#f5c8c221');
    box(0,1,w,2,'#905342');box(1,3,w-2,4,'#301c24');box(3,6,w-6,1,bright);
    for(let j=0;j<=(w>100?12:2);j++){
      let x=R((w-5)*j/(w>100?12:2));box(x,6,5,69,'#160f1b');box(x+1,6,1,66,'#57303a');box(x+4,6,1,65,'#9d5234')
    }
    for(let y of [22,51]){box(3,y,w-6,3,'#271322');box(3,y,w-6,1,rim)}
    box(0,71,w,9,iron);box(0,72,w,2,rim);box(1,72,w-2,1,bright);box(2,76,w-4,1,'#513036');box(4,79,w-8,1,'#291925')
 }
 function prop(g,img,s,t,o){
    const {id,x,y}=o;
    if(Decor26.prop(g,img,s,t,o))return true;
    if(id==='rail26'||/^glass[A-D]$/.test(id)){
       const w=o.w*2,i=id==='rail26'?4:'ABCD'.indexOf(id.slice(-1));
       g.drawImage(tile(g,'window26'+i,w,83,b=>landscape(b,w,i)),x-o.w,y-83);
       const {box,line,oval,disc}=pen(g);
       if(i===3){box(x+10,y-68,2,52,'#402338');box(x-13,y-68,2,52,'#402338');box(x-11,y-20,20,1,'#efac8e55')}
       return true
    }
    return false
 }
 function over(g,img,s,t,m,cx,cy){
    const {box,halo,edge,fill,line,oval,dot,gradient}=pen(g);
    if(m.key==='lane26')thirdPane26(g,img,s,t);
    if(m.key==='lane26'||m.key==='arch26'){
       for(const o of m.items){
         if(o.id!=='rail26'&&!/^glass[A-D]$/.test(o.id))continue;
         const n=o.id==='rail26'?12:2,a=(o.w*2-10)/n;
         for(let i=0;i<n;i++){
           let x=o.x-o.w+5+i*a;
           fill([x,97,x+a-3,97,x+a-21,167,x-18,167],gradient(x,97,x,167,['#ed674239','#fea7590a']))
         }
         halo(o.x,74,91,'#fb734827')
       }
    }
    if(m.key==='court'&&!s.dusk.rescued&&s.dusk.caseOpen)halo(216,69,30,'#ffc08c56');
    if(m.key==='arch26'){
       // 狭い柱で一瞬だけ視界を遮る。鏡が閉じていれば、窓にいるのは二人だけ。
       const a=s.kids[0],b=s.kids[1],d=s.dusk;
       g.save();g.beginPath();g.rect(144,20,411,63);g.clip();
       for(const p of [a,b]){
          if(!p)continue;
          const dir={down:3,up:0,left:1,right:2}[p.dir],col=p.go?[0,1,2,1][F(p.distance/7)%4]:1;
          const sheet=p===a?(d.changed?img.akari:(!d.sealed?img.noPin26:img.akari)):(d.returned?img.teru:img.bareTeru);
          const offset=p===a&&!d.sealed?R(sin((p.x-353)*.052)*4):0;
          g.globalAlpha=.35;
          g.drawImage(sheet||img.akari,col*32,dir*32,32,32,R(p.x)-16+offset,R(48-(p.y-118)*.24),32,32)
       }
       g.restore();
       for(let x of [162,353,544]){
          const w=x===353?24:10,k='#090811';
          fill([x-w-6,0,x+w+6,0,x+w+6,184,x+w+11,187,x+w+11,204,x-w-10,204,x-w-10,188,x-w-6,184],k);
          box(x-w-3,0,2*w+7,181,gradient(x-w,0,x+w,0,['#170e19','#37212a','#1a111b','#0a0912','#21111b']));
          for(let h of [4,10,16,22,27,31]){
             const X=x-w+R(h*w/18);box(X,0,1,177,'#e5905415');box(X+2,0,2,178,'#07061268')
          }
          for(let y of [8,16,166,173,182,193]){
             let z=w+(y>180?9:6);
             box(x-z,y,z*2+1,7,'#0c0710');box(x-z,y,z*2+1,1,'#643639');box(x-z+2,y+2,z*2-3,2,'#2b1723');
             box(x-z+1,y,3,1,'#945141')
          }
          line(x-w-5,0,x-w-5,182,'#99523d8c');line(x+w+5,0,x+w+5,182,'#e8986226');
          oval(x,204,w+22,3,'#090711b8')
       }
    }
    if(m.key==='watchRoom26'){
       halo(146,71,70,'#e8edbd30');
       for(let j=0;j<9;j++)dot(113+((t*4+j*11)%58),103+j*5+R(sin(t+j)*4),'#fbdca651')
    }
    if(m.key==='loft26'&&s.dusk.eastOpen)halo(277,95,57,'#ffba6e51');
    for(const o of m.items)if((o.id==='lastBook'&&!s.dusk.readLast)||(o.id==='summerBook'&&!s.dusk.readSummer)){
       halo(o.x,o.y-30,27,'#ffdb8452');
       const j=R(1.6+1.8*sin(3*t)),x=o.x+6,y=o.y-33;
       if(j>0){box(x-j,y,2*j+1,1,'#ffe8aa');box(x,y-j,1,j*2+1,'#fff0ca')}
    }
 }
 function board(ctx,img,s,t){
    if(s.board?.type==='august26')August26.paint(ctx,img,s,t);
    if(s.board?.type==='diary26')spread(ctx,s,t);
    if(s.fx?.kind==='morning26')morning26(ctx,img,s,s.fx.u*8.5)
 }
 return {prop,over,board,pages}
})();



'use strict';
// 額縁の親子。座標は二人の中央、接地している靴の底。
function pair26(g,x,y,walkDistance=0,turn=0){
  const R=Math.round,step=walkDistance?Math.sin(walkDistance*.232):0, stride=walkDistance?Math.sin(walkDistance*.297):0;
  const ink='#180f1b',dark='#311a2a',wine='#551d35',red='#802941',coral='#b14b49',gold='#e7aa68',pale='#ffd6a0',skin='#db8a60',shade='#994d45',denim='#394269',blue='#566591',sky='#909fc0';
  g.save();g.translate(R(x)-30,R(y)-60);
  function d(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
  function line(c,u,v,x,y,w=1){
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v)),s=(w-1)>>1;
    for(let i=0;i<=n;i++)d(c,u+(x-u)*i/n-s,v+(y-v)*i/n-s,w,w)
  }
  function poly(c,a){
    let hi=0,lo=62;
    for(let i=1;i<a.length;i+=2){hi=Math.max(hi,a[i]);lo=Math.min(lo,a[i])}
    const xs=[];
    for(let v=lo;v<hi;v++){
      xs.length=0;
      for(let i=0,j=a.length-2;i<a.length;i+=2){
        const y=a[i+1],b=a[j+1];
        if((y<=v&&b>v)||(b<=v&&y>v))xs.push(R(a[i]+(a[j]-a[i])*(v-y)/(b-y)));
        j=i
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)d(c,xs[i],v,xs[i+1]-xs[i]);
    }
  }
  const pal={k:ink,h:'#2b1721',m:'#47242a',s:'#734036',r:red,c:coral,g:gold,e:pale,f:skin,o:shade,u:'#b26a52',a:'#ffe4b9'};
  function tile(x,y,rows){
    rows.forEach((r,v)=>{for(let u=0;u<r.length;u++)if(pal[r[u]])d(pal[r[u]],u+x,v+y)})
  }
  // スカートの内側を交互に踏みかえる。奥の足は半歩前。
  for(const kid of [false,true])for(const z of [1,-1]){
    const b=kid?13:44,a=kid?stride:step;
    const s=R(b+z*(2+a*(kid?3:5)));
    const v=60-(z*a<-.45?1:0),near=z<0;
    line(ink,b+z*2,51,s,v-2,4);
    line(near?'#e1b991':'#996454',b+z*2,51,s,v-2,2);
    d(ink,s-2,v-2,5,3);d(ink,s+3,v-1,3,2);d(near?'#64293a':'#412232',s-1,v-2,3);d(near?shade:dark,s+1,v-1,3)
  }
  const m=R(Math.abs(step)*.7),q=R(Math.abs(stride)*.7);
  g.save();g.translate(0,m);
  // 母の裾と、向こう側の袖
  poly(ink,[45,18,52,21,55,28,54,33,56,40,52,41,48,34]);
  poly(wine,[46,20,51,22,54,28,53,33,55,39,53,39,48,28]);
  const hem=R(step*2);
  poly(ink,[41,14,49,15,49,19,53,22,53,29,51,32,52,36,56,43,59+hem,55,55,57,35,57,28,55,32,50,36,38,38,32,36,23,37,20,41,18]);
  poly(wine,[42,16,48,16,48,20,52,22,52,29,50,32,51,36,55,43,58+hem,54,54,56,35,56,30,54,34,48,39,32,37,21]);
  poly(red,[43,22,51,22,52,28,49,32,50,36,55,47,57+hem,54,52,55,45,39,44,48,39,53,41,36]);
  poly(dark,[32,53,38,40,40,36,38,48,42,43,39,55]);
  poly(coral,[48,37,51,40,55+hem,53,52,53]);
  line(coral,43,43,42,51);line(gold,51,37,57+hem,53);
  d('#af6548',36,54,19);d(red,40,55,12);d(dark,39,32,12,2);d(gold,49,32,2);
  d(shade,43,15,5,6);d(skin,46,18,2,3);
  poly('#ac705b',[39,19,45,20,48,22,49,19,52,22,49,28,46,24]);
  line(pale,41,19,48,23);line(pale,49,21,49,25);d(gold,48,25,2,2);d('#f6e6aa',49,25);
  // 結った髪、耳飾り、横顔
  tile(31,0,[
    '...........kkkkkk',
    '.........kkmssssmkk',
    '.......kkmmssmmmsmsk',
    '...kkkkkmmsmmhhhmmsmk',
    '..kmmmkhhmmmhhhmhhhmk',
    '.kmssmhkhmhhhmmhhmhhsk',
    '.kmhmhkkhhhmmsmhhhehhk',
    '.khmhhkmkhmmhhhmheaek',
    '..khhkhhmmmhhhmhfeeek',
    '..kkkhhmmhhhhhshfuook',
    '.....kkhhhhkofofefkek',
    '......khhhhkffufefkfk',
    '.......kkhhkogfffeefuk',
    '.........khkhufefeeek',
    '..........kkg.oefeouk',
    '............a.oefefk',
    '..............ooook'
  ]);
  d('#532f2a',46,15,1,2);d(shade,47,15,2,2);d(ink,52,11);d('#d57e56',51,11);d(skin,44,14,2,3);
  // 手前の長袖は肘を少し曲げて娘へ。
  poly(ink,[38,20,42,21,44,25,42,29,39,30,36,35,29,40,25,36,32,30,34,27,34,24]);
  poly(wine,[38,21,41,22,43,25,41,28,38,29,35,34,29,39,27,36,33,30,35,27,35,24]);
  poly(red,[38,21,41,22,42,25,41,27,37,28,35,26,36,23]);
  line(coral,39,22,41,24);line(red,35,32,29,37,2);line('#904039',35,27,38,29);
  g.restore();

  g.save();g.translate(0,q);
  // 娘の右袖、丸襟、青いワンピース
  line(ink,15,40,21,39,5);line(blue,15,40,21,39,3);
  poly(ink,[9,33,16,33,17,37,20,40,18,45,22,53,19,55,4,54,8,44,5,40,8,37]);
  poly(denim,[10,35,15,35,18,40,17,45,21,53,7,53,9,44,7,40]);
  poly(blue,[10,38,17,38,16,45,20,52,14,52,13,46,11,51,8,52,11,44]);
  line(sky,16,46,19,52);d('#28304d',10,44,8,2);d(sky,10,44,7);
  line('#e5b28b',8,53,19,53);line(pale,10,37,15,40);d(gold,15,41);
  const ax=7+R(stride*3);
  line(ink,8,40,ax,47,5);line(denim,8,40,ax,47,3);
  d(ink,ax-2,47,5,4);d(skin,ax-1,48,3,2);d(pale,ax-1,47,3);d(blue,7,40,3,4);
  tile(4,22,turn<.5?[
    '......kkkkkk',
    '....kkmmssmmkk',
    '...khmsmmhmmsmk',
    '..khmmhhhhhmmhmk',
    '.khhhhmhhhhhhehk',
    '.khhmmmmhhhheeeek',
    '.khmmmmhhhmmfeeek',
    '.khhmmhhmhheefkek',
    '.khhmhhhfofeefkfk',
    '.khhhhhkfufeeeefe',
    '.khhkhhkhuofeeefk',
    '.kkhkhhhkhooefuk',
    '.khkmhkhhk.koook',
    'kmmhhkhhkk',
    'khhkkmkkk',
    '.kk..k'
  ]:[
    '......kkkkkk',
    '....kkmmssmmkk',
    '...khmsmmhmmsmk',
    '..khmmhhhhhmmhmk',
    '.khhhmhhhmhhhemmk',
    '.khhmhhhhhmhfeehk',
    '.khmhhfeehfeeefhk',
    '.khmhefkeeeefkfhk',
    '.khhhffkeeeefkfhk',
    '.khhhufkeeeefkfhk',
    '.khhhkfeeeeeefkhk',
    '.khhhkfeeeufefkhk',
    'khkmhhkooffookhhk',
    'khkhhhk.koook.hhk',
    '.kkkhk........kk',
    '...kk'
  ]);
  tile(turn<.5?6:8,22,[
    'krk..krk',
    'kcckrcck',
    'krcrcrrk',
    'krkk.kck',
    '.k....k'
  ]);
  g.restore();
  // 白い二つの袖口の間に、重なった指を描く。
  line(ink,20,39+q,27,37+m,4);
  line(shade,21,39+q,27,37+m,2);d(skin,22,39+q,3,2);
  line('#a46e63',26,35+m,29,38+m,2);line(pale,27,35+m,29,37+m);
  d('#ac7b62',20,38+q,2,4);d(pale,20,38+q,2,2);
  d(skin,24,37+m,3,2);d(pale,25,37+m,2);d(gold,24,38+m,2);
  d('#f2b076',24,40,2);d(shade,23,40,1);d(pale,22,39+q,2)
  g.restore()
}


// 八月十一日の夕方。中にいるのはプレイヤー。外からこちらを振り返るのは一人だけ。
const August26=(()=>{
 const {pen,tile}=WindowArt,{sin,cos,PI,round:R,min,max}=Math;
 const fade=(t,a,b)=>{const v=min(1,max(0,(t-a)/(b-a)));return v*v*(3-2*v)};
 function garden(g){
   const {box,dot,rand,edge,oval,disc,halo,line,fill,gradient}=pen(g);
   box(0,0,1040,312,gradient(0,18,0,262,['#351735','#984550','#f0874e','#ffe49c','#754236']));
   disc(868,114,39,'#ffee99');halo(869,122,132,'#ffdd8fca');
   for(let i=0;i<210;i++)box(rand()*1040,rand()*86+42,rand()*67,rand()*2,'#ffd38e56');
   for(let j=0;j<3;j++){
     const col=['#a0554a','#6a3d45','#3a2534'][j];
     for(let x=0;x<1040;x++){
       const y=116+10*j+8*sin(.023*x+j*2)+4*cos(.06*x+j)+rand()*4;
       box(x,y,1,65,col);
       if(rand()<.09)oval(x,y,4,rand()*11,col)
     }
   }
   // 遠い垣根と門。人影の足元がつねに見える幅だけ、砂利道を残す。
   box(0,155,1040,157,gradient(0,154,0,260,['#743e34','#401f2a','#1c1221']));
   box(0,171,1040,38,gradient(0,170,0,210,['#b95a34','#ed9b58','#733327']));
   for(let i=0;i<6800;i++){
      const x=rand()*1040,y=rand()*72+160;
      box(x,y,rand()*4+1,1,rand()<.5?'#260f221f':'#fffab627')
   }
   for(let x=10;x<1040;x+=10)if(x<882||x>984){
     box(x,115,2,45,'#321a28');fill([x-1,116,x+1,110,x+3,116],'#221422');dot(x+2,114,'#feb778')
   }
   for(let y of [123,151]){box(0,y,884,3,'#281929');box(0,y,884,1,'#ad5c40')}
   for(let x of [865,978]){
     box(x,68,31,103,gradient(x,68,x+32,68,['#291626','#854233','#421d28']));
     for(let i=70;i<172;i+=9){line(x,i,x+30,i,'#301824');line(x,i+1,x+30,i+1,'#a35435')}
     for(let y of [64,72,151,163]){box(x-5,y,41,7,'#271320');box(x-5,y,41,2,'#a75937')}
     disc(x+16,52,13,'#2b1725');disc(x+20,49,10,'#64302f')
   }
   for(let x of [53,128,289,315,361,624,652,745,1027]){
      const y=162+rand()*7;
      fill([x-19,y,x-7,y-13,x-4,52,x+15,29,x+10,113,x+17,y-8,x+28,y],'#2d1c28');
      for(let j=0;j<10;j++){let q=rand()*16;line(x-6+q,y-8,x-3+q,63,'#69332a82')}
      for(let j=0;j<65;j++){
         let u=x+(rand()-.5)*126,v=rand()*64+19;
         line(x+1,108,u,v,'#281826');line(x+2,104,u,v,'#432533');
         oval(u,v,rand()*18+4,rand()*10+3,rand()>.6?'#1f1826':'#352030');
         for(let h=0;h<25;h++)box(u+rand()*31-15,v+rand()*18-6,2,2,rand()>.5?'#6c303881':'#271827')
      }
   }
   for(let j=0;j<250;j++){
      let x=rand()*1040,y=157+rand()*13;
      if(x<880)oval(x,y,rand()*12,rand()*5,'#442631')
   }
   for(let j=0;j<2400;j++){
      const x=rand()*1040,y=206+rand()*38;
      line(x,y,x+(rand()-.5)*10,y-rand()*10,rand()<.35?'#82402f':'#301827');
      if(rand()<.09)oval(x,y-8,2,1,rand()<.67?'#b54b38':'#d59752')
   }
   // 古いブランコ
   line(100,28,98,136,'#201423');line(138,28,136,136,'#201423');box(92,135,51,5,'#281321');box(92,135,51,1,'#b46842');
   halo(844,146,157,'#ff983c51')
 }
 function frame(g){
    const {box,dot,line,fill,edge,gradient,rand,oval,disc}=pen(g);
    const ink='#0c0711',shadow='#18101d',ruby='#441d27',shine='#93533b';
    for(let i=0;i<3;i++){
       let x=208+i*312;
       for(let side of [-1,1]){
          const X=x+side*155;
          for(let d=0;d<28;d++){
             let c=d<17?ink:d===27?shine:d===22?ruby:shadow;
             box(X+d*side,0,1,270,c);box(X-d*side,0,1,270,c)
          }
          for(let y of [29,45,54,214,225,236]){box(X-33,y,67,9,ink);box(X-33,y+1,67,1,ruby);box(X-32,y+7,65,1,shine)}
          for(let j=0;j<29;j++){
             let q=x+(127-j)*side;
             box(q,28,1,30-j,ink);dot(q,58-j,shine)
          }
       }
       for(const q of [x-68,x+68]){box(q-3,24,7,216,ink);box(q-1,25,1,214,'#553039');box(q+3,25,1,214,'#a96e485c')}
       for(let n=0;n<2;n++){
          let xx=x+(n?53:-74);box(xx,226,21,7,'#36202a');box(xx+3,226,14,1,shine);
          disc(xx+10,224,5,ink);disc(xx+11,224,3,shine);disc(xx+10,225,3,ruby)
       }
    }
    box(0,0,1040,31,ink);box(0,31,1040,6,shadow);box(0,36,1040,1,shine);
    box(0,77,1040,5,ink);box(0,81,1040,1,'#b26d51');
    box(0,236,1040,78,ink);
    box(0,236,1040,4,'#7d4339');box(0,240,1040,12,gradient(0,239,0,251,['#52252b','#1c101b']));box(0,252,1040,1,'#864030');
    for(let i=0;i<1200;i++){
       let x=rand()*1040;box(x,238+rand()*12,rand()*10,1,rand()>.5?'#24101f96':'#d9845321')
    }
    for(let j=0;j<12;j++){
       let x=j*90-12;fill([x,222,x+91,43,x+105,43,x+9,222],'#ffecd606');
       for(let k=0;k<240;k++)dot(x+rand()*96,rand()*201+33,rand()>.55?'#fbebc223':'#29122542')
    }
 }
 function palm(g,x,y,u){
   const {line,box,oval,fill,edge,disc}=pen(g);
   const skin='#c59078',shade='#945b53',ink='#3a1c2c';
   g.save();g.translate(R(x),R(y+126*(1-u)));
   fill([-18,139,-10,74,-17,62,-13,45,15,45,20,65,13,70,21,139],'#414361',ink);
   fill([-17,58,-14,39,15,41,18,59,12,62,6,60,1,63,-6,60,-11,62],'#b5a6a1',ink);
   for(let q=-12;q<15;q+=6)line(q,43,q+2,56,'#705065');
   fill([-12,41,-11,31,-23,13,-23,9,-21,7,-17,9,-10,17,-13,-9,-11,-12,-8,-12,-6,-8,-4,6,-4,-17,-2,-20,1,-19,2,-17,3,5,6,-15,9,-16,11,-13,9,7,14,-7,17,-8,18,-6,16,14,12,30,13,43],skin,ink);
   edge([-22,10,-15,22,-8,30,-8,38,-1,41,10,40],shade);
   for(let [a,b] of [[-10,-7],[-1,-15],[8,-11],[16,-4]]){box(a-1,b-2,2,5,'#f0ba91');box(a,b-2,1,2,'#f7c696')}
   edge([-5,24,0,22,7,23],shade);line(5,33,12,31,shade);
   g.restore()
 }
 function paint(ctx,img,s,t){
   const b=s.board;if(b?.type!=='august26')return;
   const buf=tile(ctx,'aug26-framebuf',416,312,()=>{}),g=buf.getContext('2d'),{box,oval,halo,gradient}=pen(g);
   const now=t-b.at,k=fade(now,0,1.62),last=b.i===2,hit=b.out?t-b.out:-1;
   const x=R(312*(b.prev+(b.i-b.prev)*k)),tap=t-b.tap;
   const way=b.i*312+208,sec=min(2.2,now),pos=way-112+sec*48,walk=now<2.15?sec*48:0;
   const slow=fade(now,0,2.2);
   // 角を曲がるたびに窓の縦桟がかかる。視線が追いつくのを待ってから足を止める。
   const to=b.i*312+218+(last?6:32);
   const a=R(b.x0+(to-b.x0)*fade(now,0,b.i===0&&b.prev===0?3.6:2.27));
   b.pos=a;
   g.save();g.imageSmoothingEnabled=false;
   if(tap>=0&&tap<.22)g.translate(R(1.6*(1-tap/.22)*sin(tap*121)),0);
   g.drawImage(tile(g,'aug26-garden',1040,312,garden),-x,0);
   g.save();g.translate(-x,0);
   const shift=R(fade(hit,1.86,4.14)*108),ax=a+shift;
   oval(ax+3,187,37,4,'#3a1626a8');oval(ax-18,201,53,3,'#722e2c50');
   pair26(g,ax,187,shift||((Math.abs(to-a)>1)?R(Math.abs(a-b.x0)):0),hit>=.74&&hit<=2.36?1:0);
   g.restore();
   box(0,0,416,240,gradient(0,37,0,232,['#17153260','#63343109','#4a263427','#15233772']));
   g.drawImage(tile(g,'aug26-window',1040,312,frame),-x,0);
   const vign=g.createRadialGradient(208,145,67,208,145,235);vign.addColorStop(0,'#10061300');vign.addColorStop(1,'#0b040ff4');box(0,0,416,312,vign);
   if(tap>=0&&tap<1.53)halo(158,181,26,'#ffdba426');
   if(last&&hit>=0){
       const u=fade(hit,0,.43)*(1-fade(hit,2.58,3.83));
       if(u>0)palm(g,151,180+R((1-u)*15),u);
   }
   g.restore();
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(buf,0,0,1248,936);
   if(hit<0&&now>1.65){
     ctx.fillStyle='#efd8b5';ctx.globalAlpha=.72+.23*sin(3*t);
     ctx.font='400 33px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillText(last?'Ｓｐａｃｅ　窓をたたく':'次の窓へ　 →',624,852)
   }
   ctx.restore()
 }
 return {paint}
})();


'use strict';
// 戸の向こうにいるもの。口が閉じるたび、飲み込んだものが胴を逆向きに伝わる。
const Worm26=(()=>{
 const {sin,cos,round:R,PI,abs}=Math,tau=PI*2;
 const q=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
 function ease(u,a,b){const t=q(u,a,b);return t*t*(3-2*t)}
 function pulse(u,first,peak,last){return ease(u,first,peak)-ease(u,peak,last)}
 const pit='#0b050f',iron='#24202b';
 // ひび、鉄格子と木片。乱数の種は描画ごとに揃える。
 function breach(g,x,y,u,bar){
   if(u<.118)return;
   const {rand,box,line,fill,oval,halo}=WindowArt.pen(g),open=ease(u,.149,.196);
   const rim=bar?'#977a68':'#a76b46',mid=bar?'#514558':'#57302b';
   g.save();g.translate(x,y);
   const z=ease(u,.118,.164);
   for(let j=0;j<8;j++){
     const a=tau*j/8+.16,dx=cos(a)*z,dy=sin(a)*z;
     for(let k=1,px=0,py=0;k<5;k++){
       const xx=R(dx*k*4.8+2*rand()),yy=R(dy*k*4.1+3*rand());
       line(px,py+1,xx,yy+1,mid);line(px,py,xx,yy,pit);px=xx;py=yy
     }
   }
   if(open>0){
     const ring=[];
     for(let j=0;j<30;j++){
       const a=tau*j/30,r=(j%2?15:19)+rand()*4;
       ring.push(R(cos(a)*r*open),R(sin(a)*r*.78*open))
     }
     fill(ring,mid,rim);
     fill(ring.map(n=>n*.87),'#20101b',pit);
     oval(0,0,13*open,11*open,'#050409');
     if(bar){
       for(let i of [-1,0,1]){
         const xx=i*8,h=i?10:13;
         box(xx-1,-h-4,3,5,iron);line(xx-1,-h-3,xx+1,-h,'#c2a28b');
         box(xx-1,h-2,3,7,iron);line(xx-1,h-1,xx+1,h+2,'#b38b74')
       }
     }
     halo(0,0,26,'#0b03155c')
   }
   g.restore()
 }
 function chips(g,x,y,u,bar){
   const {rand,line,fill}=WindowArt.pen(g);
   for(let i=0;i<24;i++){
     const t=q(u,.157+.05*rand(),.36+.19*rand()),a=tau*i/24;
     const r=13+rand()*24,spin=rand()*7+5,width=rand()*4+1,h=59+rand()*42;
     if(!t||t>=1)continue;
     const xx=x+R((11+r*t)*cos(a)),yy=y+R((8+r*t)*sin(a)-39*t+t*t*h);
     const dx=R(width*cos(spin*t)),dy=R(width*sin(spin*t));
     const col=bar?'#796568':'#83513a';
     fill([xx-dx,yy-dy,xx+Math.sign(dy),yy-Math.sign(dx),xx+dx,yy+dy,xx-Math.sign(dy),yy+Math.sign(dx)],col,pit);
     line(xx,yy,xx+dx,yy+dy,bar?'#c5b2a3':'#dfa364')
   }
 }
 // 一節ごとに背の光とぬれた側面。次の節が手前の節に重なる。
 function tube(p,u,x,y,hx,hy,surge,draw){
   const {oval,dot,line}=p;
   const count=Math.ceil(Math.hypot(hx-x,hy-y)/4.4)+1;
   for(let j=0;j<=count;j++){
     const k=j/count,bend=sin(k*PI);
     const xx=R(x+(hx-x)*k+bend*surge),yy=R(y+(hy-y)*k);
     const inwards=u-(1-k)*.2;
     const pulseRing=pulse(inwards,.345,.409,.513)+pulse(inwards,.476,.542,.626);
     const r=R((9.5+1.3*k+2*sin(PI*k)+1.1*sin(u*33-k*9)+3*pulseRing)*draw);
     if(r<2)continue;
     const h=Math.max(2,R(r*.51));
     oval(xx+3,yy+3,r+1,h+2,'#0b010a6e');
     oval(xx,yy,r+1,h+1,pit);
     oval(xx,yy,r,h,'#450f22');
     oval(xx-1,yy-1,r-2,h-1,'#7c2033');
     oval(xx-2,yy-1,r-3,h-2,j%2?'#982d37':'#ac3a3e');
     oval(xx+1,yy+1,r-3,h-2,'#5b1225');
     if(r<7)continue;
     const top=yy-h+1;
     line(xx-r+2,yy-2,xx-r+4,top+1,'#b04c48');dot(xx+r-2,yy-1,'#bf5657');
     line(xx-r+4,top+1,xx-2,top,'#df7162');
     line(xx-2,top,xx+3,top,'#9d303d');
     dot(xx-r+6,top+1,'#ffd6ac');dot(xx-r+7,top,'#ffbe96');
     if(j%2===0)line(xx+r-4,yy-1,xx+r-2,yy-4,'#3c1222')
   }
 }
 // 二重の歯列。開いたときは暗い喉、閉じると横一文字に噛み合う。
 function maw(p,u,x,y,size,bite){
   const {oval,line,fill,dot,rand}=p;
   const w=R(size*(17+bite)),h=R(size*(16-bite*7));
   if(w<3||h<2)return;
   oval(x+2,y+2,w+1,h+1,'#0b000a8f');
   oval(x,y,w+1,h+1,pit);oval(x,y,w,h,'#511329');
   oval(x-1,y,w-2,h-1,'#ae383f');
   oval(x-1,y-1,w-3,h-2,'#d06359');
   oval(x,y,w-4,h-3,'#801427');
   if(w<8)return;
   const ax=w-5,ay=h-4;
   oval(x,y,ax+1,ay+1,'#4e0a1a');oval(x,y,ax,ay,'#0a040b');
   oval(x,y+R(ay*.28),R(ax*.67),Math.max(1,R(ay*.59)),'#3a0916');
   oval(x,y+R(ay*.24),R(ax*.46),Math.max(1,R(ay*.42)),'#10020b');
   for(let j=0;j<21;j++){
     const a=j*tau/21+sin(36*u+j)*.062,l=cos(a),d=sin(a);
     const X=R(x+l*(w-1)),Y=R(y+d*(h-1));
     line(X,Y,x+l*(w-4),y+d*(h-4),j%2?'#712438':'#912031');
     if(j%4!==0)dot(X,Y,d<0?'#ffc4a1':'#df666a');
     if(j%4===1)line(x+l*(w-6),y+d*(h-5),x+l*(w-7),y+d*(h-6),'#d88e72')
   }
   if(w<10)return;
   for(let j=0;j<18;j++){
     const a=(j+.33)*tau/18+.033*sin(u*28+j),dx=cos(a),dy=sin(a);
     const X=x+dx*(ax+.7),Y=y+dy*(ay+.7);
     const length=2.25+1.4*rand()+(j%3===1?2.6:0)+(.7*bite);
     const tx=X-dx*length+dy*.83,ty=Y-dy*length;
     fill([X-1.6*dy,Y+dx,X+1.55*dy,Y-dx,tx,ty],'#c49073');
     line(X,Y,tx,ty,j%2?'#fff1c5':'#ebcfab');dot(X,Y,'#ae493e')
   }
   if(bite<.55&&u<.33){
     line(x-5,y+ay-1,x-6,y+ay+5,'#ffa394a1');
     line(x+2,y+ay,x+1,y+ay+8,'#ff9072a1')
   }
 }
 function hooked(g,imgs,u,x,y,bite){
   if(u<.34||u>.60)return;
   const {oval}=WindowArt.pen(g),t=ease(u,.361,.437)*.28+ease(u,.485,.587)*.72;
   const lift=R(t*20+2*bite),twitch=R(1.6*sin(u*106));
   g.save();g.translate(x+twitch,y-lift);
   if(t<.35)oval(0,lift-1,7,2,'#0e051068');
   const frame=(R(u*34)%2)*2;
   g.drawImage(imgs.akari,frame*32,96+15,32,17,-16,-16,32,17);
   g.restore()
 }
 function flecks(g,u,sx,sy){
   const {line,oval,dot,rand}=WindowArt.pen(g);
   for(let i=0;i<17;i++){
     const start=[.329,.407,.537][i%3],t=q(u,start,start+.24),sign=i%2?-1:1;
     const x=R(sx+sign*(8+(8+rand()*26)*t)),y=R(sy-(12+rand()*45)*t+(49+rand()*20)*t*t);
     if(!t||t===1)continue;
     line(x,y,x-sign*2,y+R(1-4*t),i%2?'#b12f32':'#89242d');
     dot(x,y,'#ea5e47')
   }
   // 明莉の髪留めが落ち、最後に残る。
   const t=q(u,.365,.69);
   if(!t)return;
   const x=R(sx-11-18*t),y=R(sy+26*t*t-11*sin(PI*t)-5*abs(sin(t*PI*2))*t);
   const c=cos(t*12.9)*3,d=sin(t*12.9)*2;
   oval(x,sy+28,4,1,'#09040977');
   line(x-c,y-d+1,x+c,y+d+1,'#340911');line(x-c,y-d,x+c,y+d,'#e84d31');
   line(x-c,y-d,x-.5*c,y-.5*d,'#ffb580')
 }
 function over(g,img,s,t,m,X,Y){
   const f=s.fx;if(f?.kind!=='worm26'||!s.kids[0])return;
   const u=f.u,p=WindowArt.pen(g),a=s.kids[0],bar=m.key==='rose';
   const x=R(f.doorX),y=R(f.doorY)-(bar?65:58),ax=R(a.x),ay=R(a.y),head=ay-23;
   g.save();g.imageSmoothingEnabled=false;
   // 扉以外の明かりが沈む。画面の位置や倍率は変えない。
   const dim=ease(u,.126,.232);
   if(dim){
     const sh=g.createRadialGradient(x,y+21,19,x,y+21,200);
     sh.addColorStop(0,'#0f010b00');sh.addColorStop(1,'#04010acc');g.globalAlpha=dim;
     p.box(X,Y,416,312,sh);g.globalAlpha=1
   }
   breach(g,x,y,u,bar);
   const out=ease(u,.155,.232)*(1-ease(u,.698,.817));
   const bite=pulse(u,.316,.344,.401)+pulse(u,.396,.421,.502)+pulse(u,.52,.554,.636);
   const reach=ease(u,.169,.331)*(1-ease(u,.612,.771));
   const tilt=sin(PI*reach),sx=R(x+(ax-x)*reach-10*tilt+sin(107*u)*bite*2);
   const sy=R(y+(head-y)*reach+2*tilt+3*bite+2*ease(u,.34,.55));
   const surge=reach*(-6+sin(18*u)*5+2*bite);
   if(out>.08){
     hooked(g,img,u,ax,ay,bite);
     tube(p,u,x,y,sx,sy,surge,out);
     maw(p,u,sx,sy,out*(.79+.21*reach),bite)
   }
   chips(g,x,y,u,bar);
   if(u>.32)flecks(g,u,ax,head);
   if(u>.731){
     const v=q(u,.738,.897);
     p.line(x+4,y+8,x+4,y+8+v*8,'#731826');
     if(v>0&&v<1)p.oval(x+4,y+12+v*v*(ay-y-12),1,2,'#af262b');
     if(v===1)p.oval(x+4,ay,3,1,'#681522')
   }
   if(u>.93){g.globalAlpha=ease(u,.93,.999);p.box(X,Y,416,312,'#060308')}
   g.restore()
 }
 return {over}
})();

// ４階、東廊下の三枚目。窓枠の内側にだけ、廊下にいない子がいる。
function thirdPane26(g,img,s,t){
 const {box,line,oval,halo,disc,gradient}=WindowArt.pen(g),f=s.fx,
 u=f?.kind==='otherSide26'?f.u:-1,
 ramp=(a,b)=>{const r=Math.max(0,Math.min(1,(u-a)/(b-a)));return r*r*(3-2*r)},
 r=Math.round, m=s.dusk,
 dist=Math.abs(s.kids[0].x-377),seen=m.pane26||dist<155;
 if(!seen)return;
 const active=u>=0,open=ramp(.125,.24)-ramp(.413,.46),switched=u>.326;
 const entry=Math.min(1,Math.max(0,(t-(s.tap26??-10))/.64));
 function figure(x,y,child,brightness,size=32,step=1){
    const f=child?(m.returned?img.teru:img.bareTeru):img.akari;
    g.save();g.globalAlpha=brightness;
    g.drawImage(f,32*step,0,32,32,r(x-size/2),r(y-size),size,size);g.restore()
 }
 for(const [i,c] of [229,377,503].entries()){
    if(i!==1&&(!switched||u<.61+.08*i))continue;
    const z=i===1?open:0,back=switched;
    g.save();g.beginPath();g.rect(c-32,20,64,65);g.clip();
    if(z>0)box(c-32,85-49*z,64,49*z,'#090610');
    let X=c-15,Y=84;
    const shade=m.pane26?.78:.21+.29*entry;
    if(!back){
       const approach=active?1:entry;
       Y-=r(3*(1-approach));X-=r(32*(1-approach));
       if(dist>58&&!m.pane26)X-=r((dist-58)/7);
       figure(X,Y,true,shade,active?32+r(21*ramp(.15,.3)):32,approach<1?[0,1,2,1][Math.floor(approach*11)%4]:1);
    }else{
       const move=(i===1?u-.426:u-.61-.08*i);
       const k=move>=0&&move<.34?Math.sin(Math.PI*move/.085):0;
       figure(c-15,Y,false,.8,38+r(3*k));
       for(const q of [-1,1]){const h=Y-14+r(3*k);
         box(c-15+q*10-2,h,4,4,'#eab08e');box(c-15+q*10-1,h-2,1,3,'#eab08e');
         box(c-15+q*10+1,h-1,1,3,'#eab08e')
       }
    }
    if(z<.02){
       box(c-32,20,64,65,gradient(c,21,c,85,['#7b214f18','#f6be8328','#260c207d']));
       box(c-2,20,5,65,'#160f1b');box(c-1,20,1,65,'#57303a');
       box(c-31,64,63,3,'#281322');box(c-31,64,63,1,'#77463b');line(c-18,33,c-30,58,'#f9b57536')
    }
    g.restore();
    if(z>.02){box(c-32,84-49*z,64,5,'#130c14');box(c-32,84-49*z,64,1,'#aa7151')}
 }
 if(!active)return;
 const y=121-r(31*ramp(.22,.326));
 if(u<.326){
    g.save();g.translate(0,y);g.scale(1,1-.12*ramp(.21,.25));figure(362,0,false,1,32);g.restore()
 }
 if(u>.26&&u<.43){
    const q=Math.sin(Math.PI*(u-.26)/.17);halo(363,83,69,'rgba(255,181,89,'+.65*q+')')
 }
 if(u>=.53){
    const w=Math.min(.46,(u-.53)*2);
    box(170,0,430,228,'rgba(13,7,18,'+w+')');
    for(let i of [229,377,503])halo(i-14,68,36,'#ffc97918')
 }
}


