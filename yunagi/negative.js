'use strict';
// 乾板についた明莉の像。乳剤がほどけたところから、露光の前後の姿が同時に見える。
const Negative=(()=>{
 const W=112,H=80,ox=54,oy=64,rows=8;
 const r=Math.round,S=Math.sin,C=Math.cos,T=Math.PI*2;
 const sat=a=>Math.max(0,Math.min(1,a)),mix=(a,b,u)=>a+(b-a)*u;
 const e=(x,a,b)=>{let v=sat((x-a)/(b-a));return v*v*(3-2*v)};
 const rnd=i=>((Math.imul((i|0)^0x13c8a1,0x6d2b79f5)^Math.imul((i+564)|0,0x1db3847))>>>0)/4294967296;
 const cold=['00000000','080912','121328','23213b','34435d','546f8d','86a3b4','b3ccd2','e3f4e1','ffffef','45b8c8','77fcf2','174252','05283c','583241','96555b','e88677','ffceb0'];
 const index='.NABCDGHIZtuLRwvfk';
 const rgb=cold.map(hex=>hex.match(/../g).map(n=>parseInt(n,16)));
 const stamps=new WeakMap();
 // 上着は暗く、髪とスカートは白く飛ぶ。写真の中だけ留め具が反対側。
 const face=[
  '.....HHHHH......',
  '...HGIHHHHGH....',
  '..HGHHGGGGGHH...',
  '.HGHGGGDGGDDGH..',
  '.GHHDDGGDDGDDGH.',
  'GHDGDDDDDGDCttH.',
  'GDDGDCDDCCuttDG.',
  'HGDCCBCCBBBCDGH.',
  'GDCBBAAANNABCDG.',
  'DGCNNINNNNINNCG.',
  'GDCNAZNNNNZNACG.',
  'HGCNNINNNNINBGH.',
  'GDABANNNNNNACDG.',
  'DCCGBNNNANNBGCG.',
  '.DDGGCBAABCGDCD.',
  '.GC.DGCDDDGC.D..',
  '....CD....DC....'
 ];

 const back=[
  '.....HHHHH......',
  '...HGIHHHHGH....',
  '..HGHHGGGGGHH...',
  '.HGHGGGDGGDDGH..',
  '.GHHDDGGDDGDDGH.',
  'GHDGDDDDDGDDDDH.',
  'GDDGDCGDDCDDDDG.',
  'HGDCCBCCDBBCDGH.',
  'GDCBBCDCCBABCDG.',
  'DGCCDBCCCDBBDCG.',
  'GDCBBCDBBCCBCDG.',
  'HGCACCBABDCBCGH.',
  'GDACCCBBDCBBBDG.',
  'DCCGBBCCBDBCGCG.',
  '.DDGBCBACBCGDCD.',
  '.GC.DDCCDDGC.D..',
  '....CD....DC....'
 ];
 const coat=[
  '..HHIIHHH..',
  '.HBNBDBNBH.',
  'GBNANCNANBG',
  'GCAANCHNNBG',
  'CCGNNBNNGCC',
  '..DABHABD..',
  '..CAANABC..',
  '..GGHHHGG..'
 ];
 const skirt=[
   '...HHHIHHH...',
   '..HGCDCDGDH..',
   '..HCCDCCGDH..',
   '.GGCDGCCGDDG.',
   '.HCDDGCCDDDG.',
   'GHDGGGGHGGDHG',
   'IIHHHHIIIHHHI'
 ];
 const shift=[
   '......HHHHD..',
   '....HGDDCCCDH',
   '...GDCAAANACH',
   '..GCAANNNNNAD',
   '.HBANABNNNNNG',
   '.DCNAACACNNBD',
   'CDNABDCHCCAD.',
   'GCACCCDCBGG..',
   '.GHHHHGDD....'
 ];
 function imprint(g,kind,i,n,side){
   const out=g.createImageData(W,H),pix=new Uint8Array(W*H);
   const u=i/(n-1),q=i/n*T;
   const vertical=side!==0,reverse=side<0;
   const start=kind==='emerge',run=kind==='run',stop=kind==='still',rot=kind==='dissolve',grab=kind==='strike';
   const dev=start?e(u,.01,.22):1;
   const pull=start?e(u,.48,.64):stop?0:1;
   const tear=start?e(u,.61,.78):stop?0:1;
   const surge=start?e(u,.73,.995):stop?0:1;
   const pin=grab?e(u,.04,.3):0;
   const melt=rot?Math.pow(e(u,.06,.936),1.37):0;
   const strain=start?S(Math.PI*e(u,.47,.85)):0;
   const w=run?q:rot?2.16+u*3.2:grab?2.68+pin*.8:stop?q-.45:u*14.87;
   const stride=surge*(1-melt)*(1-pin);
   const step=run||start?stride:rot?.4*stride:0;
   const snatch=grab?S(Math.PI*e(u,.15,.75)):0;
   const spasm=grab?Math.max(0,S(u*31))*e(u,.32,.75):0;
   const gait=C(w),bob=(1-C(w*2))*.5;
   const twitch=(i===6||i===7||i===20)?1:0;
   const hunch=rot?e(u,.02,.39):0;
   const reach=vertical?0:1;
   const pen=(x,y,col)=>{x=ox+r(x);y=oy+r(y);if(x>=0&&y>=0&&x<W&&y<H)pix[y*W+x]=col};
   function line(x0,y0,x1,y1,col,d=0){
     const size=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1));
     for(let k=0;k<=size;k++){
       let a=k/size;
       let x=r(mix(x0,x1,a)),y=r(mix(y0,y1,a));
       for(let yy=-d;yy<=d;yy++)for(let xx=-d;xx<=d;xx++)if(d<2||xx*xx+yy*yy<d*d+2)pen(x+xx,y+yy,col);
     }
   }
   function stamp(rows,x,y,warp,behind=false,flip=false){
     x=r(x)-Math.floor(rows[0].length*.5);y=r(y);
     for(let j=0;j<rows.length;j++){
       const v=warp?warp(j):0;
       for(let k=0;k<rows[j].length;k++){
         let c=index.indexOf(rows[j][k]);if(c<1)continue;
         if(behind&&c>2)c=Math.max(2,c-2);
         pen(x+(flip?rows[0].length-1-k:k)+(v||0),y+j,c)
       }
     }
   }
   function stick(x,y,X,Y,far=false,wide=1){
     const d=Math.hypot(X-x,Y-y)||.01;
     const dx=(Y-y)/d,dy=(x-X)/d;
     line(x,y,X,Y,1,wide);
     if(wide===2)line(x,y,X,Y,3,1);
     line(x+dx*wide,y+dy*wide,X+dx*wide,Y+dy*wide,far?4:7);
     line(x-dx*wide,y-dy*wide,X-dx*wide,Y-dy*wide,far?3:5);
     if(wide>1)line(x+dx,y+dy,X+dx,Y+dy,far?2:4)
   }
   // 足が引っかかったまま、いったん後ろへ下がる。
   const backing=start?e(u,.18,.47)*(1-e(u,.47,.87)):0;
   const heel=backing*reach*7;
   const drop=rot?melt*3:0;
   const waistx=reach*(heel+surge*4-pin*3),waisty=-10-5*pull+1.8*bob*step+drop;
   const sx=reach*(heel-4*tear-3*pin+2*hunch),sy=waisty-6-7*pull-7*strain+4*surge+2*step*S(w*2-.2)-7*pin+9*hunch;
   const headx=sx+reach*(-6*surge-4*pin+3*hunch+strain*2-4*snatch+2*spasm);
   const heady=sy-6-5*tear-4*strain+7*surge+5*pin+4*hunch+step*S(w*2-1.38)+twitch*tear+8*snatch+2*spasm;
   function leg(sign){
     const far=sign<0,ankle=vertical?sign*3:sign*2.7;
     const swing=S(w)*sign;
     const f=step*Math.max(0,swing);
     let x=waistx+ankle+reach*(step*gait*sign*10+surge*2+pin*6);
     let y=-1-f*8;
     if(backing>.02&&sign>0)x-=S(Math.PI*e(u,.18,.44))*5;
     if(vertical){x+=sign*(1+step*gait*3);y-=((1+sign*gait)*4+f*5)*step}
     const kneeX=mix(waistx,x,.45)+sign*1.8+reach*tear*(5-4*f+3*pin);
     const kneeY=waisty*.39-f*7;
     stick(waistx+sign*2,waisty+1,kneeX,kneeY,far);
     stick(kneeX,kneeY,x,y,far);
     line(x+1,y,x-2,y,far?5:6,1);
     line(x-2,y+1,x+1,y+1,far?7:9);pen(x-2,y,2)
   }
   // 淡い縁だけ残り、薬品が流れ出た筋が指先に連なる。
   function arm(sign){
     const near=sign>0,far=!near,side=vertical?sign:1;
     const swing=step*C(w+.72)*sign;
     const lift=step*Math.max(0,-S(w+.72)*sign);
     const shoulderX=sx+sign*(vertical?4:3),shoulderY=sy+2;
     const elbowX=mix(sx+sign*5,vertical?sign*(15+5*lift+pin*2):sx+7+swing*11+1*sign-pin*10-9*snatch,tear);
     const elbowY=mix(sy+6,sy+9+6*swing+rise(near)-3*pin+6*strain+8*snatch,tear);
     let rx=mix(sx+sign*5,vertical?sign*(10+3*swing+5*pin):sx-7+12*swing-13*pin+2*hunch-9*snatch+2*spasm,tear);
     let ry=mix(sy+9,-5-lift*7-7*pin+3*sign-6*strain-6*snatch,tear);
     if(rot)ry-=4*(1-melt);
     if(!vertical&&near)ry-=2*step;
     if(!near)ry-=2*surge;
     if(strain>0)rx+=9*strain;
     if(pin>0&&vertical)ry+=pin*sign*3;
     stick(shoulderX,shoulderY,elbowX,elbowY,far,tear>.45?2:1);
     stick(elbowX,elbowY,rx,ry,far);
     if(far&&tear>.5)line(elbowX,elbowY-1,rx,ry-1,5);
     line(elbowX-1,elbowY+1,elbowX-2,elbowY+3,far?3:5);
     if(tear<.4){line(rx,ry,rx,ry+1,far?4:6,1);return}
     const palmX=rx+tear*(vertical?sign*2:-3);
     const palmY=ry+2-3*pin;
     stick(rx,ry,palmX,palmY,far,2);
     for(let j=0;j<4;j++){
       const spread=j-1.5;
       const xt=vertical?palmX+spread*2:palmX-2-.7*j;
       const yt=vertical?palmY+2:palmY+spread*(1.9+pin);
       const tipx=xt+(vertical?spread:-3)-pin*3*reach;
       const tipy=yt+(vertical?1:1.6)+Math.abs(spread-1)*.64+pin*(spread-1.5);
       const dark=far?4:6,bright=far?6:9;
       line(palmX,palmY,xt,yt,dark);line(xt,yt,tipx,tipy,bright);
       pen(tipx,tipy,bright)
     }
   }
   function rise(n){return n?-2:2}
   leg(-1);leg(1);arm(-1);
   // スカートの裾が身体より数コマだけ遅れる。
   const ripple=.5+.5*S(w*2-.55);
   stamp(skirt,waistx,waisty-1,j=>j*(surge*.62*reach+ripple*.09)-surge*1.1);
   if(surge>0){
     for(let j=0;j<7;j++){
       const x=waistx-5+j*2;
       if(j%2===0)line(x,waisty+3,x+reach*(4+ripple*3),waisty+6+ripple*3,j===0?5:6)
     }
   }
   if(pull>.07){
     stick(sx,sy,waistx,waisty,false,2);
     const rib=reach*2;
     for(let i=0;i<4;i++){
       const x=mix(sx,waistx,.23+i*.14);
       const y=mix(sy,waisty,.23+i*.14);
       line(x-2+rib,y-1,x+3,y+1,i%2?4:5);
       pen(x+2,y,7)
     }
     stamp(!vertical&&tear>.42?shift:coat,sx+reach*2,sy-2,j=>j*.25*reach);
   }else stamp(coat,sx,sy);
   arm(1);
   stick(headx,heady+3,sx,sy,false,2);
   const extension=tear*(15+pin*5+3*ripple);
   // 髪は乳剤の筋のように頬の下から引きずられ、長く残る。
   if(extension>1){
     for(let j=0;j<15;j++){
       const side=j%2?1:-1,v=rnd(j*271);
       const x=headx+side*(5+2*v),y=heady+3;
       const length=extension*(.48+v*.76);
       let px=x,py=y;
       for(let k=1;k<length;k++){
         const t=k/length;
         const nx=x+reach*length*t*(.48+.47*v)+side*t*3+S(j+w*2-k*.4)*t*1.7;
         const ny=y+k*(1-.3*reach)+C(w-j*.7)*t;
         line(px,py,nx,ny,t>.72?3:j%3?4:6);
         px=nx;py=ny
       }
     }
   }
   const lean=reach*(.36*surge+.13*pin);
   if(pull<.45)stamp(face,headx,heady-8);
   else {
     stamp(reverse?back:face,headx,heady-8,j=>lean*(j-8)+(j>13?S(j*.91+w)*.7:0));
     if(!reverse){
       // 顔を起こす一瞬だけ目が写る。口は光を一切返さない。
       const a=headx+lean*1.5,b=heady+2;
       const maw=r(tear*(3+5*strain+4*pin+1*twitch+2*hunch+2*spasm));
       if(maw){
         line(a-1,b+2,a+1+lean*maw,b+maw+1,1,1);
         line(a+1,b+2,a+1+lean*maw,b+maw+1,1,1);
         line(a-2,b+2,a-1+lean*maw,b+maw+2,2);
         line(a+2,b+1,a+3+lean*maw,b+maw,4);
         line(a-3,b+2,a-3+lean*maw,b+maw+2,3);
         pen(a+1+lean*maw,b+maw+2,5)
       }
       if(tear>.52){
         for(let j of [-1,1]){
           let x=a+j*2.65-.4,y=b+(nearTilt(j));
           line(x-1,y-1,x+1,y,1,1);
           line(x,y-1,x,y,9);
           pen(x-1,y,7);pen(x,y+1,8);
           if(twitch)line(x,y+2,x+j,y+4,4)
         }
       }
     }
   }
   function nearTilt(j){return j*(pin-.5*tear)}
   // 銀塩の粒が剥がれ、輪郭だけが赤く焼ける。照明の下では足元から消える。
   const dst=out.data;
   function set(x,y,c,a){
     if(y<0||y>=H||x<0||x>=W)return;
     const k=(y*W+x)*4,col=rgb[c];
     dst[k]=col[0];dst[k+1]=col[1];dst[k+2]=col[2];dst[k+3]=a
   }
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     const k=y*W+x;let c=pix[k];
     if(!c)continue;
     const v=rnd(k),jitter=rot?0:(i===9||i===19)&&y>heady+oy-4&&y<heady+oy-2?3:0;
     if(start&&dev<1&&v>Math.min(1,.13+dev*1.1-(oy-y)*.004))continue;
     let px=x+jitter,py=y;
     if(rot){
       const burn=melt*45-(oy-y)+v*6+2*S(x*.42)-6;
       if(burn>0){
         if(burn>29||v<.38||u>.989)continue;
         px+=r(burn*(.52*S(v*57)-.27));
         py-=r(burn*v*1.7);
         if(v<.72)c=15;else if(v<.91)c=16;else c=17;
         set(px,py,c,r(245*(1-e(u,.67,1))));
         continue
       }
       if(burn>-6)c=burn>-1?17:burn>-3?16:15;
       else if(c>3)c=14+r((c-4)*.38)
     }
     let alpha=248;
     if(c>=4&&v>.86)alpha=173;
     else if(c<=3)alpha=245;
     if(v<.04&&c>=5)c=Math.max(2,c-3);
     set(px,py,c,alpha)
   }
   return out
 }
 const frames={still:16,emerge:48,run:20,strike:22,dissolve:45};
 function atlas(g,kind,side){
   const id=g.canvas.ownerDocument||g.canvas.constructor;
   if(!stamps.has(id))stamps.set(id,new Map());
   let a=stamps.get(id),key=kind+side;
   if(!a.has(key)){
     const n=frames[kind],w=W*rows,h=H*Math.ceil(n/rows);
     const can=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
     can.width=w;can.height=h;a.set(key,{can,c:can.getContext('2d'),made:[]})
   }
   return a.get(key)
 }
 function art(g,kind,side,i,x,y,alpha){
   const a=atlas(g,kind,side),px=i%rows*W,py=Math.floor(i/rows)*H;
   if(!a.made[i]){
     a.c.putImageData(imprint(a.c,kind,i,frames[kind],side),px,py);
     a.made[i]=true
   }
   g.globalAlpha=alpha;g.drawImage(a.can,px,py,W,H,r(x)-ox,r(y)-oy,W,H)
 }
 function draw(g,img,s,t,x,y,dir='left',kind='run',u=0){
   const n=frames[kind];if(!n)return;
   const side=dir==='up'?-1:dir==='down'?1:0;
   const wilt=kind==='dissolve',idle=kind==='still',dash=kind==='run',birth=kind==='emerge',hit=kind==='strike';
   u=sat(u);
   const i=dash?Math.floor((t*2.37%1)*n):idle?Math.floor((t*.59%1)*n):r(u*(n-1));
   const life=wilt?1-e(u,.72,1):birth?e(u,.02,.16):1;
   if(!life)return;
   const old=g.globalAlpha,active=birth?e(u,.46,.85):idle?.1:1;
   g.save();g.translate(r(x),r(y));
   if(dir==='right')g.scale(-1,1);
   const kx=side?0:-7*active,ky=-18-(birth?e(u,.46,.66)*(1-e(u,.66,.81))*14:0);
   g.globalAlpha=old*life*(.73+.05*S(t*8));
   let glow=g.createRadialGradient(kx,ky,1,kx,ky,17+13*active);
   glow.addColorStop(0,wilt?'#fb554570':'#769cba72');
   glow.addColorStop(.58,wilt?'#f8533217':'#46557d2d');
   glow.addColorStop(1,'#09091000');g.fillStyle=glow;g.fillRect(kx-33,ky-33,66,66);
   g.fillStyle='#0706148b';g.fillRect(-10-r(4*active),-2,20+r(8*active),3);
   const tail=active*(hit?.4:1);
   if((dash||birth)&&tail>.3){
     for(let j=2;j>0;j--){
       let dx=side?0:7*j,dy=side?-5*j*side:0;
       const prev=dash?(n+i-3*j)%n:Math.max(0,i-2*j);
       art(g,kind,side,prev,dx,dy,old*life*tail*(j===2?.1:.23))
     }
   }
   art(g,kind,side,i,0,0,old*life);
   // 膜片の流れ。解像度を固定し、フレームごとの乱数は使わない。
   for(let j=0;j<31;j++){
     const seed=rnd(j*541);
     const p=(seed+.56*t+t*(j%5)*.053)%1;
     const a=old*life*S(Math.PI*p)*(.22+active*.53);
     const dx=r(11*(seed-.5)+p*(side?14*S(j*.3):27)*active);
     const dy=r(-rnd(j*67)*28-p*(19+active*side*10));
     if(j>8&&!wilt&&(dx<9&&side===0||side&&Math.abs(dx)<6))continue;
     g.globalAlpha=a;g.fillStyle=wilt?(j%2?'#ae5444':'#ffb889'):j%4?'#8eb0bf':'#ececdd';
     const long=j%6===0?2:1;
     g.fillRect(dx,dy,side?1:long,side?long:1)
   }
   g.restore()
 }
 return {draw}
})();
