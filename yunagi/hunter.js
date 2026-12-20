'use strict';
// 鍵の女。着地点を基準に手足を運び、首と髪は半拍遅れて追いつく。
// 画像は等倍のドットで描き、実際に使った姿勢だけを一枚のシートに残す。
const Hunter=(()=>{
 const W=116,H=94,ox=16,oy=85,cols=10;
 const R=Math.round,S=Math.sin,C=Math.cos,PI=Math.PI;
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
 const ease=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
 const ink={
   '#':'06040d',b:'0c0916',d:'131021',f:'262239',g:'3d3650',h:'58526b',i:'827989',j:'8e8794',
   A:'2d1728',B:'563c4b',C:'795b68',D:'a98886',E:'d1ad99',F:'efd0af',G:'f9e3b9',H:'fffaed',
   p:'321322',q:'541427',r:'7b1f28',s:'b2312b',t:'e84f2f',
   v:'633325',w:'a0572f',y:'d59543',z:'ffd88a',
   a:'08051848',c:'07051ab0',e:'060413d7'
 };
 const lut={};
 for(const [k,h] of Object.entries(ink)){
   const raw=parseInt(h.slice(0,6),16);
   lut[k]=[raw>>16,(raw>>8)&255,raw&255,h.length===6?255:parseInt(h.slice(6),16)]
 }
 const sheets=new WeakMap();
 function make(g,mode,j){
   const image=g.createImageData(W,H);
   function dot(x,y,k){
     x=R(x)+ox;y=R(y);
     if(x<0||y<0||x>=W||y>=H)return;
     const d=(y*W+x)*4,b=image.data,v=lut[k];
     b[d]=v[0];b[d+1]=v[1];b[d+2]=v[2];b[d+3]=v[3]
   }
   function line(k,x,y,X,Y){
     const n=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y)))||1;
     for(let l=0;l<=n;l++)dot(x+(X-x)*l/n,y+(Y-y)*l/n,k)
   }
   function path(k,pts){
     for(let l=2;l<pts.length;l+=2)line(k,pts[l-2],pts[l-1],pts[l],pts[l+1])
   }
   function oval(k,x,y,w,h){
     for(let l=-h;l<=h;l++){
        let rad=R(w*Math.sqrt(1-(l/h)**2));
        line(k,x-rad,y+l,x+rad,y+l)
     }
   }
   function curved(k,x,y,u,v,X,Y){
     let a=x,b=y;
     for(let l=1;l<=10;l++){
       const t=l/10,z=1-t;
       const i=z*z*x+2*t*z*u+t*t*X,m=z*z*y+2*t*z*v+t*t*Y;
       line(k,a,b,i,m);a=i;b=m
     }
   }
   // 上手の燭台を反射する細い縁。石壁と重なっても輪郭が潰れないようにする。
   function bone(k,x,y,X,Y,r,q){
     const dx=X-x,dy=Y-y,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*1.8)||1;
     const side=Math.abs(dy)>Math.abs(dx);
     for(let edge of [1,0])for(let l=0;l<=n;l++){
       const t=l/n,size=lerp(r,q,t),h=R(size)+edge;
       const xp=R(x+t*dx),yp=R(y+t*dy);
       for(let a=-h;a<=h;a++){
         const id=R((a+h)*(k.length-1)/(2*h||1));
         dot(xp+(side?a:0),yp+(side?0:a),edge?'#':k[id])
       }
     }
   }
   function stamp(x,y,a,reverse=false){
     x=R(x);y=R(y);
     for(let l=0;l<a.length;l++){
        const r=a[l];
        for(let n=0;n<r.length;n++)if(r[n]!=='.')dot(x+(reverse?r.length-1-n:n),y+l,r[n])
     }
   }

   // 方向転換の５コマは左右を共用。幕の前だけ、肩を起こして覗き込む。
   const run=mode===0,stalk=mode===1,hide=mode===2,turn=mode===3;
   const v=run?j/24:stalk||hide?j/16:0;
   const th=2*PI*v,dive=run?.5+.5*C(th*2-.53):0;
   const pulse=S(2*PI*(hide?v*.58:v));
   const reach=hide?ease(v,.12,.48)*(1-ease(v,.69,.97)):0;
   const face=turn?j/4:0;
   const rise=(stalk?7+2*pulse:hide?7*ease(v,0,.25)*(1-ease(v,.82,1))+11*reach:0)+18*face;
   const hipY=R(43+(run?2*C(th+.75):0)-rise*.25);
   const hipX=R(54-20*face-(run?0:reach*6));
   const shoulderX=R(34+(run?2*S(th*2-.43):0)-reach*4);
   const shoulderY=R(39+4*dive-rise);
   const neckX=R(22+11*face-3*reach);
   const neckY=R(47+3*dive-rise);
   const cx=R(15+19*face+1*reach+(run?1.75*S(th*2-1.2):0));
   const cy=R(54+4*dive-1.18*rise+(stalk||hide?pulse:0));
   const sx=R(39-5*face);
   oval('a',sx,82,33,5);oval('c',sx,83,26,3);oval('e',sx,82,18,2);

   // 体重が載る間は床を蹴る方の足先を地面につけたままにする。
   function stride(offset,span){
     const t=(v+offset)%1,tail=t>.44?(t-.44)/.56:0;
     const drag=run?S(PI*tail):0;
     const slide=run?(.44>t?t*48:21.12*(1-ease(t,.44,1))):span;
     return [slide,drag]
   }
   function leg(index){
     const [a,r]=stride(index*.5+.27,index?13:1);
     const side=index?1:-1;
     const heelX=R(lerp(53+a+3*r,34+side*24,face));
     const heelY=R(78-12*r+side*1.5);
     const kneeX=R(lerp(64-9*r+side*3,34+side*30,face));
     const kneeY=R(57-7*r+side*4);
     const skin=index?'EDCCBA':'CBBAA#';
     oval('c',heelX+4,84+side,6,1);
     bone('gfd#',hipX,hipY,kneeX,kneeY,5,2);
     bone(skin,kneeX,kneeY,heelX,heelY,2,1);
     line(index?'E':'C',kneeX,kneeY,heelX,heelY-3);
     oval(index?'C':'B',kneeX,kneeY,2,2);
     dot(kneeX-1,kneeY-1,index?'E':'C');
     const h=R(heelY+3+r*4);
     // 踵が上を向いたまま底だけをひきずってくる靴。
     const dir=index||face<.53?1:-1;
     bone('hgd#',heelX,heelY,heelX+dir*6,h,2,1);
     path('i',[heelX-1,heelY-1,heelX+dir*3,heelY,heelX+dir*6,h-2]);
     line('A',heelX+dir,h+1,heelX+dir*7,h+1);
     line('#',heelX+dir,h+2,heelX+dir*7,h+2);
     dot(heelX,heelY,'w');dot(heelX+1,heelY,'y')
   }
   leg(0);leg(1);

   function shroud(){
     // 擦り切れた裾は膝の動きに引かれる。
     const x=R(hipX-10);
     for(let l=0;l<29;l++){
       const t=l/28,flip=run?S(th+.54+t)*3*t:0;
       const e=lerp(6,15,t);
       let X=x+l*(.84-.3*face),Y=hipY-2+t*(21+8*face)+flip;
       const dx=lerp(0,-5,t*face),dy=lerp(2,-4,t*(1-face));
       for(let i=-e;i<=e;i++){
         const f=i/e,wrinkle=C(f*13-l*.14)+.48*S(i*5.17);
         let z=l-R(21+3.5*C(i*.73)+S(i*17));
         if(z>1||l>20&&Math.abs(f)>.89)continue;
         const k=z>=0?'#':z===-1?'g':wrinkle>1.2?'g':wrinkle>.78?'f':wrinkle>-.3?'d':wrinkle>-.7?'b':'#';
         const offX=X+dx+i,offY=Y-f*dy;
         line(k,offX,offY,offX+2,offY+1);
         if(!z&&i%3===0)line('b',offX,offY,offX+4,offY+4)
       }
     }
     const endX=hipX+17,endY=hipY+15;
     for(let n=0;n<6;n++)curved(n&1?'#':'f',hipX,hipY+n,hipX+10,hipY-1+n,endX+n,endY+n+(run?S(th+n)*3:0));
   }
   shroud();
   function grasp(x,y,z,near,hold){
      // 指先から順にひっかける。
      const dir=face>.3&&near?1:-1;
      const px=x+dir*5,py=R(y+2-3*hold);
      const light=near||hold?'F':'E',dark=near||hold?'D':'C';
      bone(near||hold?'FEDC':'DCBA',x,y,px,py,1,2);
      for(let l=3;l>=0;l--){
        const tip=R(px+dir*(8-l*.43+hold*(4-l))+1.9*S(2.6*l+z*1.3));
        const kn=R((px+tip)/2);
        const jy=R(py-4+l*2-(3-l*1.65)*hold);
        const end=R(floorY()+l*.32);
        function floorY(){return lerp(py+4+z*3,py-6+l*4,hold)}
        path('#',[px,py-2+l,kn,jy-1,tip,jy+2,tip,end]);
        path('#',[px,py+l,kn,jy+1,tip-dir,jy+3,tip-dir,end]);
        path(l===0?light:dark,[px,py-1+l,kn,jy,tip-dir,jy+1,tip,end-1]);
        dot(kn,jy,light);dot(tip,end,'q')
      }
      line(near?'F':'C',x,y-1,px,py-2);
      path('#',[x,y+1,px-dir*2,py+3,px+dir*3,py+5]);
      line('D',px-dir*2,py+2,px+dir*3,py+4)
   }
   function arm(near){
     const [a,r]=stride(near?0:.5,near?14:0);
     const hold=near?0:reach;
     const x=R(lerp(near?shoulderX+1:shoulderX-7,near?47:21,face));
     const y=R(shoulderY+4);
     const wx=R(lerp(13+a+(near?1:-2),near?66:3,face)-7*hold);
     const wy=R(lerp((near?79:75)-r*13,20,hold));
     const ex=R(lerp(lerp((near?47:-1)+(a-8)*.34,near?65:3,face),-2,hold));
     const ey=R(lerp(55-r*7-rise*.55+(near?3:-6),45,hold));
     const skin=near?'GFEDCB':hold?'FEDDCC':'DDCBAA';
     const midx=R(lerp(ex,wx,.23)),midy=R(lerp(ey,wy,.23));
     if(!hold)oval('c',wx-5,near?85:81,10,1);
     grasp(wx,wy,r,near,hold);
     bone(skin,ex,ey,midx,midy,2,2);
     bone(skin,midx,midy,wx,wy,2,1);
     line(near||hold?'E':'D',ex,ey,wx,wy-2);
     line(near?'B':'A',midx+1,midy+1,wx+1,wy);
     line(near?'F':'C',ex-1,ey-1,midx-1,midy-1);
     bone(near?'hgfd#':'ihfdb',x,y,ex,ey,5,2);
     oval('A',ex,ey,3,2);
     line(near?'D':'B',ex-2,ey-1,ex,ey-2);
     const cu=lerp(x,ex,.81),cv=lerp(y,ey,.81);
     bone(near?'GFECC':'FEDCB',cu,cv,ex,ey,3,2);
     line('q',ex,ey-1,ex+1,ey+1);dot(ex-1,ey,near?'s':'q');
     if(near){
       oval('#',x,y,7,7);oval('d',x,y,6,6);
       for(let i=0;i<5;i++)curved(['f','g','h','f','g'][i],x-5+i*2,y-4,x+i+2,y-6,x+i*1.4,y+i);
       path('i',[x-3,y-5,x,y-6,x+3,y-5]);
       line('f',x-1,y+5,x+1,y+7)
     }
   }
   arm(false);
   const spine=R(shoulderY-6);
   // 肩甲骨から腰へ、片側だけ盛り上がった背骨。
   bone('hgfdb#',shoulderX-2,shoulderY+3,hipX,hipY,9,8);
   const topX=R((shoulderX+hipX)*.5),topY=R((spine+hipY-8)/2);
   oval('#',topX,topY+6,15,11);oval('d',topX,topY+6,14,10);
   for(let i=0;i<9;i++){
     const k=['#','g','h','f','g','d','b','f','d'][i];
     curved(k,shoulderX-8,spine+3+i,topX,topY-11+i,hipX+10,hipY+i-2)
   }
   for(let l=0;l<=5;l++){
     const x=R(lerp(shoulderX+1,hipX,l/5));
     const y=R(lerp(spine,hipY-6,l/5)-6*S(l*.55));
     line('g',x,y+1,x+3,y+5);dot(x+1,y+1,'h');dot(x+2,y+2,'i')
   }
   // 折れ曲がった首筋は前髪の奥までつながる。
   bone('FEDCA',neckX,neckY,cx,cy,4,3);
   bone('EDDCBA',shoulderX,shoulderY,neckX,neckY,6,3);
   for(let l=0;l<5;l++){
     const x=R(lerp(neckX,shoulderX,l*.18));
     const y=R(lerp(neckY,shoulderY,l*.18));
     line(l%2?'B':'q',x,y-1,x+2,y+2)
   }
   // ほどけた前掛けと帯。ほつれた端から黒い下地がのぞく。
   const ax=R(hipX-8),ay=R(hipY+3);
   curved('C',shoulderX-4,shoulderY+4,shoulderX-8,shoulderY+17,ax,ay);
   for(let j=0;j<7;j++)curved(['C','E','D','E','C','B','A'][j],
      shoulderX-2,shoulderY+3+j,shoulderX-4,shoulderY+13+j,ax,ay+j);
   for(let j=0;j<4;j++)curved(['C','F','D','A'][j],ax+j,ay-10,ax+j+4,ay-2,ax+j,ay+8);
   for(let j=0;j<15;j++){
      const x=ax+j,y=ay+3;
      let u=run?4+2*S(th+j*.12):1;
      const hem=R(12+6*S(.56*j)+j%3+2*face);
      curved('#',x,y,x+2+u,y+hem*.5,x+4+u,y+hem+1);
      curved('BDDCFFECAABCBDA'[j],x,y,x+2+u,y+hem*.5,x+4+u,y+hem);
   }
   for(let i=0;i<7;i++)dot(ax+6+(i*7)%9,ay+7+i%4,i%2?'q':'r');

   // 鍵束だけは元の衣装に合わせて真鍮色。
   const X=R(hipX+3),Y=R(hipY),drift=run?.15+.56*S(th-.68):.15*pulse-.18*face;
   stamp(X-3,Y-4,['.#####.','#zyyyw#','#y#.#v#','#w#.#v#','#vw#yw#','.#wyz#.','..###..']);
   for(let n=0;n<3;n++){
     const a=X-2+2*n,b=Y+1,end=Y+8+n%2*3,tip=R(a+(drift-.55+n*.52)*(end-b));
     for(let i=-1;i<=1;i++)line('#',a+i,b,tip+i,end+1);
     line(n===1?'z':'y',a,b,tip,end);
     line('w',tip,end-2,tip+2,end-2);line('y',tip,end,tip+2,end);dot(tip,end,'z')
   }
   // 頬の輪郭。うつむいた横顔から、振り向く瞬間だけ両眼がのぞく。
   const crown=cy-13,look=face>=.74;
   oval('#',cx,crown+10,10,11);oval('b',cx,crown+10,9,10);
   for(let i=-9;i<=9;i++){
      const tail=R((83-crown)*(.84+.14*C(i*.6)));
      const wind=run?14+6*S(th-1.4+i*.56):2*S(pulse+i*.6);
      const end=cx+i+wind;
      for(let j=0;j<3;j++)curved(['#','b','d'][j],cx+i,crown+5,cx+i+1+j,crown+tail*.79,end+j,crown+tail+j%2);
   }
   // 小さな顔にひとつだけ、髪の切れ目で光る目。
   const faceStamp=look?[
    '..#CDEFGFFEDC#..','.#DEEBCCEFEBBD#.',
    '.#ECAqqADCDqqB#.','.#CA####DC###A#.',
    '.#EC#H##FB##HC#.','.#FE#qqBEDBqqB#.',
    '.#GEBqrDBDAqrC#.','.#DECrCBAABrsD#.',
    '..#FDqDGEDFrC#..','..#ECp##qq#rD#..',
    '..#BCqEEFDCCB#..','...#Eq#pp##r#...',
    '...#Dq####qD#...','....#C####E#....',
    '.....#D##BD#....','.....#EDDC#.....',
    '......#qq#......'
   ]:[
    '....#DEEGFFC#...', '..#DEAABDEEED#..',
    '..#DAqqqADBBC#..', '.#EA#####DAAA#..',
    '.#DB#HH##ECAB#..', '.#FD#q##AECBA#..',
    '.#FECrrCBACCB#..', '#EFEEqrCDDBCA#..',
    '##BAAqrEDDECA#..', '.#DDBprDFFCBA#..',
    '#q###qrrEEBBA#..', '.#FFEDCrDqCA#...',
    '.#qqq##rqAEB#...', '..#q###qqCC#....',
    '..#q####BD#.....', '...#q##BD#......',
    '....#qBED#......', '....#CrD#.......',
    '.....#q#........'
   ];
   const faceX=cx-(look?8:9),faceY=cy-7;
   stamp(faceX,faceY,faceStamp);
   if(look) {
      // 見当違いの場所を見ていた目が、こちらへ揃う。
      dot(faceX+4,faceY+4,'H');dot(faceX+11,faceY+4,'H');
      if(face===1){
        stamp(faceX+3,faceY+10,[
          'qEDFFDDECq',
          'rqD##p#Aqr',
          'sq##pp##rs',
          'rq######rD',
          'Ar######rD',
          'Cq######rC',
          '.Dq####rD.',
          '..ECAArE..',
          '...DCDq...'
        ])
      }
   }else{
      dot(cx-4,cy-4,'H');dot(cx-5,cy-3,'G');
      dot(cx-4,cy-3,'#');dot(cx-3,cy-3,'H');
      dot(cx-3,cy+1,'s');dot(cx-3,cy+2,'r');
      dot(cx-7,cy+3,'q')
   }
   // 指に引っかかったままの髪と、床をこする髪。
   for(let i=0;i<12;i++){
     const side=i<4?-1:1;
     const offset=side*(2+i%7)+2;
     const free=R(cx+offset+(run?14+5*S(th-1.8+i*.31):2*C(pulse+i*.26)));
     const length=R(lerp(crown+25,83,.77+.23*S(i*2.76)));
     const startX=side<0?cx-2+i*.72:cx+i*.4;
     const knot=cx+side*(side<0?12-i:5+i*.46);
     const limit=side<0&&(run||stalk)?crown+24+i:length;
     for(let n=-1;n<2;n++){
       const k=n===-1?(i%2?'f':'g'):n===0?'b':'#';
       curved(k,startX+n,crown+2,knot+n,crown+2,knot+n,crown+17);
       curved(k,knot+n,crown+17,knot+n+(run?-3:2)*S(i*.8),limit-4,free+n,limit);
     }
   }
   for(let i=0;i<9;i++){
     const x=cx-8+i*2,end=cx-10+i*2;
     curved(['g','h','f','d','g','f','g','d','f'][i],x,crown+2,end,crown+2,end,crown+7+(i%4))
   }
   path('i',[cx-7,crown+3,cx-4,crown+1,cx-1,crown+1]);
   path('g',[cx-2,crown+3,cx+2,crown,cx+6,crown+3,cx+8,crown+6]);
   // 濡れた髪を一房だけ顔の前に垂らす。
   curved('#',cx+4,crown+1,cx-2,cy-2,cx+2,cy+10);
   curved('d',cx+5,crown+3,cx+1,cy,cx+6,cy+16);
   if(!look){
     const q=4+R(4*(1+S(3*th)));
     line('q',cx-4,cy+10,cx-3,cy+q+9);
     dot(cx-3,cy+q+10,'r');
   }
   arm(true);
   return image
 }
 function paint(g,x,y,j,mode,face){
   const id=g.canvas.ownerDocument||g.canvas.constructor;
   let buf=sheets.get(id);
   if(!buf){
     const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(cols*W,10*H);
     c.width=cols*W;c.height=10*H;
     sheets.set(id,buf={c,g:c.getContext('2d'),ready:[]})
   }
   const key=mode*25+j,u=key%cols*W,v=Math.floor(key/cols)*H;
   if(!buf.ready[key]){
      buf.g.putImageData(make(buf.g,mode,j),u,v);buf.ready[key]=true
   }
   g.save();g.translate(R(x),R(y));if(face>0)g.scale(-1,1);
   g.drawImage(buf.c,u,v,W,H,-ox,-oy,W,H);
   g.restore()
 }
 return {
   run(g,x,y,distance,time,face=-1){
     paint(g,x,y,Math.floor(((distance%48+48)%48)/2),0,face)
   },
   stand(g,x,y,time,face=-1,hide=false){
     paint(g,x,y,hide?Math.min(16,Math.max(0,R(time/2.12*16))):Math.floor(((time%2.4+2.4)%2.4)/2.4*16),hide?2:1,face)
   },
   turn(g,cx,y,u){
     const k=u<.28?R(u/.28*4):u>.72?4+R((u-.72)/.28*4):4;
     paint(g,cx+(k>4?34:-34),y,Math.min(k,8-k),3,k>4?1:-1)
   }
 }
})();
