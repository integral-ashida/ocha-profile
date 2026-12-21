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
     if(!empty){
       trim(0,11,67,28);
       for(let j=0;j<5;j++)box(2+j,7+j,63-j*2,8,'#35202a');
       box(3,8,61,11,vert(8,11,'#995b3b','#503032'));
       box(4,18,59,2,'#2b1520');box(3,20,61,1,'#b87b49');
       for(let x of [9,52]){
          box(x-1,7,7,31,'#2a1621');box(x,8,5,28,'#91603a');
          line(x+1,9,x+1,34,'#d2a463');box(x,18,5,2,'#573432');
          dot(x+2,13,cream);dot(x+2,31,cream)
       }
       box(28,16,11,13,ink);box(29,17,9,11,amber);box(30,18,7,1,cream);
       disc(33,22,2,ink);box(32,23,3,3,ink);return
     }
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
   const [w,h]=spec,empty=id==='case26'&&s.dusk.caseOpen&&!(s.fx?.kind==='box26'&&s.fx.u<.4);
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
   ['七月二十一日　雨','赤い傘が、門のところで開いた。','お母さんが帰ってきた！','きょうは、寝たふりをしない。','umbrella31'],
   ['七月二十三日　晴れ','夕方、鏡のわたしと','じゃんけんをした。','はじめて、わたしが勝った。','scissors'],
   ['七月二十四日　晴れ','お父さんが、窓に鍵をかけた。','拾った鍵は、うさぎに預けた。','今度は取られないように、縫った。','key'],
   ['七月二十五日　くもり','お母さんの手鏡を、あの子に見せた。','あの子のうしろに、またあの子。','その日は一度も出てこなかった。','twins']
  ],[
   ['八月十一日　晴れ','きょうは歩いて、お母さんと門まで。','窓の廊下で、柱をよけたとき、','だれかと肩がぶつかった。','pillar'],
   ['八月十一日　夕方','お母さん、気がつかなかった。','あの子と手をつないで、','そのまま門を出ていった。','pair'],
   ['八月十二日、たぶん','窓をたたいて、爪がふたつ割れた。','だれか、たたき返してよ。','いつまで待ったら、夜になるの。','hand'],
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
    case 'umbrella31':
      fill([4,27,8,16,20,9,31,7,43,9,54,16,59,27,48,24,40,28,29,24,19,27,11,24],'#ae4344a3','#883632');
      e([30,2,30,49,34,54,39,54,43,50,43,44]);e([30,8,22,13,19,26]);e([31,8,39,15,41,26]);
      for(let i=0;i<8;i++){let x=6+i*7,y=i*7%15+30;e([x,y,x-2,y+6],'#31406186')}break;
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
       if(s.dusk.readLast&&!s.dusk.eastOpen){
          const tap=(t%3.4)/.25;
          if(tap<1)halo(140,67,24,'rgba(235,244,216,'+(.46*sin(tap*PI))+')')
       }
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
     ctx.fillText(last?'Ｓｐａｃｅ　窓をたたく':'次の窓へ',624,852)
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




// 冬庭の窓、庭師の道具、それからララの飼い葉桶。
// １ドット単位の独立した家具。毛・炎・茎の状態は全て記録から復元する。
const WinterGarden27=(()=>{
 const {pen,tile}=WindowArt,{round:R,floor:F,cos:C,sin:S,PI,min,max,abs}=Math;
 const ink='#130f1b',dark='#261a25',ash='#51404a',wine='#853440',amber='#ad6843',gold='#eeb55d',warm='#ffdf8d',shade='#130a18a1';
 const ramp=(v,l,h)=>{let n=min(1,max(0,(v-l)/(h-l)));return n*n*(3-2*n)};
 const rel=(s,k)=>s.fx?.kind===k?s.fx.u:-1;
 function frame(p,x,y,w,h){
    const {box,line,dot,gradient}=p;
    box(x,y,w,h,ink);box(x+1,y+1,w-2,h-3,gradient(x,y,x+w,y+h,['#c27e45','#653833','#48232a','#ae6335']));
    box(x+3,y+3,w-6,h-7,'#341c25');box(x+4,y+4,w-8,h-9,gradient(x,y,x,y+h,['#100d1a','#2d2027']));
    line(x+2,y+1,x+w-2,y+1,'#e3a561');line(x+4,y+3,x+w-4,y+3,'#512328');
    for(let i of [x+2,x+w-3])for(let j of [y+2,y+h-4])dot(i,j,'#ffe19d');
    line(x+4,y+h-6,x+w-4,y+h-6,amber)
 }
 function leaf(p,x,y,q,pale=false){
   let {fill,line,dot}=p;
   let a=q<0?-1:1,l=abs(q);
   fill([x,y,x+2*a,y-l*.7,x+a*l,y-l*.71,x+a*l*.68,y,x+2*a,y+1],pale?'#546e58':'#2e4c3d',ink);
   line(x,y,x+a*R(l*.73),y-R(l*.51),pale?'#91a56a':'#61744b')
 }
 function bloom(p,x,y,n=0){
   const {oval,disc,dot,box}=p;
   oval(x,y,5,4,'#1f0f1c');
   oval(x,y-1,4,3,n?'#67434e':'#852237');
   oval(x-2,y,2,2,n?'#ad8477':'#b23240');
   oval(x+2,y-2,2,2,n?'#bd9781':'#ce4952');
   disc(x,y-1,2,n?'#734154':'#681933');box(x-3,y-2,2,2,n?'#ddad85':'#eb654b');
   box(x-1,y-4,3,1,n?'#f8d6b2':'#da4f43');dot(x,y-2,n?'#ffe8b9':'#ff8068');dot(x+2,y+1,n?'#f8cf8d':'#cf5b4a')
 }
 function dust(p,x,y,w,h,seed=120){
   const {rand,dot}=p;
   for(let i=0;i<seed;i++)dot(x+rand()*w,y+rand()*h,rand()>.4?'#dcaa591b':'#130c2444')
 }
 function ivy(p,x,y,side,count,rose=false){
   const {rand,line}=p;
   let prev=[x,y];
   for(let i=0;i<count;i++){
     const a=x+R(3*S(i*.81))+side*R(i*.6),b=y+3*i;
     line(...prev,a,b,'#14141f');line(prev[0]+1,prev[1],a+1,b,'#45492e');prev=[a,b];
     if(i)leaf(p,a,b,(4+rand()*4)*(i%2?-1:1),rand()<.32);
     if(rose&&i%5===2)bloom(p,a,b+2)
   }
 }
 function stillLife(g,k){
   const p=pen(g),{box,oval,line,dot,edge,fill,gradient,halo,rand,disc}=p;
   if(k==='shelf27'){
      frame(p,-44,-82,88,80);
      for(let j=0;j<4;j++){
         const y=-64+17*j;
         for(let x=-37;x<=33;){
            const h=R(6+rand()*8),w=R(3+rand()*4),c=['#5d682f','#744444','#474f60','#6e5c47','#4f594d','#8c4434'][F(rand()*6)];
            box(x,y-h,w,h,'#201220');box(x,y-h+1,w-1,h-1,c);
            line(x,y-h+1,x,y-2,'#d6bf7f38');
            for(let a of [3,h-2])box(x,y-a,w-1,1,'#fbd67759');
            x+=w
         }
         box(-40,y,80,4,ink);box(-40,y,80,1,'#ac6d44');box(-40,y+1,80,1,'#603427')
      }
      for(let x of [-42,39]){
        box(x,-81,4,74,gradient(x,0,x+4,0,['#965532','#875035','#412429']));box(x,-75,4,1,gold);
        box(x-2,-5,8,5,dark);box(x-1,-5,6,1,amber)
      }
      for(let [y,w] of [[-85,46],[-81,45],[-8,45]]){
        box(-w,y,w*2,4,ink);box(1-w,y+1,w*2-2,2,'#693423');box(1-w,y,w*2-2,1,'#b37a51')
      }
      dust(p,-40,-80,80,72);
      frame(p,-14,-47,22,29);box(-9,-45,15,22,'#454331');box(-12,-45,3,23,'#731f2c');
      edge([-3,-40,1,-35,-3,-30,-7,-35,-3,-40],warm);
      line(1,-26,1,-18,'#c21e34');line(2,-26,2,-17,'#e33e3d');line(3,-26,3,-18,'#a32738');
      return
   }
   if(k==='matchbox27'){
      for(let x of [-26,22]){box(x,-17,5,17,ink);box(x+1,-16,2,14,'#754834')}
      frame(p,-29,-36,58,30);
      box(-25,-19,50,8,amber);box(-24,-18,48,6,'#522a22');box(-2,-17,5,4,ink);box(-1,-17,3,2,gold);
      box(-32,-38,64,20,ink);box(-31,-37,62,17,gradient(-28,-37,-31,-20,['#653929','#975436','#7b422e']));
      for(let j=-36;j<-19;j+=5)line(-30,j,30,j,'#5f3530');
      box(-31,-20,62,2,'#c88740');dust(p,-28,-36,54,15,39);
      for(let j=0;j<2;j++)box(-25+j*2,-35-j*2,14,11,j?'#dbc28a':'#ac835c');
      for(let j=0;j<3;j++)box(-21,-35+3*j,9-j*2,1,ash);
      box(18,-35,7,5,ink);box(20,-37,4,3,dark);dot(19,-34,'#ece0ae');return
   }
   if(k==='hay27'){
      for(let a=0;a<3;a++){
         const x=a===2?-2:a?14:-16,y=a===2?-23:-2;
         box(x-13,y-26,28,26,ink);
         for(let i=0;i<59;i++){
            const X=x-13+R(rand()*26),Y=y-rand()*7;
            line(X,Y,X+rand()*4-2,y-25+rand()*5,['#836042','#644731','#a27c47','#ae8b58','#604236'][i%5])
         }
         for(let dx of [-6,7]){
           box(x+dx,y-26,2,25,dark);line(x+dx,y-26,x+dx,y-14,ash);
           dot(x+dx,y-19,warm)
         }
      }
      return
   }
   if(k==='fence27'){
     box(-67,-75,134,74,ink);
     for(let i=0;i<13;i++){
        const x=-65+i*10;
        box(x,-73,9,69,gradient(x,-72,x,-4,['#3e262a','#85543b','#402b28']));
        for(let n=0;n<9;n++)box(x+rand()*8,-70+rand()*54,1,rand()*8,'#21141641');
        if(i===7||i===8){box(x+9,-62,1,55,'#d58063');halo(x+9,-39,23,'#fd984542')}
     }
     for(let y of [-69,-43,-11]){box(-66,y,132,7,'#291921');box(-66,y+1,132,4,'#57372c');box(-66,y,132,1,'#9a6046')}
     for(let x of [-64,-6,57]){
       box(x,-75,7,74,ink);box(x+1,-75,4,73,'#4d2f27');box(x+1,-75,1,73,amber);
       for(let y of [-69,-40,-10])dot(x+2,y,gold)
     }
     for(let d of [-1,1])for(let k=0;k<6;k++){
        line(3*d,-66+k,59*d,-11+k,k===0?'#905135':k===5?ink:'#583226')
     }
     dust(p,-60,-69,120,60);return
   }
   if(k==='trough27'){
      frame(p,-27,-18,54,15);box(-22,-14,44,5,ink);
      box(-25,-7,50,6,'#694626');box(-25,-8,50,1,'#b58548');
      for(let x of [-8,-3,2,7])fill([x,-7,x+2,-2,x+4,-7],ink);
      return
   }
   if(k==='planter27'||k==='crate27'){
      const w=k==='crate27'?39:28;
      frame(p,-w,-21,2*w,20);box(1-w,-9,2*w-2,6,'#73422e');box(1-w,-11,2*w-2,2,'#b87044');
      for(let n=0;n<9;n++){
         let x=(rand()-.5)*w*1.52,h=15+R(rand()*12);
         line(x,-15,x,-h-10,'#3b5838');leaf(p,x,-h,7,true);leaf(p,x,-h-2,-8,n%2);
         if(k==='planter27'&&n%4===0)bloom(p,x,-h-8,1);
         if(k==='crate27')edge([x,-13,x-3,-8,x+4,-5,x+5,1,x+9,3],'#b59c6c')
      }
      return
   }
 }
 function shine(p,x,y,t,c=warm){
   let a=R(2+S(3*t)*2);
   p.halo(x,y,9+a,'#ffce702e');
   p.line(x,y-a,x,y+a,c);p.line(x-a,y,x+a,y,c);p.dot(x,y,'#fff6ca')
 }
 function wool(p,x,y,rx,ry,c='#e3c9a5'){
   const {oval,disc,dot,rand}=p;
   oval(x,y,rx+1,ry+1,ink);
   oval(x,y,rx,ry,'#91776a');
   for(let j=-rx;j<rx;j+=3){
     let h=Math.sqrt(max(0,1-j*j/(rx*rx)));
     disc(x+j,y+R(h*ry*.5),2,'#b0957e');
     disc(x+j,y-1-R(h*ry*.35),2,c);
     dot(x+j+1,y-1-R(h*ry*.35),'#fff3d5')
   }
 }
 // 首、鈴、あごは個別に描く。首の先は食事中に桶の内側へ、襲う時は実際に触れた位置へ。
 function inTrough28(p,s,t){
    const {line,dot,box,rand}=p,u=rel(s,'supper28');
    const left=u>=0?ramp(u,.021,.14):s.dusk.forage28>0?s.dusk.forage28/11:0;
    for(let j=0;j<48;j++){
       let x=R(rand()*39)-19,h=R((2+rand()*10)*left),dx=R(rand()*14)-7;
       let y=-11-h;
       if(h>0)line(x+dx,y,x,-10,['#6f682f','#b7a358','#8e7338','#dcc765','#98874e'][j%5]);
       if(h>4&&!(j%4))box(x+dx,y,2,1,'#e6cc7b')
    }
    if(u>=0&&u<.19){
      for(let j=0;j<26;j++){
         let f=ramp(u,j*.002,.16+j*.001),x=R(-32+f*(12+rand()*35)),y=R(-12-f*6-11*S(f*PI));
         line(x,y,x+4,y+1,'#d4c56f')
      }
    }
    if(!left&&s.dusk.lalaAt28){
       line(11,-12,17,-11,'#948344');dot(-9,-12,'#a09555')
    }
 }
 function coat28(g,n){
    const p=pen(g),{disc,dot,oval,line,rand}=p;
    // 小さな巻き毛の外縁。
    const rim=[[-16,-21],[-15,-25],[-11,-28],[-6,-28],[-1,-29],[4,-28],[9,-28],[13,-26],[16,-23],[16,-18],[14,-14],[9,-12],[4,-12],[-1,-11],[-7,-12],[-12,-13],[-16,-17]];
    for(const [x,y] of rim)disc(x,y,4,ink);
    oval(0,-20,17,10,'#9b7b6e');
    for(const [x,y] of rim)disc(x,y,3,'#997369');
    for(let row=0;row<5;row++){
      const m=[9,15,16,14,10][row];
      for(let k=-m;k<=m;k+=4){
        let x=k+R(rand()*2-1),y=-14-row*3+R(rand()*2-1);
        const c=['#b18c77','#ccab8e','#e6c69c','#f2d5a9','#fce2ba'][row];
        disc(x,y,3,c);disc(x-1,y,2,['#cfaa89','#e3c197','#efcea0','#ffddb1','#fff1ce'][row]);
        if(rand()<.8)dot(x-1,y-2,'#fff0c3')
      }
    }
    for(let j=0;j<n;j++){
       let [x,y]=[[9,-23],[3,-18],[13,-17]][j];
       oval(x,y,4,3,'#d8ad8d');oval(x,y-1,3,2,'#a76d58');
       line(x-2,y,x+1,y-1,'#cc9272');dot(x-3,y-2,'#ffedbf')
    }
 }
 function torso28(g,p,n,walk,shock){
    const {oval,line,box,dot,disc}=p;
    oval(1,-5,27,10,'#05031541');oval(0,-5,23,8,'#05031153');oval(0,-2,20,4,'#130a17b9');
    let rise=R(walk>0?abs(S(walk))*-1.3:shock*2);
    for(let j=0;j<4;j++){
      const far=j<2,phase=walk+(j===0||j===3?0:PI),a=[-12,10,-11,13][j],x=a+(far?-3:1),
       y=-1-(far?3:0),u=x-R(walk?3.1*C(phase):0),v=y-R(walk?max(0,S(phase))*3:0);
      for(let i=-2;i<=2;i++)line(x+i,-15+rise,u+i,v-1,abs(i)===2?ink:far?'#876b63':i===-1?'#f1d5a8':'#bc967c');
      box(u-3,v-2,6,3,ink);box(u-2,v-2,4,1,far?'#503336':'#765042');dot(u-2,v-2,far?ash:'#be9666')
    }
    wool(p,18,-22+rise+R(walk?S(walk):0),4,3,'#f1dab4');
    g.drawImage(tile(g,'wool28-'+n,56,49,b=>{b.translate(28,40);coat28(b,n)}),-28,-40+rise)
 }
 function neck28(p,x,y,bend,gulp,panic){
    const {disc,oval,line,dot,box,fill}=p;
    // 曲線の法線方向に輪郭を取る。鈴はいつも下を向く。
    const samples=[];
    for(let i=0;i<=22;i++){
       const f=i/22,e=1-f;
       const a=R(-10*e+x*f-3*S(f*PI)),b=R(-21*e+y*f-bend*S(f*PI)),
       k=R(6.1-.9*f+max(0,1-abs(f-gulp)*3)*3);
       samples.push([a,b,k])
    }
    for(let [a,b,k] of samples.slice(4))disc(a,b,k+1,ink);
    for(let j=0;j<samples.length;j++){
       const [a,b,k]=samples[j];
       disc(a,b,k,'#ac816a');disc(a-1,b-1,k-1,'#ddbc93');disc(a-2,b-2,k-3,'#f0d1a9')
    }
    for(let j=1;j<21;j+=3){
       const [a,b,k]=samples[j];
       disc(a-3,b-1,2,'#efd3a4');disc(a-2,b-2,1,'#f5dba9');
       dot(a-4,b-2,'#ffe8bf');dot(a+2,b+1,'#cb9c72');dot(a+2,b+2,'#d4aa82')
    }
    const [a,b]=samples[9];
    const [x0,y0]=samples[5],[x1,y1]=samples[14];
    const scale=6.6/(Math.hypot(x1-x0,y1-y0)||1),dx=R((y1-y0)*scale),dy=R((x0-x1)*scale);
    for(let v=0;v<4;v++){
       const x=a+R(dy*v/6),y=b-R(dx*v/6);
       line(x-dx,y-dy,x+dx,y+dy,[ink,'#6d151e','#b53623','#551623'][v])
    }
    let X=a+R(panic),Y=b+3;
    box(X-3,Y-1,7,6,ink);box(X-2,Y,5,4,'#d18741');line(X-2,Y,X+2,Y,gold);
    dot(X-1,Y+2,'#714528');dot(X-2,Y,warm);dot(X+1,Y+2,'#88542a')
 }
 function face28(p,x,y,n,t,turn,munch,bite,late,profile){
    const {line,box,disc,dot,fill,oval}=p;
    let lean=turn>.18?0:profile?-3:-1;
    for(const i of [-1,1]){
      let spread=n>1||turn>.15?1:0;
      const h=spread?8:14+(i<0&&t%4<.24?2:0);
      const a=x+i*4,b=x+i*(spread?13:8);
      fill([a-i*2,y-6,b-i*2,y-h,b,y-h-2,b+i,y-h+1,b+i+(!spread?i:0),y-h+4,a+i*2,y-2],spread?'#cdac8b':'#efca99',ink);
      line(a,y-4,b,y-h+2,'#ae6a59');line(a+i,y-6,b+i,y-h+4,'#d4976a')
    }
    oval(x,y,9,8,ink);oval(x,y,8,7,'#d6ae89');
    for(let j=0;j<10;j++){
       let i=2.4+j*.51;
       disc(x+6*C(i),y+5*S(i),3,ink)
    }
    for(let j=0;j<10;j++){
       let i=2.4+j*.51,a=R(x+6*C(i)),b=R(y+5*S(i));
       disc(a,b,2,j<7?'#f7ddb3':'#d2ad8d');dot(a-1,b-1,j<6?'#fff4ce':'#f9ddab')
    }
    oval(x+lean,y+1,6,5,'#e2bb94');oval(x+lean,y+2,5,4,'#efcfa8');
    for(let j=-6;j<=6;j+=3){
       const Y=y-6+R(j*j*.049);
       disc(x+j,Y,2,'#f1cf9a');disc(x+j,Y-1,2,'#faddb1');dot(x+j-1,Y-1,'#fff2ce')
    }
    // 先にまぶたが止まり、それから首だけが動く。
    for(let i of [-1,1]){
      let X=x+i*5+lean,Y=y;
      if(lean<-2&&i<0)continue;
      if(lean<-2)X-=3;
      if((t*1.04)%3.7<.125&&!bite&&!turn&&!late)line(X-1,Y,X+1,Y,ink);
      else{
        let r=n>1||turn>.1||late?2:1;
        line(X-r,Y-1,X+r,Y-1,ink);
        oval(X,Y,r,r,ink);
        dot(X-i,Y-1,late?'#b62223':turn>.18?'#f6dca7':'#fff9db');
        if(n>1&&turn<.25)line(X-2*i,Y-2,X+2*i,Y-4,'#774e3f')
      }
    }
    let X=x+R(lean*1.7),Y=y+4;
    oval(X,Y+1,4.75,3,'#af846d');oval(X,Y,4,3,'#f6d9aa');box(X-1,Y-2,3,2,'#59322e');dot(X,Y,ink);
    if(!bite){
      if(munch)oval(X,Y+1,3,1+R(munch),'#e2bf8f');
      for(let i of [-1,1])line(X,Y+1+R(munch),X+i*2,Y+(n<2?0:2)+R(munch),'#653b34');
      if(late){line(X-3,Y+1,X+1,Y+2,'#761320');dot(X+2,Y+1,'#a14331');dot(X-1,Y+3,'#7f2830')}
    }
 }
 function bite28(g,p,img,o,x,y,u,w,open){
   const {box,disc,oval,dot,line,edge,fill}=p;
   let a=R(x),b=R(y)+5,W=R(3+10*w),H=R(3+18*open);
   if(w>.12){
      // 唇の裂け目に、縁の暗い上あごと動く下あごを重ねる。
      oval(a,b+H/2,W+1,H/2+1,ink);
      oval(a,b+H/2,W,H/2,'#5e1a29');
      oval(a,b+H/2,max(1,W-2),max(1,H/2-1),'#120c17');
      for(let i=-W+2;i<W;i+=3){
        const z=i/W,k=Math.sqrt(max(0,1-z*z)),bot=R(b+H*(.5+.5*k));
        let l=min(R(H*.37),2+(i+30)%4);
        if(l>0)fill([a+i-1,bot-1,a+i+1,bot-1,a+i,bot-l],'#bf8a70')
      }
   }
    let h=ramp(u,.37,.58),snatch=ramp(u,.281,.35),tug=ramp(u,.385,.445);
    let px=R(28+3*snatch+(x-31)*tug),py=6-R(tug*4+h*28+13*ramp(u,.455,.57));
   if(u<.61){
      const bottom=py,top=R(u<.318?-38:-38+(b+H-3+38)*ramp(u,.318,.371));
      g.save();g.beginPath();g.rect(px-17,top,35,max(0,bottom-top+1));g.clip();
      const col=tug?F(u*44)%3:1;
      g.drawImage(img.akari,col*32,32,32,32,px-16,py-31,32,32);
      g.restore();
   }
   if(w>.12){
     const shut=ramp(u,.34,.375);
     for(let i=-W+2;i<W;i+=3){
        let z=i/W,k=Math.sqrt(max(0,1-z*z));
        const A=R(b+H*(.5-.5*k))+R(H*shut*.18);
        let l=R(min(H*.48+shut*3,2+(i+30)%4));
        line(a+i-1,A,a+i+1,A,'#a23a36');
        if(l>1){
           fill([a+i-1,A+1,a+i+1,A+1,a+i,A+l],'#ebc594');
           dot(a+i-1,A+1,'#fff1c5')
        }
     }
     for(let i of [-1,1]){
       let X=a+i*(W-1);
       line(X,b+4,a+i*(W-3),b+H-2,'#5e1925');dot(X,b+5,'#cc5351')
     }
   }
 }
 function pasture28(g,img,s,t,o){
    const p=pen(g),{oval,disc,box,halo,line,edge,dot,rand,fill}=p,d=s.dusk;
    const n=d.pluck27||0,z=rel(s,'supper28'),u=rel(s,'maw27'),pluck=rel(s,'pluck27'),feed=d.forage28||0;
    const walk=z>=0&&s.fx.first&&z>.18&&z<.82?(235-o.x)*.27:0;
    let graze=feed>0?ramp(feed,0,.45):0;
    if(z>=0)graze=ramp(z,s.fx.first?.69:.4,.985);
    if(u>=0)graze*=1-ramp(u,.015,.148);
    let chew=graze>.82&&u<0?.5+.5*S(t*14):0;
    let turn=ramp(u,.145,.308),unturn=ramp(u,.656,.805),panic=turn-unturn;
    let open=ramp(u,.233,.331)-ramp(u,.332,.38)+.13*S(u*PI*15)**2*(ramp(u,.38,.43)-ramp(u,.54,.6));
    let w=ramp(u,.224,.312)-ramp(u,.497,.601);
    let plunge=ramp(u,.256,.347),retract=ramp(u,.448,.625);
    let tremor=u>.364&&u<.434?S(u*410)*2:0;
    let x=-14-15*graze+(turn-unturn)*43+3*(plunge-retract)+tremor,
      y=-39+30*graze+R(chew)-5*turn+5*unturn+16*(plunge-retract)+tremor;
    if(walk){x-=2;y+=abs(S(walk))*1.7}
    if(pluck>=0){x+=S(pluck*PI)*3;y-=4*S(pluck*PI)}
    if(u<0&&!walk)y+=R(S(t*2.1)*.57);
    if(u>.814){x+=S(u*60);y+=S(u*60)}
    const gulp=u>.51&&u<.694?1-(u-.51)/.184:-1;
    const bend=2+panic*9;
    if(u>=0){
       const footprint=1-ramp(u,.388,.574);
       if(footprint>0)oval(28,4,10*footprint,3*footprint,'#1c0b1888');
       if(u>.313){
          const impact=ramp(u,.313,.39)*(1-ramp(u,.66,.88));
          g.save();g.globalAlpha=.5*impact;halo(23,-14,62,'#8e1b1dd3');g.restore()
       }
    }
    g.save();g.translate(R(8*(turn-unturn)),0);
    torso28(g,p,n,walk,plunge-retract);
    g.restore();
    neck28(p,x,y,bend,gulp,R(2*S(t*5)*graze+4*panic));
    face28(p,R(x),R(y),n,t,panic,chew,w>.1,u>.572,graze>.5||!!walk);
    if(graze>.62){
       for(let j=0;j<3;j++){
         const a=R(x)-6,b=R(y)+5;
         line(a,b,a-3-j*2,b-3+j*3+R(2*S(t*12+j)),'#c4b854')
       }
    }
    if(u>=0){
       bite28(g,p,img,o,x,y,u,w,open);
       // ヘアピンだけが落ちて一度、床で小さく跳ねる。
       if(u>.357){
          let v=ramp(u,.357,.734),f=ramp(u,.732,.824);
          let ax=R(29+14*v),ay=R(-19-14*S(v*PI)+25*v-4*S(f*PI));
          let q=v<.94?u*24:3.4;
          line(ax+2*C(q),ay+2*S(q),ax-2*C(q),ay-2*S(q),'#461924');
          line(ax+2*C(q),ay+2*S(q)+1,ax-2*C(q),ay-2*S(q)+1,'#e14833');
          dot(ax+C(q),ay+S(q)+1,'#ffa254');
          for(let j=0;j<14;j++){
             const n=ramp(u,.362,.483+rand()*.15),X=31+n*(rand()*27-11),Y=-17+23*n-13*S(n*PI)*rand();
             if(n>0)box(X,Y,2,1+R(n<.85),'#801625')
          }
          if(u>.46){const q=ramp(u,.46,.76);oval(29,6,8*q,2*q,'#591022');line(32,5,33+q*5,6,'#85222a')}
       }
    }
    if(pluck>=0){
       for(let j=0;j<9;j++){
          const q=R(13+S(j*8+pluck*3)*pluck*14+9*pluck),y=R(-21-j*1.1*pluck-10*S(pluck*PI));
          box(q,y,pluck>.6?1:2,1,'#fbe7bf')
       }
    }
 }

 // 温室をつなぐ渡り廊下。日没後も動かない夕日。
 function pass29(g,s,t){
    const d=s.dusk,p=pen(g),{box,halo,line,dot,fill,gradient,oval,edge}=p;
    g.drawImage(tile(g,'greenhouse29',146,98,b=>{
      b.translate(73,97);
      const q=pen(b),{box,line,oval,edge,dot,halo,gradient,disc,rand,fill}=q;
      box(-73,-97,146,97,ink);
      box(-70,-92,141,85,gradient(0,-92,0,-7,['#111f3d','#844a67','#d06c5d','#f2ac5f','#81564a','#191d29']));
      disc(24,-45,8,'#ffda89');halo(24,-45,23,'#ffd4776b');
      for(let i=0;i<43;i++)box(-68+rand()*123,-81+rand()*46,2+rand()*12,1,rand()>.25?'#f8b8892e':'#66354b38');
      fill([-70,-29,-53,-43,-45,-40,-33,-42,-21,-37,0,-28,34,-39,50,-36,66,-47,70,-47,70,-7,-70,-7],'#744050');
      for(let i=0;i<64;i++){
        const x=-66+rand()*131,y=-19-rand()*10-abs(x)*.29,c=i<21?'#503247':i<39?'#3e3040':'#242739';
        box(x,y,2,-y-5,c);
        for(let j=0;j<10;j++)oval(x+rand()*5-2,y+rand()*13,rand()*5,rand()*4,c)
      }
      for(let i=0;i<22;i++){
        const x=R(-60+rand()*119);
        oval(x,-8-rand()*4,8,5,'#0c1828');
        q.edge([x,-10,x+2,-17,x-1,-24,x-2,-30+rand()*5],'#1c1926')
      }
      // A shared iron lintel, pale copper pins and a pierced fanlight.
      for(let i=-68;i<=68;i+=34){
          box(i-3,-91,6,84,'#0c151d');box(i-2,-89,2,79,'#34554b');line(i-1,-75,i-1,-16,'#543e37');
          for(let y of [-86,-66,-20,-12]){
            box(i-4,y,9,3,ink);line(i-3,y,i+3,y,'#996746');dot(i-1,y,'#e9ad67')
          }
      }
      for(let y of [-68,-34,-13]){
         box(-70,y,140,4,'#0b1621');box(-70,y,140,1,'#825338')
      }
      for(let i=-51;i<65;i+=34){
        edge([i-16,-67,i,-88,i+16,-67,i-16,-67],ink);
        line(i,-88,i,-68,'#9b6747');
        edge([i,-87,i+5,-80,i,-73,i-5,-80,i,-87],ink);disc(i,-80,2,'#af7851');dot(i,-80,'#ffdf88');
        edge([i-15,-44,i-10,-54,i-4,-59,i,-61,i+6,-58,i+11,-53,i+15,-44],'#161a22');
        for(let j=-5;j<=4;j++)line(i+8+j,-53,i-4+j,-36,'#ffefd015')
      }
      for(let x of [-72,62]){
         box(x,-95,11,91,'#0c141d');box(x+2,-89,7,79,'#223033');box(x+2,-89,1,79,'#496456');
         for(let y of [-91,-81,-26,-19]){box(x-1,y,12,3,'#130f19');line(x,y,x+10,y,'#92624a')}
      }
      box(-73,-97,146,9,ink);box(-73,-94,146,2,'#624437');line(-71,-94,71,-94,'#b3885b');
      box(-73,-8,146,11,ink);box(-73,-7,146,4,'#244441');box(-73,-7,146,1,'#b7784b');
      for(let x of [-60,-31,2,61])ivy(q,x,-90,x<0?1:-1,x===2?8:14);
      for(let x of [-48,47])for(let y of [-14,-10])leaf(q,x+rand()*6,y,x<0?-8:8);
    }),-73,-97);
    // 二度目にここを通るのは、毛を持って東へ戻るとき。ガラスの向こうから子守唄。
    const dt=s.t-(s.singing29??-100);
    if(dt<3.7){
       g.save();g.globalAlpha=.83*ramp(dt,0,.66)*(1-ramp(dt,1.58,2.86));
       const a=R(-4*(1-ramp(dt,.35,.78))+17*ramp(dt,1.62,2.45));
       g.translate(0,a);
       const c='#121322';
       oval(-18,-28,8,9,c);oval(-18,-26,10,8,c);
       fill([-26,-28,-24,-32,-20,-35,-11,-31,-9,-25,-8,-19,-11,-20,-12,-19,-14,-18,-15,-14,-10,-9,-26,-9,-20,-15,-22,-18,-29,-17],c);
       for(let j=0;j<5;j++)line(-26+j*2,-24,-29+j*2,-18,c);
       if(dt>.76&&dt<2.1){box(-22,-26,2,1,'#fbad66');box(-16,-26,2,1,'#fbad66')}
       g.restore()
    }
    for(let i=0;i<2;i++){
       const x=-43+i*3,y=-22-i*3;
       oval(x,y,2,2,'#ffdf9e35');line(x-1,y-1,x-1,y-5,'#ffdf9e5b');line(x+1,y-1,x+1,y-6,'#ffdf9e46')
    }
 }

 const props=new Set('pass29 planter27 shelf27 matchbox27 hay27 fence27 lala27 trough27 crate27'.split(' '));
 function prop(g,img,s,t,o){
    if(!props.has(o.id))return false;
    const {id:k,x,y}=o,d=s.dusk,p=pen(g);
    g.save();g.translate(x,y);
    if(k==='lala27')pasture28(g,img,s,t,o);
    else if(k==='pass29')pass29(g,s,t);
    else{
       g.drawImage(tile(g,'garden27f'+k,182,110,b=>{b.translate(91,98);stillLife(b,k)}),-91,-98);
       if(k==='trough27')inTrough28(p,s,t);
       if(k==='matchbox27'&&!d.match27){
          p.box(-3,-33,14,10,ink);p.box(-2,-32,12,7,'#ecd39b');p.box(-1,-31,10,5,'#ad382a');
          p.line(1,-26,5,-30,warm);p.line(7,-27,9,-29,amber);shine(p,9,-33,t)
       }else if(k==='shelf27')shine(p,2,-43,t*.7);
    }
    g.restore();return true
 }
 function barrier(g){
    const p=pen(g),{box,edge,rand,line,dot,oval,disc,fill}=p;
    for(let j=0;j<17;j++){
       const x0=-31+rand()*62,h=R(-58-rand()*21),r=j%2?1:-1;
       let X=x0,Y=4;
       for(let y=4;y>h;y-=3){
          const x=R(x0+r*S(y*.095+j)*10+S(j+y*.036)*7);
          for(let k=-2;k<2;k++)line(X+k,Y,x+k,y,['#140f18','#4d412b','#87713a','#4d4428'][k+2]);
          if(rand()<.29)fill([x,y,x+3*r,y-4,x+3*r,y],rand()<.6?'#ad7e48':'#44392a');
          if(rand()<.15)leaf(p,x,y,r*(4+rand()*4));
          X=x;Y=y
       }
       if(j%5===1){oval(X,Y,3,4,ink);oval(X,Y,2,3,'#803338');dot(X-1,Y-1,'#c25746')}
    }
    for(let i of [-1,1])ivy(p,i*38,-80,-i,i===1?13:9);
    for(let y of [-55,-39,-20]){
       for(let j=0;j<2;j++){
          const x0=R(rand()*5);
          for(let i=-30;i<31;i++){
             let b=y+R(9*S(j*3+.09*i+x0));
             box(i,b,1,4,'#24181a');box(i,b,1,2,j?'#986336':'#686236');
             if(i%8===0)dot(i,b-1,'#ca8849')
          }
       }
    }
 }
 function gate(g,s,t,o){
    const p=pen(g),{box,line,dot,oval,disc,halo,edge,fill,gradient,rand}=p,d=s.dusk;
    g.save();g.translate(o.x,o.y);
    if(o.to==='kiln27'){
       const f=rel(s,'vineFlare27'),ember=rel(s,'vineEmber27');
       const fuel=d.vines27?0:(d.tufts27||0);
       oval(0,3,29,4,'#10081187');
       if(!d.vines27){
         g.save();g.beginPath();g.rect(-58,-92,116,101-R(96*ramp(f,.24,.81)));g.clip();
         g.drawImage(tile(g,'bramblesGate',120,110,b=>{b.translate(60,96);barrier(b)}),-60,-96);
         if(f<.28){
            for(let i=0;i<fuel;i++){
               wool(p,[0,-7,8][i],i===0?0:2,4,3,d.singe27&&i===0?'#94847a':'#f1e8c7')
            }
         }
         g.restore()
       }
       if(f>=0||ember>=0){
         const u=max(f,ember),full=f>=0;
         const high=full?ramp(u,.10,.66):.08*ramp(u,.12,.48),end=full?ramp(u,.66,.94):ramp(u,.38,.62);
         const vertical=full?R(86*ramp(f,.24,.81)):0;
         
         const intensity=ramp(u,0,.16)*(1-end);
         if(intensity>0){
            const hot=R(9+high*34),radius=R(5+high*34);
            g.save();g.globalAlpha=intensity;
            halo(0,-vertical,40+high*71,'#ff76349a');
            for(let j=0;j<54;j++){
               let q=j*.41+u*43,A=R((j/27-1)*radius),L=R((1-.46*abs(A/radius))*(.61+.27*S(j*19+u*21)+.16*S(j+u*46))*hot);
               const y=R(5-vertical+S(j*.77+u*8)*4);
               for(let k=0;k<L;k++){
                  let f=k/L,xx=A+R(S(f*5+q)*f*5),w=R(3-f*2);
                  box(xx-w,y-k,2*w,1,f<.22?'#fff4ab':f<.49?'#ffb13b':f<.76?'#dd5422':'#a33426')
               }
               dot(A*1.3,y-hot*(.8+(u*4+j*.07)%1),j%2?gold:warm)
            }
            g.restore()
         }
         for(let i=0;i<12;i++){
            let k=(u*1.53+i*.143)%1;
            if(k>u*1.55||k>.74||u>.95)continue;
            g.save();g.globalAlpha=.52*(1-k);
            oval((rand()-.5)*(6+56*high)+S(k*7+i)*8,-24*k-2-vertical,2+k*6,2+k*5,'#524349');g.restore()
         }
       }
       if(d.vines27||f>.79){
         for(let i=0;i<38;i++)box(-27+rand()*55,1+rand()*6,1+rand()*3,1,i%4?ink:'#8f8780');
         halo(1,4,33,'#fba1522f')
       }
    }
    g.restore()
 }
 function over(g,img,s,t,m){
    if(m.key==='orangery27'){
      const {box,dot,halo,gradient}=pen(g);
      g.save();g.globalCompositeOperation='screen';
      for(let x of [326,358,392,424]){
         for(let j=0;j<84;j++){
             if((j>44&&j<48)||j<5)continue;
             const alpha=.13*(1-j/88);
             box(x-12-j*.46,271+j,25,1,'rgba(239,160,90,'+alpha+')')
         }
      }
      halo(381,258,89,'#ff9b432b');
      for(let j=0;j<21;j++)dot(298+(j*17+t*5)%144,272+(j*13)%78+3*S(t+j),'#ffc58855');
      const f=rel(s,'vineFlare27');
      if(f>=0){
         g.globalAlpha=.69*ramp(f,.02,.29)*(1-ramp(f,.73,.97));halo(498,79,138+8*S(57*f),'#fa582396')
      }
      g.restore();
      halo(204,85,89,'#f1a35326');
      if(rel(s,'maw27')>=0){
         g.save();g.globalAlpha=.62*(ramp(s.fx.u,.15,.36)-ramp(s.fx.u,.7,.99));
         box(-6,-6,m.w+12,m.h+12,gradient(0,0,0,m.h,['#080312aa','#1106160c','#09011199']));g.restore()
      }
    }
 }
 return {prop,gate,over}
})();
const Dawn27=(()=>{
 const {pen,tile}=WindowArt,{round:R,floor:F,abs:abs,sin:S,cos:C,PI}=Math;
 const ink='#0b0a15',plum='#302032',warm='#784234',ash='#614151',copper='#a86840',gold='#e6b967',spark='#fff6d2',mist='#c1f7ef',sea='#599493';
 const k=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
 function smooth(u,a,b){const q=k(u,a,b);return q*q*(3-2*q)}
 function border(g,x,y,w,h,inside,loud=false){
   const {box,dot,line}=pen(g);
   const layers=loud?[ink,warm,gold,plum,copper,ink]:[ink,ash,plum,ink];
   for(let i=0;i<layers.length;i++)box(x+i,y+i,w-2*i,h-2*i,layers[i]);
   let j=layers.length;
   box(x+j,y+j,w-2*j,h-2*j,inside);
   for(let a of [x+2,x+w-3])for(let b of [y+2,y+h-3]){box(a-1,b-1,3,3,plum);dot(a,b,loud?spark:gold)}
 }
 function drop(g,x,y,n,c){
   const {line,box,oval,dot,edge,gradient}=pen(g);
   edge([x-1,y+1,x-1,y-3,x+2,y-5,x+3,y-3,x,y],copper);
   box(x-1,y,3,2,gold);
   const w=R(n*.56);
   oval(x,y+n+1,w+1,w+1,ink);
   for(let i=0;i<n;i++)line(x-i*.45,y+1+i,x+i*.45,y+1+i,sea);
   oval(x,y+n,w,w,c);
   box(x-1,y+n-w,1,w+2,mist);dot(x+2,y+n+2,spark);dot(x,y+2,spark)
 }
 function kiln(g){
   const {line,box,dot,rand,oval,edge,gradient,fill,halo}=pen(g);
   box(20,0,42,50,ink);
   for(let j of [0,9,18,27,36,45,54,63]){
     for(let i=0;i<6;i++){
        const x=i*14+(j%2?-6:0);
        if(j<21&&(x<19||x>51))continue;
        box(x,j,14,9,ink);box(x+1,j+1,13,8,['#4c3132','#5d3840','#412c36','#53343a'][F(rand()*4)]);
        line(x+2,j+1,x+12,j+1,'#94605485');dot(x+9,j+4,ash)
     }
   }
   for(let y of [17,21,74,80,87]){
     box(1,y,80,6,ink);box(3,y+1,76,3,plum);box(3,y+1,76,1,y===17?copper:ash)
   }
   for(let j=0;j<=13;j++){
      const a=PI*j/13,b=PI*(j+1)/13;
      fill([40+24*C(a),61-30*S(a),40+34*C(a),61-31*S(a),40+34*C(b),61-31*S(b),40+24*C(b),61-21*S(b)],j%3===0?warm:ash,ink)
   }
   oval(40,63,24,24,ink);box(16,63,49,13,ink);
   for(let a of [-1,1]){
     const x=36+32*a;
     for(let y of [60,67,74]){box(x,y,10,7,ink);box(x+1,y,8,6,warm);dot(x+3,y,copper)}
   }
   for(let j=0;j<35;j++){
      let x=17+rand()*42,y=69+rand()*6;
      line(x,y,x+rand()*6,y-2,j%3?'#533239':'#cc684846')
   }
   for(let x=20;x<63;x+=8){box(x,67,2,10,'#221421');box(x,67,1,6,'#8c5a4e')}
   for(let j=0;j<5;j++)box(8+j*15,81,11,2,'#130b18');
   edge([11,32,23,45,18,55,25,60],ink);edge([56,3,51,12,56,21],ink)
 }
 function workbench(g){
   const {box,dot,fill,gradient,edge,line,oval,rand}=pen(g);
   for(let x of [4,63]){
     box(x,28,7,23,ink);box(x+2,30,3,19,warm);box(x,46,7,2,ash)
   }
   border(g,1,17,73,23,gradient(0,16,0,42,['#86513b','#241624']));
   box(2,18,71,11,warm);box(0,29,75,5,ink);box(1,30,73,2,copper);
   for(let v=0;v<31;v++)line(5+rand()*62,18+rand()*10,11+rand()*57,18+rand()*10,'#ecc48410');
   fill([14,18,42,18,47,28,18,28],'#c1a47d',plum);
   fill([15,19,41,19,45,27,19,27],'#ecd29d');
   for(let x of [20,24,28,32,36])box(x,21,3,1,ash);
   for(let x of [6,12,54,61,67]){
     const h=x===61?16:x===6?13:8;
     let c=x<20?'#6b9897':x===67?copper:'#485e8b';
     box(x-2,22-h,4,h-4,ink);box(x-1,22-h,2,h-2,c);
     oval(x,20,4,5,ink);oval(x,20,3,4,c);box(x-2,17,1,4,mist);box(x-2,22-h,4,1,gold)
   }
   line(40,26,47,8,ink);line(41,26,48,8,gold);dot(46,24,mist);
   for(let i=0;i<3;i++){line(13+i*20,35,26+i*20,35,ink);dot(19+i*20,35,gold)}
 }
 function lamp(g,o,s,t){
   const off=s.patrol27?.dim>0||s.dusk.dawn27;
   const {line,box,dot,fill,halo,edge,oval,gradient}=pen(g);
   for(let y=0;y<27;y+=4){box(20,y,3,4,ink);box(21,y,1,3,copper);dot(21,y,gold)}
   fill([20,22,23,22,25,29,38,41,38,45,31,47,28,65,21,73,13,65,10,47,5,45,5,41,19,29],ink,ink);
   for(let i of [-1,1]){
     line(21,28,21+i*15,42,copper);line(21,32,21+i*8,42,warm);
     line(21+i*10,46,21+i*7,64,copper);line(21+i*7,64,21,70,gold)
   }
   fill([13,46,29,46,26,63,21,68,16,63],off?'#15202a':gradient(21,45,21,68,['#6998a1','#cefff0','#63b8c7']));
   for(let x of [17,25])line(x,46,x-1,64,'#23203198');
   for(let j of [29,41,44,65,69])box(j<40||j>=65?15:6,j,j<40||j>=65?13:31,1,copper);
   if(!off){
     halo(21,56,55+S(t*6),s.patrol27?.dim>0?'#49657836':'#47d9ec6b');
     oval(21,55,2,4,spark);box(21,50,1,11,'#ffffff')
   }else if(s.patrol27?.dim>0){
     for(let j=0;j<9;j++)dot(21+S(j*.9+t*4)*3,55-j*2,'#a0adbf80')
   }
 }
 function window(g){
   const {box,line,edge,oval,dot,fill,disc,gradient,halo,rand}=pen(g);
   box(4,0,124,100,ink);border(g,8,3,116,93,'#100f1d',true);
   box(16,11,100,76,gradient(0,13,0,86,['#345665','#68a1a3','#d9dbb2','#ffdf96','#85433c']));
   for(let x=16;x<116;x++){
      let y=66+S(x*.16)*2.5+S(x*.06)*8+rand()*5;
      box(x,y,1,87-R(y),'#34424a');
      if(x%4===0)box(x,y+1,1,4,sea)
   }
   disc(66,48,26,'#efb765');disc(66,48,23,'#fde2a0');disc(66,48,16,spark);
   for(let i=0;i<32;i++){
      let a=i*PI/16;
      line(66+16*C(a),48+16*S(a),66+34*C(a),48+34*S(a),i%4?'#967048':'#61402f')
   }
   for(let i=0;i<185;i++){
      let a=i*PI/92;dot(66+34*C(a),48+34*S(a),ink);dot(66+33*C(a),48+33*S(a),gold)
   }
   for(let x of [27,104]){box(x,11,2,76,plum);for(let y of [21,48,75])fill([x+1,y-8,x+5,y,x+1,y+8,x-3,y],sea,ink)}
   box(2,91,128,7,ink);box(3,92,126,1,copper);box(7,94,118,1,warm)
 }
 function blind(g,s){
   const {box,line,edge,dot,fill,gradient,oval,halo,rand}=pen(g);
   const u=s.fx?.kind==='slats27'?smooth(s.fx.u,.13,.73):s.dusk.dawn27?1:0;
   g.drawImage(tile(g,'dawn-panel',132,100,window),0,0);
   for(let a of [-1,1]){
     g.save();g.translate(66,0);g.scale(a,1);
     let d=R(48*u);
     g.beginPath();g.rect(d,3,62-d,88);g.clip();
     box(d,4,61,87,gradient(d,0,d+49,0,['#422329','#663d32','#321a21']));
     for(let i=0;i<8;i++){let x=d+i*8;box(x+1,5,1,87,'#985b3d');box(x+7,4,1,88,'#261522')}
     for(let i=0;i<85;i++)box(d+rand()*56,6+rand()*80,1,1+rand()*8,i%2?'#22132344':'#f7a06322');
     for(let h of [10,76]){
       box(d,h,63,8,ink);box(d,h+1,63,1,copper);
       for(let x=4;x<64;x+=9)dot(d+x,h+3,gold)
     }
     box(d,4,4,89,ink);box(d+2,5,1,88,copper);box(d+6,42,12,19,ink);
     box(d+7,43,10,17,warm);box(d+9,47,6,11,ink);box(d+10,48,4,8,gold);
     g.restore()
   }
   if(!u){box(50,54,32,5,ink);box(51,55,30,2,gold);box(71,52,5,9,copper)}
   else halo(66,51,67,'rgba(255,236,157,'+.51*u+')')
 }
 function stand(g){
   const {box,edge,line,oval,fill,gradient,dot,disc}=pen(g);
   oval(40,57,39,8,'#09081088');
   for(let x of [6,66]){
      box(x,12,9,47,ink);box(x+1,14,5,42,warm);box(x+2,13,1,44,gold);
      for(let y of [15,39,47,55]){
        box(x-2,y,13,4,ink);box(x-1,y+1,11,1,copper)
      }
      disc(x+4,12,5,ink);disc(x+4,12,4,copper);dot(x+3,10,spark)
   }
   box(10,45,62,4,ink);box(11,46,61,1,copper);
   for(let i=0;i<6;i++){
      let r=28-i;
      fill([40-r,1+i,40+r,1+i,44+r,40-i,36-r,40-i], [ink,copper,gold,warm,ink,gradient(7,8,54,27,['#293045','#7d9399','#d0d4ba','#60829a'])][i])
   }
   for(let i of [0,2,10,11,19])line(30+i,7,14+i,33,'#e1f4edbb');
   edge([40,0,45,4,40,9,35,4,40,0],gold);disc(40,4,2,sea);
   for(let x of [15,63])line(x,40,x,56,ink)
 }
 function prop(g,img,s,t,o){
   const {id,x,y,h}=o,{box,oval,line,edge,dot,fill,disc,gradient,halo}=pen(g);
   if(!['furnace27','lamp27','lampB27','bench27','mould27','shutter27','scope27','plan27'].includes(id))return false;
   g.save();g.translate(x-o.w,y-h);
   if(id==='furnace27')g.drawImage(tile(g,id,81,93,kiln),0,0);
   else if(id.startsWith('lamp'))lamp(g,o,s,t);
   else if(id==='bench27')g.drawImage(tile(g,id,75,52,workbench),0,0);
   else if(id==='mould27'){
      border(g,0,17,52,23,warm);border(g,6,12,40,22,'#191326');
      box(8,12,36,1,gold);
      // 光の届かない型には、三階へ運んだガラスの縁だけが残る。
      for(let X of [14,26,38])box(X-3,39,5,4,ink);
      disc(14,23,5,'#668295');disc(16,21,5,'#191326');line(10,25,13,27,'#91a1aa');
      disc(26,23,5,'#806054');disc(26,23,4,'#281926');line(23,20,27,18,copper);
      fill([38,17,40,21,44,21,41,24,42,28,38,26,34,28,35,24,32,21,36,21],'#90704c');dot(37,22,'#b08c6c');
   }else if(id==='scope27')stand(g);
   else if(id==='shutter27')blind(g,s);
   else if(id==='plan27'){
     border(g,0,0,83,75,'#dfb579',true);
     for(let i=0;i<4;i++){
       box(13,14+i*14,55,11,'#c69869');
       box(12,24+i*14,58,1,warm);box(15+i*9,13+i*14,1,8,ash);
       box(i%2?23:51,22+i*14,7,1,'#49372e')
     }
     edge([10,12,41,7,73,12],ink);edge([35,11,55,21,26,35,55,49,26,63],'#a04d36');
     for(let j of [21,35,49,63])disc(j%4===1?55:26,j,2,'#ffedb0')
   }
   g.restore();return true
 }


 // 鼻先、割れた作業前掛けの裾、短いおかっぱ。灯りの縁だけが輪郭を照らす。
 function shade(g,a,t,shatter,opacity){
   const {box,line,dot,oval,edge,fill,halo,rand}=pen(g);
   const small=a.child,side=a.dir===1||a.dir===3,back=a.dir===2;
   const b='#080813',c='#141420',rim='#3b4655',v='#232235';
   const wave=S(a.step/6.2),hem=R(S(t*2+(small?1:3))),left=a.dir===3;
   g.save();g.translate(R(a.x),R(a.y));g.globalAlpha=opacity;
   if(left)g.scale(-1,1);
   oval(0,0,small?7:9,2,'#00000888');
   oval(0,-1,5,1,'#030308ab');
   for(let j=0;j<11;j++){
      const u=(j*.38+t*.29)%1;
      const x=(rand()-.5)*13+S(j+t+u*3)+(side?-u*4:0),y=-u*17;
      box(x,y,1,1+rand()*4,'#11101d85')
   }
   // 足の位置も歩幅も二人別々。灯りが消えると両足とも影に溶ける。
   for(const h of [-1,1]){
      const x=side?R(wave*3*h):h*2,heel=wave*h<-.4?-2:-1;
      line(h*2,-10,x,heel-1,b);line(h*2-1,-10,x-1,heel-1,b);
      box(x-1,heel,side?4:3,1,b)
   }
   if(small){
     fill([-3,-18,2,-18,4,-12,5+hem,-7,6+hem,-5,3,-5,1,-4,-1,-6,-4,-4,-7,-5,-4,-12],b,b);
     edge([-2,-16,-4,-11,-5,-7],c);
     edge([1,-15,3,-10,3+hem,-7],c);
     if(!back){
       edge([3,-16,4,-13,6,-10],b);
       box(5,-12,2,4,b);dot(6,-9,v)
     }
     box(-2,-17,5,2,v);
     box(-1,-17,3,1,'#303040');
   }else{
     fill([-5,-20,-2,-23,2,-23,5,-19,4,-11,6,-7,1,-6,0,-11,-2,-6,-5,-6,-4,-12],b,b);
     edge([-5,-19,-7,-12,-7,-7],b);
     edge([-4,-19,-6,-12,-6,-7],b);
     line(-7,-14,-6,-18,c);dot(-7,-10,v);
     edge([4,-19,6,-15,5,-10,6,-8],b);
     box(5,-16,2,6,b);
     if(!back){edge([-3,-19,-1,-16,3,-17,3,-19],v);line(-3,-14,3,-14,c)}
     else edge([-3,-19,3,-14,1,-9],c);
     line(1,-11,1+hem,-7,c);dot(2,-6,v);
   }
   // 首は前へ落ち、子供の髪は襟にかかる。
   const h=small?-22:-27;
   g.translate(side?2:0,h+R(S(t*.92+(small?1:0))*.57));
   if(small){
     oval(0,0,6,5,b);
     box(-6,0,12,5,b);box(-5,3,9,3,b);
     box(-7,0,1,4,b);box(-7,3,1,2,rim);
     edge([-6,-1,-5,-3,-3,-5,2,-5],rim);
     edge([-4,-1,-5,1,-4,4],c);line(-2,-4,-2,-2,v);
     box(-3,5,1,1,v);dot(5,4,v);
   }else{
     oval(0,0,5,5,b);
     box(-3,1,7,5,b);
     edge([-4,-2,-2,-4,0,-5,2,-5,4,-3],rim);
     box(-5,1,1,3,c);line(-4,-3,-3,-1,v);
     if(side){box(4,-1,2,4,b);dot(6,2,c)}
   }
   if(!back){
      const light=k(abs(a.x-246)-104,12,147);
      const spec=light>.4?'#828388':'#bcded7';
      if(side)dot(4,1,spec);
      else{dot(-2,1,spec);dot(2,1,spec)}
   }
   if(shatter>0){
      for(let j=0;j<21;j++){
        const angle=j*2.4,len=shatter*rand()*36;
        line(0,9,len*C(angle),9+len*S(angle),j%3?b:'#c2c8d5')
      }
   }
   g.restore()
 }


 function over(g,img,s,t,m,x,y){
   const f=s.fx,u=f?.u||0,d=s.dusk,p=s.kids[0],{line,dot,oval,box,fill,edge,disc,gradient,halo,rand}=pen(g);
   if(m.key==='kiln27'){
     const a=s.patrol27,dead=f?.kind==='blackGlass27';
     if(!d.needle28){
       const i=R(1.8+1.8*S(t*4));
       halo(512,104,17,'#aaffe66a');
       line(512-i,104,512+i,104,spark);line(512,103-i,512,105+i,spark)
     }
     if(!d.dawn27&&a){
       if(a.dim>0){
         // 消灯した暗さを、袖と入口の床までつなぐ。
         box(0,0,m.w,247,'#070b265c');
         box(0,247,170,57,'#070b265c');
         box(338,247,230,37,'#070b265c');
         for(const who of a.folk){
           oval(who.x,who.y,who.child?6:8,2,'#06070b95');
           if(a.dim<1.1)shade(g,who,t,0,.72*smooth(1.1-a.dim,0,1.1))
         }
         for(let j of [183,330])halo(j,56,26,a.dim<1&&S(20*t)>0?'#ccfcf255':'#3bb0c929')
       }
       else {
         for(let j of [183,330]){
            halo(j,65,86,'#45bbd74d');fill([j-10,92,j+10,92,j+48,236,j-45,236],gradient(j,96,j,231,['#91d8e42d','#67bfff00']))
         }
         for(const [i,who] of a.folk.entries()){
           shade(g,who,t,dead&&i===f.caught?smooth(u,.01,.33):0,who.clear?1:.53)
         }
       }
       if(dead){
         const q=smooth(u,.08,.41);
         for(let i=0;i<14;i++){
           const ang=i*2.4,l=q*(12+27*rand()),X=p.x+l*C(ang),Y=p.y-18+l*S(ang);
           line(p.x,p.y-19,X,Y,'#130c18');line(X,Y,X+S(ang+2)*8,Y+4,'#0a0b14');
           if(u>=.4)line(X,Y,X+S(ang+2)*8,Y+4,'#cdd4d3')
         }
         if(u>.38){
            for(let i=0;i<69;i++){
               const l=rand()*42,q=smooth(u,.4,.82),Y=R(p.y-16-S(q*PI)*l+22*q),X=R(p.x+(rand()-.5)*q*98);
               fill([X,Y,X-4+q*4,Y-4-rand()*6,X+4,Y-5],i%3?'#4b617a':'#bbd1d4',ink);dot(X,Y,spark)
            }
            box(x,y,416,312,'rgba(0,0,7,'+smooth(u,.61,.96)+')')
         }
       }
     }
   }
   if(m.key==='lantern27'){
      const q=f?.kind==='slats27'?smooth(u,.21,.74):d.dawn27?1:0;
      if(q){
        g.save();g.globalAlpha=q;halo(151,55,137,'#fed29673');
        for(let j=0;j<4;j++)fill([117+j*19,50,134+j*19,50,138+j*16,148,116+j*16,149],'#ffe49e31');
        halo(152,142,59,'#ffde8774');
        fill([132,139,171,139,262,233,41,233],gradient(120,135,120,233,['#fff4aa47','#fd834300']));
        for(let i=0;i<53;i++){
           let px=98+rand()*103,py=(rand()*143+t*7)%144+60;
           if(S(t*3+i)>.01)dot(px+S(t+i),py,'#fff4c882')
        }
        halo(66,261,77,'#fbb87c43');g.restore()
      }else{
        border(g,31,272,70,21,'#23131e');box(29,274,73,4,'#613331');box(29,278,74,2,ink);
        box(29,280,74,2,'#472c2c');box(46,283,41,2,warm)
      }
   }
   // 元の部屋は同じまま、朝の光が戻る。
   if(d.dawn27&&['court','rose','spine','upper','orangery27','pantry','atrium','passage','foyer'].includes(m.key)){
     const o=m.key==='foyer'?m.items.find(it=>it.id==='entrance'):m.items.find(it=>it.exit);
     if(o){
       const X=o.x,Y=o.y;
       fill([X-20,Y+2,X+20,Y+2,X+57,Y-65,X-39,Y-65],gradient(X,Y,X,Y-65,['#ffe4a637','#fec78900']));
       halo(X,Y,63,'#fbca8126');
       if(m.key==='passage'){
         halo(X,Y+5,125,'#e4f9fb42');box(X-18,Y+13,36,3,'#ffebc9')
       }
     }
     if(m.key==='foyer'){
       halo(298,65,130,'#ffeb9063');halo(104,78,67,'#ffdfa046');
       box(0,0,m.w,m.h,'#feb5790b')
     }
   }
   if(f?.kind==='shaft27')shaft(g,img,u,x,y)
 }
 // 断面図と同じ左右交互の角度で、天窓から来た光が一階の鏡の枠に届く。
 function shaft(g,img,u,x,y){
   g.save();g.translate(x,y);
   const {box,line,dot,fill,edge,disc,oval,halo,gradient,rand}=pen(g);
   box(-5,-5,428,324,'#070610');
   const offset=R(127*smooth(u,.04,.75));g.translate(0,-offset);
   g.drawImage(tile(g,'dawn-shaft',416,452,b=>{
      const {line,box,edge,fill,oval,dot,gradient,rand}=pen(b);
      box(0,0,416,450,gradient(0,0,0,430,['#191520','#34202e','#201d2b','#140e1d']));
      for(let i=0;i<83;i++){
        let v=rand()*273+66;
        box(v,0,2,452,i%2?'#08061230':'#f2cdaa09')
      }
      for(let i=0;i<4;i++){
        const h=i*84+21;
        for(let a of [0,1]){
          const X=a?315:0;
          box(X,h,101,80,gradient(0,h,0,h+80,['#080710','#48202a','#130e1f']));
          for(let n=0;n<6;n++){let L=X+n*19;box(L,h+14,3,61,'#170f18');box(L,h+14,1,56,'#874543')}
          for(let z of [0,4,67,72]){box(X,h+z,104,6,ink);box(X,h+z,104,1,warm)}
          for(let l of [X+8,X+88]){box(l,h,7,80,ink);box(l+1,h,1,80,ash)}
          if(i<3){
            const o=a?X+30:28;
            border(b,o,h+21,44,41,'#221521');
            for(let v=0;v<2;v++)box(o+6+v*17,h+26,15,30,gradient(0,h+26,0,h+56,['#391f38','#9f4b4d','#ce7e59']));
          }
        }
      }
      for(let j of [76,99,309,332]){
         box(j,0,7,450,ink);box(j+2,0,1,451,warm);box(j+5,0,1,443,plum)
      }
      for(let h of [37,121,205]){
         box(100,h,216,11,ink);box(100,h,216,1,'#552d31');box(100,h+8,216,2,warm);
         for(let i=0;i<10;i++)dot(110+i*21,h+6,copper)
      }
      for(let n=0;n<240;n++){
         let px=108+rand()*199,py=rand()*290;
         box(px,py,1,2,rand()<.3?'#c19a791a':'#100b174e')
      }
      box(104,305,207,144,gradient(0,305,0,452,['#140f17','#2e2026','#110c16']));
      for(let i=0;i<26;i++)box(104,307+i*5,208,1,i%2?ink:'#4b303046');
      for(let a of [-1,1]){
         let j=209+a*60;
         box(j-4,280,8,139,ink);line(j,286,j,397,warm);box(j-4,297,9,2,copper)
      }
      b.drawImage(img.mirror,208-(img.mirror.width>>1),313-img.mirror.height);
      for(let j=0;j<10;j++){
         box(145+j*14,316,8,6,ink);box(144+j*14,316,9,1,ash)
      }
   }),0,0);
   const pts=[[203,-8],[290,58],[126,138],[290,219],[208,297]];
   for(let i=0;i<4;i++){
      const [ax,ay]=pts[i],[bx,by]=pts[i+1],m=i===3?0:i%2?1:-1;
      if(i<3){
        line(bx+11*m,by-15,bx-10*m,by+14,ink);
        for(let a of [0,1,2,3,4,5,6])line(bx+8*m+a-3,by-12,bx-8*m+a-3,by+12,[ink,gold,sea,mist,sea,ash,ink][a])
      }
      const q=k(u,.035+i*.146,.181+i*.146),cx=ax+(bx-ax)*q,cy=ay+(by-ay)*q;
      if(q>0){
         for(let a of [8,4,2,1])fill([ax-a,ay,ax+a,ay,cx+a,cy,cx-a,cy],a>2?'#ffcb6835':a===2?'#ffd998b7':spark);
         halo(cx,cy,31,'#ffbc73b8');halo(bx,by,75,q===1?'#ffb96556':'#eac77800');
         for(let n=0;n<18;n++)dot(ax+rand()*11-6+(cx-ax)*n/18,ay+(cy-ay)*n/18+S(n+u*23)*3,'#fce3a5a0')
      }
   }
   const count=F(smooth(u,.647,.87)*14);
   for(let i=0;i<count;i++){
     let w=21+i*2,h=312+i*8;
     box(208-w,h,w*2,9,'#110d15');box(209-w,h,w*2-2,4,warm);box(210-w,h,w*2-4,1,copper);
     for(let X of [206-w,207+w]){box(X,h-2,4,9,ink);box(X,h-2,2,5,ash)}
   }
   if(count>0){
     halo(208,318,83,'#ffce8d67');
     for(let i=0;i<11;i++){const X=205+(rand()-.5)*77;dot(X,306+rand()*70+u*36,spark)}
   }
   g.translate(0,offset);
   let v=g.createRadialGradient(208,146,78,208,146,225);v.addColorStop(0,'#08041300');v.addColorStop(1,'#03040cee');box(0,0,416,312,v);
   box(0,0,416,312,'rgba(0,0,6,'+Math.max(1-k(u,0,.09),k(u,.94,1))+')');g.restore()
 }
 return {prop,over}
})();




// 八月十一日、翌日。西の部屋には布、東には音だけが残る。
const August28=(()=>{
 const {pen,tile}=WindowArt,{PI,sin,cos,round:R,abs}=Math;
 const limit=a=>Math.max(0,Math.min(a,1));
 const ink='#130f1a',low='#291829',wood='#5c3431',amber='#c38246',pale='#ffe9ac',red='#8e3241';
 function figures(g,x,y,size,pair,lit){
   const {box,disc,fill,line,edge,dot}=pen(g);
   g.save();g.translate(x,y);g.scale(size,size);
   const dark=lit?'#382031':'#1a1521',light=lit?'#6b2e38':'#302335';
   if(pair){
     disc(-6,-24,3,dark);disc(-8,-23,2,dark);
     box(-7,-22,3,3,dark);
     fill([-9,-19,-7,-21,-4,-21,-2,-18,-4,-14,0,-4,-11,-4,-8,-14],dark);
     box(-8,-5,2,5,dark);box(-5,-5,2,4,dark);
     edge([-3,-19,0,-14,3,-11],dark);edge([-10,-18,-11,-12,-9,-10],dark);
     line(-8,-13,-5,-13,light);line(-8,-26,-5,-27,light)
   }
   const u=pair?7:0;
   disc(u,-14,3,dark);box(u-3,-14,7,4,dark);box(u-1,-11,3,4,dark);
   fill([u-2,-10,u+2,-10,u+5,-3,u-5,-3],light);
   for(let i of [-1,1]){
      box(u+i*2,-3,1,3,dark);line(u+i*2,0,u+i*3,0,dark);
      line(u+i*2,-10,u+i*5,pair?(i<0?-12:-7):-13,dark);
      if(!pair)box(u+i*5-1,-15,2,3,dark)
   }
   if(lit){dot(u-2,-15,'#ef6750');dot(u-1,-15,'#ffb977')}
   g.restore()
 }
 function silk(g,day,lit){
   const {box,edge,line,fill,oval,disc,gradient,rand,halo,dot}=pen(g);
   const c=day?'#ffc977':'#a2d3e7',shade=day?'#815139':'#565278';
   box(0,0,60,73,'#160f18');box(2,3,56,68,shade);box(3,4,54,66,'#2a1724');
   box(5,6,50,62,lit?gradient(0,7,0,70,day?['#4d2948','#f4a352','#a24443']:['#1c1c44','#6097b7','#324267']):'#2a1d32');
   const col=lit?c:'#886449';disc(30,18,7,col);
   if(!day)disc(33,16,6,lit?'#33456b':'#2a1d32');
   else for(let i=0;i<8;i++){
      const a=i*PI/4;line(30+cos(a)*9,18+sin(a)*9,30+cos(a)*11,18+sin(a)*11,col)
   }
   if(lit)halo(30,22,24,c+'60');
   for(let i=0;i<50;i++){
     const a=rand()*49+5,b=rand()*38+10;
     if(abs(a-30)>10||b>27)box(a,b,rand()*3+1,1,lit?c+'54':'#69506046')
   }
   for(let s of [-1,1]){
      const X=q=>30+s*q;
      box(X(22)-1,10,3,55,'#271626');
      for(let a=0;a<9;a++)line(X(22),52-a*4,X(12+rand()*8),48-a*4-rand()*6,low);
      if(day)for(let a=14;a<=22;a+=3)box(X(a),40,1,22,low)
   }
   figures(g,30,59,1,day,lit);
   box(5,60,50,6,'#241528');
   if(!day){box(6,36,48,2,'#241528');for(let a of [17,42])box(a,8,2,53,'#241528')}
   for(let a=7;a<67;a+=2)box(5,a,50,1,'#1c102624');
   for(let i=0;i<245;i++)dot(6+rand()*47,8+rand()*54,'#fcda9c21');
   if(!lit)box(5,29,50,37,'#211528b8');
   for(let a of [1,57]){box(a,2,1,68,shade);box(a,4,1,9,c)}
   for(let a of [1,69])box(2,a,56,1,lit?c:'#93664c')
 }
 function prop(g,img,s,t,o){
   const d=s.dusk,k=o.id,{box,line,edge,halo,dot,gradient}=pen(g);
   if(k==='day28'||k==='night28'){
      const left=k==='day28',on=left?d.starGold:d.starSilver;
      if(on)halo(o.x,o.y-40,54,left?'#ff9b5670':'#779feb72');
      g.drawImage(tile(g,k+!!on,60,73,z=>silk(z,left,on)),o.x-30,o.y-73);
      return true
   }
   if(k!=='cache28')return false;
   g.translate(o.x,o.y);
   const empty=d.needle28;
   const {oval,fill}=pen(g);
   // 現物の針が紙袋から少しのぞいている。取ったあとは紙袋のみ。
   for(const x of [-21,17]){box(x,-16,5,17,ink);box(x+1,-11,2,11,'#754538')}
   box(-24,-40,48,35,ink);box(-22,-38,44,31,'#835739');
   box(-20,-36,40,22,'#372539');box(-19,-35,38,20,gradient(0,-35,0,-15,['#1e1523','#403250']));
   for(let i=-17;i<=-8;i+=3){
      box(i,-33,2,19,i===-11?'#904636':'#775239');dot(i,-30,amber);dot(i,-17,amber)
   }
   oval(6,-25,10,10,'#13101e');oval(6,-25,8,8,'#302639');oval(6,-25,7,7,'#14121c');
   oval(6,-25,3,3,'#ab4833');dot(6,-25,'#ffc676');
   line(-1,-29,3,-32,'#605360');line(9,-18,13,-21,'#635965');
   box(-26,-16,52,10,ink);box(-25,-15,50,7,wood);line(-24,-15,24,-15,amber);
   box(-16,-15,32,14,'#2f171b');box(-15,-14,30,11,'#513139');
   fill([-11,-7,-9,-14,11,-13,8,-5],'#c2a878',ink);
   edge([-9,-14,-3,-10,11,-13],'#885b49');
   if(!empty)line(-5,-9,9,-11,'#dcdbd8');
   box(-16,-3,32,5,ink);box(-15,-3,30,3,wood);box(-2,-2,5,2,amber);
   return true
 }
 function over(g,img,s,t,m){
   const d=s.dusk,f=s.fx,{box,halo,line,fill,gradient}=pen(g);
   if(m.key==='cot26'&&d.needle28&&!d.lullaby28){
      let a=R(1.5+1.5*sin(4*t));line(219-a,98,219+a,98,pale);line(219,98-a,219,98+a,pale)
   }
 }
 function cloth(g,b,t){
    const {box,fill,halo,line,edge,disc,rand}=pen(g);
    g.drawImage(tile(g,'silk28',342,214,c=>{
       const {box,line,fill,rand}=pen(c);
       for(let j=0;j<214;j+=3)box(0,j,342,1,'#b9b0bc0b');
       for(let a=0;a<342;a+=3)box(a,0,1,214,'#03041819');
       for(let i=0;i<500;i++)box(2+rand()*336,3+rand()*206,1,1,'#ffdcb016');
       for(let k=0;k<2;k++){
         const x=k?297:45,color=k?'#7d7c9c':'#8e665b';
         line(x,8,x,206,color+'77');
         for(let i=0;i<17;i++){
           let j=11*i+15,s=(i%2?1:-1)*(k?1:-1);
           line(x,j,x+6*s,j-6,color+'6a');line(x+6*s,j-6,x+s,j-3,color+'93')
         }
       }
       for(let a=0;a<3;a++)for(let x=7;x<336;x+=2){
         let y=179+a*13+sin(x*.037+a*.65+2)*7;
         line(x,y,x+2,y-1,'#92749248')
       }
    }),37,44);
    g.save();g.globalAlpha=b.ended?.93:.48;
    figures(g,166,215,1.34,true,true);figures(g,252,215,1.34,false,true);
    for(let i=0;i<2;i++)halo(i?330:83,136,101,i?'#86c2da20':'#f1b66025');
    g.restore()
 }
 // 古い録音。音溝だけが回り、窓には後からもう一人、輪郭が浮かぶ。
 function record(g,t,f){
    const {line,box,fill,edge,disc,oval,gradient,rand,halo,dot}=pen(g);
    const u=f.u,h=limit(u*1.8);
    g.drawImage(tile(g,'aug28',416,312,z=>{
       const {box,disc,fill,edge,line,halo,gradient,rand}=pen(z);
       box(0,0,416,312,gradient(0,0,0,312,['#110f1a','#24162b','#0a0710']));
       for(let i=0;i<48;i++)box(22+i*8,2,1,210,i%3?'#322130':'#422632');
       box(200,6,170,207,'#0a0b13');box(205,11,160,194,'#6a443a');
       box(209,15,152,186,gradient(0,17,0,204,['#312445','#79374f','#dd7958','#ffbd65','#7b3d34']));
       disc(309,131,21,'#ffdb91');halo(309,128,78,'#ffc27676');
       for(let a=0;a<134;a++)box(210+rand()*141,25+rand()*116,4+rand()*9,1,'#ec83743f');
       for(let x=209;x<=360;x++){
         const y=143+5*sin(x*.065)+rand()*4;
         box(x,y,1,201-y,'#532436');box(x,y+11+6*sin(x*.135),1,205-y,'#301a26')
       }
       for(let i=0;i<8;i++)line(209+18*i,178,254+14*i,105,'#ffeabe0e');
       for(let x of [212,282,353]){box(x,15,5,188,'#21121b');box(x,15,1,188,'#955838')}
       for(let y of [89,190]){box(210,y,150,6,'#2a1622');box(210,y,150,1,'#ac6c42')}
       for(let j of [-1,1]){
         const a=j>0?364:205;
         for(let n=0;n<29;n++){
            const X=a-j*n,Y=12+n*3;
            line(X,4,a-j*11,Y,n%6<3?'#532233':'#763541');
            line(a-j*11,112,a-j*n,205,n%6<3?'#552136':'#703040')
         }
         box(a-j*9-10,102,23,6,'#9b5e3c');box(a-j*9-10,104,23,1,pale)
       }
       box(0,207,416,105,'#0c0710');box(30,208,353,3,'#6f3830');
       for(let j=0;j<4;j++)box(28+j*2,52+j*3,184-j*4,144-j*6,[ink,wood,amber,low][j]);
       box(37,65,165,118,gradient(37,68,203,186,['#623229','#3b1d24','#8e4c34']));
       for(let y=0;y<28;y++)box(38+rand()*70,68+rand()*111,rand()*89,1,'#3516274b');
       box(39,190,163,11,wood);box(38,190,166,1,amber);box(86,194,72,4,low);
       for(let k=0;k<3;k++)box(96+k*23,194,4,4,amber);
    }),0,0);
    halo(280,127,112,'#ffa65524');
    figures(g,266,182,2.74,true,true);
    if(f.page>=3){g.save();g.globalAlpha=f.page===4?1:limit((t-f.t0)*.56)*.8;figures(g,317,178,2,false,false);g.restore()}
    const a=f.page>=4?0:t*4.3;
    const x=112,y=125;
    oval(x,y+4,63,49,ink);oval(x,y,63,49,'#150f19');
    for(let i=0;i<205;i++){
      const z=i*2.4,q=18+rand()*42;
      line(x+cos(z)*q,y+sin(z)*q*.76,x+cos(z+.11)*q,y+sin(z+.11)*q*.76,'#44304388')
    }
    oval(x,y,20,15,red);oval(x,y,18,13,'#e5894c');oval(x,y,17,12,'#923a35');
    oval(x,y,3,3,ink);dot(x,y,pale);
    for(let i=-3;i<=3;i++)line(x+9*cos(a)+i,y+7*sin(a),x+13*cos(a)+i,y+10*sin(a),pale);
    for(let i=0;i<6;i++){
      const xx=x+cos(-1.13+i*.06)*46,yy=y+sin(-1.13+i*.06)*35;
      line(xx,yy,xx+6,yy-10,'#ffddaa2c')
    }
    const arm=limit(u*8),end=166-arm*15-Math.max(0,u-.2)*17;
    disc(188,82,10,ink);disc(188,82,8,amber);disc(188,82,5,low);
    for(let j=-3;j<4;j++)line(188+j,81,end+j,150,[ink,wood,amber,pale,amber,wood,ink][j+3]);
    disc(end,150,10,ink);disc(end,150,8,amber);disc(end,150,7,wood);disc(end,150,4,low);
    if(!h)return
 }
 function board(ctx,img,s,t){
   const f=s.fx;if(f?.kind!=='record28')return;
   const k=ctx.canvas.width/416;ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(k,k);
   record(ctx,t,f);ctx.restore()
 }
 return {prop,over,board,cloth}
})();



// 同じ玄関の裏側。日記の柱は視界を遮るが、歩調は変わらない。
const Passage31=(()=>{
 const {sin,cos,PI,round:R,floor:F}=Math, pen=g=>WindowArt.pen(g);
 function post(g,x,y){
   const {box,disc}=pen(g);
   box(x-4,y-29,9,30,'#190f20');box(x-3,y-26,7,25,'#3d2830');box(x-3,y-26,2,25,'#74483c');
   box(x-6,y-30,13,5,'#190e18');box(x-6,y-30,13,1,'#c08056');box(x-5,y-29,10,1,'#814841');
   disc(x,y-34,4,'#1c1020');disc(x-1,y-35,3,'#854036');disc(x-2,y-36,1,'#ffb464');
   box(x-6,y-4,13,5,'#241624');box(x-5,y-4,11,1,'#915443')
 }
 function rail(g,l,r,y){
   const {box,dot,line}=pen(g),n=R((r-l)/9);
   box(l,y-21,r-l,3,'#160e1c');box(l,y-22,r-l,1,'#d78e63');box(l,y-21,r-l,1,'#76443c');
   for(let i=1;i<n;i++){
     let x=R(l+i*(r-l)/n);
     box(x-1,y-19,3,17,'#1b1020');box(x-1,y-19,1,16,'#5c3640');
     if(i%2){line(x-4,y-14,x,y-18,'#1b1020');line(x-4,y-14,x,y-8,'#1b1020');line(x+4,y-14,x,y-18,'#1b1020');line(x+4,y-14,x,y-8,'#1b1020');dot(x-1,y-15,'#b86641')}
   }
   box(l,y-4,r-l,5,'#120e1e');box(l,y-4,r-l,1,'#8e4d44');
   post(g,l,y);post(g,r,y)
 }
 function runner(g,x,y,w,h,c1,c2){
   const {box,line,dot,rand,fill,oval}=pen(g);
   box(x-2,y-2,w+4,h+5,'#0e09197f');box(x,y,w,h,c1);
   for(let j=0;j<h*w*.094;j++)box(x+rand()*(w-2),y+rand()*(h-1),rand()*2,1,j%2?'#130e2348':'#ffcfac18');
   for(let i=0;i<2;i++){
     let X=i?x+w-9:x+8;
     for(let a of [0,1,5,7])box(X+(i?1:-1)*a,y,1,h,a===1?'#150f245f':c2);
     for(let j=y+7;j<y+h-4;j+=7){
       box(X+(i?2:-3),j,2,3,c2);dot(X+(i?1:-1),j+1,c2);dot(X+(i?4:-4),j+1,c2)
     }
   }
   for(let i=0;i<w;i+=2){
     box(x+i,y-2,1,2+rand()*2,c2);box(x+i,y+h-1,1,2+rand()*3,c2)
   }
   for(let j=y+14;j<y+h-7;j+=25){
     let k=x+R(w/2);
     fill([k-10,j,k,j-7,k+10,j,k,j+7],c2+'42');fill([k-6,j,k,j-4,k+6,j,k,j+4],c1);
     box(k-1,j-1,3,3,c2+'5c')
   }
 }
 function court(g){
   const {box,line,rand,dot,disc,gradient,halo,fill,oval}=pen(g);
   // 視線の抜け。階下の扇形の色窓を、ひとつ上の階から小さくのぞく。
   box(114,184,148,60,'#110e1b');box(114,184,148,60,gradient(114,188,114,242,['#130f1b','#282037','#20152b']));
   for(let i=0;i<10;i++)box(117+15*i,189,1,54,'#75544422');
   for(let i=0;i<3;i++){
      let x=164+i*24,y=220,k=['#88caee','#ffc67a','#ceacca'][i];
      halo(x,y,40,k+'59');disc(x,y-8,11,'#0b0817');box(x-11,y-8,23,25,'#0b0817');
      disc(x,y-8,9,k+'65');box(x-9,y-8,19,25,k+'79');
      box(x,y-8,1,25,'#261d36');box(x-9,y+6,19,1,'#2b1c28');
      disc(x,y-6,7,'#2c1e35');
      if(!i){disc(x,y-6,5,k);disc(x+2,y-8,4,'#2c1e35')}
      else if(i===1){disc(x,y-6,4,k);for(let j=0;j<8;j++)dot(x+6*cos(j*PI/4),y-6+6*sin(j*PI/4),'#fde6a9')}
      else fill([x-5,y-8,x-1,y-8,x,y-12,x+2,y-8,x+6,y-8,x+3,y-5,x+4,y-1,x,y-3,x-4,y-1,x-2,y-5],k)
   }
   for(let X of [112,255]){
     box(X,180,10,66,'#100d20');box(X+1,181,3,65,'#5a3c3c');box(X,181,1,65,'#926348')
   }
   rail(g,114,262,184);
   // 階段から来て左手奥に、子供の遊んだ道筋が残る。
   runner(g,30,153,42,139,'#243342','#7a6250');

   const x=398;
   for(let o=0;o<3;o++){
     let X=x+o*21-21;
     box(X-11,16,22,77,'#1e1320');box(X-10,18,20,74,'#693539');
     box(X-9,19,17,71,gradient(0,19,0,90,['#30213b','#97404a','#ff9756','#5b2440']));
     for(let j=0;j<34;j++){
        let a=rand()*16,b=rand()*50;
        box(X-8+a,21+b,3,1,'#f1825f42')
     }
     for(let k of [34,62,78])box(X-9,k,17,2,'#422339');
     for(let j=0;j<109;j++)box(X-8-j*.4,99+j,16+j*.08,1,'rgba(244,107,61,'+(.22*(1-j/109))+')')
   }
   box(x-36,90,73,6,'#1b111a');box(x-35,90,71,1,'#ac6150');
   halo(396,71,92,'#f679472b');
 }
 function room(g,img,m,a){
   g.save();g.imageSmoothingEnabled=false;
   const {box,gradient,halo,line,dot,fill,rand}=pen(g);
   if(m.key==='court'){court(g);g.restore();return}
   runner(g,42,116,83,243,'#4d2030','#875438');
   // 西廊下の腰壁の細い明かり。窓の反対側は黒い板張り。
   for(let i=0;i<3;i++){
      const Y=174+i*58;
      for(let j=0;j<41;j++)box(4+j,Y-R(j*.42),1,18,'rgba(255,157,83,'+(.176*(1-j/41))+')');
      box(3,Y-13,3,40,'#141223');box(4,Y-11,1,36,'#97503d')
   }
   for(const [L,U,Y] of [[153,456,187],[560,701,242],[795,924,242]]){
      box(L,Y,U-L,5,'#180e18');box(L,Y,U-L,1,'#7b4e36');
      box(L,Y+5,U-L,15,gradient(L,Y,L,Y+21,['#21151e','#07050e']));
      for(let i=L;i<U;i+=16)box(i,Y+6,1,10,'#100912')
   }
   // 同じ木目、同じ壁材。玄関の間に差し込む光だけが異なる。
   const L=572,U=924;
   g.save();g.beginPath();g.rect(L,0,352,242);g.clip();
   for(let y=96;y<242;y+=26)for(let x=L-y*73%156;x<U;x+=156)g.drawImage(img.boards,x,y);
   box(L,96,352,146,'#3615244a');
   for(let x=L+3;x<U;x+=12)g.drawImage(img.panel,x,10);
   box(L,9,352,63,'#56333b93');
   for(const x of [L+10,U-19])g.drawImage(img.column,x,4);
   for(let [y,ht,col] of [[0,9,'#21191c'],[5,1,'#957052'],[11,2,'#3d2821'],[70,2,'#452b27'],[72,1,'#a37b4a'],[94,4,'#2d1b18'],[95,1,'#75503b']])box(L,y,352,ht,col);
   for(let x of [L,U-10]){
      box(x,0,10,242,'#21181c');box(x+2,5,5,232,'#50362c');box(x+3,6,1,230,'#8d6646')
   }
   box(L,97,352,66,gradient(L,97,L,163,['#140a16a0','#140a1600']));
   box(L,98,352,145,gradient(L,97,U,97,['#421e454b','#862a2909','#1e0e25a0']));
   for(const o of m.solid.filter(o=>o.x>L)){
      for(let i of [0,2,4])pen(g).oval(o.x-2,o.y-o.d*.28,o.w+8-i,o.d*.57+6-i*.55,'#17071135')
   }
   g.restore();
   for(const [xx,end] of [[572,701],[795,923]]){
      box(xx,238,end-xx,5,'#21131d');box(xx,238,end-xx,1,'#785141')
   }
   for(const x of [701,789]){
      box(x,237,7,32,'#1c0f1b');box(x+1,237,1,32,'#86543e');
      box(x-1,230,9,10,'#170e1a');box(x,231,7,1,'#dab382');box(x+1,232,5,5,'#57322b')
   }
   for(let y of [241,247,253,259,265]){
      box(708,y,81,6,'#392127');box(708,y,81,1,'#9c6247');box(708,y+1,81,2,'#593532');
      for(let j=0;j<9;j++)box(709+rand()*72,y+2+rand()*3,rand()*6,1,'#e6954619')
   }
   // 人が１人通れる渡りで床板を継ぐ。下には更に冷たい色の部屋。
   for(const [x,y,w,h] of [[153,207,303,179],[560,350,240,46]]){
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
      box(x,y,w,h,'#07060e');
      for(let k=0;k<10;k++){
         const X=x+k*52;
         box(X,y,3,h,'#211420');box(X+1,y,1,h,'#48242b');
         box(X+8,y+8,38,51,'#120e21');box(X+9,y+10,36,48,gradient(0,y+10,0,y+58,['#231938','#452d40','#964334']));
         box(X+26,y+10,3,48,'#180d1a');box(X+9,y+24,36,2,'#20111b');
         line(X+20,y+13,X+10,y+36,'#f6cccc2a')
      }
      box(x,y,w,h,gradient(x,y,x,y+82,['#05050dc5','#05051292','#030309ff']));g.restore()
   }
   // 後ろ側の細い廊下は、暗がりに隠れないよう銅の縁取りを入れる。
   for(let x of [462,552]){box(x,188,2,78,'#110818');box(x,188,1,78,'#ab6849')}
   for(let [x,u,y] of [[465,789,344],[560,701,267]]){
      box(x,y,u-x,3,'#180d1a');box(x,y,u-x,1,'#84593b')
   }
   halo(513,139,126,'#c9562e34');halo(740,266,78,'#df854740');
   g.restore()
 }
 function figure(g,img,p){
   const col=p.go?[0,1,2,1][F(p.distance/7)%4]:1,row={down:0,left:2,right:1,up:3}[p.dir];
   g.save();g.imageSmoothingEnabled=false;
   g.globalAlpha=p.alpha;g.translate(R(p.x),R(p.y));g.scale(-1,1);
   g.drawImage(img.akari,col*32,row*32,32,32,-16,-31,32,32);
   g.restore()
 }
 function under(g,s,t,m,x,y){
   const {dot,line,box,halo,oval,disc,fill,gradient}=pen(g);
   if(m.key==='court'){
     if(s.dusk.dawn27)halo(66,100,67,'#ffcd705d');
     return
   }
   if(x<137)return;
   const dawn=s.dusk.dawn27;
   halo(748,109,55,dawn?'#ffd58576':'#ffd16338');
   box(731,98,34,1,'#ffdd97');
   for(let j=0;j<9;j++)box(730-j,100+j,36+j*2,1,'rgba(251,174,98,'+(.25-j*.027)+')');
   // 窓枠が床に落とす四本の光。
   for(let j=0;j<136;j++){
      if((j+17)%54<4)continue;
      let x=597+j*.52;
      for(let i=0;i<4;i++)box(x+i*(14+j*.016),98+j,12+j*.016,1,
        'rgba('+(dawn?'255,233,173,':'255,119,54,')+(.42*Math.max(0,1-j/136))+')')
   }
 }
 function object(g,s,t,o,img){
   const {box,line,oval,dot,disc,fill,halo,gradient}=pen(g),x=o.x,y=o.y;
   if(o.id==='paper29'){
      oval(x,y-1,11,3,'#160e1a82');box(x-8,y-14,16,13,'#18131f');box(x-7,y-13,14,9,'#43242a');
      box(x-8,y-14,16,4,'#715140');box(x-8,y-14,16,1,'#c78651');
      fill([x-6,y-16,x-1,y-21,x+5,y-19,x+6,y-14,x-3,y-14],'#b03e3a','#331522');
      fill([x-2,y-21,x-6,y-26,x,y-22,x+1,y-20],'#fa6950');
      line(x-3,y-19,x+1,y-15,'#ed8062');dot(x+3,y-18,'#211328');dot(x-2,y-20,'#ffd88d');
      halo(x,y-17,25,'#ff653c33')
   }else if(o.id==='gallery29'){
      rail(g,114,262,249)
   }else if(o.id==='echoStair31'){
      // 途中まで描かれた階段。額縁の上辺が上り先を塞ぐ。
      box(x-25,y-87,50,79,'#170e1d');box(x-24,y-86,48,79,'#442831');
      box(x-21,y-83,42,72,'#6b4341');
      g.drawImage(img.stairs,0,25,46,65,x-23,y-65,46,65);
      for(let i=0;i<23;i++){
        const X=x-21+i*2,Y=y-72+R(3*sin(i*1.3));
        box(X,Y,2,14+2*sin(i*.4),'#30202d');
        box(X,Y-3,1,3+i%7,'#442935');box(X,Y,1,7,'#221724');
        line(X,y-62,X,y-12,'#48213a1d')
      }
      box(x-26,y-89,52,3,'#20121e');box(x-26,y-89,52,1,'#d28d57');
      box(x-24,y-84,48,1,'#7b4b35')
   }else if(o.id==='amber31'){
      g.save();g.translate(x+30,y-69);g.scale(-1,1);
      g.drawImage(img.window,0,0);
      if(!s.dusk.dawn27){
          box(5,3,49,61,'#8119364d');
          box(13,3,33,59,gradient(0,3,0,62,['#4a2550','#e06045','#ffb960','#391f30']));
          for(let i=0;i<2;i++){
            for(let j=13;j<46;j++){
               const u=R(45+i*7+2*sin(j*.7)+sin(j*1.72));
               box(j,u,1,62-u,i?'#211326':'#582039')
            }
          }
          disc(35,35,5,'#ffe69b');halo(35,35,22,'#ffce6999');
          for(let j of [13,23,34,44])box(j,3,2,59,'#25131c');
          for(let j of [3,22,40,60])box(13,j,33,2,'#351721')
      }
      g.restore()
   }else return false;
   return true
 }
 function over(g,s,t,m,x,y){
   if(m.key!=='arch26')return;
   const {box,halo,line,dot,gradient}=pen(g);
   if(x>130){
      const dawn=s.dusk.dawn27;
      g.save();g.beginPath();g.rect(572,0,352,242);g.clip();
      halo(623,72,115,dawn?'#ffe18367':'#ff643948');
      for(let i=0;i<18;i++){
         const a=(t*3+5*i)%103;
         dot(607+(i*13%47)+a*.53,101+a,'#ffd67d8a')
      }
      const a=t-(s.trace31?.knock??-50);
      if(a>=0&&a<2){
         const z=.8*Math.max(0,Math.min(1,2-a));
         g.globalAlpha=z;
         for(const X of [811,828]){
            if(X>820&&a<.24)continue;
            box(X-2,72,5,4,'#351b2b');box(X-2,69,1,4,'#311627');
            box(X,68,1,5,'#311627');box(X+2,69,1,4,'#311627');
            line(X-2,75,X+1,76,'#dc8165')
         }
      }
      g.restore();
      halo(640,322,88,'#22557a26')
   }
   g.save();g.beginPath();g.rect(x,y,416,312);g.clip();
   const center=s.kids[0];
   const a=g.createRadialGradient(center.x,center.y-22,46,center.x,center.y-22,277);
   a.addColorStop(0,'#12071a00');a.addColorStop(1,'#070318a3');box(x,y,416,312,a);
   g.restore()
 }
 return {room,under,object,over,figure}
})();

