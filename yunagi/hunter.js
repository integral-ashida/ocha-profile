'use strict';
// 紗名の姿を借りたもの。着地点を基準に手足を運び、首と髪は半拍遅れて追いつく。
// 画像は等倍のドットで描き、実際に使った姿勢だけを一枚のシートに残す。
const Hunter=(()=>{
 const W=144,H=96,ox=45,oy=87,cols=12;
 const R=Math.round,S=Math.sin,C=Math.cos,PI=Math.PI;
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
 const ease=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
 const ink={
   '#':'06040d',b:'0c0916',d:'131021',f:'262239',g:'3d3650',h:'58526b',i:'988797',j:'8e8794',
   A:'2d1728',B:'563c4b',C:'795b68',D:'a98886',E:'d1ad99',F:'efd0af',G:'f9e3b9',H:'fffaed',
   p:'381324',q:'541427',r:'7b1f28',s:'b2312b',t:'e84f2f',
   k:"1d1b36",l:"2e2d52",m:"464b74",n:"636e99",o:"8196bd",u:"a9c3e4",v:"d6edff",w:"effaff",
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

   // 衣装の裾、足首、手先を別々に運ぶ。踏み込む半周期だけ足が接地する。
   const running=mode===0,waiting=mode===1,search=mode===2,turn=mode===3,change=mode===4;
   const v=running?j/32:waiting?j/18:search?j/24:turn?j/7:j/16;
   const morph=change?ease(v,.04,.93):1;
   const a=running?2*PI*v:0;
   const pulse=waiting?S(v*2*PI):search?.8*S(v*PI*3):0;
   const rear=turn?v:change?1-ease(v,.32,1):0;
   const lean=search?ease(v,.08,.51)*(1-ease(v,.67,.94)):0;
   const shock=change?S(PI*v):0;
   const fall=running?C(2*a+.1):0;
   const Hx=R(lerp(28,24+rear,1-morph)+2*(1-rear)-4*lean);
   const Hy=oy+R(lerp(-12,-29,morph)+2*fall-4*lean+1*shock);
   const X=R(Hx-(1-rear)*(running?10:5)*morph+2*pulse-7*lean);
   const Y=R(Hy-lerp(5,12,morph)+fall+4*shock-3*lean);
   const sx=lerp(4,6,morph),neck=R(12*shock);
   const cx=R(X-(1-rear)*(running?10:9)*morph+rear*2-neck+S(a*2-.51)*1.22-8*lean);
   const cy=R(Y-9+3*morph+fall*2-5*lean+(running?1:0)-pulse-3*shock);
   oval('a',Hx+1,84,R(13+14*morph),5);oval('c',Hx+1,85,R(9+10*morph),3);
   oval('e',Hx-2,85,R(5+7*morph),1);
   function leg(side){
     const z=running?(v+(side===1?.5:0))%1:.23;
     const up=running?S(PI*clamp((z-.38)/.62)):0;
     const slide=running?(z<=.38?80*z-17:13.4-30.4*ease(z,.38,1)+15*up):side*(7+2*rear);
     const ax=R(Hx+lerp(side*3,slide,morph)),ay=oy-3-R(15*up)+(side<0?-2:0);
     const kx=R((Hx+ax)/2-(running?6+up*7+4*S(z*PI*2):3*(1-rear))*morph+side*rear*4);
     const ky=R((Hy+ay)/2-1-2*up+2*side);
     const skin=side>0?'GFEDCB':'EDDCCB';
     if(!up)oval('c',ax-1,ay+3,6,1);
     bone(skin,Hx+side*3,Hy-1,kx,ky,2,2);
     bone(skin,kx,ky,ax,ay,2,1);
     line(side>0?'F':'C',kx-1,ky,ax-1,ay-1);
     const foot=R(lerp(-4,side*3,rear));
     const ty=R(ay+1+up*3);
     bone(side>0?'FEDB':'DCBA',ax,ay,ax+foot,ty,1,1);
     path(side>0?'D':'B',[ax+1,ay+2,ax+foot,ty+2,ax+foot-1,ty+1]);
     line(side>0?'G':'D',ax-2,ay-1,ax+1,ay-2);
     line('B',ax-1,ay,ax-1,ay+1);
   }
   leg(-1);leg(1);
   // 厚みのない爪先と、第一関節で折れた指。指が伸び切るまで手首は遅らせる。
   function fingers(x,y,d,tension,dark){
     let xx=x+d*R(3*morph),yy=y-R(2*tension*morph);
     bone(dark?'DCBA':'GFEDC',x,y,xx,yy,1,2);
     if(morph<.23)return;
     for(let k=0;k<4;k++){
       let h=k*2-3;
       const tap=R(tension*2+S(k*2.9+v*PI*2)*morph);
       const kx=xx+d*R((4-(k===3))*morph);
       const ky=yy+h-tap;
       const tipX=kx+d*R((3+(k===1?2:0))*morph);
       const tipY=R(ky+2+S(k*3+v*PI*2));
       for(let b of [1,-1,0]){
         path(b?'#':dark?'C':k<2?'F':'D',[xx,yy+R(h*.42)+b,kx,ky+b,tipX,tipY+b,tipX+d,tipY+2+b])
       }
       dot(kx,ky,dark?'D':'G');dot(tipX+d,tipY+2,'r')
     }
     path(dark?'B':'D',[xx-1,yy+1,xx,yy+4,xx+d*3,yy+5]);
   }
   function arm(side){
     const dark=side<0;
     const l=R(X+sx*side),y=R(Y+2+side*.5);
     const skin=dark?'ECCBA':'GFEDCB';
     const sweep=running?S(a-.4)*side:.62*side;
     const pull=lean;
     const throwOut=running?ease(sweep,-.92,.92):dark?0:.55;
     let elbowX=lerp(l+side*3,l+side*(rear*17)+(1-rear)*(11-21*throwOut),morph);
     let elbowY=lerp(y+4,y+10+5*throwOut+5*rear,morph);
     let wristX=lerp(l+side*2,l+side*(rear*22)+(1-rear)*(21-49*throwOut),morph);
     let wristY=lerp(y+7,y+25-16*throwOut+4*rear,morph);
     if(running){
       elbowX+=C(a-.4)*side*5;
       elbowY+=S(2*a+.2)*3;
       wristY+=C(a-.4)*side*7
     }else if(!change&&!turn){
       wristX-=dark?21:6;
       elbowX-=dark?19:0;
       wristY+=dark?8:4+pulse
     }
     elbowX=R(lerp(elbowX,dark?X-20:X+1,pull));
     elbowY=R(lerp(elbowY,dark?Y+11:Y+17,pull));
     wristX=R(lerp(wristX,dark?X-27:X-19,pull));
     wristY=R(lerp(wristY,dark?Y-6:Y+21,pull));
     let d=rear>.5?side:dark&&throwOut<.45&&running?1:throwOut<.4&&running?1:-1;
     const m=R(lerp(elbowX,wristX,.35)),n=R(lerp(elbowY,wristY,.35));
     bone(skin,l,y,elbowX,elbowY,2,1);
     oval('#',elbowX,elbowY,2,2);
     bone(skin,elbowX,elbowY,m,n,2,1);
     bone(skin,m,n,wristX,wristY,1,1);
     line(dark?'C':'E',elbowX-1,elbowY-1,m-1,n-1);
     line(dark?'B':'C',m+1,n+1,wristX+1,wristY);
     fingers(wristX,wristY,d,throwOut,dark);
     dot(elbowX,elbowY,dark?'C':'F');
     if(!dark){
       oval('B',l,y,3,3);oval('E',l,y,2,2);line('G',l-1,y-2,l+1,y-2);
       dot(l,y+2,'D');
     }
   }
   arm(-1);
   // 水色のノースリーブ。下のプリーツは体の動きよりわずかに遅れて広がる。
   const len=R(5+9*morph);
   const sw=running?8+2*fall:1+2*pulse;
   for(let i=0;i<=len;i++){
     const k=i/len;
     const mid=Hx+sw*(k**1.5),y=Hy+i;
     const w=R(4+k*(3+5*morph));
     const angle=running?(-2+S(a-.3))*k:0;
     line('#',mid-w-1,y-angle,mid+w+1,y+angle);
     for(let x=-w;x<=w;x++){
        const f=x/w,z=C(4*PI*f+.4*S(k*4)-.25),p=R(3.5+z*1.6-f*1.5-k*.2);
        const b=i===len?R(1.6*C(f*6)+.72*S(f*14)):0;
        const h=R(y+f*angle);
        if(i===len){
          line('#',mid+x,h-3,mid+x,h+b+1);
          line('mlnk'[Math.abs(x+3)%4],mid+x,h-3,mid+x,h+b);
          dot(mid+x,h+b,'o');
        }else{
          line('klmnouv'[Math.max(0,Math.min(6,p))],mid+x,h-1,mid+x,h);
        }
     }
   }
   // 身ごろ、リボン、ガラスのボタン。
   bone('vunmlk',X,Y,Hx,Hy-1,R(4+2*morph),4);
   bone('nouomlk',X,Y+1,Hx,Hy-2,R(3+2*morph),3);
   line('k',Hx-5,Hy,Hx+5,Hy);line('n',Hx-4,Hy-1,Hx+4,Hy-1);
   for(let n=0;n<2;n++){
      let d=.39+n*.29;
      const x=R(lerp(X-2+rear*2,Hx-2+rear*2,d)),y=R(lerp(Y,Hy,d));
      dot(x+1,y+1,'k');dot(x,y,'w');
   }
   const nx=R(lerp(X,cx,.45)),ny=R(lerp(Y,cy,.4)+2);
   bone('GFECBA',X,Y+1,nx,ny,3,2);
   bone('FDCCBA',nx,ny,cx,cy,2,2);
   path('r',[nx-2,ny,nx,ny+1,nx+1,ny+2]);
   path('w',[X-5,Y-1,X-3,Y+2,X+1,Y+2,X+4,Y-2]);
   arm(1);
   // おかっぱの髪。頭とあごを別々に描く。首が外れる瞬間だけ目線を水平にする。
   const gaze=turn&&v>.52||change&&v<.46;
   const wind=running?3+R(1.5*S(a*2-.8)):search?R(-2*lean):0;
   const tilt=R((1-rear)*(running?1+S(a):waiting?2+pulse:search?1+2*lean:5*shock));
   const pattern=[
     '.......#######.......',
     '.....##gghhggg##.....',
     '....#hggggggfffg#....',
     '...#hggfgffgffdfg#...',
     '..#ggfgffgffddfdgg#..',
     '..#gffgfdfdffddffg#..',
     '.#fgffffddddddddfgf#.',
     '.#ghghgfgfggfgffghf#.',
     '.#gfgfggfdfgfdfffgf#.',
     '#fgffdfdddddffdfffdf#',
     '#fgdddfddddbdddfffdg#',
     '#fgddd#######dddfddg#',
     '#dfdd#.......#ddfdfg#',
     '#fgdd#.......#ddfdfg#',
     '#dfbd#.......#dbfdfg#',
     '#dfbd#.......#dbfdfg#',
     '#dfbd#.......#dbfdfg#',
     '#dfbd#.......#dbfdfg#',
     '.#fbb#.......#bbfdf#.',
     '.#fbb#.......#bbfdg#.',
     '..#db#.......#dbbf#..',
     '...##.........####...'
   ];
   const head=(x,y,k)=>{
     const px=cx+x+R(tilt*y/13),py=cy+y-R(tilt*x/8);
     if(tilt>1)dot(px+1,py,k);dot(px,py,k)
   };
   for(let j=0;j<pattern.length;j++){
     let l=pattern[j];
     for(let h=0;h<l.length;h++)if(l[h]!=='.'){
        const x=h-10+R(wind*ease(j,10,23)),y=j-12;
        head(x,y,'#');head(x+1,y,'#');head(x,y+1,'#')
     }
   }
   for(let j=0;j<pattern.length;j++){
     let l=pattern[j];
     for(let h=0;h<l.length;h++)if(l[h]!=='.')head(h-10+R(wind*ease(j,10,23)),j-12,l[h])
   }
   const eyes=gaze?[
    '.CBBBAAAABBBC.',
    'DCAqpABBApqBAD',
    'DBq##pBp###qBD',
    'DA#H##A##H##AD',
    'ECqqpBDCApqqBE',
    'FErqDEEDDCrrDF',
    '.FEqDEBBEDrqE.',
    '.FDrCBqBDEqCF.',
    '..Drp###pprC..'
   ]:[
    '.CBBBAAAABBC..',
    'DBqpAABBApqBAD',
    'CA##pBp###qqBD',
    'B#H##A#HH##qAD',
    'DBqqBECp#qpqBE',
    'ECrCDEEDrqCDEF',
    'FEqCEBBEqrsDE.',
    '.EDqCBDErqCF..',
    '.Aqq###pqCC...'
   ];
   for(let b=0;b<eyes.length;b++){
      const l=eyes[b];
      for(let i=0;i<l.length;i++)if(l[i]!=='.')head(i-(gaze?7:9),b-4,l[i]);
   }
   const stare=turn?1:change?ease(v,.25,.7):search?lean:running?.64+.21*C(2*a+.1):.47+.23*pulse;
   const open=R(2+8*stare);
   for(let r=0;r<open;r++){
      const side=R((gaze?5:4)*Math.sqrt(Math.max(0,1-(r/open)**2)));
      const x=gaze?0:-4;
      for(let i=-side;i<=side;i++){
         const h=i===-side?'E':i===side?'C':Math.abs(i)===side-1?r%2?'r':'q':r===open-1?'q':r===0&&i%3&&Math.abs(i)<3?'D':r>=open-3?'p':'#';
         head(x+i,r+4,h);
      }
   }
   head(gaze?0:-4,open+4,'D');head(gaze?1:-3,open+4,'C');
   if(morph>.3){
     const b=R(4+5*S(a*2+.61));
     const x=cx-(gaze?4:7)+tilt;
     line('q',x,cy+5,x+1,cy+12+b);dot(x,cy+5,'t');dot(x+1,cy+13+b,'r');
     if(running)dot(x+3,cy+15+b,'s')
   }
   for(let i=-7;i<=7;i+=2){
     let x=i+(gaze?0:-2),l=R(1+C(i*4)*1.7);
     if(i===-3)l=3;
     for(let k=0;k<l;k++)head(x,-5+k,k?'b':'d');
   }
   return image
 }
 function paint(g,x,y,j,mode,face){
   const id=g.canvas.ownerDocument||g.canvas.constructor;
   let buf=sheets.get(id);
   if(!buf){
     const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(cols*W,9*H);
     c.width=cols*W;c.height=9*H;
     sheets.set(id,buf={c,g:c.getContext('2d'),ready:[]})
   }
   const key=[0,32,50,75,83][mode]+j,u=key%cols*W,v=Math.floor(key/cols)*H;
   if(!buf.ready[key]){
      buf.g.putImageData(make(buf.g,mode,j),u,v);buf.ready[key]=true
   }
   g.save();g.translate(R(x),R(y));if(face>0)g.scale(-1,1);
   g.drawImage(buf.c,u,v,W,H,-ox,-oy,W,H);
   g.restore()
 }
 function girl(g,img,x,y,d,step,fade){
    g.save();g.globalAlpha*=fade;
    g.fillStyle='#0d061995';g.fillRect(x-8,y-2,16,3);
    g.drawImage(img.sana,step*32,d*32,32,32,x-16,y-31,32,32);g.restore()
 }
 function run(g,x,y,distance,time,face=-1){
    paint(g,x,y,Math.floor(((distance%80+80)%80)/2.5),0,face)
 }
 function rise(g,img,s,t){
    const f=s.fx,press=f.kind==='press',u=press?0:f.u;
    const k=press?ease(f.u,.442,.635):1;
    const west=press?ease(f.u,.625,.848):1;
    if(press&&f.u<.4)return;
    const xx=R(790-2*k-51*west),yy=R(94+41*k+3*west);
    if(u<.162){
       const side=k===1&&u<.076;
       girl(g,img,xx,yy,side?1:0,west===1?1:[0,1,2,1][Math.floor((k*41+west*51)/7)%4],press?ease(f.u,.44,.52):1);
       if(u>.095){
          for(let k of [-1,1]){
             g.fillStyle='#573035';g.fillRect(xx+3*k-1,yy-20,3,3);
             g.fillStyle='#130d18';g.fillRect(xx+3*k-1,yy-20,3,2);
             g.fillStyle='#fffceb';g.fillRect(xx+3*k-1,yy-19,1,1);
             g.fillStyle='#b32731';g.fillRect(xx+3*k,yy-18,1,1+R((k<0?63:32)*(u-.095)));
          }
       }
    }else if(u<.405){
       paint(g,xx-25,yy,R(ease(u,.162,.393)*16),4,-1)
    }else{
       const k=clamp((u-.405)/.595),slide=k*(1.55-.55*k),dx=144*slide;
       run(g,712-dx,yy+10*ease(k,0,.35),dx+50,t)
    }
 }
 return {rise,run,
   stand(g,x,y,time,face=-1,hide=false){
     paint(g,x,y,hide?R(clamp(time/2.12)*24):Math.floor(((time%2.4+2.4)%2.4)/2.4*18),hide?2:1,face)
   },
   turn(g,cx,y,u){
     const k=ease(u,0,.29)-ease(u,.71,1);
     paint(g,cx+(u>.5?1:-1)*(24+R(3*k)),y,R(k*7),3,u>.5?1:-1)
   }
 }
})();
