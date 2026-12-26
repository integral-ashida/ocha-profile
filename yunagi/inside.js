'use strict';
// 組み立て時は床・壁と光だけを固定。調べられるものは、影と絵と状態を個別に持つ。
function interior(images,create,person){
 const cache=new Map(),W=416,H=312;
 // 遅れて角を曲がる影。消えるときは輪郭の上から足元へ、画素ごとにほどく。
 function thirdStep48(g,v){
   const col=v.go?[0,1,2,1][Math.floor(v.distance/7)%4]:1;
   const row={down:0,left:1,right:2,up:3}[v.dir];
   const img=WindowArt.tile(g,'step48_'+(v.sana50?'s':'a')+row+'_'+col,32,32,c=>{
     c.drawImage(v.sana50?images.sana:images.akari,32*col,32*row,32,32,0,0,32,32);
     c.globalCompositeOperation='source-in';rect(c,0,0,32,32,'#070813');
     c.globalCompositeOperation='source-over'
   });
   const x=Math.round(v.x),y=Math.round(v.y);
   g.save();g.globalAlpha=.79*clamp(v.age/.31,0,1)*(1-v.fade*v.fade);
   rect(g,x-8,y-1,16,2,'#040413a0');
   const drop=Math.floor(v.fade*v.fade*28);
   if(!v.fade)g.drawImage(img,x-16,y-31);
   else for(let i=4;i<28;i++){
      const lost=Math.max(0,Math.floor(v.fade*34)-(i*53%7));
      if(lost+drop<32)g.drawImage(img,i,lost,1,32-drop-lost,x-16+i,y-31+drop+lost,1,32-drop-lost)
   }
   g.restore()
 }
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
   const plane=o.y-6;
   v.clearRect(0,0,lens.width,lens.height);
   v.save();v.translate(-sx,2*plane-sy);v.scale(1,-1);v.drawImage(floor,0,0);v.restore();
   rect(v,0,0,48,80,'#26303f60');
   for(const p of s.kids.slice().sort((a,b)=>b.y-a.y)){
      const cx=Math.round(p.x)-sx,base=2*plane-Math.round(p.y)-sy;
      if(p.y<=plane||cx<=-6||cx>=54||base<=7||!p.alpha)continue;
      const row={up:0,down:3,left:2,right:1}[p.dir];
      const col=p.go?[0,1,2,1][Math.floor(p.distance/7)%4]:1;
      const sheet=p.id===1?(s.dusk?.returned?images.teru:images.bareTeru):(s.dusk?.changed?images.noPin26:images.akari);
      v.save();v.globalAlpha=.93*p.alpha;
      rect(v,cx-8,base-2,16,4,'#100d1750');rect(v,cx-5,base-1,10,2,'#150f187f');
      v.translate(cx,base);v.scale(-1,1);
      v.drawImage(sheet,col*32,row*32,32,32,-16,-31,32,32);
      v.restore()
   }
   v.drawImage(silver,0,0);
   v.save();v.globalCompositeOperation='destination-in';v.drawImage(images.glass,0,0);v.restore();
   g.drawImage(lens,sx,sy)
 }
 function build(m){
   if(m.shadow)return buildWing(m);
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
   }else{
     im('landing',ex-images.landing.width/2,h+24-images.landing.height)
   }
   const lightmap=create(w,h+28),f=lightmap.getContext('2d');
   rect(f,0,0,w,h,m.tone+'1c');
   let q=f.createRadialGradient(w*.5,h*.48,55,w*.5,h*.5,Math.max(w*.58,h*.49));
   q.addColorStop(0,'#15122a00');q.addColorStop(.65,'#100d224a');q.addColorStop(1,m.key==='passage'?'#100c216d':'#100c21aa');rect(f,0,0,w,h+28,q);
   const shade=f.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#120f1e70');shade.addColorStop(.18,'#15111d00');shade.addColorStop(.68,'#130d1b00');shade.addColorStop(1,m.key==='passage'?'#110e203b':'#110e2067');rect(f,0,0,w,h,shade);
   for(let o of m.items){
      if(o.key==='window')glow(f,o.x,84,84,'#ffdd8c20');
      if(o.key==='notebook')glow(f,o.x, o.y-23,33,'#ffb55315')
   }

   return {floor:c,lightmap}
 }
 // 輪郭に沿って床を切り出す。壁・窓の光だけを焼き込み、家具は独立したまま。
 function buildWing(m){
   const {w,h,key}=m,zones=m.zones||[[0,96,w,h]],c=create(w,h+28),g=c.getContext('2d');
   g.imageSmoothingEnabled=false;
   const box=(...a)=>rect(g,...a);
   const stone=['atrium','vest','upper','pantry','bridge','spine','studio','glass'].includes(key);
   const tile=images[key==='passage'?'boards':stone?'flagstone':'parquet'],brick=['pantry','spine','vest','arc'].includes(key);
   const top=zones[0],L=top[0],R=top[2];
   const inside=(x,y)=>zones.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b);
   const path=()=>{g.beginPath();for(const [l,t,r,b] of zones)g.rect(l,t,r-l,b-t)};
   box(0,0,w,h+28,'#040409');g.save();path();g.clip();
   for(let y=96;y<h;y+=tile.height)for(let x=1;x<w;x+=tile.width)g.drawImage(tile,x,y);
   box(0,96,w,h,m.tone+'5e');
   // 局所的な光と、離れた位置での暗さを分ける。
   box(0,96,w,h,stone?'#0b101848':'#140f1b2c');
   for(let j=0;j<3;j++){
     if(key==='parlor'&&j===0){g.globalAlpha=.59;g.drawImage(images.red,75,123,150,72);g.globalAlpha=1}
     if(key==='sick'&&j===0){g.globalAlpha=.6;g.drawImage(images.blue,99,131,139,67);g.globalAlpha=1}
   }
   const wallShadow=g.createLinearGradient(0,96,0,143);
   wallShadow.addColorStop(0,'#050717ad');wallShadow.addColorStop(1,'#05071700');box(0,96,w,48,wallShadow);
   for(const o of m.items){
     if(!['lily','mist','orangery'].includes(o.key))continue;
     if(o.id==='veil')continue;
     const isL=o.key==='lily',garden=o.key==='orangery';
     const tint=isL?'#76e1f3':garden?'#b7dfab':'#bfdffa';
     const panels=garden?8:3,pw=garden?25:15;
     const slant=garden?.28:isL?.18:key==='east'?-.6:-.41;
     glow(g,o.x+13,127,garden?149:96,tint+(isL?'38':'20'));
     g.save();g.globalCompositeOperation='screen';
     for(let j=0;j<121;j++){
       let alpha=Math.max(0,1-j/120);
       if(j%33>=30)continue;
       g.globalAlpha=alpha*(isL?.29:.17);
       for(let q=0;q<panels;q++){
         const a=(q-panels/2)*pw;
         box(o.x+a+j*slant-1+j*(q-panels/2)*.025,111+j,pw-2+Math.floor(j*.025),1,tint)
       }
     }
     g.restore()
   }
   // 床と同じ輪郭で陰影を引く。段差の先と袋小路の形も見分けられるようにする。
   for(let y=96;y<h;y++){
      for(let x=0;x<w;x++){
         if(!inside(x,y))continue;
         if(!inside(x-1,y)||!inside(x+1,y)){
            let side=!inside(x-1,y)?1:-1;
            for(let [a,b,tint] of [[0,27,'#06060e1c'],[0,16,'#0d071b33'],[0,10,'#0b091683'],[0,7,'#261f28'],[1,1,'#77615a'],[6,1,'#473639']])box(side===1?x+a:x-a-b+1,y,b,1,tint);
         }
         if(!inside(x,y+1)){
           box(x,y-13,1,14,'#10071330');box(x,y-6,1,7,'#08071960');box(x,y-3,1,1,'#715751');box(x,y-2,1,3,'#28191f')
         }
         if(y>96&&!inside(x,y-1)){
           box(x,y,1,16,'#0509134e');box(x,y,1,4,'#312731');box(x,y,1,1,'#766363')
         }
      }
   }
   if(key==='passage'){
     box(0,96,w,h,'#14101e50');
     glow(g,79,251,111,'#66513828')
   }
   if(key==='orangery27'){
      const {rand,line,dot}=WindowArt.pen(g);
      for(const [x,y,r,n] of [[65,117,40,45],[117,198,42,40],[97,157,16,7],[196,118,17,6]]){
        for(let j=0;j<n;j++){
          const a=rand()*6.28,l=r*(.52+.57*rand()),X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l*.51;
          line(X+1,Y+1,X+(j%6-1),Y+3,'#170d1770');
          line(X,Y,X+(j%6-2),Y+2,j%2?'#8d6f4185':'#967c5296');
          if(j%4===0)dot(X,Y,'#a4814396')
        }
      }
   }
   for(let o of m.solid){
     if(o.key==='stairs'||o.key==='lala27'||o.seat!=null)continue;
     let w=o.w;
     for(let n=0;n<3;n++){
       g.fillStyle='#05041241';g.beginPath();g.ellipse(o.x+2,o.y-o.d*.34,w+6-n*2,o.d*.59+6-n*2,0,0,Math.PI*2);g.fill()
     }
   }
   g.restore();
   // 正面の壁と曲がり角には同じ材料を使う。
   function facingWall(L,R,topY){
   g.save();g.translate(0,topY);g.beginPath();g.rect(L,0,R-L,98);g.clip();
   for(let x=L;x<R;x+=64)g.drawImage(images[brick?'passWall':'nightWall'],x,1);
   box(L,0,R-L,98,m.tone+'57');
   for(const [t,k,clr] of [[0,5,'#16151f'],[1,1,'#58464c'],[6,2,'#0c0918'],[9,1,'#49343d'],[95,3,'#170f18'],[95,1,'#755453']])box(L,t,R-L,k,clr);
   for(let x of [L,R-8]){
     box(x,0,8,98,'#201924');box(x+1,0,1,98,'#584347');box(x+6,1,1,96,'#43313a')
   }
   g.restore();
   }
   facingWall(L,R,0);
   if(key==='desk26'){
      facingWall(0,228,0);facingWall(228,314,72)
   }
   if(key==='spine')facingWall(0,L,171);
   if(key==='orangery27')facingWall(448,733,0);
   for(const o of m.items.filter(k=>k.exit)){
     const x=o.x,b=o.w;
     if(key==='passage')continue;
     if(o.key==='down'){g.drawImage(images.landing,x-23,h-22);continue}
     box(x-b,h-4,b*2,25,'#130f17');
     for(let i=0;i<4;i++){
       box(x-b,h-4+i*6,b*2,5,stone?'#39313c':'#442d2a');
       box(x-b,h-4+i*6,b*2,1,'#806554')
     }
     for(let a of [-1,1]){
       box(x+b*a-3,h-11,7,29,'#1d141d');box(x+b*a-3,h-12,7,9,'#603b2b');box(x+b*a-2,h-12,5,1,'#e0b27b')
     }
   }
   // 吹き抜けの奥の柵も足元の高さで人物と重ねる。通行判定と調べる範囲は変えない。
   const rails=[];
   function railing(l,r,y,draw){
      const left=l-8,top=y-40,panel=create(r-l+17,44);
      const b=panel.getContext('2d');b.translate(-left,-top);
      draw(b,l,r,y);
      rails.push({x:(l+r)/2,y,w:panel.width/2,left,top,panel})
   }
   if(key==='rose'||key==='desk26')Gallery29.build(g,images,m,railing);
   // 柔らかい色調の環境光
   const lightmap=create(w,h+28),a=lightmap.getContext('2d');
   let vertical=a.createLinearGradient(0,0,0,h+28);
   for(const [i,v] of [[0,'#05041395'],[.23,'#06071b0b'],[.62,'#1a172400'],[1,'#0c071652']])vertical.addColorStop(i,v);
   rect(a,0,0,w,h+28,vertical);
   if(w<W){
     let sh=a.createRadialGradient(w*.5,h*.49,w*.18,w*.5,h*.49,Math.hypot(w,h)*.56);
     sh.addColorStop(0,'#0a102000');sh.addColorStop(1,'#0804148b');rect(a,0,0,w,h+28,sh)
   }
   Attic43.room(g,images,m);
   if(key==='court'||key==='arch26')Passage31.room(g,images,m,a,railing);
   return {floor:c,lightmap,rails}
 }
 function spark(g,x,y,t){
   let k=1+Math.round(3*Math.pow(Math.max(0,Math.sin(t*3.1)),5));glow(g,x,y,11,'#ffd67555');
   rect(g,x,y-k-1,1,2*k+3,'#ffeab1');rect(g,x-k,y,k*2+1,1,'#ffffeb')
 }
 function nightLight(g,s,t,m,x,y){
   g.save();g.beginPath();
   for(const [l,a,r,b] of (m.zones||[[0,96,m.w,m.h]]))g.rect(l,a,r-l,b-a);
   const [L,,R]=m.zones?.[0]||[0,0,m.w];g.rect(L,0,R-L,96);
   g.clip();
   for(let o of m.items){
      if(o.key==='bracket'){
        const z=o.y-35;glow(g,o.x,z,73,'#ffad6335');glow(g,o.x,z,21+1.8*Math.sin(4*t+o.x),'#ffa34c49');
        for(let a of [-7,7]){rect(g,o.x+a,z-1,2,4,'#ffcb76');rect(g,o.x+a,z-2,1,4,'#fff2b5')}
      }
      if(o.key==='mist'||o.key==='lily'){
        if(o.id==='veil'){
          const k=Hallway.cover(s);if(k===1)continue;
          g.save();g.globalAlpha=1-k;
          glow(g,o.x,114,67,'#7ab0f530');
          for(let j=0;j<93;j++){
            if(j%27>24)continue;
            for(let dx of [-14,0])rect(g,o.x+dx-j*.18,103+j,12,1,'rgba(181,220,252,'+(.17*(1-j/93))+')')
          }
          g.restore()
        }
        const tint=o.key==='mist'?'#89c7ed':o.key==='lily'?'#66dfea':'#b1e19e';
        glow(g,o.x,74,89,tint+'20');
        for(let k=0;k<9;k++){
           let v=(k*13+Math.floor(t*4))%100;
           rect(g,o.x-20+(k*37%45)+Math.cos(k+t*.83)*4,78+v,1,1,'#ffedca61')
        }
      }
   }
   const a=s.kids[0]||s.cam;
   if(m.key==='passage'){
      let q=g.createRadialGradient(a.x,a.y-15,24,a.x,a.y-14,180);
      q.addColorStop(0,'#16102100');q.addColorStop(1,'#040412b6');rect(g,x,y,W,H,q);glow(g,a.x,a.y-13,71,'#efc69a29')
   }else if(m.w>W){
      const center=s.cam.x||a.x;
      let q=g.createRadialGradient(center,a.y-37,61,center,a.y-37,269);
      q.addColorStop(0,'#080a1c00');q.addColorStop(1,'#01051291');rect(g,x,y,W,H,q)
   }
   if(s.chase||s.fx?.kind==='turn46'||s.fx?.kind==='slam'){
      g.save();g.globalAlpha=s.fx?.kind==='slam'?s.fx.u:1;
      const radius=202+5*Math.sin(t*6),q=g.createRadialGradient(a.x-15,a.y-18,40,a.x-15,a.y-18,radius);
      q.addColorStop(0,'#160d1a00');q.addColorStop(.72,'#1b0c242c');q.addColorStop(1,'#090518ab');
      rect(g,x,y,W,H,q);g.restore()
   }
   if(m.key==='upper'&&s.dusk.safe&&!s.dusk.dawn27){
      glow(g,325,218,54+4*Math.sin(t*2),'#b6d9ff54');
      for(let v=0;v<22;v++)rect(g,315-v,195+v,20+v*2,1,'rgba(149,193,239,'+(v/110)+')')
   }
   g.restore()
 }
 // 燭台の付いた階段室。紫の壁に青白い光が差し込む。
 function litDoor(g,x,y,amount){
   if(!amount)return;
   const k=Math.sin(Math.min(1,amount)*Math.PI/2);
   glow(g,x,y+2,10+34*k,'#b6caef48');
   for(let j=0;j<36;j++){
     let w=Math.floor((2+j*.34)*k);
     rect(g,x-w,y+j,2*w,1,'rgba(183,205,251,'+((36-j)*.009)+')')
   }
 }
 // 三つの石と同じ意匠を額縁に置く。普通の片開き戸の向こうに踏み板が見える。
 function galleryDoor32(g,o,s){
    const u=s.fx?.kind==='door32'?s.fx.u:s.dusk.unlatched?1:0;
    const v=clamp((u-.42)/.245,0,1);
    const open=v*v*(3-2*v),L=o.x-23,T=o.y-82;
    g.save();g.translate(L,T);
    rect(g,-3,-3,52,87,'#110d18');g.drawImage(images.oakDoor,0,0);
    if(open>0){
       rect(g,5,9,36,71,'#0e0b14');
       for(let i=0;i<6;i++){
          const x=9-Math.floor(i*.65),y=42+6*i,w=46-x*2;
          rect(g,x,y,w,6,['#201721','#271a22','#312029','#39272a','#4d3030','#603a2d'][i]);
          rect(g,x,y,w,1,['#423034','#503436','#583d35','#744a38','#8d5d3f','#b0774d'][i]);
          rect(g,x+1,y+3,w-2,1,'#0f0b16')
       }
       const width=Math.max(2,Math.round(36*Math.cos(1.51*open))),x=41-width;
       g.drawImage(images.oakDoor,5,9,36,71,x,9,width,71);
       rect(g,x-1,9,1,71,'#9d6950');rect(g,x,9,width,71,'rgba(15,7,15,'+open*.55+')');
       rect(g,x-2,43,2,3,'#d3a157')
    }
    rect(g,-3,78,52,5,'#271924');rect(g,-3,78,52,1,'#986247');rect(g,-4,82,54,1,'#140c14');
    rect(g,-3,-9,52,17,'#180f17');rect(g,-2,-8,50,15,'#78402e');rect(g,-1,-7,48,13,'#241820');
    for(const [i,id] of ['luna','sun','star'].entries()){
      const x=7+i*16,on=s.dusk[id+'Set'];
      g.save();g.globalAlpha=on?1:.43;
      if(on)glow(g,x,0,12,'#ffd27755');
      ToyRoom.icon(g,id,x,-1,12);g.restore()
    }
    g.restore()
 }
 // 再会用の横向きポーズ。ふだんの歩行絵から顔・服・足をとり、肩から先だけを動かす。
 function together40(g,s){
    const [a,b]=s.kids,u=s.fx.u;
    if(!a||!b)return;
    const {box,line,dot}=WindowArt.pen(g);
    const R=Math.round,at=(l,h)=>{const v=clamp((u-l)/(h-l),0,1);return v*v*(3-2*v)};
    const x=R(a.x),y=R(a.y),X=R(b.x),Y=R(b.y);
    const offer=at(.03,.21),rise=at(.25,.54),land=at(.54,.67),release=at(.69,.88);
    const lean=at(.24,.46)-at(.68,.86),bow=at(.22,.44)-at(.71,.90);
    const dx=R(2*lean),dy=R(lean),tx=X-R(bow),ty=Y+R(4*bow);
    const fitted=u>=.65;
    // 髪や額の画素は持ち出さない。着用後と同じボタン・ひさし・縫い目を一行ずつ使う。
    const cap=WindowArt.tile(g,'cap50',14,9,p=>{
       const start=[16,14,13,10,9,9,12,18,20],end=[17,19,20,21,21,22,22,22,21];
       for(let j=0;j<9;j++){
          const w=end[j]-start[j]+1;
          p.drawImage(images.teru,32+start[j],36+j,w,1,start[j]-9,j,w,1)
       }
    });
    // 肩だけを寄せ、靴底は動かさない。照は窓台を下りてから自分で頭を下げる。
    function body(sheet,row,cx,cy,hx,hy){
       box(cx-8,cy-2,16,3,'#14120c63');box(cx-6,cy-3,12,5,'#19150e47');
       if(cx===hx&&cy===hy){
          g.drawImage(sheet,32,row,32,32,cx-16,cy-31,32,32);return
       }
       const shoulder=R((cx+hx)*.5);
       g.drawImage(sheet,32,row+22,32,10,cx-16,cy-9,32,10);
       g.drawImage(sheet,32,row+17,32,6,shoulder-16,cy-14-Math.max(0,cy-hy),32,6);
       g.drawImage(sheet,32,row,32,17,hx-16,hy-31,32,17)
    }
    body(fitted?images.teru:images.bareTeru,32,X,Y,tx,ty);
    // 手元の帽子を手前から持ち上げ、頭頂まで来てからそっと下ろす。
    const cx=R(x+4+4*offer+(tx-x-8)*at(.33,.57));
    const cy=R(y-11-3*offer+(ty-y-15)*rise+2*land);
    function held(){
       g.drawImage(cap,cx-7,cy);
       if(u<.55){
          box(cx-4,cy+7,6,1,'#30291e');box(cx+1,cy+8,4,1,'#2d251d');
          // 手元では窓の光がひさしの縁に乗る。
          box(cx-5,cy+4,4,1,'#768255');box(cx-2,cy+5,4,1,'#38402c');
          dot(cx+1,cy+2,'#778253');dot(cx,cy+3,'#65734a')
       }
    }
    if(u>.04&&u<.18)held();
    body(images.akari,64,x,y,x+dx,y-dy);
    if(u>=.18&&!fitted)held();
    if(u>.04&&u<.88){
       // 袖、ひじ、手首。元の下ろした腕は、スカートのひだで隠してから描く。
       box(x-1,y-11,3,1,'#53312a');box(x-1,y-10,3,3,'#974c46');
       box(x-1,y-10,1,3,'#84423b');box(x+1,y-10,1,3,'#ac5749');
       const ink='#43281f',skin='#f7c299',shadow='#d78d69';
       const sx=x+dx,sy=y-13-dy;
       const grip=1-release;
       const wristX=R(x+(cx-5-x+2*offer-3*rise)*grip);
       const wristY=R(y-9+(cy+5-y+9)*grip);
       const elbowX=R(.52*wristX+.48*sx+grip);
       const elbowY=R(.50*wristY+.50*sy+1.6*grip);
       function stroke(x0,y0,x1,y1,outer,col){
          const t=outer?1:0;
          for(let i=-t;i<=1+t;i++)for(let j=-t;j<=t;j++)line(x0+i,y0+j,x1+i,y1+j,col)
       }
       for(const outside of [true,false]){
          stroke(sx,sy,elbowX,elbowY,outside,outside?ink:skin);
          stroke(elbowX,elbowY,wristX,wristY,outside,outside?ink:skin);
       }
       dot(elbowX+1,elbowY+1,shadow);
       box(sx-1,sy-1,3,3,'#d9bca2');box(sx,sy-1,2,2,'#ffedd6');
       if(grip>.44){dot(sx+2,sy,'#f7e2c7');dot(sx+1,sy+1,'#aa7151')}
       box(wristX,wristY-1,2,2,skin);dot(wristX,wristY,shadow);dot(wristX+1,wristY-1,'#ffd2a5')
    }
 }
 // 足音に少し遅れて、光の中の床だけが翳る。玄関が閉じても鏡にはひとり残る。
 function threshold32(g,s){
    const u=s.fx.u,q=clamp((u-.665)/.071,0,1);
    const {box,fill,gradient,oval,line}=WindowArt.pen(g);
    const w=Math.round(20*(1-q)),x=176,y=241;
    if(w>0){
       g.save();g.beginPath();g.rect(0,99,352,143);g.clip();
       fill([x-w,y,x+w,y,232,108,177,108],gradient(x,240,x,109,['#ffdea8a4','#f6cf8d04']));
       fill([x-w,y,x-w+3,y,181,121,175,121],'#fee3af1b');
       g.restore()
    }
    box(154,241,44,2,'#1b1317');box(176-w,241,w*2,2,'#ffe7b4');
    if(u>.71){g.save();g.globalAlpha=.38*(1-clamp((u-.71)/.16,0,1));box(0,0,352,242,'#090711');g.restore()}
 }
 // 左の敷居から光が入り、扉の開いた先が子供部屋前の廊下に続く。
 function landing33(g,s){
   const {box,fill,line,gradient,halo,disc}=WindowArt.pen(g);
   const v=s.fx?.kind==='way33'?clamp((s.fx.u-.12)/.68,0,1):s.dusk?.dawn27?1:0;
   const u=v*v*(3-2*v),x=39+Math.round(53*Math.cos(u*1.57)),y=284-Math.round(21*Math.sin(u*1.57));
   box(40,282,53,25,'#130f17');
   if(u>0){
     g.save();g.globalAlpha=u;
     box(40,282,53,24,gradient(0,282,0,306,['#90603c','#583a2f','#21171f']));
     for(let a=44;a<93;a+=8)box(a,282,1,24,'#170f1948');
     box(40,282,53,1,'#f6c87e');box(40,285,53,1,'#381f1c');
     fill([x,282,92,282,125,185,111-65*u,185],gradient(0,185,0,282,['#f2a25700','#f29a502e','#fcc3739f']));
     halo(67,271,46,'#ffc47455');g.restore()
   }
   fill([39,284,x,y,x,y-17,39,267],'#4e3029','#170f19');
   for(let i=0;i<6;i++)line(39,268+i*3,x,y-16+i*3,i?'#2e1c23':'#c78b56');
   line(39,267,x,y-17,'#d09658');
   line(x,y-16,x,y,'#ac7644');line(x+1,y-16,x+1,y,'#2c1d1e');
   disc(x-3*(1-u),y-9,2,'#24141a');disc(x-3*(1-u),y-9,1,'#f8cb7a')
 }
 // 渡り廊下の窓。小さなガラスにも同じ１階の画を使い、格子と窓枠は残す。
 const panes45=[];
 function pane45(g,s){
   const lit=!!s.dusk.dawn27, k=lit?1:0;
   const v=lit?1:s.fx?.kind==='reveal45'?s.fx.u:0;
   if(!v)return;
   if(!panes45[k]){
     const c=create(W,H),q=c.getContext('2d');q.imageSmoothingEnabled=false;
     render(q,{...s,notice:0,fx:{kind:'return32',u:lit?.88:.21}},0);
     panes45[k]=c
   }
   g.save();
   g.globalAlpha=v;
   g.beginPath();g.rect(118,48,32,33);g.clip();
   g.drawImage(panes45[k],92,99,232,213,118,48,32,33);
   rect(g,118,48,32,33,lit?'#c7dcf121':'#8ebce536');
   for(const x of [119,129,141]){
     rect(g,x,48,1,33,'#222436ce');
     rect(g,x+1,48,1,33,'#b0d7ea2a')
   }
   rect(g,118,61,32,1,'#282431df');
   for(let j=0;j<33;j++)rect(g,143-j*.47,48+j,4,1,'#a9cbe714');
   g.restore();
   if(lit)glow(g,126,78,20,'#ffd99459')
 }
 // 窓際のローテーブル　片方の麦茶だけ少し多く残っている
 function tea46(g,img,x,y,linked){
   const c=WindowArt.tile(g,'tea46:'+linked,56,26,b=>{
     const {box,dot,line,rand}=WindowArt.pen(b);
     // 元の脚と天板の木目を残す
     b.drawImage(img,0,4,56,22,0,4,56,22);
     for(const i of [12,35])b.drawImage(img,22,4,9,9,i,4,9,9);
     for(let j=0;j<20;j++)box(4+rand()*40,6+rand()*6,1+rand()*7,1,j%3?'#4f26141a':'#ffc77d22');
     // グラスの底についた水の輪　指でなぞると一筋につながる
     for(const [i,j] of [[17,10],[37,9]]){
       box(i-4,j-2,9,5,'#52291d3c');
       for(const d of [-1,1]){
          box(i-3,j+2*d,7,1,'#5a291dbd');
          dot(i+4*d,j+1,'#532622');dot(i+4*d,j-1,'#744022');
          dot(i+5*d,j,'#4d271ed0')
       }
       box(i-3,j+1,3,1,'#e3af729c');dot(i+4,j,'#ffdc8e');
       dot(i-5,j+1,'#d9a774');box(i+1,j+1,2,1,'#e7bb7d')
     }
     if(linked){
        line(21,11,30,11,'#572e22');line(30,11,33,10,'#572e22');
        box(23,10,5,1,'#e5b479a8');dot(32,10,'#e5b479')
     }
     function glass(x,y,depth){
       box(x-4,y-1,9,3,'#381a1b99');box(x-3,y,4,1,'#af652e');
       box(x+2,y-1,5,2,'#32181750');dot(x+6,y,'#df8e4a')
       // 透けた木の色　飲み口　氷の浮いた琥珀色の液面
       box(x-3,y-9,7,9,'#372632');box(x-2,y-10,5,11,'#3a2630');
       box(x-2,y-9,5,8,'#9b8880');box(x-1,y-9,3,7,'#7e675a');
       box(x-2,y-10,5,1,'#685855');box(x-1,y-10,3,1,'#efe0be');
       dot(x-3,y-9,'#e3dbbb');dot(x+3,y-9,'#d3d1b6');
       box(x-2,y-8,5,1,'#b4aaa1');box(x-2,y-8,2,1,'#edead4');
       const top=y-depth;
       box(x-2,top,5,depth-1,'#853b18');box(x-1,top+1,3,depth-2,'#672516');
       box(x-1,top-1,3,1,'#ad5e27');box(x-2,top,5,1,'#df812a');
       box(x-2,top-1,2,1,'#f8daa0');dot(x-1,top,'#f4ba63');
       dot(x+1,top,'#ffb84e');dot(x+2,top-1,'#f1d8a0');
       box(x-3,y-8,1,7,'#868181');box(x+3,y-8,1,7,'#635758');
       box(x-3,y-7,1,2,'#fff2d8');dot(x-3,y-4,'#f7ac56');
       dot(x+3,y-6,'#e5d3b2');box(x+2,y-3,1,2,'#c77428');
       box(x-2,y-2,4,1,'#e8933d');box(x-2,y-1,5,1,'#aca498');
       box(x-1,y,3,1,'#87705b');dot(x-2,y-1,'#fff5dc');dot(x+2,y-1,'#ecd6b7')
     }
     glass(15,10,6);glass(39,10,4)
   });
   g.drawImage(c,x,y)
 }
 function render(g,s,t){
   if(s.fx?.kind==='return32'){
      // 通路そのものを再描画。見下ろすカット中にゲーム内の座標と履歴は変えない。
      const u=s.fx.u;
      s={...s,room:'passage',kids:[{id:0,x:57,y:321,alpha:0,dir:'down'}],
         dusk:{...s.dusk,crossed:false,dawn27:u>.62},cam:{x:72,y:179+75*clamp(u/.63,0,1)}}
   }

   
   const m=House.rooms[s.room];
   if(!cache.has(m.key))cache.set(m.key,build(m));
   const {floor,lightmap,rails}=cache.get(m.key);
   // 廊下を左へ戻るときも玄関ホールと同じ位置でカメラを止める。
   const left=m.key==='hall'?(House.rooms.foyer.w-W)/2:-9;
   const x=m.w<=W?Math.round((m.w-W)/2):Math.round(clamp(s.cam.x-W/2,left,m.w-W+9));
   // 帰り道は、画面下に隠れていた階段の下端まで入れる。
   const home=s.dusk?.dawn27;
   const y=m.key==='court'?(home?36:Math.round(clamp((s.cam.y-175)*.32,-7,36))):
      m.h+28<=H?Math.round((m.h+24-H)/2):Math.round(clamp(s.cam.y-H/2,home&&m.key==='passage'?70:-9,m.h-H+30));
   g.save();g.translate(-x,-y);rect(g,x,y,W,H,m.shadow?'#040409':'#08080c');g.drawImage(floor,0,0);
   // 鏡の階段を上りきると、背後の段が陰に溶けていく。
   if(m.key==='passage'&&!s.dusk?.crossed){
     const o=m.items.find(it=>it.to==='foyer');
     if(o){
       g.save();
       if(s.fx?.kind==='landing29')g.globalAlpha=1-clamp((s.fx.u-.54)/.44,0,1);
       if(s.fx?.kind==='return32'){
         const n=clamp((s.fx.u-.44)/.24,0,1),h=Math.round(44*n);
         if(h>0){
           g.drawImage(images.landing,0,44-h,46,h,o.x-23,o.y+22-h,46,h);
           rect(g,o.x-23,o.y+22-h,46,2,'#120d19')
         }
       }else g.drawImage(images.landing,o.x-23,o.y-22);
       g.restore()
     }
   }
   // 玄関前の土と草の続き。最後の人影が通ると、戸の外も見えなくなる。
   if(m.key==='foyer'&&s.dusk?.escaped27){
      const u=s.fx?.kind==='third32'?clamp((s.fx.u-.665)/.071,0,1):0;
      const half=Math.round((1-u)*20);
      if(half){
         const {box,line}=WindowArt.pen(g);
         g.save();g.beginPath();g.rect(176-half,243,2*half,26);g.clip();
         g.drawImage(images.grass,300,309,40,25,156,244,40,25);
         box(156,244,40,25,'#ead9774d');
         for(let i=0;i<3;i++){
            const y=243+i*4;
            box(156,y,40,4,'#735642');line(156,y,195,y,'#dec080');
            line(157,y+1,194,y+1,'#ad8958')
         }
         g.restore()
      }
   }
   if(m.key==='spine'){
      Afterlight.cross(g,images,s,t);
      const v=s.third48;
      if(v&&s.dusk.dawn27)thirdStep48(g,v)
   }

   if(m.key==='arch26'||m.key==='court')Passage31.under(g,s,t,m,x,y);
   if(m.key==='rose')Gallery29.under(g,s,t,m,images);
   if(m.key==='lantern27')landing33(g,s);
   if(s.after48&&m.key==='passage')Behind48.last(g,images,s,t);
   Moon26.under(g,images,s,t,m);
   Thresholds.under(g,images,s,t,m);
   let personStack=s.fx?.kind==='caught31'&&s.fx.u>.37||s.fx?.kind==='poison'||s.fx?.kind==='fifthMeal'?[]:[...s.kids];
   if(rails?.length)personStack.push(...rails);
   if(m.key==='arch26'&&s.trace31?.echo)personStack.push(s.trace31.echo);
   if(s.room==='foyer'&&s.found&&!s.dusk?.called)personStack.push({...House.meet,id:2,dir:'right',alpha:1});
   const floorY=o=>o.stair||o.flat||o.id==='mirror'&&s.fx?.kind==='climb29'?0:o.y;
   const sorted=m.items.filter(o=>!o.exit&&House.active(o,s)).concat(personStack).sort((a,b)=>floorY(a)-floorY(b));
   for(const o of sorted){
     if(Math.abs(o.x-(x+W/2))>W/2+Math.max(90,o.w||0)+10)continue;
     if(o.panel){g.drawImage(o.panel,o.left,o.top);continue}
     if(!o.key){
       if(o.reflection31){Passage31.figure(g,images,o);continue}
       if(o.id===0&&((s.fx?.kind==='oil27'&&s.fx.u>.49)||(s.fx?.kind==='pinch27'&&s.fx.u>.516)))continue;
       if(o.id===0&&s.fx?.kind==='maw27')continue;
       if(['lift43','reach43'].includes(s.fx?.kind)||s.fx?.kind==='try46'&&o.id===0)continue;
       if(o.id===0&&s.fx?.kind==='blackGlass27'&&s.fx.u>.385)continue;
       const held=m.key==='supper'&&s.dusk.pick!=null&&o.id===0;
       if(held&&o.dir==='up')SupperArt.hold(g,s,o);
       if((s.fx?.kind==='cap32')&&(o.id===0||o.id===1))continue;
       person(g,o.id===0&&s.dusk?.changed?{...o,noPin26:true}:o,o.id===1&&s.dusk.rescued&&!s.dusk.returned);
       if(held&&o.dir!=='up')SupperArt.hold(g,s,o);
       continue
     }
     if(m.key==='rose'&&o.to==='court'){galleryDoor32(g,o,s);continue}
     if(o.side||o.id==="wetPane"||o.id==="filmRack")continue;
     if(o.art){
        if(Behind48.prop(g,images,s,t,o))continue;
        if(Attic43.prop(g,images,s,t,o))continue;
        if(WinterGarden27.prop(g,images,s,t,o))continue;
        g.save();
        if(Passage31.object(g,s,t,o,images)){g.restore();continue}
        if(s.hitToy?.id===o.id&&t-s.hitToy.at<.32)g.translate(0,-Math.round(4*Math.sin(Math.PI*(t-s.hitToy.at)/.32)));
        for(const artist of [Gallery29,August28,Dawn27,Star26,Sun26,Moon26,Fourth26,WindowArt,Eclipse,Sunset,Afterlight]){
          if(artist.prop(g,images,s,t,o))break
        }
        g.restore();continue
     }
     if(m.key==='east'&&o.id==='portrait'&&s.dusk.callDone){Atelier.prop(g,images,s,t,o);continue}
     if(o.seat!=null){SupperArt.seat(g,images,s,t,o);continue}
     if(o.plate!=null)continue;
     if(o.id==='cap'){
       g.drawImage(images.cap,o.x-11,o.y-14);
       if(!s.dusk.cap)spark(g,o.x+5,o.y-8,t);
       continue
     }
     if(o.id==='floorKey'){SupperArt.key(g,images,s,t,o,spark);continue}
     if(o.id==='curtain26'){Hallway.curtain(g,images,s,t,o);continue}
     if(o.id==='veil'){
        if(!Behind48.peek(g,images,s,t,o))Hallway.side(g,images,s,t,o);
        continue
     }
     let key=House.look(m,s,o);
     const img=images[key],sx=o.x-Math.floor(img.width/2),sy=o.y-img.height-(o.lift||o.raise||0)+(o.flat?17:0);
     const seen=s.examined[m.key+'/'+o.id]||0;
     if(o.key==='stairs')rect(g,sx,0,img.width,sy,'#08070b');
     if(o.id==='coffee')tea46(g,img,sx,sy,seen>=2);
     else if(o.id==='menuCard')SupperArt.card(g,o.x,50,!!s.dusk.gone,s);
     else if(o.id==='uniform')NightDuty.draw(g,images,s,t,o);
     else if(o.key==='notebook'){Pocket.journal(g,o,t,s.cue?.id===o.id)}else if(m.shadow&&['shelf','sofa','pew','gram','chest','stool'].includes(o.key)){
       const ratio={shelf:.83,sofa:.79,pew:.72,gram:.74,chest:.79,stool:.78}[o.key];
       const w=Math.round(img.width*ratio),h=Math.round(img.height*ratio);
       g.drawImage(img,o.x-(w>>1),o.y-h,w,h);
     }else if(m.key==='arch26'&&o.x>=572){
        g.save();g.translate(sx+img.width,sy);g.scale(-1,1);g.drawImage(img,0,0);g.restore()
     }else g.drawImage(img,sx,sy);
     // 父の書斎だけ、散歩に出た五時半で止まった針。玄関は元の時計。
     if(o.id==='fatherClock'){
        rect(g,sx+17,sy+19,1,5,'#d6c3a6');
        rect(g,sx+18,sy+22,3,2,'#d5c6ac');
        rect(g,sx+17,sy+24,1,6,'#282033');
        rect(g,sx+18,sy+25,1,3,'#6d3126');
        rect(g,sx+17,sy+24,1,1,'#77482c')
     }
     if(o.id==='sick'&&s.fx?.kind==='follow'||o.id==='east'&&m.key==='upper')Hallway.door(g,images,s,t);
     
     if(m.shadow&&o.key==='oakDoor'){
        if(m.key==='orangery27')WinterGarden27.gate(g,s,t,o);
        if(m.key==='loft26'&&o.to==='watchRoom26')Attic43.latch(g,s,t,o);
        const state=s.fx?.kind;
        // 扉に小さな七宝のプレート。食堂はフォークとナイフ、応接間は肘掛け椅子。
        if(o.id==='supper'||o.id==='parlor'){
          const px=o.x-7,py=39;
          rect(g,px-1,py-1,16,15,'#1e1218');
          rect(g,px,py,14,13,'#ae8152');rect(g,px+1,py+1,12,11,'#36282b');
          const mark=o.id==='supper'?
            ['#.#.#...##','#.#.#..###','#####..###','.###...###','..#....###','..#.....##','..#.....##','..#.....##','..#.....##']:
            ['..######..','.########.','.########.','...####...','##.####.##','##......##','##########','.########.','.#......#.'];
          mark.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')rect(g,px+2+i,py+2+j,1,1,j>5?'#cea56a':'#ffe6a1')});
        }
        if(o.id==='pantry'||o.id==='three'){
          const k=o.id==='pantry'?s.dusk.unlocked:s.dusk.safe;
          // 小さな真鍮のプレート。上下に一つずつ、手前から読める短い印。
          rect(g,o.x-7,42,14,7,'#23191a');rect(g,o.x-6,43,12,5,'#cda565');
          const n=o.id==='three'?3:2;
          for(let i=0;i<n;i++)rect(g,o.x-(n-1)*2+4*i,44,1,3,'#402923');
          if(k||state==='unlock'&&s.fx.u>.48)litDoor(g,o.x,98,state==='unlock'?clamp((s.fx.u-.48)*2.1,0,1):1);
        }
     }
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
     if(m.key==='foyer'&&o.key==='window'&&(s.dusk.sill46||s.fx?.kind==='sill46')){
       const u=s.dusk.sill46?1:clamp((s.fx.u-.18)/.55,0,1);
       const x=o.x-6,y=o.y-16;
       g.save();g.globalAlpha=u;
       glow(g,o.x,o.y-11,23,'#ffdb8f66');
       rect(g,x-1,y+12,14,2,'#331c22');
       g.drawImage(Letters33.fold(g,true),x+Math.round((1-u)*3),y+Math.round(14*(1-u)**2),12,13);
       g.restore()
     }
     if(!m.shadow&&o.key==='wardrobe'&&!s.found&&!s.opened){
       g.drawImage(images.hem,o.x-6,o.y-15)
     }
     if(o.key==='mirror'&&key==='mirror'){
       if(o.id==='mirror31'){
          const q=s.trace31?.mirror;
          reflect(g,q?{...s,kids:[q],dusk:{}}:s,sx,sy,o,floor);
          continue
       }
       if(s.fx?.kind==='third32'){
          const u=s.fx.u;
          reflect(g,{...s,dusk:{...s.dusk,changed:false},kids:[]},sx,sy,o,floor);
          if(s.ending==='bad'){
             const phase=clamp((u-.07)/.18,0,1);
             g.save();g.globalAlpha=phase*.77;
             g.beginPath();g.rect(sx+9,sy+12,30,51);g.clip();
             Behind48.gesture(g,images,sx+24,sy+62-Math.round(3*phase),u<.24?0:u<.30?2:u<.35?3:u<.395||u>.48&&u<.53?10:9,true);
             g.restore()
          }
       }else reflect(g,s,sx,sy,o,floor);
       if(s.dusk?.open)drawMirrorDepth(g,images,s,t,o,sx,sy);
       else if(s.dusk?.called&&!s.dusk.escaped27)spark(g,o.x+5,o.y-21,t)
     }

     if(o.key==="floorlamp"&&seen%2)glow(g,o.x,o.y-43,68,"#ffcf7099");
     if(o.key==='lamp'&&!(seen%2))glow(g,o.x,o.y-42,63,'#ffce707e');
     // 自由帳の光は羽根ペンと同時に描く。
     if(o.key==='tv'&&seen%2){
       g.drawImage(snow[Math.floor(t*17)%snow.length],sx+30,sy+6);
       glow(g,o.x+5,o.y-39,31,'#c6e8ff22')
     }
     if(o.key==='gram'&&s.playingUntil>t){
       let h=Math.floor(t*10)%14;rect(g,o.x+5,o.y-55-h,1,6,'#ffeab8');rect(g,o.x+3,o.y-50-h,3,2,'#ffeab8')
     }
   }
   if(m.key==='supper'){
     const o=m.items.find(v=>v.id==='floorKey'),p=s.kids[0];
     // 落下中だけは家具より手前。着地後は床に置き、足元に隠れたときは脇に光を残す。
     if(s.fx?.kind==='turn')SupperArt.key(g,images,s,t,o,spark);
     else if(House.active(o,s)&&p.y>=o.y-8&&p.y<=o.y+22&&Math.abs(p.x-o.x)<=10)
       spark(g,o.x+(p.x>=o.x?-10:10),o.y-7,t)
   }
   if(s.room==='east'||s.room==='upper'||s.room==='vest'||s.room==='pantry')Hallway.floor(g,images,s,t);
   if(m.key==='lantern27')pane45(g,s);
   Attic43.finish(g,images,s,t,m);
   g.drawImage(lightmap,0,0);
   if(m.shadow&&m.key!=='arch26')nightLight(g,s,t,m,x,y);
   if(m.floor===2)WinterGarden27.over(g,images,s,t,m);
   if(m.key==='foyer'&&['sunken','climb29'].includes(s.fx?.kind)){
     const v=g.createRadialGradient(104,73,21,104,73,172);
     v.addColorStop(0,'#0a040700');v.addColorStop(.32,'#130b1a68');v.addColorStop(1,'#06050bf2');
     g.save();g.globalAlpha=s.fx.kind==='climb29'?s.fx.u:1-s.fx.u;rect(g,x,y,W,H,v);g.restore()
   }
   if(m.floor>=3)Afterlight.over(g,images,s,t,m,spark);
   if(!m.shadow)for(let i=0;i<11;i++){
      const px=(i*131+t*3)%m.w,py=(i*23+Math.cos(t*.6+i)*6)%m.h;
      if(py>38)rect(g,px,py,1,1,'#ffedb650')
   }
   if(m.floor>=3)for(const v of [Star26,Sun26,Moon26,Fourth26]){g.save();v.over(g,images,s,t,m,x,y);g.restore()}
   if(s.fx?.kind==='fifthMeal')SupperArt.fifth(g,images,s);
   if(s.fx?.kind==='poison')Venom.paint(g,images,s,t);
   if(m.key==='rose')Gallery29.over(g,s,t,m);
   g.save();August28.over(g,images,s,t,m,x,y);g.restore();
   g.save();Dawn27.over(g,images,s,t,m,x,y);g.restore();
   if(s.fx?.kind==='cap32')together40(g,s);
   if(s.fx?.kind==='third32')threshold32(g,s);
   if(s.fx?.kind==='return32'){
      const u=s.fx.u;
      if(u>.14&&u<.67){
         g.save();g.globalAlpha=.34*clamp((u-.14)/.13,0,1)*clamp((.67-u)/.21,0,1);
         const phase=clamp((u-.14)/.45,0,1),col=[0,1,2,1][Math.floor(phase*8)%4];
         const py=373-Math.round(phase*39);
         g.beginPath();g.rect(36,290,41,72);g.clip();
         const echo=WindowArt.tile(g,'echoReturn32'+col,32,32,c=>{
            c.drawImage(images.akari,32*col,96,32,32,0,0,32,32);
            c.globalCompositeOperation='source-in';rect(c,0,0,32,32,'#130e20');
            c.globalCompositeOperation='source-over'
         });
         g.drawImage(echo,42,py-27,29,29);g.restore()
      }
      rect(g,x,y,416,312,'rgba(4,3,8,'+Math.max(clamp(1-u/.16,0,1),clamp((u-.917)/.083,0,1))+')')
   }
   if(m.key==='arch26'||m.key==='court')Passage31.over(g,s,t,m,x,y);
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

   g.restore();return {x,y}
 }
 return render
}


