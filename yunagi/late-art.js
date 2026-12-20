'use strict';
const LateArt=(()=>{
 const R=Math.round,clip=u=>Math.max(0,Math.min(1,u)),ease=a=>{let u=clip(a);return u*u*(3-2*u)};
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
 function halo(g,x,y,r,c){
   let v=g.createRadialGradient(x,y,1,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');
   box(g,x-r,y-r,2*r,2*r,v)
 }
 function kid(g,image,x,y,row=0,step=1){
    g.drawImage(image,step*32,32*row,32,32,R(x)-16,R(y)-31,32,32)
 }
 function object(g,img,s,t,o){
    const f=s.fx,d=s.dusk,x=o.x,y=o.y;
    if(o.id==='box'){MusicBox.prop(g,o,d.handle);return true}
    if(o.id==='blind'){
      g.save();g.translate(x,y);
      box(g,-27,-80,54,80,'#170f1a');box(g,-22,-75,44,74,'#080912');
      let k=f?.kind==='unroll'?ease((f.u-.06)/.78):d.rescued?1:0;
      if(!d.rescued&&k>0)kid(g,img.bareTeru||img.teru,0,-3);
      for(let z of [-26,22]){
        box(g,z,-77,5,77,'#49242b');box(g,z+1,-77,2,76,'#935439');
        box(g,z+1,-76,1,74,'#bb8151')
      }
      for(let j=0;j<12;j++){
        let h=-74+R(j*6*(1-k));box(g,-21,h,42,6,'#271e2a');box(g,-20,h,40,4,'#59414a');
        box(g,-19,h,38,1,'#84605a');box(g,-17,h+1,1,1,'#2c262b');box(g,16,h+1,1,1,'#2c262b')
      }
      box(g,-28,-81,56,6,'#2d1c26');box(g,-27,-80,54,2,'#a66945');
      box(g,-26,-79,52,1,'#d38e52');box(g,-27,-4,8,4,'#503532');
      box(g,-27,-23,8,8,'#a47948');box(g,-26,-22,6,6,'#463035');box(g,-25,-21,4,4,'#180e19');
      if(f?.kind==='unroll'){
        g.save();g.translate(-23,-19);g.rotate(f.u*17);box(g,-1,-1,10,2,'#cc9d6e');box(g,7,-2,4,4,'#341f1a');g.restore()
      }else if(!d.rescued)halo(g,-22,-19,8+Math.sin(t*3),'#ffad593a');
      g.restore();return true
    }
    if(o.id.startsWith('signal')){
      const warn=s.exposure?.warn,flash=s.exposure?.flash||0;
      g.save();g.translate(x,y);box(g,-12,-34,24,33,'#120d16');box(g,-11,-33,22,31,'#77513c');box(g,-10,-32,20,29,'#241c29');
      box(g,-6,-31,12,6,'#130e17');box(g,-4,-30,8,4,warn?'#fff0bf':'#703746');
      for(let j=9;j>0;j--){
        g.fillStyle=['#040610','#040512','#101224','#313243','#221e29','#191721','#685144','#352127','#b98b4b','#301f20'][j];
        g.beginPath();g.arc(0,-14,j,0,Math.PI*2);g.fill()
      }
      box(g,-3,-18,2,2,'#c29679');
      if(warn){halo(g,0,-28,46,'#ff2109ee');box(g,-4,-30,8,4,'#ffe3a0')}
      if(flash)halo(g,0,-14,54,'#ffedc8da');
      g.restore();return true
    }
    return false
 }
 function details(g,img,s,t,m){
   const d=s.dusk,f=s.fx,p=s.kids[0];
   if(m.key==='parlor'&&!d.photo){
     box(g,140,48,5,14,'#a89670');box(g,142,49,3,9,'#f7e3ba');halo(g,144,53,8+Math.sin(t*3)*2,'#ffdc8688')
   }
   if(m.key==='studio'){
     for(const [cx,type] of [[51,'photo'],[159,'lens'],[251,'raw'],[356,'window']]){
       const b=(x,y,w,h,c)=>box(g,cx+x,y,w,h,c);
       b(-10,36,21,17,'#130f15');b(-9,37,19,15,'#a8804a');b(-8,38,17,13,'#342230');
       const gold='#dfb97a';
       if(type==='photo'){b(-5,40,11,9,gold);b(-4,41,9,6,'#292632');b(-3,45,6,2,gold);b(-2,44,3,1,gold);b(2,42,2,2,gold)}
       if(type==='lens'){b(-6,42,9,6,gold);b(-5,43,6,3,'#503637');b(3,43,2,4,gold);b(5,41,1,8,gold);b(-5,48,1,2,gold);b(0,48,1,2,gold)}
       if(type==='raw'){b(-1,39,3,6,gold);b(-3,43,7,5,'#df6043');b(-5,47,11,2,gold);halo(g,cx,46,19,'#e423265b')}
       if(type==='window'){
         for(let a=0;a<6;a++)b(-6+a%3*5,40+5*(a>>1),4,4,d.way&&[0,2,4].includes(a)?'#ffdeb2':'#976c50');
         if(d.way)halo(g,cx,96,24,'#fce4b374')
       }
     }
     if(!d.raw)halo(g,96,150,9+2*Math.sin(t*3),'#ffcb706c')
   }
   if(m.key==='dark'&&f?.kind==='develop'){
     const k=ease(f.u*1.7);
     g.save();g.globalAlpha=k;box(g,62,117,25,14,'#efa280');box(g,63,118,23,12,'#6e3335');
     for(let i=0;i<6;i++)box(g,65+i%3*7,120+5*(i>>1),4,4,[0,2,4].includes(i)?'#f6c898':'#331a26');g.restore()
   }
   if(m.key==='nursery'&&!d.letter)box(g,66,105,5,8,'#e6d4ad');
   if(m.key==='glass'&&!d.broken){
     g.save();g.beginPath();g.rect(132,23,46,63);g.clip();
     if(!d.dismissed){
       const u=f?.kind==='swap'?f.u:0;
       const v=f?.kind==='child'?f.u:0;
       if(!d.rescued){g.globalAlpha=.53;kid(g,img.akari,155+Math.min(18,Math.max(-18,(p.x-155)*.46)),78,0)}
       else{
         g.globalAlpha=(d.glassSeen?.95:.55)+.035*Math.sin(t*4);
         const cy=76-R(3*Math.sin(u*3));
         kid(g,img.sana,155,cy);
         if(d.glassSeen){box(g,162,56,3,5,'#ffcf9b');box(g,161,58,2,5,'#ffe6bd');box(g,164,55,1,3,'#ffa171')}
         if(v||u){g.fillStyle='rgba(241,196,138,'+clip((v+u)*1.37)+')';g.fillRect(132,23,46,63)}
       }
     }
     box(g,135,24,2,60,'#f4e2f519');box(g,138,24,1,60,'#e9dafa14');g.restore()
   }
 }
 function over(g,img,s,t,m,x,y){
    const a=s.exposure,f=s.fx;
    if(m.key==='bridge'&&a){
      if(a.warn){
        const n=clip((a.time-2.35)/1.36);
        box(g,x,y,416,312,'rgba(95,0,13,'+(.1+n*.17)+')');
        for(let b of [-1,1])halo(g,x+208+b*217,y+153,115,'#de212669')
      }
      if(a.echo){
         g.save();g.globalAlpha=.56+.21*Math.sin(t*8);kid(g,img.akari,a.echo.x,a.echo.y,0);
         box(g,a.echo.x-6,a.echo.y-22,12,5,'#080a10');g.restore()
      }
      if(a.flash>0)box(g,x,y,416,312,'rgba(255,235,207,'+(.6*a.flash)+')')
    }
    if(f?.kind==='negative'){
       g.save();g.globalAlpha=clip(2*f.u);box(g,x,y,416,312,'#180916be');
       kid(g,img.akari,f.x+(s.kids[0].x-f.x)*ease(f.u*2),s.kids[0].y,0);g.restore()
    }
    if(f?.kind==='crack'){
      g.save();g.translate(155,61);
      for(let i=0;i<13;i++){
        let a=i*2.4,r=42*ease((f.u-.13)*3),dx=Math.cos(a),dy=Math.sin(a);
        for(let j=1;j<r;j++){
          let u=dx*j+Math.sin(j*.48+i),v=dy*j;
          if(Math.abs(u)<22&&Math.abs(v)<31)box(g,u,v,1,1,'#f6edd8')
        }
      }
      g.restore()
    }
    if(f?.kind==='swap'||f?.kind==='flash'||f?.kind==='child'||f?.kind==='crack'){
      const n=clip((f.u-.35)*1.75);halo(g,155,60,55+n*363,'#ffeacd'+Math.round(n*255).toString(16).padStart(2,'0'));
    }
 }
 function family(ctx,images,create,s){Emulsion.paint(ctx,images,create,s)}
 function phone(ctx,img,create,s){
   if(!s.still)return;
   const t=s.t-s.still,at=[0,1.33,2.62],page=t>=at[2]?2:t>=at[1]?1:0;
   // ３枚は固定の露光。シャッターの後も写真の中で被写体は動かない。
   const pixel=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(R(x),R(y),w,h)};
   function shape(g,col,list){
     let low=1e3,high=-1e3;
     for(let i=1;i<list.length;i+=2){low=Math.min(low,list[i]);high=Math.max(high,list[i])}
     for(let y=low;y<high;y++){
       let u=[];
       for(let j=0;j<list.length;j+=2){
         const k=(j+2)%list.length,a=list[j+1],b=list[k+1];
         if((y<a)===(y<b))continue;
         u.push(R(list[j]+(list[k]-list[j])*(y-a)/(b-a)))
       }
       u.sort((a,b)=>a-b);
       for(let k=0;k<u.length;k+=2)pixel(g,u[k],y,u[k+1]-u[k],1,col)
     }
   }
   function photo(i){
     const c=create(120,132),g=c.getContext('2d');g.imageSmoothingEnabled=false;
     const d=(x,y,w,h,col)=>pixel(g,x,y,w,h,col),b=(col,v)=>shape(g,col,v);
     const actor=(name,row,col,x,y,k)=>g.drawImage(img[name],col*32,row*32,32,32,x-16*k,y-31*k,32*k,32*k);
     let seed=9281;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
     if(i===0){
       const v=create(64,85),p=v.getContext('2d');p.imageSmoothingEnabled=false;
       Atelier.prop(p,img,{dusk:{}},0,{id:'lastMirror',x:32,y:85});
       g.drawImage(v,2,11,60,66,0,0,120,132);
       d(14,0,92,126,'#12132d39');halo(g,58,76,64,'#dcbbbc4f');
       d(38,110,44,3,'#301e3b99');
       g.save();g.beginPath();g.rect(0,0,120,71);g.rect(0,71,69,15);g.rect(0,86,120,46);g.clip();
       actor('sana',0,1,60,113,3);g.restore();
       d(69,74,3,9,'#493333');d(69,83,6,3,'#382933');
       // 撮影直前までガラスに当てていた手。
       b('#291a2b',[69,65,75,61,77,71,82,66,81,56,79,53,81,50,84,53,84,45,87,45,87,43,90,43,90,46,93,46,93,56,89,65,86,75,80,81,73,79]);
       b('#e5a479',[71,65,74,64,76,74,84,67,84,60,81,53,84,56,86,46,90,46,91,55,89,61,88,66,85,73,80,79,74,77]);
       b('#ffe1ad',[74,75,85,66,86,60,84,55,86,56,86,48,89,48,90,55,87,64,86,70,79,77]);
       d(86,45,1,6,'#ffc78d');d(88,44,1,7,'#ffdb9a');d(90,47,1,5,'#ffecb7');
       d(14,0,92,126,'#8b9fcd18');
       b('#ecf1f022',[14,57,71,0,80,0,14,66]);
       b('#ffe7ee19',[14,70,84,0,87,0,14,73]);
       b('#c4ddff19',[36,126,106,56,106,78,58,126]);
       halo(g,95,12,36,'#ffeec17f')
     }else{
       // 参道の草木。遠くほど道幅を絞り、二人の背中に逆光を落とす。
       for(let y=0;y<132;y++){
         const j=R(930-y*.58),w=286-y;
         g.drawImage(img.grass,R(320+52*Math.sin((j-430)*.01)-w/2),j,w,1,0,y,120,1)
       }
       const tree=(n,x,y,w)=>g.drawImage(img['tree'+n],x,y,w,R(128*w/104));
       for(let j=0;j<3;j++){
         tree(j,-36+12*j,-26,74);tree(j+2,77-10*j,-21,74)
       }
       tree(5,-68,-59,119);tree(4,82,-57,120);
       for(let v of [-1,1]){
         const x=v<0?19:93;
         b('#222323',[x,66,x+4,43,x+1,29,x+7,31,x+8,61,x+12,68,x+6,65]);
         b('#584038',[x+3,61,x+6,48,x+5,32,x+7,33,x+7,56]);
         tree(v<0?0:5,v<0?-48:77,-34,88)
       }
       g.drawImage(img.bush2,-19,53,52,39);g.drawImage(img.bush3,92,48,50,38);
       g.drawImage(img.bush1,100,80,72,54);g.drawImage(img.bush0,-44,89,74,56);
       d(0,0,120,132,'#001f2f55');halo(g,60,23,69,'#faf998a7');halo(g,60,6,39,'#fff7d9f4');
       for(let j=0;j<6;j++){
         const x=38+rand(49),w=rand(11)+2;
         b('#fff8bd14',[x,0,x+w,0,x-56+w,131,x-63,131])
       }
       for(let j=0;j<70;j++)d(rand(120),rand(104),1,1,'#ffffb558');
       if(i===1){
         for(let a of [44,78]){
           b('#1516295c',[a-11,92,a+12,92,a+15,131,a-17,131]);
           d(a-12,92,24,3,'#14172667')
         }
         actor('teru',3,0,78,92,2);actor('akari',3,2,42,97,2);
         halo(g,60,15,62,'#fff0a499')
       }else{
         // 背後からの二度目の露光。明莉の肩のすぐ手前に、青白い指。
         actor('teru',3,2,112,148,4);
         actor('akari',3,0,40,163,5);
         d(0,0,120,132,'#18112635');halo(g,56,0,64,'#ffe9aa65');
         b('#171421a3',[64,136,55,113,38,108,34,101,39,99,48,100,35,81,37,77,42,78,49,85,44,72,48,69,54,72,57,79,57,73,64,73,72,85,74,81,80,83,97,112,112,132]);
         b('#351e31',[75,133,61,118,42,110,35,109,33,106,34,102,40,101,49,103,39,85,40,80,44,80,51,88,46,74,48,70,52,70,61,83,58,75,60,72,64,73,73,86,72,82,76,80,80,84,91,100,97,116,116,133]);
         b('#8a6674',[77,133,61,116,44,109,35,107,35,103,40,102,53,106,40,85,41,81,44,81,57,97,48,74,49,71,52,71,67,95,59,75,63,74,78,96,74,84,76,82,80,86,90,101,96,117,113,133]);
         b('#c0a8a5',[79,133,62,115,49,109,36,106,36,103,42,103,56,107,42,85,43,82,57,99,62,101,49,75,50,72,52,72,66,96,69,95,61,76,63,75,77,96,81,98,75,85,77,83,89,101,92,116,107,133]);
         b('#ddd4be',[82,133,69,115,57,108,54,103,62,105,64,99,71,99,75,96,84,100,92,119,103,133]);
         b('#f0e5cf',[53,106,45,105,37,105,37,103,44,103]);
         b('#eae6d9',[43,84,45,84,57,101,54,99]);
         b('#f4efe0',[50,74,52,73,60,87,64,97,56,84]);
         b('#e8e6d8',[62,77,63,76,75,95,71,92]);
         b('#cdc5b4',[76,86,77,84,85,95,83,96]);
         b('#a9979a',[65,101,68,104,73,114,70,106]);
         b('#eae5ce',[70,102,78,102,89,120,82,117]);
         b('#b09e99',[92,117,112,133,110,133,88,120]);
         d(49,76,2,1,'#774350');d(60,79,2,1,'#995664');d(42,86,2,1,'#85404c')
       }
     }
     const v=g.createRadialGradient(61,58,37,60,65,91);
     v.addColorStop(0,'#07091600');v.addColorStop(1,'#040817ac');d(0,0,120,132,v);
     for(let j=0;j<910;j++)d(rand(120),rand(132),1,1,rand(2)?'#ffe3d013':'#0c081b16');
     return c
   }
   if(phone.src!==img){phone.src=img;phone.roll=[]}
   const shots=phone.roll;
   for(let j=0;j<=page;j++)if(!shots[j])shots[j]=photo(j);
   // 本体と指を同じドット幅で。画面の白だけが暗い指先を照らす。
   const a=ease(t*1.6),rise=R((1-a)*28),age=t-at[page];
   ctx.save();ctx.globalAlpha=a;
   box(ctx,0,0,1248,936,'#040713b7');ctx.translate(420,54);ctx.scale(3,3);ctx.translate(0,rise);
   ctx.imageSmoothingEnabled=false;
   const p=(x,y,w,h,c)=>pixel(ctx,x,y,w,h,c),b=(c,v)=>shape(ctx,c,v);
   const panel=(x,y,w,h,r,c)=>{
     for(let j=0;j<r;j++){
       const k=R(r-Math.sqrt(r*r-(r-j-.5)**2));
       p(x+k,y+j,w-2*k,1,c);p(x+k,y+h-1-j,w-2*k,1,c)
     }
     p(x,y+r,w,h-r*2,c)
   };
   halo(ctx,68,119,147,'#000008b0');
   b('#160e1e',[-35,308,-33,233,-52,188,-51,153,-23,110,3,105,150,108,151,169,109,218,31,270,24,309]);
   b('#5e3c44',[-33,308,-30,232,-50,187,-48,156,-23,112,3,107,150,109,148,169,107,217,28,268,21,309]);
   b('#885453',[-24,308,-22,223,-39,182,-25,145,5,133,82,182,96,207,14,262,10,307]);
   b('#a7695c',[-30,182,-8,182,31,222,47,233,7,259,-4,286,-20,307,-16,235]);
   b('#b27360',[-29,182,-11,180,3,202,26,225,-12,215]);
   b('#794748',[-26,225,8,242,25,233,11,245]);
   b('#633946',[-18,230,3,248,12,246,5,251]);
   b('#3b2836',[-20,174,6,120,99,197,102,216,59,237,69,220,14,213]);
   for(let j=0;j<4;j++){
     let x=139-[0,1,3,9][j],y=80+29*j;
     panel(x-13,y-1,31,31,12,'#180f20');panel(x-13,y,30,28,11,'#885254');
     panel(x-13,y+1,28,21,10,'#b87261');panel(x-13,y+1,25,15,7,'#e3a37d');
     p(x,y+2,6,1,'#ffe9c2');p(x+1,y+15,1,7,'#774049')
   }
   panel(-2,41,5,29,2,'#090a15');panel(-2,73,4,13,2,'#56556b');panel(133,53,5,23,2,'#99939a');
   panel(-1,-1,138,209,15,'#080711');panel(0,0,136,206,14,'#5c5868');
   panel(1,0,134,204,13,'#b7aaa0');panel(1,1,134,204,13,'#424454');
   panel(2,2,132,201,12,'#070911');panel(4,4,128,197,11,'#131623');
   p(0,19,1,17,'#a89eab');p(135,17,1,24,'#ede5ca');p(11,0,31,1,'#ece5cc');
   panel(52,6,32,5,3,'#04060d');panel(76,7,3,3,1,'#292a43');p(77,7,1,1,'#88a1b0');
   const ink='#dcdee8';
   for(let j=0;j<5;j++){p(12+j,20-j,2,1,ink);p(12+j,20+j,2,1,ink)}
   for(let j=0;j<3;j++)p(113+4*j,19,2,2,ink);
   function numeral(n,x){
     const glyph=['010110010010111','111001111100111','111001011001111'][n];
     for(let q=0;q<15;q++)if(glyph[q]==='1')p(x+q%3,18+Math.floor(q/3),1,1,ink)
   }
   numeral(page,60);numeral(page,73);
   for(let j=0;j<7;j++)p(69-Math.floor(.47*j),17+j,1,1,'#969bad');
   p(6,29,124,136,'#080913');ctx.drawImage(shots[page],8,31);
   if(page>0&&age<.16)p(8,31,120,132,'rgba(234,243,255,'+(.72*(1-age/.16)**2)+')');
   for(let j=0;j<=page;j++){
     const x=57+(j-page*.5)*28;
     if(j===page){p(x-2,167,26,27,'#f2e7d5');p(x-1,168,24,25,'#111119')}
     ctx.drawImage(shots[j],x,169,22,23)
   }
   p(50,197,36,1,'#c1bdca');
   // 左手の親指は画像の外側にかかる。
   b('#23101d',[-50,186,-52,162,-44,133,-26,111,-19,87,-14,81,-7,81,1,86,5,101,3,121,-4,143,-6,165,-15,177]);
   b('#825152',[-49,185,-50,162,-42,133,-24,111,-17,87,-13,83,-7,83,0,88,3,100,1,121,-6,143,-9,160,-16,178,-12,197,-28,210]);
   b('#a66557',[-48,166,-25,147,-15,160,-19,178,-12,192,-17,200,-31,189]);
   b('#b77865',[-46,168,-40,135,-22,112,-16,87,-12,84,-7,84,0,91,1,106,-3,125,-16,156,-24,167]);
   b('#d79a76',[-39,148,-26,119,-19,110,-16,88,-12,85,-7,85,-1,93,-1,109,-4,123,-20,148,-16,126]);
   panel(-16,87,13,19,5,'#9e5c55');panel(-15,87,12,17,5,'#e6a687');panel(-14,87,10,13,4,'#edb99b');
   p(-12,88,6,1,'#ffdbad');p(-14,92,1,5,'#ffdfb0');p(-12,104,6,1,'#e9b791');
   b('#915651',[-20,118,-15,118,-7,122,-14,120]);p(-2,95,1,15,'#ffc18a');
   b('#754553',[-4,120,-12,135,-13,148,-23,159,-15,147,-11,130]);
   b('#713e4b',[-13,164,-18,176,-14,189,-8,196,-16,176]);
   b('#c98968',[-25,120,-37,141,-42,159,-36,138]);
   const fade=ctx.createLinearGradient(0,175,0,295);
   fade.addColorStop(0,'#07061400');fade.addColorStop(1,'#070615b8');
   p(-140,175,416,142,fade);
   ctx.restore()
 }
 return {object,details,over,family,phone}
})();
