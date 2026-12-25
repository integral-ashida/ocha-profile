'use strict';
// 1ドットを全レイヤーで共有。地形・家具・キャラクターとも足元中央を配置の基準にする。
const Field=(()=>{
 const W=416,H=312,tw=640,th=1260;
 const path=y=>320+Math.sin((y-430)*.01)*Math.min(1,Math.max(0,(y-430)/190))*52;
 const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
 const specs={parkBench:[23,9],gate:[14,8],post:[10,6],tree:[11,5],bush:[18,7]};
 const props=[],parts=[];
 const add=(key,x,y,kind='')=>{
  const [w,h]=specs[key.replace(/\d/g,'')];
  props.push({key,x:Math.round(x),y,w,h,kind})
 };
 let seed=307;
 function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 const gx=Math.round(path(592));
 for(let d of [-1,1]){
   for(let y=45;y<1350;y+=30+rng(20)){
     const axis=path(y),edge=y<355?172:117;
     for(let j=3;j>=0;j--){
       let x=axis+d*(edge+j*47+rng(30));
       if(y<335&&Math.abs(x-320)<155)continue;
       add('tree'+rng(6),x,y+rng(30))
     }
   }
   for(let y=298;y<1220;y+=27+rng(26)){
     let x=path(y)+d*(91+rng(32));
     if(y<327)x=320+d*(92+rng(46));
     if(Math.abs(y-592)<45||Math.abs(y-824)<45)continue;
     add('bush'+rng(4),x,y)
   }
   add('gate',gx+d*65,592);
   for(let j=0;j<7;j++)parts.push({side:d,x:gx+d*(78+24*j),y:586})
   for(let i=0;i<4;i++)add('bush'+(i%2+1),320+d*(66+i*24),294+rng(14));
 }
 add('post',gx+37,601,'post');
 add('parkBench',path(854)-67,854,'bench');
 add('bush2',path(871)-96,867);
 add('bush2',path(1007)+69,1007,'flowers');
 // 門内の参道は挿絵の青いあじさい。赤い花は門の手前。
 for(let i=props.length-1;i>=0;i--){
   if(props[i].key.startsWith('bush')&&props[i].y<495)props.splice(i,1)
 }
 add('bush3',path(686)-68,686,'red');
 add('bush1',path(733)+82,733);
 const spots=props.filter(p=>p.kind);
 const blocked=(x,y)=>{
   if(y>1145||y<300||Math.abs(x-path(y))>110)return true;
   if(y<506&&Math.abs(x-path(y))>Math.min(110,32+Math.max(0,y-425)*.965))return true;
   if(Math.abs(y-585)<9&&Math.abs(x-gx)>60)return true;
   return props.some(p=>Math.abs(p.x-x)<p.w+6&&Math.abs(p.y-y)<p.h+4)
 };
 const assets={...House.assets,garden:'garden.webp',akari:'actors/akari.png',teru:'actors/teru.png',sana:'actors/sana.png'};
 for(const n of ['grass',...new Set(props.map(p=>p.key))])assets[n]='tiles/'+(n==='parkBench'?'bench':n)+'.png';
 function painter(display,images,create){
   const buf=create(W,H),c=buf.getContext('2d'),g=display.getContext('2d');
   const paint=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
   const actors=[images.akari,images.teru,images.sana];
   const shade=c.createRadialGradient(208,148,67,208,156,265);
   shade.addColorStop(0,'#05120b00');shade.addColorStop(.55,'#0b20111a');shade.addColorStop(1,'#05131abd');
   // 一度だけ縮小し、拡大縮小と色調整を毎フレーム繰り返さない。
   const home=create(W,H),house=create(288,435);
   // ４階で帽子を返すまでは、髪が見える。身体と歩幅は元の１２コマを共有。
   const bare=create(96,128),hair=bare.getContext('2d');
   const locks=[
    ['.....11.1.....','...11221211...','..1233333321..','.123344334321.','.1344333433321','12333333223231','12323232221221','12221222..1121','12..1.2.....21','1...........1.'],
    ['.......1......','....1112111...','...123332231..','..12344433321.','..13443343321.','.1233333333321','.1123223322321','..1.1221222221','.....1..122221','.........1211.'],
    ['.....11.1.....','...11221211...','..1233333321..','.123344334321.','.1344333433321','12333333323321','12323323322321','12322332222221','12222222223221','.122321223221.']
   ],tone=['','#382220','#593329','#794531','#985d42'];
   for(let row=0;row<4;row++)for(let col=0;col<3;col++){
     const ox=col*32,oy=row*32,j=col===1?0:1;
     const start=oy+11+j,tiles=locks[row===0?0:row===3?2:1];
     hair.drawImage(images.teru,ox,start,32,32-(start-oy),ox,start,32,32-(start-oy));
     tiles.forEach((line,y)=>Array.from(line,(a,x)=>{
       if(a!=='.'){hair.fillStyle=tone[+a];hair.fillRect(ox+9+(row===2?13-x:x),oy+4+j+y,1,1)}
     }))
   }
   images.bareTeru=bare;
   const noPin=create(96,128),brush=noPin.getContext('2d');
   brush.drawImage(images.akari,0,0);
   for(let i=0;i<3;i++){
     const x=i*32,y=i===1?0:1;
     for(const [X,Y,c] of [[10,7,'#814935'],[10,8,'#693a2d'],[11,8,'#704030'],[12,8,'#68392a'],
       [14,40,'#69382a'],[15,40,'#784331'],[16,40,'#814935'],[16,41,'#603426']]){
       brush.fillStyle=c;brush.fillRect(x+X,y+Y+(Y===40||Y===41?32:0),1,1)
     }
   }
   images.noPin26=noPin;
   function person(c,a,hatOff=false){
         let X=Math.round(a.x),Y=Math.round(a.y);
         c.globalAlpha=a.alpha??1;
         paint(X-8,Y-2,16,3,'#14120c63');paint(X-6,Y-3,12,5,'#19150e47');
         let col=a.go?[0,1,2,1][Math.floor(a.distance/7)%4]:1,row={down:0,left:1,right:2,up:3}[a.dir];
         const pic=hatOff?bare:a.noPin26?noPin:actors[a.id];
         if(a.bend33){
            // 膝を曲げても、顔と足元の原寸は変えない。
            c.drawImage(pic,col*32,26,32,6,X-16,Y-5,32,6);
            c.drawImage(pic,col*32,0,32,26,X-16,Y-31+a.bend33,32,26)
         }else c.drawImage(pic,col*32,row*32,32,32,X-16,Y-31,32,32);
         c.globalAlpha=1

   }
   let indoor=null;
   function backdrop(c){
    const paint=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
     c.drawImage(images.garden,0,0,1024,768,0,0,W,H);
     paint(0,0,W,H,'#201b37a6');
     const dusk=c.createLinearGradient(0,0,0,312);
     dusk.addColorStop(0,'#ec8c5c57');dusk.addColorStop(.38,'#44213032');dusk.addColorStop(1,'#070915c7');
     paint(0,0,W,H,dusk);
     let halo=c.createRadialGradient(206,113,5,206,113,88);
     halo.addColorStop(0,'#ffbd6b68');halo.addColorStop(1,'#ffb47200');paint(0,0,W,H,halo);
     for(let col of [178,193,208,223])for(let row of [104,117,130,143])paint(col,row,12,10,'#ffc3715e')

   }
   backdrop(home.getContext('2d'));
   const houseCtx=house.getContext('2d');houseCtx.imageSmoothingEnabled=true;houseCtx.imageSmoothingQuality='high';
   // 館と庭は同じ縮尺。門側だけ木立と地面に溶かし込む。
   houseCtx.drawImage(images.garden,0,0,1024,1536,0,0,288,432);
   const approach=create(640,1260),ground=approach.getContext('2d');
   ground.drawImage(images.grass,0,0);
   const front=create(288,432),yard=front.getContext('2d');
   yard.drawImage(house,0,0);yard.globalCompositeOperation='destination-in';
   const blend=yard.createLinearGradient(0,312,0,408);
   blend.addColorStop(0,'#000');blend.addColorStop(.34,'rgba(0,0,0,.91)');blend.addColorStop(1,'rgba(0,0,0,0)');
   yard.fillStyle=blend;yard.fillRect(0,0,288,432);
   const edge=yard.createLinearGradient(0,0,288,0);
   for(const u of [0,1]){edge.addColorStop(u,'rgba(0,0,0,0)');edge.addColorStop(u?.88:.12,'#000')}
   yard.fillStyle=edge;yard.fillRect(0,0,288,432);
   ground.drawImage(front,176,79);
   function details(c,x,y,kids,t,state){
     for(let seg of parts){
       let x0=seg.x+(seg.side<0?-24:0);
       for(let k=0;k<24;k+=4){
         paint(x0+k,seg.y-23,4,25,'#3d2f23');paint(x0+k,seg.y-23,3,23,'#755a3e');paint(x0+k,seg.y-22,1,20,'#8a755a')
       }
       for(let dh of [-19,-6]){paint(x0,seg.y+dh,24,3,'#4d3e2e');paint(x0,seg.y+dh,24,1,'#ad8863')}
     }
     const visible=props.filter(o=>o.y>=y-2&&o.y<y+H+128&&o.x>x-56&&o.x<x+W+56);
     for(let o of visible){
        let w=o.key.startsWith('tree')?38:o.w+3;
        c.fillStyle='#11191d45';c.beginPath();c.ellipse(o.x+w*.28,o.y,w,Math.max(4,w*.32),-.06,0,Math.PI*2);c.fill()
     }
     for(let a of visible.concat(kids).sort((a,b)=>a.y-b.y)){
       if(a.key){
         let im=images[a.key];c.drawImage(im,Math.round(a.x-im.width/2),a.y-im.height);
         if(a.kind==='post'&&!state.prologueOnly&&Math.sin(t*3)>.57){
           paint(a.x+4,a.y-40,1,5,'#ffe4a6');paint(a.x+2,a.y-38,5,1,'#fff7ca')
         }
       }else{
         person(c,a)
         if(a.reach33>0){
           const k=kids[0],p=a.reach33,dir=Math.sign(k.x-a.x);
           const ax=Math.round(a.x)+dir*5,ay=Math.round(a.y)-14;
           const x=Math.round(ax+(k.x-5-ax)*p),y=Math.round(ay+(k.y-23+k.bend33-ay)*p);
           const {line,box}=WindowArt.pen(c);
           line(ax-1,ay,x-1,y,'#573426');line(ax+1,ay,x+1,y,'#603322');
           line(ax,ay,x,y,'#f1b777');box(x-1,y-1,3,3,'#7d422d');box(x-1,y-1,2,2,'#ffcf94');
           box(ax-2,ay-2,4,4,'#c88a31');box(ax-1,ay-2,3,3,'#ffce54')
         }
       }
     }

   }
   // 玄関の演出中は人物が中央の道にいるので、樹冠や柵をまとめておける。
   const gardenCache=create(640,525),pre=gardenCache.getContext('2d');
   pre.imageSmoothingEnabled=false;pre.drawImage(approach,0,0);
   for(const o of props.filter(o=>o.y<655).sort((a,b)=>a.y-b.y)){
     let w=o.key.startsWith('tree')?38:o.w+3;
     pre.fillStyle='#11191d45';pre.beginPath();pre.ellipse(o.x+w*.28,o.y,w,Math.max(4,w*.32),-.06,0,Math.PI*2);pre.fill()
   }
   for(const o of props.filter(o=>o.y<655).sort((a,b)=>a.y-b.y)){
     const im=images[o.key];pre.drawImage(im,Math.round(o.x-im.width/2),o.y-im.height)
   }
   // メジロの白いアイリングとルリビタキの青い尾・橙色の脇腹。
   function bird(x,y,t,i,blue){
     const f=Math.max(0,t-i*.15),sign=i===1?-1:1;
     if(f>2.6)return;
     x+=sign*(f*54+f*f*21);y-=f*62;
     const back=blue?'#3176bd':'#91ad36',wing=blue?'#164794':'#55742c',top=blue?'#77b5f6':'#c0d94c';
     const p=(a,b,w,h,col)=>paint(x+(sign>0?a:1-a-w),y+b,w,h,col);
     if(!f){p(-5,-1,10,2,'#221b155d');p(-1,-2,1,2,'#493328');p(2,-2,1,2,'#493328')}
     p(-7,-5,6,2,wing);p(-8,-6,3,1,back);p(-4,-7,8,5,'#27352b');p(-3,-5,7,4,'#302d25');p(-4,-6,8,3,back);
     p(-2,-4,6,2,'#f5ead0');p(-2,-4,3,2,blue?'#ffa53b':'#dee76f');p(-4,-6,5,2,wing);
     p(1,-9,5,5,back);p(2,-10,3,1,top);p(5,-7,3,1,'#2b251c');
     p(2,-8,3,3,blue?'#194465':'#fffde5');p(3,-7,1,1,'#100f16');p(2,-4,3,1,blue?'#ffefdd':'#f6e46e');
     if(f)for(let j=0;j<6;j++)p(-1-j,-6+Math.sin(29*f)*j,3,2,j<4?back:wing)
   }
   function frame(state,t){
    let {title,cam,kids,door,birds}=state;
    let x=title?112:clamp(Math.round(cam.x)-208,0,tw-W),y=title?0:clamp(Math.round(cam.y)-156,79,th-H);
    c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
    if(state.room){
      if(!indoor)indoor=interior(images,create,person);
      const pos=indoor(c,state,t);x=pos.x;y=pos.y;
    }else if(title){
     c.drawImage(home,0,0);
    }else{
     c.translate(-x,-y);
     if(state.entryShot){c.drawImage(gardenCache,x,y,W,H,x,y,W,H)}
     else{c.drawImage(approach,x,y,W,H,x,y,W,H)}
     if(y<310){
       if(door){
        paint(297,230,46,51,'#000000');
        const w=Math.round(23*(1-door));
        if(w>0)for(let i=0;i<2;i++)c.drawImage(house,121+i*23,151,23,51,i?343-w:297,230,w,51)
       }
     }
     if(state.entryShot){for(let a of kids)if(a.alpha>0)person(c,a)}else details(c,x,y,kids,t,state);
     for(let i=0;i<2;i++){
       const by=[971,457][i],bx=path(by),f=birds[i]===null?0:t-birds[i];
       for(let k=0;k<3;k++)bird(bx-18+18*k,by+(k%2)*14,f,k,i===1)
     }
     c.setTransform(1,0,0,1,0,0)
    }
    if(!state.room)for(let i=0;i<31;i++){
     let u=(59*i+6*t)%426-5,v=(i*97+Math.sin(i+t*.7)*6+2*t)%320;
     c.globalAlpha=(.28+.25*Math.cos(i*7+t));paint(u,v,1,1,'#fff8b6')
    }
    c.globalAlpha=1;if(!state.room)paint(0,0,W,H,shade);
        g.imageSmoothingEnabled=false;
    g.drawImage(buf,0,0,display.width,display.height);
    return {x,y}
   }
   return frame
 }
 return {W,H,path,spots,blocked,assets,painter,gx}
})();
