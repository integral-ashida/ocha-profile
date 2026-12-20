'use strict';
// ５声のうた。４羽の名前と順序を手がかりにし、音の聞き分けを求めない。
const MusicBox=(()=>{
 const cx=[79,165,251,337],names=['メジロ','ルリビタキ','スズメ','ハト'];
 const controls=[4,6,5],bx=[100,208,316];
 // ふたの裏の条件をそのまま判定する。音ごとの正誤は知らせない。
 function fits(a){
   if(a.length!==5||new Set(a).size!==4)return false;
   const sparrow=a.indexOf(2),dove=a.indexOf(3),eye=a.indexOf(0);
   return sparrow>0&&sparrow<4&&a[sparrow-1]===a[sparrow+1]
     &&dove===a.lastIndexOf(3)&&eye===a.lastIndexOf(0)
     &&Math.abs(dove-eye)>1&&a[dove+1]===1
 }
 function start(){
   return {type:'music',index:0,focus:0,phase:'play',now:0,notes:[],
           note:-1,until:0,pending:[],last:0,misses:0,hint:false}
 }
 function tick(s,audio){
   const b=s.board;if(!b||b.type!=='music')return;
   const t=s.t;b.now=t;
   while(b.pending.length)audio.effect('chime',b.pending.shift());
   if(b.phase==='miss'&&t>=b.reset){
     b.phase='play';b.notes.length=0;b.note=-1
   }
 }
 function hit(b,x,y){
   if(x<0||x>=1248||y<0||y>=936)return;
   x/=3;y/=3;
   if(y>=115&&y<218&&x>=36&&x<380)return 'at'+Math.floor((x-36)/86);
   if(y>=248&&y<290&&x>=46&&x<370)return 'at'+controls[Math.floor((x-46)/108)];
   if(b.hint&&x>=40&&x<=376&&y>=25&&y<=112)return 'at6'
 }
 function input(b,action){
   if(!b||!action)return;
   if(action==='back'){
     if(b.hint){b.hint=false;return 'click'}
     return 'close'
   }
   let i=b.index,j=i;
   if(/^at[0-6]$/.test(action)){
     i=Number(action[2]);
     if(i<4&&b.phase!=='play')return;
     b.index=i;action='ok'
   }
   if(action==='ok'){
     if(i===5)return 'close';
     if(i===6){b.hint=!b.hint;return 'click'}
     if(i===4){
       if(b.phase==='play'&&b.notes.length){b.notes.pop();b.note=-1;return 'click'}
       return
     }
     if(b.phase!=='play')return;
     b.note=i;b.last=b.now;b.until=b.now+.36;b.hint=false;
     b.notes.push(i);
     if(b.notes.length===5){
       if(fits(b.notes))return 'solved';
       b.misses++;b.phase='miss';b.reset=b.now+1.5;
       return 'wrong'
     }
     b.pending.push(i);return
   }
   if(action==='left'||action==='right'){
     const d=action==='left'?-1:1;
     j=i<4?(i+d+4)%4:controls[(controls.indexOf(i)+d+3)%3]
   }else if(action==='up'||action==='down'){
     if(i>=4)j=i===4?0:i===5?3:b.focus===2?2:1;
     else{j=i===0?4:i===3?5:6;b.focus=i}
   }
   if(i!==j){b.index=j;return 'click'}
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
   g.save();g.translate(0,-8);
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
   g.restore()
 }
 // 巻き軸の上に留められた紙。失敗後もヒントは自分で開いた時だけ表示する。
 const words=[
   ['４羽とも鳴いたよ。鳴いた順に５回押してね。','スズメのすぐ前も　すぐ後も　同じ鳥。','ハトとメジロは１回ずつ。間に別の声がした。','ハトのすぐ後に　ルリビタキが鳴いた。'],
   ['（２回鳴いた鳥は……）','４羽とも１回ずつ鳴くと　合わせて４回。','５回のうち　１羽だけが２回鳴いている。','スズメの前後にいるのは　どの鳥だろう。'],
   ['（スズメの前と後）','ハトとメジロは　１回しか鳴いていない。','スズメの前後に　スズメは来ない。','同じ鳥で挟むなら　あの鳥しかいない。'],
   ['ルリビタキ　→　スズメ　→　ルリビタキ','この３つの音で　ひとかたまり。','ハトとメジロは　隣に並べられないから','このかたまりが入る場所は　ひとつだけ。']
 ];
 function stationary(g){
   const {box,dot,frame,disk,tone,diamond}=tools(g);
   // 下の五つの窓には押した順に刻印がせり出す。
   const brown='#4a2817';
   box(41,27,335,84,'#170b0abd');box(44,29,331,84,'#130907aa');
   tone(41,24,334,84,'#ca9d68','#f8e4b7','#f2d9ab','#e9c699','#c39a68');
   frame(41,24,334,84,'#f6d6aa','#b68151');
   let n=7321;
   for(let i=0;i<450;i++){
     n=(Math.imul(48271,n)+103)>>>0;dot(43+n%329,26+((n>>>12)%80),i%2?'#6a3d2317':'#f9e8c531')
   }
   box(55,46,306,1,'#9b623844');box(55,47,306,1,'#fff3cb70');
   for(const x of [47,368]){
     for(const y of [30,101]){
       disk(x+1,y+1,3,'#5b2d1b66');disk(x,y,3,brown);disk(x,y,2,brass);
       box(x-1,y,3,1,aged);dot(x-1,y-1,shine)
     }
   }
   // 刻印の名札
   for(const x of cx){
     box(x-34,195,69,18,'#180d0f');frame(x-33,195,67,17,mid,aged);
     diamond(x,215,1,mid)
   }
   tone(41,226,335,6,aged,shine,mid,aged);
   for(let x of [45,371]){
     disk(x,229,8,brown);disk(x,229,7,mid);disk(x,229,5,aged);disk(x,229,4,black);
     disk(x,229,2,brass);dot(x-1,228,shine)
   }
   tone(55,216,307,26,aged,mid,brass,aged);
   frame(55,216,307,27,'#9f6d3e',black);
   for(let i=0;i<5;i++){
     const x=208+(i-2)*60;box(x-29,218,58,22,'#180b0e');
     frame(x-29,218,58,22,'#5c3926','#e5b872');diamond(x,229,2,'#69402e')
   }
 }
 const cache=new WeakMap();
 function paint(ctx,images,create,s){
   const b=s.board;if(!b)return;
   if(!cache.has(create)){
     const c=create(416,312);const g=c.getContext('2d');cabinet(g);stationary(g);cache.set(create,c)
   }
   ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;
   const {box,disk,diamond,frame,tone,glow}=tools(ctx);
   box(0,0,416,312,'#040309c7');ctx.drawImage(cache.get(create),0,0);
   const active=b.note>=0&&b.now<b.until,miss=b.phase==='miss';
   const clue=b.hint?Math.min(3,1+b.misses):0;
   const card=words[clue];
   text(ctx,miss&&!clue?'（……留め金は　まだ動かない）':card[0],208,36,13.7,miss&&!clue?'#8e161d':'#682b1c');
   for(let i=1;i<4;i++){
     const y=39+19*i;
     text(ctx,card[i],208,y,13.75,'#271510')
   }
   for(let i=0;i<4;i++){
     const x=cx[i];
     if(active&&b.note===i){
       const c=miss?'#f88968':shine;
       glow(x,160,57,miss?'#e7423561':'#ffb244a0');
       disk(x,160,36,c);disk(x,160,34,'#bb6e36');disk(x,160,32,c);
       disk(x,160,30,'#6e3b24');disk(x,160,29,'#ffc36f');disk(x,160,27,'#fde6a0');
       box(x-14,170,29,2,'#80512b');sing(ctx,i,x,153)
     }
     if(b.index===i){
       const y=113+r(Math.sin(s.t*5)*1.25);
       for(let k=0;k<7;k++)box(x-6+k,y+k,13-2*k,1,k<1?'#fff5cd':'#ffcf74');
       frame(x-33,195,67,17,shine,brass)
     }
     text(ctx,names[i],x,203.5,12.3,b.index===i?shine:'#e5cca6')
   }
   const shake=miss?r(1.9*Math.sin((b.reset-b.now)*41)*Math.max(0,(b.reset-b.now)-1)*2):0;
   for(let k=0;k<5;k++){
     const x=208+60*(k-2)+shake;
     if(k<b.notes.length){
       const n=b.notes[k],cur=k===b.notes.length-1&&active;
       ctx.save();
       if(cur&&!miss){
         const k=Math.max(0,1-(b.now-b.last)/.16);
         ctx.beginPath();ctx.rect(x-28,219,56,20);ctx.clip();
         ctx.translate(0,r(k*k*20))
       }
       tone(x-28,219,56,20,miss?'#6b181b':'#9d6737',miss?'#b33d32':'#edc683',miss?'#772423':'#ad7c48');
       text(ctx,names[n],x,229.4,10.8,miss?'#fff3e6':'#281008');
       ctx.restore();
       if(cur)frame(x-28,219,56,20,shine,brass)
     }else if(k===b.notes.length){
       const a=.52+.3*Math.sin(s.t*4);
       ctx.save();ctx.globalAlpha=a;diamond(x,229,4,brass);diamond(x,229,1,shine);ctx.restore()
     }
   }
   for(let i=0;i<3;i++){
     const x=bx[i],sel=b.index===controls[i];
     tone(x-48,251,96,30,sel?'#764a2d':'#472923',sel?'#4c2a1d':'#25161a');
     frame(x-48,251,96,30,sel?shine:mid,sel?brass:aged);
     if(sel)for(let d of [-1,1])diamond(x+d*40,266,2,shine);
     const label=['一音戻す',clue?'紙に戻る':'考える','離れる'][i];
     text(ctx,label,x,266,13,sel?shine:(!i&&!b.notes.length)?'#ae9077':'#f7e5c6')
   }
   ctx.restore()
 }
 return {start,input,hit,tick,paint,prop}
})();
