'use strict';
// 演出は１ドット単位、メッセージは別レイヤー。
const Afterlight=(()=>{
 const R=Math.round, PI=Math.PI;
 const b=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
 const fade=(v,a,z)=>Math.max(0,Math.min(1,(v-a)/(z-a)));
 function prop(g,img,s,t,o){
    if(o.id!=='twins')return false;
    const x=o.x,y=o.y,done=s.dusk.latch25;
    g.save();g.translate(x,y);const {box,halo,line,gradient}=WindowArt.pen(g);
    box(-43,-79,86,80,'#100f19');box(-41,-77,82,76,'#5a352b');
    for(let i of [-1,1]){
       g.save();g.scale(i,1);box(1,-75,38,74,'#926745');
       box(3,-74,35,72,'#291725');box(4,-73,33,70,'#573333');
       for(let j=0;j<4;j++)box(7+j*7,-68,1,62,'#613c36');
       box(6,-66,29,54,'#dab067');box(7,-65,27,52,'#24172a');
       box(8,-64,25,50,gradient(0,-64,0,-14,['#94a6af','#3b485a','#21182d']));
       g.beginPath();g.rect(8,-64,25,50);g.clip();
       if(!done)g.drawImage(img.akari,32,0,32,32,5,-50,32,32);
       for(let k=0;k<26;k++)box(k+8,-26-k*1.36,1,5,'#f0fbfc2b');
       if(done)for(let k=0;k<7;k++)line(19,-43,19+Math.cos(k)*32,-43+Math.sin(k)*26,'#f5eee98b');
       g.restore()
    }
    for(let i of [-1,1]){box(i*5-2,-29,5,4,'#f0ce82');box(i*5-1,-29,1,1,'#fff4c9')}
    if(!done)halo(0,-30,24,'#ffd67f25');g.restore();return true
 }
 // 専用の額縁、予告の光、カメラの揺れはない。手のあとだけが煉瓦の上に残る。
 const littleHands28=[
    ['...o.....','.o.r.o...','.r.r.r..o','..rr.r.r.','..rrrrrr.','o.rrrdrr.','.rrr.dr..','..rdrrr..','...rddr..','....dr...'],
    ['....o....','..o.r.o..','..r.r.r.o','..r.r.rr.','..rrrrrr.','o.rrddrr.','.rrd.rd..','..rrdrr..','...rdrr..','....dd...'],
    ['.....o...','...o.r.o.','o..r.r.r.','.r.r.r.r.','.rrrrrrr.','..rrdrr.o','..r.drrr.','..rrrdr..','...drr...','...dr....']
 ];
 function cross(g,img,s,t){
   if(!s.dusk.prints27)return;
   const at=s.wall28,coords=[[124,228],[145,219],[168,232]];
   const {dot,box}=WindowArt.pen(g);
   for(let i=0;i<3;i++){
     if(at&&i>=at.n)break;
     const [x,y]=coords[i],age=at?t-at.at-i*.082:5;
     const bright=age<.105;
     const red=bright?'#dc302b':'#b01824',dark=bright?'#93111c':'#710d20';
     for(let j=0;j<10;j++){
       const row=littleHands28[i][j];
       for(let k=0;k<9;k++){
         const c=row[k];
         if(c!=='.')dot(x+k,y+j,c==='d'?dark:c==='r'?red:bright?'#f33c34':'#d52830')
       }
     }
     if(age>.24){
        const n=R([2,4,3][i]*fade(age,.24,1.4)),px=x+(i===2?4:5);
        if(n>0){box(px,y+9,1,n,dark);dot(px,y+9+n,red)}
     }
   }
 }


 function over(g,img,s,t,m,spark){
    const d=s.dusk,k=s.fx?.kind,u=s.fx?.u||0;
    const {halo,box,line}=WindowArt.pen(g);
    if(m.key==='rose'){
       g.save();g.translate(380,0);
       const a=k==='lift28'?Math.min(1,Math.max(0,(u-.12)*1.38)):d.unlatched?1:0;
       if(a<1){
         const bottom=115-R(79*a);box(337,36,45,6,'#291b1a');
         for(let j=0;j<6;j++){
           const x=339+8*j;
           box(x-2,37,5,bottom-36,'#140e19');box(x-1,37,2,bottom-36,'#615662');
           box(x,38,1,bottom-37,'#aba094')
         }
         box(337,bottom,45,4,'#372635');box(337,bottom,45,1,'#917049');
         for(const [i,id] of ['luna','sun','star'].entries()){
           const x=343+i*16;box(x-7,bottom-21,15,15,'#1b1120');
           g.save();g.globalAlpha=d[id+'Set']?1:.57;ToyRoom.icon(g,id,x,bottom-14,14);g.restore()
         }
       }else halo(359,112,57,'#f5ac4e73');

       if(k==='invite25'||k==='inlay')halo(k==='invite25'?198:198+({sun:0,luna:-39,star:39}[s.fx.piece]),67,48+u*13,'rgba(255,221,149,'+Math.sin(u*PI)*.58+')')
       g.restore();
    }
    if(m.key==='court'){
       const light=d.rescued?'#977c971c':'#ef894747';
       halo(211,123,100,light);
       if(!d.rescued)spark(g,215,75,t);
       if(k==='help25')halo(216,65,33,'rgba(255,217,182,'+.45*Math.abs(Math.sin(PI*3*u))+')')
    }
    if(m.key==='dressing25'&&!d.mirror25)spark(g,214,124,t);
    if(m.key==='porch25'){
       if(d.sealed)halo(280,105,83,'#fff0bd60');
       if(k==='breathe25')halo(117,45,40,'rgba(226,189,241,'+.34*Math.sin(PI*u)+')')
    }
 }
 function board(ctx,img,s,t){
   const k=s.fx?.kind,b=s.board?.type,u=s.fx?.u||0;
   if(k==='window25')WindowArt.board(ctx,img,s,t);
   else if(k==='breath31'){
     WindowArt.board(ctx,img,s,t);Watcher.breath(ctx,img,u,s)
   }else if(k==='again25'){
     WindowArt.board(ctx,img,{...s,fx:{u:0}},t);
     Watcher.peek(ctx,img,u,s)
   }else if(k==='song')ToyRoom.board(ctx,img,s,t);
   else if(['open25','seal25','etching25'].includes(k))Sunset.board(ctx,img,s,t)
 }
 return {prop,cross,over,board}
})();