// 三階の回廊。吹き抜けを囲む床と、その下の小さな窓。
const Gallery29=(()=>{
 const {pen,tile}=WindowArt,{sin,cos,round:R,PI}=Math;
 const ink='#0b0916',warm='#e5b980';
 const ease=(t,a,b)=>{const p=Math.min(1,Math.max(0,(t-a)/(b-a)));return p*p*(3-2*p)};
 function post(g,x,y,h,lit=false){
    const {box,line,dot,disc}=pen(g);
    for(let [k,c] of [[-2,ink],[-1,lit?'#b08053':'#705553'],[0,'#4a3331'],[1,'#211722'],[2,ink]]){
      box(x+k,y-h,1,h,c);if(k===-1)box(x+k,y-h+3,1,2,warm)
    }
    for(let v of [y-3,y-h+4]){box(x-3,v,7,3,ink);line(x-2,v+1,x+1,v+1,'#765340')}
    if(lit){disc(x,y-h-3,4,ink);disc(x,y-h-3,3,'#ae7442');disc(x+1,y-h-2,2,'#613328');dot(x-1,y-h-4,'#f8de95')}
 }
 function rail(g,l,r,y){
    const {box,line}=pen(g);
    for(let i=l;i<=r;i+=9)post(g,i,y,18,false);
    box(l-3,y-21,r-l+7,6,ink);box(l-2,y-20,r-l+5,3,'#633d30');
    line(l-2,y-20,r+2,y-20,'#ab815a');box(l-2,y-1,r-l+4,3,'#221623');
    for(let x=l;x<=r;x+=72)post(g,x,y+1,24,true)
 }
 function carpet(g){
   const {box,line,rand}=pen(g);
   g.save();g.beginPath();for(const [x,y,w,h] of [[46,143,53,186],[46,278,606,51],[589,159,62,182]])g.rect(x,y,w,h);g.clip();
   box(0,120,662,225,'#220e2055');
   box(47,143,51,150,'#432036');box(47,279,604,48,'#432036');box(590,159,60,182,'#432036');
   for(let [d,c] of [[0,'#160e1e'],[2,'#70433d'],[4,'#332033'],[6,'#a56f476f'],[7,'#a56f4744']]){
     line(46+d,146,46+d,327-d,c);line(97-d,146,97-d,279+d,c);
     line(46+d,327-d,590+d,327-d,c);line(97-d,279+d,650-d,279+d,c);
     line(590+d,327-d,590+d,341,c);line(650-d,159+d,650-d,341,c);line(590+d,159+d,590+d,279+d,c);
     line(590+d,159+d,650-d,159+d,c);line(46+d,143+d,97-d,143+d,c)
   }
   for(let j=0;j<10500;j++)box(rand()*652,139+rand()*204,1+rand()*3,1,j%2?'#c0835a1c':'#10061b31');
   for(const [x,y,W] of [[46,144,51],[590,160,60]])for(let j=x+1;j<x+W;j+=2)line(j,y,j,y+1+rand()*3,'#c7917287');
   g.restore()
 }
 function build(g,img,m,railing){
    const {rand,box,fill,edge,line,oval,disc,dot,gradient,halo}=pen(g);
    if(m.key==='desk26'){
        halo(147,112,107,'#655b493d');
        for(let j=0;j<193;j++){
           const x=155+rand()*92-46,y=124+rand()*89;
           if((x-154)**2+(y-160)**2<1890)line(x,y,x+rand()*4,y+rand()*3-1,j%3?'#b18d5d4e':'#13111e75')
        }
        for(let x of [226,310]){
          box(x-3,4,7,96,'#130e19');box(x-2,7,4,87,'#5a3f33');line(x-2,7,x-2,94,'#92684d')
        }
        return
    }
    carpet(g);
    // 吹き抜けの下の階だけが、ひと足先に夜になっている。
    g.save();g.beginPath();g.rect(146,204,289,61);g.rect(310,186,125,79);g.clip();
    box(146,182,290,91,gradient(0,199,0,270,['#060413','#10142c','#171b33','#030410']));
    for(let i=0;i<260;i++){
       let x=148+rand()*288,y=190+rand()*68;box(x,y,4+rand()*22,1,rand()>.5?'#adaad90d':'#0000182e')
    }
    for(let i=0;i<5;i++){
       const x=167+i*62;box(x-3,196,45,54,'#070718');
       for(let a=0;a<3;a++){let xx=x+13*a;
         box(xx,201,11,43,gradient(0,200,0,240,['#364773','#151b40','#1b2345']));
         for(let b of [213,228,235])line(xx,b,xx+10,b,'#09091c')
       }
       fill([x,249,x+34,249,x+9,269,x-16,269],'#4d578338');
       for(let j=0;j<19;j++)box(x+rand()*37,234-rand()*12,3,8,'#08091a6b')
    }
    g.restore();
    railing(149,310,202,(b,l,r,y)=>{
      rail(b,l,r,y);post(b,r,y-3,33,true)
    });
    railing(311,430,183,rail);
    for(let x of [145,434]){
        for(let y=196;y<267;y+=12)post(g,x,y,14);
        box(x-2,184,5,83,ink);box(x-1,185,2,80,'#876449')
    }
    for(let x of [332,409,441,497]){
      box(x-3,5,7,92,ink);box(x-2,6,5,88,'#443042');line(x-2,7,x-2,93,'#7a5850')
    }
    // 東に落ちる光。窓のない部屋へはすき間から届く。
    for(let j=0;j<75;j++)box(789-j,159-j*.21,1,28+j*.36,'rgba(255,174,68,'+(.19*(1-j/75))+')');
    for(let y of [142,204])post(g,780,y,17,true);
 }
 function prop(g,img,s,t,o){return o.id==='balcony29'}
 function under(g,s,t,m,images){
   const {edge,line,oval,box,halo,fill,dot,rand,gradient}=pen(g),d=s.dusk;
   const a=s.below30,p=s.kids[0];
   if(!d.star&&!d.spill31&&!(d.sunSet&&d.lunaSet)&&p.y>255&&p.x>=136&&p.x<=450){
      const xx=R(Math.min(418,Math.max(162,a?.x??p.x))),yy=259;
      const row=d.rail29?0:({left:1,right:2,down:0}[a?.dir]??0),col=row?[0,1,2,1][Math.floor((a.step||0)/6)%4]:1;
      g.save();g.imageSmoothingEnabled=false;
      g.globalAlpha=(d.rail29?.92:.69)*Math.min(1,(p.x-136)/25,(450-p.x)/25);
      g.drawImage(images.akari,col*32,row*32,32,32,xx-14,yy-28,28,28);
      if(!row&&d.rail29){
        box(xx-4,yy-18,3,3,'#271724');box(xx+2,yy-18,3,3,'#271724');
        box(xx-3,yy-17,1,1,'#dca35a');box(xx+3,yy-17,1,1,'#dca35a');
        line(xx-7,yy-22,xx-3,yy-20,'#ff543d')
      }
      g.restore()
   }
   rail(g,146,434,265);
   if(d.rail29&&d.star){line(282,245,289,248,'#b82628');line(282,244,289,247,'#eb603e');dot(282,244,'#fff599')}
   for(let x of [469,778]){
      if(x===469){halo(x,11,24,'#c6e8fd44');oval(x,12,6,6,'#a8d8ff');oval(x+3,10,6,6,'#231b29')}
      else {halo(x,111,27,'#f4a44755');oval(x,111,6,6,'#c1873b');line(x,111,x-3,107,ink);line(x,111,x+4,110,ink)}
   }
 }
 function over(g,s,t,m){
   if(m.key!=='rose')return;
   const {box,line,edge,disc,halo,fill,gradient,dot,oval}=pen(g),f=s.fx,d=s.dusk;
   if(d.star||d.spill31)return;
   // 西窓へ伸びる二色の光。階段の開放後は消える。
   for(let i=0;i<2;i++){
     const id=i?'sun':'luna';if(!d[id+'Set'])continue;
     const k=f?.kind==='inlay'&&f.piece===id?ease(f.u,0,.96):1;
     const x=i?578:539,y=i?37:65,X=i?250:150,c=i?'#ffc260':'#82d4ff';
     g.save();g.globalAlpha=(d.starReady?.28:.64)+.06*sin(t*1.3+i);
     g.beginPath();g.rect(x-(x-X+16)*k,0,550,124);g.clip();
     fill([x,y-2,x,y+2,X,52,X,28],gradient(x,0,X,0,[c+'48',c+'23',c+'2e',c+'60']));
     for(let j=0;j<23;j++){
       const v=(j*.382+t*.037)%1;
       dot(x+v*(X-x),y+(40-y)*v+sin(t+j*5)*7*v,c+'aa')
     }
     halo(X,38,34,c+'39');g.restore()
   }
 }
 return {build,prop,under,over}
})();

