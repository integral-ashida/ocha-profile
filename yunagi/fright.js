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
 // 銀引きの鏡にだけ、最初は廊下にいない子が一人増える。
 function shadow(g,x,y,color,sc=1){
   const a=(dx,dy,w,h)=>box(g,x+dx*sc,y+dy*sc,Math.round(w*sc),Math.round(h*sc),color);
   a(-4,-30,8,2);a(-6,-29,12,3);a(-7,-27,14,10);a(-6,-17,12,2);
   a(-4,-15,8,6);a(-5,-10,10,4);a(-6,-9,12,3);
   a(-4,-6,3,6);a(1,-6,3,6)
 }
 function hand(g,x,y,q=1,col='#37202a',grip=0){
   const ink=(u,v,w,h,c=col)=>box(g,x+u*q,y+v*q,Math.max(1,r(w*q)),Math.max(1,r(h*q)),c);
   ink(-3,-4,7,7);ink(-2,3,5,3);ink(-5,-2,2,3);ink(-6,-4,2,3);
   ink(-7,-5,2,2);
   for(const [a,b,i] of [[-3,-11,-1],[-1,-13,0],[1,-12,1],[3,-9,2]]){
     let z=b+4*grip;ink(a,z+2,1,Math.max(1,-z-5));ink(a+i*.5,z,1,3)
   }
   ink(-1,-2,3,1,'#b8989263');ink(1,0,1,2,'#eacfbd2f')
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
 function pane(g,img,s,t,o){
   const x=o.x,n=+o.id.slice(4),d=s.dusk,a=s.rush,f=s.fx;
   const opening=f?.kind==='otherSide',k=opening?E(f.u,.58,.86):0;
   const last=f?.kind==='grab'&&f.row;
   const gone=d.rowClear||(a?.type==='row'&&a.x>x-5)||last&&(f.x>x-25);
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
     for(const k of s.kids){
       const dx=r(k.x-x),dy=80-r((k.y-105)*.28);
       if(Math.abs(dx)>59)continue;
       const row={up:0,right:2,down:3,left:1}[k.dir],col=k.go?[0,1,2,1][Math.floor(k.distance/7)%4]:1;
       g.drawImage(k.id?(d.returned?img.teru:img.bareTeru):img.akari,col*32,row*32,32,32,dx-16,dy-31,32,32)
     }
     if(d.rescued&&n===0&&s.kids[0].x>139){
       const u=opening?E(f.u,0,.55):0;
       shadow(g,-6,71,'#160f20',1+u*.37);b(-10,49-8*u,2,1,'#c7b89d');b(-4,49-8*u,2,1,'#c7b89d');
       if(opening&&f.u>.45){
          hand(g,13,54,1.56,'#2c101f',.2);
          if(k>0)web(g,14,49,65*k)
       }
     }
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
 // 伸びる腕は床の上で先に影が見え、鏡の縁から順に実体を持つ。
 function grasp(g,x,y,x2,y2,dir,colour,t,sz=1){
    let mx=(x+x2)/2+sin(t*4)*6,my=(y+y2)*.5+sin(t*6)*12-15;
    for(let [sw,col] of [[8,'#0a0712'],[5,colour],[2,'#805667']]){
      const w=r(sw*sz);
      line(g,x-w*.5,y,mx-w*.5,my,col,w);
      line(g,mx-w*.5,my,x2-w*.5,y2,col,w)
    }
    for(let i=-2;i<=2;i++){
      const xx=x2+dir*(9+3*sin(i*4+1)),yy=y2+i*3.5;
      line(g,x2-2,y2,xx,yy,'#100913',3);line(g,x2-1,y2,xx,yy,'#a77674');
      line(g,xx,yy,xx+dir*5,yy+1.85*sin(t*8+i),'#c6a19a')
    }
 }
 function flood(g,t,q,y,x0){
    const grad=g.createLinearGradient(q-170,0,q+22,0);
    grad.addColorStop(0,'#030107');grad.addColorStop(.68,'#0b030feb');grad.addColorStop(1,'#13038900');
    box(g,x0,12,q+22-x0,178,grad);
    for(let i=0;i<7;i++){
       const yy=58+17*i;
       let w=32+sin(i*53+2*t)*15;
       line(g,q-73,yy,q-w,yy+18*sin(t+i),'#000008be',12);
       grasp(g,q-78,yy,q-w,y+sin(t*6+i)*27,1,'#281526',t+i,1.15)
    }
    for(let i=0;i<29;i++){
       const xx=q+((i*157-185*t)%98+98)%98-65,yy=98+(29*i+18*t)%88;
       const c=i%2?'#ddd7f795':'#a7475fbd';
       line(g,xx-4,yy+2,xx,yy,c);if(i%3===0)line(g,xx,yy,xx-2,yy+4,'#f7c9cd')
    }
 }
 function windowClaw(g,t,u){
   let k=E(u,.21,.29)*(1-E(u,.71,.84));
   g.save();g.globalAlpha=k;
   hand(g,51,53,1.22,'#23111ddc',E(u,.35,.54));
   if(u>.46)hand(g,66,46,1.15,'#291323d9',0);
   if(u>.5)web(g,53,52,26,.67);g.restore()
 }
 function string(g,img,s,t,f){
   const u=f?.kind==='string'?f.u:0;
   if(s.dusk.seen['sick/drawer']%2){
      line(g,123,113,125+sin(t*3)*(u?3:1),131-6*E(u,.07,.24),'#3e1019',2);
      line(g,123,113,125+sin(t*3)*(u?3:1),131-6*E(u,.07,.24),'#dc4f38');
      box(g,123,130-6*E(u,.07,.24),4,3,'#e29446')
   }
   if(!u)return;
   const p=s.kids[0],k=E(u,.70,.89);
   box(g,0,5,268,229,'rgba(3,1,14,'+(.67*E(u,.15,.78))+')');
   if(u>.32){
      let w=29*E(u,.32,.72);
      box(g,53-w/2,146,w,9,'#0e0a12');
      box(g,50,149,2,1,'#fcce80');box(g,56,149,2,1,'#fcce80');
      if(u>.51){
         const xx=79+(p.x-79)*k, yy=161+(p.y-164)*k;
         grasp(g,55,149,xx,yy,1,'#4a3036',t);
         if(k>.32)Hunter.run(g,xx-11,yy+6,131*k,t,1)
      }
   }
   if(u>.89)box(g,0,0,268,259,'#040409')
 }

 function over(g,img,s,t,m,x,y){
   const a=s.rush,f=s.fx;
   if(m.key==='row'){
      const first=f?.kind==='otherSide';
      if(first){
         if(f.u>.59){
           let k=E(f.u,.59,.94);
           grasp(g,126,47,126+k*61,48+k*85,1,'#422233',t);
           if(k>.93)flood(g,t,120,150,x)
         }
      }else if(a?.type==='row'){
         flood(g,t,a.x,s.kids[1].y-12,x)
      }else if(f?.kind==='grab'&&f.row){
         flood(g,t,f.x+110*E(f.u,0,.42),s.kids[0].y-16,x)
      }
      if(!s.dusk.rowClear)glow(g,949,96,63,'#fff1ae6a')
   }
   if(m.key==='sick'){
      string(g,img,s,t,f);
      if(f?.kind==='thump')windowClaw(g,t,f.u)
   }
   if(m.key==='supper'&&f?.kind==='crawl'){
      const u=f.u,p=s.kids[0],k=E(u,.22,.62)*(1-E(u,.68,.86));
      const arm=(x,dir)=>grasp(g,x,200,x+(p.x-x)*k,202+3*k+(p.y-209)*k,dir,'#4f2732',t);
      if(k>0){arm(81,1);arm(228,-1)}
      if(k>.5)glow(g,154,176,103,'#850c2b26')
   }
   if(f?.kind==='filmOut')Negative.draw(g,img,s,t,159,88+E(f.u,.25,1)*14,'down','emerge',f.u);
   if(a?.type==='film'){
     g.save();
     g.globalAlpha=E(a.time,.08,.39);
     Negative.draw(g,img,s,t,a.x,a.y,a.dir,'run',0);g.restore();
     if(m.key==='studio'){
       glow(g,251,46,31,'#ed1711bb');glow(g,251,96,50,'#ee301971');
       box(g,247,42,8,4,'#ff8c54')
     }
   }
   if(m.key==='dark'&&s.dusk.burnt){
     const k=f?.kind==='burn'?E(f.u,.42,.88):1;
     if(k>0){
       g.save();g.globalAlpha=k;g.translate(144,Math.round(178+21*k));g.rotate(-.23);
       box(g,-6,-4,14,11,'#190d1399');box(g,-7,-5,14,11,'#c69a80');box(g,-6,-4,12,8,'#4e2729');
       box(g,-3,-3,6,5,'#211420');box(g,-2,-2,4,3,'#ffedc9');box(g,-2,2,4,2,'#b97759');
       g.restore()
     }
   }
   if(f?.kind==='burn'){
      glow(g,198,64,168,'#ff1b1bb9');Negative.draw(g,img,s,t,144,202,'up','dissolve',f.u)
   }
   if(f?.kind==='grab'&&!f.row)Negative.draw(g,img,s,t,f.x,f.y,f.dir,'strike',f.u);
 }
 return {prop,over}
})();
