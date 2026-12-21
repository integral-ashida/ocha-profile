'use strict';
// 夕闇の庭。鎧戸が閉じてからも、板の合わせ目に一筋だけ光が残る。
const Emulsion=(()=>{
 const W=416,H=312,mid=208,top=18,bottom=194,rad=90;
 const {round:R,cos,sin,PI}=Math,pen=g=>WindowArt.pen(g),tile=(...a)=>WindowArt.tile(...a);
 const smooth=(t,a,b)=>{const k=Math.max(0,Math.min((t-a)/(b-a),1));return k*k*(3-2*k)};
 const crown=x=>top+41*(1-Math.sqrt(Math.max(0,1-((x-mid)/rad)**2)));
 function view(g){
   const {rand,box,line,edge,fill,oval,halo,disc,dot,gradient}=pen(g);
   box(0,0,W,H,'#06050a');
   box(110,10,196,190,gradient(0,14,0,182,['#292142','#644568','#a95160','#dc684e','#ffac60','#ffdd7f','#bb5b44']));
   halo(239,134,96,'#ff713877');
   disc(243,131,13,'#fff0a2');halo(243,131,37,'#ffd650bc');
   for(let i=0;i<178;i++){
      let x=90+rand()*208,y=31+rand()*102,w=1+rand()**1.5*58;
      const dark=y<85?'#391c3948':'#a6364148',light=y<85?'#ffb96e33':'#ffc87f81';
      box(x,y,w,1+R(rand()),rand()<.4?light:dark);
      if(rand()<.55){box(x+w*.17,y+2,w*.71,1,light);box(x+w*.65,y-1,w*.39,1,dark)}
   }
   for(let j=0;j<4;j++){
      const c=['#b04b4f','#843444','#502038','#30132b'][j];
      for(let x=106;x<312;x++){
         const y=R(138+9*j+sin(x*.04+j*.87)*5+sin(x*.106-j*.31)*1.8+rand()*2.3);
         box(x,y,1,195-y,c);
         if(j>0&&rand()<.5){
            let h=rand()*10;
            box(x,y-h,1,h+1,c);
            for(let a=0;a<5;a++){const b=rand()*4+1;box(x-rand()*b,y-h+rand()*6-1,b,2,c)}
         }
      }
   }
   box(113,165,192,51,gradient(0,165,0,192,['#702435','#32152c','#0d0b14']));
   fill([232,162,240,162,230,168,235,169,228,173,231,177,203,194,181,194,221,176,216,174,224,169,220,168],'#ff955650');
   for(let i=0;i<424;i++){
      const y=rand()*33+162,x=rand()*200+104;
      box(x,y,rand()*6,1,rand()<.5?'#110d1670':'#ef7e4e38');
      if(i<94&&(x<169||x>253))line(x,y,x+rand()*4-3,y-rand()*6,'#1e0e1d')
   }
   // 段丘と庭を区切る鉄柵。向こうの空に点々と抜ける。
   for(const a of [111,242]){
      for(let i=0;i<13;i++){const x=a+5*i;
         box(x,148,1,18,'#2c1328');box(x-1,148,3,2,'#2c1328');dot(x,147,'#260f22')
      }
      for(let y of [151,158])box(a,y,61,1,'#301121');
      let x=a<200?a+60:a;box(x-2,144,5,25,'#260d20');box(x-3,145,7,2,'#1e0a1a');disc(x,142,2,'#231022')
   }
   function spray(x,y,r,tint){
      for(let j=0;j<18;j++){
         const dx=x+(rand()-.5)*r*2,dy=y+(rand()-.5)*r*1.5;
         box(dx,dy,1+rand()*4,1+rand()*2,tint);
         if(rand()<.32)line(dx,dy,dx-rand()*2,dy+2+rand()*3,tint)
      }
   }
   function branch(x,y,a,r,k,c){
      const xx=x+cos(a)*r,yy=y+sin(a)*r;
      line(x,y,xx,yy,c);if(k>1)line(x+1,y+1,xx+1,yy+1,c);
      if(k){
         branch(xx,yy,a-.31-rand()*.48,r*(.53+.22*rand()),k-1,c);
         branch(x+(xx-x)*.85,y+(yy-y)*.85,a+.26+rand()*.52,r*(.58+.21*rand()),k-1,c)
      }else spray(xx,yy,5+rand()*4,c)
   }
   const bark='#180d1b',dark='#0d0a13';
   fill([119,189,128,161,135,135,133,110,122,71,141,74,146,94,150,99,162,92,171,76,212,60,259,52,231,62,218,70,182,82,170,105,155,116,151,130,151,150,158,170,177,182,168,189],bark);
   edge([172,180,154,169,147,151,148,130,153,115,168,103,182,81,217,69],'#b4493b8d');
   edge([116,186,136,174,147,172,178,185,192,185],bark);
   edge([141,72,149,106,145,134,144,148,149,166,157,175],'#532034');
   edge([151,109,168,94,174,81,212,66],'#73303d');
   for(let i=0;i<7;i++)branch(122+rand()*34,94+rand()*52,-1.1+rand()*.5,23,3,bark);
   for(let i=0;i<19;i++)branch(110+i*10,53+rand()*33,-1+rand()*.36,16,3,i%3?bark:'#391733');
   for(let i=0;i<7;i++)branch(278+rand()*34,68+rand()*55,-2-rand(),13,3,bark);
   for(let i=0;i<13;i++){
      const s=i%2?1:-1,x=208+s*(61+rand()*30),y=156+rand()*39;
      spray(x,y,9,dark);if(i%3===0)spray(x,y+13,9,'#2b0e1b')
   }
   for(let i=0;i<350;i++){
      const x=118+rand()*180,y=top+rand()*161;
      box(x,y,1,1+rand()**6*9,i%5?'#10061b23':'#ffe89848')
   }
 }
 function pendulum(g,t){
    const {line,box,edge,fill,oval}=pen(g);
    const x=R(17*sin(t*3.85-.78)),y=R(154-x*x/172);
    oval(200+x*.54,183,21,2,'#0c0813ab');
    for(let i of [188,215]){
       const h=i===188?69:63;
       line(i,h,i+x,y+1,'#240f1d');line(i+1,h,i+x+1,y,'#5c2025');
       line(i+2,h,i+x+2,y,'#ffe68533');
       for(let a=0;a<4;a++)box(i-1+x-2*(a&1),y-2+a*2,4,1,'#120917')
    }
    fill([183+x,y,218+x,y,221+x,y+3,218+x,y+6,183+x,y+6,181+x,y+4],'#170915');
    line(183+x,y,218+x,y,'#77252b');
    line(184+x,y+1,214+x,y+1,'#b9533377');
    edge([183+x,y+5,219+x,y+5,221+x,y+3],'#080710');
    for(let j=0;j<3;j++){
      const a=t+.13*j,X=R(261-49*a),Y=R(126-22*a+4*j+j*3*sin(a*4.1)),wing=R(2.5*sin(20*a));
      edge([X-4,Y+wing,X-2,Y+wing-1,X,Y,X+2,Y+wing-1,X+4,Y+wing],'#2b0a17')
    }
 }
 function alcove(g){
    const {box,line,edge,rand,gradient,fill,halo}=pen(g);
    // 羽目板の部屋、アーチと窓台。窓に落ちる影は庭と別の層に置く。
    box(0,0,W,H,'#060509');
    box(0,0,W,H,gradient(0,0,0,236,['#09080d','#26131b','#100a12','#060509']));
    for(let x=0;x<W;x+=17){
       box(x,0,1,189,'#05050b');box(x+1,0,1,189,'#5d252534');
       for(let j=0;j<8;j++)box(x+rand()*16,rand()*175,1,rand()*43,'#0504094a')
    }
    halo(mid,146,167,'#8a382460');
    for(let d of [-1,1]){
       const x=mid+d*96;
       box(x-7,58,14,bottom-56,'#09080f');
       box(x-3,59,5,bottom-56,'#3b181b');box(x-3,59,1,bottom-56,'#6e3527');box(x+1,60,1,bottom-56,'#211318');
       for(const y of [57,66,173,178,185]){
          box(x-10,y-3,21,7,'#0f0911');box(x-10,y-3,21,1,'#552724');box(x-8,y,17,2,'#321519')
       }
    }
    for(let [d,c] of [[-12,'#482121'],[-11,'#160e19'],[-10,'#21111a'],[-6,'#09070c'],[-4,'#773123'],[-3,'#180b10']]){
       let a=[];for(let i=0;i<=150;i++)a.push(mid+(rad-d)*cos(i/150*PI),59-(41-d)*sin(i/150*PI));
       edge(a,c)
    }
    for(let x=-rad;x<=rad;x++){const y=R(crown(x+mid));g.clearRect(x+mid,y,1,bottom-y)}
    box(91,191,234,6,'#0a0710');box(91,191,234,1,'#853525');box(100,194,215,1,'#502126');box(102,199,211,2,'#260f18');
    for(let y of [201,206,209])box(0,y,W,1,'#100c13');
    box(0,210,W,H-210,gradient(0,210,0,269,['#100a10','#07060b','#040307']));
    for(let i=0;i<2;i++){
      const a=i?320:0;box(a,0,96,209,gradient(i?319:95,0,i?380:32,0,['#04030700','#040307']))
    }
    box(0,0,W,39,gradient(0,0,0,39,['#040407bf','#04040700']))
 }
 function lattice(g){
    const {rand,box,edge,line,gradient,halo}=pen(g);
    for(let i=0;i<=10;i++){
       const a=i/10*PI;
       if(i%2===0)line(208,71,208+cos(a)*91,60-sin(a)*44,'#1d1020');
       if(i%2===0&&i>0&&i<10)line(208,72,208+cos(a)*91-1,60-sin(a)*44,'#2d1221')
    }
    for(let x of [117,168,264,295]){
       let y=x===168||x===264?69:59;
       box(x,y,6,133,'#110a13');box(x,y,1,133,'#803836');box(x+4,y,1,133,'#301324');box(x+5,y,1,133,'#ac4437');
    }
    for(let y of [67,176]){
       box(118,y,181,6,'#190b16');box(118,y,181,1,'#c35a41');box(118,y+5,181,1,'#64282a');
       box(118,y+2,181,1,'#431822')
    }
    for(let i=0;i<2;i++)box(119+i*145,113,35,4,'#220f1b');
    for(let y=0;y<130;y+=4){
       const x=R(127+rand()*162),h=R(rand()**4*22);
       line(x,74+y,x-7,74+y+h,'#ffdb8f10')
    }
 }
 function shutter(g){
    const {rand,box,gradient,dot,line}=pen(g);
    box(0,0,90,179,'#0a070c');box(2,2,85,170,'#32141c');
    for(let j of [3,7,11,78,81,84])box(j,0,1,179,j<14?'#120b13':'#773120');
    for(let i=0;i<17;i++){
       const y=i*10;
       box(11,y,67,10,gradient(0,y,0,y+10,['#0f090f','#210e16','#441a1b','#261019']));
       box(11,y+1,67,1,'#120c15');box(12,y+9,66,1,'#6f2a204c');
       for(let j=0;j<11;j++)box(12+rand()*59,y+rand()*8,rand()*8,1,'#100a145c')
    }
    for(let y of [1,62,149,170]){
       box(1,y,88,7,'#180b13');box(1,y,89,1,'#5b261e');box(4,y+1,82,4,'#29121a');
       for(let x of [6,83]){box(x,y+2,2,2,'#08070e');dot(x,y+2,'#904431')}
    }
    box(87,0,3,179,'#140a11');box(88,0,1,179,'#be482d');
    for(let j=0;j<146;j++)box(87,rand()*175,1,rand()*9,'#7c30214f');
    box(62,100,28,7,'#120b16');box(65,101,25,1,'#57201e')
 }
 function over(ctx,s){
    const t=s.t-s.overAt;
    const landscape=tile(ctx,'end27-garden',W,H,view),
          frame=tile(ctx,'end27-room',W,H,alcove),grate=tile(ctx,'end27-panes',W,H,lattice),
          panel=tile(ctx,'end27-shutter',90,179,shutter);
    const {box,halo,gradient,line}=pen(ctx);
    const u=smooth(t,.025,.225),travel=(a,b)=>Math.pow(Math.min(1,Math.max(0,(t-a)/(b-a))),2.4),
          L=travel(.855,1.18),Rgt=travel(.91,1.208),gap=L+Rgt,
          recoil=Math.exp(-Math.max(0,t-1.182)*24)*+(t>=1.182);
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(3,3);
    box(0,0,W,H,'#040307');
    ctx.save();ctx.translate(0,R(recoil*2*sin(164*t)));
    ctx.globalAlpha=u*(1-smooth(t,2.06,2.55));
    ctx.drawImage(landscape,0,0);
    pendulum(ctx,t);
    ctx.drawImage(grate,0,0);
    if(L){
       ctx.save();ctx.beginPath();ctx.rect(118,14,180,178);ctx.clip();
       const a=R(90*L),b=R(90*Rgt);
       if(a)ctx.drawImage(panel,118,15,a,179);
       if(b){ctx.translate(298,0);ctx.scale(-1,1);ctx.drawImage(panel,0,15,b,179)}
       ctx.restore()
    }
    ctx.drawImage(frame,0,0);
    if(gap>0){
       box(0,0,W,H,'rgba(4,3,7,'+(.36*gap+.27*smooth(t,1.21,2.04))+')');
       if(t>=1.21){
         const glow=1-smooth(t,1.22,1.96);
         ctx.save();ctx.globalAlpha*=glow;
         line(208,29,208,188,'#b64326');halo(208,110,100,'#e83d222b');
         for(let i of [3,5,6,11]){const y=24+i*10,w=7+(i*5)%12;box(207-w,y,w,1,'#f85d2738')}
         ctx.restore()
       }
    }
    ctx.restore();
    const dusk=u*(1-gap*.5);
    if(dusk>0){
       ctx.save();
       let light=gradient(0,210,0,258,['#f5824666','#c64c3729','#550d0b00']);
       ctx.globalAlpha=dusk;
       for(const [l,w] of [[122,45],[172,91],[267,29]]){
          for(let i=0;i<48;i++)box(l+(l-242)*i/60,210+i,w*(1+i/60),1,light)
       }
       for(let h of [213,218,225,234,246])box(0,h,416,1,'#0c080bad');
       ctx.restore()
    }
    // Laid out at the native canvas resolution for fine serifs even on the smaller screens.
    ctx.scale(1/3,1/3);
    const letters='GAME OVER',widths=[82,78,91,72,51,85,77,72,81],total=widths.reduce((a,b)=>a+b);
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='400 77px "Baskerville","Times New Roman","Liberation Serif",serif';
    ctx.globalAlpha=smooth(t,.34,.77)*(1-smooth(t,2.28,2.65));
    ctx.fillStyle='#f1d7b4';
    let x=624-total/2;
    for(let i=0;i<letters.length;i++){
       ctx.fillText(letters[i],x+widths[i]/2,767);x+=widths[i]
    }
    ctx.restore()
 }
 return {over}
})();

