'use strict';
// 渡り廊下の写真と、原寸に達した被写体。
const Beyond=(()=>{
 const R=Math.round,S=Math.sin,C=Math.cos,abs=Math.abs;
 const E=(u,a,b)=>{let q=Math.max(0,Math.min(1,(u-a)/(b-a)));return q*q*(3-2*q)};
 const cache=new WeakMap();
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
 const dot=(g,x,y,c)=>box(g,x,y,1,1,c);
 function line(g,x,y,a,b,c,w=1){
    const n=Math.max(1,Math.ceil(Math.max(abs(x-a),abs(y-b))));
    for(let i=0;i<=n;i++)box(g,x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
 }
 function glow(g,x,y,rad,c){
    const v=g.createRadialGradient(x,y,1,x,y,rad);
    v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');box(g,x-rad,y-rad,2*rad,2*rad,v)
 }
 function grad(g,x,y,w,h,a,b){
    const v=g.createLinearGradient(0,y,0,y+h);
    v.addColorStop(0,a);v.addColorStop(1,b);box(g,x,y,w,h,v)
 }
 function random(seed){
    return n=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return Math.floor(n*(seed>>>0)/4294967296)}
 }
 function make(g,w,h){
    const c=g.canvas.ownerDocument?.createElement('canvas') ??
         (typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):new g.canvas.constructor(w,h));
    c.width=w;c.height=h;const a=c.getContext('2d');a.imageSmoothingEnabled=false;return a
 }
 const copies=new WeakMap();
 function film(g,source){
    if(!copies.has(source)){
      const matte=make(g,96,128);
      matte.drawImage(source,0,0);
      matte.globalCompositeOperation='source-atop';
      grad(matte,0,0,96,128,'#25071f56','#21052556');
      for(let j=0;j<4;j++)for(let i=0;i<3;i++){
         const x=i*32, y=j*32+Number(i!==1);
         grad(matte,x,y,32,13,'#100d1c32','#1706149b');
         box(matte,x,y+16,32,4,'#e1d2fa3e');
         if(j===2){
            box(matte,x+13,y+7,4,1,'#fa503c');box(matte,x+14,y+8,3,1,'#de3325');
            box(matte,x+17,y+9,5,5,'#160e1c');dot(matte,x+19,y+11,'#fff8dd');
            box(matte,x+20,y+13,1,4,'#ac1926')
         }else if(j===0){
            box(matte,x+10,y+7,3,1,'#ff7258');box(matte,x+12,y+8,2,1,'#f74530');
            box(matte,x+11,y+10,10,7,'#0d0914');box(matte,x+12,y+9,6,1,'#0d0914');
            box(matte,x+15,y+16,4,1,'#3a101a');
            for(const xx of [x+13,x+18]){
              box(matte,xx,y+12,2,1,'#ffeae0');
              dot(matte,xx+1,y+11,'#bd5a48');
              box(matte,xx,y+14,1,3,'#8c1822');
              box(matte,xx,y+17,1,xx===x+18?4:2,'#bf191c')
            }
         }
      }
      copies.set(source,matte.canvas)
    }
    return copies.get(source)
 }
 function double(g,img,x,y,row,col,turn=false,exposed=false){
    const source=exposed?film(g,img.akari):img.akari;
    const xx=R(x)-16,yy=R(y)-31,ox=col*32;
    if(turn&&row){
       const split=col===1?17:18;
       g.drawImage(source,ox,0,32,split,xx,yy,32,split);
       g.drawImage(source,ox,row*32+split,32,32-split,xx,yy+split,32,32-split)
    }else g.drawImage(source,ox,row*32,32,32,xx,yy,32,32)
 }
 // 渡り廊下。上階に続く壁には、この廊下を同じ角度から撮った一枚の写真。
 // 額・化粧壁・写真の背景だけを一度描画し、歩き出す被写体は別に扱う。
 function still(g,img){
   if(cache.has(g.canvas))return cache.get(g.canvas);
   const a=make(g,240,97),n=random(538),rect=(...p)=>box(a,...p);
   for(let x=0;x<240;x+=64)a.drawImage(img.passWall,x,0);
   rect(0,0,240,97,'#1921378d');
   for(const [y,h,c] of [[0,4,'#16151f'],[1,1,'#58464c'],[6,1,'#080719'],[87,10,'#211925'],[88,1,'#685552'],[90,2,'#48353a'],[96,1,'#997252']])rect(0,y,240,h,c);
   for(const x of [0,232]){
     rect(x,0,8,97,'#211925');rect(x+1,1,1,96,'#5a474c');rect(x+6,1,1,96,'#43313a');
   }
   for(const x of [32,208]){
     rect(x-5,34,10,22,'#130e1e');rect(x-4,34,8,21,'#685141');
     rect(x-3,36,6,18,'#3d2b2b');rect(x-1,28,2,28,'#856141');
     for(const y of [30,50]){
       rect(x-6,y,12,3,'#20151d');rect(x-5,y,10,1,'#ce9653');
     }
     grad(a,x-4,33,8,17,'#ac6746','#fbde94');
     rect(x-3,33,1,17,'#704139');rect(x+2,33,1,17,'#704139');
     rect(x-1,36,2,12,'#fff7d3');glow(a,x,42,19,'#ffdc8478');glow(a,x,42,55,'#ffba643a');
   }
   // 真鍮の線をはめたウォルナットの額
   rect(55,9,130,80,'#0a061849');rect(57,10,126,77,'#09041288');
   const edges=['#100d1a','#99704d','#775035','#21151c','#492f25','#372124','#c89b65','#926249','#331d1f','#dfc595','#b79777','#bc9d7e','#715a4b','#211722'];
   for(let i=0;i<edges.length;i++){
     const x=58+i,y=7+i,w=124-2*i,h=77-2*i;
     rect(x,y,w,h,edges[i]);rect(x+w-1,y+1,1,h-2,'#0a00054a');rect(x,y+h-1,w,1,'#0a000557')
   }
   for(const x of [64,175])for(const y of [13,77]){
     rect(x-2,y-2,5,5,'#382222');rect(x-2,y-1,5,3,'#92674d');
     rect(x-1,y-2,3,5,'#b88751');rect(x-1,y-1,2,2,'#51352a');dot(a,x,y-2,'#fbd38d')
   }
   // 手前の石畳と、この額が奥でもう一度小さく写り込んでいる。
   const print=make(g,96,49);
   for(let y=0;y<49;y+=img.flagstone.height)for(let x=0;x<96;x+=img.flagstone.width)print.drawImage(img.flagstone,x,y);
   print.drawImage(a.canvas,0,0,240,97,0,0,96,30);
   box(print,29,6,38,15,'#514447');box(print,42,8,12,5,'#a4916d');
   box(print,43,9,10,3,'#463e3c');box(print,29,15,38,6,'#796862');
   for(const x of [12,82]){box(print,x,10,2,6,'#fff2ba');glow(print,x,13,10,'#ffc77d75')}
   grad(print,0,29,96,20,'#190b1b78','#dcc5ac1a');
   box(print,0,0,96,49,'#b28a4d54');
   for(let j=0;j<170;j++)dot(print,n(96),n(49),j%2?'#f4d49c2c':'#1a0b191d');
   a.drawImage(print.canvas,72,21);
   cache.set(g.canvas,a.canvas);
   return a.canvas
 }
 function cracks(g,u){
    const split=random(431);
    for(let i=0;i<9;i++){
       let x=121,y=225;
       for(let j=0;j<10;j++){
         const r=i*.698-.19+split(7)*.12;
         const xx=R(x+C(r)*6),yy=R(y+S(r)*6);
         if(j<u*10){
           line(g,x,y,xx,yy,'#161124e0');
           line(g,x+1,y,xx+1,yy,'#ffecd699');
           if(j===2||j===4)line(g,x,y,x+S(r)*5,y-C(r)*4,'#ead8c580');
         }
         x=xx;y=yy;
       }
    }
 }
 function under(g,img,s,t,m){
   if(m.key!=='spine')return;
   const d=s.dusk,step=d.dawn&&d.hallPrint!==4?0:d.hallPrint||0;
   const near=s.fx?.kind==='printNear',burst=s.fx?.kind==='printBreak';
   const u=s.fx?.u||0,broken=step===4&&(!burst||u>=.42);
   g.save();
   g.drawImage(still(g,img),0,172);
   grad(g,0,269,239,17,'#06041871','#06041800');
   for(const x of [32,208])glow(g,x,244,82,'#ffbd6421');
   g.save();g.beginPath();g.rect(72,193,96,49);g.clip();
   if(step&&!broken){
     const side=d.hallSide||1,v=near?E(u,.12,.68):1;
     // 立ち止まった後も、写真の中では勝手に近づいてくる。
     const k=step===2?v:step>=3?1:0,l=step===3?v:step>=4?1:0;
     const x=120-side*R(12-9*k-3*l),y=227+R(6*k+7*l),size=19+R(6*k+7*l);
     const row=k<.22?(side<0?1:2):0,col=near&&v>0&&v<1?(step===2?0:2):1;
     const a=burst&&u>=.17?film(g,img.akari):img.akari;
     box(g,x-size*.23,y-1,size*.46,1,'#130d1c87');
     box(g,x-size*.15,y,size*.30,1,'#130d1c66');
     g.drawImage(a,col*32,row*32,32,32,x-R(size/2),y-size,size,size);
   }
   if(!broken){
     grad(g,72,193,96,49,'#c0d2e31a','#9754310c');
     for(const i of [0,69]){
       line(g,105+i,191,74+i,242,'#fff7d61c',3);
       line(g,110+i,191,79+i,242,'#fff7d614');
     }
   }
   if(broken||burst&&u>=.18)cracks(g,broken?1:E(u,.18,.43));
   g.restore();
   if(!broken&&step>0){
      const v=Math.max(0,1-(s.t-(s.hallShotAt??-10))/.46);
      if(v>0){g.save();g.globalAlpha=v;box(g,72,193,96,49,'#fff6dbce');glow(g,120,222,84,'#fff1bc88');g.restore()}
      const glint=1.7*(S(t*3.6)+.38);
      if(glint>0){
        line(g,163-glint,199,163+glint,199,'#ffe398');
        line(g,163,199-glint,163,199+glint,'#fff5c3');
        glow(g,163,199,7,'#ffd8786a')
      }
   }
   if(broken){
     const n=random(627);
     for(let i=0;i<26;i++){
       const x=83+n(74),y=272+n(20),end=.64+n(12)*.01,v=burst?E(u,.42,end):1;
       const px=R(120+(x-120)*v),py=R(224+(y-224)*v*v-(i%6)*S(v*Math.PI));
       box(g,px,py,1+i%3,1,'#bbd7ea9a');dot(g,px,py-1,'#f7e4b7');
     }
   }
   g.restore();
 }
 function over(g,img,s,t,m){
   if(m.key!=='spine')return;
   const p=s.kids[0],u=s.fx?.kind==='printBreak'?s.fx.u:-1;
   if(u<0)return;
   g.save();
   // もう額の中にはいない。暗転が解ける瞬間、背後に一人立っている。
   let v=E(u,.16,.43)*(1-E(u,.54,.64))+.21*E(u,.59,.66)*(1-E(u,.85,1));
   g.globalAlpha=Math.min(1,v);box(g,0,0,352,650,'#04020c');g.globalAlpha=1;
   if(u>.54&&u<.84){
     const x=R(p.x+(p.x<=120?1:-1)*12),y=R(p.y+20);
     box(g,x-7,y-1,14,1,'#08061490');
     box(g,x-5,y,10,1,'#08061464');
     double(g,img,x,y,0,1,false,true)
   }
   if(u>=.84&&u<.98){g.globalAlpha=1-E(u,.84,.98);glow(g,p.x,p.y,91,'#eddcc774')}
   g.restore()
 }
 return {under,over,double}
})();
