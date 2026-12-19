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
 // 姿見の原画（38×61）の内側。幅の違う上端と、脚の彫刻がせり出す下端。
 const silver=[[16,9,6,1],[14,10,10,1],[13,11,12,1],[12,12,14,1],
     [11,13,15,2],[11,15,16,31],[11,46,5,1],[22,46,5,1],[11,47,1,1]];
 function reflect(g,s,x,y,o){
   const p=s.kids[0],dx=p.x-o.x,dy=p.y-o.y;
   g.save();g.translate(x,y);g.beginPath();
   for(const r of silver)g.rect(...r);
   g.clip();
   // 向かいの板壁、腰板、板張りの床。縁には元絵の暗さを残す。
   const px=(x,y,w,h,c)=>rect(g,x,y,w,h,c);
   g.globalAlpha=.46;
   g.drawImage(images.panel,0,0,12,84,11,6,16,24);
   g.drawImage(images.boards,0,0,44,26,10,30,18,17);
   g.globalAlpha=1;
   px(11,9,16,38,'#45607b45');px(11,27,16,1,'#c69a6d66');
   px(11,29,16,1,'#241c27af');px(11,30,16,2,'#241c2744');
   if(Math.abs(dx)<28&&dy>0&&dy<85){
     const row={up:0,down:3,left:1,right:2}[p.dir];
     const col=p.go?[0,1,2,1][Math.floor(p.distance/7)%4]:1;
     const size=Math.round(30-dy*.083),cx=19+Math.round(dx*.82),base=46-Math.round(dy*.17);
     g.save();g.globalAlpha=.84;g.translate(cx,base);
     if(p.dir==='up'||p.dir==='down')g.scale(-1,1);
     g.drawImage(images.akari,col*32,row*32,32,32,-Math.round(size*.5),-size,size,size);
     g.restore()
   }
   for(let i=0;i<16;i++){
     px(11+i,24-i,1,3,'#d6edfa13');px(11+i,28-i,1,1,'#ecf3fe2c');
     px(11+i,46-i,1,4,'#cacfe30d')
   }
   px(11,9,1,38,'#17132380');px(26,9,1,38,'#17132390');
   px(12,14,1,31,'#dbeefa1b');px(14,11,6,1,'#fbf6dc2a');
   g.restore()
 }
 function build(m){
   const w=m.w,h=m.h,c=create(w,h+28),g=c.getContext('2d');g.imageSmoothingEnabled=false;
   const box=(...args)=>rect(g,...args),im=(key,x,y)=>g.drawImage(images[key],Math.round(x),Math.round(y));
   box(0,0,w,h+28,'#09080c');
   for(let y=96;y<h;y+=26)for(let x=-(y*73%156);x<w;x+=156)im('boards',x,y);
   box(0,96,w,h-96,'#21122551');
   for(let x=3;x<w;x+=12)im('panel',x,10);
   box(0,9,w,63,m.tone+'8c');
   for(let x=6;x<w-10;x+=82)im('column',x,4);
   for(let [y,ht,col] of [[0,9,'#21191c'],[5,1,'#957052'],[11,2,'#3d2821'],[70,2,'#452b27'],[72,1,'#a37b4a'],[94,4,'#2d1b18'],[95,1,'#75503b']])box(0,y,w,ht,col);
   const light=g.createLinearGradient(0,98,0,150);light.addColorStop(0,'#160e1cad');light.addColorStop(1,'#140c1400');box(0,98,w,52,light);
   if(m.rug==="runner"){
     for(let x=17;x<w-17;x+=251){const len=Math.min(w-x-17,251);g.drawImage(images.runner,2,0,len,30,x,134,len,37)}
   }else if(m.rug){
     const rug=images[m.rug],x=m.key==="playroom"?22:(w-rug.width)>>1,y={playroom:122,study:127,guest:126,music:119}[m.key];
     g.globalAlpha=.88;im(m.rug,x,y);g.globalAlpha=1;box(x,y,rug.width,rug.height,"#1c132539");
   }
   for(const o of m.items){
     if(o.key==='window'){
       glow(g,o.x,95,100,'#ffd27955');
       g.save();g.globalCompositeOperation='screen';
       for(let i=-2;i<2;i++)for(let j=0;j<6;j++){
         const yp=110+j*12,xp=o.x+i*11+5+j*8;
         g.fillStyle='rgba(255,200,105,'+(.215-j*.028)+')';
         g.beginPath();g.moveTo(xp,yp);g.lineTo(xp+9,yp);g.lineTo(xp+16,yp+10);g.lineTo(xp+7,yp+10);g.fill()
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
   box(ex-k,h-4,k*2,23,'#432e25');
   if(exit.key==='down'){
    for(let i=0;i<7;i++){box(ex-k,h+i*4-6,k*2,3,'rgb('+(134-i*16)+','+(80-i*10)+','+(53-i*6)+')')}
   }else for(let i=0;i<3;i++)box(ex-k,h+i*6-2,k*2,2,'#8d6548');
   for(let side of [-1,1]){
    let xx=ex+side*k-5;
    box(xx,h-15,10,30,'#23171a');box(xx+1,h-14,8,8,'#865537');box(xx+2,h-13,6,1,'#d3a375')
   }
   for(let n=0;n<4;n++)box(ex-6+n*2,h+2+n*2,12-4*n,2,'#f4d793');
   const lightmap=create(w,h+28),f=lightmap.getContext('2d');
   rect(f,0,0,w,h,m.tone+'1c');
   let q=f.createRadialGradient(w*.5,h*.48,55,w*.5,h*.5,w*.58);
   q.addColorStop(0,'#15122a00');q.addColorStop(.65,'#100d223f');q.addColorStop(1,'#100c21aa');rect(f,0,0,w,h+28,q);
   const shade=f.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#120f1e70');shade.addColorStop(.18,'#15111d00');shade.addColorStop(.65,'#130d1b00');shade.addColorStop(1,'#110e2059');rect(f,0,0,w,h,shade);
   for(let o of m.items){
      if(o.key==='window')glow(f,o.x+12,84,98,'#ffdd8c2b');
      if(o.key==='notebook')glow(f,o.x, o.y-23,33,'#ffb55315')
   }
   return {floor:c,lightmap}
 }
 function render(g,s,t){
   const m=House.rooms[s.room];
   if(!cache.has(m.key))cache.set(m.key,build(m));
   const {floor,lightmap}=cache.get(m.key);
   const x=m.w<=W?Math.round((m.w-W)/2):Math.round(clamp(s.cam.x-W/2,-9,m.w-W+9));
   const y=m.h+28<=H?Math.round((m.h+24-H)/2):Math.round(clamp(s.cam.y-H/2,-9,m.h-H+30));
   g.save();g.translate(-x,-y);rect(g,x,y,W,H,'#08080c');g.drawImage(floor,0,0);
   let personStack=[...s.kids];
   if(s.room==='foyer'&&s.found)personStack.push({...House.meet,id:2,dir:'right',alpha:1});
   const sorted=m.items.filter(o=>!o.exit).concat(personStack).sort((a,b)=>a.y-b.y);
   for(const o of sorted){
     if(o.x<x-90||o.x>x+W+90)continue;
     if(!o.key){person(g,o);continue}
     const key=House.look(m,s,o),img=images[key],sx=o.x-Math.floor(img.width/2),sy=o.y-img.height-(o.lift||0);
     const seen=s.examined[m.key+'/'+o.id]||0;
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
     if(o.key==='mirror')reflect(g,s,sx,sy,o);
     if(o.key==="floorlamp"&&seen%2)glow(g,o.x,o.y-43,68,"#ffcf7099");
     if(o.key==='lamp'&&!(seen%2))glow(g,o.x,o.y-42,63,'#ffce707e');
     if(o.key==='notebook'){
       glow(g,o.x-3,o.y-31,27,'#ffe1a33e');
       const pulse=(Math.sin(t*2.1)+1)*.5;
       g.globalAlpha=.55*pulse;rect(g,o.x+6,o.y-41,1,7,'#fff8ca');rect(g,o.x+4,o.y-38,5,1,'#fff8ca');g.globalAlpha=1
     }
     if(o.key==='tv'&&seen%2){
       g.drawImage(snow[Math.floor(t*17)%snow.length],sx+30,sy+6);
       glow(g,o.x+5,o.y-39,31,'#c6e8ff22')
     }
     if(o.key==='gram'&&s.playingUntil>t){
       let h=Math.floor(t*10)%14;rect(g,o.x+5,o.y-55-h,1,6,'#ffeab8');rect(g,o.x+3,o.y-50-h,3,2,'#ffeab8')
     }
   }
   if(m.key==="hall")g.drawImage(images.rail,m.w/2-103,m.h-26);
   g.drawImage(lightmap,0,0);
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
   g.restore();return {x,y}
 }
 return render
}
