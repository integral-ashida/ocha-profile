'use strict';
// 窓の外は夕暮れ ｜ 夏の朝
// 庭の地面を基準に配置。人物の座標は両足の真下。
// セリフの開始・終了は秒、話者は 0 明莉、1 颯、2 紗名。
function makePrologue(canvas, images, makeCanvas) {
 const lines=[
  [2.0,4.45,1,'さなちゃん、今日は来ないの？'],
  [4.75,7.17,0,'おばあちゃんちに行くって。'],
  [8.85,10.6,0,'……あ、さな。'],
  [10.96,13.26,0,'おばあちゃんちは？'],
  [13.58,15.95,2,'あれね、なくなったの。'],
  [16.28,18.1,1,'じゃあ、三人だ。'],
  [23.48,25.51,1,'かくれんぼしよう！'],
  [25.82,27.91,0,'じゃ、わたしが鬼ね。'],
  [28.19,30.39,2,'十までね。ゆっくりだよ。'],
  [31.10,33.74,0,'いち、に、さん……'],
  [33.74,36.75,0,'し、ご、ろく、しち……'],
  [36.75,39.41,0,'はち、きゅう、じゅう。'],
  [39.9,41.88,0,'もーいーかーい'],
  [42.28,44.35,null,'もーいーよー']
 ];
 const ctx=canvas.getContext('2d'),names=['あかり','そう','さな'];
 const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,v)=>a+(b-a)*v;
 const lin=(t,a,b)=>clamp((t-a)/(b-a)),soft=v=>v*v*(3-2*v),S=(t,a,b)=>soft(lin(t,a,b));
 function walk(t,a,b){
    const z=lin(t,a,b),v=.11;
    if(z<v)return z*z/(2*v*(1-v));
    if(z>1-v)return 1-(1-z)*(1-z)/(2*v*(1-v));
    return (z-v/2)/(1-v)
 }
 const road=y=>512+74*Math.sin((y-1520)*.006)*S(y,1520,1910);
 const ground=makeCanvas(384,1160),g=ground.getContext('2d');
 const unit=3, left=-64;
 // 道を曲げるために、庭の地面を横一列ずつ敷く。
 const tile=images.garden;
 const grad=(c,x,y,r,col)=>{const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');return gr};
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 g.imageSmoothingQuality='high';
 rect(g,0,0,384,1160,'#192c22');
 for(let j=0;j<1160;j++){
   const y=j*unit;
   const fy=y<1533?y:1534-Math.abs(((y-1534+696)%1392)-696);
   const w=Math.round(341+7*Math.sin(y*.02)*S(y,1530,1850));
   let x=Math.round((road(y)-left)/3-w*.5);
   g.drawImage(tile,0,Math.min(fy,1533),1024,3,x,j,w,1);
   if(y>1535){
    g.drawImage(tile,45,Math.min(fy,1533),210,3,x-69,j,70,1);
    g.drawImage(tile,760,Math.min(fy,1533),210,3,x+w-1,j,70,1);
   }
 }
 // 古い石の門柱と木塀。庭の装飾は道と分離しておく。
 function gate(x,y,side){
   const a=makeCanvas(205,88),c=a.getContext('2d');
   for(let i=21;i<205;i+=7){
     rect(c,i,31,7,48,'#30291f');rect(c,i,32,6,44,'#5c4a37');
     rect(c,i,33,1,43,'#837059');rect(c,i+4,36,1,37,'#51402f')
   }
   rect(c,17,36,188,4,'#413425');rect(c,17,36,188,1,'#94734d');
   rect(c,17,66,188,3,'#413425');rect(c,17,66,188,1,'#94734d');
   rect(c,17,77,188,8,'#1727188c');
   rect(c,1,77,28,8,'#1d241f98');
   for(let i=0;i<6;i++){
     let h=12+i*11;
     rect(c,4,h,20,11,'#474a3e');rect(c,5,h,16,10,['#8e8971','#817d68','#777764'][i%3]);
     rect(c,5,h,16,1,'#adac8f');rect(c,5,h,1,10,'#beb593');
     for(let k=0;k<26;k++)rect(c,6+((k*17+i)%15),h+1+(k*k+i*3)%8,2,1,k%2?'#b7b69c42':'#2b362b40')
   }
   for(let [v,w,p] of [[10,26,2],[5,28,1],[76,24,2]]){rect(c,p,v,w,6,'#47483c');rect(c,p,v,w-4,4,'#84846b');rect(c,p,v,w,1,'#c4bd9f')}
   for(let k=0;k<26;k++){let xx=3+(k*13)%23,yy=70+(k*27)%13;rect(c,xx,yy,3,3,'#344627');rect(c,xx,yy,2,1,'#84924c')}
   for(let i=0;i<70;i++){
     let a=24+(i*57)%183,b=76+(i*17%11);
     rect(c,a,b,4,3,'#233e26');rect(c,a+2,b-2,2,3,'#667d3f')
   }
   for(let i=0;i<28;i++){
     let a=15+(i*53%23),b=5+((i*17)%43);
     if(a>22&&b<31)continue;
     rect(c,a,b,4,5,'#283d28');rect(c,a+1,b,4,3,'#485d32');rect(c,a+2,b,2,1,'#9eab5f')
   }
   g.save();g.translate(x,y);g.scale(side,1);g.drawImage(a,0,0);g.restore()
 }
 let gateX=Math.round((road(1960)-left)/3);gate(gateX-47,569,-1);gate(gateX+47,569,1);
 for(let j=0;j<24;j++){
   let x=(j*159)%380,y=518+(j*103)%565;
   rect(g,0,510,384,635,grad(g,x,y,67+(j%5)*8,'#0b231a44'))
 }
 // 光の下でも元絵の彩度を保つため、背景だけを少し落ち着かせる。
 const dirt=g.getImageData(0,0,384,1160),v=dirt.data;
 for(let n=0;n<v.length;n+=4){
   const l=v[n]*.26+v[n+1]*.62+v[n+2]*.12;
   for(let j=0;j<3;j++)v[n+j]=lerp(l,v[n+j],.76)*.955+[6,3,2][j]
 }
 g.putImageData(dirt,0,0);
 function shadow(x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()}
 function sprite(k){
   if(k.alpha<=0)return;
   const row={down:0,left:1,right:2,up:3}[k.d],col=k.go?[1,0,1,2][Math.floor(k.tick)%4]:1;
   ctx.save();ctx.globalAlpha=k.alpha;ctx.translate(Math.round(k.x),Math.round(k.y));
   const size=k.id===1?107:119;
   shadow(0,0,size*.27,7,'#21190c40');shadow(0,0,size*.19,5,'#24190e55');
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(images.kids[k.id],224*col,224*row,224,224,-size/2,-size*217/224,size,size);
   ctx.restore()
 }
 function door(open){
   if(!open)return;
   ctx.save();
   rect(ctx,431,538,161,181,'#2b231c');rect(ctx,436,545,151,171,'#43372b');rect(ctx,442,551,139,145,'#241f1a');
   rect(ctx,496,583,31,59,'#656049');rect(ctx,510,583,3,59,'#403e30');
   rect(ctx,496,610,31,3,'#403e30');
   for(const [x,dir] of [[431,1],[592,-1]]){
     ctx.save();ctx.translate(x,538);ctx.transform(dir*(1-.94*open),-.16*open,0,1,0,0);
     ctx.drawImage(ground,(431-left)/3,538/3,81/3,181/3,0,0,81,181);
     rect(ctx,0,0,81,181,'rgba(28,17,13,'+open*.6+')');ctx.restore()
   }
   ctx.restore()
 }
 function bird(x,y,d,flight,time,scale=1){
   ctx.save();ctx.translate(x,y);ctx.scale(d*scale,scale);
   let flap=flight?Math.sin(time*31):0;
   if(!flight)shadow(0,5,9,2.5,'#1d1a1260');
   for(let [x,y,w,h,k] of [[-11,-1,8,3,0],[-5,-3,11,7,1],[-3,2,8,2,2],[2,-6,6,7,0],[6,-3,5,1,3],[5,-5,1,1,2],[-6,0,6,2,0]])
     rect(ctx,x,y,w,h,['#353237','#614d3e','#ded4ad','#9e7042'][k]);
   if(flight){ctx.fillStyle='#453d32';ctx.beginPath();ctx.moveTo(-6,1);ctx.lineTo(-12,flap*13);ctx.lineTo(-4,flap*10);ctx.lineTo(3,0);ctx.fill()}
   ctx.restore()
 }
 function flock(t,x,y){
   for(let i=0;i<3;i++){
     const dt=Math.max(0,t-i*.18),s=i===1?1:-1;
     if(dt>3.3)continue;
     const xx=x+[-44,52,7][i]+s*dt*(102+i*14+33*dt),yy=y+[20,6,-15][i]-dt*(137+18*i)-13*Math.sin(dt*5);
     bird(xx,yy,s,dt>0,dt,1.2)
   }
 }
 function frame(t){
   // きょうだい → 門の内側の紗名 → 三人 → 鬼の明莉 → 館全体
   let a=walk(t,0,8.6),b=walk(t,18.15,23.3),join=walk(t,18.45,23.35);
   let y=lerp(2740,2010,a)-910*b,fy=lerp(2814,2036,walk(t,.38,8.74))-984*walk(t,18.4,23.38);
   let nx=road(y)-44,mx=road(fy)+49,ny=lerp(1850,971,join);
   let actors=[];
   function kid(id,x,y,d,go,tick,alpha=1){actors.push({id,x,y,d,go,tick,alpha})}
   let run=walk(t,31.3,33.66),run2=walk(t,31.85,34.04);
   let enter=walk(t,44.72,49.18),cross=walk(t,50.5,51.58);
   let turn=S(t,23.36,23.7);
   let ax=lerp(nx,456,turn)+56*S(t,44.72,46.56),ay=y-352*enter-64*cross;
   let moving=(t<8.6)||(t>=18.15&&t<23.3)||(t>=44.72&&t<49.18)||(t>=50.5&&t<51.58);
   kid(0,ax,ay,t>=30.55&&t<39.68?'down':t>=23.39&&t<=27.98?'right':'up',moving,(2740-ay)/17,1-S(t,51.13,51.58));
   const bx=lerp(lerp(mx,565,turn),522,run),by=fy-369*run;
   kid(1,bx,by,(t>3.8&&t<4.55)||(t>23.39&&t<30.5)?'left':'up',(t>.38&&t<8.74)||(t>=18.4&&t<23.38)||(run>0&&run<1),(2814-by)/16,1-S(run,.88,1));
   let sx=lerp(road(ny)+28,502,join),sy=ny-286*run2;
   kid(2,sx,sy,(t<18.45||t>=23.35&&t<31.85)?'down':'up',(join>0&&join<1)||(run2>0&&run2<1),(1850-sy)/17,1-S(run2,.84,1));
   const open=S(t,32.38,32.99)-S(t,34.1,34.83)+S(t,49.58,50.47)-S(t,51.78,52.68);
   let pull=S(t,53.12,57.84);
   let cx=lerp((nx+mx)*.5,512,S(t,20,23.3))-36*S(t,32,36)+36*S(t,43.65,46.8);
   let cy=(y+fy)*.5-65-18*S(t,6,8.6)+43*S(t,17,23.5);
   cy-=95*S(t,30.56,32.7)-77*S(t,34,37);
   cy=lerp(cy,ay-77,S(t,43.9,46));cy=lerp(cy,384,pull);
   let span=735+70*S(t,5,8.3)-96*S(t,18.15,23.38)+260*S(t,30.45,32.75)-292*S(t,34.2,38.8)-176*S(t,44.25,49.24);
   span=lerp(span,1024,pull);
   const k=960/span;
   ctx.setTransform(k,0,0,k,480-cx*k,360-cy*k);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(ground,left,0,1152,3480);
   door(open);
   flock(t-1.01,road(2490),2490);flock(t-20.79,513,1258);
   actors.sort((a,b)=>a.y-b.y).forEach(sprite);
   if(t>55.82)for(let j=0;j<3;j++){
     const v=t-55.82;
     if(v<8)bird(-80+v*161-j*37,68-j*9-5*v+3*Math.sin(v*5+j),1,true,v+j*.4,.66)
   }
   // 朝の木漏れ日と、光の中を漂う小さな埃。
   ctx.setTransform(1,0,0,1,0,0);
   const v=ctx.createRadialGradient(480,328,190,480,342,623);
   v.addColorStop(0,'#08112200');v.addColorStop(.65,'#0e131510');v.addColorStop(1,'#0510118c');rect(ctx,0,0,960,720,v);
   for(let j=0;j<38;j++){
     let x=(j*169.5+6*t+10*Math.sin(t*.6+j))%970,h=(j*95+4*t+Math.sin(j*31)*43)%730;
     ctx.globalAlpha=(.25+.23*Math.sin(t*1.6+j));rect(ctx,x,h,j%2+1,j%2+1,'#ffffda')
   }
   ctx.globalAlpha=1;
   let line=lines.find(l=>t>=l[0]&&t<l[1]);
   if(line)dialog(line,t);
   if(t>58)logo(S(t,58,60.62));
   return line?(line[2]===null?'':names[line[2]])+'「'+line[3]+'」':t>=58?'窓の外は夕暮れ':''
 }
 const face='"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP","MS Mincho",serif';
 function dialog([a,b,n,msg],t){
   ctx.save();
   ctx.globalAlpha=Math.min(1,(t-a)*9,(b-t)*10);
   if(a>=31&&a<39.4)ctx.globalAlpha=1;
   let x=52,y=535,w=856,h=154;
   rect(ctx,x,y,w,h,'#121314e9');
   function line(x,y,w,h,col){ctx.strokeStyle=col;ctx.strokeRect(x+.5,y+.5,w,h)}
   line(x,y,w,h,'#e4ddca');line(x+4,y+4,w-8,h-8,'#857d70');
   for(let i of [x,x+w])for(let j of [y,y+h]){
      ctx.save();ctx.translate(i,j);ctx.scale(i===x?1:-1,j===y?1:-1);
      ctx.strokeStyle='#eee6d4';ctx.beginPath();ctx.moveTo(0,21);ctx.lineTo(9,12);ctx.lineTo(9,9);ctx.lineTo(12,9);ctx.lineTo(21,0);ctx.stroke();ctx.restore()
   }
   if(n!=null){ctx.font='500 25px '+face;ctx.fillStyle='#e5d3ad';ctx.fillText(names[n],x+37,y+50)}
   ctx.fillStyle='#fbf7f0';ctx.font='500 30px '+face;ctx.fillText('「'+msg+'」',x+23,y+(n==null?85:103));
   ctx.restore()
 }
 function logo(op){
   ctx.save();ctx.globalAlpha=op;
   const shade=ctx.createLinearGradient(0,0,0,720);
   shade.addColorStop(0,'#08151528');shade.addColorStop(.44,'#07131598');shade.addColorStop(.68,'#0e130f7a');shade.addColorStop(1,'#0a131445');
   rect(ctx,0,0,960,720,shade);
   ctx.shadowBlur=10;ctx.shadowColor='#100d08';ctx.shadowOffsetY=3;
   ctx.textAlign='center';ctx.fillStyle='#fffae9';
   const letters=[...'窓の外は夕暮れ'],sizes=[96,64,89,63,99,94,82],gap=10;
   let x=480-(sizes.reduce((a,b)=>a+b)+gap*6)/2;
   letters.forEach((l,i)=>{
     let s=sizes[i];ctx.font='500 '+s+'px '+face;
     ctx.fillText(l,x+s/2,387-(96-s)*.31);x+=s+gap
   });
   ctx.shadowBlur=3;ctx.shadowOffsetY=1;
   let rule=ctx.createLinearGradient(228,0,732,0);rule.addColorStop(0,'#fdebc200');rule.addColorStop(.5,'#ffecc5');rule.addColorStop(1,'#fdebc200');
   rect(ctx,228,428,232,1,rule);rect(ctx,500,428,232,1,rule);
   ctx.translate(480,428);ctx.rotate(Math.PI/4);ctx.strokeStyle='#ffe4ad';ctx.strokeRect(-6,-6,12,12);
   rect(ctx,-2,-2,4,4,'#ffe4ad');ctx.restore()
 }
 return {frame,lines,titleAt:60.62}
}
