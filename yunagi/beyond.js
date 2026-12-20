'use strict';
// 二階の物干し廊下。板ガラスの中の明莉が実際の明莉と同じ方向に歩く。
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
 function view(g){
    const n=random(291),b=(...a)=>box(g,...a);
    grad(g,0,180,240,30,'#211d47','#c06963');
    grad(g,0,210,240,41,'#c06963','#ffd286');
    glow(g,79,224,68,'#ffae6378');
    for(let i=0;i<34;i++){
       const x=n(235),y=185+n(35);
       b(x,y,n(23)+2,1,i%2?'#ffba8524':'#31204933');
       if(i%3)b(x-8,y-1,n(19),1,'#ffe09619')
    }
    for(let k=0;k<3;k++){
       const c=['#78475e','#482e49','#1a182d'][k];
       for(let x=0;x<240;x++){
          let y=226+k*9+S(x*.036+k*4)*6-C(x*.1+k)*2-n(3);
          b(x,y,1,40,c)
       }
       for(let i=0;i<36;i++){
          const x=n(239),y=215+k*8+n(19)-R(abs(x-108)*.10);
          b(x,y,1,50,c);
          for(let j=2;j<29;j++){
             let w=n(3)+j*.22;b(x-w,y+j,2*w,1,c)
          }
       }
    }
    for(let x=14;x<=218;x++)b(x,200+6*S(.0154*(x-14)),1,1,'#332334');
    for(const x of [26,211]){
       b(x-2,196,4,58,'#1d192c');b(x-1,197,1,54,'#674352');b(x-2,196,4,1,'#bc785b')
    }
 }
 // 風で少しずつ離れたり重なったりするシーツ。
 const laundry=[[33,202,23,28],[59,204,30,35],[99,206,12,17],[118,206,11,17],[160,205,34,33]];
 function stitch(g,w,h){
    for(let j=0;j<h;j++){
          const f=j/h;
          box(g,0,j,w,1,j===0?'#eab985':j===h-1?'#845260':'#b47972');
          box(g,1,j,Math.min(6,w-2),1,'#f6d09a66');
          box(g,w-4,j,4,1,'#46243a77');
          box(g,w*.31+2*S(f*3),j,2,1,'#561a312c');
          if(w>16)box(g,w*.63-f*5,j,3,1,'#fbe2a731')
    }
 }
 function linen(g,t,hang){
    let i=0;
    for(const [x,y,w,h] of laundry){
       let a=x+t*1.66,first=0,last=0;
       for(let j=0;j<=h;j++){
          let f=j/h,dx=R(f*(3+4*S(a-f*1.8))+f*S(a*.5+6*f));
          if(dx!==last||j===h){
             g.drawImage(hang[i],0,first,w,j-first,x+last,y+first,w,j-first);
             first=j;last=dx
          }
       }
       i++;
       for(let v of [x+2,x+w-4]){box(g,v,y-3,2,6,'#341b25');dot(g,v,y-2,'#eab778')}
    }
 }
 function moulding(g){
    const n=random(449),b=(...a)=>box(g,...a);
    // 柱と腰板
    for(let x=0;x<240;x+=24){
       b(x,172,24,98,'#221a28');b(x+1,173,22,95,'#493036');
       b(x+3,175,18,90,'#1e171e');b(x+4,176,16,88,'#32232b')
    }
    for(let i=0;i<280;i++)b(n(229),173+n(94),2+n(9),1,i%2?'#87513729':'#170e2244');
    for(const [y,h,c] of [[172,2,'#5a4143'],[174,6,'#120f16'],[176,1,'#70504a'],[264,2,'#66463d'],[265,4,'#1e1420'],[269,1,'#8b5f53']])b(0,y,240,h,c);
    for(let d of [-1,1]){
       const x=d<0?0:229;
       b(x,172,11,97,'#170e17');b(x+1,173,7,95,'#38222c');b(x+5-d*3,173,1,94,'#755449');
       for(let y of [176,180,255,261]){
          b(x,y,11,4,'#1b141d');b(x+1,y,9,1,'#815343');b(x+1,y+1,9,1,'#583231')
       }
    }
    b(15,180,210,73,'#0b0812');b(16,181,208,70,'#654039');
    b(17,182,206,69,'#27171e');g.clearRect(22,186,196,62);
    for(const x of [20,69,118,167,216]){
       b(x,186,4,63,'#150f18');b(x+1,187,1,62,'#734338');b(x+2,187,1,62,'#432637')
    }
    b(21,197,198,3,'#1b111b');b(21,197,198,1,'#8d5146');
    b(14,248,212,7,'#1c111a');b(15,248,210,1,'#c87e5f');b(16,249,208,2,'#784337');
    b(22,252,196,1,'#573133');b(23,255,194,2,'#160d14');
    // 古びた布と綱飾り
    for(let x=0;x<196;x++){
       const y=184+S(Math.PI*(x%49)/49)*7+S(Math.PI*2*x/7)*.68;
       b(x+22,180,1,y-178,'#190e1b');
       b(x+22,181,1,y-181,['#2f202f','#392331','#55303e','#532331','#402536','#352434'][x%6]);
       b(x+22,y,1,1,'#a16249');
       if(x%7===3){b(x+22,y+1,1,3,'#7b5141');b(x+21,y+3,3,1,'#9a6145')}
    }
    b(13,178,214,4,'#221620');b(14,178,212,1,'#7b5243');b(15,179,210,1,'#472e30');
    for(let d of [-1,1]){
       g.save();if(d===1){g.translate(240,0);g.scale(-1,1)}
       for(let j=0;j<72;j++){
          let q=j/72;
          const w=10+18*(1-Math.pow(S(Math.min(1,q/.57)*1.56),2))+Math.max(0,q-.59)*34;
          b(11,j+181,w+2,1,'#160f1e');
          for(let i=0;i<9;i++){
             const x=i*w/9;
             b(11+x,181+j,Math.ceil(w/9),1,['#281826','#552635','#3e1d2c','#1d111e','#4f2133','#743443','#442033','#281223','#512333'][i])
          }
          b(10+w,181+j,1,1,'#a6684a');
          if(j%4===1)b(9+w,181+j,1,2,'#80523f')
       }
       for(let i=0;i<3;i++)line(g,11,217+i,22,221+i,['#c28754','#604232','#ae7850'][i]);
       b(21,222,2,6,'#bd7d4c');b(20,227,4,3,'#714734');b(21,227,1,3,'#d59e6c');
       g.restore()
    }
    for(let i=0;i<38;i++)b(25+n(180),248+n(3),1+n(3),1,'#f1be821f')
 }
 function material(g){
    if(!cache.has(g.canvas)){
       const sky=make(g,240,98),wood=make(g,240,98);
       sky.translate(0,-172);wood.translate(0,-172);
       view(sky);moulding(wood);
       const stain=make(g,240,63);stain.translate(0,-185);
       const hang=laundry.map(([, ,w,h])=>{const q=make(g,w,h);stitch(q,w,h);return q.canvas});
       cache.set(g.canvas,[sky.canvas,wood.canvas,stain,hang])
    }
    return cache.get(g.canvas)
 }
 // 窓と姿見に写る同じ子。頭と体は歩行絵から等倍で分け、顔の向きだけ先に変える。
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
 const band=x=>[0,1,2,1][Math.floor(Math.max(0,x)/7)%4];
 function reflection(g,img,s,u,t){
    const p=s.kids[0];
    if(!p||s.dusk.atPane||p.x>228||p.y>403)return;
    const crossing=u>=0,dir=({up:3,left:1,right:2,down:0})[p.dir]??3;
    // 暗い奥から窓辺まで歩き、明莉が止まった後も数歩だけ進む。
    const z=E(u,.054,.303),x=crossing?149+43*z:Math.max(43,149+(p.x-168)*.84);
    const y=crossing?238+7*z:238-Math.max(-5,Math.min(24,(p.y-312)*.32));
    const frame=crossing?(z>0&&z<1?band(2+z*43):1):(p.go?band(p.distance):1);
    const appear=E(403-p.y,0,57),more=E(u,.385,.625);
    const light=E(u,.351,.412);
    function child(cx,cy,row,col,look,done,opacity,blood){
       if(opacity<=0)return;
       g.save();g.globalAlpha=opacity;
       box(g,cx-8,cy-1,16,2,'#100716b0');
       if(blood)glow(g,cx,cy-20,21,'#ae1f245a');
       double(g,img,cx,cy,row,col,look,blood);
       if(done>0){
          box(g,cx-3,cy-16,1,done*12,'#8f1525');
          dot(g,cx-3,cy-16+done*12,'#f84940');
          box(g,cx+3,cy-16,1,done*20,'#9c111a');
       }
       g.restore()
    }
    const finish=1-E(u,.854,.875);
    child(x,y,crossing?2:dir,frame,u>=.339,E(u,.47,.8),(.87+.13*light)*appear*finish,u>=.52);
    if(more>0){
       for(const [i,X,a] of [[2,143,.401],[1,94,.486],[0,45,.555]]){
          const step=E(u,a-.047,a),angle=u>a+.03;
          const alpha=step*(1-E(u,.735+i*.037,.75+i*.037));
          child(X-6+6*step,244-(i%2)*3,2,step===1?1:0,angle,E(u,a+.06,.822),alpha,u>=.61);
       }
    }
 }
 function under(g,img,s,t,m){
    if(m.key!=='spine')return;
    const [sky,wood,stain,hang]=material(g),u=s.fx?.kind==='atPane'?s.fx.u:-1;
    const eclipse=E(u,.26,.57)*(1-E(u,.866,.995));
    const exposure=E(u,.592,.613)*(1-E(u,.616,.735));
    const b=(...q)=>box(g,...q);
    g.save();g.drawImage(sky,0,172);
    g.save();g.beginPath();g.rect(21,185,196,63);g.clip();
    linen(g,t,hang);
    b(0,182,240,71,'rgba(32,18,39,'+(.09+eclipse*.42)+')');
    if(exposure>0)b(0,182,240,71,'rgba(205,32,23,'+(.39*exposure)+')');
    stain.clearRect(0,185,240,63);
    reflection(stain,img,s,u,t);
    g.drawImage(stain.canvas,0,185);
    for(let a=0;a<5;a++){
       line(g,43*a+51,184,43*a+13,246,'#e4c9ba14',3);
       line(g,43*a+55,184,43*a+17,246,'#e4c9ba25')
    }
    g.restore();g.drawImage(wood,0,172);
    if(s.dusk?.atPane||u>.88){
       // 細い赤い水滴。以降、窓に自分の姿は映らない。
       for(const X of [45,94,143,192]){
          const n=E(u,.85,.95)||1;
          for(const [dx,y,h] of [[-3,228,8],[3,229,13]]){
             const l=(.91+.06*S(X+t*.66))*h*n;
             b(X+dx,y,1,l,'#631426e8');b(X+dx,y+l,2,2,'#741021');
             dot(g,X+dx,y+l,'#d64134')
          }
       }
    }
    g.save();g.beginPath();g.rect(7,270,231,83);g.clip();
    for(let j=0;j<81;j++){
       if(j>=54&&j<=57)continue;
       for(let i=0;i<4;i++){
          const x=24+49*i+(i-2)*.08*j-.26*j;
          b(x,271+j,44+j*.061,1,'rgba('+(exposure>.55?'248,36,25,':'245,163,119,')+((1-j/85)*(.22-.1*eclipse+.32*exposure))+')')
       }
    }
    g.globalAlpha=.31;g.transform(1,0,-.23,-1.21,0,348);
    g.drawImage(stain.canvas,0,0);
    g.restore();g.restore()
 }
 function over(g,img,s,t,m){
    if(m.key!=='spine')return;
    const p=s.kids[0],u=s.fx?.kind==='atPane'?s.fx.u:-1;
    g.save();
    for(let i=0;i<15;i++){
       const x=18+((17*i+11*S(i*3+t*.63))%198),y=265+((12*i+5*t)%75);
       dot(g,x,y,'#ffe7bc7d')
    }
    if(u>=.60&&u<.75)glow(g,139,284,99,'#b611174d');
    const v=E(u,.24,.56)*(1-E(u,.872,1));
    let q=g.createRadialGradient(p.x,p.y-36,26,p.x,p.y-36,251-86*v);
    q.addColorStop(0,'#0a061600');q.addColorStop(.61,'rgba(12,10,34,'+(.14+.1*v)+')');q.addColorStop(1,'#040412cf');
    box(g,0,0,352,651,q);glow(g,p.x,p.y-16,52,'#ffd38812');
    g.restore()
 }
 return {under,over,double}
})();
