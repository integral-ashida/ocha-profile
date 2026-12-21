'use strict';
// 夕暮れの渡り廊下。窓枠と窓に残っている姿は別々に動く。
// 伏し目や目線だけで判断させない。背、横顔、全面の両手と床の光が一緒に変わる。
const Watcher=(()=>{
 const R=Math.round, S=Math.sin, C=Math.cos, pi=Math.PI;
 const sat=v=>Math.min(1,Math.max(0,v)), ease=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
 const noise=i=>{let v=S(i*37.912+3.48)*41575.488;return v-Math.floor(v)};
 const box=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
 function line(g,c,x,y,u,v){
    const steps=Math.max(1,Math.abs(R(u)-R(x)),Math.abs(R(v)-R(y)));
    for(let i=0;i<=steps;i++)box(g,c,x+(u-x)*i/steps,y+(v-y)*i/steps)
 }
 function oval(g,c,x,y,a,b){
    for(let i=-b;i<=b;i++){
      let d=R(a*Math.sqrt(1-i*i/((b+.22)*(b+.22))));box(g,c,x-d,y+i,2*d+1)
    }
 }
 function halo(g,x,y,r,col){
    let k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,col);k.addColorStop(1,col.slice(0,7)+'00');box(g,k,x-r,y-r,r*2,r*2)
 }
 function fade(g,top,bot,...cols){
    const k=g.createLinearGradient(0,top,0,bot);cols.forEach((c,i)=>k.addColorStop(i/(cols.length-1),c));return k
 }
 function pixels(g,x,y,rows,pal,dir=1){
    for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
       let c=pal[rows[i][j]];if(c)box(g,c,x+dir*j,y+i)
    }
 }
 const tiles=new Map();
 function tile(g,name,w,h,draw){
    if(!tiles.has(name)){
      let a=typeof document==='object'?document.createElement('canvas'):new g.canvas.constructor(w,h);
      a.width=w;a.height=h;
      const b=a.getContext('2d');b.imageSmoothingEnabled=false;draw(b);
      tiles.set(name,a)
    }
    return tiles.get(name)
 }
 function rim(g){
   // 内側から金、錆、黒鉄、木。半円の欄間には扇形の細い桟。
   const edge=['#0c0815','#3a2130','#5f3e39','#b07852','#784638','#2e1a27','#170e1a','#754032','#c1814b','#321d26','#160d1a'];
   for(let k=0;k<11;k++){
      const w=34-k;
      for(let x=-w;x<=w;x++){
         const y=R(26-(25-k)*Math.sqrt(1-(x/(w+.23))**2));
         if(k<7)box(g,edge[k],x,y,1,x*x>w*w-2?80-y:3);
         if(k===7)box(g,edge[7],x,y);
      }
   }
   for(let z of [-1,1]){
      for(let q=0;q<7;q++)box(g,edge[q],(34-q)*z,25,1,55);
      box(g,'#08071180',z*27,29,1,49);
      for(let i=0;i<9;i++){
        let y=30+i*5;
        box(g,i%2?'#d49b644e':'#2a1828b8',z*(29+i%3),y,1,4)
      }
      let L=z===1?27:-35;
      for(let offset of [23,73])for(let i=0;i<5;i++){
        box(g,['#1a111e','#996449','#664336','#462634','#150d18'][i],L,offset+i,9)
      }
      box(g,'#916146',16*z-1,26,3,53);
      box(g,'#231424',16*z-1+(z===1?1:0),27,2,52);box(g,'#100b1980',16*z+2,28,1,52);
      for(let i=0;i<2;i++){
        let a=.61+i*.54;
        line(g,'#221426',0,26,z*27*C(a),27-19*S(a));
        line(g,'#a0694d90',1,25,1+z*27*C(a),26-19*S(a))
      }
      for(let v=0;v<30;v++){
        let a=v/19;box(g,'#352035',z*11*C(a),26-9*S(a));
        box(g,'#ab7557',z*11*C(a),25-9*S(a))
      }
   }
   for(let y=0;y<5;y++)box(g,['#412034','#a8754a','#502a2a','#20131f','#09061280'][y],-29,24+y,59);
   // 下枠の錠
   for(let k=0;k<6;k++)box(g,['#291322','#b87950','#744633','#482a2e','#231523','#070410'][k],-36,78+k,73);
   for(let y of [23,77]){box(g,'#170e19',-4,y,9,3);box(g,'#7f4632',-3,y,7,2);box(g,'#c28d5e',-2,y,3);box(g,'#694437',-1,y+2,3)}
   pixels(g,-3,0,['..101..','..131..','.12421.','0134310','.12321.','..121..','...1...'],['#170d1a','#38212b','#714130','#c28c5e','#efca80']);
 }
 function sky(g,warm){
   const gold=warm===1, cold=!warm;
   const light=cold?'#ffce8c':gold?'#ffcb70':'#e3332d';
   const k=fade(g,7,70,...(cold?['#191531','#282352','#584569','#d77a74','#fabc86','#51446b']:gold?['#49203c','#933948','#e6694b','#ffad62','#ffdb90','#923337']:['#140715','#510f2a','#8a1f30','#c53d2c','#811d24','#180b18']));
   for(let x=-28;x<=28;x++){
     let y=R(26-19*Math.sqrt(1-x*x/805));box(g,k,x,y,1,79-y);
   }
   const sunx=-22;
   halo(g,sunx,48,12,light+'4b');oval(g,light,sunx,48,5,5);oval(g,cold?'#ffedc3':gold?'#fff0a6':'#ffa46d',sunx,48,4,4);
   for(let i=0;i<25;i++){
      let x=noise(i)*45-26,y=31+R(noise(i+81)*17);
      box(g,i%4?'#fcb1835b':'#64365753',x,y,2+R(noise(i+17)*7))
   }
   for(let j=0;j<3;j++)for(let x=-28;x<29;x++){
      const y=R(49+j*6+4*S(x*.133+j*3)+noise(141+x*5+j)*5);
      let c=(cold?['#594359','#29223c','#131329']:gold?['#8e3940','#601f31','#280e23']:['#561728','#2c0c1b','#110918'])[j];
      box(g,c,x,y,1,78-y);
      if(x%4===0){
        for(let h=0;h<6;h++){
           let w=R(h*.33);box(g,c,Math.max(-28,x-w),y-6+h,Math.min(2*w+1,29-x+w))
        }
      }
   }
   for(let z of [-1,1]){
     let c=cold?'#171426':'#190d1b';
     line(g,c,z*27,69,z*23,45);line(g,c,z*24,49,z*25,37);
     line(g,c,z*27,66,z*24,45);line(g,c,z*24,53,z*13,41);
     line(g,c,z*22,51,z*21,42);line(g,c,z*26,62,z*20,56);
     for(let i=0;i<20;i++){
       let x=14+R(noise(19+i)*12),y=44+R(noise(17+i)*4);
       box(g,c+'99',x*z,y,2,1)
     }
   }
 }
 const P=['#070712','#100e1e','#1b1828','#282434','#453c49','#73636a','#a0807f','#c8aba0','#ebc6aa','#332838','#30354d','#435475','#607ba3','#94acce','#c4d4e6'];
 function back(g,k){
    const a=(x,y,w,h,i)=>box(g,P[i],x,y,w,h);
    // 肩甲骨、肩紐、巻き込んだ髪の毛先。
    for(let i=0;i<20;i++){
      let w=R(6+Math.abs(i-7)*.38);
      let y=58+i;
      a(-w-1,y,2*w+3,1,1);
      a(-w,y,2*w+1,1,i<7?11:10);
      a(-w,y,1,1,13);a(-w+1,y,2,1,12);a(w-2,y,2,1,11);
      if(i>8&&i<19){a(-2-R((i-8)*.23),y,2,1,12);a(1,y,1,1,11)}
    }
    a(-5,58,11,3,6);a(-3,56,7,4,5);
    a(-6,65,13,1,13);a(-3,66,7,1,10);
    for(let z of [-1,1]){
       line(g,P[1],z*8,59,z*10,74);line(g,P[6],z*7,59,z*9,73);line(g,P[7],z*6,59,z*8,72);
       a(z===-1?-6:4,57,2,5,13);
       a(z===-1?-6:4,61,2,4,12)
    }
    oval(g,P[0],0,47,11,12);
    for(let i=0;i<22;i++){
       let w=R(10.4*Math.sqrt(1-Math.max(0,9-i)**2/91))+(i>=13?1:0);
       if(i>18)w-=i-18;
       a(-w,36+i,2*w+1,1,1);a(-w,36+i,2,1,3);a(-w,36+i,1,1,5);
       a(-w+2,36+i,w-1,1,2);a(w-1,36+i,1,1,4)
    }
    for(let i=0;i<10;i++){
       const x=-9+i*2;
       line(g,P[i%4===0?3:2],x,44-S(i)*2,x-1,50+S(i)*2);
       box(g,i<5?'#4e4653':'#352e3f',x,42+S(i)*1.2,2,i%2+1);
       a(x,55,2,3+(i%3),i%2===1?1:2)
    }
    if(k){
       // 横顔。正面へ向く直前にも白い頬が見える。
       const c=[-7,-3,1,6,8,9];
       let x=c[k-1],w=10-x;
       a(x,45,w,10,5);a(x,45,w-1,9,7);a(x,51,w+1,2,6);a(x,54,w-3,2,6);
       a(x-1,43,2,6,1);a(x+2,44,1,3,2);a(8,47,2,3,1);
       if(k>=4){a(x,47,2,3,1);a(10,51,2,2,7)}
    }
 }
 const chill=['#080410','#140b17','#221020','#311726','#452532','#673a46','#84505b','#a8837d','#c9b1a4','#d9cdbd','#675355','#a18a87','#61303a','#801022','#ba2830','#f07862'];
 const fingers=[
   '........6...',
   '.......686..',
   '....67.696..',
   '....89.686..',
   '.67.78.586..',
   '.68.79.685..',
   '.67.68.675.7',
   '.68658.674.8',
   '.67868568557',
   '..6877567457',
   '..6877676457',
   '..5888677467',
   '...798778456',
   '...788667765',
   '67..88766755',
   '.87767656665',
   '.67777765665',
   '..6787785565',
   '...577887665',
   '....56676666',
   '.....5666655',
   '......456664',
   '......455554',
   '......456554',
   '......446664',
   '......446675',
   '......456775',
   '.......56775',
   '.......56766'
 ];
 function press(g){
    const d=(x,y,w,h,i)=>box(g,chill[i],x,y,w,h);
    // 顎の影に重なる襟。
    oval(g,'#080812',0,81,26,17);
    oval(g,'#272238',0,81,25,15);
    oval(g,'#505671',0,81,23,13);
    oval(g,'#221825',1,68,10,6);
    box(g,'#21111d',-7,59,15,11);box(g,'#3e2230',-5,63,11,8);
    for(let z of [-1,1]){
       line(g,'#7e8390',z*8,72,z*13,68);line(g,'#657087',z*9,73,z*16,67);
       line(g,'#a29293',z*6,73,z*12,69)
    }
    // 髪を板ガラスに沿わせたときに残る左右の短い毛束。
    oval(g,chill[0],0,42,23,26);
    for(let j=0;j<39;j++){
      let y=28+j,r=R(21+S(.15*j)*2-j*.011);
      if(j>30)r-=j-30;
      d(-r,y,r*2+1,1,0);
      d(-r,y,1,1,4);d(r,y,1,1,2)
    }
    for(let i=0;i<21;i++){
       let z=i%2?1:-1,h=R(49+S(i*4)*4);
       let x=z*(13+i%11);
       line(g,i%3?'#130c17':'#271322',x,h,x-z,66+noise(i)*5);
       line(g,'#241020',x-z,h,x-z*2,62+noise(i+2)*7)
    }
    // 前髪の下から頬にかけて。眼窩と鼻筋、引いた唇。
    for(let j=0;j<=33;j++){
      let y=33+j;
      let r=R(14.8-.078*j-(j>19?Math.pow((j-19)/14,1.6)*10:0));
      let x=R(-r+S(j*.15)*.65);
      d(x-1,y,r*2+2,1,2);
      d(x,y,r*2,1,j<5?4:5);
      d(x+1,y,r*2-3,1,j<7?5:6);
      d(x+2,y,r+1,1,j<6?6:7);
      if(j>8&&j<25){
         d(x+1,y,4,1,8);d(x+r+2,y,4,1,7);
         d(x+r*2-4,y,3,1,5);
      }
    }
    for(let i=0;i<17;i++){
       let x=-15+i*2;let b=R(35+2*S(i*2.13)+S(i)*1.5);
       d(x,24,2,b-23,0);d(x,b,1,1+i%4,1);
       d(x+1,b+1,1,1+i%2,4);
       if(i%3===0)line(g,'#190c17',x+1,26,x+3,33+i%7)
    }
    // 一方の目のわずかなずれを残す。
    for(let z of [-1,1]){
       const x=z*7,y=43+(z===1?1:0);
       oval(g,'#714850',x,y,6,6);
       oval(g,'#492535',x,y,6,5);
       oval(g,'#2f0f20',x,y,5,5);
       oval(g,'#110716',x,y,5,4);
       oval(g,'#040309',x,y,4,3);
       line(g,'#361523',x-4,y+3,x+3,y+5);
       line(g,'#4a232e',x+z*3,y-4,x-z*2,y-5);
       line(g,'#200c19',x+z*5,y-4,x-z,y-6);
       d(x-z*4,y+6,1,1,5);d(x+3,y+7,1,1,7);
       let n=z===1?12:7;
       for(let j=0;j<n;j++){
           let k=x-z+R(1.5*S(j*.39));
           d(k,y+4+j,1,1,12);d(k-1,y+3+j,1,1,13);
           if(j<n-5)d(k,y+4+j,1,1,j%4===0?14:13);
           if(j<3)d(k-2,y+4+j,1,1,12)
       }
       d(x+z*2,y+4,1,3,13);d(x+z*3,y+7,1,1,12);
       d(x+z,y+5,1,1,13)
    }
    d(-1,41,2,5,7);d(-1,45,1,8,8);d(0,48,1,4,7);d(1,48,1,6,5);
    d(-2,52,1,1,7);d(-3,53,6,1,5);d(-2,53,1,1,3);d(1,53,2,1,3);d(-1,54,3,1,6);
    d(-5,58,10,1,4);d(-4,57,7,1,5);d(-3,58,5,3,1);d(-5,58,3,1,2);d(2,58,3,1,2);
    d(-2,57,2,1,3);d(-2,60,3,1,0);d(-3,61,5,1,5);
    d(0,62,1,2,5);d(-2,63,2,1,7);d(3,62,1,1,4);
    for(let z of [-1,1]){
      pixels(g,z*16,z===1?42:37,fingers,chill,z);
      box(g,'#4017287a',18*z,z===1?56:51,8,2)
    }
 }
 function gaze(g,x,y,dx){
    for(const z of [-1,1]){
       const X=x+z*7+dx,Y=y+43+(z===1?1:0);
       halo(g,X,Y,4,'#af0a148a');box(g,'#ff383a',X-1,Y,2,2);box(g,'#fffadd',X,Y)
    }
 }
 function base(g,key,draw){
   return tile(g,key,74,84,b=>{b.translate(37,0);draw(b)})
 }
 const moodStart=f=>f?.kind==='race25'&&f.u>.09;
 const pane=o=>typeof o.id==='string'&&o.id.startsWith('eyePane');
 const phase=e=>!e?0:e.phase==='look'?1:e.phase==='back'?0:e.phase==='away'?1-e.u:e.u;
 function prop(g,img,s,t,o){
    if(!pane(o))return false;
    const fx=s.fx;
    const chase=s.rush?.type==='dusk25'||fx?.kind==='wave25';
    const passed=chase?(fx?.kind==='wave25'?fx.x:s.rush.x)-o.x+3:-Infinity;
    const first=chase&&o.id==='eyePane0';
    let e=s.eye;
    if(fx?.kind==='seen25'&&Math.abs(fx.x-o.x)<5)e={phase:'look',u:1};
    if(o.id==='eyePane0'&&moodStart(fx))e=fx.u<.36?{phase:'turn',u:ease(.095,.37,fx.u)}:{phase:'look',u:1};
    if(first||passed>-33)e={phase:'look',u:1};
    const a=phase(e),look=e&&(e.phase==='look'||a>.98);
    const x=R(o.x),y=R(o.y)-84;
    g.save();g.imageSmoothingEnabled=false;g.translate(x,y);
    g.drawImage(base(g,'night',b=>sky(b,0)),-37,0);
    if(a>0){
       g.globalAlpha=ease(0,.34,a);
       g.drawImage(base(g,'gold',b=>sky(b,1)),-37,0);
       g.globalAlpha=ease(.57,.95,a);
       g.drawImage(base(g,'blood',b=>sky(b,2)),-37,0);
       g.globalAlpha=1;
    }
    g.save();g.beginPath();g.rect(-28,23,57,55);g.clip();
    const closest28=118+Math.max(0,Math.min(4,Math.round(((e?.target28??e?.rabbit??s.kids[0].x)-118)/126)))*126;
    if(e&&(s.room!=='watch25'||o.x===closest28)){
       if(look){
          g.drawImage(base(g,'face',press),-37,0);
          gaze(g,0,0,Math.max(-2,Math.min(2,R((s.kids[0].x-x)/51))));
       }else{
          const k=a<.3?0:a<.44?5:a<.68?4:a<.84?3:2;
          const w=37+R(6*ease(.45,.84,a)+14*ease(.84,1,a));
          g.drawImage(base(g,'child'+k,b=>back(b,k)),-w,-R((w-37)*1.69)+R(S(t*2.08)*.67),2*w,R(84*w/37));
       }
    }
    g.globalAlpha=look?.2:.79;
    for(let i of [-1,1]){
       line(g,'#fdedd748',i*21,28,i*21-4,42);line(g,'#fdedd72f',i*21+1,28,i*21-3,42);
       line(g,'#e1e4ff3c',i*9,32,i*9-5,49);line(g,'#e1e4ff1f',i*11,33,i*11-5,50)
    }
    g.restore();
    g.drawImage(base(g,'frame',rim),-37,0);
    if(first||passed>=0||(s.room==='run25'&&s.dusk?.clear25)){
       const dark=first||passed===-Infinity?1:ease(0,45,passed);
       g.globalAlpha=.84*dark;
       box(g,'#05030c',-26,28,53,50);
       g.globalAlpha=1;
       const broken=base(g,'broken',b=>{
          cracks(b,0,45,1);
          poly(b,[-25,31,-11,42,-7,31,1,48,15,32,12,44,26,38,18,53,24,58,14,57,7,73,0,60,-21,70,-14,55,-24,47,-16,44],'#06040ce1','#a9a2b6ac')
       });
       g.globalAlpha=.71+.29*dark;g.drawImage(broken,-37,0);g.globalAlpha=1;
       if(first&&passed<0){
          const u=ease(-150,0,passed);
          g.globalAlpha=1-u;
          g.drawImage(fragment(g),R(-49-42*u),R(7+52*u));
          g.restore();return true
       }
       if(passed>=0&&passed<56){
          g.globalAlpha=1-ease(26,56,passed);
          spray(g,0,45,ease(0,65,passed),15,false)
       }
    }
    g.restore();return true
 }
 function poly(g,verts,c,stroke){
   g.beginPath();g.moveTo(R(verts[0]),R(verts[1]));
   for(let i=2;i<verts.length;i+=2)g.lineTo(R(verts[i]),R(verts[i+1]));
   g.closePath();
   if(c){g.fillStyle=c;g.fill()}
   if(stroke){g.lineWidth=.85;g.strokeStyle=stroke;g.stroke()}
 }
 function lightStream(g,m,e,t,cx){
   let k=phase(e),edge=e.phase==='look'||k>.98,warn=k>.13;
   let warmth=ease(.10,.32,k),lit=1-S(2*pi*(t%2)/2)*.06+sat(e.alarm||0)*.5;
   // 三本の光の帯は桟の足元に重ねる。帯が暗くなる間は前を向いていない。
   g.save();
   let foot=96,roomBottom=m.h-4;
   g.beginPath();g.rect(8,8,m.w-16,roomBottom-8);g.clip();
   for(let o of m.items){
      if(!pane(o)||o.x+115<cx||o.x-115>cx+416)continue;
      const x=R(o.x);
      g.globalAlpha=lit*.58;
      halo(g,x,85,85,edge?'#d30f325d':warn?'#ee623339':'#648bda32');
      const alpha=lit*(edge?.46:warn?(.08+.32*warmth):.19);
      g.globalAlpha=alpha;
      const light=fade(g,foot,roomBottom,edge?'#e31017ae':warn?'#ff9159a8':'#9db8e37c',edge?'#9d0c3380':warn?'#df663574':'#7ba5cf65',edge?'#82031a16':warn?'#932d340e':'#7996db16');
      for(let [a,b] of [[-28,-17],[-14,15],[18,28]]){
          const z=(roomBottom-foot)*.22;
          poly(g,[x+a,foot,x+b,foot,x+b*1.39+z,roomBottom,x+a*1.39+z,roomBottom],light);
      }
      g.globalAlpha=.52;
      for(let i=0;i<14;i++){
         const p=R(x+noise(x+i)*61-30+S(t+i)*3),v=(t*9+i*33)%74;
         box(g,edge?'#ff6567a3':warn?'#ffd875a8':'#d4ccff8f',p+v*.14,foot+v)
      }
   }
   g.restore()
 }
 function cracks(g,x,y,k){
    g.save();g.beginPath();g.rect(x-27,y-19,55,52);g.clip();
    for(let i=0;i<12;i++){
       const a=.3+i*.524,s=18+noise(i)*22;
       const dx=C(a),dy=S(a);
       let prev=[x,y];
       for(let j=0;j<4;j++){
          let f=(j+1)*.25*s*k,dev=(noise(j+i*7)*8-4)*k;
          let q=[x+f*dx-dev*dy,y+f*dy+dev*dx];
          line(g,'#050512d3',...prev,...q);
          if(j<3)line(g,'#bee6eeab',prev[0]+1,prev[1],q[0]+1,q[1]);
          if(j===2)line(g,'#baa9c48b',...q,q[0]-dy*6+dx*4,q[1]+dx*8+dy*5);
          prev=q
       }
    }
    g.restore()
 }
 function spray(g,x,y,k,n,forward){
    let a=Math.pow(k,.63);
    for(let i=0;i<n;i++){
       const th=i*2.397;
       const vel=14+noise(i+14)*74,h=1+noise(i*3)*5;
       const px=x+vel*a*C(th)+(forward?47*a:0),py=y+vel*a*S(th)+k*k*(forward?48:31);
       let spin=th+S(i*3.24)*k*10;
       let u=C(spin)*h,v=S(spin)*h;
       poly(g,[px-u,py-v,px+u,py+v,px-v*.67,py+u*.67],i%3?'#acb5ca5c':'#b529466f');
       line(g,(i%2)?'#fff8fb':'#98c8e5be',px-u,py-v,px+u,py+v)
    }
 }
 function faceTile(g){
    return base(g,'faceLight',b=>{press(b);gaze(b,0,0,0)})
 }
 function fragment(g){
    return base(g,'breakout',b=>{
       const edge=[-19,15,-1,8,21,14,32,29,25,47,30,60,22,54,25,74,15,68,9,81,-3,71,-14,80,-12,68,-29,77,-23,65,-33,48,-29,19];
       b.save();poly(b,edge,'#0b0611');b.clip();b.drawImage(faceTile(g),-37,0);b.restore();
       poly(b,edge,null,'#9d8289a1');
       for(const z of [-1,1]){
          line(b,'#e3c5d7b8',20*z,69,26*z,74);
          line(b,'#c3c8efad',31*z,58,27*z,44);
          line(b,'#eaa8b2bd',8*z,78,3*z,73)
       }
    })
 }
 function breach(g,f,p,t,cx,cy,m){
    const u=f.u,x=f.x,y=(m.items.find(o=>pane(o)&&Math.abs(o.x-x)<4)?.y||96)-39;
    let q=ease(.15,.63,u),h=ease(.25,.69,u);
    const X=x+(p.x-x)*q,Y=y+(p.y-y-12)*q;
    g.save();g.imageSmoothingEnabled=false;
    box(g,'rgba(5,2,13,'+(.85*ease(0,.52,u))+')',cx,cy,416,312);
    if(u<.40){
       g.save();g.globalAlpha=1-ease(.31,.4,u);
       halo(g,x,y,85,'#db1c34a1');g.drawImage(faceTile(g),x-37,y-45);
       cracks(g,x,y,ease(.03,.22,u));g.restore()
    }
    if(u>.14){
       const glow=ease(.14,.23,u)*(1-ease(.26,.34,u));
       g.save();g.globalAlpha=glow*.66;
       halo(g,x,y,79,'#f1e6ffff');g.restore();
       g.globalAlpha=ease(.14,.25,u);
       // 砕けた破片が重なった時に一枚の顔ができる。
       let n=Math.min(1,h*1.7),z=1+ease(.35,.76,u)*.87,face=faceTile(g);
       const r=R(4*S(87*t)*Math.max(0,q-h));
       for(let i=0;i<16;i++){
          const angle=j=>pi*2*j/16+.24*noise(j%16+33);
          const a=angle(i),b=angle(i+1);
          const len=45+R(13*noise(i)),stretch=S((q-h)*pi)*24;
          const dx=R(stretch*C(a)*(1+.7*noise(i))),dy=R(stretch*S(a)*(1+noise(i)));
          const px=X+dx+r,py=Y+dy;
          g.save();
          poly(g,[px,py,px+len*C(a)*z,py+len*S(a)*z,px+len*C(b)*z,py+len*S(b)*z],'#080611',n<.91?'#adb3ce9d':'#3b16322a');g.clip();
          g.drawImage(face,px-37*z,py-44*z,R(74*z),R(84*z));
          g.restore();
       }
       g.globalAlpha=1;
       if(u<.60)spray(g,x,y,ease(.15,.68,u),53,true);
       if(h>.62)spray(g,X,Y,ease(.49,.83,u),27,false)
    }
    box(g,'rgba(5,3,7,'+ease(.70,.97,u)+')',cx,cy,416,312);g.restore()
 }
 // ガラスの割れる面。小さい三角形のなかにだけ違う時刻の反射を写す。
 function splinters(g){
    const face=faceTile(g);
    return tile(g,'fracture',194,136,b=>{
       let sets=[];
       for(let y=0;y<=8;y++){
          let row=[];
          for(let x=0;x<=10;x++){
             const i=y*32+x;
             row.push([R(x*19+(x===10?0:(noise(i)*16-8))-Math.abs(y-4)*3),R(y*17+(noise(i+600)*15-7))])
          }
          sets.push(row)
       }
       for(let y=0;y<8;y++)for(let x=0;x<10;x++){
          const a=sets[y][x],d=sets[y+1][x],k=sets[y][x+1],c=sets[y+1][x+1];
          let count=0;
          for(let tr of (x+y)%2?[[...a,...k,...c],[...a,...d,...c]]:[[...a,...k,...d],[...k,...d,...c]]){
             let i=x*17+y*77+1113*(count++),n=noise(i);
             const shade=['#180c1c','#1a152b','#471529','#23142a','#2c1730','#090714','#210e1c','#490e24'][Math.floor(n*8)];
             b.save();poly(b,tr,shade);b.clip();
             if(n>.44){
                let mirror=n>.82?-1:1;
                b.translate(a[0]+9,a[1]+7);b.scale(mirror,1);
                b.drawImage(face,-37+R((noise(i+42)-.5)*33),-44+R((noise(i+72)-.5)*21))
             }
             b.restore();poly(b,tr,n<.87?'#10061957':'#daf1ff37',n>.7?'#ffb1a998':'#131029');
             if(n>.44)line(b,n>.84?'#ffefe3':'#93a3c6a8',tr[0],tr[1],tr[2],tr[3]);
          }
       }
    })
 }
 function wave(g,s,t,m,cx,cy,dead){
    const p=s.kids[0],u=dead?s.fx.u:0,v=ease(.035,.77,u);
    const x=R(dead?s.fx.x+Math.max(90,p.x-s.fx.x+105)*v:s.rush.x);
    const top=96,bottom=Math.max(157,Math.min(m.h-4,210)),middle=(bottom+top)>>1;
    g.save();g.imageSmoothingEnabled=false;
    g.beginPath();g.rect(4,3,m.w-8,bottom-2);g.clip();
    const edge=Math.min(x+10,cx+416);
    if(edge>cx){
       let spill=fade(g,24,95,'#03021000','#060411df');box(g,spill,cx,20,R(edge-cx),76);
       box(g,'#060310',cx,96,R(edge-cx)-28,bottom-96);
    }
    halo(g,x-25,middle,131,'#ae173440');halo(g,x-2,middle,76,'#f8213f43');
    let shift=R(S(t*48)*1.5);
    for(let i=0;i<3;i++){
      let ax=x-56-i*58+R(S(i+t*9)*3),ay=middle-55+R(S(i+34+t*7)*17);
      g.globalAlpha=[.96,.77,.27][i];
      g.drawImage(faceTile(g),ax-41,ay-26,84,124)
    }
    g.globalAlpha=1;
    // 手前の一枚だけがこちらを向いたまま動かない。
    const shards=splinters(g);
    g.save();
    g.beginPath();g.rect(x-217,top-24,216,bottom-top+25);g.clip();
    g.drawImage(shards,x-191+shift,middle-65+R(S(7*t)*5));
    let px=x-44,py=middle-3;
    g.save();
    poly(g,[px-18,py-24,px+3,py-30,px+15,py-19,px+28,py-5,px+10,py+28,px-12,py+30,px-24,py-11],'#090610','#d68485');g.clip();
    g.drawImage(faceTile(g),px-37,py-44);g.restore();
    for(let j=0;j<13;j++){
       let off=R(noise(21+j)*10);
       let y=top+j*(bottom-top)/13,x0=x-19-off,x1=x+R(noise(j)*15)-10;
       const tip=y+S(t*16+j*32)*6;
       poly(g,[x0,y-14+R(noise(j+4)*14),x1,tip,x0-9,y+12,x0+5,y+2],j%5===0?'#95152ecc':'#312e43cf');
       line(g,j%2?'#ffdcd1':'#a3b3ccee',x0,y-7,x1,tip);
       line(g,'#ac6a79a1',x0-9,y+8,x1,tip)
    }
    g.restore();
    for(let i=0;i<45;i++){
       let f=(noise(i)+t*(1.2+noise(i+80)*1.8))%1;
       let px=x+R(f*24)-14,py=top+noise(i+2)*(bottom-top-8)+5+10*f*f-9*f;
       let h=R((1-f)*4);
       line(g,i%4?'#ddccebbe':'#f7494ac9',px-h,py-S(i+f)*h,px,py)
    }
    if(dead){
       spray(g,p.x,p.y-13,ease(.10,.73,u),37,true);
       const a=ease(.14,.41,u)*(1-ease(.42,.65,u));
       g.save();g.globalAlpha=a*.49;halo(g,p.x,p.y-13,93,'#ff243adf');g.restore()
    }
    g.restore();
    if(dead)box(g,'rgba(5,2,10,'+ease(.47,.93,u)+')',cx,cy,416,312)
 }
 function firstHit(g,s,t,m,cx,cy){
    const u=s.fx.u,o=m.items.find(pane);
    if(!o||u<.3)return;
    const x=o.x,y=o.y-40;
    g.save();
    if(u>.37&&u<.84)cracks(g,x,y,ease(.37,.56,u));
    if(u>.65){
       const v=ease(.655,1,u),h=ease(.66,.87,u);
       g.save();g.globalAlpha=h;
       box(g,'#05030c',x-26,y-14,53,48);
       g.drawImage(fragment(g),R(x-37-v*12),R(y-45+v*8));
       g.restore();
       g.globalAlpha=1-ease(.82,1,u);
       spray(g,x,y,h*.56,38,false);
       halo(g,x,y,81,'#f86b703e')
    }
    g.restore()
 }
 function over(g,img,s,t,m,cx,cy){
    const kind=s.fx?.kind;
    if(kind==='race25')firstHit(g,s,t,m,cx,cy);
    if(s.eye)lightStream(g,m,s.eye,t,cx);
    if(kind==='seen25')breach(g,s.fx,s.kids[0],t,cx,cy,m);
    if(kind==='wave25'||s.rush?.type==='dusk25')wave(g,s,t,m,cx,cy,kind==='wave25')
 }
  // 廊下と水盤に同じ継ぎ手を付けた管を通す。家具や人よりも奥の固定レイヤー。
 function under(g,img,s,t,m){
    if(m.key!=='basin25'&&m.key!=='watch25')return;
    const basin=m.key==='basin25',o=m.items.find(i=>i.id===(basin?'wellMoon':'grate'));
    if(!o)return;
    const w=m.w,h=m.h,start=basin?o.x+24:7,end=basin?w-7:o.x-43;
    const pic=tile(g,'pipe'+m.key,w,h,b=>{
      const colors=['#130e19','#633f32','#986249','#694237','#352128','#160e1c','#040512'];
      const copper=['#0b0914','#683f34','#b7724e','#855035','#4f2b2b','#22151f','#080612'];
      function horiz(x,y,width,ring){
         box(b,'#00010b65',x,y-3,width,10);
         for(let i=-3;i<4;i++)box(b,(ring?copper:colors)[i+3],x,y+i,width);
         for(let i=3;i<width-2;i+=7)box(b,noise(i)>.35?'#ca916646':'#200f2988',x+i,y-1,1+R(noise(i+4)*4))
      }
      function joint(x,y){
         box(b,'#100b18',x-3,y-5,7,11);box(b,'#724536',x-2,y-4,5,9);
         box(b,'#c89467',x-2,y-3,5);box(b,'#211822',x-2,y+2,5);box(b,'#352133',x+1,y-4,1,9);
         box(b,'#8d6a4c',x-1,y)
      }
      let y=98,turn=basin?start:end,low=o.y-23;
      horiz(start,y,end-start);
      for(let j=-3;j<4;j++)box(b,colors[3-j],turn+j,y,1,low+1-y);
      if(!basin){
          horiz(turn,low,o.x-16-turn,true);joint(turn+9,low)
      }
      for(let x=basin?start+15:32;x<end-8;x+=65)joint(x,y);
      for(let i=0;i<2;i++){
         const ry=i===0?y:low;
         box(b,'#140e1b',turn-4,ry-4,9,9);box(b,'#7a5139',turn-3,ry-3,7,7);
         box(b,'#bd8660',turn-3,ry-2,7,1);box(b,'#3d2427',turn-3,ry+1,7,2);
         box(b,'#bd8660',turn-1,ry,1)
      }
      if(!basin)joint(11,98);else joint(w-11,98)
    });
    g.drawImage(pic,0,0);
    if(s.fx?.kind==='drain'){
      const u=s.fx.u;
      for(let j=0;j<4;j++){
         let x=R(start+(end-start)*((u*1.43+j*.045)%1));
         box(g,'#9ec9f48a',x,97,4)
      }
    }
 }
 // 大窓を二度のぞいた時だけ。太陽の下のガラスに直接映す。
 function peek(g,img,u){
    const scale=g.canvas.width/416;
    const approach=ease(.06,.29,u),hit=ease(.57,.62,u),second=ease(.755,.78,u);
    const jolt=hit*(1-ease(.62,.705,u))+second*(1-ease(.78,.90,u));
    g.save();g.scale(scale,scale);g.imageSmoothingEnabled=false;
    if(hit>0){
       g.globalAlpha=.47*hit;
       box(g,'#0c0010',0,0,416,312);
       g.globalAlpha=1;
       halo(g,209,151,107,'#bd16394a')
    }
    g.translate(209,100);
    g.beginPath();g.rect(-40,0,79,100);g.clip();
    const x=R(1.6*jolt*S(u*227));
    if(u<.584){
       const size=R(38+approach*28+16*hit),dir=u<.47?96:32;
       g.globalAlpha=approach*.95;
       halo(g,0,65,43,'#ff9b5845');
       g.drawImage(img.sana,32,dir,32,32,-(size>>1),92-size,size,size)
    }else{
       const z=1.08+.34*hit+.21*second+.12*jolt;
       const w=R(37*z),h=R(84*z),y=R(46-44*z-2*jolt);
       g.drawImage(faceTile(g),x-w,y,w*2,h);
       g.globalAlpha=.18+.47*jolt;
       for(let s of [-1,1])halo(g,s*30,56,15,'#f6bd9d8f')
    }
    g.globalAlpha=approach*(1-hit*.38);
    for(const j of [-29,-27,10,11])line(g,'#ffe8b632',j,2,j+32,98);
    g.globalAlpha=1;
    if(second>0){
       g.globalAlpha=.65+.3*jolt;
       cracks(g,31,58,ease(.775,.84,u));
       if(u>.8){
         g.globalAlpha=.52;
         cracks(g,-32,41,ease(.8,.89,u))
       }
    }
    g.restore()
 }
 return {prop,under,over,peek}
})();