// ４階の東棟。庭を見ていた小窓と、子どもたちの服を縫った屋根裏。
const Attic43=(()=>{
 const {pen,tile}=WindowArt,{abs:A,round:R,floor:F,sin:S,cos:C}=Math;
 const ease=(u,a,b)=>{let f=Math.min(1,Math.max(0,(u-a)/(b-a)));return f*f*(3-2*f)};
 const darkWood='#150f1c',gold='#cd9051',cream='#ffe2a4';
 function room(g,img,m){
   const k=m.key;
   if(!['loft26','watchRoom26','lane26','porch25'].includes(k))return;
   const {dot,box,line,fill,edge,gradient,oval,halo,rand}=pen(g);
   g.save();
   if(k==='loft26'){
     // 透き間にわずかに外光の残る羽目板。斜めの方杖は両端の壁まで。
     box(5,4,365,92,gradient(0,2,0,96,['#170f1a','#35202b','#482931','#231723']));
     for(let x=6;x<367;x+=12){
       box(x,5,11,89,rand()>.43?'#cf773714':'#06010c1a');
       for(let j=0;j<9;j++)box(x+rand()*9,6+rand()*66,1,2+rand()*21,rand()>.6?'#e9b0800a':'#1d0c1d39');
       line(x,6,x,94,'#160f18');line(x+1,11,x+1,92,'#794033');
       for(let y of [21,83]){dot(x+5,y,'#21111b');dot(x+5,y+1,'#925939')}
     }
     for(const x of [41,138,317]){
       let y=x===41?15:21;
       box(x,y,1,x===138?37:21,gradient(0,y,0,y+36,['#e99e5a00','#ed9965b0','#b85d3505']));
       halo(x,y+14,24,'#ef9f4e26')
     }
     for(let y of [5,87]){
       box(4,y,367,10,darkWood);box(5,y+1,365,6,'#46252a');line(5,y+1,368,y+1,'#8c5335');
       line(6,y+4,368,y+4,'#361e25')
     }
     for(let x of [7,161,352]){
       box(x-2,3,19,94,'#130e1c93');box(x,5,13,91,darkWood);
       box(x+1,5,10,91,gradient(x,0,x+11,0,['#874736','#4f2a2a','#422028','#2b1920']));
       box(x+1,15,10,5,'#27181c');box(x+1,77,10,6,'#27181c');
       for(let i of [17,79])dot(x+6,i,'#c68a4a')
     }
     for(const [x,k] of [[19,1],[163,-1],[172,1],[352,-1]]){
        const X=x+k*72;
        fill([x,68,X,3,X-k*20,3,x,46],darkWood);
        fill([x,64,X-k*2,4,X-k*17,4,x,47],'#46212a');
        line(x,62,X-k*5,4,'#6e3d2e');line(x,56,X-k*12,4,'#351d22');
        for(let j of [7,55]){oval(x+k*j,56-j*.88,1,1,'#21131d');dot(x+k*j,55-j*.88,'#c6803e')}
     }
     // 使い込んだ木の床。
     g.save();g.beginPath();g.rect(5,97,365,95);g.rect(90,189,187,42);g.clip();
     for(let y=97;y<235;y+=9){
        box(0,y,375,9,'#190f1d');box(0,y+1,375,8,rand()>.51?'#34212b':'#38242e');box(0,y+1,375,1,'#5a3333');
        for(let x=(rand()*55);x<375;x+=75+F(rand()*47)){
          box(x,y+1,1,8,darkWood);dot(x-2,y+4,'#170d15');dot(x+3,y+4,'#20141e')
        }
        for(let j=0;j<69;j++)box(rand()*370,y+2+rand()*5,1+rand()*23,1,rand()>.61?'#f9b8840b':'#18101b43')
     }
     box(1,97,374,46,gradient(0,97,0,143,['#0a071382','#0a071300']));
     // 朝の細い光の筋。服を掛けた場所にだけ布敷き。
     for(const x of [41,138,317])fill([x-1,97,x+2,97,x-41,203,x-49,203],gradient(0,103,0,191,['#fbb05729','#df814500']));
     box(37,111,94,27,'#110f18a8');box(39,110,90,26,'#562235');box(41,111,86,24,'#975342');box(42,112,84,22,'#4e2131');
     for(const y of [113,131])for(let x=45;x<=122;x+=5)edge([x-1,y+1,x,y,x+1,y+1],'#b57450');
     for(let y=111;y<136;y+=3)for(let x of [36,129])box(x,y,3,1,'#a2644b');
     g.restore()
   }
   if(k==='watchRoom26'){
      // 裂けたカーテンを左右に束ねた朝の窓。
      box(78,8,139,4,darkWood);box(79,9,137,1,'#d39a5c');
      for(let side of [-1,1]){
        g.save();g.translate(147,0);g.scale(side,1);
        oval(69,10,3,3,'#d39852');dot(68,9,cream);
        fill([45,11,64,11,59,57,66,104,51,101,54,57,43,24],'#130f20aa');
        fill([39,11,61,11,57,57,63,99,48,96,52,57,40,23],'#472639',darkWood);
        for(let x of [42,47,51,57]){
           const h=53+(x-42)*.28;
           edge([x,12,h,58,x+6,96],'#804050');
           edge([x+1,13,h+1,59,x+7,96],'#28192b');
           line(x,10,x,13,'#b16c4f')
        }
        edge([51,55,58,53,58,56,51,58,51,55],'#c98e53');line(58,56,60,69,'#a77855');
        box(59,68,3,4,'#c49562');
        g.restore()
      }
      for(let x of [117,148]){
         fill([x,96,x+28,96,x-5,211,x-47,211],gradient(0,97,0,208,['#f6b96646','#f6b96600']))
      }
      halo(129,101,75,'#f9b87435')
   }
   if(k==='lane26'){
     // 第四の窓からは夕日の光が射さない。
     for(let x=494;x<638;x+=33)fill([x,224,x+16,224,x-8,330,x-31,330],gradient(0,228,0,312,['#09071932','#09071900']));
     fill([639,286,639,329,513,356,510,326],gradient(639,290,516,340,['#f6b16d53','#e68d4800']))
   }
   g.restore()
 }
 function prop(g,img,s,t,o){
   if(o.id==='ward26'){
       g.save();Fourth26.prop(g,img,s,t,o);g.restore();
        const {dot,line}=pen(g);
        for(const [x,y,c] of [[74,94,'#d4b461'],[82,95,'#d0574a'],[90,95,'#d8dabc']]){
           line(x-1,y-3,x,y,'#c9bb9a');dot(x,y,c)
        }
       return true
   }
   if(o.id!=='shoe26')return false;
   const {box,oval,dot,line,edge}=pen(g);
   g.save();g.translate(o.x,o.y);
   oval(0,-2,11,3,'#12081b67');oval(0,-4,9,4,'#0d061382');
   for(const side of [-1,1]){
      g.save();g.translate(4*side,side<0?-2:0);
      oval(0,-7,3,6,'#19151d');box(-3,-8,7,6,darkWood);
      oval(0,-3,3,2,darkWood);box(-2,-5,5,3,'#c1aa85');
      line(-2,-3,2,-3,'#ead5ac');box(-2,-10,5,6,'#375942');
      oval(0,-9,2,3,'#55734e');oval(0,-10,1,1,'#0e111b');
      line(-1,-8,1,-8,'#cfbc96');line(-1,-6,1,-6,'#e2d3ae');
      line(-2,-6,-2,-5,'#608260');line(2,-8,2,-5,'#263a32');
      dot(0,-7,'#c4bda3');dot(-1,-3,'#ffefcd');g.restore()
   }
   g.restore();return true
 }
 // 数字は秒。金具の滑りと、照の左手、掛け金の音の時刻を共有する。
 function bolt(s){
    if(s.dusk.high43||s.dusk.eastOpen)return 1;
    if(s.fx?.kind!=='lift43')return 0;
    const t=s.fx.u*6.5;
    return .14*(ease(t,3.39,3.5)-ease(t,3.55,3.61))+ease(t,3.65,3.99)
 }
 function latch(g,s,t,o){
    const {line,box,dot,halo,oval}=pen(g),q=bolt(s),x=R(q*8),y=65;
    if(q>.96){box(259,27,1,65,'#ecaf6b83');halo(259,y,16,'#ffcf7740')}
    box(261,56,6,7,'#462327');line(261,56,266,56,'#351a20');box(262,58,3,5,'#512829');
    box(252,y-3,27,8,'#100e19');
    box(257,y-2,22,5,'#52332a');box(258,y-1,19,3,'#231423');
    for(const j of [253,267,275]){
      box(j-1,y-4,6,10,darkWood);box(j,y-3,4,8,'#8d5635');
      line(j,y-3,j+3,y-3,'#e4aa6a');line(j,y+3,j+3,y+3,'#603020');
      dot(j+2,y+3,'#201720');dot(j+2,y-2,'#483020')
    }
    box(254+x,y-1,17,4,'#613522');box(254+x,y-1,17,2,'#c58c4b');box(255+x,y-1,15,1,'#ffe7a3');
    for(const j of [254,268,276]){
       box(j,y-2,2,6,'#8c5933');line(j,y-2,j+1,y-2,'#ffc983');box(j,y,2,2,'#bc8146')
    }
    oval(263+x,y+2,3,3,darkWood);oval(263+x,y+1,2,2,gold);dot(262+x,y,cream);
    if(q<.05)halo(263,y+1,8,'#ffde8466');
    if(s.fx?.kind==='lift43'){
       const j=s.fx.u*6.50-3.98;
       if(j>0&&j<1.26){
          // 錠が抜けた振動で受けから細かい埃が落ちる。
          g.save();
          for(let i=0;i<6;i++){
             const v=(j-i*.045)*1.12;
             if(v<=0||v>=1)continue;
             g.globalAlpha=.8*(1-v*v);
             dot(254+i%3+S(i*16+6*v)*(v*3),70+v*(12+(i*7)%15),'#e3b476')
          }
          g.restore()
       }
    }
 }
 function figure(g,p,x,y,dir,col=1){
    g.drawImage(p,col*32,dir*32,32,32,x-16,y-31,32,32)
 }
 // 屋根裏専用の背面ポーズ。普段の絵の髪・帽子・靴を使う。
 // 腰、膝、袖口は座る深さに合わせて描き、手とつかんでいる物を同じ座標に置く。
 function reach(g,img,s,t){
    const {oval,dot,line,box,edge,fill}=pen(g),f=s.fx;
    const u=f.u*(f.kind==='lift43'?6.50:1.64);
    const run=(a,b)=>ease(u,a,b),band=(a,b,c,d)=>run(a,b)-run(c,d);
    const ink='#36231d',dark='#28191c',flesh='#f3b482',lit='#ffd5ab',shade='#c07d5c';
    const shoeGreen='#4a6040',ivory='#fae2bd',shoeRed='#a8473c';
    const mix=(a,b,n)=>R(a+(b-a)*n);
    function keys(...list){
       let z=list[1];
       for(let j=2;j<list.length;j+=2)z+=(list[j+1]-list[j-1])*run(list[j-2],list[j]);
       return R(z)
    }
    function foot(x,y,side,green,turned,off=0){
       const c=green?shoeGreen:shoeRed;
       g.save();g.translate(x,y+off);g.scale(side,1);
       box(-2,-4,4,4,dark);
       box(-1,-4,2,1,ivory);
       box(-1,-3,2,1,c);box(-1,-2,2,1,'#ffebcd');
       if(turned){
         box(0,-3,4,3,ink);box(0,-3,2,1,c);box(0,-2,3,1,ivory);
         dot(0,-4,'#e2bf8b');dot(2,-3,ink);dot(1,-3,green?'#789463':'#bc624f')
       }
       g.restore()
    }
    function limb(x,y,cx,cy,ex,ey,lite=flesh,mid=shade){
      const a=[x,y,cx,cy,ex,ey];
      for(let dy=-1;dy<=1;dy++)for(let dx of [-1,0,1,2]){
        if(!dy&&(dx===0||dx===1))continue;
        edge([x+dx,y+dy,cx+dx,cy+dy,ex+dx,ey+dy],ink)
      }
      edge(a,mid);edge([x+1,y,cx+1,cy,ex+1,ey],lite);
      if(Math.abs(cx-ex)>Math.abs(cy-ey))line(cx,cy+1,ex,ey+1,mid)
    }
    function sleeve(x,y,d,yellow){
       box(x-2,y-1,4,3,ink);box(x-1,y-1,2,2,yellow?'#db8422':'#c49a7c');
       box(x-1,y,3,1,yellow?'#ffbf46':ivory);
       dot(x+(d<0?-1:0),y-1,yellow?'#ffd271':'#fff1d8')
    }
    function grasp(x,y,d){
       box(x-1,y-1,3,3,ink);box(x-1,y,3,1,flesh);box(x-1,y-1,2,1,lit);dot(x+d,y+1,shade)
    }
    function skirt(x,y,low,step){
       const end=y-6+R(2*low),waist=y-11+R(4*low),w=4+R(2*low);
       for(const d of [-1,1]){
         // 金具が動くときは右の足から踏み替える。
         const move=band(3.59,3.82,4.36,4.58),pivot=band(3.70,3.98,4.23,4.49);
         const stance=f.kind==='lift43'?(d===1?move:pivot):0;
         const xx=x+d*(2+R(low*2))+R((stance-pivot)*3),yy=y+Math.min(0,d>0?step:-step)-R(S(stance*Math.PI));
         box(xx-2,y-6,4,5,ink);box(xx-1,y-5,2,2,flesh);
         foot(xx,yy,d,false,low>.51)
       }
       fill([x-3,waist,x+3,waist,x+w+1,end-1,x+w-1,end,x-w+1,end,x-w-1,end-1],'#a24b47',ink);
       line(x-3,waist,x+3,waist,'#543026');
       line(x+1,waist+1,x+2,end-1,'#833933');line(x-2,waist+1,x-3,end-1,'#853932');
       line(x-1,end-1,x+1,end-1,'#be5b53');
       dot(x-w,end-1,'#843432');dot(x+w,end-1,'#d3745f');
       box(x-4,waist-4,8,4,ink);box(x-3,waist-4,6,4,'#eac8a5');
       line(x-2,waist-1,x+2,waist-1,ivory)
    }
    function hair(x,y,turn=3){
       g.drawImage(img.akari,32,turn*32,32,18,x-16,y-31,32,18)
    }
    function cap(x,y,r=3){
       g.drawImage(img.teru,32,r*32,32,18,x-16,y-31,32,18)
    }
    if(f.kind==='reach43'||f.kind==='try46'){
       const jump=f.kind==='try46',x=270,y=106;
       // 軽く膝を曲げる　空中では足が伸び　着地で少し沈む
       const bend=jump?band(.08,.29,.32,.48)+band(.78,.94,.99,1.32):0;
       const flight=jump?Math.max(0,1-((u-.658)/.214)**2):0;
       const k=jump?band(.28,.55,.72,1.11):band(.11,.60,.91,1.45);
       const toes=y-R(7*flight),py=toes-R(2*k)+R(3*bend);
       oval(x,y,8-R(2*flight),2,'#0e061672');
       if(!k&&!bend){figure(g,img.akari,x,y,3);return}
       skirt(x,toes,.62*bend,0);
       const tx=x-6-R(3*k),ty=py-9-R(15*k);
       box(x-3,py-13,6,3,ivory);
       limb(x-5,py-12,x-7-R(3*k),py-10-R(7*k),tx,ty);
       limb(x+4,py-12,x+5+R(3*flight),py-10,x+6+R(2*k+3*flight),py-9);
       sleeve(x+5,py-12,1,false);sleeve(x-5,py-12,-1,false);
       hair(x,py);grasp(tx,ty,-1);
       return
    }
    // しゃがむ→肩に手をついて乗る→いったん沈んでから立ち、扉へ半歩。
    const crouch=band(.49,1.05,1.85,2.52)+band(4.56,5.08,5.75,6.24);
    const settle=band(1.53,1.73,1.84,2.04)+band(5.48,5.64,5.72,5.89);
    const ride=band(1.05,1.64,5.1,5.69);
    const stretch=band(2.81,3.32,4.06,4.36);
    const slide=bolt(s);
    const ax=keys(0,275,.48,274,1,274,1.55,273,1.96,274,2.54,275,3.70,275,3.98,278,4.23,278,4.49,275);
    const ay=keys(0,115,.15,115,.69,107,2.39,107,2.94,104,4.23,104,4.72,108,5.82,108,6.32,115);
    const step=R(1.08*S((u-.15)*14)*band(.15,.25,.56,.69)+
                   S((u-5.82)*14)*band(5.82,5.96,6.17,6.32)+
                   band(2.41,2.55,2.69,2.84)-band(4.29,4.42,4.53,4.68));
    const lean=keys(0,0,.7,0,1.12,2,1.58,1,2.12,0,2.92,0,3.36,1,4.07,1,4.5,0,4.95,2,5.48,2,5.73,0);
    const headY=ay+R(6*crouch+settle)-R(stretch);
    // 照は足を一度に開かない。右足が先、左足が後。降りるときは逆。
    const right=band(1.18,1.526,5.17,5.598),left=band(1.336,1.701,5.038,5.444);
    const mount=band(.888,1.137,5.58,5.841);
    const rise=band(1.113,1.63,5.09,5.681);
    const bx0=keys(0,258,.26,258,.87,264,1.14,266,1.64,273,4.5,275,5.04,275,5.72,264,5.91,264,6.38,258);
    const by0=keys(0,111,.28,111,.954,115,1.05,116,1.26,112,5.32,113,5.7,116,5.8,115,6.4,111);
    const bx=mix(bx0,ax+R(2*slide*stretch),rise),by=mix(by0,headY-17+R(settle)-R(stretch),rise);
    const tx=bx+R((slide-1)*stretch),ty=by-R(stretch);
    const shadeFloor=(x,y,rx,alpha)=>{g.save();g.globalAlpha=alpha;oval(x,y,rx,2,'#0c061a8e');oval(x,y-1,rx-2,2,'#11061666');g.restore()};
    shadeFloor(ax,ay,8+R(2*ride),1);shadeFloor(bx0,by0,8,1-rise);
    const walking=(u>.26&&u<.885)||(u>5.86&&u<6.36);
    const normal=!mount;
    const boy=()=>figure(g,img.teru,bx,by,u<.25||u>=.66&&u<6.05?3:u<.66||u>6.286?2:1,walking?[0,1,2,1][F(u*9)%4]:1);
    const front=by0>ay||!normal;
    if(!front)boy();
    const ankles=[];
    for(let d of [-1,1]){
       const swing=d<0?left:right,boot=R(1.2*S(swing*Math.PI));
       const targetX=ax+(d<0?-9:9);
       const fx=mix(bx+d*2,targetX,swing)+d*boot;
       const fy=by+R(4*swing)-R(2.3*S(swing*Math.PI));
       ankles.push({d,fx,fy,swing})
    }
    if(u<.129||u>6.33)figure(g,img.akari,ax,ay,u<.129?1:3);
    else{
       skirt(ax,ay,crouch,step);
       for(const {d,fx,fy,swing} of ankles){
          const k=d<0?band(1.34,1.63,5.117,5.448):band(1.31,1.548,5.2,5.57);
          const hx=mix(ax+d*(5+R(crouch)),fx-d,k),hy=mix(headY-9,fy-5,k);
          const sy=headY-12;
          const elbowX=ax+d*(6+R(3.7*k)),elbowY=mix(sy+2,hy+5,k);
          limb(ax+(d===-1?-5:4),sy,elbowX,elbowY,hx,hy);
          sleeve(ax+5*d,sy,d,false)
       }
       hair(ax+lean,headY);
    }
    if(normal){if(front)boy();return}
    // 座ったときに膝と靴底が髪の両わきに見える。
    for(const {d,fx,fy,swing} of ankles){
       const kneeX=fx-d,kneeY=fy-7;
       if(swing>.045){
          limb(bx+d*2,by-6,kneeX,kneeY-1,fx,fy-3);
          for(let x=0;x<6;x++){
             const n=x/5,xx=mix(bx+d*2,kneeX,n),yy=mix(by-6,kneeY,n)-R(1.8*S(n*Math.PI));
             oval(xx,yy,2,2,ink)
          }
          for(let x=0;x<6;x++){
             const n=x/5,xx=mix(bx+d*2,kneeX,n),yy=mix(by-6,kneeY,n)-R(1.8*S(n*Math.PI));
             oval(xx,yy,1,1,n>.74?'#7f5a3b':'#a9855a')
          }
       }else{box(fx-2,fy-6,4,5,dark);box(fx-1,fy-5,2,2,flesh)}
       foot(fx,fy,d,true,swing>.48);
       if(swing>.81){
          // 明莉がすねの前に親指を回し、靴の下に袖が見える。
          const bandX=fx+d,bandY=fy-5;
          line(bandX+d,bandY-1,bandX+2*d,bandY+3,ink);
          line(bandX+2*d,bandY+3,ax+7*d,headY-10,ink);
          line(bandX+d,bandY+2,ax+7*d,headY-11,'#e8a674');
          line(bandX+d,bandY+1,ax+7*d,headY-12,lit);
          box(bandX-2,bandY-1,4,3,ink);box(bandX-1,bandY-1,3,2,flesh);
          dot(bandX-d,bandY-1,lit);dot(bandX+d,bandY+1,shade);
          line(ax+5*d,headY-12,ax+6*d,headY-11,ivory)
       }
    }
    // 衣服の境目を残す。帽子と頬は通常の歩行に使うドットのまま。
    box(bx-4,by-8,8,4,ink);box(bx-3,by-7,6,2,'#af8d5f');
    line(bx,by-6,bx,by-5,'#7b5d3c');
    fill([tx-3,ty-14,tx+3,ty-14,bx+4,by-8,bx-4,by-8],'#f9b33f',ink);
    line(bx-2,by-9,bx+2,by-9,'#ec9c37');
    line(tx,ty-12,bx+1,by-10,'#ffc861');
    for(const d of [-1,1]){
       const grip=d<0?stretch:0,sx=tx+4*d,sy=ty-12;
       const hold=d<0?left:band(.935,1.25,5.42,5.78);
       const ex=mix(sx+d, Math.min(sx+6,ax+d*7),hold);
       const ey=mix(sy+3, Math.max(sy-4,Math.min(sy+6,headY-25)),hold);
       const hx=mix(ex,263+R(8*slide),grip),hy=mix(ey,66,grip);
       const elbow=mix(sx+3*d,tx-9,grip),elbowY=mix(sy+2,ty-15,grip);
       limb(sx,sy,elbow,elbowY,hx,hy);sleeve(sx,sy,d,true);
       grasp(hx,hy,d)
    }
    cap(tx,ty);
    // 頭の左に手が回り込む瞬間にも、指先はつまみの表側に残る。
    if(u>=3.32&&u<=4.06){
       const x=263+R(slide*8);
       box(x-1,65,3,3,ink);box(x-1,65,2,2,lit);dot(x+1,66,flesh);dot(x-1,67,shade)
    }
 }
 function finish(g,img,s,t,m){
    if(m.key==='loft26'){
        if(['reach43','try46','lift43'].includes(s.fx?.kind))reach(g,img,s,t);
    }
    if(m.key==='watchRoom26'){
       const {dot,halo}=pen(g);
       halo(145,56,56,'#fff5b72b');
       for(let i=0;i<13;i++){
         const x=89+i*41%83+3*S(t*.6+i*2),y=74+(t*(3+i%3)+i*17)%108;
         dot(x,y,S(i+t*1.3)>.32?'#ffda8c89':'#ffdeb341')
       }
    }
    if(m.key==='porch25'){
       const {line,dot}=pen(g);
       for(let i=0;i<4;i++){
         const u=(t*.14+i*.26)%1,x=168+98*u+7*S(u*23+i),y=119+57*u+4*S(u*16+i);
         g.save();g.globalAlpha=S(u*Math.PI)*.65;
         line(x-1,y,x+2,y+2*C(u*26),'#de9453');dot(x,y-1,'#ffdda5');g.restore()
       }
    }
 }
 // 影はガラス面の内側だけ。映りこみも本人の向きに合わせる。
 function clearGlass(g,x){
    g.save();g.beginPath();g.rect(x-32,20,64,65);g.clip()
 }
 function bars(g,c){
    const {line,box}=pen(g);
    for(let y of [35,64]){box(c-32,y,64,3,'#2c181e');line(c-32,y+2,c+32,y+2,'#865043')}
    box(c-2,20,5,65,'#261722');line(c-2,20,c-2,85,'#794a37');line(c+2,20,c+2,85,'#835239');
    line(c+27,20,c+9,60,'#c5caf320');line(c+24,20,c+5,60,'#c5caf315');line(c-16,20,c-31,52,'#c5caf324');
    box(c-32,20,64,2,'#120c19aa');line(c-32,84,c+31,84,'#2b1522');g.restore()
 }
 function dark(g,img,s,t){
    if(A(s.cam.x-503)>273||(s.fx?.kind==='otherSide26'&&s.fx.u>.7699))return;
    const {box,gradient,line,halo}=pen(g),u=s.fx?.kind==='count43'?s.fx.u:-1;
    clearGlass(g,503);
    box(471,20,64,65,gradient(471,21,489,85,['#080919','#19182a','#43303b']));
    for(let i=0;i<5;i++){line(471,62+4*i,535,62+4*i,'#140d1b66');line(485+i*9,62,475+i*14,85,'#190e1e66')}
    halo(476,40,29,'#ef9c6938');
    if(u>.255&&u<.791){
       const z=ease(u,.268,.47),x=R(536-z*27),y=R(61+z*6);
       g.save();g.globalAlpha=z*.94;
       figure(g,img.sana,x,y,0,z<.98?[1,0,1,2][F(u*35)%4]:1);
       g.restore()
    }
    for(const a of s.kids){
      const d=A(a.y-109);
      if(A(a.x-503)>49||d>102)continue;
      g.save();g.globalAlpha=(.86-.63*ease(d,29,104))*(a.alpha??1);
      const r={up:0,down:3,right:2,left:1}[a.dir],step=a.go?[0,1,2,1][F(a.distance/7)%4]:1;
      figure(g,a.id===1?img.teru:img.akari,R(a.x),82-R(d*.18),r,step);g.restore()
    }
    box(471,20,64,65,'#1a214e39');
    if(u>.79&&u<.823)box(471,20,64,65,'#f0c8a543');
    bars(g,503)
 }
 function distant(g,img,s,t){
    const {box,line,halo,dot,gradient}=pen(g);
    clearGlass(g,377);
    box(345,20,64,65,gradient(345,20,354,84,['#110f1e','#44303a','#241d2f']));
    box(348,27,29,49,darkWood);box(349,28,26,48,'#24171f');
    for(let y=0;y<10;y++)for(let x=0;x<4;x++){
       const X=350+7*x+3*(y%2),Y=30+y*4;
       box(X,Y,6,3,(x+y)%3?'#70443e':'#50313c');line(X,Y,X+5,Y,'#865547')
    }
    box(374,27,3,49,'#39212b');
    for(let i=0;i<5;i++)line(345,74+i*3,410,74+i*3,'#1a101b99');
    halo(399,60,24,'#fbb37f49');
    const u=(t%2.49),hit=u<.72&&u%.24<.12;
    figure(g,img.bareTeru,392,78-(hit?1:0),0);
    if(hit){box(398,63,4,5,darkWood);box(399,63,2,4,'#f6bd99');dot(401,64,'#ffe3bc')}
    box(345,20,64,65,'#38305246');bars(g,377)
 }
 return {room,prop,latch,finish,dark,distant}
})();

