'use strict';
// 進行方向のいちばん先に伸びた指が当たり位置。画面の拡大率にかかわらず館と同じ１ドットで描く。
const Hunter=(()=>{
  const W=66,H=45,Y=41,TAU=Math.PI*2;
  const cache=new WeakMap();
  const ink='#0b0a15', shadow='#0905119e';
  const skins=[
    [ink,'#3c3043','#695569','#8d8096','#ac9eaf'],
    [ink,'#4b394f','#89748a','#bfa8b0','#dfcbd0']
  ];
  // 前髪と跳ねた毛先。青白い反射光は髪の上の面だけ。
  const hair=[
    '.......#####.......',
    '.....##23332##.....',
    '....#334445333#....',
    '...#23444544433#...',
    '..#2344343344332#..',
    '..#3434332234322#..',
    '.#343342221233232#.',
    '.#323322221232322#.',
    '#23223222112222221#',
    '#21232121111221221#',
    '#2#21211#111121221#',
    '#1#2#a1#1111211221#',
    '#1##cdba#121111121#',
    '##.#dccb#111121211#',
    '#..#cbbb#211211121#',
    '...#bac#121#111211#',
    '....#ba#11#.#111#1#',
    '.....###1#..#11#.#.',
    '.......##...#1#....',
    '.......#....##.....'
  ];
  const hairInk={'#':ink,'1':'#171421','2':'#272434','3':'#383447','4':'#49465c','5':'#635e70',
                 a:'#665162',b:'#b6979c',c:'#dbbfba',d:'#ffe3ce'};
  // 袖のない水色の服。脇のボタンとプリーツ、二色で縁取った裾。
  const dress=[
    '...#####....................',
    '..#87667###.................',
    '.#887566567###..............',
    '#6656545567667####......##..',
    '#35543#4577657776666####7#..',
    '#234356#4565678777777887#...',
    '.#234455#444556677666657#...',
    '..#12334#345556654433458#...',
    '...##122#4556777766556688#..',
    '.....##1#3345566667777778#..',
    '.......#22334444555667768#..',
    '.......#24455667776665568#..',
    '........#344556667776657#...',
    '........#223344455566768#...',
    '.........#33444555564568#...',
    '.........#22333444556678#...',
    '..........##22334566678#....',
    '............####244688#.....',
    '................#######.....'
  ];
  const cloth={'#':ink,'1':'#181629','2':'#232442','3':'#33365a','4':'#475276','5':'#5c709a','6':'#8098be','7':'#aac3da','8':'#d1e0e4'};
  const clamp=a=>Math.min(1,Math.max(0,a));
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  function make(ctx,i,still){
    const c=ctx.canvas.ownerDocument?.createElement('canvas')||new ctx.canvas.constructor(W,H);
    c.width=W;c.height=H;
    const g=c.getContext('2d');
    g.translate(0,Y);g.imageSmoothingEnabled=false;
    function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
    function dot(x,y,col){box(x,y,1,1,col)}
    // 境界は半透明にせず、骨の軸からの距離で１画素単位の陰影をつける。
    function bone(a,b,r0,r1,p){
      const dx=b[0]-a[0],dy=b[1]-a[1],d2=dx*dx+dy*dy||1;
      for(let y=Math.floor(Math.min(a[1],b[1]))-4;y<=Math.max(a[1],b[1])+4;y++){
        for(let x=Math.floor(Math.min(a[0],b[0]))-4;x<=Math.max(a[0],b[0])+4;x++){
          const u=clamp(((x-a[0])*dx+(y-a[1])*dy)/d2);
          const ex=x-a[0]-dx*u,ey=y-a[1]-dy*u;
          const r=r0+(r1-r0)*u,d=Math.hypot(ex,ey);
          if(d>r)continue;
          const lum=-(.75*ex+ey);
          dot(x,y,p[d>r-.81?0:lum>.68?4:lum>-.14?3:lum>-.63?2:1])
        }
      }
    }
    function art(map,p,x,y,flutter){
      for(let row=0;row<map.length;row++)for(let col=0;col<map[row].length;col++){
        const key=map[row][col];
        if(key!=='.')dot(x+col,y+row+(flutter?flutter(col,row):0),p[key])
      }
    }
    const f=i/(still?20:24),w=TAU*f;
    // 遠い手と近い手を交互につき、指を畳んで持ち上げ、体ごと床を引き寄せる。
    const bob=still?0:Math.cos(2*w-.55);
    const lift=still?smooth((Math.sin(w-1.2)+.12)*1.2):0;
    const lean=still?1-lift:Math.sin(2*w-.6);
    const sx=29+Math.round(lean*1.7),sy=-16-Math.round(1.5*bob+lift*3);
    const headX=sx-18,headY=sy-11-Math.round(still?5*lift:1.4*Math.sin(w*2-.92));
    const swing=p=>{
      const u=(f+p)%1;
      if(u<.59)return {x:u/.59*30,h:0};
      const a=(u-.59)/.41;return {x:30*(1-smooth(a)),h:Math.sin(a*Math.PI)*8}
    };
    const a=still?{x:0,h:0}:swing(0),b=still?{x:32,h:0}:swing(.5);
    const lead=Math.min(a.x,b.x);
    const ax=Math.round(a.x-lead),bx=Math.round(b.x-lead);
    function hand(x,y,k,h){
      const p=skins[k],bend=Math.round(h*.43);
      const line=(x0,y0,x1,y1,col)=>{
        const d=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);
        for(let j=0;j<=d;j++)dot(x+x0+(x1-x0)*j/d,y+y0+(y1-y0)*j/d,col)
      };
      for(let pass=0;pass<2;pass++)for(let j=0;j<4;j++){
        const lo=[0,3,7,11][j],mi=[1,4,7,10][j];
        const l=[1,2,2,1][j]-bend;
        const color=pass?p[j<2?4:3]:ink;
        line(6,-5-pass,mi,-4-pass,color);line(mi,-4-pass,lo,l-1-pass,color);
        dot(x+lo,y+l-1,pass?p[3]:ink);
        if(!pass)dot(x+lo,y+l,ink);
      }
      box(x+3,y-7,7,3,p[1]);box(x+4,y-7,5,2,p[3]);box(x+5,y-8,3,2,p[4]);
      dot(x+7,y-4,p[2]);dot(x+4,y-4,p[4]);
    }
    function arm(x,h,k){
      const p=skins[k],y=(k?0:-5)-Math.round(h);
      const shoulder=[sx+(k?2:-3),sy+1];
      const elbow=k?[36+Math.round(-.05*x+1.4*lean),-30-Math.round(.06*x+lift*3+h*.55)]:
        [10+Math.round(-.095*x+lean),-31-Math.round(.06*x+h*.46+lift*3)];
      const palm=[x+6,y-7];
      if(h<3)box(x+1,k?1:-4,11,1,shadow);
      bone(shoulder,elbow,3.44,2.17,p);
      bone(elbow,palm,2.36,1.92,p);
      box(elbow[0]-1,elbow[1]-1,2,1,p[4]);
      hand(x,y,k,h)
    }
    // 小さなサンダルは着地させず、遅れて左右に揺れる。
    function leg(k){
      const p=skins[k],wave=still?0:Math.sin(w+(k?0:Math.PI));
      const x=(k?53:56)+Math.round(1.5*wave),y=(k?0:-5)-Math.round(1.3*wave);
      const gold=k?'#af9381':'#6d5a68';
      const knee=k?[52,y-5]:[48,y-12];
      bone([39,-10],knee,3.36,2.65,p);
      bone(knee,[x+3,y-3],2.67,2.15,p);
      box(x+2,y-6,4,5,ink);box(x+4,y-4,4,5,ink);
      box(x+3,y-5,2,3,p[3]);box(x+2,y-4,4,1,gold);
      box(x+4,y-3,2,2,p[2]);box(x+5,y-1,2,1,p[3]);
      box(x+6,y-4,1,3,gold);box(x+7,y-2,1,2,gold)
    }
    box(7,-1,49,2,'#0b07144e');box(13,-3,47,3,'#09071452');
    box(23,-5,32,4,'#09071485');box(30,-4,28,5,'#0b0615b7');
    box(35,1,19,1,'#07051373');
    leg(0);leg(1);arm(ax,a.h,0);
    bone([sx-8,headY+13],[sx+3,sy+2],4.15,4,skins[0]);
    bone([sx-6,headY+12],[sx+3,sy],2.6,3.2,skins[1]);
    art(dress,cloth,sx-2,sy-2,(j,row)=>Math.round(((-16-sy)*.81+Math.sin(w*2-j*.3)*(still?.25:1.15))*(j/22)));
    box(sx+1,sy+1,1,1,'#f3e3c8');dot(sx+4,sy+3,'#ded5c7');
    art(hair,hairInk,headX,headY);
    dot(headX+5,headY+12,ink);dot(headX+5,headY+13,'#211326');dot(headX+5,headY+14,ink);
    dot(headX+4,headY+16,'#463043');dot(headX+5,headY+16,ink);
    if(still&&lift>.76)dot(headX+5,headY+13,'#f4e6d9');
    arm(bx,b.h,1);
    return c
  }
  function draw(g,x,y,frame,still,face){
    const key=g.canvas.ownerDocument||g.canvas.constructor;
    let sheet=cache.get(key);
    if(!sheet){sheet=[];cache.set(key,sheet)}
    const id=frame+(still?24:0);
    const c=sheet[id]||(sheet[id]=make(g,frame,still));
    x=Math.round(x);y=Math.round(y);
    if(face>0){
      g.save();g.translate(x+1,y);g.scale(-1,1);g.drawImage(c,0,-Y);g.restore()
    }else g.drawImage(c,x,y-Y)
  }
  return {
    run(g,x,y,distance,time,face=-1){draw(g,x,y,Math.floor((distance%64+64)%64*24/64),false,face)},
    stand(g,x,y,time,face=-1){draw(g,x,y,Math.floor((time%2.8+2.8)%2.8*20/2.8),true,face)}
  }
})();
