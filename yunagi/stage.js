'use strict';
function stageRenderer(canvas,images,create,layer=null){
 const scene=Field.painter(canvas,images,create);let ctx=canvas.getContext('2d');
 const face='"Hiragino Mincho ProN","Hiragino Mincho Pro","ヒラギノ明朝 ProN","HiraMinProN-W3","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif';
 const logo=titleLettering(create);
 const cream='#faf3de',gold='#eecd88',C=624;
 let camera={},boxes=[];
 function word(str,x,y,size,color=cream,align='center',weight=500){
   ctx.fillStyle=color;ctx.textAlign=align;ctx.font=weight+' '+size+'px '+face;
   ctx.fillText(str,x,y)
 }
 function fill(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function diamond(x,y,r,col){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.strokeRect(-r,-r,2*r,2*r);fill(-r*.42,-r*.42,r*.84,r*.84,col);ctx.restore()
 }
 function rule(x,y,w){
    let ink=ctx.createLinearGradient(x-w,y,x+w,y);
    ink.addColorStop(0,'#ffe3a500');ink.addColorStop(.5,'#ffe3a5');ink.addColorStop(1,'#ffe3a500');
    fill(x-w,y,w-19,1.5,ink);fill(x+19,y,w-19,1.5,ink);diamond(x,y,6,gold)
 }
 function titleArt(s){
   const end=!s.title;
   ctx.save();ctx.globalAlpha=1;
   const top=end?474:400;
   let band=ctx.createLinearGradient(0,0,0,936);
   band.addColorStop(0,'#160f0b00');band.addColorStop(.4,end?'#0c10158c':'#130f184f');band.addColorStop(.8,end?'#06111b56':'#09071451');band.addColorStop(1,'#0a080e95');
   fill(0,0,1248,936,band);
   ctx.shadowColor='#100c09';ctx.shadowBlur=14;ctx.shadowOffsetY=4;
   const width=950,height=212*width/1064;
   ctx.shadowBlur=18;ctx.shadowColor='#150e0e';ctx.shadowOffsetY=5;
   ctx.drawImage(logo,C-width/2,top-53-height/2,width,height);
   ctx.shadowBlur=0;ctx.shadowOffsetY=0;
   const y=top+67;
   for(let d of [-1,1]){
     const line=ctx.createLinearGradient(C,0,C+d*346,0);
     line.addColorStop(0,'#f9d99f');line.addColorStop(1,'#f9d99f00');
     fill(C+21*d,y,325*d,1.5,line);
     fill(C+(d<0?-8:1),y-10,7,9,'#ffe1a5');
     fill(C+(d<0?-8:1),y+1,7,9,'#e5a566')
   }

   ctx.restore()
 }
 // ロゴ、影、罫線を一枚の透明なレイヤーに描き、描き直さずに透明度だけ動かす。
 const titleLayers=[true,false].map(title=>{
   const saved=ctx,art=create(1248,936);ctx=art.getContext('2d');
   titleArt({title});ctx=saved;return art
 });
 let lastArt=null,lastOpacity=-1;
 function title(s){
    const art=titleLayers[s.title?0:1];
    const opacity=(s.title&&!s.menu?.title?0:s.logo)*(1-(s.blackout||0));
    if(layer){
      if(lastArt!==art&&opacity>0){
        const ink=layer.getContext('2d');
        ink.clearRect(0,0,1248,936);ink.drawImage(art,0,0);lastArt=art
      }
      if(lastOpacity!==opacity){layer.style.opacity=String(opacity);lastOpacity=opacity}
    }else if(opacity>0){
      ctx.save();ctx.globalAlpha=opacity;ctx.drawImage(art,0,0);ctx.restore()
    }
 }
 function panel(x,y,w,h){
   fill(x,y,w,h,'#0e1013f5');ctx.lineWidth=1.6;ctx.strokeStyle='#e8d6ae';ctx.strokeRect(x,y,w,h);
   ctx.strokeStyle='#756e5d';ctx.strokeRect(x+6,y+6,w-12,h-12);
   for(let i of [x,x+w])for(let j of [y,y+h]){
     ctx.save();ctx.translate(i,j);ctx.scale(i===x?1:-1,j===y?1:-1);ctx.strokeStyle='#f1e1be';ctx.beginPath();ctx.moveTo(0,25);ctx.lineTo(11,14);ctx.lineTo(11,11);ctx.lineTo(14,11);ctx.lineTo(25,0);ctx.stroke();ctx.restore()
   }
 }
 function records(s){
   const m=s.menu;
   fill(0,0,1248,936,'#06081294');
   panel(137,122,974,692);word(m.name,C,207,45,gold);rule(C,241,384);
   m.rows.forEach(([label,fn,off],i)=>{
      const y=272+127*i,sel=i===m.index,col=off?'#928c83':sel?'#ffe2a3':cream;
      boxes.push([167,y,914,i===3?120:123]);
      if(i===3){const pad=Math.max(94,Array.from(label).length*20+28);if(sel){diamond(C-pad,y+66,7,gold);diamond(C+pad,y+66,7,gold)}word(label,C,y+80,40,col);return}
      if(sel){fill(171,y,906,120,'#73d4c315');Pocket.record(ctx,209,y+60)}
      word('記録　'+['一','二','三'][i],248,y+73,34,col,'left',400);
      fill(403,y+24,1,72,'#dac7985a');
      const f=m.files[i];
      if(f){
          word(f.place,450,y+52,38,col,'left',400);
          word(f.date,450,y+96,32,sel?'#edd1a3':'#bdb6a7','left',400)
      }else word('空き',450,y+74,36,'#958f85','left',400);
      fill(183,y+122,882,1,'#e9d0a132')
   })
 }

 // ひとやすみの見開き。見たことのある扉にだけ部屋の名前を添える。
 function bearings29(s){
   const m=House.rooms[s.room],p=s.kids[0],entry=s.dusk.entry29;
   if(!m||!p)return;
   const L=82,H=223+s.menu.rows.length*79,T=Math.round((936-H)/2),W=530,c=L+W/2;
   panel(L,T,W,H);
   word(m.name,c,T+76,[...m.name].length>12?31:36,gold);rule(c,T+106,194);
   const zones=m.zones||[[0,96,m.w,m.h]],scale=Math.min(404/m.w,210/(m.h-96),1.50);
   const x0=Math.round(c-scale*m.w/2),y0=Math.round((T+H/2)-scale*(m.h-96)/2);
   ctx.save();ctx.translate(x0,y0);ctx.scale(scale,scale);ctx.translate(0,-96);
   ctx.beginPath();
   for(const [x,y,r,b] of zones)ctx.rect(x,y,r-x,b-y);
   ctx.lineWidth=3/scale;ctx.strokeStyle='#a38a68';ctx.stroke();
   ctx.fillStyle='#202128';ctx.fill();ctx.clip();
   // 輪郭と床材。隣の部屋、アイテム、未確認の通り道のマークは描かない。
   for(let i=0;i<m.w+m.h;i+=8/scale){
     ctx.beginPath();ctx.strokeStyle='#ccb38916';ctx.lineWidth=1/scale;
     ctx.moveTo(i,96);ctx.lineTo(i-m.h,m.h+96);ctx.stroke()
   }
   const obstacle=(x,y,w,h)=>fill(x,y,w,h,'#0e0f14');
   ctx.restore();
   const X=u=>x0+u*scale,Y=v=>y0+(v-96)*scale;
   const previous=entry?.room===s.room&&House.rooms[entry.from];
   function pin(x,y){
      ctx.save();ctx.beginPath();ctx.arc(x,y,11,0,2*Math.PI);
      ctx.lineWidth=2;ctx.strokeStyle='#ffc09a';ctx.stroke();ctx.fillStyle='#8e3836';ctx.fill();
      ctx.beginPath();ctx.arc(x,y,4,0,2*Math.PI);ctx.fillStyle='#fff0cb';ctx.fill();ctx.restore()
   }
   const toward=House.wayHome(s);
   const exits=m.items.filter(o=>o.to||o===toward?.gate);
   const previousGate=previous&&exits.filter(o=>o.to===entry.from)
      .sort((a,b)=>Math.hypot(a.x-entry.x,a.y-entry.y)-Math.hypot(b.x-entry.x,b.y-entry.y))[0];
   const tags=[], abbrev={foyer:'玄関',passage:'鏡の廊下',spine:'渡り廊下',rose:'回廊',basin25:'子守部屋',watch25:'寝室',
      time25:'雨の昇降口',sunPorch31:'迎え廊下',court:'子供部屋前',lane26:'東廊下',watchRoom26:'のぞき窓',porch25:'風の間',dressing25:'衣装部屋',lining48:'窓の裏',arch26:'窓廊下',duty:'小部屋',kiln27:'工房'};
   for(const o of exits){
      const forward=o===toward?.gate;
      if(!forward&&o!==previousGate&&!s.dusk.doors30?.[s.room+'/'+o.to+'/'+(o.pair||'')])continue;
      const dst=House.rooms[o.to],name=abbrev[o.to]||dst?.name.split('　').pop();
      const label=forward?toward.name:o.pair?name+'・'+(o.pair==='west'?'西':'東'):dst.floor!==m.floor&&dst.name.includes('　')?dst.name.slice(0,2)+' '+name:name;
      const x=X(o.x), y=Y(o.side?o.y:o.exit?m.h:96);
      const bottom=o.exit||o.side&&(o.side==='right'?m.key!=='lane26':m.key==='court'||m.key==='time25');
      const width=26*[...label].length+16;
      tags.push({label,x,y,width,bottom:!!bottom,here:o===previousGate,forward});
   }
   ctx.save();ctx.lineWidth=1.5;
   for(const bottom of [true,false]){
      const labels=tags.filter(tag=>tag.bottom===bottom).sort((a,b)=>a.x-b.x);
      const base=bottom?Y(m.h)+46:Y(96)-28;
      let edge=L+23;
      for(const tag of labels){
         tag.cx=Math.max(edge+tag.width/2,tag.x);edge=tag.cx+tag.width/2;
      }
      edge=L+W-23;
      for(let j=labels.length-1;j>=0;j--){
         const tag=labels[j];
         tag.cx=Math.min(edge-tag.width/2,tag.cx);edge=tag.cx-tag.width/2;
      }
      for(const {label,x,y,cx,here,forward} of labels){
         const ink=forward?'#ffcf7d':here?'#9ddbee':'#dfcba2';
         ctx.strokeStyle=ink;ctx.beginPath();ctx.moveTo(x,y);
         const bend=bottom?Y(m.h)+9:Y(96)-9;
         ctx.lineTo(x,bend);ctx.lineTo(cx,bottom?base-25:base+8);ctx.stroke();
         diamond(x,y,6,ink);word(label,cx,base,26,ink);
      }
   }
   ctx.restore();
   if(previous&&!previousGate)diamond(X(entry.x),Y(entry.y),8,'#8fcfdd');
   pin(X(p.x),Y(p.y));fill(L+50,T+H-122,W-100,1,'#a7956d69');
   pin(L+76,T+H-85);word('現在地',L+103,T+H-76,27,cream,'left');
   if(toward){
      const text=s.dusk.escaped27?'玄関から外へ':m.key==='passage'?'鏡の階段を下りる':'１階の鏡へ戻る';
      diamond(L+76,T+H-41,8,'#ffcf7d');word(text,L+103,T+H-32,26,'#ffdb98','left')
   }else if(previous){diamond(L+76,T+H-41,8,'#8fcfdd');word(previous.name.split('　').pop()+'から',L+103,T+H-32,26,'#c6d3da','left')}
 }


 const dialogY=685;
 function dialoguePanel(){panel(42,dialogY,1164,229)}
 // 人形や食卓を隠さないように、問いと選択肢を同じ欄に並べる。
 function choice(m){
   dialoguePanel();
   const yc=dialogY+115,x=960,step=m.rows.length===3?63:78;
   const size=Math.min(42,Math.floor(599/Math.max(1,Array.from(m.name).length)));
   word(m.name,89,yc+Math.round(size*.36),size,gold,'left',400);
   ctx.save();ctx.translate(721,yc);ctx.rotate(Math.PI/2);rule(0,0,88);ctx.restore();
   m.rows.forEach(([label],i)=>{
     const y=yc+(i-(m.rows.length-1)/2)*step,sel=i===m.index;
     boxes.push([x-213,y-step/2,426,step]);
     if(sel){diamond(x-177,y,7,gold);diamond(x+177,y,7,gold)}
     word(label,x,y+14,39,sel?'#ffe4aa':cream)
   })
 }
 function menu(s){
   if(s.menu.layout==='choice'&&s.fx?.kind!=='offer35')return choice(s.menu);
   if(s.menu.layout==='bag')return Pocket.paint(ctx,images,create,s,boxes);
   if(s.menu.layout==='records')return records(s);
   let m=s.menu,top=590,step=80;
   if(m.title&&m.rows.length===6){top=539;step=56}
   const rest=m.layout==='rest',gap=rest?48:0;
   const guide=rest&&s.room&&s.dusk&&!s.chase&&!s.searching&&!s.rush;
   const ctr=guide?901:C;
   if(!m.title){
     const tape=s.fx?.kind==='offer35';
     if(!tape)fill(0,0,1248,936,rest?'#07081299':'#0c0e135f');
     step=rest?79:76;
     const h=175+m.rows.length*step+gap,y=tape?579:Math.round((936-h)/2),w=rest?550:754;
     if(guide)bearings29(s);
     const span=guide?530:w;
     panel(ctr-span/2,y,span,h);word(m.name,ctr,y+74,42,gold);rule(ctr,y+106,span/2-65);
     top=y+183;
   }
   ctx.save();ctx.shadowBlur=7;ctx.shadowColor='#050504';ctx.shadowOffsetY=3;
   m.rows.forEach(([name,fn,off],i)=>{
     // 余白を行として扱わない。クリック判定も文字と同じ位置にずらす。
     let y=top+step*i+(i?gap:0),sel=i===m.index,size=m.title?46:([...name].length>14?31:39);
     const bw=m.title?462:rest?500:718;
     boxes.push([ctr-bw/2,y-53,bw,step-2]);
     if(sel){
       const rr=(m.title?161:rest?192:303)+Math.sin(s.t*3)*3;
       diamond(ctr-rr,y-14,7,gold);diamond(ctr+rr,y-14,7,gold)
     }
     word(name,ctr,y,size,off?'#ac9f938e':sel?'#ffe4aa':cream)
   });ctx.restore()
 }
 const names=['あかり','てる','さな'];
 // 鉛筆の線は印画紙の余白に残る。文字は書き順に一画ずつ。
 function paint(s){
   boxes=[];
   if(s.mode==='over'){
      if(layer&&lastOpacity!==0){layer.style.opacity=0;lastOpacity=0}
      const age=s.t-s.overAt;
      ctx.save();fill(0,0,1248,936,'#000');
      ctx.globalAlpha=Math.max(0,Math.min(1,(age-.15)/.52,(2.68-age)/.27));
      ctx.font='400 56px "Times New Roman", "Noto Serif", serif';
      ctx.fillStyle='#e9e2d9';ctx.textAlign='center';ctx.textBaseline='middle';
      if('letterSpacing' in ctx)ctx.letterSpacing='10px';
      ctx.fillText('GAME OVER',C,468);
      ctx.restore();return
   }
   if(s.mode==='notice'){
     ctx.save();title(s);
     const dim=ctx.createRadialGradient(C,225,0,C,225,650);
     dim.addColorStop(0,'#37252a');dim.addColorStop(.44,'#18141d');dim.addColorStop(1,'#080811');
     fill(0,0,1248,936,dim);
     ctx.imageSmoothingEnabled=false;
     for(let j=0;j<3;j++){
       const x=C+(j-1)*80;
       fill(x-38,127,76,105,'#100f18');fill(x-35,130,70,97,'#875049');
       for(let a=0;a<7;a++)fill(x-34,130+a*13,68,13,['#714857','#965354','#b8694e','#cf8657','#f2ac6c','#f9c583','#ffd793'][a]);
       fill(x-34,177,68,4,'#3c2830');
       ctx.drawImage(images[['akari','teru','sana'][j]],32,96,32,32,x-48,168,96,96);
     }
     fill(C-134,262,268,5,'#100f18');fill(C-121,267,242,2,'#583d37');
     word('この物語はフィクションです',C,348,45,cream,'center',400);
     word('実在の人物・団体・場所とは関係ありません',C,422,35,'#d3c7bd','center',400);
     word('突然の物音や光　流血の表現があります',C,476,35,'#d3c7bd','center',400);
     rule(C,539,425);
     word('アイテムは自動で使用されません',C,626,40,'#f0cf9b','center',400);
     word('使いたい場所の前に立ち　Ｅキーで持ち物を開きます',C,705,36,cream,'center',400);
     word('品物を選んで　Ｓｐａｃｅキーで使います',C,760,36,cream,'center',400);
     word(s.prologueOnly?'タップで進む':'Space　進む',C,879,31,'#ffffff');
     ctx.restore();return
   }
   if(s.cine){
     ctx.save();Finale.paint(ctx,images,create,s);ctx.restore();
     camera={x:0,y:0};
   }else if(s.room==='loft26'&&s.fx?.kind==='lift43'){
      // 手足が見えるように扉へゆっくり寄る。移動が再開する前に元の画角へ。
      const t=s.fx.u*6.50;
      const ramp=u=>{const h=Math.max(0,Math.min(1,u));return h*h*(3-2*h)};
      const k=ramp(t/1.76)*ramp((6.5-t)/1.32),z=1+2*k/3;
      const tx=Math.round(624-3*(208+72*k)*z),ty=Math.round(468-3*(156-34*k)*z);
      ctx.save();ctx.translate(tx,ty);ctx.scale(z,z);
      camera={...scene(s,s.t),z,tx,ty};ctx.restore()
   }else camera=scene(s,s.t);
   for(const v of [August28,Afterlight,Star26,Sun26,Moon26,Fourth26]){ctx.save();v.board(ctx,images,s,s.t);ctx.restore()}
   title(s);
   if(s.blackout)fill(0,0,1248,936,'rgba(8,9,8,'+s.blackout+')');
   if(s.fade)fill(0,0,1248,936,'rgba(8,9,8,'+s.fade+')');
   if(s.room&&s.mode!=='film'&&!s.line&&!s.menu&&s.labelUntil>s.t&&s.fade<.8&&!s.finish){
      ctx.save();ctx.globalAlpha=(1-s.fade)*Math.min(1,(s.labelUntil-s.t)*2);
      fill(36,32,126,58,'#0b1015d9');fill(36,32,2,58,gold);word(s.roomLabel,99,73,31);ctx.restore()
   }
   if(s.prologueOnly&&s.mode==='threshold'){
     const u=Math.min(1,Math.max(0,(s.t-s.thresholdAt-.35)/.95));
     ctx.save();ctx.globalAlpha=u*u*(3-2*u);
     ctx.shadowColor='#060609';ctx.shadowBlur=12;ctx.shadowOffsetY=3;
     word('続きはＰＣでプレイ',C,679,57,'#fff0ce', 'center',600);
     if(s.t-s.thresholdAt>=1.35)word('タップでタイトルに戻る',C,814,36,'#fff4dd');
     ctx.restore()
   }
   // 電話は決定を待つ。応答後も通話中の名前欄は通常と同じ大きさ・太さ。
   const fx=s.fx;

   if(fx?.kind==='phone'){
     const u=fx.u,k=Math.min(1,u*4,(1-u)*4);
     fill(0,0,1248,936,'rgba(3,4,11,'+(.83*k)+')');
     ctx.save();ctx.globalAlpha=k;
     const elapsed=s.t-(s.rang||s.t);
     const shake=s.mode==='ring'?(elapsed<.75):u<.22;
     ctx.translate(C+(shake?Math.round(3*Math.sin(s.t*98)):0),466+Math.round(52*(1-k)*(1-k)));
     const layer=(w,h,c,dy=0)=>fill(-w/2,-h/2+dy,w,h,c);
     function bevel(w,h,r,c){
       layer(w-2*r,h,c);layer(w,h-2*r,c);layer(w-r,h-8,c);layer(w-8,h-r,c)
     }
     bevel(378,622,20,'#525363');bevel(372,614,20,'#181722');bevel(354,598,14,'#080a14');
     layer(68,6,'#282938',-280);
     const bg=ctx.createLinearGradient(0,-250,0,276);
     bg.addColorStop(0,'#1a2938');bg.addColorStop(.49,'#163041');bg.addColorStop(1,'#0e121f');layer(330,506,bg);
     for(let i=0;i<4;i++)fill(-148+i*6,-228-i*3,4,5+i*3,'#aebac6');
     fill(115,-237,29,13,'#a6b5bf');fill(118,-234,23,7,'#233040');fill(118,-234,16,7,'#a6b5bf');fill(145,-234,3,7,'#a6b5bf');
     word('着 信 中',0,-174,26,'#bfdcda','center',400);
     // 連絡先には、遊びに来た日のドット絵を使う。
     ctx.save();ctx.translate(0,-62);ctx.beginPath();ctx.arc(0,0,85,0,Math.PI*2);ctx.clip();
     fill(-86,-86,172,172,'#b8dbe0');fill(-86,21,172,66,'#729c86');
     ctx.imageSmoothingEnabled=false;
     for(let j=0;j<7;j++){
       let x=j*26-80,y=20+Math.round(18*Math.sin(j*2.3));
       fill(x-12,y,27,42,'#497b67');fill(x-8,y-13,17,30,'#63977b');
       for(let [dx,dy] of [[-8,2],[0,-8],[7,4],[0,7]]){fill(x+dx-4,y+dy-4,10,10,'#9185b0');fill(x+dx-1,y+dy-3,5,5,'#edd7ff')}
     }
     ctx.drawImage(images.sana,36,1,24,24,-96,-81,192,192);
     ctx.restore();
     word('瀬底　紗名',0,83,45,'#fcfaf6','center',400);
     ctx.translate(0,170);
     for(let i=0;i<2;i++){
       let u=(s.t*.66+i*.5)%1;
       ctx.strokeStyle='rgba(160,214,197,'+(1-u)*.46+')';ctx.lineWidth=2;
       ctx.beginPath();ctx.arc(0,0,45+u*34,0,2*Math.PI);ctx.stroke()
     }
     ctx.fillStyle='#488672';ctx.beginPath();ctx.arc(0,0,41,0,2*Math.PI);ctx.fill();
     ctx.lineWidth=10;ctx.strokeStyle='#f1fff3';ctx.lineCap='round';
     ctx.beginPath();ctx.moveTo(-12,-18);ctx.lineTo(-17,-14);ctx.bezierCurveTo(-18,-2,7,20,14,16);ctx.lineTo(18,11);ctx.stroke();
     ctx.restore()
   }
   if(fx?.kind==='goal'){
     const u=fx.u;
     fill(0,0,1248,936,'rgba(2,4,9,'+Math.min(.66,u*4.6)+')');
     panel(42,685,1164,229);
     const old=Kan.玄関[0][1],next=Yoi.目的;
     word(old.slice(0,Math.ceil(u*52)),89,780,45,'#fffaf0','left',400);
     const end=ctx.measureText(old).width;
     for(let pass=0;pass<2;pass++){
       const p=Math.max(0,Math.min(1,(u-.305)/.047));
       if(p<=0)continue;
       ctx.save();ctx.beginPath();
       for(let j=0;j<=Math.ceil(96*p);j++){
         const k=Math.min(j/96,p);
         const x=78+(end+24)*k,y=759-5*k+pass*13+Math.sin(k*8+pass)*.65+Math.sin(j*4.13)*.34;
         if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
       }
       ctx.strokeStyle=pass?'#ef282e':'#e91c25';ctx.lineWidth=pass?6:7;ctx.lineCap='round';ctx.stroke();ctx.restore()
     }
     word(next.slice(0,Math.max(0,Math.floor((u-.55)*43))),89,851,45,'#fffaf0','left',400);
     if(s.mode==='goal'){ctx.fillStyle='#fffae6';ctx.beginPath();let y=880+3*Math.sin(s.t*5);ctx.moveTo(1147,y-7);ctx.lineTo(1162,y+6);ctx.lineTo(1177,y-7);ctx.fill()}
   }
   if(s.mode==='credits'||s.mode==='end'){
     const a=Math.min(1,(s.t-s.creditAt)*1.25);
     ctx.save();fill(0,0,1248,936,'rgba(3,6,13,'+(.64*a)+')');ctx.globalAlpha=a;
     const e=Story.endings[s.ending],u=s.t-s.creditAt;
     const phase=u<8?0:u<15?1:2;
     if(s.mode==='end'){
       word('結末　'+e[1],C,317,32,gold);rule(C,367,175);
       word(e[0],C,500,75,cream,'center',400);rule(C,590,175);
       word('決定でタイトルに戻る',C,857,32,cream);
     }else{
       const period=[8,7,12][phase],v=u-[0,8,15][phase];
       ctx.globalAlpha=a*Math.min(1,v/.85,Math.max(0,(period-v)/.95));
       if(phase===0){
        word('窓の外は夕暮れ',C,441,71,cream,'center',500);rule(C,506,257);
        word('結末　'+e[1]+'　　'+e[0],C,595,37,gold)
       }else if(phase===1){
         word('東雲　明莉',C,350,47);word('東雲　照',C,475,47);word('瀬底　紗名',C,600,47)
       }else{
          word('企画・制作',C,383,33,gold);word('お茶。',C,495,64);rule(C,562,155)
       }
     }
     ctx.restore();return
   }
   if(fx?.kind==='caught'){
     const n=fx.u,x=Math.floor(Math.max(0,Math.min(1,(n-.26)*1.67))*625);
     fill(0,0,1248,936,'rgba(80,16,24,'+Math.max(0,.27-n*.4)+')');
     for(const a of [0,1]){
       let px=a?1248-x:0;
       fill(px,0,x,936,'#0b080d');if(x>7)fill(a?px+3:px+x-7,0,4,936,'#423238')
     }
     fill(0,0,1248,936,'rgba(0,0,0,'+Math.max(0,(n-.6)*2.5)+')')
   }
   if(s.room==='supper'&&s.dusk.pick!=null&&!s.line&&!s.menu&&!s.changing){
     const t=Yoi.人形[s.dusk.seats[s.dusk.pick]]+'を抱いている';
     fill(412,824,424,70,'#0b1015e6');word(t,C,870,33,'#f6e3bf','center',400)
   }
   if(s.line&&fx?.kind==='film35'){
     // テープの中の声。字幕を中央に置き、会話欄と違う見え方にする。
     const two=s.line[1].includes('\n'),y=two?840:867;
     ctx.save();fill(0,794,1248,142,'#0c0713a8');
     ctx.shadowColor='#090810';ctx.shadowBlur=5;ctx.shadowOffsetY=3;
     const all=s.line[1].split('\n'),shown=s.visible.split('\n');
     ctx.font='400 42px '+face;
     shown.forEach((v,i)=>word(v,C-ctx.measureText(all[i]).width/2,y+i*60,42,'#fff8df','left',400));
     ctx.restore()
   }else if(s.line){
     // 会話と調べた結果は立ち位置にかかわらず下側にそろえる。
     const [i,str]=s.line,a=s.visible.split('\n'),y=dialogY;
     const twoLines=str.includes('\n');
     dialoguePanel();
     if(i!=null)word(s.fx?.kind==='pane40'&&i===1?'てる　（窓の向こうから）':s.voice?'さな　（１階から）':s.fromUp?'てる　（上の階から）':s.onPhone&&i===2?'さな　（電話）':names[i],94,y+65,45,(s.voice||s.onPhone&&i===2||s.fromUp)?'#c2dafa':'#ffda8d','left',400);
     a.forEach((l,j)=>word(i===null||str.startsWith('（')?l:(j===0?'「':'　')+l+(!s.typing&&j===a.length-1?'」':''),i==null?89:72,y+(i==null? (twoLines?97:130):126)+j*62,45,'#fffaf0','left',400));
     if(!s.typing&&(s.mode!=="count"||s.number<10||s.countDone)){
       ctx.strokeStyle=cream;ctx.lineWidth=3;let yy=y+204+3*Math.sin(s.t*4);
       ctx.beginPath();ctx.moveTo(1149,yy-8);ctx.lineTo(1162,yy+1);ctx.lineTo(1175,yy-8);ctx.stroke()
     }
   }
   if(s.menu){
     if(s.menu.title&&s.menu.name===''){ctx.save();ctx.globalAlpha=.69*s.menuAlpha;word('v1.0',1204,893,24,'#d3c5aa','right',400);ctx.restore()}
     if(!layer&&s.menu.title){ctx.save();ctx.globalAlpha=s.menuAlpha;word("制作　お茶。",C,891,28,"#dbcdb4");ctx.restore()}
     ctx.save();if(s.menu.title)ctx.globalAlpha=s.menuAlpha;
     menu(s);
     ctx.restore()
   }
   if(s.hint&&s.hintEnd>s.t&&!s.menu){
     fill(738,35,465,70,'#0c0e0ecb');word(s.hint,970,82,28)
   }
 }
 function hit(x,y){return boxes.findIndex(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)}
 function world(x,y){
   const {z=1,tx=0,ty=0}=camera;
   return [camera.x+(x-tx)/(3*z),camera.y+(y-ty)/(3*z)]
 }
 return {paint,hit,world}
}
