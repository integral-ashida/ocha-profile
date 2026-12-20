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
    if(Negative.object(g,img,s,t,o))return true;
    const f=s.fx,d=s.dusk,x=o.x,y=o.y;
   if(Emulsion.prop(g,img,s,t,o))return true;
     if(o.id==='blind'){
      g.save();g.translate(x,y);
      box(g,-27,-80,54,80,'#170f1a');box(g,-22,-75,44,74,'#080912');
      let k=f?.kind==='unroll'?ease((f.u-.06)/.78):d.rescued?1:0;
      if(!d.rescued&&k>0)kid(g,img.bareTeru||img.teru,0,-3);
      if(f?.kind==='oneTooMany'){
        // 影は鉄枠の内側に留める。手前にいる照の帽子の有無も同じ。
        g.save();g.beginPath();g.rect(-21,-68,42,66);g.clip();
        const q=ease((f.u-.1)/.86);
        g.globalAlpha=q*.55;
        kid(g,d.returned?img.teru:(img.bareTeru||img.teru),-27+15*q,-5,0);
        g.globalAlpha=.6;box(g,-21,-68,42,66,'#080810');
        if(q>.88){box(g,-16,-24,1,1,'#aa7463');box(g,-10,-24,1,1,'#aa7463')}
        g.restore()
      }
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
   if(m.key==='studio'){
     for(const [cx,type] of [[248,'window']]){
       const b=(x,y,w,h,c)=>box(g,cx+x,y,w,h,c);
       b(-10,36,21,17,'#130f15');b(-9,37,19,15,'#a8804a');b(-8,38,17,13,'#342230');
       const gold='#dfb97a';
       if(type==='photo'){b(-5,40,11,9,gold);b(-4,41,9,6,'#292632');b(-3,45,6,2,gold);b(-2,44,3,1,gold);b(2,42,2,2,gold)}
       if(type==='lens'){b(-6,42,9,6,gold);b(-5,43,6,3,'#503637');b(3,43,2,4,gold);b(5,41,1,8,gold);b(-5,48,1,2,gold);b(0,48,1,2,gold)}
       if(type==='raw'){b(-1,39,3,6,gold);b(-3,43,7,5,'#df6043');b(-5,47,11,2,gold);halo(g,cx,46,19,'#e423265b')}
       if(type==='window'){
         for(let a=0;a<6;a++)b(-6+a%3*5,40+5*Math.floor(a/3),4,4,d.way&&[0,2,4].includes(a)?'#ffdeb2':'#976c50');
         if(d.way)halo(g,cx,96,24,'#fce4b374')
       }
     }
     if(!d.raw)halo(g,141,123,9+2*Math.sin(t*3),'#ffcb706c')
   }
   if(m.key==='nursery'&&!d.letter)box(g,66,105,5,8,'#e6d4ad');
   if(m.key==='glass'&&!d.broken&&!d.dawn&&!d.coverMirror)Reflection.glass(g,img,s,t);
 }
 function over(g,img,s,t,m,x,y){
    Negative.over(g,img,s,t,m,x,y);
    const a=s.exposure,f=s.fx;
    if(m.key==='bridge'&&a){
      if(a.warn){
        const n=clip((a.time-2.35)/1.36);
        box(g,x,y,416,312,'rgba(95,0,13,'+(.1+n*.17)+')');
        for(let b of [-1,1])halo(g,x+208+b*217,y+153,115,'#de212669')
      }
      if(a.echo){
         g.save();g.globalAlpha=.56+.21*Math.sin(t*8);Negative.draw(g,img,s,t,a.echo.x,a.echo.y,'down','still',0);g.restore()
      }
      if(a.flash>0)box(g,x,y,416,312,'rgba(255,235,207,'+(.6*a.flash)+')')
    }
    if(f?.kind==='negative'){
       g.save();g.globalAlpha=clip(2*f.u);box(g,x,y,416,312,'#180916be');
       Negative.draw(g,img,s,t,f.x+(s.kids[0].x-f.x)*ease(f.u*2),s.kids[0].y,'down','strike',f.u);g.restore()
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
     const actor=(name,row,col,x,y,k)=>g.drawImage(name==='teru'&&s.dusk?.rescued&&!s.dusk?.returned?img.bareTeru:img[name],col*32,row*32,32,32,x-16*k,y-31*k,32*k,32*k);
     let seed=9281;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
     if(i===0){
       // 不自然に暗かった西の窓。後から見ると三枚だけが残っている。
       Emulsion.sky(g,0,0,120,132,false,0);
       d(52,0,6,132,'#342130');d(0,36,120,5,'#342130');
       d(52,0,1,132,'#b96941');d(0,36,120,1,'#b96941');
       d(0,106,120,26,'#191021c5');actor('sana',3,1,91,128,2);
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
         // 帰り道の二人と、倒したはずの三階の像。髪留めが二つある。
         actor('teru',3,0,75,72,2);actor('akari',3,2,35,74,2);
         d(0,0,120,132,'#18112648');halo(g,56,0,64,'#ffe9aa34');
         g.save();g.translate(81,167);g.scale(3,3);
         Negative.draw(g,img,s,0,0,0,'down','still');g.restore();
         d(0,75,120,57,'#37091d3a');
       }
     }
     const v=g.createRadialGradient(61,58,37,60,65,91);
     v.addColorStop(0,'#07091600');v.addColorStop(1,'#040817ac');d(0,0,120,132,v);
     for(let j=0;j<910;j++)d(rand(120),rand(132),1,1,rand(2)?'#ffe3d013':'#0c081b16');
     return c
   }
   if(phone.src!==img||phone.hat!==s.dusk?.returned){phone.src=img;phone.hat=s.dusk?.returned;phone.roll=[]}
   const shots=phone.roll;
   for(let j=0;j<=page;j++)if(!shots[j])shots[j]=photo(j);
   // 写真が切り替わるまで右上の枚数も待つ。
   const a=ease(t*1.6),rise=R((1-a)*28),age=t-at[page];
   ctx.save();ctx.globalAlpha=a;
   box(ctx,0,0,1248,936,'#040713b7');ctx.translate(420,112);ctx.scale(3,3);ctx.translate(0,rise);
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
   ctx.restore()
 }
 return {object,details,over,family,phone}
})();
