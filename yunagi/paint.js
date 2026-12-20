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
 function cross(g,img,s,t){
   const {box,line,gradient,halo}=WindowArt.pen(g),k=s.fx?.kind==='wrongSide'?s.fx.u:0;
   g.save();g.beginPath();g.rect(0,172,240,97);g.clip();
   for(let i=0;i<4;i++)g.drawImage(img.passWall,i*64,172);
   box(0,172,240,97,'#20132a65');box(0,261,240,6,'#2b1b25');
   box(0,259,240,1,'#74604e');box(0,267,240,2,'#1e1224');
   for(let i of [39,201]){
     g.drawImage(img.bracket,i-(img.bracket.width>>1),240-img.bracket.height);
     halo(i,207,48,'#ffbf604f')
   }
   box(74,180,92,78,'#1a1022');box(76,182,88,73,'#936b49');box(78,184,84,69,'#3c2627');
   box(80,186,80,65,gradient(0,186,0,250,['#242234','#9284a4','#e87e64','#382938']));
   const a=s.kids[0],x=R(120+(a.x-120)*.58);
   g.beginPath();g.rect(80,186,80,65);g.clip();
   for(let j=0;j<80;j++)box(80+j,237+R(3*Math.sin(j*.38)+3*Math.cos(j*.2)),1,17,'#21162c');
   if(k>0){
     let q=fade(k,.1,.34)-fade(k,.74,.91);
     g.globalAlpha=q;g.drawImage(img.bareTeru,32,0,32,32,94,209,45,45);
     if(k>.48)g.drawImage(img.sana,32,0,32,32,130-R(27*fade(k,.48,.79)),206,48,48)
   }else if(!s.dusk.echoed)g.drawImage(img.akari,32,0,32,32,x-16,216,32,32);
   g.globalAlpha=1;box(80,186,80,65,'#a7d7ef1c');
   for(let j of [97,105,137])for(let i=0;i<3;i++)line(j+i+20,186,j+i-16,250,'#ffffeb29');
   box(119,186,3,67,'#311e25');box(80,205,80,3,'#291a26');
   g.restore()
 }
 function over(g,img,s,t,m,spark){
    const d=s.dusk,k=s.fx?.kind,u=s.fx?.u||0;
    const {halo,box,line}=WindowArt.pen(g);
    if(m.key==='rose'){
       const a=k==='gate25'?fade(u,.22,.83):d.unlatched?1:0;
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
    }
    if(m.key==='toys25'){
       for(let i=0;i<4;i++){
          const lit=(d.notes||0)>i;
          const x=176+i*9;box(x-2,136,5,4,'#21121c');box(x-1,136,3,3,lit?'#ffe8a5':s.missUntil>t?'#ee4937':'#765e40');
          if(lit)halo(x,137,7,'#ff803854')
       }
       if(d.song&&!d.star){ToyRoom.icon(g,'star',190,119,17);spark(g,194,114,t)}
       if(s.hitToy&&t-s.hitToy.at<.65){
          const o=m.items.find(o=>o.id===s.hitToy.id),f=1-(t-s.hitToy.at)/.65;
          if(o){halo(o.x,o.y-21,40,'rgba(247,191,116,'+f*.45+')');box(o.x+10,o.y-o.h-18+R(14*f),4,3,'#ffeab1');box(o.x+13,o.y-o.h-25+R(14*f),1,9,'#ffeab1')}
       }
    }
    if(m.key==='basin25'&&d.drain&&!d.luna&&!s.peekRoom)spark(g,119,122,t);
    if(m.key==='watch25'&&!d.drain)spark(g,705,117,t);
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
   if(b==='echo')return Echo.paint(ctx,img,s,t);
   if(k==='time'||k==='unlockSun'){
     if(s.fx.shake&&t-s.fx.shake<.27)ctx.translate(R(6*Math.sin(88*t)),0);
     Eclipse.board(ctx,img,s,t)
   }else if(k==='window25')WindowArt.board(ctx,img,s,t);
   else if(k==='again25'){
     WindowArt.board(ctx,img,{...s,fx:{u:0}},t);
     Watcher.peek(ctx,img,u)
   }else if(k==='song')ToyRoom.board(ctx,img,s,t);
   else if(['open25','swap25','seal25','etching25'].includes(k))Sunset.board(ctx,img,s,t)
 }
 return {prop,cross,over,board}
})();