// 東の連窓に残る、今朝より少し前の庭。遊びの絵は廊下と覗きこんだときで共通。
const Past43=(()=>{
 const {round:R,sin:S,cos:C,floor:F,PI,abs:A,max:M,min:N}=Math;
 const tau=2*PI,W=164,H=120,mid=90,cache=new WeakMap();
 const ease=(t,a,b)=>{const v=M(0,N(1,(t-a)/(b-a)));return v*v*(3-2*v)};
 const {pen}=WindowArt;
 function yard(g,img,rain){
   const {dot,line,box,halo,fill,rand,oval,gradient}=pen(g);
   g.drawImage(img.grass,230,345,W,H,0,0,W,H);
   function put(name,x,y){const k=img[name];g.drawImage(k,R(x-k.width/2),R(y-k.height))}
   // 館と同じ参道、青いあじさい。砂の上に落ちる梢の影。
   for(let i=0;i<91;i++){
     const x=rand()*180,y=rand()*116;
     if(y<35||y>93||x<40||x>134)oval(x,y,rand()*19+4,rand()*6+2,'#092b3a27')
   }
   for(let i=0;i<58;i++){
      let x=rand()*168,y=rand()*118;
      if(y<24||y>85||x<54||x>117){
        oval(x,y,2+rand()*4,1+rand()*1.8,'#f5ff9d1c');
        for(let j=0;j<9;j++)box(x+rand()*9-4,y+rand()*9-4,1+rand()*3,1,'#ffed8229')
      }
   }
   put('bush1',30,35);put('bush2',59,32);put('bush0',146,34);
   put('tree1',7,53);put('tree4',167,46);
   put('bush2',16,66);put('bush2',150,62);
   put('tree0',-20,177);put('tree2',181,190);
   put('bush1',24,133);put('bush2',134,143);
   for(let i=0;i<55;i++){
     let x=rand()*144+10,y=rand()*72+31;
     if(x>55&&x<124)continue;
     line(x,y,x-1,y-2,'#b6cf6260');dot(x-1,y-3,rand()<.6?'#f9eee9ad':'#f6b74caf')
   }
   if(rain){
     box(0,0,W,H,'#0e24428b');
     box(0,0,W,H,gradient(0,0,76,108,['#bedde533','#527caf47','#4e70ad30']));
     for(let j=0;j<4;j++){
       const x=[89,94,84,88][j],y=[74,79,83,90][j],w=[11,15,13,9][j];
       oval(x,y,w+1,5,'#31283c8b');oval(x,y,w,5,'#628194');
       oval(x-1,y,w-1,4,'#84a2b8')
     }
     for(let i=0;i<52;i++){
       let y=R(72+rand()*20),x=R(78+rand()*20);
       box(x,y,1+rand()*6,1,rand()>.5?'#d5efe972':'#22487163')
     }
     for(let y of [32,37,42,48,99,102,110])box(80+rand()*8,y,rand()*9,1,'#c4ecff76')
   }else{
     fill([47,0,67,0,112,120,87,120],'#fff7bc24');
     fill([70,0,79,0,126,120,114,120],'#ffedba1b');
     box(0,0,W,H,gradient(0,0,29,119,['#f0b2553d','#ffce5a12','#16415124']));
     halo(62,22,54,'#fff2ab5b')
   }
 }
 function actor(g,img,name,x,y,dir,col=1){
   g.drawImage(img[name],col*32,dir*32,32,32,R(x)-16,R(y)-31,32,32)
 }
 function skipping(g,img,t){
   const {line,box,oval,dot}=pen(g);
   const rad=t*tau/1.10,v=C(rad),depth=S(rad);
   const feet=76,centre=feet-12,hop=M(0,1-A(Math.atan2(depth,v))/1.58),height=R(11*hop*(2-hop));
   const left=mid-37,right=mid+37;
   const handY=R(centre+3*v),leftX=R(left+7+depth*2),rightX=R(right-7-depth*2);
   const rope=(shadow)=>{
     const y=shadow?feet+1:handY,arc=shadow?0:-6+20*v;
     let lx=leftX,ly=y;
     for(let i=1;i<=48;i++){
       const u=i/48,k=4*u*(1-u),x=R(leftX+(rightX-leftX)*u),z=R(y+k*(arc+depth*9));
       if(!shadow)line(lx,ly+1,x,z+1,'#673721');
       line(lx,ly,x,z,shadow?'#2a22283e':i%7<2?'#fbd899':'#ffeed3');lx=x;ly=z
     }
   };
   for(let x of [left,mid,right]){
     oval(x+2,feet+1,9,2,'#0a1b1a55');oval(x,feet,6,1,'#0d1b1688')
   }
   rope(true);
   if(depth<=0)rope(false);
   actor(g,img,'akari',left,feet,2);actor(g,img,'sana',right,feet,1);
   const n=height===0?1:S(.5*rad)>=0?0:2;
   actor(g,img,'teru',mid,feet-height,0,n);
   if(depth>0)rope(false);
   for(const [x,dx,h] of [[left,1,leftX],[right,-1,rightX]]){
     const elbowX=x+3*dx,elbowY=centre+2+R(v);
     for(let j of [0,1]){
       const c=j?'#f9bd88':'#442728';
       for(let a=-1+j;a<=2-j;a++)for(let b=-1+j;b<=2-j;b++){
         line(x+a,centre+b,elbowX+a,elbowY+b,c);
         line(elbowX+a,elbowY+b,h+a,handY+b,c)
       }
     }
     box(x-1,centre-2,3,x===left?4:2,x===left?'#ffebcf':'#f9bb90');
     box(h-1,handY-2,3,5,'#683332');box(h-1,handY-1,2,3,'#ffa655');box(h-1,handY,2,2,'#ffcc96');
     dot(h,handY-2,'#ffdf7e')
   }
   // ひなたを漂う綿毛。
   for(let i=0;i<22;i++){
      const x=(i*53+4*t)%W,y=(i*73+2*S(i*14+t*1.2)+t*.5)%H;
      box(x,y,i%7?1:2,1,i%2?'#fffbbe99':'#faffd05b')
   }
 }
 function umbrella(g,x,y,palette,lean){
    const {dot,line,box,fill,edge,oval}=pen(g);
    const [outline,dark,shade,lit,glint]=palette;
    g.save();g.translate(x+lean*2,y);
    box(-1,-13,2,4,outline);dot(-1,-13,glint);box(-1,-12,1,2,lit);
    const lip=[-17,1,-11,-1,-6,1,0,-1,6,1,11,-1,17,1];
    fill([-17,1,-16,-2,-13,-6,-8,-9,-3,-11,3,-11,8,-9,13,-6,16,-2,17,1],dark,outline);
    fill([-16,0,-13,-5,-7,-9,0,-10,-8,-5,-11,-1],shade);
    fill([-10,-1,-7,-6,0,-10,7,-6,10,-1,6,1,0,-1,-6,1],lit);
    fill([0,-10,7,-6,10,-1,6,1,3,-5],shade);
    edge([-16,1,-11,-1,-6,1,0,-1,6,1,11,-1,16,1],outline);
    edge([-13,-5,-8,-9,0,-10],glint);edge([-8,-3,-6,-6,-3,-8],glint);
    edge([-2,-7,-3,-5,-5,0],shade);
    for(let i=0;i<lip.length;i+=2)dot(lip[i],lip[i+1]+1,outline);
    dot(-10,-4,glint);dot(4,-6,glint);dot(-6,-3,glint);
    g.restore()
 }
 function rain(g,img,t){
   const {dot,line,box,oval,rand}=pen(g);
   const colors=[
    ['#381e31','#8a3046','#ce4a56','#f87568','#ffe1b0'],
    ['#352432','#985030','#dfa142','#ffd765','#fff7c7'],
    ['#1d2039','#344675','#527bb7','#92b8de','#e2f6ff']
   ];
   function ripple(x,y,u,scale){
      for(let i=0;i<16;i++){
        let rad=i*tau/16;
        if(i%3===0&&u>.4)continue;
        dot(x+scale*u*C(rad),y+u*scale*.38*S(rad),u<.5?'#d2effec9':'#bee9ff76')
      }
   }
   for(let i=0;i<13;i++)ripple(32+rand()*107,47+rand()*67,(t*1.63+rand())%1,4);
   const jump=(t+.26)%2.75,flight=ease(jump,.4,1.01),land=ease(jump,1.4,2.4),
      height=R(10*4*flight*(1-flight)),k=R((flight-land)*11);
   const kids=[['akari',mid-37,76,2],['sana',mid+36,76,1],['teru',mid,71+k,0]];
   for(const [id,x,y,dir] of kids){
      const kid=id==='teru',boyY=kid?height:0,Y=y-boyY,
        step=kid&&((jump>.4&&jump<1.01)||(jump>1.4&&jump<2.4))?[0,1,2,1][F(t*9)%4]:1;
      oval(x,y,10,2,'#091a2a62');
      if(kid){
        g.save();g.beginPath();g.rect(x-7,y+1,15,8);g.clip();
        g.translate(x,y+boyY+1);g.scale(1,-.52);g.globalAlpha=.36;
        actor(g,img,'teru',0,0,0,step);g.restore()
      }
      actor(g,img,id,x,Y,dir,step);
      const dx=dir===1?-1:1,cx=x+dx*5,cy=Y-28+R(S(t*3+x)*.78)-(kid?1:0);
      line(cx,Y-10,cx,cy,'#29313e');line(cx-1,Y-11,cx-1,cy,'#bcb7ad');
      line(cx,Y-10,cx-dx,Y-9,'#42213c');dot(cx-2*dx,Y-10,'#db9971');
      line(x,Y-11,cx,Y-12,'#45243b');line(x,Y-10,cx,Y-11,'#fbb186');line(x,Y-9,cx,Y-10,'#ffc690');
      box(cx-1,Y-12,2,3,'#f4c293');
      umbrella(g,x,cy,colors[kid?1:dir===1?2:0],dx)
   }
   if(jump>=.94&&jump<1.64){
      const w=(jump-.94)/.70;
      ripple(mid,82,w,19);
      for(const side of [-1,1])for(let j=0;j<9;j++){
        const p=w*(1+.05*j);
        if(p>=1)continue;
        const x=mid+side*(5+p*(8+j*1.55)),y=82+side*C(j)*2-(4+j%5*2)*4*p*(1-p)+3*p;
        line(x,y,x+side,y+(p>.5?1:-1),'#9cc5e0');dot(x,y,'#e2f7ff')
      }
   }
   for(let i=0;i<102;i++){
     const k=2+rand()*3,dy=(t*(72+rand()*47)+rand()*152)%125;
     const x=rand()*183-dy*.18;
     line(x,dy,x-.6,dy+k,i%4?'#b6daff38':'#b0d5ff73')
   }
   box(0,0,W,H,'#1d386723')
 }
 function wood(g,rainy){
    const {dot,rand,box,line,fill,gradient,halo}=pen(g);
    box(0,0,416,312,'#0b0912');g.clearRect(44,36,328,240);
    const glaze=g.createRadialGradient(219,163,58,218,158,198);
    for(const [p,c] of [[0,'#14173a00'],[.60,'#161a343a'],[.85,'#0c112859'],[1,'#06081dcf']])glaze.addColorStop(p,c);
    box(44,36,328,240,glaze);
    fill([52,198,114,36,140,36,81,240],'#c8ddee0f');
    fill([219,276,347,36,359,36,243,276],'#fbecd710');
    fill([267,276,372,65,372,70,272,276],'#fff2e914');
    for(let i=0;i<239;i++){
       const x=45+rand()*325,y=36+rand()*238;
       if(y>76&&y<215&&x>111&&x<314)continue;
       box(x,y,1+rand(),1,i%2?'#dae7e927':'#13213830');
       if(rainy&&i%7===0){
         box(x+1,y+1,1,rand()*7,'#adddfd68');dot(x,y+1,'#15203599');dot(x,y,'#ddfaff89')
       }
    }
    // 透けて見える細い桟。外側だけに反射光を入れる。
    for(const x of [30,180,366]){
       const w=x===180?8:21;
       box(x-3,29,w+8,253,'#170d174b');box(x,29,w,253,'#130d16');
       box(x+1,32,1,245,'#623835');box(x+w-2,32,1,243,'#864b36');
       box(x+w-4,31,1,244,'#362025');
       for(let j=0;j<15;j++)box(x+rand()*w,34+rand()*210,1,rand()*29,'#06091574')
    }
    for(let y of [83,235]){
      box(44,y-2,328,10,'#100a2037');box(44,y,328,6,'#190f1a');
      box(44,y,328,1,'#5c372f');box(44,y+4,328,1,'#382123')
    }
    for(let i of [0,1]){
      g.save();if(i){g.translate(416,0);g.scale(-1,1)}
      box(21,0,24,290,gradient(21,0,45,0,['#160f1e','#3d2125','#170f18','#24131a']));
      box(39,33,2,243,'#512828');box(44,36,2,239,'#110a14');box(46,36,1,239,'#a07054');
      g.restore()
    }
    box(14,7,388,29,gradient(0,7,0,36,['#090811','#211321','#3f2423','#120d19']));
    box(18,20,380,2,'#59312b');box(25,32,366,1,'#875242');
    box(28,36,360,4,'#1c121a99');
    for(let y of [275,283,300]){
       let x=y===275?32:15;
       box(x,y,416-2*x,13,'#110b13');box(x,y+1,416-2*x,2,'#623831');
       box(x+2,y+3,412-2*x,4,'#2d1c23');box(x+2,y+4,412-2*x,1,'#482329')
    }
    box(47,275,319,1,rainy?'#8d8b8b':'#b3845a');
    halo(201,273,81,rainy?'#6293bb21':'#f4a84124')
 }
 function prepare(g,img){
    const make=(w,h,draw)=>{
       const c=g.canvas.ownerDocument?g.canvas.ownerDocument.createElement('canvas'):new g.canvas.constructor(w,h);
       c.width=w;c.height=h;
       const a=c.getContext('2d');a.imageSmoothingEnabled=false;
       if(draw)draw(a);return c
    };
    return [false,true].map(wet=>{
       const bg=make(W,H,a=>yard(a,img,wet)),day=make(W,H),a=day.getContext('2d');
       let pane=null,last=-1;
       return {
         shot(t,small){
           const key=small?F(t*16):t*60;
           if(last!==key){
              last=key;
              a.drawImage(bg,0,0);
              if(wet)rain(a,img,t);else skipping(a,img,t)
           }
           return day
         },
         wood(){return pane??=make(416,312,b=>wood(b,wet))}
       }
    })
 }
 function views(g,img){
   if(!cache.has(img))cache.set(img,prepare(g,img));
   return cache.get(img)
 }
 function panes(g,img,s,t){
   const days=views(g,img);
   for(const [i,x] of [78,229].entries()){
     if(Math.abs(x-s.cam.x)>285)continue;
     g.save();g.beginPath();
     for(const a of [x-32,x+3])for(const [y,h] of [[20,15],[38,26],[67,17]])g.rect(a,y,a===x-32?30:29,h);
     g.clip();
     g.imageSmoothingEnabled=false;
     g.drawImage(days[i].shot(t,true),3,0,144,120,x-32,20,64,64);
     g.fillStyle=i?'#30213c32':'#41233827';g.fillRect(x-32,20,64,64);
     g.restore()
   }
 }
 function board(g,img,s,t){
   if(s.fx?.kind!=='past43')return false;
   const f=s.fx,day=views(g,img)[f.index?1:0];
   g.save();g.imageSmoothingEnabled=false;
   g.scale(g.canvas.width/416,g.canvas.height/312);
   g.drawImage(day.shot(f.u*5.5,false),44,36,328,240);g.drawImage(day.wood(),0,0);
   g.restore();return true
 }
 return {panes,board}
})();
