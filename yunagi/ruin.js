'use strict';
// 表階段の同じ破断面を両階から見る。上端の折れた親柱と、そこに残った帽子は
// 上から見下ろすと右手、吹き抜けから見上げると左手に来る。
function drawRuin(g,images,s,t,o){
  const top=s.room==='upper',hat=!s.dusk.cap;
  g.save();g.translate(o.x,o.y-98);
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,X,Y,c,w=1)=>{
    const n=Math.max(Math.abs(X-x),Math.abs(Y-y));
    g.fillStyle=c;
    for(let k=0;k<=n;k++)g.fillRect(Math.round(x+(X-x)*k/n),Math.round(y+(Y-y)*k/n),w,1)
  };
  // 岩壁の冷たい半逆光と、底の見えない穴。
  const q=g.createRadialGradient(0,top?33:36,1,0,35,29);
  q.addColorStop(0,top?'#3f4a7390':'#637caab0');q.addColorStop(1,'#21223b00');
  block(-26,19,52,58,q);
  block(-20,49,40,27,'#06060fcc');
  for(let side of [-1,1]){
    g.save();g.scale(side,1);
    for(let j=0;j<3;j++){
      let x=13+j*5,y=28+j*6;
      block(x,y,4,19+j*8,'#1c1b2c');
      block(x,y,1,16+j*5,'#565166');
      block(x-1,y-1,6,2,'#3d3946');
      block(x-1,y-1,6,1,'#6a5a59')
    }
    line(13,42,24,89,'#201824',3);
    line(13,40,24,86,'#715045');
    line(14,41,25,86,'#472e2c');
    if(side<0){
      line(16,52,12,63,'#332326',2);line(16,52,12,60,'#74513a')
    }else{
      line(19,68,18,75,'#7a6044');line(20,66,20,71,'#714334')
    }
    g.restore()
  }
  // 踏板と蹴込み。見下ろす側には板の上面が広く見える。
  const stair=(y,w,h,j)=>{
    const planks=top?Math.max(h-2,1):h<5?1:2;
    block(-w,y,w*2,h,'#221923');
    block(-w,y,w*2,planks,top?'#795748':'#674534');
    block(-w,y,2*w,1,top?'#bd926f':'#ab8567');
    block(-w+3+j%3,y+1,4+j%5,1,'#40252891');
    block(1+(j%3)*3,y,5,1,'#ddb47d66');
    if(top){
      if(h>4){block(-w+1,y+2,2*w-2,1,'#8c6b55');block(-w,y+h-3,2*w,1,'#614839')}
      if(h>5)block(-w+j*3%20,y+1,1,h-4,'#392525')
    }else if(h>4){
      block(1-w,y+planks+1,2*w-2,h-planks-2,'#51352d');
      for(let x=-w+3;x<w-1;x+=6)block(x,y+planks+1,1,h-planks-2,'#372327');
      block(-w+3,y+h-2,w+3,1,'#c5845430')
    }
    block(-w,y,2,h,'#160e1a77');block(w-2,y,2,h,'#160e1a77')
  };
  stair(34,12,3,0);stair(37,13,4,1);
  stair(41,14,4,2);stair(45,15,5,3);
  // 上に残った板の割れ口。切っ先ごとに長さを変える。
  for(let side of [-1,1]){
    g.save();g.scale(side,1);
    for(let j=0;j<10;j++){
      const d=14-j,h=[3,2,6,5,2,3,1,2,1,0][j];
      block(d,49,1,h,'#543a35');
      if(h>0)block(d,48+h,1,1,'#986648')
    }
    g.restore()
  }
  line(-12,52,-7,61,'#523633',2);
  line(-12,51,-7,59,'#926747');
  line(14,51,7,57,'#53312a',2);
  line(14,51,11,53,'#d09056');
  const distant=g.createLinearGradient(0,32,0,59);
  distant.addColorStop(0,top?'#0e1121dd':'#171b337a');
  distant.addColorStop(1,top?'#0e122752':'#14132815');
  block(-17,32,34,28,distant);
  // ４段分の空洞。木片が残る両端から、割れた梁が斜めに飛び出す。
  for(const [x,y,X,Y] of [[-20,72,-4,65],[-20,73,-12,68],[18,71,12,61],[19,71,6,67]]){
    line(x,y,X,Y,'#4b3030',2);line(x,y-1,X,Y-1,'#9a7152')
  }
  for(let side of [-1,1]){
    g.save();g.scale(side,1);
    for(let k=0;k<15;k++){
      const x=19-k,y=67+Math.round(k*.47)+[0,1,-1,2,1][k%5];
      block(x,y,1,77-y,'#583931');
      block(x,y,1,1,'#b58b61');
      if(k%3===0)block(x,y+1,1,3,'#76523b')
    }
    g.restore()
  }
  stair(73,20,5,4);stair(78,21,6,5);stair(84,22,7,6);stair(91,24,7,7);
  // 木片と短い釘。段の外に散らさない。
  for(const [x,y,w] of [[-13,78,6],[-11,84,4],[3,90,10],[6,73,4],[-3,76,3]]){
    block(x,y+1,w,1,'#20141c');block(x,y,w-1,1,'#694435');block(x+1,y,w-2,1,'#b3835a')
  }
  // 手すりの切れた親柱
  const post=(x,y,height)=>{
    const a=y-height;
    block(x-3,a+2,6,height-1,'#21161f');
    block(x-2,a+1,4,height-1,'#68463b');
    block(x-1,a+3,1,height-5,'#9e714f');
    block(x+1,a+4,1,height-4,'#493030');
    block(x-3,a+6,6,2,'#301d24');block(x-3,a+6,6,1,'#b38259');
    block(x-4,y-3,8,4,'#352227');block(x-3,y-3,6,2,'#704c39');
    block(x-4,y-4,8,1,'#a57a57');
    for(let k=0;k<5;k++){
      const j=[1,0,3,2,1][k];
      block(x-2+k,a+j,1,4,'#5b3829');block(x-2+k,a+j,1,1,'#c09662')
    }
  };
  const x=top?18:-13, y=top?69:36;
  post(top?-16:19,top?49:91,top?11:15);
  post(x,top?89:49,top?20:13);
  if(hat){
    const px=x+(top?-2:2),py=y-6;
    const haze=g.createRadialGradient(px,py,1,px,py,15);
    haze.addColorStop(0,'#fff5ac64');haze.addColorStop(1,'#d9d99600');
    block(px-15,py-15,30,30,haze);
    g.save();g.translate(px,y+5);if(top)g.scale(-1,1);
    g.drawImage(images.cap,-11,-14);
    if(!top){
      g.globalCompositeOperation='lighter';g.globalAlpha=.51;
      g.drawImage(images.cap,-11,-14)
    }
    g.restore();
    const l=px+(top?-5:5),tint=(.5+.5*Math.cos(3*t))**5;
    const k=1+Math.round(3*tint);
    g.globalAlpha=.25+.75*tint;
    block(l,py-k+1,1,2*k+1,'#fffbdc');block(l-k+1,py+1,2*k-1,1,'#ffffce');
    if(k===4){block(l-1,py,3,3,'#fff9b76a');block(l,py+1,1,1,'#ffffff')}
  }
  g.restore()
}
