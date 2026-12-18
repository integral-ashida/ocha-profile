'use strict';
const $=id=>document.getElementById(id);
const ctx=$('screen').getContext('2d');
const art={};
const roomCache=[];
const maps=[
  {name:'玄関',image:0, bounds:[32,12,576,336],floor:192, bottom:323, left:1,right:2},
  {name:'音楽室',image:1,bounds:[96,42,448,276],floor:197,bottom:292,right:0},
  {name:'図書室',image:2,bounds:[144,60,352,240],floor:192,bottom:276,left:0},
  {name:'2階',image:5,bounds:[16,71,608,218],floor:219,bottom:265,left:0},
  {name:'職員室',image:7,bounds:[80,42,480,276],floor:210,bottom:294,right:5},
  {name:'2階',image:6,bounds:[16,71,608,218],floor:219,bottom:265,left:4}
];
// Position in the art atlas, then centre x and ground line in the room.
const pieces={
  seat:[14,168,395,175], closed:[478,8,295,397], open:[843,7,402,400],
  curtain:[80,430,271,391],window:[488,430,278,391], mirror:[902,418,256,404],
  flowers:[25,884,354,359],desk:[423,843,405,401],door:[913,841,270,405]
};
const childFrames=[
  [[122,16,174,322],[460,16,180,322],[807,16,178,322],[1150,16,175,322]],
  [[123,375,176,322],[456,375,192,318],[811,375,172,322],[1147,375,190,318]],
  [[123,738,172,332],[461,738,182,332],[811,738,173,332],[1149,738,179,332]]
];
const adultFrames=[
  [[149,8,162,338],[463,7,170,344],[806,7,165,344],[1131,6,185,340]],
  [[149,366,164,340],[460,368,193,336],[809,368,181,336],[1120,367,191,340]],
  [[150,720,161,349],[463,720,170,349],[810,720,170,349],[1124,720,185,349]]
];
const castFrames=[
  [[126,20,164,291],[434,12,161,299],[724,18,174,293],[1021,9,165,302],[1320,0,167,313]],
  [[130,336,155,296],[429,332,165,302],[730,334,165,298],[1019,333,164,300],[1320,314,167,319]],
  [[128,650,164,309],[434,648,161,311],[724,652,174,307],[1021,648,165,309],[1320,634,167,337]]
];
function rect(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(x,y,w,h);
}
function clip(x,y,w,h) {
  ctx.beginPath();
  ctx.rect(x,y,w,h);
  ctx.clip();
}
// Keep the original atlas for editing. Scale each animation cell only once.
const cells=new Map();
function scaled(sheet,source,w,h) {
  const key=source.join(',')+':'+w+'x'+h;
  if(!cells.has(key)) {
    const cell=document.createElement('canvas');
    cell.width=w;cell.height=h;
    const c=cell.getContext('2d');
    c.imageSmoothingQuality='high';
    c.drawImage(sheet,...source,0,0,w,h);
    cells.set(key,cell);
  }
  return cells.get(key);
}
function prop(key,x,bottom,w,h) {
  ctx.drawImage(scaled(art.props,pieces[key],w,h),Math.round(x-w/2),bottom-h);
}
function buildRooms() {
  for(const room of maps) {
    const canvas=document.createElement('canvas');
    canvas.width=640; canvas.height=360;
    const c=canvas.getContext('2d');
    c.imageSmoothingQuality='high';
    const [x,y,w,h]=room.bounds;
    const n=room.image;
    const sx=n%2*836+20,sy=n%4>1?475:4;
    const source=n<4?art.house:art.annex;
    // Keep the walls, resample the walkable floor independently of room height.
    const wallHeight=[135,132,124,147,157,147][roomCache.length];
    const floorLine=room.floor-10;
    c.drawImage(source,sx,sy,796,wallHeight*1.9,x,y,w,floorLine-y);
    c.drawImage(source,sx,sy+wallHeight*1.9,796,(236-wallHeight)*1.9,x,floorLine,w,y+h-floorLine);
    const vignette=c.createRadialGradient(320,185,h*.23,320,185,w*.63);
    vignette.addColorStop(0,'#190e2900');vignette.addColorStop(1,'#080416ac');
    rect(c,x,y,w,h,vignette);
    for(const side of ['left','right']) {
      const left=side==='left', edge=left?x:x+w-6;
      rect(c,edge,y,6,h,'#1a0d16');
      rect(c,edge+(left?5:0),y,1,h,'#70392e');
      if(room[side]===undefined) continue;
      const d=left?x-16:x+w-2;
      c.drawImage(canvas,left?x+9:x+w-29,211,19,58,d,211,18,58);
      rect(c,d,211,18,58,'#160e239e');
      for(const dy of [211,266])rect(c,d,dy,18,3,'#311620');
    }
    rect(c,x,y+h-5,w,5,'#160e18');
    roomCache.push(canvas);
  }
}
function sprite(id,x,y,dir='down',step=0,height=0,shadow=true) {
  const row=dir==='up'?2:dir==='down'?0:1;
  let sheet,frame,h;
  if(id==='i') {
    sheet=art.iroha;frame=childFrames[row][step];h=44;
  } else if(id==='adult'||id==='teacher') {
    sheet=art.adult;frame=adultFrames[row][id==='teacher'?3:[0,1,0,2][step]];h=61;
  } else {
    sheet=art.actors;frame=castFrames[row][id];h=id===4?82:43;
  }
  h=height||h;
  const w=Math.round(h*frame[2]/frame[3]);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  if(dir==='left')ctx.scale(-1,1);
  if(shadow) {
    ctx.fillStyle='#100a2480';
    ctx.beginPath();ctx.ellipse(0,-1,w*.51,3.5,0,0,Math.PI*2);ctx.fill();
  }
  ctx.drawImage(scaled(sheet,frame,w,h),-Math.floor(w/2),-h);
  ctx.restore();
}
function reel(x) {
  ctx.save();
  ctx.translate(x,160);
  ctx.rotate(time*1.7);
  ctx.beginPath();ctx.arc(0,0,19,0,2*Math.PI);ctx.clip();
  ctx.drawImage(art.tape,-x,-160,640,360);
  ctx.restore();
}
function cassette() {
  ctx.drawImage(art.tape,0,0,640,360);
  if(scene.rolling) {
    reel(236);reel(406);
    rect(ctx,0,0,640,360,'#09051d23');
  }
}
function furniture(n) {
  const first=state.phase==='first';
  const second=state.phase==='second';
  const pulse=Math.max(0,Math.sin(time*2.35))**12;
  if(n===0) {
    prop('seat',156,177,103,45);
    if(first && !has(0) && !scene.tucked) {
      const y=181-Math.round(pulse*3);
      for(const x of [144,157]) {
        rect(ctx,x+2,y-10,6,6,'#f9ddb0');
        rect(ctx,x,y-6,10,7,'#4e2417');
        rect(ctx,x+1,y-6,8,5,'#ffb728');
        rect(ctx,x+2,y-6,4,2,'#ffe69d');
      }
    }
    if(second && !has(3)) {
      ctx.save();
      clip(120,155,70,16);
      sprite(3,144+Math.round(pulse*4),202,'down',0,43,false);
      ctx.restore();
    }
    prop('flowers',501,176,51,52);
  } else if(n===1) {
    const closed=first && !has(1) || scene.shut;
    prop(closed?'curtain':'window',320,186,108+(closed?Math.round(pulse*6):0),145);
    if(second && !has(1)) {
      ctx.save();clip(236,117,22,23);
      sprite(1,240+Math.round(4*pulse),162,'right',0,43,false);ctx.restore();
    }
    if(state.flags.turned || scene.empty) {
      ctx.save();
      ctx.beginPath();ctx.ellipse(444,93,20,27,0,0,Math.PI*2);ctx.clip();
      rect(ctx,420,55,50,72,'#301a2d');
      if(!scene.empty)sprite(4,444,154,'up',0,83,false);
      ctx.restore();
    }
  } else if(n===2) {
    const bump=first&&!has(2)?Math.round(2*pulse):0;
    prop(scene.open?'open':'closed',431+bump,183,scene.open?111:81,116);
    if(second && !has(0)) {
      ctx.save();clip(248,115,29,24);
      sprite(0,264-Math.round(5*pulse),163,'left',0,43,false);
      ctx.restore();
    }
    prop('desk',310,189,82,72);
    if(state.phase==='last'){
      rect(ctx,128,211,16,58,'#030208');
      rect(ctx,144,211,5,58,'#1a0d16');
      rect(ctx,149,211,1,58,'#70392e');
      if(!has(3)){
        ctx.save();clip(190,129,25,12);
        sprite(3,202,169,'left',0,38,false);
        ctx.restore();
      }
    }
  } else if(n===3 || n===5) {
    const draped=state.phase==='mirror' && !scene.uncovered;
    prop(draped?'curtain':'mirror',538,214,81,135);
    if(draped)return;
    ctx.save();clip(516,113,44,73);
    if(scene.reflection!==undefined) {
      sprite(scene.reflection,538,184,scene.face||'down',0,scene.reflection===4?72:46,false);
    } else if(state.x>466 && !scene.absent) {
      sprite(n===5?'adult':'i',538+(state.x-538)*.48,182,({up:'down',down:'up'})[state.dir]||state.dir,0,n===5?55:41,false);
    }
    rect(ctx,516,113,44,73,'#4d516d32');
    ctx.restore();
  }
}
function paint() {
  rect(ctx,0,0,640,360,'#030208');
  if(scene.tape) {cassette();return;}
  if(scene.dark)return;
  const n=state.room;
  ctx.save();
  if(scene.shake && !reduced)ctx.translate(Math.round(Math.sin(time*94)*3),Math.round(Math.cos(time*46)*2));
  ctx.drawImage(roomCache[n],0,0);
  furniture(n);
  const [x,y,w,h]=maps[n].bounds;
  ctx.save();
  clip(x,y,w,h);
  if(n!==4 && !reduced) {
    for(let j=0;j<36;j++){
      const px=x+(j*77.3+time*21)%w;
      const py=y+(time*149+j*71.3)%105;
      if((n===3 || n===5) && (px<x+148 || px>x+268 && px<x+352 || px>x+480))continue;
      if(n===0 && (px<x+32 || px>x+184))continue;
      if(n===2 || n===1 && (px<284 || px>354 || state.phase==='first'&&!has(1)))continue;
      rect(ctx,px,py,1,5,'#c2d5ff44');
    }
  }
  ctx.restore();
  const people=scene.people||friends();
  const drawList=people.slice();
  if(!scene.invisible)drawList.push({id:state.room>=4?'adult':'i',x:state.x,y:state.y,dir:state.dir,step:walkFrame});
  if(hunter)drawList.push(hunter);
  drawList.sort((a,b)=>a.y-b.y);
  for(const p of drawList) {
    const bob=p.id===4?Math.sin(time*9)*2:0;
    sprite(p.id,p.x,p.y+bob,p.dir,p.step||0,p.height);
  }
  if(state.phase==='chase'||scene.dim)rect(ctx,x,y,w,h,'#10072269');
  if(scene.hide) {
    const gap=scene.gap??13;
    rect(ctx,0,0,640,225-gap,'#030208');
    rect(ctx,0,225+gap,640,360,'#030208');
  }
  if(shade>0)rect(ctx,0,0,640,360,'rgba(0,0,8,'+Math.min(1,shade)+')');
  ctx.restore();
}
async function loadArt() {
  await Promise.all(['house','annex','props','actors','iroha','tape','adult'].map(async key=>{
    const img=new Image();
    img.src='yunagi/'+key+'.png';
    await img.decode();
    art[key]=img;
  }));
  art.tape=scaled(art.tape,[0,0,art.tape.naturalWidth,art.tape.naturalHeight],640,360);
  buildRooms();
}
