'use strict';
// オルゴール。音を切った場合にも、ランプと指針の動きで同じ順序を読める。
const MusicBox=(()=>{
 const tune=[[1,3,0],[1,3,0,1,2]],cx=[79,165,251,337];
 const beat=.86;
 function start(){
   return {type:'music',index:0,focus:0,stage:0,pos:0,cursor:0,phase:'listen',now:0,
     next:null,note:-1,until:0,pending:[],roll:0,stamp:null}
 }
 function playAgain(b,phase,delay){
   Object.assign(b,{phase,next:b.now+delay,note:-1,pos:0,cursor:0});
   b.pending.length=0
 }
 function tick(s,audio){
   const b=s.board;if(!b||b.type!=='music')return;
   const t=s.t;
   if(b.next===null)b.next=t+.78;
   if(b.stamp!==null&&b.phase!=='play')b.roll+=Math.max(0,t-b.stamp)*9;
   b.stamp=t;b.now=t;
   while(b.pending.length)audio.effect('chime',b.pending.shift());
   if(b.phase==='play'||b.next>t)return;
   const a=tune[b.stage];
   if(b.cursor===a.length){
     b.phase='play';b.note=-1;b.pos=0;
     return
   }
   b.phase='listen';b.note=a[b.cursor++];
   b.until=t+.6;b.next=t+beat;
   audio.effect('chime',b.note)
 }
 function hit(b,x,y){
   if(x<0||x>=1248||y<0||y>=936)return;
   x/=3;y/=3;
   if(y>=124&&y<=213&&x>=36&&x<380)return 'at'+Math.floor((x-36)/86);
   if(y>=243&&y<=291){
     if(x>=80&&x<=208)return 'at4';
     if(x>=213&&x<=335)return 'at5'
   }
 }
 function input(b,action){
   if(!b||!action)return;
   if(action==='back')return 'close';
   let i=b.index,j=i;
   if(/^at[0-5]$/.test(action)){
     i=Number(action[2]);
     if(i<4&&b.phase!=='play')return;
     b.index=i;action='ok'
   }
   if(action==='ok'){
     if(i===5)return 'close';
     if(i===4){playAgain(b,'listen',.4);b.index=0;return 'click'}
     if(b.phase!=='play')return;
     b.note=i;b.until=b.now+.32;
     const notes=tune[b.stage];
     if(i!==notes[b.pos]){
       playAgain(b,'miss',1.25);
       b.note=i;b.until=b.now+.46;b.pending.push(i);
       return 'wrong'
     }
     b.pos++;b.roll+=2.45;
     if(b.pos===notes.length&&b.stage===1)return 'solved';
     if(b.pos===notes.length){
       b.stage=1;playAgain(b,'next',1.43);b.note=i;b.until=b.now+.4
     }
     b.pending.push(i);
     return
   }
   if(action==='left'||action==='right'){
     j=i>=4?9-i:(i+(action==='left'?3:1))%4
   }else if(action==='up'||action==='down'){
     if(i>=4)j=Number(b.focus>=2)===i-4?b.focus:i===4?0:3;
     else{j=i<2?4:5;b.focus=i}
   }
   if(i!==j){
     b.index=j;
     if(b.phase==='play'||i>=4||j>=4)return 'click'
   }
 }

 const font='"Hiragino Mincho ProN","Hiragino Mincho Pro","ヒラギノ明朝 ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif';
 const r=Math.round;
 const black='#1c1115',aged='#785038',mid='#b38148',brass='#dba459',shine='#fff0ae';
 function tools(g){
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(r(x),r(y),w,h)};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   const frame=(x,y,w,h,c,d=c)=>{
     box(x,y,w,1,c);box(x,y,1,h,c);box(x,y+h-1,w,1,d);box(x+w-1,y,1,h,d)
   };
   const disk=(x,y,radius,c)=>{
     for(let z=-radius;z<=radius;z++){
       const half=r(Math.sqrt(radius*radius-z*z));
       box(x-half,y+z,half*2+1,1,c)
     }
   };
   const diamond=(x,y,width,c)=>{
     for(let z=-width;z<=width;z++)box(x-width+Math.abs(z),y+z,2*(width-Math.abs(z))+1,1,c)
   };
   const glow=(x,y,radius,c)=>{
     const f=g.createRadialGradient(x,y,0,x,y,radius);
     f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');
     box(x-radius,y-radius,radius*2,radius*2,f)
   };
   const tone=(x,y,w,h,...stops)=>{
     const f=g.createLinearGradient(x,y,x,y+h);
     stops.forEach((color,i)=>f.addColorStop(i/(stops.length-1),color));box(x,y,w,h,f)
   };
   return {box,dot,frame,disk,diamond,glow,tone}
 }
 function prop(g,o,done){
   const {box,dot,frame,diamond}=tools(g);
   g.save();g.translate(r(o.x),r(o.y));
   for(let x of [-17,11]){box(x,-5,5,5,black);box(x+1,-2,3,1,aged)}
   // 起こしたふた、くし歯とシリンダー。
   box(-18,-33,35,15,black);box(-17,-32,33,14,'#68412c');frame(-16,-31,31,13,mid,brass);
   box(-15,-30,29,11,'#321d23');
   for(let x of [-11,-8,7,10]){
     dot(x,-23,mid);dot(x+1,-24,aged);dot(x,-25,brass);dot(x-1,-26,aged)
   }
   diamond(-1,-25,4,aged);diamond(-1,-25,3,brass);diamond(-1,-25,2,black);dot(-1,-25,shine);
   box(-19,-19,37,16,black);box(-18,-18,35,10,'#643c2b');frame(-18,-19,35,10,'#c48243','#a66e3e');
   box(-16,-17,31,7,black);box(-12,-17,23,5,'#714329');
   box(-12,-16,23,3,brass);box(-12,-15,23,1,shine);
   for(let j=-11;j<12;j+=2){box(j,-12,1,3,'#abb0a8');dot(j,-14+(j+11)%3,aged)}
   box(-18,-8,35,5,'#78382a');box(-18,-8,35,1,'#c57c46');
   for(let i=0;i<4;i++){
     const x=-13+8*i;
     box(x-2,-8,5,5,'#3f2424');box(x-1,-7,3,3,['#afb44d','#438fbd','#c2774c','#e9e9d2'][i]);dot(x,-7,shine)
   }
   if(!done){box(17,-16,4,2,brass);box(20,-15,1,5,mid);box(19,-11,3,3,black);box(20,-11,2,2,'#e0a85d')}
   else box(16,-16,2,2,black);
   g.restore()
 }
 // 七宝の小鳥。メジロの白い目の縁、ルリビタキの眉と橙色の脇、
 // すずめの頬とあご、鳩の白い尾をそれぞれ別の原画で描く。
 const ink={K:'#21191c',k:'#0d0e12',W:'#fffce0',w:'#f4dfb1',h:'#b49c70',g:'#6b4f3f',P:'#ec9879',p:'#a14639'};
 const birds=[
   [{...ink,D:'#45411d',d:'#63631c',s:'#859127',y:'#c0c546',l:'#ffed64',v:'#eff2bc'},[
     '................KKKKKK.......',
     '..............KKyylyyyKK.....',
     '.............KsyyyyyyyysK....',
     '............KsyyyyyWWWWysK...',
     '...........KssyyysWWkkWWyK...',
     '..........KssyysydWkWkkWsKK..',
     '.........KssyyysydWkkkkWsDgKK',
     '........KssyyysyygWWkkWWsyKK.',
     '.......KsssyyssyyyhWWWWyllK..',
     '......KssyyssssyyyssyyylllK..',
     '.....KssssssdddsyyyyyllylK...',
     '....KdsysddddssyyyyyyvvlK....',
     '....KsyssddssyyysyvvvWvK.....',
     '...KDsdddsyyssssvwwWWWhK.....',
     '..KDsdssyyddddshwwWWWhK......',
     '.KdssyssddssDggwwwwwhK.......',
     'KsdDdssddDKggghhhhhhK........',
     'KDDddDddK..KKgghhgKK.........',
     '.KKKDDKK......KKKK...........',
     '...KKK.......g..g............',
     '...........gg...g............',
     '...........gKg..KKg..........'
   ]],
   [{...ink,D:'#152744',d:'#234678',m:'#387ab0',b:'#5bb8e0',l:'#9dddf4',a:'#ffb851',o:'#bd632d'},[
     '.................KKKKK.......',
     '...............KKmbbmmKK.....',
     '.............KKmmbbbbmmdK....',
     '............KmmbbmmlllllmK...',
     '...........KdbbmmblWWWWlmK...',
     '..........KdmmmbmmmdkkkddK...',
     '..........KdmmbmmdDkWkkkDgKK.',
     '.........KdmmbmmdDDkkkkkDgggK',
     '........KdmmbmddDDDDkkkDggKK.',
     '.......KdmmmbmdDddmdDDWwwK...',
     '......KdbmbbddDDdmbboWWWWK...',
     '.....KdmbmmdmmDdmboaawWWWK...',
     '.....KdbmbmmDdmdoaaaawWWwK...',
     '....KdbmbdmddmDooaaaawWwK....',
     '...KdbbbdmddmDooaaaawwwhK....',
     '..KdmmdDddDDKdoooaawwwhK.....',
     '.KmbmmdDDKKKgggoohwwhhK......',
     'KbbmdDDKK....KKghhhgKK.......',
     'KmmdKK.........KKKKK.........',
     'KbdK..........g..g...........',
     'KK............g...g..........',
     '............gKg..gKK.........'
   ]],
   [{...ink,D:'#422326',d:'#763924',a:'#b26231',m:'#d08b4e',l:'#e7b577'},[
     '...............KKKKKKK.......',
     '.............KKammllmaKK.....',
     '............KdammmmmmmadK....',
     '...........KdammmaaaamadK....',
     '...........KdaaaadddKKKdKK...',
     '..........KdaaddKwwKkWkKkgK..',
     '.........KdaddwWwwgKkkkKgggKK',
     '........KdamawWWkkWgKKWkkKKK.',
     '.......KdamawWWkkkWWWWkkkK...',
     '......KdamadahwkkwwwhgkkKK...',
     '.....KdamaddaaahhwwgDkkkK....',
     '....KdammlghdddhhwwwwggwK....',
     '....KmaaagghmaddhhwwwWwwK....',
     '...KdaagdKhammahggwwWWhK.....',
     '..KdamgddgdmaDgggwwwWhhK.....',
     '.KdamaDddDdDghhwwwwwhhK......',
     'KdaddDddDDKgghhhwhhhgK.......',
     'KdddKDDDK..KKggghggKK........',
     'KKKDdDK........KKKK..........',
     '..KKK.........g..g...........',
     '.............g....g..........',
     '...........ggKg..gKK.........'
   ]],
   [{...ink,D:'#747079',d:'#9f9ba2',m:'#c9c7c9',l:'#e7e5dc',a:'#d1bcc0'},[
     '..................KKKKK......',
     '.................KWWWWWK.....',
     '................KWWWWWWWK....',
     '...............KlWWWWWkkK....',
     '...............KlWWWWkWkWK...',
     '..............KmlWWWWkkkWPPK.',
     '..............KlWWWWWWWWpPppK',
     '.............KmlWWWWWWWlKKK..',
     '............KlWWWWWWWWlK.....',
     '..........KKmlWWWWWWWWlK.....',
     'K.......KKlWWWWWWWWWWWlK.....',
     'KWWKKKKKllWWWWWWWWWWWWlK.....',
     'KlWWWWWWWWWlWWWWWWWWWldK.....',
     '.KmlWWllllllWWllWWWWllK......',
     '..KmllWlWllWllldlllmlK.......',
     '..KlllmlmlmmmdmllmmmdK.......',
     '.KWWlldmmdmdddmmmmmDK........',
     'KWWlmmDddDgKmmdddddK.........',
     'KllmDKKKK...KKKDDKK..........',
     '.KKKK........p..P............',
     '.............p...p...........',
     '...........ppKp.pKp..........'
   ]]
 ];
 function sing(g,i,x,y){
   const [colors,rows]=birds[i];
   for(let j=0;j<rows.length;j++)for(let k=0;k<rows[j].length;k++){
     const c=colors[rows[j][k]];
     if(c){
       const a=x+r((k-14)*1.5),b=y+r((j-11)*1.5);
       g.fillStyle=c;g.fillRect(a,b,x+r((k-13)*1.5)-a,y+r((j-10)*1.5)-b)
     }
   }
 }
 function text(g,str,x,y,size,c='#f9e4bc'){
   g.fillStyle=c;g.font='400 '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y)
 }
 function cabinet(g){
   const {box,dot,diamond,frame,tone,glow,disk}=tools(g);
   box(15,9,386,296,'#060308c4');
   tone(18,11,380,286,'#5e3329','#301b1f','#492322','#231519');
   let seed=104;
   const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (n*seed/4294967296)|0};
   for(let i=0;i<1370;i++)box(22+rand(357),16+rand(276),rand(14)+1,1,rand(2)?'#e9914f0b':'#0b080e12');
   frame(18,11,380,286,'#ad784e','#734630');frame(21,14,374,280,'#dda55d','#8f5e41');
   for(let x of [28,388])for(let y of [21,286]){
     diamond(x,y,8,'#30191a');diamond(x,y,6,mid);diamond(x,y,5,aged);
     disk(x,y,3,'#38201b');disk(x,y,2,mid);dot(x-1,y-1,shine);dot(x,y,aged)
   }
   tone(38,27,340,56,'#211215','#140f13','#241419');frame(38,26,340,58,black,mid);frame(40,28,336,54,'#4f2e22',black);
   // 留め金、軸と巻き手。
   for(let x of [70,330]){
     disk(x,54,14,'#442821');disk(x,54,13,mid);disk(x,54,12,'#674028');disk(x,54,9,black);
     for(let j=0;j<8;j++)diamond(x+r(Math.cos(j*Math.PI/4)*11),54+r(Math.sin(j*Math.PI/4)*11),1,brass)
   }
   tone(55,51,296,7,aged,shine,mid,aged);
   box(348,52,5,19,mid);box(348,51,1,19,shine);
   tone(347,66,19,7,mid,shine,mid,'#563021');frame(346,65,21,9,aged,black);
   for(let x of [92,324]){
     tone(x-9,32,18,42,aged,mid,brass,mid,aged);frame(x-9,32,18,42,'#e9b773',black);
     for(let y of [38,68]){disk(x,y,3,'#4b2d20');disk(x,y,2,brass);box(x-1,y,3,1,aged)}
   }
   tone(101,32,215,42,'#5a3828','#c99553','#f0cc79','#b48143','#593121','#25181b');
   frame(100,32,216,42,'#7a4e35',black);
   for(let x of [102,104,310,312]){
     box(x,33,1,38,'#3a1c1e9c');box(x+1,33,1,38,'#fff9c78f')
   }
   for(let k=0;k<33;k++)box(109+k*6,33,1,39,k%4===0?'#2c1d221a':'#58322c16');
   // 水平な止まり木が四つの七宝を結ぶ。
   box(40,166,336,6,black);box(40,167,336,3,mid);box(40,167,336,1,shine);
   for(let x of [122,208,294]){
     diamond(x,169,8,'#553125');diamond(x,169,6,mid);diamond(x,169,4,black);diamond(x,169,2,brass)
   }
   for(let i=0;i<4;i++){
     const x=cx[i];
     glow(x,171,45,'#100913ad');
     disk(x,171,37,'#160b0e');disk(x,168,37,'#241518');
     disk(x,168,36,mid);disk(x,169,35,aged);
     for(let j=0;j<32;j++)dot(x+34*Math.cos(j*Math.PI/16),168+34*Math.sin(j*Math.PI/16),j%2?brass:shine);
     disk(x,168,32,'#4a2b1f');disk(x,168,31,brass);disk(x,168,30,'#130f12');disk(x,168,29,'#17212a');
     glow(x,175,28,'#496673bf');
     for(let d of [-1,1]){
       for(let j=0;j<11;j++){
         const a=x+d*(21-j),h=178+r(j*.73);
         dot(a,h,mid);if(j%3===0){dot(a-d,h,brass);dot(a,h+1,brass);dot(a-d,h-1,mid)}
       }
     }
     box(x-16,178,33,2,aged);box(x-15,178,31,1,brass);
     diamond(x,188,2,mid);diamond(x,188,1,shine);
     sing(g,i,x,162)
   }
   box(97,104,30,1,mid);box(289,104,30,1,mid);
   diamond(131,104,2,brass);diamond(285,104,2,brass);
 }
 function roller(g,b,active){
   const {box,dot,frame,tone}=tools(g);
   for(let k=0;k<33;k++){
     const x=111+6*k;
     for(let a=0;a<2;a++){
       if((k+a)%3===1)continue;
       const dy=r((k*7+23*a+b.roll)%44);
       if(dy>25)continue;
       box(x-1,35+dy,3,2,'#513324');dot(x,35+dy,'#fff6bf')
     }
     const dy=active&&[2,11,21,30][b.note]===k?2:0;
     tone(x-2,58+dy,5,16,'#fff6cb','#8e7865','#493733');
     box(x-2,59+dy,1,13,'#f9dab5')
   }
   tone(107,72,202,6,'#f4c681','#b38752','#603628');frame(106,71,204,8,aged,black);
   for(let x of [111,304]){box(x-1,73,3,3,black);dot(x,73,shine);dot(x,74,mid)}
 }
 const cache=new WeakMap();
 function paint(ctx,images,create,s){
   const b=s.board;if(!b)return;
   if(!cache.has(create)){
     const c=create(416,312);cabinet(c.getContext('2d'));cache.set(create,c)
   }
   ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;
   const {box,disk,diamond,frame,tone,glow}=tools(ctx);
   box(0,0,416,312,'#040309c7');ctx.drawImage(cache.get(create),0,0);
   const count=tune[b.stage].length,active=b.note>=0&&b.now<b.until;
   const player=b.phase==='play';
   const n=player?b.pos:b.cursor;
   roller(ctx,b,active);
   text(ctx,({listen:'光る順番は……',next:'続きがある',miss:'もう一度……',play:'同じ順に押す'})[b.phase],208,104,13,b.phase==='miss'?'#ffb09a':'#ffe3ac');
   for(let i=0;i<4;i++){
     const x=cx[i];
     if(active&&b.note===i){
       const c=b.phase==='miss'?'#f88968':shine;
       glow(x,169,61,b.phase==='miss'?'#e7423561':'#ffb244a0');
       disk(x,168,38,c);disk(x,168,36,'#bb6e36');disk(x,168,34,c);
       disk(x,168,31,'#6e3b24');disk(x,168,30,'#ffc36f');disk(x,168,27,'#fde6a0');
       box(x-14,178,29,2,'#80512b');
       sing(ctx,i,x,162);
       for(let d of [-1,1]){
         diamond(x+23*d,139,3,'#fffbe6');diamond(x+28*d,142,2,c);
         diamond(x+29*d,192,2,c)
       }
     }
     if((player&&b.index===i)||(!player&&active&&b.note===i)){
       const y=119+r(Math.sin(s.t*5)*1.25);
       for(let k=0;k<7;k++)box(x-6+k,y+k,13-2*k,1,k<1?'#fff5cd':'#ffd684')
     }
   }
   for(let k=0;k<count;k++){
     const x=208+23*(k-(count-1)/2);
     disk(x,225,6,'#190f10');disk(x,225,5,mid);disk(x,225,4,'#281a1c');
     if(k<n){
       const cur=k===n-1&&active;
       if(cur)glow(x,225,13,'#f1b050a3');
       disk(x,225,cur?5:4,cur?'#fffcd5':'#f1b75b')
     }
   }
   for(let i=0;i<2;i++){
     const x=146+126*i,sel=b.index===4+i;
     tone(x-53,250,106,30,sel?'#764a2d':'#472923',sel?'#4c2a1d':'#25161a');
     frame(x-53,250,106,30,sel?shine:mid,sel?brass:aged);
     if(sel)for(let d of [-1,1])diamond(x+d*44,265,2,shine);
     text(ctx,i?'戻る':'聴き直す',x,265,12,sel?shine:'#f7e5c6')
   }
   ctx.restore()
 }
 return {start,input,hit,tick,paint,prop}
})();
