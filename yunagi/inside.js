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
   if(key==='paddock27'){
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
   if(key==='spine')facingWall(0,L,171);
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
   // 柔らかい色調の環境光
   const lightmap=create(w,h+28),a=lightmap.getContext('2d');
   let vertical=a.createLinearGradient(0,0,0,h+28);
   for(const [i,v] of [[0,'#05041395'],[.23,'#06071b0b'],[.62,'#1a172400'],[1,'#0c071652']])vertical.addColorStop(i,v);
   rect(a,0,0,w,h+28,vertical);
   if(w<W){
     let sh=a.createRadialGradient(w*.5,h*.49,w*.18,w*.5,h*.49,Math.hypot(w,h)*.56);
     sh.addColorStop(0,'#0a102000');sh.addColorStop(1,'#0804148b');rect(a,0,0,w,h+28,sh)
   }
   return {floor:c,lightmap}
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
   if(s.chase||s.fx?.kind==='slam'){
      g.save();g.globalAlpha=s.chase?1:s.fx.u;
      const radius=202+5*Math.sin(t*6),q=g.createRadialGradient(a.x-15,a.y-18,40,a.x-15,a.y-18,radius);
      q.addColorStop(0,'#160d1a00');q.addColorStop(.72,'#1b0c242c');q.addColorStop(1,'#090518ab');
      rect(g,x,y,W,H,q);g.restore()
   }
   if(m.key==='upper'&&s.dusk.safe){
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
 function render(g,s,t){
   if(s.peekRoom)s={...s,room:'basin25',kids:[],cam:{x:120,y:133},peekRoom:false};
   const m=House.rooms[s.room];
   if(!cache.has(m.key))cache.set(m.key,build(m));
   const {floor,lightmap}=cache.get(m.key);
   // 廊下を左へ戻るときも玄関ホールと同じ位置でカメラを止める。
   const left=m.key==='hall'?(House.rooms.foyer.w-W)/2:-9;
   const x=m.w<=W?Math.round((m.w-W)/2):Math.round(clamp(s.cam.x-W/2,left,m.w-W+9));
   const y=m.h+28<=H?Math.round((m.h+24-H)/2):Math.round(clamp(s.cam.y-H/2,-9,m.h-H+30));
   g.save();g.translate(-x,-y);rect(g,x,y,W,H,m.shadow?'#040409':'#08080c');g.drawImage(floor,0,0);
   // 鏡を降りた直後に見えるのは、母屋の階段と同じ踏み板。戻る時は板張りの床だけになる。
   if(m.key==='passage'&&!s.dusk?.crossed){
     const o=m.items.find(it=>it.to==='foyer');
     if(o){
       const a=images.stairs;
       g.drawImage(a,0,a.height-29,a.width,29,o.x-23,o.y-7,46,29)
     }
   }
   if(m.key==='spine')Afterlight.cross(g,images,s,t);

   Thresholds.under(g,images,s,t,m);
   let personStack=s.fx?.kind==='poison'||['fifthMeal','crush26'].includes(s.fx?.kind)?[]:[...s.kids];
   if(s.room==='foyer'&&s.found&&!s.dusk?.called)personStack.push({...House.meet,id:2,dir:'right',alpha:1});
   const floorY=o=>o.stair||o.flat?0:o.y;
   const sorted=m.items.filter(o=>!o.exit&&House.active(o,s)).concat(personStack).sort((a,b)=>floorY(a)-floorY(b));
   for(const o of sorted){
     if(Math.abs(o.x-(x+W/2))>W/2+Math.max(90,o.w||0)+10)continue;
     if(!o.key){
       if(o.id===0&&((s.fx?.kind==='oil27'&&s.fx.u>.49)||(s.fx?.kind==='pinch27'&&s.fx.u>.516)))continue;
       if(o.id===0&&s.fx?.kind==='worm26'&&s.fx.u>=.34)continue;
       if(o.id===0&&s.fx?.kind==='maw27')continue;
       if(o.id===0&&s.fx?.kind==='blackGlass27'&&s.fx.u>.385)continue;
       const held=m.key==='supper'&&s.dusk.pick!=null&&o.id===0;
       if(held&&o.dir==='up')SupperArt.hold(g,s,o);
       person(g,o.id===0&&s.dusk?.changed?{...o,noPin26:true}:o,o.id===1&&s.dusk.rescued&&!s.dusk.returned);
       if(held&&o.dir!=='up')SupperArt.hold(g,s,o);
       continue
     }
     if(o.side||o.id==="wetPane"||o.id==="filmRack")continue;
     if(o.art){
        if(WinterGarden27.prop(g,images,s,t,o))continue;
        g.save();
        if(s.hitToy?.id===o.id&&t-s.hitToy.at<.32)g.translate(0,-Math.round(4*Math.sin(Math.PI*(t-s.hitToy.at)/.32)));
        for(const artist of [August28,Dawn27,Pearl27,Star26,Sun26,Moon26,Fourth26,WindowArt,Eclipse,Sunset,Afterlight]){
          if(artist.prop(g,images,s,t,o))break
        }
        g.restore();continue
     }
     if(m.key==='east'&&o.id==='portrait'&&s.dusk.callDone){Atelier.prop(g,images,s,t,{...o,id:'missingWoman'});continue}
     if(o.seat!=null){SupperArt.seat(g,images,s,t,o);continue}
     if(o.plate!=null)continue;
     if(o.id==='cap'){
       g.drawImage(images.cap,o.x-11,o.y-14);
       if(!s.dusk.cap)spark(g,o.x+5,o.y-8,t);
       continue
     }
     if(o.id==='floorKey'){SupperArt.key(g,images,s,t,o,spark);continue}
     if(o.id==='curtain26'){Hallway.curtain(g,images,s,t,o);continue}
     if(o.id==='veil'){Hallway.side(g,images,s,t,o);continue}
     let key=House.look(m,s,o);
     const img=images[key],sx=o.x-Math.floor(img.width/2),sy=o.y-img.height-(o.lift||o.raise||0)+(o.flat?17:0);
     const seen=s.examined[m.key+'/'+o.id]||0;
     if(o.key==='stairs')rect(g,sx,0,img.width,sy,'#08070b');
     if(o.id==='menuCard')SupperArt.card(g,o.x,50,!!s.dusk.gone,s);
     else if(o.id==='uniform')NightDuty.draw(g,images,s,t,o);
     else if(o.key==='notebook'){Pocket.journal(g,o,t,s.cue?.id===o.id)}else if(m.shadow&&['shelf','sofa','pew','gram','chest','stool'].includes(o.key)){
       const ratio={shelf:.83,sofa:.79,pew:.72,gram:.74,chest:.79,stool:.78}[o.key];
       const w=Math.round(img.width*ratio),h=Math.round(img.height*ratio);
       g.drawImage(img,o.x-(w>>1),o.y-h,w,h);
     }else g.drawImage(img,sx,sy);
     // 父の書斎だけ、散歩に出た五時半で止まった針。玄関は元の時計。
     if(o.id==='fatherClock'){
        rect(g,sx+17,sy+19,1,5,'#d6c3a6');
        rect(g,sx+18,sy+22,3,2,'#d5c6ac');
        rect(g,sx+17,sy+24,1,6,'#282033');
        rect(g,sx+18,sy+25,1,3,'#6d3126');
        rect(g,sx+17,sy+24,1,1,'#77482c')
     }
     if(o.id==='sick'&&s.fx?.kind==='follow')Hallway.door(g,images,s,t);
     
     if(m.shadow&&o.key==='oakDoor'){
        if(m.key==='orangery27'||m.key==='wheel27')WinterGarden27.gate(g,s,t,o);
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
     if(!m.shadow&&o.key==='wardrobe'&&!s.found&&!s.opened){
       g.drawImage(images.hem,o.x-6,o.y-15)
     }
     if(o.key==='mirror'&&key==='mirror'){
       reflect(g,s,sx,sy,o,floor);
       if(s.dusk?.open)drawMirrorDepth(g,images,s,t,o,sx,sy);
       else if(s.dusk?.called)spark(g,o.x+5,o.y-21,t)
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
   g.drawImage(lightmap,0,0);
   if(m.shadow)nightLight(g,s,t,m,x,y);
   if(m.floor===2)WinterGarden27.over(g,images,s,t,m);
   if(m.key==='foyer'&&s.fx?.kind==='sunken'){
     const v=g.createRadialGradient(104,73,21,104,73,172);
     v.addColorStop(0,'#0a040700');v.addColorStop(.32,'#130b1a68');v.addColorStop(1,'#06050bf2');
     g.save();g.globalAlpha=1-s.fx.u;rect(g,x,y,W,H,v);g.restore()
   }
   if(m.floor>=3)Afterlight.over(g,images,s,t,m,spark);
   if(!m.shadow)for(let i=0;i<11;i++){
      const px=(i*131+t*3)%m.w,py=(i*23+Math.cos(t*.6+i)*6)%m.h;
      if(py>38)rect(g,px,py,1,1,'#ffedb650')
   }
   if(m.floor>=3)for(const v of [Pearl27,Star26,Sun26,Moon26,Fourth26]){g.save();v.over(g,images,s,t,m,x,y);g.restore()}
   g.save();Worm26.over(g,images,s,t,m,x,y);g.restore();g.save();Peril26.over(g,images,s,t,m,x,y);g.restore();
   if(s.fx?.kind==='fifthMeal')SupperArt.fifth(g,images,s);
   if(s.fx?.kind==='poison')Venom.paint(g,images,s,t);
   g.save();August28.over(g,images,s,t,m,x,y);g.restore();
   g.save();Dawn27.over(g,images,s,t,m,x,y);g.restore();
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
