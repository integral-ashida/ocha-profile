'use strict';
// 組み立て時は床・壁と光だけを固定。調べられるものは、影と絵と状態を個別に持つ。
function interior(images,create,person){
 const cache=new Map(),W=416,H=312;
 const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function glow(g,x,y,r,color){
   const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color);q.addColorStop(1,color.slice(0,7)+'00');
   rect(g,x-r,y-r,2*r,2*r,q)
 }
 // ブラウン管の丸い角に合わせた静止ノイズを循環。画面外には描かない。
 const snow=Array.from({length:29},(_,k)=>{
   const c=create(18,13),g=c.getContext('2d');let h=73+k;
   const random=()=>((h=Math.imul(h,1664525)+1013904223>>>0)>>>8)/16777216;
   for(let y=0;y<13;y++){
     const band=(y+2*k)%15===1?-29:0;
     for(let x=0;x<18;x++){
       const d=Math.pow(Math.abs((x-8.5)/9),5)+Math.pow(Math.abs((y-6)/6.5),5);
       if(d>1.05)continue;
       let b=Math.floor(40+random()*193+band-28*d-(y%2)*16);
       rect(g,x,y,1,1,'rgb('+b+','+(b+6)+','+(b+10)+')')
     }
   }
   return c
 });
 // ガラスだけを別の面に描く。人物は本編と同じ１ドット幅で、足元を鏡の面で折り返す。
 const lens=create(images.glass.width,images.glass.height),v=lens.getContext('2d');
 v.imageSmoothingEnabled=false;
 const silver=create(lens.width,lens.height);
 {
   const h=silver.getContext('2d');
   const coat=h.createLinearGradient(0,5,45,55);
   coat.addColorStop(0,'#e2eff750');coat.addColorStop(.42,'#92b2c22f');coat.addColorStop(.84,'#636d8e2b');coat.addColorStop(1,'#29304248');
   rect(h,0,0,48,80,coat);
   for(let i=0;i<48;i++){
     rect(h,i,42-i,1,4,'#e2fbff14');rect(h,i,48-i,1,1,'#e2fbff24');
     rect(h,i,87-i,1,5,'#d3def50d');
   }
   let r=417;
   for(let i=0;i<175;i++){
     r=Math.imul(r,1664525)+1013904223>>>0;
     const x=r%48,y=r>>>8&63;
     if(x<15||x>32||y<16||y>60)rect(h,x,y,1,1,(r&64)?'#321d214a':'#eddfc957')
   }
   rect(h,10,10,1,55,'#26202dbb');rect(h,37,10,1,55,'#26202dbb')
 }
 function reflect(g,s,sx,sy,o,floor){
   const p=s.kids[0],plane=o.y-6,cx=Math.round(p.x)-sx,base=2*plane-Math.round(p.y)-sy;
   v.clearRect(0,0,lens.width,lens.height);
   v.save();v.translate(-sx,2*plane-sy);v.scale(1,-1);v.drawImage(floor,0,0);v.restore();
   rect(v,0,0,48,80,'#26303f60');
   if(p.y>plane&&cx>-6&&cx<54&&base>7){
     const row={up:0,down:3,left:2,right:1}[p.dir];
     const col=p.go?[0,1,2,1][Math.floor(p.distance/7)%4]:1;
     rect(v,cx-8,base-2,16,4,'#100d1750');rect(v,cx-5,base-1,10,2,'#150f187f');
     v.save();v.globalAlpha=.93;v.translate(cx,base);
     v.scale(-1,1);
     v.drawImage(images.akari,col*32,row*32,32,32,-16,-31,32,32);
     v.restore()
   }
   v.drawImage(silver,0,0);
   v.save();v.globalCompositeOperation='destination-in';v.drawImage(images.glass,0,0);v.restore();
   g.drawImage(lens,sx,sy)
 }
 function build(m){
   const w=m.w,h=m.h,c=create(w,h+28),g=c.getContext('2d');g.imageSmoothingEnabled=false;
   const box=(...args)=>rect(g,...args),im=(key,x,y)=>g.drawImage(images[key],Math.round(x),Math.round(y));
   box(0,0,w,h+28,'#09080c');
   for(let y=96;y<h;y+=26)for(let x=-(y*73%156);x<w;x+=156)im('boards',x,y);
   box(0,96,w,h-96,'#21122551');
   for(let x=3;x<w;x+=12)im('panel',x,10);
   box(0,9,w,63,m.tone+'8c');
   // 壁の両端だけに取り付ける。窓の中央を柱が貫かないようにする。
   for(const x of [10,w-19])im('column',x,4);
   for(let [y,ht,col] of [[0,9,'#21191c'],[5,1,'#957052'],[11,2,'#3d2821'],[70,2,'#452b27'],[72,1,'#a37b4a'],[94,4,'#2d1b18'],[95,1,'#75503b']])box(0,y,w,ht,col);
   const light=g.createLinearGradient(0,98,0,150);light.addColorStop(0,'#160e1cad');light.addColorStop(1,'#140c1400');box(0,98,w,52,light);
   if(m.rug==="runner"){
     for(let x=17;x<w-17;x+=251){const len=Math.min(w-x-17,251);g.drawImage(images.runner,2,0,len,30,x,138,len,30)}
   }else if(m.rug){
     const rug=images[m.rug],x=m.key==="playroom"?14:(w-rug.width)>>1,y={playroom:125,study:112,guest:108,music:106}[m.key];
     g.globalAlpha=.88;im(m.rug,x,y);g.globalAlpha=1;box(x,y,rug.width,rug.height,"#1c132539");
   }
   for(const o of m.items){
     if(o.key==='window'){
       glow(g,o.x,95,88,'#ffd27946');
       g.save();g.globalCompositeOperation='screen';
       for(let i=-2;i<2;i++)for(let j=0;j<6;j++){
         const yp=110+j*12,xp=o.x+i*11+2+j*(o.x>w*.70?-6:6);
         g.fillStyle='rgba(255,200,105,'+(.215-j*.028)+')';
         g.beginPath();g.moveTo(xp,yp);g.lineTo(xp+9,yp);const ds=o.x>w*.70?-5:5;g.lineTo(xp+9+ds,yp+10);g.lineTo(xp+ds,yp+10);g.fill()
       }
       g.restore()
     }
     if(o.exit||o.wall||o.lift)continue;
     for(let n=0;n<3;n++){
       g.fillStyle='#0e0c142f';g.beginPath();g.ellipse(o.x+3,o.y-o.d*.29,o.w+8-n*3,o.d*.6+6-n*2,0,0,Math.PI*2);g.fill()
     }
   }
   for(let i of [0,w-10]){
     box(i,0,10,h,'#21181c');box(i+2,5,5,h-10,'#50362c');box(i+3,6,1,h-12,'#8d6646')
   }
   box(0,h,w,28,'#08080c');box(2,h-3,w-4,8,'#28191b');box(2,h-3,w-4,1,'#835b40');
   const exit=m.items.find(o=>o.exit),ex=exit.x,k=exit.w;
   if(exit.key!=='down'){
     box(ex-k,h-4,k*2,23,'#432e25');
     for(let i=0;i<3;i++)box(ex-k,h+i*6-2,k*2,2,'#8d6548');
     for(let side of [-1,1]){
       let xx=ex+side*k-5;
       box(xx,h-15,10,30,'#23171a');box(xx+1,h-14,8,8,'#865537');box(xx+2,h-13,6,1,'#d3a375')
     }
     for(let n=0;n<3;n++)box(ex-6+n*2,h+2+n*2,12-4*n,2,'#f4d793')
   }else{
     im('landing',ex-images.landing.width/2,h+24-images.landing.height)
   }
   const lightmap=create(w,h+28),f=lightmap.getContext('2d');
   rect(f,0,0,w,h,m.tone+'1c');
   let q=f.createRadialGradient(w*.5,h*.48,55,w*.5,h*.5,w*.58);
   q.addColorStop(0,'#15122a00');q.addColorStop(.65,'#100d224a');q.addColorStop(1,'#100c21aa');rect(f,0,0,w,h+28,q);
   const shade=f.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#120f1e70');shade.addColorStop(.18,'#15111d00');shade.addColorStop(.68,'#130d1b00');shade.addColorStop(1,'#110e2067');rect(f,0,0,w,h,shade);
   for(let o of m.items){
      if(o.key==='window')glow(f,o.x,84,84,'#ffdd8c20');
      if(o.key==='notebook')glow(f,o.x, o.y-23,33,'#ffb55315')
   }
   if(m.shadow)nightFloor(g,m);
   return {floor:c,lightmap}
 }
 // 裏手の館。壁紙と床板、壁に埋め込まれた光だけを下地に焼く。
 function nightFloor(g,m){
   const w=m.w,h=m.h,pass=m.key==='passage',stone=['atrium','passage','aviary'].includes(m.key);
   g.save();g.beginPath();g.rect(10,5,w-20,h-10);g.clip();
   for(let i=0;i<w;i+=64)g.drawImage(images[pass?'passWall':'nightWall'],i,3);
   rect(g,9,4,w-18,93,m.tone+'66');
   for(let y=98;y<h;y+=64)for(let i=6;i<w;i+=128)g.drawImage(images[stone?'flagstone':'manyFloor'],i,y);
   rect(g,8,98,w-16,h-96,m.tone+'53');
   if(m.key==='atrium'){
     g.globalAlpha=.64;g.drawImage(images.rosette,133,128);g.globalAlpha=1;
   }
   for(const x of [10,w-16]){
     rect(g,x,6,6,h,'#0909188f');rect(g,x+3,8,1,h,'#ba73552e')
   }
   const sh=g.createLinearGradient(0,95,0,148);
   sh.addColorStop(0,'#0a0616b3');sh.addColorStop(1,'#06061600');rect(g,0,94,w,56,sh);
   for(let o of m.solid){
     for(let n=0;n<3;n++){
       g.fillStyle='#05041240';g.beginPath();g.ellipse(o.x+3,o.y-o.d*.24,o.w+7-n*2,o.d*.65+5-n*2,0,0,Math.PI*2);g.fill()
     }
   }
   // 通路に残る水の跡は、靴底の片側だけ欠けている。
   if(pass)for(let j=0;j<32;j++){
     const x=Math.round(73+Math.sin(.3*j)*23+6*(j%2)),y=490-j*12;
     rect(g,x,y,5,4,'#0b09188a');rect(g,x+1,y+5,j%2?3:2,2,'#080a15b3');
     rect(g,x,y,3,1,'#98848285')
   }
   g.restore()
 }
 function pulse(g,x,y,t,a){
   let b=.78+.19*Math.sin(t*4);
   g.save();g.globalAlpha=b;
   rect(g,x-1,y-2,3,5,'#795348');rect(g,x-3,y,7,1,a);rect(g,x,y-3,1,7,a);rect(g,x-1,y-1,3,3,'#ffedb4');g.restore()
 }
 function echoGlass(g,x,y,j,s,t){
   const d=s.dusk,p=s.kids[0],a=s.fx;
   if(d.way)return;
   g.save();g.beginPath();g.rect(x-23,y-68,46,63);g.clip();
   if(a?.kind==='answer'&&a.real&&a.u>.48&&j===a.j){
     glow(g,x,y-29,36,'#ffb36088');g.drawImage(images.teru,32,0,32,32,x-16,y-48,32,32)
   }else{
     let dist=Math.round((p.x-x)*.37),col=p.go?[0,1,2,1][Math.floor(p.distance/7)%4]:1;
     const turn=d.checked.includes(j);
     g.globalAlpha=turn?.80:.63;
     g.drawImage(images.akari,32*col,32*(turn?3:0),32,32,x-16+(turn?0:dist),y-47,32,32)
   }
   g.globalAlpha=1;
   rect(g,x-23,y-68,46,63,'#4c456738');
   for(let i=0;i<43;i++)rect(g,x-22+i,y-28-i,1,3,'#fdfbff13');
   g.restore()
 }
 function shadowShow(g,s,t,x,y){
   const d=s.dusk,a=s.fx,p=s.kids[0],on=d.lit;
   g.save();g.beginPath();g.rect(x+7,y+6,176,76);g.clip();
   if(on){
     let strength=d.black?.15:.92;
     g.globalAlpha=strength;
     const grad=g.createLinearGradient(0,y,0,y+83);
     grad.addColorStop(0,'#4c3449');grad.addColorStop(.5,'#ff9964');grad.addColorStop(.94,'#edb77c');
     rect(g,x+7,y+6,176,76,grad);rect(g,x+7,y+69,176,16,'#582230');
     for(let j=0;j<=8;j++)rect(g,x+8+j*22,y+8,1,61,'#47212d52');
     rect(g,x+45,y+12,3,57,'#4f2936');rect(g,x+16,y+12,3,57,'#4f2936');rect(g,x+16,y+10,32,3,'#4f2936');
     for(let n=0;n<4;n++)rect(g,x+22+n*6,y+18,2,36,'#40162261');
     for(let j=0;j<13;j++)rect(g,x+7+((j*53+Math.floor(t*10))%175),y+7+(Math.floor(t*16)+j*23)%73,1,1,'#5f344d99');
     g.globalAlpha=1;
     if(!d.black){
       let tx=241,dir=1;
       if(a?.kind==='copy'&&a.u>.36){tx-=Math.round(48*clamp((a.u-.36)*2,0,1));dir=1}
       if(a?.kind==='copy'&&a.u>.72)dir=0;
       g.drawImage(images.teru,32,32*dir,32,32,tx-16,y+39,32,32);
       if(d.copy||p.y<177&&Math.abs(p.x-196)<78){
          const sx=d.copy?158:Math.round(196+(p.x-196)*1.02);
          const col=d.copy?1:p.go?[0,1,2,1][Math.floor(p.distance/7)%4]:1;
          g.drawImage(images.akari,32*col,32*(d.copy?(a?.u>.78?0:2):{left:1,right:2,down:3,up:0}[p.dir]),32,32,sx-16,y+39,32,32)
       }
       rect(g,x+6,y+6,178,76,'#4718334c')
     }
   }
   for(let j=0;j<72;j+=2)rect(g,x+7,y+7+j,176,1,'#14132526');
   g.restore()
 }
 function nightItem(g,s,t,m,o,x,y){
   const d=s.dusk,f=s.fx,c=o.x,b=o.y;
   const im=(k,dx,dy)=>g.drawImage(images[k],Math.round(c+dx),Math.round(b+dy));
   if(o.key==='window'){
     // 晩の空がレースの上にかからないよう、カーテンの形を１段ずつよける。
     for(let yy=0;yy<56;yy++){
       let cut=Math.max(0,Math.ceil((28-yy)/3.2));
       g.drawImage(images.duskView,cut,Math.floor(yy*.9),37-cut*2,1,x+11+cut,y+5+yy,37-cut*2,1)
     }
     glow(g,c,b-32,38,'#ff724f52')
   }
   if(o.key==='tv'&&d.sunset&&seen%2){
     rect(g,x+30,y+6,18,13,'#322f43');
     for(let i=0;i<6;i++)rect(g,x+31,y+7+i*2,6,1,'#bc9171');
     g.drawImage(images.akari,32,0,32,32,x+35,y+6+Math.floor((t*3)%6),6,8)
   }
   if(o.key==='mirror'&&!d.open&&f?.kind!=='slide'){
      g.save();
      g.beginPath();g.rect(c-13,b-52,26,38);g.clip();rect(g,c-14,b-54,28,42,'#0b0916');
      for(let j=0;j<6;j++)rect(g,c-13,b-15-j*4,26,1,'#684947');
      const v=f?.kind==='mirror'?f.u:0;
      if(v>.58){g.drawImage(images.hood,c-12,b-48)}
      else{g.drawImage(images.akari,32,96,32,32,c-16,b-46,32,32)}
      g.restore()
   }
   
   if(o.key==='lancet')glow(g,c,b-36,49,'#ff764253');
   if(o.key==='candle')glow(g,c,b-45,67,'#ff98487c');
   if(o.key==='twin'&&!d.through){
     if(d.left)im('greenWing',-26,-52);
     if(d.right)im('blueWing',4,-52);
   }
   if(o.seat!=null&&d.pick===o.seat){
     
     pulse(g,c,b-72,t,'#fff6c7')
   }
   if(o.id==='plan'){
      for(let j=0;j<3;j++)g.drawImage(images['seat'+(2-j)],x+10+j*13,y+24,12,24);
      rect(g,x+8,y+48,42,4,'#eac38e');glow(g,x+7,y+33,29,'#ec984e82')
   }
   if(o.id==='dish'){
     if(d.turned&&!d.green)im('greenWing',-11,-40);
     if(d.left)im('extraCup',-46,-41)
   }
   if(o.bell!=null){
     let lit=f?.kind==='tune'&&f.bell===o.bell;
     if(lit){
       const shade=f.shade;
       glow(g,c,b-42,44,shade?'#99affb50':'#ffdb7298');
       if(shade){im('hood',-13,-55)}
       else im('blueWing',-11,-51)
     }
     if(d.sung&&o.bell===1&&!d.blue)im('blueWing',-11,-42)
   }
   if(m.key==='echo'&&o.key==='pane'&&!d.second){
     const a=s.ghost||s.kids[0],k=clamp(Math.round((a.x-c)*.18),-9,9);
     g.globalAlpha=.62;im('hood',k-13,-49);g.globalAlpha=1
   }
   if(o.pane!=null)echoGlass(g,c,b,o.pane,s,t);
   if(o.id==='lever'&&d.power)rect(g,c-2,b-12,4,3,'#ffcd7d');
   if(o.id==='screenWall')shadowShow(g,s,t,x,y)
 }
 function iron(g,s){
   const d=s.dusk,e=s.memory;
   for(const [xx,open] of [[249,d.first||e?.lift],[557,d.second]]){
     rect(g,xx-7,2,14,92,'#080616');
     for(let k=1;k<5;k++)rect(g,xx-6,10+k*16,13,3,'#674842');
     for(let i=0;i<6;i++){
       const yy=118+i*20;
       if(!open)g.drawImage(images.grille,xx-10,yy-54);
       else rect(g,xx-8,yy-8,16,2,'#bf8b5f66')
     }
     const bright=open?'#f8cb78':'#ae4e43';
     rect(g,xx-2,47,4,9,bright);glow(g,xx,52,22,bright+'74')
   }
 }

 function nightLight(g,s,t,m,x,y){
   const a=s.fx,d=s.dusk,p=s.kids[0],pass=m.key==='passage';
   const tx=Math.round(p.x),ty=Math.round(p.y-14),dark=m.shadow;
   g.save();g.beginPath();g.rect(5,5,m.w-10,m.h-2);g.clip();
   const shade=g.createRadialGradient(tx,ty,10,tx,ty,pass?123:dark?234:272);
   shade.addColorStop(0,'#0b06110d');shade.addColorStop(.36,dark?'#120d242b':'#200c1c3a');
   shade.addColorStop(.8,pass?'#070510cd':'#09051e70');shade.addColorStop(1,pass?'#05040bff':'#0906168c');
   rect(g,x,y,W,H,shade);
   g.globalCompositeOperation='screen';
   for(const o of m.items)if(o.key==='window'||o.key==='lancet'){
     const dir=o.x>m.w/2?-1:1;
     glow(g,o.x,82,92,'#ff4b292b');
     for(let i=-2;i<2;i++)for(let j=0;j<4;j++){
       const yy=110+j*17,xx=o.x+10*i+dir*(j*16+20);
       for(let k=0;k<13;k++)rect(g,xx+k*dir,yy+k,8,1,'#ff7740'+(56-9*j).toString(16))
     }
   }
   if(pass){glow(g,46,193,106,'#ff4a2840');glow(g,78,100,90,'#ed79412b');glow(g,78,470,100,'#70589651')}
   if(m.key==='echo'){
     for(const next of m.items.filter(i=>i.flat)){
       const a=next.key==='sunPad'?s.kids[0]:s.ghost;
       if(a&&Math.abs(a.x-next.x)<23&&Math.abs(a.y-next.y)<18||next.x===139&&d.first||d.second){
         glow(g,next.x,next.y,33,'#fcd17585');
         g.strokeStyle='#f6d890';g.beginPath();g.ellipse(next.x,next.y,23,14,0,0,Math.PI*2);g.stroke()
       }
     }
   }
   if(m.key==='aviary')for(const x of [69,181,293])glow(g,x,80,76,'#4685a64a');
   if(m.key==='supper')glow(g,173,170,128,'#d7522835');
   if(!dark)glow(g,tx,ty,70,'#ff7c300e');
   if(m.key==='attic'&&d.lit&&!d.black){
      for(let i=0;i<61;i++)rect(g,192-i,141-i,9+i*2,1,i%4?'#ffc98f21':'#ffdba52c');
      glow(g,196,144,40,'#ffdc83a9');glow(g,156,142,14,'#ffbd9077');
      if(!d.copy){for(let j=0;j<4;j++){rect(g,149+j,146+j,2,1,'#fee3b0');rect(g,165-j,146+j,2,1,'#fee3b0')}}
   }
   if(m.key==='foyer'&&!d.open)glow(g,104,75,44,'#8195ff4d');
   if(m.key==='gallery'&&!d.way)glow(g,419,134,51,'#df7d4920');
   g.restore();
   if(a?.tap){
     const u=a.beat;
     let cx=a.x,cy=a.y;
     g.save();g.globalAlpha=.8*(1-u);
     g.strokeStyle=a.other?'#fedfb3':'#b2eaf5';g.lineWidth=1;
     g.beginPath();g.ellipse(cx,cy,4+u*23,3+u*15,0,0,Math.PI*2);g.stroke();g.restore();
     for(let j=0;j<a.tap;j++)rect(g,cx-2+(j-(a.tap-1)/2)*9,cy-23,4,4,a.other?'#fff1bc':'#c6dffd')
   }
   if(a?.kind==='tune'&&a.bell>=0){
     const cx=[69,181,293][a.bell],cy=56;
     glow(g,cx,cy,65,a.shade?'#7e8ddb37':'#ffe58050');
     if(!a.shade)pulse(g,cx,31,t,'#ffdf9d')
   }
   if(a?.kind==='burst'&&a.u>.33&&a.u<.88){
     let k=Math.sin((a.u-.33)*5.7);
     g.save();g.globalAlpha=.76*k;
     rect(g,x,y,W,H,'#110719');
     const dy=Math.round((1-k)*5);
     g.globalAlpha=clamp(k*2,0,1);
     g.drawImage(images.palms,x+4,y+6+dy,408,300);
     g.restore()
   }
   if(a?.kind==='foot'&&a.u>.62)glow(g,tx,ty,95,'#8c273b2d');
   if(a?.kind==='mirror'&&a.u>.53&&a.u<.62)rect(g,x,y,W,H,'#080719bd');
   if(a?.kind==='copy'&&a.u>.76&&a.u<.83)rect(g,x,y,W,H,'#16071a90')
 }
 // 配膳窓をのぞいた位置。壁の傷、燭台、椅子の順も含めて逆側。
 // 壁の内側から撮られた十コマ。館内と同じ１ドットの素材を使う。
 function negative(g,n){
   const F=House.rooms.foyer;
   if(!cache.has('foyer'))cache.set('foyer',build(F));
   const {floor}=cache.get('foyer');
   const paper=create(188,110),h=paper.getContext('2d');
   h.imageSmoothingEnabled=false;
   h.save();h.translate(-10,-27);
   h.drawImage(floor,0,0);h.drawImage(images.stairs,13,31);
   h.drawImage(images.door,153,26);h.drawImage(images.mirror,80,29);
   const kids=[
     [[1,155,131,'up']],
     [[1,176,112,'up'],[2,124,134,'left']],
     [[2,49,124,'up']],
     [[0,134,133,'left']],
     [[2,47,116,'down']],
     [[1,151,131,'left'],[2,78,131,'right']],
     [[1,104,125,'up'],[2,143,133,'left']],
     [[2,141,130,'left']],
     [[2,104,128,'up']],
     []
   ][n];
   h.save();h.beginPath();h.rect(91,44,26,46);h.clip();
   rect(h,91,44,26,46,'#42374a');
   for(let k=0;k<10;k++)rect(h,91,48+5*k,26,1,'#1f1d32');
   if(n===6||n===7||n===8){
     const key=n===8?'akari':'teru';
     h.drawImage(images[key],32,0,32,32,88,54,32,32)
   }
   for(let k=0;k<16;k++)rect(h,91+k,65-k,1,3,'#fff1eb2b');h.restore();
   for(const [id,x,y,dir] of kids){
     const im=images[['akari','teru','sana'][id]];
     rect(h,x-8,y-2,16,3,'#130c186b');
     h.drawImage(im,32,32*({down:0,left:1,right:2,up:3}[dir]),32,32,x-16,y-31,32,32)
   }
   h.restore();
   const q=h.createRadialGradient(96,57,23,95,55,112);
   q.addColorStop(0,'#d6813810');q.addColorStop(1,'#180d1be0');rect(h,0,0,188,110,q);
   for(let j=0;j<80;j++)rect(h,(j*71+n*7)%188,(j*23+n*9)%110,1,1,j%2?'#fff4c74c':'#08081577');
   rect(h,17+n*13,0,1,110,'#ffefd41c');
   return paper
 }
 const stills=[];
 function reel(g,s){
   const n=s.frame||0;
   if(!stills[n])stills[n]=negative(g,n);
   rect(g,0,0,W,H,'#08060b');rect(g,0,23,416,201,'#2d2020');
   g.drawImage(stills[n],66,41,284,166);
   for(let i=0;i<20;i++)for(let b of [27,211]){
      rect(g,i*22+6,b,11,9,'#0c0911');rect(g,i*22+6,b,11,1,'#654739')
   }
   for(let a of [0,360]){
     rect(g,a,41,56,166,'#120f17');rect(g,a+4,42,48,162,'#61383347')
   }
   for(let j=0;j<10;j++)rect(g,110+20*j,232,15,2,n===j?'#f9db9c':'#5f4846')
 }

 function still(g,s,t){
   if(s.projection==='film'){reel(g,s);return}
   g.save();g.imageSmoothingEnabled=false;
   rect(g,0,0,W,H,'#080610fa');
   if(s.projection==='plan'){
     const d=s.dusk;
     g.beginPath();g.rect(46,27,324,173);g.clip();
     for(let i=0;i<7;i++)g.drawImage(images.nightWall,32+64*i,24);
     rect(g,34,120,345,100,'#331f2b');
     for(let k=0;k<3;k++){
        const x=127+k*78;
        const pic=images[['land','portrait','fruit'][k]];
        g.drawImage(pic,x-(pic.width>>1),52);
        g.drawImage(images[(d.turned?'face':'seat')+(2-k)],x-18,90)
     }
     g.drawImage(images.candle,57,72);glow(g,74,92,93,'#ffaa5382');
     g.drawImage(images.banquet,120,138);if(d.turned)g.drawImage(images.hood,303,109);
     for(let y=0;y<168;y+=2)rect(g,46,28+y,324,1,'#32132221');
     for(let j=0;j<3;j++){rect(g,46+j,27+j,324-2*j,2,'#aa6c43');rect(g,46+j,195+j,324-2*j,1,'#c89858')}
     for(let x of [46,362]){rect(g,x,27,8,172,'#412332');rect(g,x+3,27,1,172,'#bf8a5f')}
     const v=g.createRadialGradient(208,106,55,208,108,183);
     v.addColorStop(0,'#1c132000');v.addColorStop(1,'#090617b5');rect(g,46,27,324,173,v)
   }
   g.restore()
 }

 function render(g,s,t){
   const m=House.rooms[s.room];
   if(!cache.has(m.key))cache.set(m.key,build(m));
   const {floor,lightmap}=cache.get(m.key);
   // 廊下を左へ戻るときも玄関ホールと同じ位置でカメラを止める。
   const left=m.key==='hall'?(House.rooms.foyer.w-W)/2:-9;
   const x=m.w<=W?Math.round((m.w-W)/2):Math.round(clamp(s.cam.x-W/2,left,m.w-W+9));
   const y=m.h+28<=H?Math.round((m.h+24-H)/2):Math.round(clamp(s.cam.y-H/2,-9,m.h-H+30));
   g.save();g.translate(-x,-y);rect(g,x,y,W,H,'#08080c');g.drawImage(floor,0,0);
   let personStack=[...s.kids];
   if(s.room==='foyer'&&s.found&&!s.dusk?.called)personStack.push({...House.meet,id:2,dir:'right',alpha:1});
   if(s.ghost)personStack.push(s.ghost);
   const floorY=o=>o.stair||o.flat?0:o.shade?o.y-4:o.y;
   const sorted=m.items.filter(o=>!o.exit).concat(personStack).sort((a,b)=>floorY(a)-floorY(b));
   for(const o of sorted){
     if(o.x<x-90||o.x>x+W+90)continue;
     if(o.shade){
        const px=Math.round(o.x),py=Math.round(o.y);
        g.save();g.globalAlpha=.85;
        glow(g,px,py-16,23,'#bfaadb40');g.drawImage(images.hood,px-12,py-31);
        rect(g,px-6,py-19,2,1,'#e6c5b1');rect(g,px+4,py-19,2,1,'#e6c5b1');
        rect(g,px-8,py-1,16,2,'#1c121b');g.restore();continue
     }
     if(!o.key){person(g,o);continue}
     const key=House.look(m,s,o),img=images[key],sx=o.x-Math.floor(img.width/2),sy=o.y-img.height-(o.lift||0)+(o.flat?17:0);
     const seen=s.examined[m.key+'/'+o.id]||0;
     if(o.key==='stairs')rect(g,sx,0,img.width,sy,'#08070b');
     g.drawImage(img,sx,sy);
     // 窓は玄関の反対側。１階には花、２階には小枝と巣。
     if(o.key==='window'){
       const px=(dx,dy,w,h,color)=>rect(g,o.x+dx,o.y+dy,w,h,color);
       if(m.key==='foyer'||m.key==='playroom'){
         for(const [a,b] of [[-13,-10],[-7,-13],[5,-10],[12,-12]]){
           px(a-2,b+2,5,2,'#53643e');px(a-2,b-1,5,3,'#656488');px(a-1,b-2,3,2,'#a2acc9');
           px(a-2,b-1,1,1,'#e0d1db');px(a+1,b,2,1,'#8f92ce')
         }
       }else{
         for(let n=0;n<13;n++)px(2+n,-29-Math.floor(n*.43),1,2,'#695339');
         px(4,-34,8,2,'#705335');px(5,-32,6,1,'#493025');px(6,-35,4,1,'#4b3724');
         px(4,-34,4,1,'#c29258');px(8,-33,4,1,'#996d42')
       }
     }
     if(o.key==='wardrobe'&&!s.found&&!s.opened){
       g.drawImage(images.hem,o.x-6,o.y-15)
     }
     if(o.key==='mirror'&&key==='mirror'){
       reflect(g,s,sx,sy,o,floor);
       if(s.fx?.kind==='slide'){
          const h=Math.floor(82*s.fx.u);
          g.drawImage(images.hatch,0,0,46,h,sx,sy-2,46,h)
       }
     }
     if(s.dusk?.sunset||m.shadow)nightItem(g,s,t,m,o,sx,sy);
     if(o.key==="floorlamp"&&seen%2)glow(g,o.x,o.y-43,68,"#ffcf7099");
     if(o.key==='lamp'&&!(seen%2))glow(g,o.x,o.y-42,63,'#ffce707e');
     if(o.key==='notebook'){
       glow(g,o.x-3,o.y-31,27,'#ffe1a33e');
       const pulse=(Math.sin(t*2.1)+1)*.5;
       g.globalAlpha=.55*pulse;rect(g,o.x+6,o.y-41,1,7,'#fff8ca');rect(g,o.x+4,o.y-38,5,1,'#fff8ca');g.globalAlpha=1
     }
     if(o.key==='tv'&&seen%2&&!s.dusk?.sunset){
       g.drawImage(snow[Math.floor(t*17)%snow.length],sx+30,sy+6);
       glow(g,o.x+5,o.y-39,31,'#c6e8ff22')
     }
     if(o.key==='gram'&&s.playingUntil>t){
       let h=Math.floor(t*10)%14;rect(g,o.x+5,o.y-55-h,1,6,'#ffeab8');rect(g,o.x+3,o.y-50-h,3,2,'#ffeab8')
     }
   }

   if(m.key==='echo')iron(g,s);
   g.drawImage(lightmap,0,0);
   if(s.dusk?.sunset||m.shadow)nightLight(g,s,t,m,x,y);
   for(let i=0;i<11;i++){
      const px=(i*131+t*3)%m.w,py=(i*23+Math.cos(t*.6+i)*6)%m.h;
      if(py>38)rect(g,px,py,1,1,'#ffedb650')
   }
   if(s.notice>0){
      // 床・人物と同じドット幅。最初だけ数ドット跳ねて、頭の上で静止。
      const a=s.kids[0],cx=Math.round(a.x),cy=Math.round(a.y)-50+
        (s.notice<.05?4:s.notice<.14?-2:0);
      const ink='#241822',ivory='#fff8db';
      rect(g,cx-3,cy,7,8,ink);rect(g,cx-2,cy+8,5,3,ink);
      rect(g,cx-2,cy+11,5,5,ink);
      rect(g,cx-2,cy+1,5,5,ivory);rect(g,cx-1,cy+6,3,3,ivory);
      rect(g,cx-1,cy+12,3,3,ivory)
   }
   g.restore();if(s.projection)still(g,s,t);return {x,y}
 }
 return render
}
