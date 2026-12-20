'use strict';
// 控え室の衣装掛け。動く女中と同じ黒絹・生成りの布と真鍮の色。
const NightDuty=(()=>{
 const palette={
   '#':'#080611',a:'#100d1b',b:'#1c1929',c:'#2c283d',d:'#423b53',e:'#605974',f:'#817b8f',
   A:'#4b384b',B:'#786076',C:'#a08a96',D:'#c5afb0',E:'#e0cdc3',F:'#f7efdc',
   1:'#563138',2:'#905034',3:'#ce8743',4:'#ffda8c',5:'#fff8bf',
   g:'#241320',h:'#341b24',i:'#4c2b28',j:'#67402f',k:'#8b5840',l:'#af7550',m:'#d49c65'
 };
 const arm=[
   '.....#####..',
   '...##efddd##',
   '..#deecbbcdc',
   '.#dddcbababc',
   '.#eccbbaaaab',
   '#cdcbdabaaaa',
   '#cbbacbaaaab',
   '#bbcbbbaaaba',
   '#abbbaababb#',
   '.#abbababc#.',
   '.#aaaabbbb#.',
   '..#cacaca#..',
   '..#BCCAAB#..',
   '..#FEEDCB#..',
   '...#DCEE#...',
   '....####....'
 ];
 const bib=[
   '....###.....###....',
   '...#EFD#####DEE#...',
   '..#BDFFdaaaDEECa#..',
   '.#FBBDEFCaDEEBADC#.',
   '.#DDFACDFBDEBACAE#.',
   '.#BEFDa#EDDBabBECA.',
   '.aBCEEbbaaabbbDDD#.',
   '..#BDEebcECbadECD#.',
   '..#bDFdabaabadEDb#.',
   '..#bcFEEBDABDEEca#.',
   '..#abEDFCDCDEDba#..',
   '..#abDFEEEDCDDaac#.',
   '...#bDFFEDEEDCbba#.',
   '...#bDEFEDEDDCba#..',
   '...#aCEFDEDDEBca#..',
   '...#bCEFECDDCBaa#..',
   '...#aCEDDCDDBBba#..',
   '...#bABDCCDCAAac#..',
   '...#FEEFFEEEDDCB#..',
   '...#EDDDEDDDCCCB#..',
   '...#CBECDDDCCBBC#..',
   '...#AAAABABAAAaa#..'
 ];
 const bonnet=[
   '...........##...........',
   '.........##CDA##........',
   '......###DBCBEED#.......',
   '....##DFFDCEFDCE###.....',
   '....#ECFEDEAABEDEED#....',
   '..##FDEEDABCCBBADED#....',
   '.#FEDCEBADEFEDCABFEC#...',
   '.#ECBECBFEFEDEDDCBED##..',
   '#FDDEABFEDDEEFEDDCADDE#.',
   '#EECCADDEDBDDEDEDBABDDA.',
   '.#EFBAEEDBAECDDEDCBAEB#.',
   '#EDCAEEDBBAECDCDEDCCBED#',
   '#DECBDDBCBDECDDEDCCABCC#',
   '.#DCACBCBDDBDBDEDDCABD#.',
   '.#CDABBBCDBCBCDBDCBACE#.',
   '..#DCAABCCBCBDBDBAADEB#.',
   '..#DECAAAABABCBAAAEDE#..',
   '...#BDFEDBAAABBCEDFDD#..',
   '....#CFEDFEDCEEDDDC##...',
   '.....##DCDCFEBCDEB#.....',
   '.......#BDED#ABCC#......',
   '........####.####.......'
 ];
 const ribbon=[
   '..###......##..',
   '.#EDC#...##FE#.',
   '#CEEDB###DEDB#.',
   '#EBBCEDDEDBCD#.',
   '.#CDDCEDCCCDB#.',
   '..#BDB##EDEB#..',
   '...#CB#.#DC#...',
   '...#EC#.#DD#...',
   '...#DB#.#BEC#..',
   '..#CEB#..#CD#..',
   '..#EB#...#CD#..',
   '..#DB#....#EC#.',
   '.#ED#.....#DB#.',
   '.#BD#.....#DB#.',
   '#CD#......#D##.',
   '#C##......##...',
   '##.............'
 ];
 const ring=[
   '...####...',
   '..#5443#..',
   '.#42aa23#.',
   '.#3aaaa4#.',
   '.#3aaaa3#.',
   '.#32aa32#.',
   '..#3433#..',
   '..#1#3#2#.',
   '.#4#.#2#3#',
   '.#3#.#2#3#',
   '.#3#.#2#4#',
   '#343#.#32#',
   '#32##.#23#',
   '.##...#332',
   '......#2##'
 ];
 const borrowed=[
   '....#4#...',
   '....#4#...',
   '....#3#...',
   '....#3#...',
   '...#343#..',
   '...#442#..',
   '...#3##...',
   '...#443#..',
   '...#211#..'
 ];
 // 横一列ずつ布の折り目を広げ、裾の重なりと陰を残す。
 function drawDress(dot,stamp,brass){
   const xs=28;
   for(let i=0;i<43;i++){
     const y=38+i,f=Math.min(1,i/37),w=9+Math.round(12*Math.pow(f,.85));
     for(let d=-w;d<=w;d++){
       const a=(d+w)/w/2,z=8*a,fold=(Math.sin(z*Math.PI*2+i*.035)+1)/2;
       const rim=39+Math.round(fold-3*Math.abs(2*a-1)**3+Math.sin(z*2)*.9);
       if(i>rim)continue;
       const k=2*fold+.8*Math.cos(z*4+3)+.75+(.3-a)*.8;
       let c='#abcd'[Math.min(4,Math.max(1,Math.round(k)))];
       if(i<4)c='ab'[Math.min(1,Math.round(fold))];
       if(i===rim-3)c=fold<.4?'b':a<.53?'e':'d';
       if(i===rim-4)c='a';
       if(i===rim-1)c=fold<.36?'a':'b';
       if(i===rim||Math.abs(d)===w)c='#';
       dot(xs+d,y,c)
     }
   }
   // 前掛けは黒いスカートより短く、右脇は鍵を付けるため空ける。
   for(let i=0;i<36;i++){
     const w=5+Math.round(7*Math.pow(Math.min(i/28,1),.82));
     for(let d=-w;d<=w;d++){
       const u=(d+w)/w/2,z=5*u,v=2*u-1;
       const fold=(Math.sin(z*6.283+i*.042+Math.sin(z*3)*.42)+1)/2;
       const rim=32-Math.round(5*v*v+Math.sin(12*u)*.55+1.4*u);
       if(i>rim)continue;
       let c='ABCDE'[Math.max(0,Math.min(4,Math.round(1.25+fold*2.65-v*.3)))];
       if(i<8)c=i<2?'B':c==='E'?'D':c;
       if(i>=6&&i<=16&&d<-1&&d>-7)c=i===6?'B':i===7?'E':i===15-d%2?'C':c;
       if(i===0)c='B';
       if(i===rim-4)c='C';
       if(i===rim-2)c=fold>.6?'F':'D';
       if(i===rim-1)c=fold>.3?'E':'C';
       if(i===rim||Math.abs(d)===w)c='A';
       if(i===rim&&d%3===0)c='C';
       dot(xs+d-1,39+i,c)
     }
   }
   stamp(arm,11,18);stamp(arm,45,18,true);
   stamp(bib,19,16);
   stamp(ring,32,34);
   if(!brass)stamp(borrowed,32,41);
   stamp(ribbon,54,32);stamp(bonnet,49,14)
 }
 const layers=new WeakMap();
 function make(g,state){
   const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(80,83);
   c.width=80;c.height=83;
   const h=c.getContext('2d');
   const box=(x,y,w,d,c)=>{h.fillStyle=palette[c]||c;h.fillRect(x,y,w,d)};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   const stamp=(map,x,y,mirror=false)=>{
     map.forEach((row,j)=>[...row].forEach((key,i)=>{
       if(key!=='.')dot(x+(mirror?-i:i),y+j,key)
     }))
   };
   // 胡桃材の衣桁と真鍮の取付金具。
   box(4,4,75,10,'#07051480');
   box(3,2,74,10,'g');box(1,3,78,7,'g');
   box(4,1,72,2,'g');box(5,2,70,1,'l');box(2,4,76,5,'i');
   box(4,3,72,1,'k');box(5,4,70,1,'h');
   box(2,9,76,1,'h');box(4,10,72,1,'j');
   for(let i=0;i<18;i++){
     const x=6+i*3,y=5+i%3;
     box(x+i%4,y,2+(i*7)%10,1,i%2?'j':'h')
   }
   for(const x of [5,73]){
     box(x-1,4,4,5,'h');box(x,5,2,3,'k');dot(x,5,'m');dot(x+1,7,'j')
   }
   for(const x of [28,61]){
     box(x-3,4,7,6,'g');box(x-2,3,5,8,'g');
     box(x-2,4,5,5,'k');box(x-1,4,3,1,'m');
     box(x-2,6,5,3,'h');box(x-1,5,3,4,'i');
     dot(x,4,'m');dot(x,9,'k')
   }
   if(state!==2){
     box(60,6,1,10,'B');box(61,6,1,9,'D');
     box(62,7,1,11,'A');box(63,9,1,9,'B');
     drawDress((x,y)=>dot(x+2,y+2,'#09051374'),(map,x,y,mirror)=>{
       map.forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.')dot(x+(mirror?-i:i)+2,y+j+2,'#09051374')}))
     },true);
     drawDress(dot,stamp,state===1)
   }
   return c
 }
 function draw(g,images,s,t,o){
   const id=g.canvas.ownerDocument||g.canvas.constructor;
   let set=layers.get(id);if(!set)layers.set(id,set=[]);
   const phase=s.dusk.callDone?2:1;
   g.save();g.translate(Math.round(o.x)-40,Math.round(o.y)-83);
   g.drawImage(set[phase]||(set[phase]=make(g,phase)),0,0);
   const box=(x,y,w,h,c)=>{g.fillStyle=palette[c]||c;g.fillRect(Math.round(x),Math.round(y),w,h)};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   // 襟の内側にのぞく掛け具。空になった後だけ、鉤を軸に揺れる。
   const empty=phase===2,angle=empty ? .174*Math.sin(t*3.1)+.028*Math.sin(t*6.2) : 0;
   const sn=Math.sin(angle),cs=Math.cos(angle);
   function pixel(x,y,c){
     dot(28+cs*x-sn*y,6+sn*x+cs*y,c)
   }
   // 三角形の各辺を縦の短冊で埋めて、回転時も１ドットずつつなげる。
   const span=empty ? 15 : 6,off=Math.round(16*sn);
   for(let x=-span-off;x<=span-off;x++){
     const col=28+x,side=x+8*sn<0 ? -1 : 1;
     const dx=(x+8*sn)/(cs-side*.48*sn);
     const y=Math.round(8*cs+dx*(sn+side*.48*cs));
     if(empty){
       const foot=6+Math.round((16+x*sn)/cs);
       box(col,foot-1,1,4,'g');
       dot(col,foot,'l');dot(col,foot+1,'i')
     }
     box(col,5+y,1,5,'g');
     dot(col,6+y,Math.abs(dx)>12?'k':'m');dot(col,7+y,'k');dot(col,8+y,'i')
   }
   for(let x of [28,61]){
     box(x-2,6,5,3,'g');box(x-1,5,3,3,'2');box(x-1,5,2,1,'4');dot(x-1,6,'3')
   }
   for(const [x,y,c] of [[-2,1,'i'],[-2,0,'l'],[-1,-1,'m'],[0,-1,'3'],[1,0,'k'],[1,1,'3'],[1,2,'2'],[0,3,'2'],[-1,4,'j']])pixel(x,y,c);
   for(let i=4;i<=7;i++){pixel(0,i,'l');pixel(1,i,'i')}
   if(phase===0){
     const k=(.5+.5*Math.sin(t*3.65))**4;
     g.globalAlpha=.26+.74*k;
     const light=g.createRadialGradient(37,39,0,37,39,12);
     light.addColorStop(0,'#ffc65096');light.addColorStop(1,'#ffaf2400');
     box(25,27,24,24,light);
     const n=1+Math.round(4*k);
     box(37,39-n,1,n*2+1,'5');box(38-n,39,n*2-1,1,'5');
     if(n>3){dot(38,38,'4');dot(36,40,'4');dot(37,39,'#ffffff')}
   }
   g.restore()
 }
 return {draw}
})();
