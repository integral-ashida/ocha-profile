'use strict';
// 呼び鈴の女。１コマ４８×６０。左右とも伸ばした指の先が x、床が y。
const Hunter=(()=>{
 const W=48,H=60,N=24,cell=H+2;
 const sheets=new WeakMap();
 // 黒い絹、生成りの前掛け、錆びた鍵。顔は髪の間に顎が少し覗くだけ。
 const colors={
   '#':'#080611', a:'#100d1b', b:'#1c1929', c:'#2c283d', d:'#423b53', e:'#605974', f:'#817b8f',
   A:'#4b384b', B:'#786076', C:'#a08a96', D:'#c5afb0', E:'#e0cdc3', F:'#f7efdc',
   1:'#563138',2:'#905034',3:'#bc7b44',4:'#ecc080',
   s:'#0b08183c',S:'#0b081897'
 };
 const palette={};
 for(const [k,hex] of Object.entries(colors)){
   const rgb=hex.slice(1).match(/../g).map(s=>parseInt(s,16));
   if(rgb.length===3)rgb.push(255);
   palette[k]=rgb
 }
 const hair=[
  '.....##.###.##......',
  '...##FE#EED#FE#.....',
  '..#FDDFFECAEFFD#....',
  '..#EFCFDAaaADFED#...',
  '.#EEDAbcddcaBCAD#...',
  '.#FDBcdeeddccaaB#...',
  '#EBCdedcdcbddcba#...',
  '.#cdedcbdccbcccb#...',
  '.#cdccdcbccbcabc#...',
  '.#ccbdcaaacbaaabb#..',
  '#cdbcbaaaba#aaac#...',
  '#cbbba#aa#a###baa#..',
  '#cbba#a###a###baa#..',
  '#babaa#####a#a#aba#.',
  '#baa##a####A#ababa#.',
  '#aba##a###AE#bacaa#.',
  '#aa#a#a##FECA#ababc#',
  '#aa#a#a#DECAB#ababb#',
  '#a#aa##ABCDE#ba#ab#.',
  '#a.aa#..#BBB#b##ab#.',
  '.#.#a#...###ab#.aa#.',
  '...#a#.....#aa#.#a#.',
  '....a......#a#...a#.',
  '....#.......##...#..'
 ];
 const back=[
  '......######.......',
  '....##eeffee##.....',
  '...#EFdcccddee#....',
  '..#BCFEcabbcddc#...',
  '..#AaDEEDabbbcdd#..',
  '.#bcb#CFDbabacbd#..',
  '#aaba#aCEAaaabcc#..',
  '#cbba#bAEBDbaabc#..',
  '#EDBaaabACEDbaac#..',
  '#EEEBaaabaADEBbc#..',
  '.#CEFCAAbaacBECD#..',
  '.#DEEEBBCabbaDBEC#.',
  '..#DEEDAFDCbaaADC#.',
  '...#DDEADCbbbaabD#.',
  '....#DDEABCBaaaac#.',
  '....#CDEBCCbaabac#.',
  '.....#BEDBABbaacb#.',
  '.....#CEFBAcaacb#..',
  '......#EDBAcccbb#..',
  '......#CEDBAaabb#..',
  '.......#DDBAcbb#...',
  '.......#BDEEEEEED#.',
  '.......#DEEECCCDC#.',
  '.......#CBBAAAABB#.'
 ];
 const sleeve=[
  '....####....',
  '..##feee##..',
  '.#edeccdde#.',
  '#edcdbbacdd#',
  '#dccbaaabbc#',
  '#cbcaaaabac#',
  '#bbaaaababc#',
  '.#abbababc#.',
  '.#aabababc#.',
  '..#aaaaab#..',
  '..#BCCAAB#..',
  '..#FEEDCB#..',
  '...#DCEE#...'
 ];
 const bow=[
  '.....###...',
  '..###DFF#..',
  '##CFFFDD#..',
  'FEDCBAED#..',
  'BEFFDCED#..',
  '.#CBDC#C#..',
  '..#DCED#...',
  '..#CBEED#..',
  '...#DBED#..',
  '...#CBCD#..',
  '....#CCE#..',
  '.....#CE#..',
  '......#D#..'
 ];
 const apron=[
  '...........###aaaaa#####..........',
  '..........#EDDCBDADbbccc#.........',
  '..........#FEDEBDABbaacdc#........',
  '.........#EEDDFBDEAbaabcbc#.......',
  '.........#EEBCEBCDAbaabbbc#.......',
  '.........#DEBCEBCDDCaaaccbd#......',
  '........#EEDBCEDBDDCbaabccbc#.....',
  '........#DECCDDEBBEDcbabccbd#.....',
  '.......#DDECCDDEBBEDcbabbcbbc#....',
  '.......#DEDCBDEDCCDEcbaabbcbd#....',
  '......#CEEBCBDEEBCDEBbaabbcbbc#...',
  '......#DEDCCBDEEBBCEDcbaabbcbd#...',
  '.....#CEEDBCBDEEDBCEEDbaaabcabc#..',
  '.....#DEDDACADFEDBCDEDcbaaabcbd#..',
  '....#CEDEBADADEEDBCCDDcbaaabcacd#.',
  '....#CEDDBBCADEEDCBCEDBcbabbccbd#.',
  '...#DEDEBCCBACDFEDBCEDCcbabcaccbc#',
  '...#CEDCBCCBADEFECCCFDCcbabcbccdd#',
  '..#DDCDBCCBADEEEECACFDDcbbabcbccd#',
  '..#CECCBCDAADEEEDBAAEEBAdbbabcbd#.',
  '.#CEEDEBBDABDEEDCBADEDBbbcaaabdc#.',
  '.#CBACEDCCBBCDEDCCDEEBccbcbaabc#..',
  '#DEDCBCEEECCBABBBCEFBDDbabcbbcc#..',
  '#DEBCFDACDEEFEEEEDBACDBaabcdabcc#.',
  '.##bBEDCbaADCABDEFFEDBbcbbabbacd#.',
  '.#ca#DD#bacc#BC#CCEE#bacbbbabbd#..',
  '..#ba##ccbabcbcbb##accbabdbaeca#..',
  '.#cbbabcbabbdbaaccbddccdebbcd##...',
  '..#abcddbbcdeaccbcccddeaab###.....',
  '...####abccbbbadeddbaac###........',
  '.......###abbcccbbaa###...........',
  '..........##########..............'
 ];
 const round=Math.round,cos=Math.cos,sin=Math.sin;
 const front=[
  '......##.##.##......',
  '....##EF#EF#EE##....',
  '...#FCDFEFDFFECD#...',
  '..#EEDFAAAABFECDD#..',
  '.#EDDBcdedddcBDCE#..',
  '.#EDDcdedddcdbBDE#..',
  '#EFBcdeedcdcddcBDD#.',
  '.#BccedccbcbbddcBA#.',
  '.#ccdcbcbabcbacccb#.',
  '.#cccbcbcabaaabcbb#.',
  '#bcbbbabbabaabaabcb#',
  '#bcbaababb#aaaabacb#',
  '#bbaababa##ab#ababb#',
  '#baadbaba##aa#aaabb#',
  '#bac#aa##a#a#aaaabb#',
  '#ba###a#####a#a#aba#',
  '#aaba##a##a#a##baba#',
  '#aa#a##a##a##a#a#aa#',
  '#aa#a###A###A##a#aa#',
  '#a##a#a##BAC#a#a#aa#',
  '#a#.#aa##CAA#aa#.aa#',
  '.a#.#a#..###.a#..aa#',
  '.#..#a#......a#..#a.',
  '....#a.......#....#.',
  '.....#..............'
 ];
 const collar=[
   '......########......',
   '....##dddeeeed##....',
   '...#edccbbbcddfe#...',
   '..#dcbbbaabbbccdE#..',
   '.#ccbbbaabbbbcbdEE#.',
   '#cbbaabbaaabbabcDEc#',
   '#bbcaabbabbcbaaaccd#',
   '#cdcbbaababcbaabcdc#',
   '#ccadaabbaabbabccbc#',
   '.#abDAbbaaaabCADEb#.',
   '.#bcCDDCABCCDEFDba#.',
   '..#bCEEEDEEDEEDCb#..',
   '..#bcEDCEDEDEEDab#..',
   '..#acEBCEDDDCECab#..',
   '..#acDBCDDCDCECbb#..',
   '..#bcDCDEBCCBEEab#..',
   '..#abCCDCCEDCEDab#..',
   '...#aBECCDCECEAa#...',
   '...#badBCCEBCBAa#...',
   '...#DDDEEEEDCDBB#...',
   '...#EEEEEDDEEDCC#...',
   '...##############...'
 ];
 const glove=[
  '....#BC#','...#EEC#','..#EEEB#','.#FDEEC#','.#CCEDB#','.#BDECC#','#D#DC#C#','#B#C#C#B#','#B#C#C#B#','##B#C#B#B','.#B#A.###','.#.##....'
 ];
 function make(g,i,still,turn){
   const img=g.createImageData(W,cell);
   function dot(x,y,k){
     const p=(round(y)*W+round(x))*4;
     const col=palette[k];
     img.data[p]=col[0];img.data[p+1]=col[1];img.data[p+2]=col[2];img.data[p+3]=col[3]
   }
   function stamp(a,x,y,warp=null,flip=false){
     for(let j=0;j<a.length;j++){
       const [dx,dy]=warp?warp(j):[0,0];
       for(let k=0;k<a[j].length;k++)if(a[j][k]!=='.')dot(x+(flip?11-k:k)+dx,y+j+dy,a[j][k])
     }
   }
   function thread(x,y,X,Y,col){
     const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
     for(let j=0;j<=n;j++)dot(x+(X-x)*j/n,y+(Y-y)*j/n,col)
   }
   const w=i*Math.PI*2/N;
   const breathe=still?round(1-cos(w)):0;
   const bowDown=still?breathe:6-round(1.25*cos(w*2));
   const rise=still?0:round(-1-1.25*cos(w*2));
   const neck=still?1:0;
   const waist=25+rise;
   const side=turn?2-i:0;
   for(let j=0;j<6;j++){
      const start=[18,13,10,10,14,20][j];
      thread(start,56+j,48-Math.floor(start*.52),56+j,j<2||j>3?'s':'S');
   }
   function boot(q){
     const t=still?(.12+.16*q):(i/N+q*.5)%1;
     let x=16+48*t,y=q?60:59;
     if(t>.375){
       const p=(t-.375)/.625;
       x=25+9*cos(Math.PI*p)+5*sin(2*Math.PI*p);
       y-=8*sin(Math.PI*p)
     }
     stamp(['.....#cb#','.....#ab#','....#aac#','....#bba#','...#322a#','.##eaaab#','#edbaaca#','#aaa##ba#','#####.##.'],round(x)-6,round(y)-8)
   }
   if(!turn){
     boot(0);boot(1);
     // 横に翻る巻きスカートは、足の着地の少しあとで下りる。
     const lift=still?0:round(1.15+1.15*sin(w*2-2.2));
     stamp(apron,12,waist,j=>{
       const f=j/31;
       return [-f*(still?2:2+2*sin(w-1.1*f)),-round(lift*f)]
     });
     stamp(back,13,waist-22,j=>[neck*(1-j/22),bowDown*(1-j/22)]);
     stamp(bow,32,waist-2,j=>[j*(still?.01:.29+.2*cos(w-j*.16)),0]);
   }else{
     // 正面を向く一瞬だけ見えるエプロンの左右と前髪。
     const shoes=['..#bc#..','..#ac#..','..#ac#..','..#bb#..','.#caaa#.','.#c32b#.','#dcbbaa#','#accbba#','.######.'];
     stamp(shoes,15,52-i%2);stamp(shoes,25,52+(i%2)-1);
     stamp(apron,7,waist);
     for(let j=0;j<25;j++){
       const fold=apron[j].slice(0,17);
       const len=round(17-(j/24)*side);
       for(let n=0;n<len;n++)if(fold[n]!=='.')dot(40-n,waist+j,fold[n]);
     }
     stamp(collar,14,4,j=>[-side*(1-j/21),0])
   }
   // 腰で揺れる鍵束
   const shift=turn?round(-5+side*2.5):0;
   stamp(['..####..','.#3423#.','#3##a#2#','#2#a#a3#','.42aa32#','..2343#.'],25+shift,waist-2);
   function key(x,y,slant,len){
     for(let p=0;p<=1;p++)for(let k=0;k<len;k++){
       const u=x+round(slant*k);
       if(!p){
         thread(u-1,y+k,u+(k<len-3?1:3),y+k,'#');
         if(k===len-1)thread(u-1,y+k+1,u+3,y+k+1,'#');
       }else{
         dot(u,y+k,k===len-2?'4':'3');
         if(k===len-3||k===len-1){
           dot(u+1,y+k,'3');dot(u+2,y+k,'4')
         }
       }
     }
   }
   const sway=still?.08*cos(w):.29+.25*cos(w-.72);
   key(26+shift,waist+3,sway-.23,8);key(30+shift,waist+3,sway,6);
   // 黒い袖の下から伸びる長手袋
   function arm(index){
     const near=index===1;
     const elbowX=turn?(near?39-side:7+side):near?16+round(still?1+sin(w):3*sin(w)):13;
     const elbowY=near?32+rise:30+rise;
     const x0=turn?(near?33-side:13+side):near?20:16;
     const y0=turn?15:near?13+bowDown:14+bowDown;
     const reach=still?1-cos(w):1+cos(w-.72);
     const wristX=turn?(near?40-4*side:6):(near?8+round(still?4-reach*1.9:3*sin(w-.72)+1):5);
     const wristY=turn?(near?46+side:46-5*side):(near?48+rise-round(reach):35+rise-round(still?4*reach:sin(w)));
     const tones=near?['#','A','B','D','F']:['#','A','B','C','C'];
     function segment(a,b,x,y,wa,wb,dark){
       const len=Math.max(1,Math.hypot(x-a,y-b)),n=Math.ceil(len*1.6);
       for(let j=0;j<=n;j++){
         const t=j/n,r=wa*(1-t)+wb*t;
         const u=a+(x-a)*t,v=b+(y-b)*t;
         for(let k=-r;k<=r+.1;k+=.45){
           const val=k<1-r?4:k<0?3:k<1?2:1;
           const tone=dark?'#':tones[val];
           dot(u-k*(b-y)/len,v+k*(a-x)/len,tone);
         }
       }
     }
     for(let b of [1,0]){
       segment(x0,y0,elbowX,elbowY,1.5+b,1.18+b,b);
       segment(elbowX,elbowY,wristX,wristY,1.48+b,.84+b,b);
     }
     if(turn){
       stamp(glove,wristX-(near?6:5),wristY-1,null,near);
       stamp(sleeve,x0-5,y0-5);
     }else if(near){
       stamp(glove,wristX-5,wristY-1);
       stamp(sleeve,x0-5,y0-5);
     }else{
       stamp(['....#CC#','...#DCB#','..#DCB#.','.#DCCB#.','#DCCBB#.','#C##CB#.','#B.#C#B#','##.#B#A#','...#B###','...##...'],0,wristY-1);
     }
   }
   arm(0);
   if(turn){
     arm(1);
     const x=14-side*3,y=4-side;
     stamp(side===2?hair:front,x,y,j=>[side*Math.max(0,12-j)*.1,0]);
     if(!side)dot(x+5,15+y,'E')
   }else{
     stamp(hair,1,bowDown,j=>[(j>12&&!still)?(j-12)*(.19+.14*cos(w-j*.08)):0,0]);
     if(still&&i>=10&&i<16)dot(7,14+bowDown,i===11?'F':'E');
     arm(1);
   }
   return img;
 }
 // １枚に収め、実際に見えたコマだけ作る。追跡中に毎回描き直さない。
 function draw(g,x,y,frame,still,face,turn=false){
   const id=g.canvas.ownerDocument||g.canvas.constructor;
   let a=sheets.get(id);
   if(!a){
     const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(W*8,cell*7);
     c.width=W*8;c.height=cell*7;
     a={c,ctx:c.getContext('2d'),ready:[]};
     sheets.set(id,a)
   }
   const i=frame+(turn?N*2:still?N:0),sx=(i%8)*W,sy=Math.floor(i/8)*cell;
   if(!a.ready[i]){
     a.ctx.putImageData(make(a.ctx,frame,still,turn),sx,sy);
     a.ready[i]=true
   }
   x=round(x);y=round(y);
   if(face>0){
     g.save();g.translate(x+1,y);g.scale(-1,1);g.drawImage(a.c,sx,sy,W,cell,0,-H,W,cell);g.restore()
   }else g.drawImage(a.c,sx,sy,W,cell,x,y-H,W,cell)
 }
 return {
   run(g,x,y,distance,time,face=-1){draw(g,x,y,Math.floor(((distance%48+48)%48)*N/48),false,face)},
   // 踊り場の振り向きだけは足元の中心に固定して描く。
   turn(g,cx,y,u){
     const j=Math.max(0,Math.min(4,Math.floor(u*5)));
     const dir=j<3?-1:1;
     draw(g,cx+(dir===1?23:-24),y,Math.min(j,4-j),true,dir,true)
   },
   stand(g,x,y,time,face=-1){draw(g,x,y,Math.floor(((time%3+3)%3)*N/3),true,face)}
 }
})();
