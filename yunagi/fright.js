'use strict';
const Fright=(()=>{
 const sat=n=>Math.min(1,Math.max(0,n)),r=Math.round,sin=Math.sin;
 const E=(x,a=0,b=1)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(r(x),r(y),w,h)};
 function line(g,x1,y1,x2,y2,col,w=1){
   const n=Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1));
   for(let j=0;j<=n;j++)box(g,x1+(x2-x1)*j/n,y1+(y2-y1)*j/n,w,w,col)
 }
 function glow(g,x,y,rad,c){
   const v=g.createRadialGradient(x,y,1,x,y,rad);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');box(g,x-rad,y-rad,rad*2,rad*2,v)
 }
 function web(g,x,y,reach,tint=1){
   g.save();g.globalAlpha=sat(tint);
   for(let i=0;i<9;i++){
     const a=i*.69+.12,c=Math.cos(a),s=sin(a),l=reach*(.54+sin(i*35)*.35);
     let px=x,py=y;
     for(let j=1;j<=6;j++){
       const v=sin(j*23+i)*l*.043,xx=x+l*j*c/6+s*v,yy=y+l*j*s/6+c*v;
       line(g,px-1,py,xx-1,yy,'#08091ad4');line(g,px,py,xx,yy,j<3?'#f0e8df':'#d7d5ed98');
       if(j===4)line(g,xx,yy,xx+l*.18*(c+s),yy+l*.21*(s-c),'#ebdfed83');
       px=xx;py=yy
     }
   }
   g.restore()
 }
 // 銀が剥げた場所にだけ、最後に通った明莉が焼き付く。照の姿は残らない。
 // それぞれの鏡から出る体は、先頭の明莉が額の真下を通った位置で同期する。
 const step=d=>[0,1,2,1][Math.floor(Math.max(0,d)/7)%4];
 const anchor=n=>112+n*148;
 function phase(s,n){
   const f=s.fx,a=s.rush;
   if(!s.dusk.rescued||s.dusk.rowClear)return null;
   const p=s.kids[0],b=s.kids[1]||p;
   const lead=a?.type==='row'?a:f?.kind==='grab'&&f.row?f:null;
   const first=!n&&f?.kind==='otherSide',u=first?f.u:0;
   const x=anchor(n),y=lead?lead.y:154;
   const dx=lead?lead.x-x:-1008;
   // １枚目だけ足を止めて見せる。その後は弟が通るたびに新しい子が一人残る。
   const appear=E(p.x-x,12,38);
   const awake=n===0?(lead?1:E(u,.19,.23)):E(b.x-x,25,46);
   const ink=n===0?(lead?1:E(u,.399,.46)):E(b.x-x,41,54);
   const crack=n===0?(lead?1:E(u,.458,.61)):E(dx,-17,6);
   const exit=n===0?(lead?1:E(u,.61,.893)):E(dx,6,64);
   return {x,y,dx,appear,awake,ink,crack,exit}
 }
 function pane(g,img,s,t,o){
   const x=o.x,n=+o.id.slice(4),d=s.dusk,h=phase(s,n);
   const gone=d.rowClear||h&&h.exit>0;
   g.save();g.translate(x,0);
   const b=(...q)=>box(g,...q);
   for(const [w,y,h,col] of [[53,12,86,'#0f0b12'],[51,14,81,'#583335'],[49,15,79,'#b37752'],[48,16,77,'#382427'],[46,17,75,'#9b6141'],[45,18,73,'#2c1722']])b(-w,y,w*2,h,col);
   for(const j of [-1,1]){
     const xx=j*49;
     for(let i=0;i<7;i++){
       b(xx-3,16+i*12,6,6,'#29171b');b(xx-2,16+i*12,4,4,'#885139');
       b(xx-1,17+i*12,2,1,'#dfaf70');b(xx,20+i*12,1,5,'#bf8356')
     }
   }
   for(let i=-10;i<=10;i++){
     const y=11+r(Math.abs(i)*.55+1.5*sin(i*1.6));
     b(i*4-2,y,5,6,'#40242a');b(i*4-2,y,5,1,'#ba814f');b(i*4,y+2,1,3,'#be8d5e')
   }
   b(-55,92,110,4,'#2c151d');b(-54,92,108,1,'#ac7648');b(-49,96,98,1,'#6e3c35');
   g.save();g.beginPath();g.rect(-44,19,88,71);g.clip();
   let v=g.createLinearGradient(0,15,0,92);
   v.addColorStop(0,'#251e35');v.addColorStop(.6,'#645269');v.addColorStop(.63,'#403647');v.addColorStop(1,'#34273e');
   b(-44,19,88,71,gone?'#0a0710':v);
   for(const j of [-1,1]){
     b(j*34-3,17,6,49,'#19122755');b(j*34-1,21,1,43,'#a5928933')
   }
   if(!gone){
     b(-18,21,36,40,'#2b233a');b(-16,23,32,37,'#594657');b(-14,24,28,36,'#241b31');
     b(-12,26,24,12,'#392a3b');b(-12,41,24,17,'#342237');b(10,39,2,2,'#d9945a');
     glow(g,10,39,26,'#e99e6325');
     if(h&&h.appear>0){
        const turn=h.awake>.44,stained=h.ink>.5;
        g.save();g.globalAlpha=h.appear;
        const feet=r(69+13*h.ink);
        if(h.ink>0){
           b(-44,19,88,71,'rgba(44,4,21,'+(.35*h.ink)+')');
           glow(g,0,58,48,'#c72d3173');
        }
        b(-9,feet-1,18,3,'#070515a6');
        Beyond.double(g,img,0,feet,2,h.ink>.1&&h.ink<.9?2:1,turn,stained);
        g.restore()
     }
     for(const k of s.kids){
       const dx=r(k.x-x),dy=80-r((k.y-105)*.28);
       if(Math.abs(dx)>59)continue;
       const row={up:0,right:2,down:3,left:1}[k.dir],col=k.go?step(k.distance):1;
       g.drawImage(k.id?(d.returned?img.teru:img.bareTeru):img.akari,col*32,row*32,32,32,dx-16,dy-31,32,32)
     }
     if(h?.crack>0)web(g,0,61,75*h.crack,.87);
     for(let j=0;j<4;j++)line(g,-58+18*j,92,14+18*j,18,j===2?'#eddad220':'#e8d1bf11',j===2?4:2);
     const halo=g.createRadialGradient(2,54,12,2,54,56);
     halo.addColorStop(0,'#10102000');halo.addColorStop(1,'#130b23ac');b(-44,19,88,71,halo)
   }else{
     for(let i=0;i<20;i++){
       let j=7+i%5*.66,w=3+sin(i*7)*5;
       line(g,-44+5*i,19,-45+5*i,20+j*w*.42,'#88839277',2);
       line(g,-44+5*i,89,-40+5*i,87-Math.abs(w)*1.89,'#b7adb98f')
     }
   }
   // 玻璃の染みは一つずつ固定し、ノイズが動かないようにする。
   for(let i=0;i<84;i++){
      let dx=i*31%87-44,dy=19+(i*i*59+13*n)%71;
      if(Math.abs(dx)>34||dy<24||dy>83)b(dx,dy,i%3===0?2:1,1,i%4?'#be8e666f':'#322930')
   }
   g.restore();if(!gone)glow(g,3,88,58,'#cf786830');g.restore()
 }
 function prop(g,img,s,t,o){
   if(!o.id.startsWith('pane'))return false;
   pane(g,img,s,t,o);return true
 }
 function glassFall(g,x,u){
    if(u<=0||u>=1)return;
    g.save();g.globalAlpha=1-E(u,.6,1);
    for(let j=0;j<26;j++){
       const rx=sin(j*31),ry=sin(j*17);
       const px=x+rx*(8+u*31),py=61+u*u*(74+27*ry)-17*u*ry+ry*12;
       const col=j%2?'#a1a3cf':'#fedebc';
       line(g,px,py,px+3*rx,py+3*ry,'#42343f');
       line(g,px-1,py,px+3*rx,py+3*ry-1,col);
       if(j%3===0)box(g,px,py,2,2,'#fff4ed')
    }
    g.restore()
 }
 // 足元に影が届いてから、ガラスの断面を一歩ずつ越える。
 function cross(g,img,x,y,exit,t){
    glassFall(g,x,exit);
    const pos=E(exit,.05,.96);
    const yy=r(82+pos*(y-82));
    const xx=r(x+6*pos),z=E(exit,.04,.69);
    box(g,x+5-10*z,y-1,Math.ceil(20*z),2,'#1204139b');
    for(let i=0;i<6;i++)box(g,x-5+sin(7*i)*6,67+i*3,1,r(17*pos*(1-exit)),'#a01522');
    glow(g,xx,yy-13,24,'#a035502b');
    Beyond.double(g,img,xx,yy,exit>.91?2:0,step(64*pos),true,true)
 }
 function run(g,img,xx,yy,distance,index,looking){
    const frame=step(distance+index*6);
    box(g,xx-10,yy-1,19,3,'#11091077');box(g,xx-6,yy-2,13,3,'#1006157d');
    // ほんの少し床に残る赤い靴跡
    for(let j=0;j<3;j++){
       const xx0=xx-12*j-(distance%12),dy=yy+2*((j+Math.floor(distance/12))%2)-1;
       box(g,xx0,dy,3,1,j>1?'#56121ec4':'#8e1220ea')
    }
    g.save();
    for(let i=2;i>=1;i--){
       g.globalAlpha=i===2?.14:.32;
       Beyond.double(g,img,xx-i*4,yy,2,frame,looking,true)
    }
    g.restore();
    Beyond.double(g,img,xx,yy,2,frame,looking,true)
 }
 function pursuit(g,img,s,t,m,x,y){
    if(s.dusk.rowClear)return;
    const f=s.fx,opening=f?.kind==='otherSide',caught=f?.kind==='grab'&&f.row;
    const a=s.rush?.type==='row'?s.rush:caught?f:null;
    const p=s.kids[0];
    if(opening){
       const h=phase(s,0);
       if(h.exit>0)cross(g,img,h.x,154,h.exit,t);
       if(h.crack>0&&h.exit<1)glow(g,112,72,55,'#ff6e474b');
    }
    if(a){
       const u=caught?E(f.u,0,.174):0;
       const front=a.x+u*(p.x-a.x),foot=a.y+u*(p.y-a.y);
       const v=g.createLinearGradient(front-144,0,front+34,0);
       v.addColorStop(0,'#090615f7');v.addColorStop(.62,'#281229af');v.addColorStop(1,'#38112600');
       if(front+34>x)box(g,x,8,Math.ceil(front+34-x),192,v);
       const ranks=[];
       for(let n=1;n<6;n++){
          const h=phase(s,n);
          if(h.exit<=0)continue;
          const d=h.dx;
          const join=E(d,64,106+24*n);
          const spread=(n%2?1:-1)*(13+sin(d*.021+2*n)*6);
          // 複数の影が、一列に重ならないように列の後ろに付く。先頭より前には出さない。
          const target=front-16-18*n+3*sin(d*.025+n);
          const xx=Math.max(h.x+6,h.x+6+(target-h.x-6)*join);
          let yy=foot+spread*(.45+.55*join);
          if(Math.abs(xx-448)<38)yy=Math.max(yy,139);
          if(Math.abs(xx-685)<38)yy=Math.min(yy,166);
          yy=Math.max(112,Math.min(188,yy));
          if(h.exit<1){cross(g,img,h.x,yy,h.exit,t);continue}
          if(xx<x-24)continue;
          ranks.push({xx,yy,d:Math.max(0,xx-h.x),n,look:join<.53||sin(.027*d+n)>.95})
       }
       // 走り出すまではガラス越しと同じ顔をこちらへ向けたまま止まる。
       const waiting=front<=118.2;
       if(!waiting){
          ranks.push({xx:front,yy:foot,d:front-118,n:0,look:caught||sin((front-118)*.043)>.86});
       }
       ranks.sort((a,b)=>a.yy-b.yy);
       for(const {xx,yy,d,n,look} of ranks){
          if(!n)glow(g,xx,yy-13,35,'#ee3a3228');
          if(!n&&caught&&u>.92)Beyond.double(g,img,xx,yy,0,1,true,true);
          else run(g,img,xx,yy,d,n,look)
       }
       if(waiting){
         box(g,front-9,foot-1,19,3,'#0c0512a0');
         Beyond.double(g,img,front,foot,2,1,true,true)
       }
    }
    glow(g,949,96,63,'#fff1ae6a')
 }
 // 映っている子と実物が同じ位置に重なった瞬間、像の内側から膜が焼ける。
 // 光を通したフィルムが縮れつつ焼ける。端まで来る時刻だけを画素ごとに計算して使い回す。
 // 後からできる穴も同じ膜を破るので、先に黒くなった場所には新しい縁が出ない。
 const filmCache=new WeakMap();
 function stock(g,ox,oy){
    let old=filmCache.get(g.canvas);
    if(old&&old.x===ox&&old.y===oy)return old;
    const W=416,H=312,layer=g.canvas.ownerDocument?.createElement('canvas')??
      (typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,H):new g.canvas.constructor(W,H));
    layer.width=W;layer.height=H;
    const ctx=layer.getContext('2d'),data=ctx.createImageData(W,H),surface=new Float32Array(W*H);
    let seed=884;
    const between=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296-.5};
    for(let n=0;n<surface.length;n++)surface[n]=between()*2;
    for(const z of [4,13,43,74]){
       const w=Math.ceil(W/z)+1,h=Math.ceil(H/z)+1;
       const noise=Float32Array.from({length:w*h},()=>z*.63*between());
       for(let y=0;y<H;y++){
          const iy=Math.floor(y/z),ty=E((y-iy*z)/z);
          for(let x=0;x<W;x++){
             const ix=Math.floor(x/z),tx=(x-ix*z)/z,j=iy*w+ix;
             const top=noise[j]*(1-tx)+noise[j+1]*tx;
             const bot=noise[j+w]*(1-tx)+noise[j+w+1]*tx;
             surface[y*W+x]+=top+(bot-top)*ty
          }
       }
    }
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       const i=y*W+x,dx=x-ox,dy=y-oy;
       const D=Math.sqrt(dx*dx+dy*dy);
       const lx=dx>0?dx-135:dx+112,ly=dx>0?dy+59:dy-21;
       const L=Math.sqrt(lx*lx+ly*ly);
       const mx=dx>0?dx-49:dx+78,my=dx>0?dy-83:dy+91;
       const M=Math.sqrt(mx*mx+my*my);
       let d=Math.min(D,L*1.55+64,M*2+57);
       surface[i]=d+surface[i]*Math.min(1,d/46)*.8
    }
    old={x:ox,y:oy,layer,ctx,data,surface};filmCache.set(g.canvas,old);
    return old
 }
 function burned(g,img,s,t,f,x,y){
    const p=s.kids[0],u=f.u,cx=r(p.x),cy=r(p.y)-17;
    const layer=stock(g,cx-x,cy-y);
    if(u<.136)return;
    const flare=E(u,.137,.171)*(1-E(u,.175,.32));
    box(g,x,y,416,312,'rgba(190,92,40,'+(.31*flare)+')');
    glow(g,cx,cy,46+25*flare,'#ff801748');
    if(u<.235&&u>.159)Beyond.double(g,img,p.x,p.y,0,1,true,true);
    if(u<=.194)return;
    const fire=E(u,.194,.786)*480;
    const {surface,ctx,data}=layer,A=data.data;
    for(let i=0;i<surface.length;i++){
       let q=surface[i]-fire;
       const k=i<<2;
       if(q>14){A[k+3]=0;continue}
       if(q<0){A[k]=5;A[k+1]=3;A[k+2]=9}
       else if(q<1.3){A[k]=119;A[k+1]=29;A[k+2]=11}
       else if(q<3.3){A[k]=255;A[k+1]=212;A[k+2]=133}
       else if(q<6.0){A[k]=248;A[k+1]=123;A[k+2]=36}
       else{A[k]=207;A[k+1]=48;A[k+2]=9}
       A[k+3]=q<3.3?255:Math.pow((14-q)/11,2)*243;
    }
    ctx.putImageData(data,0,0);g.drawImage(layer.layer,x,y)
 }
 function over(g,img,s,t,m,x,y){
   const a=s.rush,f=s.fx;
   if(m.key==='row')pursuit(g,img,s,t,m,x,y);
   if(f?.kind==='filmOut')Negative.draw(g,img,s,t,159,88+E(f.u,.25,1)*14,'down','emerge',f.u);
   if(a?.type==='film'){
     g.save();
     g.globalAlpha=m.key==='projection'?1:E(a.time,.08,.39);
     Negative.draw(g,img,s,t,a.x,a.y,a.dir,'run',0);g.restore();
   }
   if(m.key==='dark'&&s.dusk.burnt){
     const k=f?.kind==='burn'?E(f.u,.42,.88):1;
     if(k>0){
       g.save();g.globalAlpha=k;g.translate(43,Math.round(159+17*k));g.rotate(-.23);
       box(g,-6,-4,14,11,'#190d1399');box(g,-7,-5,14,11,'#c69a80');box(g,-6,-4,12,8,'#4e2729');
       box(g,-3,-3,6,5,'#211420');box(g,-2,-2,4,3,'#ffedc9');box(g,-2,2,4,2,'#b97759');
       g.restore()
     }
   }
   if(f?.kind==='burn'){
      glow(g,198,64,168,'#ff1b1bb9');Negative.draw(g,img,s,t,39,177,'right','dissolve',f.u)
   }
   if(f?.kind==='grab'&&!f.row)Negative.draw(g,img,s,t,f.x,f.y,f.dir,'strike',f.u);
   if(f?.kind==='grab')burned(g,img,s,t,f,x,y);
 }
 return {prop,over}
})();
