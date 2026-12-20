'use strict';
// 二階の物干し廊下。窓の向こう、窓に触れるもの、こちら側の水滴を別々に描く。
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
       const touch=[0,1,2].map(i=>{const q=make(g,30,65);q.translate(15,24);palm(q,i*3);return q.canvas});
       cache.set(g.canvas,[sky.canvas,wood.canvas,stain,hang,touch,new Map()])
    }
    return cache.get(g.canvas)
 }
 // 手の腹と指先が別々の速さで押し付けられ、指の跡だけが垂れる。
 const marks=[
   [.085,50,229,1,1],[.236,189,222,-1,1],[.367,99,216,-1,1],[.419,81,238,1,1],
   [.505,39,208,-1,.8],[.505,111,234,-1,.9],[.505,171,231,-1,.82],[.51,207,235,1,-1],
   [.515,60,205,1,-.66],[.52,154,241,1,.74],[.52,81,210,-1,-.75],[.53,179,202,1,-.76]
 ];
 function palm(g,k){
    const b=(...a)=>box(g,...a),l=(...a)=>line(g,...a);
         l(1,4,-9,35,'#170f21',7);l(0,5,-7,37,'#332034',3);
         b(-5,-5,11,11,'#160e1a');b(-4,5,8,4,'#140d16');b(-6,-2,5,6,'#271322');
         b(-4,-4,8,5,'#66303e');b(-2,-2,5,7,'#4a1c30');
         b(-3,-1,2,3,'#9e5047');b(0,3,2,4,'#813432');
         for(let [a,f,h] of [[-5,-13,-5],[-5,-11,-15],[-2,-5,-20],[1,2,-22],[4,9,-17]]){

            l(a,-2,f*.76,h*.61+k,'#160d1a',3);l(f*.76,h*.61+k,f,h+k,'#150e1a',2);
            l(a,-2,f*.76,h*.61+k,'#9f514c');l(f*.76,h*.61+k,f,h+k,'#783343');
            b(f,h+k,2,3,'#c36456');dot(g,f,h+k,'#ffccc0')
         }
 }
 function hands(g,u,touch){
    for(let [at,x,y,dx,sy] of marks){
       let v=u-at;if(v<-.039)continue;
       const rise=E(v,-.039,0),down=E(v,0,.25),away=E(u,.737,.765);
       g.save();g.globalAlpha=rise;g.translate(x,R(y+4*down+(1-rise)*9));g.scale(dx,sy);
       const b=(...a)=>box(g,...a);
       if(away<1){
         g.globalAlpha=rise*(1-away);
         const k=(1-rise)*5+(1-E(v,0,.022))*3;
         g.drawImage(touch[Math.min(2,R(k/3))],-15,-24)
       }
       g.globalAlpha=rise*(1-E(u,.79,.94));
       for(let i=0;i<3;i++){
          let z=(3+i*3)+Math.min(v*48,20)*(.65+.28*S(x+i));b(-4+i*4,0,1,z,'#96222c');dot(g,-4+i*4,z,'#e8b69d')
       }
       g.restore()
    }
 }
 // 傾いた頬と二つの目。左右の瞼は同時には開かない。
 function visitor(g,u,ghost){
    if(u<.46||u>.753)return;
    // 眼を開き、首を起こし、ガラスに近づく。各段階だけ異なる原画が必要。
    const step=R(E(u,.617,.639)*2)+R(E(u,.675,.696)*2);
    if(!ghost.has(step)){
       const temp=make(g,126,86);
       temp.translate(47,37);
       reveal(temp,Math.min(1,.5*step),Math.max(0,.5*step-1));
       ghost.set(step,temp.canvas)
    }
    const pop=E(u,.465,.512),hit=E(u,.675,.696);
    g.drawImage(ghost.get(step),R(95+45*(1-pop)-4*hit),R(181-36*(1-pop)+hit*3))
 }
 function reveal(g,blink,hit){
    const n=random(23);
    g.save();
    const b=(...v)=>box(g,...v);
    for(let i=0;i<42;i++){
       const y=i-21,q=i/41,w=R(22*Math.sqrt(1-((i-20)/22)**2));
       b(-w,y,2*w,1,'#0a0811');
       b(w-3,y,28+q*29,1,'#110c19')
    }
    for(let i=0;i<46;i++){
       const sx=n(51)-25,h=n(24)+36;
       let col=['#090813','#17121f','#100c19','#0b0813','#242031'][i%5];
       for(let j=0;j<h;j++){
          let x=sx-S(j*.085+i*.42)*j*.08;
          b(x,-15+j,1+i%4,1,col)
       }
    }
    const k=1+hit*.26;
    // 水平走査線ごとに角度をずらして、頭をわずかに傾ける。
    g.scale(k,k);
    const row=(y,x,w,c)=>b(x+R(y*(.42-blink*.53)),y,w,1,c);
    const fill=(x,y,w,h,c)=>{for(let j=0;j<h;j++)row(y+j,x,w,c)};
    for(let i=-15;i<=17;i++){
       const w=R(Math.sqrt(1-((i+1)/19)**2)*(i>0?12-i*.11:12));
       row(i,-w,2*w+1,'#623949');row(i,-w+2,2*w-5,'#985351');
       row(i,-w+2,w+4,'#c2836d');row(i,-w+3,w,'#edc899');
       if(i>-10)row(i,n(w*2)-w,2,'#230c2448')
    }
    for(let q of [-1,1]){
       let x=q*6,y=(q===1&&blink<1)?-2:0;
       fill(x-5,y-5,10,7,'#814346');
       fill(x-4,y-6,8,9,'#432331');
       fill(x-5,y-4,10,5,'#140b15');fill(x-4,y-5,8,7,'#09050b');
       fill(x-3,y+1,1,7,'#6a0e1d');fill(x-2,y+3,1,9,'#9b1524');
       if(q<0){
          fill(x-2,y-3,5,4,'#d3bb95');fill(x-1,y-4,3,6,'#e8d5b3');
          if(blink>.55){
             fill(x-3,y-3,7,4,'#e6cab7');fill(x-2,y-4,5,6,'#fff4ce');fill(x,y-1,1,1,'#190514')
          }else{fill(x-1+R(hit),y-3,2,3,'#1e0c12');fill(x-1+R(hit),y-2,1,1,'#b20d1a')}
       }else {fill(x-4,y-3,9,7,'#0e0714');fill(x-2,y+2,1,7,'#530713');if(blink>.55)fill(x-1,y-2,1,1,'#ff3317')}
       for(let j=0;j<6;j++)row(y+2+j,x+q*4,1,'#240716aa')
    }
    fill(-1,4,3,1,'#634334');fill(-2,5,2,1,'#2e1422');fill(1,5,2,1,'#472535');
    for(let x=-10;x<=9;x++){
       const y=R(9-abs(x)*abs(x)*.057*blink+x*.21);
       const h=R(3-abs(x)*.21+hit*2.6);
       if(x<=-8&&!blink)continue;
       fill(x,y-1,1,h+2,'#7a1121');
       fill(x,y,1,h,'#130614');
       if(x%3&&x>-6&&x<7)fill(x,y,1,1+(x&1),'#ddaf8c');
       if(x===-6||x===-2||x===6)fill(x,y+h+1,1,5+n(6),'#6a0617')
    }
    for(let j=0;j<26;j++){
       let x=n(31)-15,y=-17-n(2),m=abs(x)+n(6);
       if(x>7||x<-10)m+=18;
       for(let i=0;i<m;i++)row(y+i,x+R(i*S(j)*.19),j%3?2:1,j%2?'#0e0a16':'#1c1722')
    }
    for(let i=0;i<6;i++){
      for(let j=-13;j<29;j++)row(j,R(3+2*i+S(j*.11+i)*2.1),i%2+1,'#0d0712')
    }
    g.restore()
 }
 function under(g,img,s,t,m){
    if(m.key!=='spine')return;
    const [sky,wood,stain,hang,touch,ghost]=material(g),u=s.fx?.kind==='atPane'?s.fx.u:-1;
    const shock=E(u,.464,.505)*(1-E(u,.743,.753));
    const echo=marks.reduce((v,[at])=>Math.max(v,u>=at?1-E(u,at,at+.044):0),0);
    g.save();
    g.drawImage(sky,0,172);g.save();g.beginPath();g.rect(21,185,196,63);g.clip();
    linen(g,t,hang);
    if(shock>0)box(g,0,173,240,95,'rgba(210,30,25,'+(.52*shock)+')');
    if(u>=0){
       stain.clearRect(0,185,240,63);
       visitor(stain,u,ghost);hands(stain,u,touch);
       g.drawImage(stain.canvas,0,185);
    }
    for(let a=0;a<5;a++){
        line(g,43*a+51,184,43*a+13,246,'#e4c9ba14',3);
        line(g,43*a+55,184,43*a+17,246,'#e4c9ba25')
    }
    if(echo>0)box(g,0,175,240,80,'rgba(238,196,161,'+echo*.18+')');
    g.restore();
    g.drawImage(wood,0,172);
    if(s.dusk?.atPane||u>.75){
      for(let [a,x,y] of marks){
         const off=R(((t*.34+a*13+x*.38)%1)**3*24),ey=y+off;
         box(g,x,ey-4,1,5,'#d0daef42');box(g,x,ey,2,3,'#131527ab');dot(g,x,ey,'#d2eafd')
      }
    }
    g.save();g.beginPath();g.rect(7,270,231,83);g.clip();
    g.globalCompositeOperation='source-over';
    for(let j=0;j<81;j++){
       if(j>=54&&j<=57)continue;
       for(let i=0;i<4;i++){
          const x=24+49*i+(i-2)*.08*j-.26*j;
          box(g,x,271+j,44+j*.061,1,'rgba('+(shock>.65?'229,21,19,':'245,163,119,')+((1-j/85)*(.22+.12*echo))+')')
       }
    }
    if(u>=0){
      // 物干し窓に落ちた影は、窓枠の内側まで延びる。
      g.save();
      g.globalCompositeOperation='source-over';g.globalAlpha=.35;
      g.transform(1,0,.24,-1.21,-15,347);
      g.drawImage(stain.canvas,0,0);
      g.restore()
    }
    g.restore();
    g.restore()
 }
 function over(g,img,s,t,m){
    if(m.key!=='spine')return;
    const p=s.kids[0],u=s.fx?.kind==='atPane'?s.fx.u:-1;
    g.save();
    for(let i=0;i<15;i++){
       const x=18+((17*i+11*S(i*3+t*.63))%198),y=265+((12*i+5*t)%75);
       dot(g,x,y,'#ffe7bc7d')
    }
    if(u>=.505&&u<.75)glow(g,139,284,99,'#b611174d');
    let q=g.createRadialGradient(p.x,p.y-36,26,p.x,p.y-36,251);
    q.addColorStop(0,'#0a061600');q.addColorStop(.61,'#0c0a2230');q.addColorStop(1,'#040412bf');
    box(g,0,0,352,651,q);
    glow(g,p.x,p.y-16,52,'#ffd38812');
    g.restore()
 }
 return {under,over}
})();
