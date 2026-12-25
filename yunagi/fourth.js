'use strict';
// 四階の記憶。序章で立ち止まったベンチの先を、窓に残った側から見る。
// t はこのカットの冒頭からの秒数。ロードや再生中断の後にも同じ絵を返す。
const MORNING_LENGTH=12.29;
const morning26=(()=>{
  const W=416,H=312,cache=new WeakMap();
  const round=Math.round,sin=Math.sin,cos=Math.cos;
  function at(t,a,b){return Math.max(0,Math.min(1,(t-a)/(b-a)))}
  function ease(t,a,b){let k=at(t,a,b);return k*k*(3-2*k)}
  function paper(g){
    function d(c,x,y,w=1,h=1){
      g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
    }
    function line(c,points,w=1){
      const a=(w-1)>>1;
      for(let j=2;j<points.length;j+=2){
        let x=points[j-2],y=points[j-1],u=points[j]-x,v=points[j+1]-y;
        let n=Math.ceil(Math.max(1,Math.abs(u),Math.abs(v)));
        for(let i=0;i<=n;i++)d(c,x+u*i/n-a,y+v*i/n-a,w,w)
      }
    }
    function p(c,points){
      let low=H+1,hi=-H;
      for(let i=1;i<points.length;i+=2){low=Math.min(low,points[i]);hi=Math.max(hi,points[i])}
      const xs=[];
      for(let y=low;y<hi;y++){
        xs.length=0;
        for(let i=0,j=points.length-2;i<points.length;i+=2){
          const a=points[j+1],b=points[i+1];
          if((a<=y&&b>y)||(b<=y&&a>y))xs.push(round(points[j]+(y-a)*(points[i]-points[j])/(b-a)));
          j=i
        }
        xs.sort((a,b)=>a-b);for(let i=1;i<xs.length;i+=2)d(c,xs[i-1],y,xs[i]-xs[i-1])
      }
    }
    return {d,p,line}
  }
  function windowFrame(g){
    const {d,p,line}=paper(g);
    // 内側の部屋は青暗い。古いガラスの欠けと反射を外の風景にだけ重ねる。
    d('#14253628',0,0,W,H);
    let shade=g.createRadialGradient(207,143,65,207,155,201);
    shade.addColorStop(0,'#1d1e3200');shade.addColorStop(.56,'#12152954');shade.addColorStop(1,'#0a0a19cd');
    d(shade,0,0,W,H);
    p('#c6d0d30b',[79,265,245,0,270,0,114,265]);
    p('#ebf6e20b',[114,278,290,0,293,0,119,278]);
    p('#fffadc0d',[178,268,349,0,365,0,246,268]);
    const frost=g.createLinearGradient(0,0,0,255);
    frost.addColorStop(0,'#859db344');frost.addColorStop(.51,'#344b6000');frost.addColorStop(.93,'#344b6016');frost.addColorStop(1,'#8992a277');
    d(frost,0,0,W,258);
    for(let i=0;i<1300;i++){
      const x=(i*213)%416,y=round(134+122*sin(i*31.257));
      if(x>124&&x<294&&y>48&&y<236)continue;
      d(i%5?'#e3dcca17':'#1118342e',x,y,1,i%13?1:3)
    }
    // 中央一枚の左右に細い袖窓。
    for(const x of [18,91,316,388]){
      d('#11132760',x-6,0,22,262);
      d('#d1c09576',x-1,0,1,262);
      d('#0c0e17',x,0,11,262);
      d('#343043',x+1,0,1,262);d('#1b1722',x+2,0,3,262);
      d('#200f14',x+6,0,3,262);d('#72645e',x+9,0,1,262);d('#1a1821',x+10,0,1,262);
      for(let n=0;n<32;n++)d('#08041180',x+1+n*7%9,n*91%253,1,n%11+4)
    }
    d('#0c0c17',0,0,W,26);d('#2e2733',0,22,W,2);
    d('#121020ce',0,26,W,3);d('#bea7766b',0,29,W,1);
    d('#19142c6a',0,30,W,3);
    d('#06060e',0,260,W,52);d('#161828',0,254,W,10);d('#858088',0,254,W,1);d('#433c45',0,256,W,1);
    d('#090a12',0,260,W,4);d('#443f49',0,264,W,1);d('#1c1c2b',0,265,W,6);
    d('#323142',0,271,W,2);d('#0b0c17',0,273,W,5);
    for(let n=0;n<150;n++)d(n%3?'#0a081041':'#6d626d2e',n*183%416,255+n*53%17,n%21+3);
    // 光を通さないカーテンの折り目。房の先は重力に沿わせる。
    for(let i=0;i<2;i++){
      g.save();if(i){g.translate(W,0);g.scale(-1,1)}
      p('#060710',[0,0,143,0,121,42,104,93,79,152,43,213,40,239,72,312,0,312]);
      p('#16111e',[0,0,139,0,121,36,95,102,80,137,48,193,34,227,64,312,0,312]);
      for(let j=0;j<6;j++){
        let x=131-18*j,u=38-6*j;
        p(j%2?'#201824':'#1b1420',[x-10,0,x+2,0,x-13,64,u,232,u+16,312,u-6,312,u-6,208,x-33,70]);
        line('#070812',[x,0,x-14,63,u,228,u+14,310],5);
        line('#3c2d3a',[x-5,0,x-21,76,u-1,209,u+8,312])
      }
      line('#594253',[139,0,119,42,102,94,77,152,41,213,39,238,69,308]);
      line('#33283a',[132,0,111,52,96,95,69,155,34,215,32,237,62,308],2);
      line('#332529',[0,224,23,225,42,227,47,226],8);
      line('#806242',[0,222,23,223,42,225,47,224]);
      line('#534037',[1,226,36,229,43,229,48,226],2);
      line('#28202b',[42,226,51,232,56,245,56,269],3);
      line('#7b5b3b',[43,226,50,232,55,246,55,270]);
      d('#221d22',52,260,8,8);d('#7f6144',53,261,6);d('#4d3b33',53,263,6,2);
      for(let j=0;j<6;j++)line(j%2?'#8a6440':'#43333a',[53+j,268,50+j*2,283+j%3]);
      g.restore()
    }
    const edges=g.createRadialGradient(206,153,121,206,147,250);
    edges.addColorStop(0,'#06051400');edges.addColorStop(.6,'#03030d3f');edges.addColorStop(1,'#030209ef');
    d(edges,0,0,W,H)
  }
  // 曇りは窓ガラスの座標系で描き、庭と同じ寄り・振動を最後に一度だけ掛ける。
  // 一画ごとに、指を置く時刻、離す時刻、幅、三次曲線、筆圧の順。
  function write44(stroke){
    // こ
    stroke(6.57,6.715,1.13,[158.8,162.5, 161.5,163.4,167.6,161.7,173.5,162.6, 174.0,162.8,174.1,163.2,173.3,163.8, 172.7,164.1,171.9,164.7,171.3,165.2],[.83,1.11,1.09,1,.48])
    stroke(6.761,6.948,1.25,[157.6,174.1, 155.05,177.9,156.8,180.8,161.4,181.35, 167.7,182.1,172.6,180.6,176.7,180.05],[.65,.97,1.04,1.18,1.18,1.1,.72])
    // れ。縦の線を残し、二画目は少し先まで降りてから戻す。
    stroke(7.000,7.122,1.12,[192.5,155.9, 193.0,160.5,190.0,172.8,191.3,182.3],[.78,1.11,.91,1.01,1.10,.65])
    stroke(7.145,7.438,1.12,[184.5,165.9, 187.7,165.55,192.6,162.5,195.3,162.5,
      196.85,162.5,187.3,173.6,184.65,177.5,
      191.5,169.65,201.1,160.1,206.05,160.6,
      212.1,161.2,204.1,176.3,208.0,178.3,
      209.9,179.3,213.55,177.0,215.44,174.45],[.79,1.02,.64,.62,.92,.84,1,1.06,1.18,.97,.52])
    // で。濁点を書ききった直後、窓が鳴る。
    stroke(7.478,7.728,1.24,[224.8,163.7, 229.3,163.3,240.3,159.7,248.95,158.7,
      241.5,160.6,234.7,167.1,235.35,173.0,
      235.92,178.35,240.25,180.75,246.08,181.23],[.81,1.09,1.11,.93,.68,.85,.94,1.1,1.2,1.13,.74])
    stroke(7.759,7.822,.95,[246.1,165.85,246.8,166.4,248.6,168.25,249.33,169.54],[.76,1.04,1.11,.84])
    stroke(7.856,7.908,.92,[251.1,163.2,252.35,164.04,253.7,165.05,254.4,166.37],[.76,1.11,1.03,.82])
    // さ
    stroke(8.388,8.556,1.14,[139.4,202.75, 145.15,203.65,156.42,200.92,162.44,198.30],[.87,1.07,1.15,1,.66])
    stroke(8.614,8.787,1.18,[149.28,193.9, 149.99,196.99,155.1,205.19,158.64,208.97,
      159.54,209.99,159.2,210.14,158.02,209.9, 156.02,209.54,154.39,209.16,152.83,209.19],[.8,1.11,1.02,.95,.8,.51])
    stroke(8.837,8.996,1.19,[144.53,210.67, 141.6,212.63,141.79,216.21,144.84,218.01,
      147.8,219.81,152.21,220.15,156.35,219.93],[.64,.88,.97,1.10,1.13,1.18,.82])
    // ん
    stroke(9.077,9.459,1.21,[183.93,195.16,181.78,199.4,174.96,211.45,171.56,220.43,
      173.86,215.22,178.1,208.96,182.62,208.86, 187.84,208.72,183.24,218.11,188.72,219.39,
      193.06,220.42,197.37,215.48,199.08,212.67],[.72,1.06,1.12,1.13,1.01,.64,.79,.94,.99,1.15,1.08,.98,.78])
    // に
    stroke(9.51,9.71,1.14,[212.21,195.25, 210.8,201.56,208.35,212.9,210.88,218.44,
      211.51,216.48,212.8,214.18,213.82,212.47],[.79,1.12,.97,1.08,.92,.56])
    stroke(9.76,9.889,1.09,[221.22,200.81, 223.78,199.13,230.16,198.97,233.72,198.56],[.72,1.06,1.13,1.06,.67])
    stroke(9.937,10.084,1.19,[221.44,210.42, 220.26,214.38,222.7,216.89,228.22,216.60,
      231.23,216.5,233.17,215.87,235.43,215.56],[.7,1,1.09,1.16,1.07,.76])
    // ん。一度止まった指が右上へ抜ける。
    stroke(10.165,10.676,1.20,[258.63,192.04, 256.65,196.48,248.35,209.34,245.83,218.24,
      247.52,213.35,253.93,204.7,257.06,205.84,
      260.97,207.08,257.05,219.34,262.8,219.36,
      267.92,219.48,272.26,211.74,274.90,206.84],[.73,1.13,1.18,1.04,.98,.83,.74,.85,.93,1.10,1.12,1.22,.99,.58],true)
  }
  function condensation44(create){
    const X=102,Y=124,w=214*3,h=131*3,N=w*h,clone=create(w,h),b=clone.getContext('2d');
    const {rand}=WindowArt.pen(b),sat=x=>x<0?0:x>1?1:x;
    // 二つの面を重ねる。ガラスの縁と庭は従来のドット数のまま。
    const img=b.createImageData(w,h),rgba=img.data;
    const time=new Float32Array(N),mass=new Uint8Array(N),front=new Float32Array(N).fill(30);
    const level=new Uint8Array(N),rim=new Uint8Array(N),delta=new Uint8Array(N);
    const grain=new Float32Array(256*256);
    for(let i=0;i<grain.length;i++)grain[i]=rand()-.5;
    function n(x,y){
      const x0=x|0,y0=y|0;
      let a=x-x0,c=y-y0;a=a*a*(3-2*a);c=c*c*(3-2*c);
      const ix=x0&255,xx=(x0+1)&255,iy=(y0&255)*256,yy=((y0+1)&255)*256;
      return (1-c)*((1-a)*grain[iy+ix]+a*grain[iy+xx])+c*((1-a)*grain[yy+ix]+a*grain[yy+xx])
    }
    function fog(start,end){
      for(let j=start;j<end;j++){
        const y=j/3+Y;
        for(let i=0,k=j*w;i<w;i++,k++){
          const x=i/3+X;
          const p=n(x*.049,y*.049),q=n(x*.103,y*.103),hi=n(x*.38,y*.38);
          const cloud=p+.59*q+.28*n(x*.217,y*.217)+.12*hi;
          const dust=(rand()-.5)*.8+.5*hi;
          const u=(x-204)/85,v=(y-187+.047*(x-209))/43;
          const l=(x-213)/103,m=(y-211-.023*(x-210))/39;
          const a=sat(1.25-(u*u+v*v)*.77),c=sat(1.24-(l*l+m*m)*.81);
          const edge=ease(i,0,75)*ease(w-i,0,75)*ease(y+cloud*3,136,158)*ease(256-y,0,20);
          const mist=(a+c-a*c)*edge;
          const z=sat(.87*mist+.148*cloud+.065*dust);
          const density=mist*(.32+.56*z)+.22*cloud*mist*(1.18-mist);
          const alpha=sat(.041+.31*edge*(.7+cloud)*.44+.82*density)*edge;
          const luma=151+cloud*15+dust*24+12*(1+v*.5);
          level[k]=luma;mass[k]=round(255*alpha);
          time[k]=5.98+.000052*(x-170)*(x-170)+.000102*(y-174)*(y-174)+.26*(1-mist)+cloud*.18+.07*dust;
          const j4=k*4;
          rgba[j4]=luma-13;rgba[j4+1]=luma+4;rgba[j4+2]=luma+10
        }
      }
    }
    // 指の腹が通過した時刻と、そこに残った水の量を画素ごとに記録する。
    // 画の長さで速度を決める。二度通る点でも最初の接触を残す。
    const stamps=[];
    function stroke(a,z,r,p,force,last=false){
      let arc=0,points=[],px=p[0],py=p[1],phase=rand()*14;
      for(let j=0;j+7<p.length;j+=6){
        for(let v=0;v<=82;v++){
          const f=v/82,q=1-f,u=q*q*q,b=3*q*q*f,c=3*q*f*f,d=f*f*f;
          const x=u*p[j]+b*p[j+2]+c*p[j+4]+d*p[j+6],y=u*p[j+1]+b*p[j+3]+c*p[j+5]+d*p[j+7];
          arc+=Math.hypot(x-px,y-py);px=x;py=y;points.push([x,y,arc])
        }
      }
      let previous=-100;
      for(const [x,y,len] of points){
        if(len-previous<.157&&len<arc)continue;
        previous=len;
        const f=len/arc,v=f*(force.length-1),lo=Math.min(v|0,force.length-2);
        const pressure=force[lo]+(force[lo+1]-force[lo])*ease(v,lo,lo+1);
        const dx=(x-X)*3+.32*sin(.57*len+phase)+.18*sin(len*1.19);
        const dy=(y-Y)*3+.24*sin(len*.72+phase)+.16*cos(len*1.64);
        const wide=3*r*pressure*(1+.028*cos(1.25*len+phase)+.023*sin(2.1*len));
        const k=f+.041*sin(6.28318*f);
        const stamp=a+(z-a)*(last?.82*k+.18*ease(f,.78,.813):k);
        for(let py=round(dy)-8;py<=round(dy)+8;py++)for(let px=round(dx)-8;px<=round(dx)+8;px++){
          const i=py*w+px,u=px-dx,v=py-dy,dist=Math.sqrt(u*u+v*v*.94);
          const m=wide-dist+.44+.47*grain[i&65535];
          if(m>0)delta[i]=Math.max(delta[i],round(255*sat(m)));
          if(m>-2.2){
            rim[i]=Math.max(rim[i],round(255*sat((m+2.2)*.5)));
            front[i]=Math.min(front[i],stamp)
          }
        }
      }
    }
    function water(){
      write44(stroke);
      for(let i=0;i<N;i++){
        if(!rim[i])continue;
        const amount=delta[i]/255,rough=grain[i&65535];
        const slope=(delta[i-w]+.5*delta[i-w-1]-delta[i+w]-.5*delta[i+w+1])/382;
        const roll=(delta[i+1]-delta[i-1])/255;
        const light=81*slope-31*roll+19*(1-amount)*rim[i]/255+rough*24;
        const value=level[i]+light;
        const alpha=mass[i]/255,shadow=.29*amount+.045*rough;
        const edge=1-Math.abs(2*amount-1);
        const a=alpha*(1-amount)+.035*edge,o=a+shadow;
        stamps.push([i,front[i],o?((value-13)*a+5*shadow)/o:0,o?((value+4)*a+13*shadow)/o:0,
                    o?((value+10)*a+21*shadow)/o:0,round(o*255)])
      }
    }
    const drops=[];
    function beads(){
      for(let i=0;i<785;i++){
        const x=round(6+rand()*(w-12)),y=round(6+rand()*(h-12)),k=y*w+x;
        if(!rim[k]&&mass[k]>37&&mass[k]>rand()*200)drops.push([x,y,rand()**4*2+.44,time[k]+.47,.4+rand()*.4])
      }
    }
    function bead(g,x,y,r,opacity){
       g.globalAlpha=opacity;
       g.fillStyle='#26383e8a';g.beginPath();g.ellipse(x,y,r,.99*r,0,0,6.29);g.fill();
       g.fillStyle='#e3f6ff9e';g.beginPath();g.ellipse(x+.17*r,y+.67*r,r*.66,r*.31,-.35,0,6.29);g.fill();
       g.fillStyle='#e5fdffcc';g.fillRect(x-r*.6,y-r*.7,Math.max(.55,r*.42),Math.max(.6,r*.46))
    }
    const speck=create(w,h),sh=speck.getContext('2d');
    let stage=0,prior=-1;
    return (ctx,t,dx,dy,dw,dh)=>{
      // 画面に息がかかる前の数秒で、曇りと筆跡の下地を少しずつ用意する。
      const need=t<1?0:t<5.75?Math.ceil((t-1)/4.75*18):18;
      while(stage<need){
         if(stage<16)fog((stage*h/16)|0,((stage+1)*h/16)|0);
         else if(stage===16)water();
         else {beads();for(const [x,y,r,,alpha] of drops)bead(sh,x,y,r,alpha)}
         stage++
      }
      if(t<5.79)return;
      const u=Math.min(10.76,t);
      if(u!==prior){
        if(u<8.82||prior<8.82){
          for(let i=0,j=3;i<N;i++,j+=4){
             const f=sat((u-time[i])/.62);
             rgba[j]=mass[i]*f*f*(3-2*f)
          }
        }
        for(const [i,clock,r,g,b,a] of stamps){
          if((u<clock&&prior<clock)||(u>=clock+.024&&prior>=clock+.024&&prior>=8.82))continue;
          const k=i*4,v=ease(u,clock,clock+.024),base=level[i];
          rgba[k]=base-13+(r-base+13)*v;rgba[k+1]=base+4+(g-base-4)*v;
          rgba[k+2]=base+10+(b-base-10)*v;
          rgba[k+3]=(mass[i]+(a-mass[i])*v)*ease(u,time[i],time[i]+.62)
        }
        b.putImageData(img,0,0);prior=u
      }
      ctx.save();
      ctx.translate(3*dx,3*dy);ctx.scale(dw/W,dh/H);
      ctx.translate(X*3,Y*3);ctx.imageSmoothingEnabled=true;
      const opacity=1-ease(t,MORNING_LENGTH-.32,MORNING_LENGTH);
      ctx.globalAlpha=opacity;ctx.drawImage(clone,0,0);
      ctx.globalAlpha=opacity*ease(t,6.52,7.81);ctx.drawImage(speck,0,0);
      // 指を離すと、小さな水が縁に集まる。重みで落ちるのは最後の一滴。
      for(const [vx,vy,a,r] of [[162.6,182.45,6.99,1.66],[190.95,182.7,7.25,1.54],[244.98,182.43,7.96,1.78],[148.8,220.67,9.07,1.46],[189.4,220.65,9.51,1.88],[226.2,217.9,10.19,1.37]]){
         if(t>a)bead(ctx,(vx-X)*3,(vy-Y)*3,r*ease(t,a,a+.71),.87*opacity)
      }
      if(t>10.65){
        const f=at(t,10.65,11.89),x=(262.9-X)*3,y=(219.3-Y)*3;
        const amount=ease(t,10.65,11.01),len=1+45*Math.pow(at(t,10.98,11.89),1.64);
        ctx.globalAlpha=opacity*amount;
        ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-1,y+len*.22,x+2.2,y+len*.62,x+.9,y+len);
        ctx.lineWidth=1.74;ctx.strokeStyle='#1c34479b';ctx.stroke();
        ctx.translate(.90,.5);ctx.lineWidth=.67;ctx.strokeStyle='#d6ecef9a';ctx.stroke();
        bead(ctx,x,y+len,1+2.0*amount+.55*f,opacity*amount)
      }
      ctx.restore()
    }
  }
  function init(ctx,images){
    function create(w,h){
      if(typeof document==='undefined')return new ctx.canvas.constructor(w,h);
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas
    }
    const canvas=create(W,H),g=canvas.getContext('2d');
    const paint=Field.painter(canvas,{...images},create);
    const surround=create(W,H);windowFrame(surround.getContext('2d'));
    const light=g.createRadialGradient(176,56,12,168,48,181);
    light.addColorStop(0,'#fff1a53b');light.addColorStop(1,'#ffe8b100');
    const mist=condensation44(create);
    const frame=create(W,H),view=frame.getContext('2d');
    view.imageSmoothingEnabled=g.imageSmoothingEnabled=false;
    const chill=g.createLinearGradient(0,0,0,265);
    chill.addColorStop(0,'#0706209c');chill.addColorStop(.45,'#0e153339');
    chill.addColorStop(.78,'#081726aa');chill.addColorStop(1,'#0d1122b0');
    const falloff=g.createRadialGradient(207,132,28,207,132,166);
    falloff.addColorStop(0,'#06071c00');falloff.addColorStop(.62,'#0b102733');falloff.addColorStop(1,'#060414bf');
    return (target,t)=>{
      // 朝のベンチの前。明莉に少し遅れて照も歩き出す。
      const walk=at(t,0,3.1),y=912-140*walk;
      const call=ease(t,4.26,5),run=at(t,4.38,6.57);
      const b=y+34-23*call,ny=976-152*run;
      // 窓が鳴ったところで姉弟の歩みが止まる。振り返るのは紗名だけ。
      const aStep=at(t,7.43,8.00)*10,bStep=at(t,7.73,8.13)*7;
      const kids=[
        {id:0,x:Field.path(y-aStep)-18*call,y:y-aStep,dir:t<3.1||t>7.32?'up':'down',go:t<3.1||call>0&&call<1||(aStep>0&&t<8.00),distance:140*walk+18*call+aStep},
        {id:1,x:Field.path(b-bStep)+18*call,y:b-bStep,dir:t<4.15||t>7.64?'up':'down',go:t<3.1||call>0&&call<1||(bStep>0&&t<8.13),distance:140*walk+31*call+8+bStep}
      ];
      // 足元を動かさず、窓の音に一人だけ振り返る。
      if(run>0)kids.push({id:2,x:Field.path(ny),y:ny,dir:t<8.08?'up':t<8.21?'left':'down',go:run<1,distance:152*run});
      const drift=ease(t,0,6.42),lean=ease(t,6.23,7.89);
      paint({kids,cam:{x:276+18*drift-11*lean,y:846-25*drift+19*lean},birds:[-3,null],title:false,door:0,prologueOnly:true},t);
      g.fillStyle=light;g.fillRect(0,0,W,H);
      const cool=ease(t,7.94,9.64);
      if(cool>0){
         g.globalAlpha=cool;
         g.fillStyle=chill;g.fillRect(0,0,W,H);
         g.fillStyle=falloff;g.fillRect(0,0,W,H);
         g.globalAlpha=1
      }
      g.drawImage(surround,0,0);

      // 内側の埃。窓をたたく瞬間は、窓全体が一度だけ小さくきしむ。
      for(let i=0;i<27;i++){
        g.fillStyle='rgba(234,219,176,'+(.21+.18*cos(t*1.6+12*i))+')';
        g.fillRect(round((i*173+13+6*t)%416),round((i*97+2.5*t+6*sin(i+t))%312),1,1)
      }
      let dx=0,dy=0,dw=W,dh=H;
      if(t>7.91){
        const j=t-7.92;
        const kick=j<0?0:round(2.4*cos(51*j)*Math.exp(-j*16));
        const z=1+.14*ease(t,7.91,11.4);
        const x=round(204*(1-z)),v=round(145*(1-z));
        view.drawImage(canvas,0,0);
        g.fillStyle='#04040b';g.fillRect(0,0,W,H);
        dx=x+kick;dy=v-kick;dw=round(W*z);dh=round(H*z);
        g.drawImage(frame,dx,dy,dw,dh)
      }
      if(t>MORNING_LENGTH-.32){
        g.globalAlpha=ease(t,MORNING_LENGTH-.32,MORNING_LENGTH);
        g.fillStyle='#050408';g.fillRect(0,0,W,H);g.globalAlpha=1
      }
      target.drawImage(canvas,0,0,1248,936);
      mist(target,t,dx,dy,dw,dh)
    }
  }

  return function morning26(ctx,images,s,t){
    if(!cache.has(images))cache.set(images,init(ctx,images));
    ctx.save();ctx.imageSmoothingEnabled=false;
    cache.get(images)(ctx,Math.min(MORNING_LENGTH,Math.max(0,t)));
    ctx.restore()
  }
})();


'use strict';
// ４階。調度品は足元を原点に、壁掛けは下辺を原点に揃える。
const Decor26=(()=>{
 const {tile,pen}=WindowArt;
 const ink='#110e19',coal='#231621',oak='#653431',edgeLight='#b57950',amber='#db9e58',cream='#ffedba',red='#ac2935';
 const sizes={blind26:[66,76],rabbit26:[21,28],sketch32:[46,41],walk32:[66,59],cloth32:[32,25],mitten32:[42,78],bureau26:[83,56],family26:[59,56],blueprint26:[75,62],case26:[67,40],ward26:[59,82],pin26:[37,30],shoe26:[38,26],peephole:[97,85]};
 function draw(g,id,empty){
   const {rand,box,dot,oval,disc,line,edge,fill,gradient,halo,jewel}=pen(g);
   const [w,h]=sizes[id];
   const vert=(y,H,...stops)=>gradient(0,y,0,y+H,stops);
   const lightWood=['#af754b','#643331','#854137','#68352f','#3b2225'];
   function trim(x,y,W,H){
     box(x,y,W,H,ink);
     box(x+1,y+1,W-2,H-2,vert(y,H,...lightWood));
     box(x+1,y+1,W-2,1,edgeLight);
     box(x+1,y+2,1,H-4,'#d092664f');
     for(let j=0;j<W*H/21;j++){
       const a=x+1+rand()*(W-3);
       box(a,y+2+rand()*(H-4),Math.min(x+W-a-1,1+rand()*6),1,j%3?'#210c1939':'#e4844930')
     }
   }
   function knob(x,y){
     disc(x,y+1,2,coal);disc(x,y,1,amber);dot(x,y-1,cream)
   }
   function frame(x,y,W,H){
     trim(x,y,W,H);
     box(x+2,y+2,W-4,H-4,coal);box(x+3,y+3,W-6,H-6,amber);
     box(x+4,y+4,W-8,H-8,ink);
     for(let i of [x+3,x+W-4])for(let j of [y+3,y+H-4]){disc(i,j,2,oak);dot(i,j,cream)}
   }
   function table(y,H){
     for(let x of [4,w-10]){
       trim(x,y+3,6,h-y-3);trim(x-1,h-6,8,5)
     }
     trim(3,y+H-5,w-6,11);
     trim(0,y,w,H);
     box(1,y+H-3,w-2,1,edgeLight);
     box(0,y+H,w,1,'#1c091667');
   }
   if(id==='sketch32'){
        table(6,21);knob(22,29);
        box(4,6,29,17,'#412431');box(4,5,28,17,'#ecce9c');
        for(let i=0;i<3;i++){box(35+i*3,8+i,2,9,['#c04d3e','#4f7596','#ad7633'][i]);dot(35+i*3,7+i,cream)}
        g.save();g.translate(0,2);
        edge([6,16,6,5,17,5,17,16,6,16],'#664942');
        for(const x of [11,24]){
          disc(x,8,2,'#884231');edge([x,10,x-3,15,x+3,15,x,10],'#4d6f85');
          line(x-3,11,x+3,11,'#754640');line(x-1,16,x-1,17,ink);line(x+1,16,x+1,17,ink)
        }
        for(let i=0;i<25;i++)box(6+rand()*9,6+rand()*10,rand()*4,1,'#f1d6a7ab');
        g.restore()
   }
   if(id==='walk32'){
     frame(0,0,w,h);Letters33.portrait(g,empty)
   }
   if(id==='cloth32'){
     for(let x of [3,w-8])trim(x,9,5,h-9);
     trim(1,4,w-2,10);box(3,12,w-6,1,'#a2744e');
     if(id==='cloth32'){
       fill([4,8,9,2,23,4,25,14,21,19,12,17,10,12],'#bcb9ab',coal);
       edge([6,8,10,4,21,6,22,14,20,17,14,16],'#e6dcc0');
       edge([13,8,18,9,19,17],'#786f73');box(14,11,3,2,'#964956');dot(15,10,red)
     }
   }
   if(id==='rabbit26'){
     const cloth='#cea58b',ear='#ac706c';
     for(let i of [-1,1]){
       oval(10+4*i,6,3,6,ink);oval(10+4*i,6,2,5,cloth);oval(10+4*i,6,1,3,ear);
       oval(10+6*i,20,3,3,ink);oval(10+6*i,20,2,2,cloth)
     }
     oval(10,22,6,6,ink);oval(10,21,5,5,cloth);
     for(let i of [4,16]){oval(i,25,4,3,ink);oval(i,24,3,2,cloth);disc(i,25,1,ear)}
     oval(10,12,8,6,ink);oval(10,12,7,5,cloth);oval(10,11,6,4,'#e8c6a0');
     for(let i of [7,13]){box(i,11,1,2,ink);dot(i+1,11,oak)}
     dot(10,14,red);fill([6,17,14,20,14,17,6,20],red);dot(10,18,amber)
   }
   if(id==='bureau26'){
     table(8,22);
     for(let x of [3,57]){
       trim(x,29,23,26);
       for(let j of [30,41]){trim(x+1,j,21,11);knob(x+11,j+4)}
     }
     trim(25,29,33,10);knob(41,33);
     for(let j=0;j<3;j++){
       let x=9+j%2;
       box(x,15-j*4,18,5,ink);box(x+1,16-j*4,16,3,['#53384b','#41464c','#8c393c'][j]);
       for(let i of [3,14])box(x+i,16-j*4,1,3,amber)
     }
     box(32,11,15,12,'#a37e5a');box(33,10,16,12,'#d9b98a');
     for(let i=0;i<4;i++)box(35,12+i*2,5+rand()*6,1,'#885d51');
     box(57,14,8,6,ink);box(59,11,4,3,coal);line(61,15,72,0,ink);
     fill([63,11,65,4,70,0,73,0,71,6,66,10],'#ba9772');line(64,11,72,0,'#71534c');dot(58,15,'#8a7898')
   }
   if(id==='family26'){
     frame(0,0,w,h);
     box(6,6,47,44,vert(5,45,'#312034','#b07855','#462338'));
     halo(29,24,25,'#efbe7566');
     for(const [x,y,m,dress] of [[16,19,0,'#69283d'],[41,17,1,'#242032'],[28,32,2,'#47547a']]){
       const child=m===2,a=child?5:6;
       fill([x-10,49,x-9,y+10,x-4,y+6,x+4,y+6,x+9,y+10,x+10,49],dress,ink);
       fill([x-4,y+7,x+4,y+7,x,y+13],'#f1c494');dot(x,y+14,amber);
       if(!m)oval(x-5,y-5,4,5,coal);
       oval(x,y,a+1,a+2,ink);oval(x,y+1,a-1,a,'#b46c53');oval(x-1,y+1,a-2,a-1,'#df9567');
       for(let i of [-1,1]){
         box(x+2*i,y,1,2,coal);
         if(!m||child)box(x+a*i-1,y-1,2,child?7:6,ink)
       }
       line(x-1,y+4,x+1,y+4,'#954835');
       fill([x-a,y-2,x-3,y-6,x+3,y-5,x+a,y-1,x+2,y-3,x-2,y-2],coal);
       if(child)fill([x-4,y-6,x+4,y-8,x+4,y-4,x-4,y-8],red);
       if(m===1)box(x-1,y+9,3,7,coal)
     }
     for(let k=0;k<260;k++)dot(6+rand()*46,6+rand()*43,k%2?'#240d2535':'#fff6ad1b');
     box(20,51,19,3,oak);box(21,52,17,1,amber)
   }
   if(id==='blueprint26'){
      frame(0,0,w,h);box(5,5,65,52,'#344053');
      const paper='#c3c5b1',red='#da7754';
      for(let i=0;i<10;i++)box(7,8+i*5,60,1,'#788b9733');
      for(let i=0;i<12;i++)box(9+i*5,7,1,49,'#788b9733');
      edge([16,14,57,14,57,47,16,47,16,14],paper);
      edge([21,29,25,23,49,23,53,29,53,37,48,37,48,29,26,29,26,37,21,37,21,29],cream);
      for(let x of [21,52])for(let y of [18,43]){disc(x,y,3,red);disc(x,y,2,'#344053');dot(x,y,cream)}
      line(60,14,60,46,paper);line(57,14,62,14,paper);line(57,46,62,46,paper);
      line(16,51,57,51,paper);box(31,50,10,3,'#374755')
   }
   if(id==='case26'){
     if(!empty){
       trim(0,11,67,28);
       for(let j=0;j<5;j++)box(2+j,7+j,63-j*2,8,'#35202a');
       box(3,8,61,11,vert(8,11,'#995b3b','#503032'));
       box(4,18,59,2,'#2b1520');box(3,20,61,1,'#b87b49');
       for(let x of [9,52]){
          box(x-1,7,7,31,'#2a1621');box(x,8,5,28,'#91603a');
          line(x+1,9,x+1,34,'#d2a463');box(x,18,5,2,'#573432');
          dot(x+2,13,cream);dot(x+2,31,cream)
       }
       box(28,16,11,13,ink);box(29,17,9,11,amber);box(30,18,7,1,cream);
       disc(33,22,2,ink);box(32,23,3,3,ink);return
     }
     trim(1,0,w-2,23);frame(3,1,w-6,20);
     box(7,5,53,12,vert(5,12,'#3c1225','#712734'));
     trim(0,17,w,21);trim(1,31,w-2,9);
     box(4,19,59,10,'#220e1b');box(5,20,57,8,'#481527');
     for(let i of [4,59]){box(i,30,4,9,amber);dot(i+2,33,oak)}
     if(!empty){
       box(18,23,29,4,ink);box(20,22,27,3,amber);box(20,22,26,1,cream);
       for(let x of [23,39]){box(x,20,4,7,oak);box(x,20,3,6,amber);box(x,20,1,6,cream)}
       line(47,24,47,20,amber);disc(47,20,2,amber);dot(46,19,cream)
     }
     knob(33,32)
   }
   if(id==='blind26'||id==='peephole'){
     const cx=w>>1;
     trim(3,5,w-6,h-8);trim(0,0,w,8);
     box(8,10,w-16,h-17,'#150f1c');
     for(let i=0;i<2;i++){
       const x=i?cx+1:9,W=cx-10;
       trim(x,10,W,h-17);box(x+3,13,W-6,h-23,'#251722');
       for(let j=13;j<h-12;j+=5){
         box(x+3,j,W-6,4,vert(j,4,'#673533','#452829','#321c26'));
         if(rand()>.45)box(x+3,j+4,W-6,1,'#96554c63')
       }
       for(let j of [16,h-20]){
         const k=i?x+W-12:x;
         box(k,j,12,3,ink);box(k+2,j+1,7,1,'#906048')
       }
     }
     if(id==='blind26'){
        box(cx-1,10,1,h-17,'#b9744f');box(cx-1,29,1,28,cream);
        halo(cx,37,22,'#ffc26974');knob(cx-4,47);knob(cx+4,47)
     }else{
       frame(17,23,63,42);
       box(22,28,53,32,vert(28,32,'#7e97ae','#f6dda7','#eee39e','#687e46','#274c3a'));
       for(let j=0;j<6;j++)box(25+rand()*29,31+rand()*9,7+rand()*10,1,'#fff7d68c');
       fill([46,48,49,48,56,59,42,59],'#dac48a');
       for(let i=22;i<75;i++){
         if(i<44||i>52)box(i,48-rand()*3,1,6,'#34533e');
         if(i%3===0)box(i,48,1,6,'#262331')
       }
       box(22,50,53,1,'#413544');
       for(let i of [-1,1])for(let j=0;j<40;j++){
         let x=cx+i*(15+rand()*7),y=38+rand()*17;
         disc(x,y,3,rand()<.5?'#284331':'#465a37');disc(x,y-2,2,'#828653')
       }
       box(21,27,55,33,vert(27,33,'#130b21cc','#190a1200','#1a0e2918','#160e24a6'))
     }
     trim(0,h-7,w,7)
   }
   if(id==='ward26'){
     trim(3,4,53,75);trim(0,0,59,7);trim(2,73,55,7);
     box(8,8,43,62,ink);box(11,10,37,59,vert(10,59,'#1d1320','#411f25','#1b1421'));
     for(let x of [4,48]){
       trim(x,7,7,66);trim(x-1,76,9,6)
     }
     box(11,11,37,2,edgeLight);edge([28,11,28,10,31,10,31,13,28,15,28,17,17,22,41,22,30,17],amber);
     fill([19,20,24,19,25,24,33,24,34,19,39,20,37,31,35,35,44,59,36,62,26,61,22,63,15,59,23,35,21,31],vert(19,43,'#7388ab','#c4d3e0','#7794b4','#506e96','#889fba'),ink);
     for(let x of [19,23,29,34,39])line(29+(x-29)*.45,37,x,59,'#465979');
     box(23,34,13,3,'#485e8a');line(23,34,34,34,'#a1bfda');
     for(let j of [26,29,32])dot(29,j,cream);
     edge([20,20,20,25,22,30],cream);edge([17,58,23,61,26,59,36,60,42,58],'#dbe4d9');
     for(let j=0;j<40;j++)dot(23+rand()*12,23+rand()*34,'#fffef821')
   }
   if(id==='pin26'){
     trim(1,1,35,17);box(4,4,29,10,'#301326');
     trim(0,10,37,15);trim(1,21,35,9);
     for(let i of [5,11,17]){
       trim(i,11,6,9);box(i+1,13,4,5,i===5?amber:i===11?'#8e94af':'#6e7949')
     }
     oval(28,16,6,4,'#a62638');
     for(let i of [24,28,32]){line(i,15,i+i-28,7,cream);disc(i+i-28,7,1,'#e16561')}
     knob(18,24)
   }
   if(id==='shoe26'){
     for(let x of [10,27]){
       oval(x,12,7,12,ink);oval(x,11,6,10,'#50313a');oval(x,7,5,6,'#98604c');oval(x,7,4,5,'#1e1321');
       box(x-6,10,13,4,oak);box(x-5,10,11,1,edgeLight);box(x+3,11,3,2,amber);
       oval(x,17,6,5,'#783c3c');oval(x-2,16,3,1,'#bc7956');line(x-4,22,x+4,22,'#c89671')
     }
   }

 }
 function prop(g,images,s,t,o){
   const {id,x,y}=o,spec=sizes[id];
   if(id==='tape35'){TapeDeck35.prop(g,o,s,t);return true}
   if(!spec)return false;
   if(id==='mitten32'){Letters33.coat(g,o,s);return true}
   const [w,h]=spec,empty=id==='walk32'?!!s.dusk.letter33:id==='case26'&&s.dusk.caseOpen&&!(s.fx?.kind==='box26'&&s.fx.u<.4);
   const {oval,halo}=pen(g);
   if(o.solid||o.bh>0||!['blind26','peephole','blueprint26','family26','walk32'].includes(id)){
     oval(x,y-1,w*.5,4,'#09031265');oval(x,y,w*.4,2,'#07020b5e')
   }
   g.drawImage(tile(g,'decor26'+id+(empty?'open':''),w,h,c=>draw(c,id,empty)),x-(w>>1),y-h);

   if(id==='rabbit26'){
      const {line,dot}=pen(g);
      if(!s.dusk.deskKey){
        for(let i=-1;i<=1;i++)line(x+2,y-24+i*2,x+6,y-23+i*2,'#b81425')
      }else{line(x+3,y-26,x+5,y-22,'#5f3543');dot(x+4,y-23,'#271528')}
   }
   if(id==='case26'&&!empty)halo(x,y-17,14,'#fbe0a445');
   return true
 }
 return {prop}
})();



// ４階の窓と柱。
// 一頁が一枚の絵と一場面。開いた回数やページ送りで結末を決めない。
const Fourth26=(()=>{
 const {pen,tile}=WindowArt,{round:R,floor:F,abs,sin,cos,PI}=Math;
 // 黄昏の連窓。庭の暗い奥を同じ高さにそろえる。
 function landscape(g,w,i){
    const {rand,box,dot,line,edge,fill,oval,disc,gradient,halo}=pen(g);
    const vert=(y,h,...colors)=>gradient(0,y,0,y+h,colors);
    const iron='#140f1a',rim='#77463b',bright='#c07b4d';
    box(0,0,w,83,iron);box(4,5,w-8,69,vert(6,67,'#472a4c','#ac4854','#ff9857','#efb15f','#493039'));
    let sx=w*.69;
    halo(sx,46,46,'#ffd068c2');
    if(i===3||w>100)disc(sx,46,8,'#ffe695');
    for(let j=0;j<w*.51;j++)box(4+rand()*(w-10),rand()*26+12,Math.min(rand()*30,w*.22),rand()+.4,rand()>.5?'#ffc4803b':'#48264c40');
    for(let j=0;j<3;j++){
      const c=['#834358','#5e3145','#361e34'][j];
      for(let x=4;x<w-4;x++){
        const a=x+i*75,top=F(42+7*j+sin(a*.066+j*3)*4+3*cos(a*.15+2*j)+rand()*3);
        box(x,top,1,74-top,c)
      }
    }
    let trees=[9,w-20];if(w>100)trees.push(85,156,214,350);
    for(let x of trees){
      const y=39+F(rand()*15);box(x,y,3,23,'#190f20');
      for(let k=0;k<12;k++){
        const a=x+rand()*34-15,b=y-rand()*15;
        line(x+1,y+14,a,b,'#251226');oval(a,b,rand()*9+3,rand()*8+3,'#2f182d');
        for(let j=0;j<42;j++)box(a+(rand()-.5)*18,b+(rand()-.5)*18,2,2,rand()>.6?'#58243786':'#221427bd')
      }
    }

    if(w>100){
      for(let x=12;x<w-7;x+=8){line(x,58,x,72,'#1e1222');disc(x,58,1,'#281221')}
      box(5,61,w-10,2,'#311625')
    }
    for(let x=9;x<w-8;x+=3+rand()*37)line(x,10,Math.min(x+14,w-6),55,'#f5c8c221');
    box(0,1,w,2,'#905342');box(1,3,w-2,4,'#301c24');box(3,6,w-6,1,bright);
    for(let j=0;j<=(w>100?12:2);j++){
      let x=R((w-5)*j/(w>100?12:2));box(x,6,5,69,'#160f1b');box(x+1,6,1,66,'#57303a');box(x+4,6,1,65,'#9d5234')
    }
    for(let y of [22,51]){box(3,y,w-6,3,'#271322');box(3,y,w-6,1,rim)}
    box(0,71,w,9,iron);box(0,72,w,2,rim);box(1,72,w-2,1,bright);box(2,76,w-4,1,'#513036');box(4,79,w-8,1,'#291925')
 }
 function prop(g,img,s,t,o){
    const {id,x,y}=o;
    if(Decor26.prop(g,img,s,t,o))return true;
    if(id==='rail26'||/^glass[A-D]$/.test(id)){
       const w=o.w*2,i=id==='rail26'?4:'ABCD'.indexOf(id.slice(-1));
       g.drawImage(tile(g,'window26'+i,w,83,b=>landscape(b,w,i)),x-o.w,y-83);
       const {box,line,oval,disc}=pen(g);
       if(i===3){box(x+10,y-68,2,52,'#402338');box(x-13,y-68,2,52,'#402338');box(x-11,y-20,20,1,'#efac8e55')}
       return true
    }
    return false
 }
 function over(g,img,s,t,m,cx,cy){
    const {box,halo,edge,fill,line,oval,dot,gradient}=pen(g);
    if(m.key==='lane26'){Past43.panes(g,img,s,t);thirdPane26(g,img,s,t);Attic43.dark(g,img,s,t)}
    if(m.key==='lane26'||m.key==='arch26'){
       for(const o of m.items){
         if(o.id!=='rail26'&&!/^glass[A-D]$/.test(o.id))continue;
         const n=o.id==='rail26'?12:2,a=(o.w*2-10)/n;
         for(let i=0;i<n;i++){
           let x=o.x-o.w+5+i*a;
           fill([x,97,x+a-3,97,x+a-21,167,x-18,167],gradient(x,97,x,167,['#ed674239','#fea7590a']))
         }
         halo(o.x,74,91,'#fb734827')
       }
    }
    if(m.key==='court'&&!s.dusk.rescued&&s.dusk.caseOpen)halo(216,69,30,'#ffc08c56');
    if(m.key==='arch26'){
       // 狭い柱で一瞬だけ視界を遮る。二人が離れたままだと、髪留めが反対側へ移る。
       const a=s.kids[0],b=s.kids[1],d=s.dusk;
       g.save();g.beginPath();g.rect(144,20,411,63);g.clip();
       for(const p of [a,b]){
          if(!p)continue;
          const dir={down:3,up:0,left:1,right:2}[p.dir],col=p.go?[0,1,2,1][F(p.distance/7)%4]:1;
          const stays=p===a&&d.changed&&!d.dawn27;
          const sheet=p===a?(d.changed&&d.dawn27?img.noPin26:img.akari):(d.returned?img.teru:img.bareTeru);
          // 柱から出ても、向こう側の明莉はついて来られない。こちらの子だけが先へ進む。
          const delay=stays?Math.max(0,t-(s.parted32??t-2)):0;
          const X=stays?384+Math.min(13,delay*43):p.x,Y=stays?51:Math.max(38,Math.min(50,47-(p.y-118)*.16));
          g.globalAlpha=stays?.53:.43;
          g.drawImage(sheet||img.akari,(stays?1:col)*32,(stays?0:dir)*32,32,32,R(X)-16,R(Y),32,32);
          if(stays&&delay>.35){
             const y=R(Y+15+sin(Math.min(1.8,delay)*5)*2);
             box(386,y,4,3,'#deaa86');line(387,y-2,387,y,'#f7ce9b');
             dot(389,y-1,'#f1cc95');dot(389,y+3,'#fcdfbf')
          }
       }
       g.restore();
       g.globalAlpha=1;
       for(let x of [162,353,544]){
          const w=x===353?24:10,k='#090811';
          fill([x-w-6,0,x+w+6,0,x+w+6,184,x+w+11,187,x+w+11,204,x-w-10,204,x-w-10,188,x-w-6,184],k);
          box(x-w-3,0,2*w+7,181,gradient(x-w,0,x+w,0,['#170e19','#37212a','#1a111b','#0a0912','#21111b']));
          for(let h of [4,10,16,22,27,31]){
             const X=x-w+R(h*w/18);box(X,0,1,177,'#e5905415');box(X+2,0,2,178,'#07061268')
          }
          for(let y of [8,16,166,173,182,193]){
             let z=w+(y>180?9:6);
             box(x-z,y,z*2+1,7,'#0c0710');box(x-z,y,z*2+1,1,'#643639');box(x-z+2,y+2,z*2-3,2,'#2b1723');
             box(x-z+1,y,3,1,'#945141')
          }
          line(x-w-5,0,x-w-5,182,'#99523d8c');line(x+w+5,0,x+w+5,182,'#e8986226');
          oval(x,204,w+22,3,'#090711b8')
       }
    }
    if(m.key==='watchRoom26'){
       halo(146,71,70,'#e8edbd30');
       if(s.dusk.sawMorning){
          // 視点が部屋に戻っても、曇りの下端に結露の筋だけが残る。
          halo(145,64,10,'#dfeef85a');halo(152,63,9,'#e8f3fe44');
          for(const [x,y,len] of [[140,63,3],[151,62,7],[159,65,3]]){
             line(x,y,x,y+len,'#13212d87');
             dot(x,y+len+1,'#e5f5f9b0')
          }

       }else if(!s.dusk.eastOpen){
          const tap=(t%3.4)/.25;
          if(tap<1)halo(140,67,24,'rgba(235,244,216,'+(.46*sin(tap*PI))+')')
       }
       for(let j=0;j<9;j++)dot(113+((t*4+j*11)%58),103+j*5+R(sin(t+j)*4),'#fbdca651')
    }
    if(m.key==='loft26'&&s.dusk.high43)halo(277,95,57,'#ffba6e51');

 }
 function board(ctx,img,s,t){
    if(s.fx?.kind==='past43')Past43.board(ctx,img,s,t);
    if(s.fx?.kind==='note33')Letters33.board(ctx,s,t);
    if(s.fx?.kind==='offer35')TapeDeck35.still(ctx,s,t);
    if(s.fx?.kind==='film35')FamilyFilm35.paint(ctx,img,s,t);
    if(s.fx?.kind==='morning26')morning26(ctx,img,s,s.fx.u*MORNING_LENGTH)
 }
 return {prop,over,board}
})();



'use strict';
// 額縁の親子。座標は二人の中央、接地している靴の底。
function pair26(g,x,y,walkDistance=0,turn=0,bow=true){
  const R=Math.round,step=walkDistance?Math.sin(walkDistance*.232):0, stride=walkDistance?Math.sin(walkDistance*.297):0;
  const ink='#180f1b',dark='#311a2a',wine='#551d35',red='#802941',coral='#b14b49',gold='#e7aa68',pale='#ffd6a0',skin='#db8a60',shade='#994d45',denim='#394269',blue='#566591',sky='#909fc0';
  g.save();g.translate(R(x)-30,R(y)-60);
  function d(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
  function line(c,u,v,x,y,w=1){
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v)),s=(w-1)>>1;
    for(let i=0;i<=n;i++)d(c,u+(x-u)*i/n-s,v+(y-v)*i/n-s,w,w)
  }
  function poly(c,a){
    let hi=0,lo=62;
    for(let i=1;i<a.length;i+=2){hi=Math.max(hi,a[i]);lo=Math.min(lo,a[i])}
    const xs=[];
    for(let v=lo;v<hi;v++){
      xs.length=0;
      for(let i=0,j=a.length-2;i<a.length;i+=2){
        const y=a[i+1],b=a[j+1];
        if((y<=v&&b>v)||(b<=v&&y>v))xs.push(R(a[i]+(a[j]-a[i])*(v-y)/(b-y)));
        j=i
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)d(c,xs[i],v,xs[i+1]-xs[i]);
    }
  }
  const pal={k:ink,h:'#2b1721',m:'#47242a',s:'#734036',r:red,c:coral,g:gold,e:pale,f:skin,o:shade,u:'#b26a52',a:'#ffe4b9'};
  function tile(x,y,rows){
    rows.forEach((r,v)=>{for(let u=0;u<r.length;u++)if(pal[r[u]])d(pal[r[u]],u+x,v+y)})
  }
  // スカートの内側を交互に踏みかえる。奥の足は半歩前。
  for(const kid of [false,true])for(const z of [1,-1]){
    const b=kid?13:44,a=kid?stride:step;
    const s=R(b+z*(2+a*(kid?3:5)));
    const v=60-(z*a<-.45?1:0),near=z<0;
    line(ink,b+z*2,51,s,v-2,4);
    line(near?'#e1b991':'#996454',b+z*2,51,s,v-2,2);
    d(ink,s-2,v-2,5,3);d(ink,s+3,v-1,3,2);d(near?'#64293a':'#412232',s-1,v-2,3);d(near?shade:dark,s+1,v-1,3)
  }
  const m=R(Math.abs(step)*.7),q=R(Math.abs(stride)*.7);
  g.save();g.translate(0,m);
  // 母の裾と、向こう側の袖
  poly(ink,[45,18,52,21,55,28,54,33,56,40,52,41,48,34]);
  poly(wine,[46,20,51,22,54,28,53,33,55,39,53,39,48,28]);
  const hem=R(step*2);
  poly(ink,[41,14,49,15,49,19,53,22,53,29,51,32,52,36,56,43,59+hem,55,55,57,35,57,28,55,32,50,36,38,38,32,36,23,37,20,41,18]);
  poly(wine,[42,16,48,16,48,20,52,22,52,29,50,32,51,36,55,43,58+hem,54,54,56,35,56,30,54,34,48,39,32,37,21]);
  poly(red,[43,22,51,22,52,28,49,32,50,36,55,47,57+hem,54,52,55,45,39,44,48,39,53,41,36]);
  poly(dark,[32,53,38,40,40,36,38,48,42,43,39,55]);
  poly(coral,[48,37,51,40,55+hem,53,52,53]);
  line(coral,43,43,42,51);line(gold,51,37,57+hem,53);
  d('#af6548',36,54,19);d(red,40,55,12);d(dark,39,32,12,2);d(gold,49,32,2);
  d(shade,43,15,5,6);d(skin,46,18,2,3);
  poly('#ac705b',[39,19,45,20,48,22,49,19,52,22,49,28,46,24]);
  line(pale,41,19,48,23);line(pale,49,21,49,25);d(gold,48,25,2,2);d('#f6e6aa',49,25);
  // 結った髪、耳飾り、横顔
  tile(31,0,[
    '...........kkkkkk',
    '.........kkmssssmkk',
    '.......kkmmssmmmsmsk',
    '...kkkkkmmsmmhhhmmsmk',
    '..kmmmkhhmmmhhhmhhhmk',
    '.kmssmhkhmhhhmmhhmhhsk',
    '.kmhmhkkhhhmmsmhhhehhk',
    '.khmhhkmkhmmhhhmheaek',
    '..khhkhhmmmhhhmhfeeek',
    '..kkkhhmmhhhhhshfuook',
    '.....kkhhhhkofofefkek',
    '......khhhhkffufefkfk',
    '.......kkhhkogfffeefuk',
    '.........khkhufefeeek',
    '..........kkg.oefeouk',
    '............a.oefefk',
    '..............ooook'
  ]);
  d('#532f2a',46,15,1,2);d(shade,47,15,2,2);d(ink,52,11);d('#d57e56',51,11);d(skin,44,14,2,3);
  // 手前の長袖は肘を少し曲げて娘へ。
  poly(ink,[38,20,42,21,44,25,42,29,39,30,36,35,29,40,25,36,32,30,34,27,34,24]);
  poly(wine,[38,21,41,22,43,25,41,28,38,29,35,34,29,39,27,36,33,30,35,27,35,24]);
  poly(red,[38,21,41,22,42,25,41,27,37,28,35,26,36,23]);
  line(coral,39,22,41,24);line(red,35,32,29,37,2);line('#904039',35,27,38,29);
  g.restore();

  g.save();g.translate(0,q);
  // 娘の右袖、丸襟、青いワンピース
  line(ink,15,40,21,39,5);line(blue,15,40,21,39,3);
  poly(ink,[9,33,16,33,17,37,20,40,18,45,22,53,19,55,4,54,8,44,5,40,8,37]);
  poly(denim,[10,35,15,35,18,40,17,45,21,53,7,53,9,44,7,40]);
  poly(blue,[10,38,17,38,16,45,20,52,14,52,13,46,11,51,8,52,11,44]);
  line(sky,16,46,19,52);d('#28304d',10,44,8,2);d(sky,10,44,7);
  line('#e5b28b',8,53,19,53);line(pale,10,37,15,40);d(gold,15,41);
  const ax=7+R(stride*3);
  line(ink,8,40,ax,47,5);line(denim,8,40,ax,47,3);
  d(ink,ax-2,47,5,4);d(skin,ax-1,48,3,2);d(pale,ax-1,47,3);d(blue,7,40,3,4);
  tile(4,22,turn<.5?[
    '......kkkkkk',
    '....kkmmssmmkk',
    '...khmsmmhmmsmk',
    '..khmmhhhhhmmhmk',
    '.khhhhmhhhhhhehk',
    '.khhmmmmhhhheeeek',
    '.khmmmmhhhmmfeeek',
    '.khhmmhhmhheefkek',
    '.khhmhhhfofeefkfk',
    '.khhhhhkfufeeeefe',
    '.khhkhhkhuofeeefk',
    '.kkhkhhhkhooefuk',
    '.khkmhkhhk.koook',
    'kmmhhkhhkk',
    'khhkkmkkk',
    '.kk..k'
  ]:[
    '......kkkkkk',
    '....kkmmssmmkk',
    '...khmsmmhmmsmk',
    '..khmmhhhhhmmhmk',
    '.khhhmhhhmhhhemmk',
    '.khhmhhhhhmhfeehk',
    '.khmhhfeehfeeefhk',
    '.khmhefkeeeefkfhk',
    '.khhhffkeeeefkfhk',
    '.khhhufkeeeefkfhk',
    '.khhhkfeeeeeefkhk',
    '.khhhkfeeeufefkhk',
    'khkmhhkooffookhhk',
    'khkhhhk.koook.hhk',
    '.kkkhk........kk',
    '...kk'
  ]);
  if(bow){
    pal.b='#ed4436';pal.v='#ff9773';
    tile(turn<.5?6:8,22,[
      'krk..krk',
      'kvbkrbvk',
      'krbvbbbk',
      'krkr.kbk',
      '.k....k'
    ])
  }
  g.restore();
  // 白い二つの袖口の間に、重なった指を描く。
  line(ink,20,39+q,27,37+m,4);
  line(shade,21,39+q,27,37+m,2);d(skin,22,39+q,3,2);
  line('#a46e63',26,35+m,29,38+m,2);line(pale,27,35+m,29,37+m);
  d('#ac7b62',20,38+q,2,4);d(pale,20,38+q,2,2);
  d(skin,24,37+m,3,2);d(pale,25,37+m,2);d(gold,24,38+m,2);
  d('#f2b076',24,40,2);d(shade,23,40,1);d(pale,22,39+q,2)
  g.restore()
}


'use strict';
// ４階、東廊下の三枚目。窓枠の内側にだけ、廊下にいない子がいる。
function thirdPane26(g,img,s,t){
 const {box,line,oval,halo,disc,gradient}=WindowArt.pen(g),f=s.fx,
 u=f?.kind==='otherSide26'?f.u:-1,
 ramp=(a,b)=>{const r=Math.max(0,Math.min(1,(u-a)/(b-a)));return r*r*(3-2*r)},
 r=Math.round, m=s.dusk,
 dist=Math.abs(s.kids[0].x-377),seen=m.pane26||dist<155;
 if(!m.rescued)return Attic43.distant(g,img,s,t);
 if(!seen)return;
 const active=u>=0,open=ramp(.125,.24)-ramp(.413,.46),switched=u>.326;
 const entry=Math.min(1,Math.max(0,(t-(s.tap26??-10))/.64));
 function figure(x,y,child,brightness,size=32,step=1){
    const f=child?(m.returned?img.teru:img.bareTeru):img.akari;
    g.save();g.globalAlpha=brightness;
    g.drawImage(f,32*step,0,32,32,r(x-size/2),r(y-size),size,size);g.restore()
 }
 for(const [i,c] of [229,377,503].entries()){
    if(i!==1&&(!switched||u<.61+.08*i))continue;
    const z=i===1?open:0,back=switched;
    g.save();g.beginPath();g.rect(c-32,20,64,65);g.clip();
    if(z>0)box(c-32,85-49*z,64,49*z,'#090610');
    let X=c-15,Y=84;
    const shade=m.pane26?.78:.21+.29*entry;
    if(!back){
       const approach=active?1:entry;
       Y-=r(3*(1-approach));X-=r(32*(1-approach));
       if(dist>58&&!m.pane26)X-=r((dist-58)/7);
       figure(X,Y,true,shade,active?32+r(21*ramp(.15,.3)):32,approach<1?[0,1,2,1][Math.floor(approach*11)%4]:1);
    }else{
       const move=(i===1?u-.426:u-.61-.08*i);
       const k=move>=0&&move<.34?Math.sin(Math.PI*move/.085):0;
       figure(c-15,Y,false,.8,38+r(3*k));
       for(const q of [-1,1]){const h=Y-14+r(3*k);
         box(c-15+q*10-2,h,4,4,'#eab08e');box(c-15+q*10-1,h-2,1,3,'#eab08e');
         box(c-15+q*10+1,h-1,1,3,'#eab08e')
       }
    }
    if(z<.02){
       box(c-32,20,64,65,gradient(c,21,c,85,['#7b214f18','#f6be8328','#260c207d']));
       box(c-2,20,5,65,'#160f1b');box(c-1,20,1,65,'#57303a');
       box(c-31,64,63,3,'#281322');box(c-31,64,63,1,'#77463b');line(c-18,33,c-30,58,'#f9b57536')
    }
    g.restore();
    if(z>.02){box(c-32,84-49*z,64,5,'#130c14');box(c-32,84-49*z,64,1,'#aa7151')}
 }
 if(!active)return;
 const y=121-r(31*ramp(.22,.326));
 if(u<.326){
    g.save();g.translate(0,y);g.scale(1,1-.12*ramp(.21,.25));figure(362,0,false,1,32);g.restore()
 }
 if(u>.26&&u<.43){
    const q=Math.sin(Math.PI*(u-.26)/.17);halo(363,83,69,'rgba(255,181,89,'+.65*q+')')
 }
 if(u>=.53){
    const w=Math.min(.46,(u-.53)*2);
    box(170,0,430,228,'rgba(13,7,18,'+w+')');
    for(let i of [229,377,503])halo(i-14,68,36,'#ffc97918')
 }
}




// 冬庭の窓、庭師の道具、それからララの飼い葉桶。
// １ドット単位の独立した家具。毛・炎・茎の状態は全て記録から復元する。
const WinterGarden27=(()=>{
 const {pen,tile}=WindowArt,{round:R,floor:F,cos:C,sin:S,PI,min,max,abs}=Math;
 const ink='#130f1b',dark='#261a25',ash='#51404a',wine='#853440',amber='#ad6843',gold='#eeb55d',warm='#ffdf8d',shade='#130a18a1';
 const ramp=(v,l,h)=>{let n=min(1,max(0,(v-l)/(h-l)));return n*n*(3-2*n)};
 const rel=(s,k)=>s.fx?.kind===k?s.fx.u:-1;
 function frame(p,x,y,w,h){
    const {box,line,dot,gradient}=p;
    box(x,y,w,h,ink);box(x+1,y+1,w-2,h-3,gradient(x,y,x+w,y+h,['#c27e45','#653833','#48232a','#ae6335']));
    box(x+3,y+3,w-6,h-7,'#341c25');box(x+4,y+4,w-8,h-9,gradient(x,y,x,y+h,['#100d1a','#2d2027']));
    line(x+2,y+1,x+w-2,y+1,'#e3a561');line(x+4,y+3,x+w-4,y+3,'#512328');
    for(let i of [x+2,x+w-3])for(let j of [y+2,y+h-4])dot(i,j,'#ffe19d');
    line(x+4,y+h-6,x+w-4,y+h-6,amber)
 }
 function leaf(p,x,y,q,pale=false){
   let {fill,line,dot}=p;
   let a=q<0?-1:1,l=abs(q);
   fill([x,y,x+2*a,y-l*.7,x+a*l,y-l*.71,x+a*l*.68,y,x+2*a,y+1],pale?'#546e58':'#2e4c3d',ink);
   line(x,y,x+a*R(l*.73),y-R(l*.51),pale?'#91a56a':'#61744b')
 }
 function bloom(p,x,y,n=0){
   const {oval,disc,dot,box}=p;
   oval(x,y,5,4,'#1f0f1c');
   oval(x,y-1,4,3,n?'#67434e':'#852237');
   oval(x-2,y,2,2,n?'#ad8477':'#b23240');
   oval(x+2,y-2,2,2,n?'#bd9781':'#ce4952');
   disc(x,y-1,2,n?'#734154':'#681933');box(x-3,y-2,2,2,n?'#ddad85':'#eb654b');
   box(x-1,y-4,3,1,n?'#f8d6b2':'#da4f43');dot(x,y-2,n?'#ffe8b9':'#ff8068');dot(x+2,y+1,n?'#f8cf8d':'#cf5b4a')
 }
 function dust(p,x,y,w,h,seed=120){
   const {rand,dot}=p;
   for(let i=0;i<seed;i++)dot(x+rand()*w,y+rand()*h,rand()>.4?'#dcaa591b':'#130c2444')
 }
 function ivy(p,x,y,side,count,rose=false){
   const {rand,line}=p;
   let prev=[x,y];
   for(let i=0;i<count;i++){
     const a=x+R(3*S(i*.81))+side*R(i*.6),b=y+3*i;
     line(...prev,a,b,'#14141f');line(prev[0]+1,prev[1],a+1,b,'#45492e');prev=[a,b];
     if(i)leaf(p,a,b,(4+rand()*4)*(i%2?-1:1),rand()<.32);
     if(rose&&i%5===2)bloom(p,a,b+2)
   }
 }
 function stillLife(g,k){
   const p=pen(g),{box,oval,line,dot,edge,fill,gradient,halo,rand,disc}=p;
   if(k==='shelf27'){
      frame(p,-44,-82,88,80);
      for(let j=0;j<4;j++){
         const y=-64+17*j;
         for(let x=-37;x<=33;){
            const h=R(6+rand()*8),w=R(3+rand()*4),c=['#5d682f','#744444','#474f60','#6e5c47','#4f594d','#8c4434'][F(rand()*6)];
            box(x,y-h,w,h,'#201220');box(x,y-h+1,w-1,h-1,c);
            line(x,y-h+1,x,y-2,'#d6bf7f38');
            for(let a of [3,h-2])box(x,y-a,w-1,1,'#fbd67759');
            x+=w
         }
         box(-40,y,80,4,ink);box(-40,y,80,1,'#ac6d44');box(-40,y+1,80,1,'#603427')
      }
      for(let x of [-42,39]){
        box(x,-81,4,74,gradient(x,0,x+4,0,['#965532','#875035','#412429']));box(x,-75,4,1,gold);
        box(x-2,-5,8,5,dark);box(x-1,-5,6,1,amber)
      }
      for(let [y,w] of [[-85,46],[-81,45],[-8,45]]){
        box(-w,y,w*2,4,ink);box(1-w,y+1,w*2-2,2,'#693423');box(1-w,y,w*2-2,1,'#b37a51')
      }
      dust(p,-40,-80,80,72);
      frame(p,-14,-47,22,29);box(-9,-45,15,22,'#454331');box(-12,-45,3,23,'#731f2c');
      edge([-3,-40,1,-35,-3,-30,-7,-35,-3,-40],warm);
      line(1,-26,1,-18,'#c21e34');line(2,-26,2,-17,'#e33e3d');line(3,-26,3,-18,'#a32738');
      return
   }
   if(k==='matchbox27'){
      for(let x of [-26,22]){box(x,-17,5,17,ink);box(x+1,-16,2,14,'#754834')}
      frame(p,-29,-36,58,30);
      box(-25,-19,50,8,amber);box(-24,-18,48,6,'#522a22');box(-2,-17,5,4,ink);box(-1,-17,3,2,gold);
      box(-32,-38,64,20,ink);box(-31,-37,62,17,gradient(-28,-37,-31,-20,['#653929','#975436','#7b422e']));
      for(let j=-36;j<-19;j+=5)line(-30,j,30,j,'#5f3530');
      box(-31,-20,62,2,'#c88740');dust(p,-28,-36,54,15,39);
      for(let j=0;j<2;j++)box(-25+j*2,-35-j*2,14,11,j?'#dbc28a':'#ac835c');
      for(let j=0;j<3;j++)box(-21,-35+3*j,9-j*2,1,ash);
      box(18,-35,7,5,ink);box(20,-37,4,3,dark);dot(19,-34,'#ece0ae');return
   }
   if(k==='hay27'){
      for(let a=0;a<3;a++){
         const x=a===2?-2:a?14:-16,y=a===2?-23:-2;
         box(x-13,y-26,28,26,ink);
         for(let i=0;i<59;i++){
            const X=x-13+R(rand()*26),Y=y-rand()*7;
            line(X,Y,X+rand()*4-2,y-25+rand()*5,['#836042','#644731','#a27c47','#ae8b58','#604236'][i%5])
         }
         for(let dx of [-6,7]){
           box(x+dx,y-26,2,25,dark);line(x+dx,y-26,x+dx,y-14,ash);
           dot(x+dx,y-19,warm)
         }
      }
      return
   }
   if(k==='fence27'){
     box(-67,-75,134,74,ink);
     for(let i=0;i<13;i++){
        const x=-65+i*10;
        box(x,-73,9,69,gradient(x,-72,x,-4,['#3e262a','#85543b','#402b28']));
        for(let n=0;n<9;n++)box(x+rand()*8,-70+rand()*54,1,rand()*8,'#21141641');
        if(i===7||i===8){box(x+9,-62,1,55,'#d58063');halo(x+9,-39,23,'#fd984542')}
     }
     for(let y of [-69,-43,-11]){box(-66,y,132,7,'#291921');box(-66,y+1,132,4,'#57372c');box(-66,y,132,1,'#9a6046')}
     for(let x of [-64,-6,57]){
       box(x,-75,7,74,ink);box(x+1,-75,4,73,'#4d2f27');box(x+1,-75,1,73,amber);
       for(let y of [-69,-40,-10])dot(x+2,y,gold)
     }
     for(let d of [-1,1])for(let k=0;k<6;k++){
        line(3*d,-66+k,59*d,-11+k,k===0?'#905135':k===5?ink:'#583226')
     }
     dust(p,-60,-69,120,60);return
   }
   if(k==='trough27'){
      frame(p,-27,-18,54,15);box(-22,-14,44,5,ink);
      box(-25,-7,50,6,'#694626');box(-25,-8,50,1,'#b58548');
      for(let x of [-8,-3,2,7])fill([x,-7,x+2,-2,x+4,-7],ink);
      return
   }
   if(k==='planter27'||k==='crate27'){
      const w=k==='crate27'?39:28;
      frame(p,-w,-21,2*w,20);box(1-w,-9,2*w-2,6,'#73422e');box(1-w,-11,2*w-2,2,'#b87044');
      for(let n=0;n<9;n++){
         let x=(rand()-.5)*w*1.52,h=15+R(rand()*12);
         line(x,-15,x,-h-10,'#3b5838');leaf(p,x,-h,7,true);leaf(p,x,-h-2,-8,n%2);
         if(k==='planter27'&&n%4===0)bloom(p,x,-h-8,1);
         if(k==='crate27')edge([x,-13,x-3,-8,x+4,-5,x+5,1,x+9,3],'#b59c6c')
      }
      return
   }
 }
 function shine(p,x,y,t,c=warm){
   let a=R(2+S(3*t)*2);
   p.halo(x,y,9+a,'#ffce702e');
   p.line(x,y-a,x,y+a,c);p.line(x-a,y,x+a,y,c);p.dot(x,y,'#fff6ca')
 }
 function wool(p,x,y,rx,ry,c='#e3c9a5'){
   const {oval,disc,dot,rand}=p;
   oval(x,y,rx+1,ry+1,ink);
   oval(x,y,rx,ry,'#91776a');
   for(let j=-rx;j<rx;j+=3){
     let h=Math.sqrt(max(0,1-j*j/(rx*rx)));
     disc(x+j,y+R(h*ry*.5),2,'#b0957e');
     disc(x+j,y-1-R(h*ry*.35),2,c);
     dot(x+j+1,y-1-R(h*ry*.35),'#fff3d5')
   }
 }
 // 首、鈴、あごは個別に描く。首の先は食事中に桶の内側へ、襲う時は実際に触れた位置へ。
 function inTrough28(p,s,t){
    const {line,dot,box,rand}=p,u=rel(s,'supper28');
    const left=u>=0?ramp(u,.021,.14):s.dusk.forage28>0?s.dusk.forage28/11:0;
    for(let j=0;j<48;j++){
       let x=R(rand()*39)-19,h=R((2+rand()*10)*left),dx=R(rand()*14)-7;
       let y=-11-h;
       if(h>0)line(x+dx,y,x,-10,['#6f682f','#b7a358','#8e7338','#dcc765','#98874e'][j%5]);
       if(h>4&&!(j%4))box(x+dx,y,2,1,'#e6cc7b')
    }
    if(u>=0&&u<.19){
      for(let j=0;j<26;j++){
         let f=ramp(u,j*.002,.16+j*.001),x=R(-32+f*(12+rand()*35)),y=R(-12-f*6-11*S(f*PI));
         line(x,y,x+4,y+1,'#d4c56f')
      }
    }
    if(!left&&s.dusk.lalaAt28){
       line(11,-12,17,-11,'#948344');dot(-9,-12,'#a09555')
    }
 }
 function coat28(g,n){
    const p=pen(g),{disc,dot,oval,line,rand}=p;
    // 小さな巻き毛の外縁。
    const rim=[[-16,-21],[-15,-25],[-11,-28],[-6,-28],[-1,-29],[4,-28],[9,-28],[13,-26],[16,-23],[16,-18],[14,-14],[9,-12],[4,-12],[-1,-11],[-7,-12],[-12,-13],[-16,-17]];
    for(const [x,y] of rim)disc(x,y,4,ink);
    oval(0,-20,17,10,'#9b7b6e');
    for(const [x,y] of rim)disc(x,y,3,'#997369');
    for(let row=0;row<5;row++){
      const m=[9,15,16,14,10][row];
      for(let k=-m;k<=m;k+=4){
        let x=k+R(rand()*2-1),y=-14-row*3+R(rand()*2-1);
        const c=['#b18c77','#ccab8e','#e6c69c','#f2d5a9','#fce2ba'][row];
        disc(x,y,3,c);disc(x-1,y,2,['#cfaa89','#e3c197','#efcea0','#ffddb1','#fff1ce'][row]);
        if(rand()<.8)dot(x-1,y-2,'#fff0c3')
      }
    }
    for(let j=0;j<n;j++){
       let [x,y]=[[9,-23],[3,-18],[13,-17]][j];
       oval(x,y,4,3,'#d8ad8d');oval(x,y-1,3,2,'#a76d58');
       line(x-2,y,x+1,y-1,'#cc9272');dot(x-3,y-2,'#ffedbf')
    }
 }
 function torso28(g,p,n,walk,shock){
    const {oval,line,box,dot,disc}=p;
    oval(1,-5,27,10,'#05031541');oval(0,-5,23,8,'#05031153');oval(0,-2,20,4,'#130a17b9');
    let rise=R(walk>0?abs(S(walk))*-1.3:shock*2);
    for(let j=0;j<4;j++){
      const far=j<2,phase=walk+(j===0||j===3?0:PI),a=[-12,10,-11,13][j],x=a+(far?-3:1),
       y=-1-(far?3:0),u=x-R(walk?3.1*C(phase):0),v=y-R(walk?max(0,S(phase))*3:0);
      for(let i=-2;i<=2;i++)line(x+i,-15+rise,u+i,v-1,abs(i)===2?ink:far?'#876b63':i===-1?'#f1d5a8':'#bc967c');
      box(u-3,v-2,6,3,ink);box(u-2,v-2,4,1,far?'#503336':'#765042');dot(u-2,v-2,far?ash:'#be9666')
    }
    wool(p,18,-22+rise+R(walk?S(walk):0),4,3,'#f1dab4');
    g.drawImage(tile(g,'wool28-'+n,56,49,b=>{b.translate(28,40);coat28(b,n)}),-28,-40+rise)
 }
 function neck28(p,x,y,bend,gulp,panic){
    const {disc,oval,line,dot,box,fill}=p;
    // 曲線の法線方向に輪郭を取る。鈴はいつも下を向く。
    const samples=[];
    for(let i=0;i<=22;i++){
       const f=i/22,e=1-f;
       const a=R(-10*e+x*f-3*S(f*PI)),b=R(-21*e+y*f-bend*S(f*PI)),
       k=R(6.1-.9*f+max(0,1-abs(f-gulp)*3)*3);
       samples.push([a,b,k])
    }
    for(let [a,b,k] of samples.slice(4))disc(a,b,k+1,ink);
    for(let j=0;j<samples.length;j++){
       const [a,b,k]=samples[j];
       disc(a,b,k,'#ac816a');disc(a-1,b-1,k-1,'#ddbc93');disc(a-2,b-2,k-3,'#f0d1a9')
    }
    for(let j=1;j<21;j+=3){
       const [a,b,k]=samples[j];
       disc(a-3,b-1,2,'#efd3a4');disc(a-2,b-2,1,'#f5dba9');
       dot(a-4,b-2,'#ffe8bf');dot(a+2,b+1,'#cb9c72');dot(a+2,b+2,'#d4aa82')
    }
    const [a,b]=samples[9];
    const [x0,y0]=samples[5],[x1,y1]=samples[14];
    const scale=6.6/(Math.hypot(x1-x0,y1-y0)||1),dx=R((y1-y0)*scale),dy=R((x0-x1)*scale);
    for(let v=0;v<4;v++){
       const x=a+R(dy*v/6),y=b-R(dx*v/6);
       line(x-dx,y-dy,x+dx,y+dy,[ink,'#6d151e','#b53623','#551623'][v])
    }
    let X=a+R(panic),Y=b+3;
    box(X-3,Y-1,7,6,ink);box(X-2,Y,5,4,'#d18741');line(X-2,Y,X+2,Y,gold);
    dot(X-1,Y+2,'#714528');dot(X-2,Y,warm);dot(X+1,Y+2,'#88542a')
 }
 function face28(p,x,y,n,t,turn,munch,bite,late,profile){
    const {line,box,disc,dot,fill,oval}=p;
    let lean=turn>.18?0:profile?-3:-1;
    for(const i of [-1,1]){
      let spread=n>1||turn>.15?1:0;
      const h=spread?8:14+(i<0&&t%4<.24?2:0);
      const a=x+i*4,b=x+i*(spread?13:8);
      fill([a-i*2,y-6,b-i*2,y-h,b,y-h-2,b+i,y-h+1,b+i+(!spread?i:0),y-h+4,a+i*2,y-2],spread?'#cdac8b':'#efca99',ink);
      line(a,y-4,b,y-h+2,'#ae6a59');line(a+i,y-6,b+i,y-h+4,'#d4976a')
    }
    oval(x,y,9,8,ink);oval(x,y,8,7,'#d6ae89');
    for(let j=0;j<10;j++){
       let i=2.4+j*.51;
       disc(x+6*C(i),y+5*S(i),3,ink)
    }
    for(let j=0;j<10;j++){
       let i=2.4+j*.51,a=R(x+6*C(i)),b=R(y+5*S(i));
       disc(a,b,2,j<7?'#f7ddb3':'#d2ad8d');dot(a-1,b-1,j<6?'#fff4ce':'#f9ddab')
    }
    oval(x+lean,y+1,6,5,'#e2bb94');oval(x+lean,y+2,5,4,'#efcfa8');
    for(let j=-6;j<=6;j+=3){
       const Y=y-6+R(j*j*.049);
       disc(x+j,Y,2,'#f1cf9a');disc(x+j,Y-1,2,'#faddb1');dot(x+j-1,Y-1,'#fff2ce')
    }
    // 先にまぶたが止まり、それから首だけが動く。
    for(let i of [-1,1]){
      let X=x+i*5+lean,Y=y;
      if(lean<-2&&i<0)continue;
      if(lean<-2)X-=3;
      if((t*1.04)%3.7<.125&&!bite&&!turn&&!late)line(X-1,Y,X+1,Y,ink);
      else{
        let r=n>1||turn>.1||late?2:1;
        line(X-r,Y-1,X+r,Y-1,ink);
        oval(X,Y,r,r,ink);
        dot(X-i,Y-1,late?'#b62223':turn>.18?'#f6dca7':'#fff9db');
        if(n>1&&turn<.25)line(X-2*i,Y-2,X+2*i,Y-4,'#774e3f')
      }
    }
    let X=x+R(lean*1.7),Y=y+4;
    oval(X,Y+1,4.75,3,'#af846d');oval(X,Y,4,3,'#f6d9aa');box(X-1,Y-2,3,2,'#59322e');dot(X,Y,ink);
    if(!bite){
      if(munch)oval(X,Y+1,3,1+R(munch),'#e2bf8f');
      for(let i of [-1,1])line(X,Y+1+R(munch),X+i*2,Y+(n<2?0:2)+R(munch),'#653b34');
      if(late){line(X-3,Y+1,X+1,Y+2,'#761320');dot(X+2,Y+1,'#a14331');dot(X-1,Y+3,'#7f2830')}
    }
 }
 // 首を戻すときにも足先を追えるよう、口の奥・人物・手前の顎の順に重ねる。
 function bite32(g,p,img,u,x,y){
    const {dot,box,oval,fill,line}=p;
    const widen=ramp(u,.31,.379)-ramp(u,.545,.636);
    const shut=ramp(u,.388,.418),lift=ramp(u,.436,.54),gulp=ramp(u,.526,.602);
    const spread=ramp(u,.317,.382)-.91*shut-.09*gulp;
    const hinge=R(y)+5,jaw=R(hinge+2+spread*17),tip=R(x+4*widen);
    const width=R(3+6*widen+3*spread),rim=R(1+2*spread);
    if(widen>.04){
       // 正面の丸い鼻面は残したまま、顎の付け根だけが裂ける。
       const l=tip-width,r=tip+width;
       fill([l-1,hinge+1,l+5,hinge-3,r-4,hinge-2,r,hinge+1,r-1,hinge+2,r-4,jaw-3,r-8,jaw+2,l+5,jaw,l-1,jaw-5],ink,ink);
       fill([l,hinge+1,l+4,hinge-1,r-1,hinge+1,r-5,jaw-3,r-8,jaw,l+5,jaw-1,l,jaw-5],'#7d3640');
       if(spread>.14){
         const a=R((jaw-hinge)*.45);
         oval(tip-1,hinge+a,width-3,a,'#110911');
         oval(tip,jaw-3,width-5,2,'#6f222f');
         line(l+1,hinge,l+3,jaw-1,'#b46c59');line(l+3,hinge+2,l+5,jaw-2,'#b05a56')
       }
    }
    const back=ramp(u,.176,.249),grip=ramp(u,.377,.413);
    const kick=ramp(u,.42,.468)-ramp(u,.529,.6);
    const feet=R(6-2*S(back*PI)+grip-10*lift-24*gulp+S(u*147)*kick*2);
    const footX=R((28+11*back)*(1-grip)+grip*(tip+2+kick*2.3*S(u*121)));
    const first=R(-30*(1-grip)+grip*(jaw-1));
    if(u<.602&&first<=feet){
      const col=kick>.1?F(u*36)%2*2:back>0&&back<1?(back<.5?0:2):1;
      g.save();g.beginPath();g.rect(footX-16,first,32,feet-first+1);g.clip();
      g.drawImage(img.akari,col*32,32,32,32,footX-16,feet-31,32,32);g.restore()
    }
    if(widen>.04){
       // 牙は縁につながる。噛んだあとは白い下唇が戻る。
       const l=tip-width,r=tip+width;
       line(l,hinge,l+4,hinge-2,'#4c1c28');line(l+4,hinge-2,r,hinge,'#381323');
       line(l+1,jaw-4,l+6,jaw,'#461429');line(l+6,jaw,r-6,jaw+1,'#461429');
       for(let i=l+3;i<=r-2;i+=3){
          const z=(i-tip)/width,k=R(2*z*z),len=R((rim+(i%2))*widen);
          const j=hinge-1+k;
          if(len>0){
            line(i-1,j,i+1,j,'#c88d6a');line(i,j+1,i-R(z),j+len,'#fee3b3');
            if(spread>.16&&i<r-3){line(i-1,jaw-2*k,i-1-R(z),jaw-2*k-len+1,'#b88675');dot(i-1-R(z),jaw-2*k-len,'#f1d4ad')}
          }
       }
       line(l+3,jaw-2,l+6,jaw+1,'#a47761');line(l+6,jaw+1,r-6,jaw+1,'#d3a484');line(r-6,jaw+1,r-3,jaw-3,'#a47761');
       if(shut>.48){line(r-4,jaw-1,r-4,jaw+2,'#74162b');dot(r-3,jaw+1,'#bb3d37')}
    }
    // 髪留めは脚の動きが止まるころ床へ。小さく二度跳ね、残る。
    if(u>.408){
       const f=min(1,(u-.408)/.199),bounce=min(1,max(0,(u-.607)/.049));
       const ax=R(35+15*f+4*bounce),ay=R(-15-36*f+59*f*f-3*abs(S(PI*bounce*2))*(1-bounce));
       const q=3.6+3*PI*f+PI*bounce,dx=R(2*C(q)),dy=R(2*S(q));
       oval(ax,9,3,1,'#0c081363');
       line(ax-dx,ay-dy+1,ax+dx,ay+dy+1,'#301322');
       line(ax-dx,ay-dy,ax+dx,ay+dy,'#bf3333');dot(ax-dx,ay-dy,'#ff9d69');
       if(u>.61&&u<.65)dot(ax+dx,ay+dy-1,'#ffe4a5')
    }
 }
 function pasture28(g,img,s,t,o){
    const p=pen(g),{oval,disc,box,halo,line,edge,dot,rand,fill}=p,d=s.dusk;
    const n=d.pluck27||0,z=rel(s,'supper28'),u=rel(s,'maw27'),pluck=rel(s,'pluck27'),feed=d.forage28||0;
    const walk=z>=0&&s.fx.first&&z>.18&&z<.82?(235-o.x)*.27:0;
    const startle=ramp(u,.052,.16)-ramp(u,.767,.91),turn=ramp(u,.102,.175)-ramp(u,.666,.79);
    const rush=ramp(u,.326,.386),settle=ramp(u,.646,.814),spring=rush-settle;
    const clamp=ramp(u,.392,.414),carry=ramp(u,.434,.546),tuck=ramp(u,.55,.672);
    const jolt=(u>.411&&u<.456)?S((u-.411)*180)*1.55:0;
    const gape=ramp(u,.307,.375)-ramp(u,.56,.636);
    let graze=feed>0?1-startle:0;
    if(z>=0)graze=ramp(z,s.fx.first?.69:.4,.985);
    const chew=graze>.82&&(u<0||u>.879)?.5+.5*S(t*14):0;
    const shift=R(18*spring-3*(ramp(u,.256,.322)-rush));
    let x=-14-15*graze+14*turn+18*spring-5*(carry-tuck)+jolt,
        y=-39+30*graze+R(chew)+2*turn-6*(ramp(u,.279,.328)-rush)+8*spring+10*clamp-18*carry+8*tuck+jolt;
    if(walk){x-=2;y+=abs(S(walk))*1.7}
    if(pluck>=0){x+=S(pluck*PI)*3;y-=4*S(pluck*PI)}
    if(u<0&&!walk)y+=R(S(t*2.1)*.57);
    // 踏み込むときは足も送る。草を食べに戻るまでのあいだ、影は床に残す。
    if(u>=0){
      const f=1-ramp(u,.435,.561);
      if(f>0)oval(28+11*ramp(u,.176,.249),5,9*f,3*f,'#100a1978');
    }
    const gulp=u>.548&&u<.714?1-(u-.548)/.166:-1;
    const gait=u>.326&&u<.386||u>.646&&u<.814?PI*2*spring:walk;
    g.save();g.translate(shift,0);
    torso28(g,p,n,gait,clamp-carry);
    neck28(p,x,y,2+turn*5,gulp,R(2*S(t*5)*graze+turn*3));
    face28(p,R(x),R(y),n,u>=0?1:t,turn,chew,gape>.05,u>.62,graze>.5||!!walk);
    g.restore();
    if(graze>.62){
       for(let j=0;j<3;j++){
         const a=R(x)-6,b=R(y)+5;
         line(a,b,a-3-j*2,b-3+j*3+R(2*S(t*12+j)),'#c4b854')
       }
    }
    if(u>=0){
      if(s.fx.fed&&u>.08&&u<.31){
        const f=ramp(u,.08,.29),X=-25+f*8,Y=-19-4*S(f*PI)+25*f*f;
        line(X,Y,X-5,Y-2+S(u*76)*2,'#c9ae56')
      }
      bite32(g,p,img,u,x+shift,y)
    }
    if(pluck>=0){
       for(let j=0;j<9;j++){
          const q=R(13+S(j*8+pluck*3)*pluck*14+9*pluck),y=R(-21-j*1.1*pluck-10*S(pluck*PI));
          box(q,y,pluck>.6?1:2,1,'#fbe7bf')
       }
    }
 }

 // 温室をつなぐ渡り廊下。日没後も動かない夕日。
 function pass29(g,s,t){
    const d=s.dusk,p=pen(g),{box,halo,line,dot,fill,gradient,oval,edge}=p;
    g.drawImage(tile(g,'greenhouse29',146,98,b=>{
      b.translate(73,97);
      const q=pen(b),{box,line,oval,edge,dot,halo,gradient,disc,rand,fill}=q;
      box(-73,-97,146,97,ink);
      box(-70,-92,141,85,gradient(0,-92,0,-7,['#111f3d','#844a67','#d06c5d','#f2ac5f','#81564a','#191d29']));
      disc(24,-45,8,'#ffda89');halo(24,-45,23,'#ffd4776b');
      for(let i=0;i<43;i++)box(-68+rand()*123,-81+rand()*46,2+rand()*12,1,rand()>.25?'#f8b8892e':'#66354b38');
      fill([-70,-29,-53,-43,-45,-40,-33,-42,-21,-37,0,-28,34,-39,50,-36,66,-47,70,-47,70,-7,-70,-7],'#744050');
      for(let i=0;i<64;i++){
        const x=-66+rand()*131,y=-19-rand()*10-abs(x)*.29,c=i<21?'#503247':i<39?'#3e3040':'#242739';
        box(x,y,2,-y-5,c);
        for(let j=0;j<10;j++)oval(x+rand()*5-2,y+rand()*13,rand()*5,rand()*4,c)
      }
      for(let i=0;i<22;i++){
        const x=R(-60+rand()*119);
        oval(x,-8-rand()*4,8,5,'#0c1828');
        q.edge([x,-10,x+2,-17,x-1,-24,x-2,-30+rand()*5],'#1c1926')
      }
      // A shared iron lintel, pale copper pins and a pierced fanlight.
      for(let i=-68;i<=68;i+=34){
          box(i-3,-91,6,84,'#0c151d');box(i-2,-89,2,79,'#34554b');line(i-1,-75,i-1,-16,'#543e37');
          for(let y of [-86,-66,-20,-12]){
            box(i-4,y,9,3,ink);line(i-3,y,i+3,y,'#996746');dot(i-1,y,'#e9ad67')
          }
      }
      for(let y of [-68,-34,-13]){
         box(-70,y,140,4,'#0b1621');box(-70,y,140,1,'#825338')
      }
      for(let i=-51;i<65;i+=34){
        edge([i-16,-67,i,-88,i+16,-67,i-16,-67],ink);
        line(i,-88,i,-68,'#9b6747');
        edge([i,-87,i+5,-80,i,-73,i-5,-80,i,-87],ink);disc(i,-80,2,'#af7851');dot(i,-80,'#ffdf88');
        edge([i-15,-44,i-10,-54,i-4,-59,i,-61,i+6,-58,i+11,-53,i+15,-44],'#161a22');
        for(let j=-5;j<=4;j++)line(i+8+j,-53,i-4+j,-36,'#ffefd015')
      }
      for(let x of [-72,62]){
         box(x,-95,11,91,'#0c141d');box(x+2,-89,7,79,'#223033');box(x+2,-89,1,79,'#496456');
         for(let y of [-91,-81,-26,-19]){box(x-1,y,12,3,'#130f19');line(x,y,x+10,y,'#92624a')}
      }
      box(-73,-97,146,9,ink);box(-73,-94,146,2,'#624437');line(-71,-94,71,-94,'#b3885b');
      box(-73,-8,146,11,ink);box(-73,-7,146,4,'#244441');box(-73,-7,146,1,'#b7784b');
      for(let x of [-60,-31,2,61])ivy(q,x,-90,x<0?1:-1,x===2?8:14);
      for(let x of [-48,47])for(let y of [-14,-10])leaf(q,x+rand()*6,y,x<0?-8:8);
    }),-73,-97);
    // 二度目にここを通るのは、毛を持って東へ戻るとき。ガラスの向こうから子守唄。
    const dt=s.t-(s.singing29??-100);
    if(dt<3.7){
       g.save();g.globalAlpha=.83*ramp(dt,0,.66)*(1-ramp(dt,1.58,2.86));
       const a=R(-4*(1-ramp(dt,.35,.78))+17*ramp(dt,1.62,2.45));
       g.translate(0,a);
       const c='#121322';
       oval(-18,-28,8,9,c);oval(-18,-26,10,8,c);
       fill([-26,-28,-24,-32,-20,-35,-11,-31,-9,-25,-8,-19,-11,-20,-12,-19,-14,-18,-15,-14,-10,-9,-26,-9,-20,-15,-22,-18,-29,-17],c);
       for(let j=0;j<5;j++)line(-26+j*2,-24,-29+j*2,-18,c);
       if(dt>.76&&dt<2.1){box(-22,-26,2,1,'#fbad66');box(-16,-26,2,1,'#fbad66')}
       g.restore()
    }
    for(let i=0;i<2;i++){
       const x=-43+i*3,y=-22-i*3;
       oval(x,y,2,2,'#ffdf9e35');line(x-1,y-1,x-1,y-5,'#ffdf9e5b');line(x+1,y-1,x+1,y-6,'#ffdf9e46')
    }
 }

 const props=new Set('pass29 planter27 shelf27 matchbox27 hay27 fence27 lala27 trough27 crate27'.split(' '));
 function prop(g,img,s,t,o){
    if(!props.has(o.id))return false;
    const {id:k,x,y}=o,d=s.dusk,p=pen(g);
    g.save();g.translate(x,y);
    if(k==='lala27')pasture28(g,img,s,t,o);
    else if(k==='pass29')pass29(g,s,t);
    else{
       g.drawImage(tile(g,'garden27f'+k,182,110,b=>{b.translate(91,98);stillLife(b,k)}),-91,-98);
       if(k==='trough27')inTrough28(p,s,t);
       if(k==='matchbox27'&&!d.match27){
          p.box(-3,-33,14,10,ink);p.box(-2,-32,12,7,'#ecd39b');p.box(-1,-31,10,5,'#ad382a');
          p.line(1,-26,5,-30,warm);p.line(7,-27,9,-29,amber);shine(p,9,-33,t)
       }else if(k==='shelf27')shine(p,2,-43,t*.7);
    }
    g.restore();return true
 }
 function barrier(g){
    const p=pen(g),{box,edge,rand,line,dot,oval,disc,fill}=p;
    for(let j=0;j<17;j++){
       const x0=-31+rand()*62,h=R(-58-rand()*21),r=j%2?1:-1;
       let X=x0,Y=4;
       for(let y=4;y>h;y-=3){
          const x=R(x0+r*S(y*.095+j)*10+S(j+y*.036)*7);
          for(let k=-2;k<2;k++)line(X+k,Y,x+k,y,['#140f18','#4d412b','#87713a','#4d4428'][k+2]);
          if(rand()<.29)fill([x,y,x+3*r,y-4,x+3*r,y],rand()<.6?'#ad7e48':'#44392a');
          if(rand()<.15)leaf(p,x,y,r*(4+rand()*4));
          X=x;Y=y
       }
       if(j%5===1){oval(X,Y,3,4,ink);oval(X,Y,2,3,'#803338');dot(X-1,Y-1,'#c25746')}
    }
    for(let i of [-1,1])ivy(p,i*38,-80,-i,i===1?13:9);
    for(let y of [-55,-39,-20]){
       for(let j=0;j<2;j++){
          const x0=R(rand()*5);
          for(let i=-30;i<31;i++){
             let b=y+R(9*S(j*3+.09*i+x0));
             box(i,b,1,4,'#24181a');box(i,b,1,2,j?'#986336':'#686236');
             if(i%8===0)dot(i,b-1,'#ca8849')
          }
       }
    }
 }
 function gate(g,s,t,o){
    const p=pen(g),{box,line,dot,oval,disc,halo,edge,fill,gradient,rand}=p,d=s.dusk;
    g.save();g.translate(o.x,o.y);
    if(o.to==='kiln27'){
       const f=rel(s,'vineFlare27'),ember=rel(s,'vineEmber27');
       const fuel=d.vines27?0:(d.tufts27||0);
       oval(0,3,29,4,'#10081187');
       if(!d.vines27){
         g.save();g.beginPath();g.rect(-58,-92,116,101-R(96*ramp(f,.24,.81)));g.clip();
         g.drawImage(tile(g,'bramblesGate',120,110,b=>{b.translate(60,96);barrier(b)}),-60,-96);
         if(f<.28){
            for(let i=0;i<fuel;i++){
               wool(p,[0,-7,8][i],i===0?0:2,4,3,d.singe27&&i===0?'#94847a':'#f1e8c7')
            }
         }
         g.restore()
       }
       if(f>=0||ember>=0){
         const u=max(f,ember),full=f>=0;
         const high=full?ramp(u,.10,.66):.08*ramp(u,.12,.48),end=full?ramp(u,.66,.94):ramp(u,.38,.62);
         const vertical=full?R(86*ramp(f,.24,.81)):0;
         
         const intensity=ramp(u,0,.16)*(1-end);
         if(intensity>0){
            const hot=R(9+high*34),radius=R(5+high*34);
            g.save();g.globalAlpha=intensity;
            halo(0,-vertical,40+high*71,'#ff76349a');
            for(let j=0;j<54;j++){
               let q=j*.41+u*43,A=R((j/27-1)*radius),L=R((1-.46*abs(A/radius))*(.61+.27*S(j*19+u*21)+.16*S(j+u*46))*hot);
               const y=R(5-vertical+S(j*.77+u*8)*4);
               for(let k=0;k<L;k++){
                  let f=k/L,xx=A+R(S(f*5+q)*f*5),w=R(3-f*2);
                  box(xx-w,y-k,2*w,1,f<.22?'#fff4ab':f<.49?'#ffb13b':f<.76?'#dd5422':'#a33426')
               }
               dot(A*1.3,y-hot*(.8+(u*4+j*.07)%1),j%2?gold:warm)
            }
            g.restore()
         }
         for(let i=0;i<12;i++){
            let k=(u*1.53+i*.143)%1;
            if(k>u*1.55||k>.74||u>.95)continue;
            g.save();g.globalAlpha=.52*(1-k);
            oval((rand()-.5)*(6+56*high)+S(k*7+i)*8,-24*k-2-vertical,2+k*6,2+k*5,'#524349');g.restore()
         }
       }
       if(d.vines27||f>.79){
         for(let i=0;i<38;i++)box(-27+rand()*55,1+rand()*6,1+rand()*3,1,i%4?ink:'#8f8780');
         halo(1,4,33,'#fba1522f')
       }
    }
    g.restore()
 }
 function over(g,img,s,t,m){
    if(m.key==='orangery27'){
      const {box,dot,halo,gradient}=pen(g);
      g.save();g.globalCompositeOperation='screen';
      for(let x of [326,358,392,424]){
         for(let j=0;j<84;j++){
             if((j>44&&j<48)||j<5)continue;
             const alpha=.13*(1-j/88);
             box(x-12-j*.46,271+j,25,1,'rgba(239,160,90,'+alpha+')')
         }
      }
      halo(381,258,89,'#ff9b432b');
      for(let j=0;j<21;j++)dot(298+(j*17+t*5)%144,272+(j*13)%78+3*S(t+j),'#ffc58855');
      const f=rel(s,'vineFlare27');
      if(f>=0){
         g.globalAlpha=.69*ramp(f,.02,.29)*(1-ramp(f,.73,.97));halo(498,79,138+8*S(57*f),'#fa582396')
      }
      g.restore();
      halo(204,85,89,'#f1a35326');
      if(rel(s,'maw27')>=0){
         g.save();g.globalAlpha=.66*(ramp(s.fx.u,.28,.412)-ramp(s.fx.u,.61,.91));
         box(-6,-6,m.w+12,m.h+12,gradient(0,0,0,m.h,['#080312aa','#1106160c','#09011199']));g.restore()
      }
    }
 }
 return {prop,gate,over}
})();
const Dawn27=(()=>{
 const {pen,tile}=WindowArt,{round:R,floor:F,abs:abs,sin:S,cos:C,PI}=Math;
 const ink='#0b0a15',plum='#302032',warm='#784234',ash='#614151',copper='#a86840',gold='#e6b967',spark='#fff6d2',mist='#c1f7ef',sea='#599493';
 const k=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
 function smooth(u,a,b){const q=k(u,a,b);return q*q*(3-2*q)}
 function border(g,x,y,w,h,inside,loud=false){
   const {box,dot,line}=pen(g);
   const layers=loud?[ink,warm,gold,plum,copper,ink]:[ink,ash,plum,ink];
   for(let i=0;i<layers.length;i++)box(x+i,y+i,w-2*i,h-2*i,layers[i]);
   let j=layers.length;
   box(x+j,y+j,w-2*j,h-2*j,inside);
   for(let a of [x+2,x+w-3])for(let b of [y+2,y+h-3]){box(a-1,b-1,3,3,plum);dot(a,b,loud?spark:gold)}
 }
 function drop(g,x,y,n,c){
   const {line,box,oval,dot,edge,gradient}=pen(g);
   edge([x-1,y+1,x-1,y-3,x+2,y-5,x+3,y-3,x,y],copper);
   box(x-1,y,3,2,gold);
   const w=R(n*.56);
   oval(x,y+n+1,w+1,w+1,ink);
   for(let i=0;i<n;i++)line(x-i*.45,y+1+i,x+i*.45,y+1+i,sea);
   oval(x,y+n,w,w,c);
   box(x-1,y+n-w,1,w+2,mist);dot(x+2,y+n+2,spark);dot(x,y+2,spark)
 }
 function kiln(g){
   const {line,box,dot,rand,oval,edge,gradient,fill,halo}=pen(g);
   box(20,0,42,50,ink);
   for(let j of [0,9,18,27,36,45,54,63]){
     for(let i=0;i<6;i++){
        const x=i*14+(j%2?-6:0);
        if(j<21&&(x<19||x>51))continue;
        box(x,j,14,9,ink);box(x+1,j+1,13,8,['#4c3132','#5d3840','#412c36','#53343a'][F(rand()*4)]);
        line(x+2,j+1,x+12,j+1,'#94605485');dot(x+9,j+4,ash)
     }
   }
   for(let y of [17,21,74,80,87]){
     box(1,y,80,6,ink);box(3,y+1,76,3,plum);box(3,y+1,76,1,y===17?copper:ash)
   }
   for(let j=0;j<=13;j++){
      const a=PI*j/13,b=PI*(j+1)/13;
      fill([40+24*C(a),61-30*S(a),40+34*C(a),61-31*S(a),40+34*C(b),61-31*S(b),40+24*C(b),61-21*S(b)],j%3===0?warm:ash,ink)
   }
   oval(40,63,24,24,ink);box(16,63,49,13,ink);
   for(let a of [-1,1]){
     const x=36+32*a;
     for(let y of [60,67,74]){box(x,y,10,7,ink);box(x+1,y,8,6,warm);dot(x+3,y,copper)}
   }
   for(let j=0;j<35;j++){
      let x=17+rand()*42,y=69+rand()*6;
      line(x,y,x+rand()*6,y-2,j%3?'#533239':'#cc684846')
   }
   for(let x=20;x<63;x+=8){box(x,67,2,10,'#221421');box(x,67,1,6,'#8c5a4e')}
   for(let j=0;j<5;j++)box(8+j*15,81,11,2,'#130b18');
   edge([11,32,23,45,18,55,25,60],ink);edge([56,3,51,12,56,21],ink)
 }
 function workbench(g){
   const {box,dot,fill,gradient,edge,line,oval,rand}=pen(g);
   for(let x of [4,63]){
     box(x,28,7,23,ink);box(x+2,30,3,19,warm);box(x,46,7,2,ash)
   }
   border(g,1,17,73,23,gradient(0,16,0,42,['#86513b','#241624']));
   box(2,18,71,11,warm);box(0,29,75,5,ink);box(1,30,73,2,copper);
   for(let v=0;v<31;v++)line(5+rand()*62,18+rand()*10,11+rand()*57,18+rand()*10,'#ecc48410');
   fill([14,18,42,18,47,28,18,28],'#c1a47d',plum);
   fill([15,19,41,19,45,27,19,27],'#ecd29d');
   for(let x of [20,24,28,32,36])box(x,21,3,1,ash);
   for(let x of [6,12,54,61,67]){
     const h=x===61?16:x===6?13:8;
     let c=x<20?'#6b9897':x===67?copper:'#485e8b';
     box(x-2,22-h,4,h-4,ink);box(x-1,22-h,2,h-2,c);
     oval(x,20,4,5,ink);oval(x,20,3,4,c);box(x-2,17,1,4,mist);box(x-2,22-h,4,1,gold)
   }
   line(40,26,47,8,ink);line(41,26,48,8,gold);dot(46,24,mist);
   for(let i=0;i<3;i++){line(13+i*20,35,26+i*20,35,ink);dot(19+i*20,35,gold)}
 }
 function lamp(g,o,s,t){
   const off=s.patrol27?.dim>0||s.dusk.dawn27;
   const {line,box,dot,fill,halo,edge,oval,gradient}=pen(g);
   for(let y=0;y<27;y+=4){box(20,y,3,4,ink);box(21,y,1,3,copper);dot(21,y,gold)}
   fill([20,22,23,22,25,29,38,41,38,45,31,47,28,65,21,73,13,65,10,47,5,45,5,41,19,29],ink,ink);
   for(let i of [-1,1]){
     line(21,28,21+i*15,42,copper);line(21,32,21+i*8,42,warm);
     line(21+i*10,46,21+i*7,64,copper);line(21+i*7,64,21,70,gold)
   }
   fill([13,46,29,46,26,63,21,68,16,63],off?'#15202a':gradient(21,45,21,68,['#6998a1','#cefff0','#63b8c7']));
   for(let x of [17,25])line(x,46,x-1,64,'#23203198');
   for(let j of [29,41,44,65,69])box(j<40||j>=65?15:6,j,j<40||j>=65?13:31,1,copper);
   if(!off){
     halo(21,56,55+S(t*6),s.patrol27?.dim>0?'#49657836':'#47d9ec6b');
     oval(21,55,2,4,spark);box(21,50,1,11,'#ffffff')
   }else if(s.patrol27?.dim>0){
     for(let j=0;j<9;j++)dot(21+S(j*.9+t*4)*3,55-j*2,'#a0adbf80')
   }
 }
 function window(g){
   const {box,line,edge,oval,dot,fill,disc,gradient,halo,rand}=pen(g);
   box(4,0,124,100,ink);border(g,8,3,116,93,'#100f1d',true);
   box(16,11,100,76,gradient(0,13,0,86,['#345665','#68a1a3','#d9dbb2','#ffdf96','#85433c']));
   for(let x=16;x<116;x++){
      let y=66+S(x*.16)*2.5+S(x*.06)*8+rand()*5;
      box(x,y,1,87-R(y),'#34424a');
      if(x%4===0)box(x,y+1,1,4,sea)
   }
   disc(66,48,26,'#efb765');disc(66,48,23,'#fde2a0');disc(66,48,16,spark);
   for(let i=0;i<32;i++){
      let a=i*PI/16;
      line(66+16*C(a),48+16*S(a),66+34*C(a),48+34*S(a),i%4?'#967048':'#61402f')
   }
   for(let i=0;i<185;i++){
      let a=i*PI/92;dot(66+34*C(a),48+34*S(a),ink);dot(66+33*C(a),48+33*S(a),gold)
   }
   for(let x of [27,104]){box(x,11,2,76,plum);for(let y of [21,48,75])fill([x+1,y-8,x+5,y,x+1,y+8,x-3,y],sea,ink)}
   box(2,91,128,7,ink);box(3,92,126,1,copper);box(7,94,118,1,warm)
 }
 function prop(g,img,s,t,o){
   const {id,x,y,h}=o,{box,oval,line,edge,dot,fill,disc,gradient,halo}=pen(g);
   if(!['furnace27','lamp27','lampB27','bench27','mould27'].includes(id))return false;
   g.save();g.translate(x-o.w,y-h);
   if(id==='furnace27')g.drawImage(tile(g,id,81,93,kiln),0,0);
   else if(id.startsWith('lamp'))lamp(g,o,s,t);
   else if(id==='bench27')g.drawImage(tile(g,id,75,52,workbench),0,0);
   else if(id==='mould27'){
      border(g,0,17,52,23,warm);border(g,6,12,40,22,'#191326');
      box(8,12,36,1,gold);
      // 光の届かない型には、三階へ運んだガラスの縁だけが残る。
      for(let X of [14,26,38])box(X-3,39,5,4,ink);
      disc(14,23,5,'#668295');disc(16,21,5,'#191326');line(10,25,13,27,'#91a1aa');
      disc(26,23,5,'#806054');disc(26,23,4,'#281926');line(23,20,27,18,copper);
      fill([38,17,40,21,44,21,41,24,42,28,38,26,34,28,35,24,32,21,36,21],'#90704c');dot(37,22,'#b08c6c');
   }
   g.restore();return true
 }


 // 鼻先、割れた作業前掛けの裾、短いおかっぱ。灯りの縁だけが輪郭を照らす。
 function shade(g,a,t,shatter,opacity){
   const {box,line,dot,oval,edge,fill,halo,rand}=pen(g);
   const small=a.child,side=a.dir===1||a.dir===3,back=a.dir===2;
   const b='#080813',c='#141420',rim='#3b4655',v='#232235';
   const wave=S(a.step/6.2),hem=R(S(t*2+(small?1:3))),left=a.dir===3;
   g.save();g.translate(R(a.x),R(a.y));g.globalAlpha=opacity;
   if(left)g.scale(-1,1);
   oval(0,0,small?7:9,2,'#00000888');
   oval(0,-1,5,1,'#030308ab');
   for(let j=0;j<11;j++){
      const u=(j*.38+t*.29)%1;
      const x=(rand()-.5)*13+S(j+t+u*3)+(side?-u*4:0),y=-u*17;
      box(x,y,1,1+rand()*4,'#11101d85')
   }
   // 足の位置も歩幅も二人別々。灯りが消えると両足とも影に溶ける。
   for(const h of [-1,1]){
      const x=side?R(wave*3*h):h*2,heel=wave*h<-.4?-2:-1;
      line(h*2,-10,x,heel-1,b);line(h*2-1,-10,x-1,heel-1,b);
      box(x-1,heel,side?4:3,1,b)
   }
   if(small){
     fill([-3,-18,2,-18,4,-12,5+hem,-7,6+hem,-5,3,-5,1,-4,-1,-6,-4,-4,-7,-5,-4,-12],b,b);
     edge([-2,-16,-4,-11,-5,-7],c);
     edge([1,-15,3,-10,3+hem,-7],c);
     if(!back){
       edge([3,-16,4,-13,6,-10],b);
       box(5,-12,2,4,b);dot(6,-9,v)
     }
     box(-2,-17,5,2,v);
     box(-1,-17,3,1,'#303040');
   }else{
     fill([-5,-20,-2,-23,2,-23,5,-19,4,-11,6,-7,1,-6,0,-11,-2,-6,-5,-6,-4,-12],b,b);
     edge([-5,-19,-7,-12,-7,-7],b);
     edge([-4,-19,-6,-12,-6,-7],b);
     line(-7,-14,-6,-18,c);dot(-7,-10,v);
     edge([4,-19,6,-15,5,-10,6,-8],b);
     box(5,-16,2,6,b);
     if(!back){edge([-3,-19,-1,-16,3,-17,3,-19],v);line(-3,-14,3,-14,c)}
     else edge([-3,-19,3,-14,1,-9],c);
     line(1,-11,1+hem,-7,c);dot(2,-6,v);
   }
   // 首は前へ落ち、子供の髪は襟にかかる。
   const h=small?-22:-27;
   g.translate(side?2:0,h+R(S(t*.92+(small?1:0))*.57));
   if(small){
     oval(0,0,6,5,b);
     box(-6,0,12,5,b);box(-5,3,9,3,b);
     box(-7,0,1,4,b);box(-7,3,1,2,rim);
     edge([-6,-1,-5,-3,-3,-5,2,-5],rim);
     edge([-4,-1,-5,1,-4,4],c);line(-2,-4,-2,-2,v);
     box(-3,5,1,1,v);dot(5,4,v);
   }else{
     oval(0,0,5,5,b);
     box(-3,1,7,5,b);
     edge([-4,-2,-2,-4,0,-5,2,-5,4,-3],rim);
     box(-5,1,1,3,c);line(-4,-3,-3,-1,v);
     if(side){box(4,-1,2,4,b);dot(6,2,c)}
   }
   if(!back){
      const light=k(abs(a.x-246)-104,12,147);
      const spec=light>.4?'#828388':'#bcded7';
      if(side)dot(4,1,spec);
      else{dot(-2,1,spec);dot(2,1,spec)}
   }
   if(shatter>0){
      for(let j=0;j<21;j++){
        const angle=j*2.4,len=shatter*rand()*36;
        line(0,9,len*C(angle),9+len*S(angle),j%3?b:'#c2c8d5')
      }
   }
   g.restore()
 }


 function over(g,img,s,t,m,x,y){
   const f=s.fx,u=f?.u||0,d=s.dusk,p=s.kids[0],{line,dot,oval,box,fill,edge,disc,gradient,halo,rand}=pen(g);
   if(m.key==='kiln27'){
     const a=s.patrol27,dead=f?.kind==='blackGlass27';
     if(!d.needle28){
       const i=R(1.8+1.8*S(t*4));
       halo(512,104,17,'#aaffe66a');
       line(512-i,104,512+i,104,spark);line(512,103-i,512,105+i,spark)
     }
     if(!d.dawn27&&a){
       if(a.dim>0){
         // 消灯した暗さを、袖と入口の床までつなぐ。
         box(0,0,m.w,247,'#070b265c');
         box(0,247,170,57,'#070b265c');
         box(338,247,230,37,'#070b265c');
         for(const who of a.folk){
           oval(who.x,who.y,who.child?6:8,2,'#06070b95');
           if(a.dim<1.1)shade(g,who,t,0,.40*smooth(1.1-a.dim,0,1.1))
         }
         for(let j of [183,330])halo(j,56,26,a.dim<1&&S(20*t)>0?'#ccfcf255':'#3bb0c929')
       }
       else {
         for(let j of [183,330]){
            halo(j,65,86,'#45bbd74d');fill([j-10,92,j+10,92,j+48,236,j-45,236],gradient(j,96,j,231,['#91d8e42d','#67bfff00']))
         }
         for(const [i,who] of a.folk.entries()){
           shade(g,who,t,dead&&i===f.caught?smooth(u,.01,.33):0,dead&&i===f.caught?.9:who.clear?.42+.14*(1-smooth(Math.hypot(who.x-p.x,who.y-p.y),18,66)):.28)
         }
       }
       if(dead){
         const q=smooth(u,.08,.41);
         for(let i=0;i<14;i++){
           const ang=i*2.4,l=q*(12+27*rand()),X=p.x+l*C(ang),Y=p.y-18+l*S(ang);
           line(p.x,p.y-19,X,Y,'#130c18');line(X,Y,X+S(ang+2)*8,Y+4,'#0a0b14');
           if(u>=.4)line(X,Y,X+S(ang+2)*8,Y+4,'#cdd4d3')
         }
         if(u>.38){
            for(let i=0;i<69;i++){
               const l=rand()*42,q=smooth(u,.4,.82),Y=R(p.y-16-S(q*PI)*l+22*q),X=R(p.x+(rand()-.5)*q*98);
               fill([X,Y,X-4+q*4,Y-4-rand()*6,X+4,Y-5],i%3?'#4b617a':'#bbd1d4',ink);dot(X,Y,spark)
            }
            box(x,y,416,312,'rgba(0,0,7,'+smooth(u,.61,.96)+')')
         }
       }
     }
   }
   // 廊下の先の朝。行きに使った扉にも同じ印を出してしまわないよう、
   // 帰り道の敷居だけから光を入れる。最後の影のときは玄関固有の影絵に渡す。
   if(!d.dawn27||m.key==='lantern27'||f?.kind==='third32')return;
   const o=House.wayHome(s)?.gate;
   if(!o)return;
   const X=o.x,Y=o.y,wood=o.stair||m.key==='passage';
   const reach=m.key==='foyer'?109:m.key==='passage'?86:wood?63:72;
   const w=wood?17:Math.min(21,o.w-4);
   const lean=m.key==='foyer'?21:m.key==='court'?-28:3;
   const end=Y+(wood?15:1),top=Y-reach;
   g.save();
   // 木の踏み板に光を残して段差を読めるようにする。
   if(m.key==='passage'){
      g.save();g.beginPath();g.rect(7,172,102,186);g.clip();
      fill([10,344,76,344,110,190,42,190],gradient(X,344,X,191,['#ffe6b117','#eec28100']));
      halo(76,252,87,'#edb8751c');g.restore()
   }
   halo(X,Y,wood?84:72,wood?'#ffcf8339':'#ffcd7032');
   fill([X-w,end,X+w,end,X+lean+w+17,top,X+lean-w-16,top],
      gradient(X,end,X,top,[wood?'#ffd9872f':'#ffda866e','#ffd17919','#fff2b400']));
   if(!wood)for(const a of [-.72,.4]){
      const x1=X+R(w*a);
      fill([x1,end,x1+3,end,x1+lean+R(a*22)+8,top,x1+lean+R(a*22),top],gradient(X,end,X,top,['#ffedb02f','#fffed500']))
   }
   if(wood){
      for(let i=0;i<4;i++){
         const yy=Y-9+i*7;
         line(X-w,yy,X+w,yy,['#edb26413','#edb26431','#ffd68459','#ffda8b96'][i])
      }
   }else{
      line(X-w,Y+1,X+w,Y+1,'#fff5cd');line(X-w,Y+2,X+w,Y+2,'#ffd580ae');
      line(X-w,Y+3,X+w,Y+3,'#e8ba5c99')
   }
   for(let i=0;i<8;i++){
      const q=(t*.22+i*.371)%1;
      dot(X+(i*25%37)-19+lean*q+2*S(3*q+i),Y-4-reach*q*.86,'rgba(255,238,174,'+(.6*S(q*PI))+')')
   }
   if(m.key==='foyer'){
      halo(298,65,130,'#ffeb9042');box(0,0,m.w,m.h,'#feb5790b')
   }
   g.restore()
 }
 return {prop,over}
})();




// 八月十一日、翌日。西の部屋には布、東には音だけが残る。
const August28=(()=>{
 const {pen,tile}=WindowArt,{PI,sin,cos,round:R,abs}=Math;
 const limit=a=>Math.max(0,Math.min(a,1));
 const ink='#130f1a',low='#291829',wood='#5c3431',amber='#c38246',pale='#ffe9ac',red='#8e3241';
 function figures(g,x,y,size,pair,lit){
   const {box,disc,fill,line,edge,dot}=pen(g);
   g.save();g.translate(x,y);g.scale(size,size);
   const dark=lit?'#382031':'#1a1521',light=lit?'#6b2e38':'#302335';
   if(pair){
     disc(-6,-24,3,dark);disc(-8,-23,2,dark);
     box(-7,-22,3,3,dark);
     fill([-9,-19,-7,-21,-4,-21,-2,-18,-4,-14,0,-4,-11,-4,-8,-14],dark);
     box(-8,-5,2,5,dark);box(-5,-5,2,4,dark);
     edge([-3,-19,0,-14,3,-11],dark);edge([-10,-18,-11,-12,-9,-10],dark);
     line(-8,-13,-5,-13,light);line(-8,-26,-5,-27,light)
   }
   const u=pair?7:0;
   disc(u,-14,3,dark);box(u-3,-14,7,4,dark);box(u-1,-11,3,4,dark);
   fill([u-2,-10,u+2,-10,u+5,-3,u-5,-3],light);
   for(let i of [-1,1]){
      box(u+i*2,-3,1,3,dark);line(u+i*2,0,u+i*3,0,dark);
      line(u+i*2,-10,u+i*5,pair?(i<0?-12:-7):-13,dark);
      if(!pair)box(u+i*5-1,-15,2,3,dark)
   }
   if(lit){dot(u-2,-15,'#ef6750');dot(u-1,-15,'#ffb977')}
   g.restore()
 }
 function silk(g,day,lit){
   const {box,edge,line,fill,oval,disc,gradient,rand,halo,dot}=pen(g);
   const c=day?'#ffc977':'#a2d3e7',shade=day?'#815139':'#565278';
   box(0,0,60,73,'#160f18');box(2,3,56,68,shade);box(3,4,54,66,'#2a1724');
   box(5,6,50,62,lit?gradient(0,7,0,70,day?['#4d2948','#f4a352','#a24443']:['#1c1c44','#6097b7','#324267']):'#2a1d32');
   const col=lit?c:'#886449';disc(30,18,7,col);
   if(!day)disc(33,16,6,lit?'#33456b':'#2a1d32');
   else for(let i=0;i<8;i++){
      const a=i*PI/4;line(30+cos(a)*9,18+sin(a)*9,30+cos(a)*11,18+sin(a)*11,col)
   }
   if(lit)halo(30,22,24,c+'60');
   for(let i=0;i<50;i++){
     const a=rand()*49+5,b=rand()*38+10;
     if(abs(a-30)>10||b>27)box(a,b,rand()*3+1,1,lit?c+'54':'#69506046')
   }
   for(let s of [-1,1]){
      const X=q=>30+s*q;
      box(X(22)-1,10,3,55,'#271626');
      for(let a=0;a<9;a++)line(X(22),52-a*4,X(12+rand()*8),48-a*4-rand()*6,low);
      if(day)for(let a=14;a<=22;a+=3)box(X(a),40,1,22,low)
   }
   figures(g,30,59,1,day,lit);
   box(5,60,50,6,'#241528');
   if(!day){box(6,36,48,2,'#241528');for(let a of [17,42])box(a,8,2,53,'#241528')}
   for(let a=7;a<67;a+=2)box(5,a,50,1,'#1c102624');
   for(let i=0;i<245;i++)dot(6+rand()*47,8+rand()*54,'#fcda9c21');
   if(!lit)box(5,29,50,37,'#211528b8');
   for(let a of [1,57]){box(a,2,1,68,shade);box(a,4,1,9,c)}
   for(let a of [1,69])box(2,a,56,1,lit?c:'#93664c')
 }
 function prop(g,img,s,t,o){
   const d=s.dusk,k=o.id,{box,line,edge,halo,dot,gradient}=pen(g);
   if(k==='day28'||k==='night28'){
      const left=k==='day28',on=left?d.starGold:d.starSilver;
      if(on)halo(o.x,o.y-40,54,left?'#ff9b5670':'#779feb72');
      g.drawImage(tile(g,k+!!on,60,73,z=>silk(z,left,on)),o.x-30,o.y-73);
      return true
   }
   if(k!=='cache28')return false;
   g.translate(o.x,o.y);
   const empty=d.needle28;
   const {oval,fill}=pen(g);
   // 現物の針が紙袋から少しのぞいている。取ったあとは紙袋のみ。
   for(const x of [-21,17]){box(x,-16,5,17,ink);box(x+1,-11,2,11,'#754538')}
   box(-24,-40,48,35,ink);box(-22,-38,44,31,'#835739');
   box(-20,-36,40,22,'#372539');box(-19,-35,38,20,gradient(0,-35,0,-15,['#1e1523','#403250']));
   for(let i=-17;i<=-8;i+=3){
      box(i,-33,2,19,i===-11?'#904636':'#775239');dot(i,-30,amber);dot(i,-17,amber)
   }
   oval(6,-25,10,10,'#13101e');oval(6,-25,8,8,'#302639');oval(6,-25,7,7,'#14121c');
   oval(6,-25,3,3,'#ab4833');dot(6,-25,'#ffc676');
   line(-1,-29,3,-32,'#605360');line(9,-18,13,-21,'#635965');
   box(-26,-16,52,10,ink);box(-25,-15,50,7,wood);line(-24,-15,24,-15,amber);
   box(-16,-15,32,14,'#2f171b');box(-15,-14,30,11,'#513139');
   fill([-11,-7,-9,-14,11,-13,8,-5],'#c2a878',ink);
   edge([-9,-14,-3,-10,11,-13],'#885b49');
   if(!empty)line(-5,-9,9,-11,'#dcdbd8');
   box(-16,-3,32,5,ink);box(-15,-3,30,3,wood);box(-2,-2,5,2,amber);
   return true
 }
 function over(g,img,s,t,m){
   const d=s.dusk,f=s.fx,{box,halo,line,fill,gradient}=pen(g);
   if(m.key==='cot26'&&d.needle28&&!d.lullaby28){
      let a=R(1.5+1.5*sin(4*t));line(219-a,98,219+a,98,pale);line(219,98-a,219,98+a,pale)
   }
 }
 function cloth(g,b,t){
    const {box,fill,halo,line,edge,disc,rand}=pen(g);
    g.drawImage(tile(g,'silk28',342,214,c=>{
       const {box,line,fill,rand}=pen(c);
       for(let j=0;j<214;j+=3)box(0,j,342,1,'#b9b0bc0b');
       for(let a=0;a<342;a+=3)box(a,0,1,214,'#03041819');
       for(let i=0;i<500;i++)box(2+rand()*336,3+rand()*206,1,1,'#ffdcb016');
       for(let k=0;k<2;k++){
         const x=k?297:45,color=k?'#7d7c9c':'#8e665b';
         line(x,8,x,206,color+'77');
         for(let i=0;i<17;i++){
           let j=11*i+15,s=(i%2?1:-1)*(k?1:-1);
           line(x,j,x+6*s,j-6,color+'6a');line(x+6*s,j-6,x+s,j-3,color+'93')
         }
       }
       for(let a=0;a<3;a++)for(let x=7;x<336;x+=2){
         let y=179+a*13+sin(x*.037+a*.65+2)*7;
         line(x,y,x+2,y-1,'#92749248')
       }
    }),37,44);
    g.save();g.globalAlpha=b.ended?.93:.48;
    figures(g,166,215,1.34,true,true);figures(g,252,215,1.34,false,true);
    for(let i=0;i<2;i++)halo(i?330:83,136,101,i?'#86c2da20':'#f1b66025');
    g.restore()
 }
 // 古い録音。音溝だけが回り、窓には後からもう一人、輪郭が浮かぶ。
 function record(g,t,f){
    const {line,box,fill,edge,disc,oval,gradient,rand,halo,dot}=pen(g);
    const u=f.u,h=limit(u*1.8);
    g.drawImage(tile(g,'aug28',416,312,z=>{
       const {box,disc,fill,edge,line,halo,gradient,rand}=pen(z);
       box(0,0,416,312,gradient(0,0,0,312,['#110f1a','#24162b','#0a0710']));
       for(let i=0;i<48;i++)box(22+i*8,2,1,210,i%3?'#322130':'#422632');
       box(200,6,170,207,'#0a0b13');box(205,11,160,194,'#6a443a');
       box(209,15,152,186,gradient(0,17,0,204,['#312445','#79374f','#dd7958','#ffbd65','#7b3d34']));
       disc(309,131,21,'#ffdb91');halo(309,128,78,'#ffc27676');
       for(let a=0;a<134;a++)box(210+rand()*141,25+rand()*116,4+rand()*9,1,'#ec83743f');
       for(let x=209;x<=360;x++){
         const y=143+5*sin(x*.065)+rand()*4;
         box(x,y,1,201-y,'#532436');box(x,y+11+6*sin(x*.135),1,205-y,'#301a26')
       }
       for(let i=0;i<8;i++)line(209+18*i,178,254+14*i,105,'#ffeabe0e');
       for(let x of [212,282,353]){box(x,15,5,188,'#21121b');box(x,15,1,188,'#955838')}
       for(let y of [89,190]){box(210,y,150,6,'#2a1622');box(210,y,150,1,'#ac6c42')}
       for(let j of [-1,1]){
         const a=j>0?364:205;
         for(let n=0;n<29;n++){
            const X=a-j*n,Y=12+n*3;
            line(X,4,a-j*11,Y,n%6<3?'#532233':'#763541');
            line(a-j*11,112,a-j*n,205,n%6<3?'#552136':'#703040')
         }
         box(a-j*9-10,102,23,6,'#9b5e3c');box(a-j*9-10,104,23,1,pale)
       }
       box(0,207,416,105,'#0c0710');box(30,208,353,3,'#6f3830');
       for(let j=0;j<4;j++)box(28+j*2,52+j*3,184-j*4,144-j*6,[ink,wood,amber,low][j]);
       box(37,65,165,118,gradient(37,68,203,186,['#623229','#3b1d24','#8e4c34']));
       for(let y=0;y<28;y++)box(38+rand()*70,68+rand()*111,rand()*89,1,'#3516274b');
       box(39,190,163,11,wood);box(38,190,166,1,amber);box(86,194,72,4,low);
       for(let k=0;k<3;k++)box(96+k*23,194,4,4,amber);
    }),0,0);
    halo(280,127,112,'#ffa65524');
    figures(g,266,182,2.74,true,true);
    if(f.page>=3){g.save();g.globalAlpha=f.page===4?1:limit((t-f.t0)*.56)*.8;figures(g,317,178,2,false,false);g.restore()}
    const a=f.page>=4?0:t*4.3;
    const x=112,y=125;
    oval(x,y+4,63,49,ink);oval(x,y,63,49,'#150f19');
    for(let i=0;i<205;i++){
      const z=i*2.4,q=18+rand()*42;
      line(x+cos(z)*q,y+sin(z)*q*.76,x+cos(z+.11)*q,y+sin(z+.11)*q*.76,'#44304388')
    }
    oval(x,y,20,15,red);oval(x,y,18,13,'#e5894c');oval(x,y,17,12,'#923a35');
    oval(x,y,3,3,ink);dot(x,y,pale);
    for(let i=-3;i<=3;i++)line(x+9*cos(a)+i,y+7*sin(a),x+13*cos(a)+i,y+10*sin(a),pale);
    for(let i=0;i<6;i++){
      const xx=x+cos(-1.13+i*.06)*46,yy=y+sin(-1.13+i*.06)*35;
      line(xx,yy,xx+6,yy-10,'#ffddaa2c')
    }
    const arm=limit(u*8),end=166-arm*15-Math.max(0,u-.2)*17;
    disc(188,82,10,ink);disc(188,82,8,amber);disc(188,82,5,low);
    for(let j=-3;j<4;j++)line(188+j,81,end+j,150,[ink,wood,amber,pale,amber,wood,ink][j+3]);
    disc(end,150,10,ink);disc(end,150,8,amber);disc(end,150,7,wood);disc(end,150,4,low);
    if(!h)return
 }
 function board(ctx,img,s,t){
   const f=s.fx;if(f?.kind!=='record28')return;
   const k=ctx.canvas.width/416;ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(k,k);
   record(ctx,t,f);ctx.restore()
 }
 return {prop,over,board,cloth}
})();



// 同じ玄関の裏側。中央の柱は視界を遮るが、歩調は変わらない。
const Passage31=(()=>{
 const {sin,cos,PI,round:R,floor:F}=Math, pen=g=>WindowArt.pen(g);
 function post(g,x,y){
   const {box,disc}=pen(g);
   box(x-4,y-29,9,30,'#190f20');box(x-3,y-26,7,25,'#3d2830');box(x-3,y-26,2,25,'#74483c');
   box(x-6,y-30,13,5,'#190e18');box(x-6,y-30,13,1,'#c08056');box(x-5,y-29,10,1,'#814841');
   disc(x,y-34,4,'#1c1020');disc(x-1,y-35,3,'#854036');disc(x-2,y-36,1,'#ffb464');
   box(x-6,y-4,13,5,'#241624');box(x-5,y-4,11,1,'#915443')
 }
 function rail(g,l,r,y){
   const {box,dot,line}=pen(g),n=R((r-l)/9);
   box(l,y-21,r-l,3,'#160e1c');box(l,y-22,r-l,1,'#d78e63');box(l,y-21,r-l,1,'#76443c');
   for(let i=1;i<n;i++){
     let x=R(l+i*(r-l)/n);
     box(x-1,y-19,3,17,'#1b1020');box(x-1,y-19,1,16,'#5c3640');
     if(i%2){line(x-4,y-14,x,y-18,'#1b1020');line(x-4,y-14,x,y-8,'#1b1020');line(x+4,y-14,x,y-18,'#1b1020');line(x+4,y-14,x,y-8,'#1b1020');dot(x-1,y-15,'#b86641')}
   }
   box(l,y-4,r-l,5,'#120e1e');box(l,y-4,r-l,1,'#8e4d44');
   post(g,l,y);post(g,r,y)
 }
 function runner(g,x,y,w,h,c1,c2){
   const {box,line,dot,rand,fill,oval}=pen(g);
   box(x-2,y-2,w+4,h+5,'#0e09197f');box(x,y,w,h,c1);
   for(let j=0;j<h*w*.094;j++)box(x+rand()*(w-2),y+rand()*(h-1),rand()*2,1,j%2?'#130e2348':'#ffcfac18');
   for(let i=0;i<2;i++){
     let X=i?x+w-9:x+8;
     for(let a of [0,1,5,7])box(X+(i?1:-1)*a,y,1,h,a===1?'#150f245f':c2);
     for(let j=y+7;j<y+h-4;j+=7){
       box(X+(i?2:-3),j,2,3,c2);dot(X+(i?1:-1),j+1,c2);dot(X+(i?4:-4),j+1,c2)
     }
   }
   for(let i=0;i<w;i+=2){
     box(x+i,y-2,1,2+rand()*2,c2);box(x+i,y+h-1,1,2+rand()*3,c2)
   }
   for(let j=y+14;j<y+h-7;j+=25){
     let k=x+R(w/2);
     fill([k-10,j,k,j-7,k+10,j,k,j+7],c2+'42');fill([k-6,j,k,j-4,k+6,j,k,j+4],c1);
     box(k-1,j-1,3,3,c2+'5c')
   }
 }
 function court(g){
   const {box,line,rand,dot,disc,gradient,halo,fill,oval}=pen(g);
   // 視線の抜け。階下の扇形の色窓を、ひとつ上の階から小さくのぞく。
   box(114,184,148,60,'#110e1b');box(114,184,148,60,gradient(114,188,114,242,['#130f1b','#282037','#20152b']));
   for(let i=0;i<10;i++)box(117+15*i,189,1,54,'#75544422');
   for(let i=0;i<3;i++){
      let x=164+i*24,y=220,k=['#88caee','#ffc67a','#ceacca'][i];
      halo(x,y,40,k+'59');disc(x,y-8,11,'#0b0817');box(x-11,y-8,23,25,'#0b0817');
      disc(x,y-8,9,k+'65');box(x-9,y-8,19,25,k+'79');
      box(x,y-8,1,25,'#261d36');box(x-9,y+6,19,1,'#2b1c28');
      disc(x,y-6,7,'#2c1e35');
      if(!i){disc(x,y-6,5,k);disc(x+2,y-8,4,'#2c1e35')}
      else if(i===1){disc(x,y-6,4,k);for(let j=0;j<8;j++)dot(x+6*cos(j*PI/4),y-6+6*sin(j*PI/4),'#fde6a9')}
      else fill([x-5,y-8,x-1,y-8,x,y-12,x+2,y-8,x+6,y-8,x+3,y-5,x+4,y-1,x,y-3,x-4,y-1,x-2,y-5],k)
   }
   for(let X of [112,255]){
     box(X,180,10,66,'#100d20');box(X+1,181,3,65,'#5a3c3c');box(X,181,1,65,'#926348')
   }
   rail(g,114,262,184);
   // 階段から来て左手奥に、子供の遊んだ道筋が残る。
   runner(g,30,153,42,139,'#243342','#7a6250');

   const x=398;
   for(let o=0;o<3;o++){
     let X=x+o*21-21;
     box(X-11,16,22,77,'#1e1320');box(X-10,18,20,74,'#693539');
     box(X-9,19,17,71,gradient(0,19,0,90,['#30213b','#97404a','#ff9756','#5b2440']));
     for(let j=0;j<34;j++){
        let a=rand()*16,b=rand()*50;
        box(X-8+a,21+b,3,1,'#f1825f42')
     }
     for(let k of [34,62,78])box(X-9,k,17,2,'#422339');
     for(let j=0;j<109;j++)box(X-8-j*.4,99+j,16+j*.08,1,'rgba(244,107,61,'+(.22*(1-j/109))+')')
   }
   box(x-36,90,73,6,'#1b111a');box(x-35,90,71,1,'#ac6150');
   halo(396,71,92,'#f679472b');
 }
 function room(g,img,m,a){
   g.save();g.imageSmoothingEnabled=false;
   const {box,gradient,halo,line,dot,fill,rand}=pen(g);
   if(m.key==='court'){court(g);g.restore();return}
   runner(g,42,116,83,243,'#4d2030','#875438');
   // 西廊下の腰壁の細い明かり。窓の反対側は黒い板張り。
   for(let i=0;i<3;i++){
      const Y=174+i*58;
      for(let j=0;j<41;j++)box(4+j,Y-R(j*.42),1,18,'rgba(255,157,83,'+(.176*(1-j/41))+')');
      box(3,Y-13,3,40,'#141223');box(4,Y-11,1,36,'#97503d')
   }
   for(const [L,U,Y] of [[153,456,187],[560,701,242],[795,924,242]]){
      box(L,Y,U-L,5,'#180e18');box(L,Y,U-L,1,'#7b4e36');
      box(L,Y+5,U-L,15,gradient(L,Y,L,Y+21,['#21151e','#07050e']));
      for(let i=L;i<U;i+=16)box(i,Y+6,1,10,'#100912')
   }
   // 同じ木目、同じ壁材。玄関の間に差し込む光だけが異なる。
   const L=572,U=924;
   g.save();g.beginPath();g.rect(L,0,352,242);g.clip();
   for(let y=96;y<242;y+=26)for(let x=L-y*73%156;x<U;x+=156)g.drawImage(img.boards,x,y);
   box(L,96,352,146,'#3615244a');
   for(let x=L+3;x<U;x+=12)g.drawImage(img.panel,x,10);
   box(L,9,352,63,'#56333b93');
   for(const x of [L+10,U-19])g.drawImage(img.column,x,4);
   for(let [y,ht,col] of [[0,9,'#21191c'],[5,1,'#957052'],[11,2,'#3d2821'],[70,2,'#452b27'],[72,1,'#a37b4a'],[94,4,'#2d1b18'],[95,1,'#75503b']])box(L,y,352,ht,col);
   for(let x of [L,U-10]){
      box(x,0,10,242,'#21181c');box(x+2,5,5,232,'#50362c');box(x+3,6,1,230,'#8d6646')
   }
   box(L,97,352,66,gradient(L,97,L,163,['#140a16a0','#140a1600']));
   box(L,98,352,145,gradient(L,97,U,97,['#421e454b','#862a2909','#1e0e25a0']));
   for(const o of m.solid.filter(o=>o.x>L)){
      for(let i of [0,2,4])pen(g).oval(o.x-2,o.y-o.d*.28,o.w+8-i,o.d*.57+6-i*.55,'#17071135')
   }
   g.restore();
   for(const [xx,end] of [[572,701],[795,923]]){
      box(xx,238,end-xx,5,'#21131d');box(xx,238,end-xx,1,'#785141')
   }
   for(const x of [701,789]){
      box(x,237,7,32,'#1c0f1b');box(x+1,237,1,32,'#86543e');
      box(x-1,230,9,10,'#170e1a');box(x,231,7,1,'#dab382');box(x+1,232,5,5,'#57322b')
   }
   for(let y of [241,247,253,259,265]){
      box(708,y,81,6,'#392127');box(708,y,81,1,'#9c6247');box(708,y+1,81,2,'#593532');
      for(let j=0;j<9;j++)box(709+rand()*72,y+2+rand()*3,rand()*6,1,'#e6954619')
   }
   // 人が１人通れる渡りで床板を継ぐ。下には更に冷たい色の部屋。
   for(const [x,y,w,h] of [[153,207,303,179],[560,350,240,46]]){
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
      box(x,y,w,h,'#07060e');
      for(let k=0;k<10;k++){
         const X=x+k*52;
         box(X,y,3,h,'#211420');box(X+1,y,1,h,'#48242b');
         box(X+8,y+8,38,51,'#120e21');box(X+9,y+10,36,48,gradient(0,y+10,0,y+58,['#231938','#452d40','#964334']));
         box(X+26,y+10,3,48,'#180d1a');box(X+9,y+24,36,2,'#20111b');
         line(X+20,y+13,X+10,y+36,'#f6cccc2a')
      }
      box(x,y,w,h,gradient(x,y,x,y+82,['#05050dc5','#05051292','#030309ff']));g.restore()
   }
   // 後ろ側の細い廊下は、暗がりに隠れないよう銅の縁取りを入れる。
   for(let x of [462,552]){box(x,188,2,78,'#110818');box(x,188,1,78,'#ab6849')}
   for(let [x,u,y] of [[465,789,344],[560,701,267]]){
      box(x,y,u-x,3,'#180d1a');box(x,y,u-x,1,'#84593b')
   }
   halo(513,139,126,'#c9562e34');halo(740,266,78,'#df854740');
   g.restore()
 }
 function figure(g,img,p){
   const col=p.go?[0,1,2,1][F(p.distance/7)%4]:1,row={down:0,left:2,right:1,up:3}[p.dir];
   g.save();g.imageSmoothingEnabled=false;
   g.globalAlpha=p.alpha;g.translate(R(p.x),R(p.y));g.scale(-1,1);
   g.drawImage(img.akari,col*32,row*32,32,32,-16,-31,32,32);
   g.restore()
 }
 function under(g,s,t,m,x,y){
   const {dot,line,box,halo,oval,disc,fill,gradient}=pen(g);
   if(m.key==='court'){
     if(s.dusk.dawn27)halo(66,100,52,'#ffcd701c');
     return
   }
   if(x<137)return;
   const dawn=s.dusk.dawn27;
   halo(748,109,55,dawn?'#ffd58576':'#ffd16338');
   box(731,98,34,1,'#ffdd97');
   for(let j=0;j<9;j++)box(730-j,100+j,36+j*2,1,'rgba(251,174,98,'+(.25-j*.027)+')');
   // 窓枠が床に落とす四本の光。
   for(let j=0;j<136;j++){
      if((j+17)%54<4)continue;
      let x=597+j*.52;
      for(let i=0;i<4;i++)box(x+i*(14+j*.016),98+j,12+j*.016,1,
        'rgba('+(dawn?'255,233,173,':'255,119,54,')+(.42*Math.max(0,1-j/136))+')')
   }
 }
 function object(g,s,t,o,img){
   const {box,line,oval,dot,disc,fill,halo,gradient}=pen(g),x=o.x,y=o.y;
   if(o.id==='paper29'){
      Letters33.paper(g,o,s,t)
   }else if(o.id==='gallery29'){
      rail(g,114,262,249)
   }else if(o.id==='echoStair31'){
      // 途中まで描かれた階段。額縁の上辺が上り先を塞ぐ。
      box(x-25,y-87,50,79,'#170e1d');box(x-24,y-86,48,79,'#442831');
      box(x-21,y-83,42,72,'#6b4341');
      g.drawImage(img.stairs,0,25,46,65,x-23,y-65,46,65);
      for(let i=0;i<23;i++){
        const X=x-21+i*2,Y=y-72+R(3*sin(i*1.3));
        box(X,Y,2,14+2*sin(i*.4),'#30202d');
        box(X,Y-3,1,3+i%7,'#442935');box(X,Y,1,7,'#221724');
        line(X,y-62,X,y-12,'#48213a1d')
      }
      box(x-26,y-89,52,3,'#20121e');box(x-26,y-89,52,1,'#d28d57');
      box(x-24,y-84,48,1,'#7b4b35')
   }else if(o.id==='amber31'){
      g.save();g.translate(x+30,y-69);g.scale(-1,1);
      g.drawImage(img.window,0,0);
      if(!s.dusk.dawn27){
          box(5,3,49,61,'#8119364d');
          box(13,3,33,59,gradient(0,3,0,62,['#4a2550','#e06045','#ffb960','#391f30']));
          for(let i=0;i<2;i++){
            for(let j=13;j<46;j++){
               const u=R(45+i*7+2*sin(j*.7)+sin(j*1.72));
               box(j,u,1,62-u,i?'#211326':'#582039')
            }
          }
          disc(35,35,5,'#ffe69b');halo(35,35,22,'#ffce6999');
          for(let j of [13,23,34,44])box(j,3,2,59,'#25131c');
          for(let j of [3,22,40,60])box(13,j,33,2,'#351721')
      }
      g.restore()
   }else return false;
   return true
 }
 function over(g,s,t,m,x,y){
   if(m.key!=='arch26')return;
   const {box,halo,line,dot,gradient}=pen(g);
   if(x>130){
      const dawn=s.dusk.dawn27;
      g.save();g.beginPath();g.rect(572,0,352,242);g.clip();
      halo(623,72,115,dawn?'#ffe18367':'#ff643948');
      for(let i=0;i<18;i++){
         const a=(t*3+5*i)%103;
         dot(607+(i*13%47)+a*.53,101+a,'#ffd67d8a')
      }
      const a=t-(s.trace31?.knock??-50);
      if(a>=0&&a<2){
         const z=.8*Math.max(0,Math.min(1,2-a));
         g.globalAlpha=z;
         for(const X of [811,828]){
            if(X>820&&a<.24)continue;
            box(X-2,72,5,4,'#351b2b');box(X-2,69,1,4,'#311627');
            box(X,68,1,5,'#311627');box(X+2,69,1,4,'#311627');
            line(X-2,75,X+1,76,'#dc8165')
         }
      }
      g.restore();
      halo(640,322,88,'#22557a26')
   }
   g.save();g.beginPath();g.rect(x,y,416,312);g.clip();
   const center=s.kids[0];
   const a=g.createRadialGradient(center.x,center.y-22,46,center.x,center.y-22,277);
   a.addColorStop(0,'#12071a00');a.addColorStop(1,'#070318a3');box(x,y,416,312,a);
   g.restore()
 }
 return {room,under,object,over,figure}
})();


// ４階。紙のうさぎと、ポケットに残された手紙。
const Letters33=(()=>{
 const {tile,pen}=WindowArt,{round:R,sin,PI}=Math;
 const ink='#201322',wood='#734333',brass='#d99b56',cream='#ffe6b8';
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 function fold(g,light){
    return tile(g,'origami33'+light,19,21,c=>{
      const {fill,line,edge,dot}=pen(c);
      const [base,bright,shade,reverse,outline]=light?
        ['#ebd5a7','#fff2cb','#b68e7a','#fffbe4','#72565b']:
        ['#dd3a3c','#ff7055','#91243a','#ffbc83','#501c30'];
      fill([9,11,3,0,7,2,11,8,11,0,14,3,13,10,18,16,12,20,6,20,0,15,4,10],base,ink);
      fill([4,2,8,5,10,10],bright);line(5,2,9,10,reverse);
      fill([11,2,13,4,12,10,10,10],shade);line(11,2,11,8,bright);
      fill([1,15,5,10,13,10,17,16,11,19,7,19],bright);
      fill([1,15,6,12,14,11,17,16,11,19,7,19],base);
      fill([2,16,6,16,7,19],shade);fill([13,19,13,15,17,16],shade);
      edge([1,15,5,10,12,10],reverse);line(13,10,17,15,bright);
      line(7,19,12,19,bright);dot(5,14,ink);dot(13,14,ink);
      line(8,16,10,16,outline);dot(9,17,outline);dot(8,15,reverse);
    })
 }
 function icon(g,x,y){
    g.save();g.imageSmoothingEnabled=false;g.drawImage(fold(g,false),x-13,y-15,26,29);g.restore()
 }
 function paper(g,o,s,t){
    const {x,y}=o,{oval,box,dot,line,halo}=pen(g);
    oval(x,y-1,12,3,'#160e1a82');
    for(const X of [x-8,x+5]){
       box(X,y-11,4,12,ink);box(X+1,y-8,2,8,wood);box(X+1,y-3,1,2,'#ab7350')
    }
    box(x-9,y-11,19,5,ink);box(x-7,y-10,15,2,'#623931');line(x-5,y-9,x+4,y-9,'#a2694b');
    box(x-11,y-16,23,6,ink);box(x-10,y-15,21,4,'#815442');box(x-10,y-13,21,1,brass);
    box(x-9,y-15,19,2,'#b07b58');
    if(s.dusk.rabbit33&&!s.dusk.letter33)return;
    const a=s.fx?.kind==='take33'?s.fx.u:0,white=!!s.dusk.letter33;
    const Y=y-14-R(12*ease(a/.7)),X=x+R(3*a);
    halo(x,Y-5,19,white?'#ffd99634':'#ff69433c');
    g.save();g.globalAlpha*=1-ease((a-.55)/.45);g.imageSmoothingEnabled=false;
    g.drawImage(fold(g,white),X-7,Y-16,15,16);
    if(sin(t*2.45)>.91){dot(X-3,Y-14,'#fff7c8');dot(X-4,Y-13,'#fff7c8')}
    g.restore()
 }
 function coat(g,o,s){
    const {box,oval,fill,line,disc,dot,edge,halo}=pen(g),x=o.x,y=o.y;
    const u=s.fx?.kind==='tuck33'?s.fx.u:0;
    const pull=R(4*sin(PI*ease((u-.42)/.55)));
    const red=s.dusk.letter33||u>.32;
    g.save();g.translate(x-21,y-78);
    oval(21,77,21,3,'#09031268');oval(21,76,15,2,'#08021272');
    box(19,4,5,71,ink);box(20,4,3,70,wood);box(20,4,1,68,brass);
    disc(21,4,4,ink);disc(21,4,3,wood);disc(20,3,2,brass);dot(19,2,cream);
    for(let i=0;i<2;i++){
       g.save();if(i){g.translate(42,0);g.scale(-1,1)}
       edge([20,65,15,71,8,73,6,76,11,76,13,74,21,70],ink);
       edge([21,66,15,72,9,74,8,75],wood);line(18,69,13,72,brass);
       edge([19,10,10,10,6,6,5,8,9,12,21,13],ink);
       edge([19,11,10,11,6,8],brass);disc(6,7,1,brass);g.restore()
    }
    const seam='#4b2033',wine='#803145',redcloth='#ac4650',hem='#d97359';
    // 一瞬だけ小さな手に引かれたように袖口が伸びる。
    fill([10,14,17,11,26,11,33,15,38,25,40,42,34,44,29,34,35,59,29,62,12,62,6,59,11,34,8,42+pull,1,40+pull,4,22],seam,ink);
    for(let i=0;i<2;i++){
       const v=i?0:pull;g.save();if(i){g.translate(41,0);g.scale(-1,1)}
       fill([9,16,13,15,12,26,7,38+v,3,37+v,5,23],wine);
       edge([3,36+v,6,21,10,16,14,14],i?redcloth:hem);
       edge([6,35+v,9,29+v,9,22],redcloth);
       fill([2,37+v,9,39+v,8,43+v,1,41+v],'#c28473',ink);
       line(2,38+v,8,40+v,cream);line(2,40+v,7,41+v,'#eab288');
       if(!i)edge([4,34+v,7,36+v,3,36+v],'#572336');
       g.restore()
    }
    fill([11,16,18,12,26,12,31,16,29,25,28,33,34,58,30,60,11,60,7,58,13,32],wine,ink);
    fill([11,17,20,16,19,31,13,31],redcloth);fill([13,34,19,34,18,59,13,59,14,49,10,56,8,56],redcloth);
    fill([22,34,27,34,28,48,25,45,27,59,21,59],redcloth);
    edge([13,16,11,19,13,29],hem);edge([13,34,8,56,8,58,13,60,27,60,33,58],hem);
    line(20,20,20,59,seam);line(21,20,21,58,'#cf6254');
    fill([15,13,19,11,24,11,28,14,21,25],seam);
    fill([15,12,20,18,18,22,14,21,12,17],'#deb18f',seam);
    fill([26,12,22,18,23,22,27,21,29,17],'#dab292',seam);
    edge([13,18,14,20,17,21,19,19],cream);edge([23,20,25,21,28,18],cream);
    box(13,31,16,4,seam);box(13,31,16,1,hem);box(18,31,6,4,brass);box(19,32,4,2,seam);dot(18,31,cream);
    for(const y of [22,27,38,46,54]){disc(20,y,1,seam);dot(20,y-1,cream);dot(20,y,brass)}
    for(const x of [26,28])box(x,23,1,3,cream);box(25,24,5,1,cream);dot(27,24,brass);
    for(const X of [11,23]){
       fill([X,39,X+7,38,X+8,46,X+3,48,X,46],wine,seam);
       line(X,39,X+7,38,hem)
    }
    const X=15,Y=39;
    if(u>0&&u<.56){
       const a=ease(u/.56);
       g.drawImage(fold(g,true),X-3,Y-5,7,8);
       g.drawImage(fold(g,false),X-5-R((1-a)*11),Y-7-R(12*sin(a*PI)),10,11)
    }else g.drawImage(fold(g,!red),X-4,Y-6,9,10);
    box(11,39,8,6,redcloth);line(11,39,18,39,'#eda575');line(12,45,16,46,wine);
    if(!red&&s.dusk.rabbit33)halo(14,37,9,'#ffd6942f');
    g.restore()
 }
 // 色鉛筆の絵。窓は最初も同じところにある。
 function portrait(g,changed){
    const {box,edge,line,disc,dot,fill,rand}=pen(g);
    box(5,5,56,49,'#e3cb9d');
    for(let i=0;i<100;i++)line(6+rand()*52,6+rand()*46,8+rand()*50,8+rand()*42,'#9d6a4e0b');
    for(let j=0;j<4;j++)line(8,48+j,58,46+j,'#78805790');
    const blue='#506081',red='#a13c46',hair='#523136',ochre='#cb8c44';
    box(7,11,15,21,'#9c9983');box(8,12,13,19,'#b3b7a0');
    for(let i of [8,14,21])line(i,11,i,31,'#806451');
    for(let i of [11,19,31])line(8,i,21,i,'#806451');
    if(changed){
       disc(15,23,5,hair);disc(15,24,3,'#e6b287');box(11,27,9,4,blue);
       dot(14,24,ink);dot(17,24,ink);box(10,20,5,2,red);box(9,19,2,4,red)
    }
    disc(53,13,4,ochre);disc(53,13,3,'#f2a443');
    for(const [x,y,r,c] of [[32,17,6,red],[48,28,4,blue]]){
       disc(x,y,r,hair);disc(x,y+2,r-1,'#edc292');dot(x-2,y+2,hair);dot(x+1,y+2,hair);
       line(x-1,y+4,x+1,y+4,red);
       fill([x,y+r,x-r-1,42,x+r+1,42],c,c);
       edge([x-3,y+r+2,x,y+r+4,x+3,y+r+2],'#fff1c1');
       line(x-2,43,x-3,48,hair);line(x+2,43,x+3,48,hair)
    }
    disc(27,12,3,hair);edge([31,24,24,34,25,36],red);edge([34,25,41,32,41,34],red);
    box(32,35,6,4,'#812538');line(36,36,44,33,blue);line(36,37,45,34,blue);
    if(!changed){box(44,23,5,2,red);box(44,22,2,4,red)}
    g.drawImage(fold(g,true),32,30,7,7);line(32,36,38,36,red);
    edge([50,33,55,36,56,38],blue);disc(38,35,1,'#efb985')
 }
 // ２通の散歩の絵は同じ構図で、リボンの位置だけが違う。
 function letter(g,page){
    const {rand,box,line,dot,fill,edge,oval,disc}=pen(g);
    const answer=page==='answer',red=page==='red';
    const shade=red?'#983644':answer?'#8c7864':'#aa886b',back=red?'#d64348':'#f2e2ba';
    const sheet=answer?'#ddc6a2':red?'#ffdbc2':'#f5e3b9';
    const hair='#513034',brown='#784137',rust='#ad5346',blush='#e78463',moss='#657750',green='#85934e',blue='#466185',sky='#6593ad',ruby='#bd2539',sun='#df8237';
    fill([1,4,108,0,260,4,264,164,12,168,3,164],shade);
    fill([2,4,108,0,259,4,263,162,12,166,3,164],back);
    fill([5,6,109,3,257,6,260,160,13,164,6,162],sheet);
    fill([237,6,257,6,257,21],shade);fill([238,6,257,6,257,19],back);
    fill([6,146,22,163,6,162],back);line(6,146,22,163,shade);
    for(let i=0;i<2100;i++)box(9+rand()*244,8+rand()*151,1+rand()*2,1,i%3?'#fff4c541':'#65373411');
    // 色鉛筆の筋をドットで重ねる。ページを読み直しても紙目はそのまま。
    function pencil(A,c,n=2,a=.93){
       g.save();g.globalAlpha*=a;
       for(let i=2;i<A.length;i+=2){
          const x=A[i-2],y=A[i-1],dx=A[i]-x,dy=A[i+1]-y,m=Math.max(1,Math.abs(dx),Math.abs(dy));
          for(let j=0;j<=m;j++){
             const X=x+j*dx/m,Y=y+j*dy/m;
             if(rand()<.96)box(X,Y,n,n,c);
             if(rand()<.58)dot(X+rand()*(n+2)-1,Y+rand()*(n+2)-1,c)
          }
       }
       g.restore()
    }
    function chalk(a,c){
       g.save();g.globalAlpha*=.5;fill(a,c);g.restore();
       pencil([...a,a[0],a[1]],c,2,.88)
    }
    function bow(x,y){
       chalk([x-9,y-5,x,y-1,x+6,y-5,x+8,y+3,x,y+1,x-7,y+4],ruby);
       pencil([x-1,y,x-3,y+6],ruby,3);disc(x,y,2,ruby)
    }
    function child(x,y,ribbon,smile){
       oval(x,y,16,15,hair);oval(x+1,y+3,12,12,'#f3bc88');
       for(let i=-14;i<=14;i+=2){
          const h=Math.sqrt(14*14-i*i);
          pencil([x+i,y-h,x+i-1,y-4+Math.abs(i*.26),x+i-1,y+(Math.abs(i)>10?11:0)],brown,2,.78);
       }
       for(const i of [-5,5]){disc(x+i,y+4,1,hair);if(smile)disc(x+i*2/1.4,y+7,2,blush)}
       if(smile)edge([x-3,y+8,x-1,y+9,x+1,y+9,x+3,y+8],rust);
       if(ribbon)bow(x-12,y-8)
    }
    if(!answer){
       for(let i=0;i<8;i++)pencil([14,136+rand()*9,95,137+rand()*8,246,135+rand()*8],i%2?green:moss,1,.52);
       for(let i=0;i<37;i++){
          const x=15+rand()*228,y=132+rand()*10;
          pencil([x-2,y-4,x,y,x+1,y-5],green,1,.75)
       }
       for(const x of [29,48,217,229]){
          pencil([x,139,x-1,120],moss,1);pencil([x-6,128,x,134,x+6,126],moss,1);
          for(let i=0;i<5;i++)disc(x+4*sin(i*1.26),120+4*Math.cos(i*1.26),2,x%2?rust:sun);
          disc(x,120,2,'#f2d16f')
       }
       for(let i=0;i<11;i++){
          const a=i*2*PI/11;pencil([222+sin(a)*14,31+Math.cos(a)*14,222+sin(a)*19,31+Math.cos(a)*19],sun,2,.75)
       }
       disc(222,31,11,sun);disc(222,31,9,'#e9a542');
       for(let i=0;i<6;i++)pencil([215,26+2*i,228,27+2*i],sun,1,.66);
       // 左手の家と窓。
       pencil([10,39,48,15,98,45],rust,3);pencil([14,39,49,19,93,45],rust,2);
       pencil([20,37,19,100,85,101,85,38],brown,2);
       chalk([30,44,76,43,77,91,29,91],red?'#575670':sky);
       pencil([30,44,77,44,77,91,30,91,30,44],brown);
       pencil([53,45,54,90],brown,2);pencil([30,59,76,58],brown);
       if(red){
          child(54,72,true,false);
          chalk([49,86,59,86,68,95,43,95],blue);box(30,93,46,7,sheet);
          pencil([32,60,45,47],cream,1,.9);pencil([63,88,75,77],cream,1,.9)
       }else{
          pencil([35,79,48,66],cream);pencil([62,77,69,70],cream,1)
       }
       pencil([26,92,80,91],brown,3);
       // お母さん。襟と花の刺繍は部屋のコートと同じ。
       pencil([117,108,115,134,110,135],brown,3);pencil([133,110,136,135,144,134],brown,3);
       chalk([119,54,134,54,141,65,136,77,148,113,100,113,113,77,110,66],rust);
       for(let i=0;i<15;i++)pencil([115+rand()*18,60+rand()*3,106+i*2.7,109+rand()*3],ruby,2,.49);
       pencil([117,55,124,66,133,54],cream,3);
       pencil([124,66,124,110],brown,1);pencil([113,78,137,77],brown);
       for(let j=0;j<4;j++)disc(125,68+10*j,1,cream);
       pencil([132,65,132,71],cream,2);pencil([129,68,135,68],cream,2);
       pencil([114,63,98,87,98,93],rust,5);disc(99,98,3,'#dc935c');
       oval(125,37,20,19,hair);disc(108,24,9,brown);oval(126,39,16,16,'#f2bd89');
       for(let i=-18;i<=16;i+=3){
          pencil([124+i,39-Math.sqrt(360-i*i),124+i-2,26+Math.abs(i-7)*.55,124+i-5,27+Math.abs(i-7)*.6],brown,3);
       }
       for(const i of [-6,6]){disc(126+i,40,1,hair);oval(126+i*1.6,45,3,2,blush)}
       edge([122,46,125,48,127,48,130,46],rust);
       line(122,45,124,45,'#f2bd89');
       pencil([171,118,171,136,165,136],brown,3);pencil([185,119,187,135,193,135],brown,3);
       chalk([171,87,185,88,196,120,160,121],blue);
       for(let i=0;i<10;i++)pencil([174+i,92,163+i*3,118],sky,2,.66);
       pencil([171,89,177,95,184,89],cream,2);pencil([183,90,201,105],blue,3);
       disc(204,107,2,'#db9659');child(178,74,!red,true);
       pencil([137,62,148,83,154,94],rust,5);pencil([171,92,157,97],blue,3);
       disc(155,97,4,'#d1865b');pencil([151,95,155,98,159,95],'#f3b57e',2)
    }else{
       // 返事には、鉛筆で描き添えた小さな窓。
       for(let j=0;j<50;j++)pencil([104,42+j,166,42+j],j<25?'#9b6961':'#8c8062',1,.28);
       pencil([100,103,100,39,166,39,166,104,100,103],brown,1);
       pencil([103,101,103,42,163,42,163,101,103,101],brown,1);
       pencil([100,39,78,27,78,113,100,103,101,39,82,32,81,108,100,101],brown,1);
       pencil([166,39,186,29,187,113,166,103,166,39,183,34,184,108,166,100],brown,1);
       pencil([82,64,99,68,99,71,81,67],brown,1);pencil([166,70,183,65,183,68,166,73],brown,1);
       pencil([79,115,188,115],brown,1);pencil([98,104,169,104],brown,2);
       disc(149,62,8,'#d99054');
       for(let i=0;i<9;i++)pencil([104,84+i*2,116+i%3,76+i*2,145,86+i,162,74+i*3],moss,1,.66);
       pencil([113,92,153,92,154,103,112,103,113,92],brown,1)
    }
    // 折った紙の山折りと谷折りを絵の上にも残す。
    for(const [x,y,X,Y] of [[7,7,259,159],[9,157,256,7],[5,84,260,82],[132,5,133,159]]){
       line(x,y,X,Y,'#85403830');line(x,y+1,X,Y+1,'#fff5d754')
    }
    for(let i=0;i<650;i++)dot(10+rand()*242,10+rand()*144,'#fff4d654');
 }
 function board(g,s,t){
    const f=s.fx,u=ease(f.u);
    g.save();g.scale(g.canvas.width/416,g.canvas.height/312);g.imageSmoothingEnabled=false;
    const {box,halo}=pen(g);
    box(0,0,416,312,'rgba(9,5,15,'+(.76*ease(f.u*2))+')');
    halo(205,109,186,'#f5914e19');
    const pic=tile(g,'paper33'+f.page,265,169,c=>letter(c,f.page));
    const w=R(50+215*ease(f.u*1.55)),h=R(24+145*ease((f.u-.24)/.76));
    const x=208-(w>>1),y=112-(h>>1)+R(10*(1-u));
    const X=(265-w)>>1,Y=(169-h)>>1;
    box(x+2,y+4,w-3,h-3,'#07031083');
    g.drawImage(pic,X,Y,w,h,x,y,w,h);
    if(u<1){
      const color=f.page==='red'?'#bc3847':'#d2af8b';
      const flap=Math.min(R(h*.38),R((1-u)*60));
      box(x,y,w,flap,color);box(x,y+h-flap,w,flap,color);
      box(x,y+flap,w,1,'#63263554');box(x,y+h-flap,w,1,'#fff1d584')
    }
    g.restore()
 }
 return {paper,icon,coat,portrait,board}
})();

// のぞき窓の部屋。録画のラベルに描かれたリボンは、庭の女の子と同じ色。
const TapeDeck35=(()=>{
 const {pen,tile}=WindowArt,{round:R,sin,cos,PI}=Math;
 const ink='#0d0b15',wine='#3b2025',oak='#794334',brass='#b37d50';
 function set(g,on){
   const {dot,box,line,edge,disc,fill,gradient,rand,halo}=pen(g);
   // 木製のテレビ台と、棚に収まったビデオデッキ。
   for(const x of [3,39]){
     box(x,39,7,7,ink);box(x+1,40,5,5,wine);box(x+1,41,1,3,oak)
   }
   box(2,31,45,13,ink);box(3,32,43,11,wine);
   for(const x of [3,43]){box(x,33,3,9,oak);box(x,34,1,8,brass)}
   box(0,29,49,5,ink);box(1,30,47,3,oak);box(1,31,47,1,'#cd9764');
   box(3,42,43,1,'#995637');box(6,34,37,8,ink);
   box(7,35,35,6,gradient(0,35,0,41,['#6b6160','#282430','#3e3338']));box(8,36,17,4,ink);
   box(9,36,15,2,'#564448');box(10,37,13,1,'#ae9278');dot(14,37,'#c05840');
   box(27,36,8,3,ink);for(let i=0;i<3;i++){box(36+i*2,37,1,2,'#998279')}
   if(on){box(28,37,2,1,'#aad3cb');box(31,37,2,1,'#aad3cb')}
   // ブラウン管。木目の側板、丸みのあるガラス、右の選局つまみ。
   box(7,27,35,4,ink);box(11,29,26,1,'#3b2b34');
   fill([4,4,8,0,40,0,44,4,44,28,4,28],'#52373a',ink);
   line(8,1,40,1,'#a0765b');line(7,2,42,2,'#694b44');
   for(let x=13;x<37;x+=2)line(x,2,x-1,3,'#2d1e28');
   box(4,4,41,25,ink);box(5,5,39,23,gradient(0,5,0,27,['#b68257','#67443c','#563237','#37202a']));
   box(6,6,37,21,'#211c25');box(7,6,28,21,'#52434a');
   line(7,6,34,6,'#968173');line(8,26,33,26,'#706367');
   box(8,8,26,17,ink);box(9,7,24,19,ink);
   const glass=gradient(10,8,28,25,on?['#405979','#8198ad','#597ba2','#354963']:['#292737','#454554','#302c3b','#1f1b28']);
   box(9,10,24,13,glass);box(10,9,22,15,glass);box(12,8,18,17,glass);
   for(let j=10;j<=22;j+=2)line(9,j,32,j,'#0a0c231c');
   for(let i=0;i<50;i++)dot(10+rand()*21,10+rand()*12,i%3?'#170f211f':'#a3c7dc1c');
   fill([11,10,21,9,10,19,10,12],'#ece8db1b');edge([10,13,11,10,14,9,19,9],'#f0e7cf60');
   line(23,10,17,16,'#ecf3dc21');line(17,24,28,24,'#b9b3c337');
   for(const y of [10,16]){
      disc(39,y,3,'#0f101a');disc(39,y,2,'#9a8168');disc(39,y,1,'#463a3b');line(39,y,y===10?40:38,y-1,'#d2baa0')
   }
   for(let j=20;j<=24;j+=2)line(36,j,41,j,'#55454a');
   dot(41,26,on?'#bbe9ba':'#ff6a50');halo(41,26,3,on?'#bee9bc44':'#ff412d52');
 }
 function prop(g,o,s,t){
   const on=!!(s.dusk?.eastOpen||s.fx?.kind==='offer35'),{oval,halo,dot}=pen(g);
   g.save();g.translate(o.x-24,o.y-46);
   oval(24,44,24,3,'#0a06185d');oval(24,44,21,2,'#0a061894');
   if(on)halo(21,16,37,'#91b5ef2b');
   g.drawImage(tile(g,'tv35'+on,49,46,c=>set(c,on)),0,0);
   if(on){
      halo(21,16,20,'rgba(153,204,255,'+(.19+.025*sin(t*5))+')');
      const frame=Math.floor(t*9);
      for(let j=0;j<26;j++){
         const i=(j*71+frame*137)%347;
         dot(10+(i*31)%22,10+(i*23)%13,i%2?'#e8f6ff45':'#19283635')
      }
   }
   g.restore()
 }
 function cassette(g){
    const {box,line,dot,disc,edge,fill,oval,gradient,rand}=pen(g);
    const warm='#a99789',black='#0b0a12',plastic='#27242e',grey='#45414a',shine='#787376';
    // 灰色の樹脂の継ぎ目。薄い下面を残す。
    fill([1,4,4,0,230,0,234,4,234,125,231,129,3,129,0,126,0,5],black,black);
    box(2,119,231,9,gradient(0,119,0,128,['#3c3842','#1f1e26','#15121e']));
    for(const x of [7,51,178,222]){box(x,121,6,6,black);line(x,122,x+5,122,'#36313b')}
    box(68,122,99,4,black);line(70,126,165,126,grey);
    box(2,3,231,117,gradient(0,0,234,97,['#3d3941','#27252e','#302e36','#171420']));
    line(1,5,1,119,shine);line(233,5,233,120,'#352f3d');
    for(let i=0;i<1400;i++)dot(3+rand()*227,24+rand()*93,i%2?'#d5cbb514':'#0705122b');
    line(3,118,231,118,grey);line(3,120,231,120,black);
    box(2,2,231,19,gradient(0,2,0,20,['#55535a','#373540','#252530','#302c37']));
    line(4,1,230,1,warm);line(7,2,64,2,'#918073');
    line(2,20,232,20,black);line(3,21,231,21,'#615b5f');
    for(const x of [4,224]){box(x,3,7,16,plastic);line(x,4,x,18,'#58535a')}
    for(const y of [5,8,11,14,17]){
       line(15,y,30,y,'#211e27');line(16,y+1,30,y+1,'#554f51');
       line(204,y,219,y,'#171520');line(205,y+1,219,y+1,'#4e454d')
    }
    for(let j=0;j<25;j++){
       const x=8+rand()*194;line(x,5+rand()*10,x+rand()*15,6+rand()*10,'#a8978415')
    }
    // 折りたたんだフラップの下に、テープを押さえる細かな突起。
    for(const x of [5,222]){
       for(let y=38;y<=95;y+=3){
          line(x,y,x+7,y,'#10101b');line(x,y+1,x+7,y+1,'#534955')
       }
    }
    for(const x of [9,225])for(const y of [29,109]){
       disc(x,y,3,grey);disc(x,y-1,3,black);disc(x,y-1,2,'#433c46');
       line(x-1,y-1,x+1,y-1,'#110e1c');line(x,y-2,x,y,'#110e1c');dot(x-1,y-2,shine)
    }
    for(const x of [41,193]){
       const left=x===41;
       box(x-26,37,53,60,black);box(x-24,35,49,64,black);
       line(x-24,34,x+24,34,'#120f1b');line(x-24,99,x+24,99,'#60545b');
       line(x+27,37,x+27,96,'#504854');
       g.save();
       g.beginPath();g.rect(x-24,37,49,60);g.clip();
       // 巻き取り側は少なく、送り側はフィルムに隠れた白い輪を見せる。
       box(x-24,37,49,60,'#211c29');
       disc(x,67,32,'#625560');disc(x,67,31,'#25202c');disc(x,67,29,'#8d8285');disc(x,67,28,'#29232d');
       const r=left?27:19;
       for(let j=r;j>=18;j--)disc(x,67,j,['#18161e','#0a0b13','#12111a','#201b26'][j%4]);
       disc(x,67,17,'#0d0d17');disc(x,67,16,'#a99e8d');disc(x,67,15,'#cfc3af');
       disc(x,67,13,'#564f52');disc(x,67,12,'#7d6e66');
       for(let i=0;i<6;i++){
          const a=i*PI/3+.14;
          line(x+8*cos(a),67+8*sin(a),x+15*cos(a),67+15*sin(a),'#978b7b');
          line(x+7*cos(a),66+7*sin(a),x+15*cos(a),66+15*sin(a),'#e8d9c2');
          line(x+7*cos(a),67+7*sin(a),x+15*cos(a),67+15*sin(a),'#d4c6ad')
       }
       disc(x,67,8,'#b9aa90');disc(x,67,6,'#4a3b41');disc(x,67,5,'#17121b');
       for(let j=0;j<3;j++)disc(x+6*cos(j*2*PI/3+.2),67+6*sin(j*2*PI/3+.2),1,'#c3af90');
       fill([x-23,36,x+12,36,x-25,78],'#f9efdb17');
       fill([x+16,36,x+23,36,x-25,90,x-25,84],'#ffffef13');
       fill([x+31,56,x+31,68,x+6,94,x-5,94],'#feffc30b');
       line(x-23,38,x+21,38,'#fff6d31f');
       for(let j=0;j<49;j++)dot(x-24+rand()*48,38+rand()*58,'#eadbca25');
       g.restore()
    }
    // 中央のラベル。白地の端がめくれ、鉛筆と色鉛筆の跡が残っている。
    box(72,32,91,70,'#100f18');line(72,102,162,102,'#5d555a');line(163,33,163,101,'#574f55');
    box(74,34,87,66,'#332b31');
    fill([76,36,157,35,158,92,152,97,76,98],gradient(76,36,156,99,['#edd9aa','#fff0c6','#e4bd8a']),'#8a6950');
    line(78,37,154,36,'#fffadb');
    for(let i=0;i<390;i++)dot(78+rand()*77,38+rand()*55,i%2?'#98693e27':'#fff9cd4c');
    for(let i=0;i<3;i++)line(78,40+i,156,39+i,i==1?'#cd795a':'#d6a778');
    line(78,92,156,91,'#b77355');
    fill([152,96,151,91,157,92],'#b88859');fill([152,95,153,92,156,92],'#f9dc9b');
    function pencil(pts,c){
       for(let j=2;j<pts.length;j+=2){
         const x=pts[j-2],y=pts[j-1],dx=pts[j]-x,dy=pts[j+1]-y,n=Math.max(Math.abs(dx),Math.abs(dy));
         for(let i=0;i<=n;i++){
           const px=x+i*dx/n,py=y+i*dy/n;
           box(px,py,2,2,c);if(rand()>.45)dot(px+rand()*3-1,py+rand()*3-1,c+'64')
         }
       }
    }
    const pencilLead='#603f36',red='#ba3542';
    pencil([101,55,98,52,95,52,92,55,93,59,101,65,100,69,96,70,92,68,92,65,100,59,101,55],pencilLead);
    pencil([109,73,122,48],pencilLead);
    pencil([127,57,131,52,130,70],pencilLead);
    pencil([139,56,144,51,143,69],pencilLead);
    const n=115,m=81;
    fill([n-4,m,n-15,m-5,n-14,m+5,n-4,m+1,n+4,m+1,n+15,m+5,n+16,m-6,n+5,m-1],'#cc5141');
    pencil([n-2,m-1,n-13,m-5,n-15,m-4,n-14,m+4,n-3,m+1,n+5,m+1,n+14,m+4,n+16,m-6,n+4,m-2],red);
    line(n-11,m-2,n-6,m+1,'#8f3a39');line(n+9,m-2,n+6,m+1,'#8f3a39');
    disc(n,m,4,'#9f2539');disc(n,m,3,'#d44945');dot(n-1,m-2,'#f38a55');
    // 六角の軸穴と、小さな保護つまみ。
    for(let x=21;x<216;x+=4){
       if(x<79||x>155){line(x,106,x,114,'#11101a');line(x+1,106,x+1,114,'#443f45')}
    }
    edge([107,109,117,104,127,109],'#1b1620');edge([108,110,117,106,126,110],'#4d464c');
    for(let i=0;i<10;i++)line(32+i*13,117,39+i*13,117,'#9d90851a');
    for(const x of [17,212])box(x,112,5,4,'#191522')
 }
 function still(ctx,s,t){
   if(s.fx?.kind!=='offer35')return;
   ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;
   const {box,halo,oval}=pen(ctx);
   box(0,0,416,312,'#07040dde');halo(208,100,168,'#e7944924');
   oval(208,156,125,19,'#03020770');
   const c=tile(ctx,'cassette35',235,130,cassette);
   ctx.drawImage(c,91,39);
   ctx.restore()
 }
 return {prop,still}
})();

// 八月十一日のホームビデオ。お父さんのカメラが、窓を叩く音に振り向く。
// 古いテープの中だけの時間。台詞で止めても日付や人の位置が先へ進むことはない。
const FamilyFilm35=(()=>{
 const {pen,tile}=WindowArt,{sin,cos,round:R,max,min}=Math;
 const clamp=x=>max(0,min(1,x)),ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const WX=326;
 function house(g,img){
   const {box,gradient,halo,fill,oval,line,rand,dot}=pen(g);
   // 序章と同じ外壁、窓、石段。夕方の色を重ね、カメラの左右には木立を足す。
   box(0,0,650,378,'#192128');
   g.imageSmoothingEnabled=true;
   for(let x of [118-416,118,534])g.drawImage(img.garden,x,-53,416,624);
   g.imageSmoothingEnabled=false;
   for(const [x,a] of [[113,1],[536,-1]]){
      fill([x-12,0,x+22,0,x+10,95,x+13,247,x+20,283,x-16,295,x-7,176],'#2c2530');
      for(let j=0;j<175;j++){
        const v=rand()*295,u=x+rand()*32-16-a*rand()*75;
        oval(u,v,12+rand()*17,4+rand()*17,['#102628','#213831','#374531','#495439'][j%4]);
        for(let i=0;i<17;i++)box(u+rand()*35-18,v-rand()*12,1+rand()*4,2,rand()>.3?'#b6b95a64':'#0c231e9f')
      }
   }
   // 一家の足元には、母屋の前を横切る庭道。
   for(let j=0;j<43;j++){
      const v=255+j;
      box(0,v,650,1,gradient(0,v,650,v,['#423b39','#9d7957','#e4c793','#b1a176','#4f403a']));
   }
   for(let i=0;i<2450;i++){
      const x=rand()*650,y=rand()*43+255;
      box(x,y,rand()*5,1,i%3?'#59473823':'#feeabc48');
      if(y<258||y>293)line(x,y+rand()*4,x+rand()*4-2,y-rand()*5,i%2?'#554a31a8':'#7c7e49d3')
   }
   g.save();g.globalCompositeOperation='multiply';
   box(0,0,650,378,gradient(0,0,0,330,['#ffb070','#fbc598','#ac8a96','#5e5480']));
   g.restore();
   box(0,0,650,378,gradient(0,0,0,334,['#ff773048','#72294546','#3216354d','#2115318a']));
   for(let i=0;i<11;i++){
     const u=rand()*520;
     fill([u,0,u+rand()*65,0,u+214,290,u+179,290],'#ffad5910')
   }
   halo(170,10,255,'#ffb35983');
   // ２階中央の窓。丸い欄間を外さず、下の一枚だけが暗い。
   const x=WX-30;
   box(x,48,61,56,'#291721');box(x+2,49,57,52,'#8c5542');
   box(x+4,50,53,50,gradient(0,51,0,101,['#110e1c','#23192a','#382634']));
   for(const d of [1,-1]){
     const X=WX-d*26;
     fill([X,50,X+d*16,50,X+d*14,62,X+d*8,83,X+d*11,99,X,99],'#75444a');
     fill([X,50,X+d*11,50,X+d*3,79,X+d*6,98,X,98],'#482331');
     line(X+d*13,51,X+d*6,81,'#986053');line(X+d*7,81,X+d*9,96,'#9b5750');
     box(d<0?X-7:X,80,8,2,'#b88256')
   }
   box(x-3,101,68,4,'#492634');box(x-3,101,67,1,'#edb36e');
   box(x,104,60,2,'#21141c')
 }
 function elm(g){
    const {line,edge,fill,box,rand,oval}=pen(g);
    // 樹の手前を通るカメラ。一人ずつ、完全に幹の向こうへ隠れる。
    const root=[10,335,22,297,28,231,29,177,18,96,3,52,4,5,30,57,38,75,40,0,85,0,75,48,81,102,77,149,80,205,77,265,88,309,111,338];
    fill(root,'#1a1120','#160f1e');
    fill([13,329,24,291,30,221,30,177,20,98,7,54,4,14,33,83,44,152,42,241,32,301],'#38202c');
    fill([18,310,25,278,31,204,34,186,34,214,29,263],'#5a2f2f');
    fill([59,323,72,273,72,208,68,128,77,106,75,168,80,205,75,273,85,313],'#2a1826');
    for(let i=0;i<52;i++){
       const x=35+rand()*40,y=rand()*300;
       edge([x,y,x-1,y+rand()*26,x+rand()*4,y+37],i%3?'#100c1943':'#80433127')
    }
    edge([8,54,21,96,30,172,29,232,26,258,23,293,18,304],'#a05142');
    for(let i=0;i<52;i++){
       let x=rand()*108,y=298+rand()*40;
       oval(x,y,rand()*13,rand()*6,'#161225');
       line(x-6,y-2,x,y-6,i%3?'#50303c':'#98473a')
    }
 }
 // 画面が木の幹を過ぎると、さっき髪にあったリボンが窓の留め具に残っている。
 function atWindow(g,t){
   const {box,line,fill,oval,gradient,halo,rand}=pen(g);
   const beat=[5.97,7.97,8.32,10.92,11.31].reduce((n,h)=>max(n,ease(t,h-.045,h)*(1-ease(t,h,h+.27))),0);
   g.save();
   g.beginPath();g.rect(WX-26,50,53,50);g.clip();
   box(WX-26,50,53,50,gradient(WX-26,50,WX+25,98,['#e8b17736','#bd956339','#83699119','#6d76962e']));
   fill([WX-25,74,WX-25,64,WX-14,51,WX-7,51],'#f7c17c29');
   const x=WX-1,y=81;
   g.globalAlpha=ease(t,7.48,8.9);
   halo(x,89,17,'#d8e4e493');halo(x+8,84,10,'#d3d7de45');halo(x-10,88,12,'#d3d7de3c');
   for(let i=0;i<39;i++){
      const a=R(x-14+rand()*26),b=R(79+rand()*20);
      box(a,b,1,1,i%3?'#d3e4dd5c':'#241b2c66')
   }
   for(const [a,d] of [[7,15],[-9,8],[10,6]]){
      const u=R(d*ease(t,8.27,10.21));box(x+a,82,1,u,'#17162759');box(x+a,82+u,1,1,'#e8d8bf')
   }
   g.globalAlpha=1;
   for(let a of [-17,18]){box(WX+a,50,2,51,'#482434');box(WX+a,50,1,51,'#966248')}
   box(WX-26,68,53,3,'#3c1d26');box(WX-26,68,53,1,'#b47b5b');
   line(WX-26,99,WX+26,99,'#975049');
   box(x-2,70,5,2,'#281821');box(x-1,70,3,1,'#b88654');
   box(x,71,1,4,'#211320');box(x,72,1,2,'#916342');
   // 赤い布の結び目の下だけが揺れる。ガラス越しに人は映らない。
   g.translate(x,75);
   const sway=R(beat*2+sin((t-8)*2)*.7);
   const tail='#962037',rim='#58172a';
   fill([-1,1,-3,6,-6+sway,12,-3+sway,11,-2+sway,13,0,5],tail,rim);
   fill([1,1,1,5,3+sway,10,4+sway,8,6+sway,9,4,5],tail,rim);
   line(-2,6,-4+sway,10,'#cf4a42');line(2,5,4+sway,8,'#d45341');
   for(const side of [-1,1]){
      g.save();g.scale(side,1);
      fill([0,0,5,-3,6,-2,5,3,3,3,0,1],'#bc2634',rim);
      line(1,0,5,-2,'#f06448');box(3,1,2,1,'#861f32');
      g.restore()
   }
   box(-1,-1,3,4,rim);box(-1,-1,2,3,'#d33a3b');box(-1,-1,2,1,'#f47855');
   g.restore()
 }

 function family(g,x,t){
   const {oval}=pen(g);
   const distance=max(0,x-164),turn=(t>=.76&&t<2.04)||t>=11.46?1:0;
   const w=R(x);
   oval(w,285,40,4,'#28152a59');oval(w-16,284,13,2,'#2a12279e');oval(w+14,284,16,2,'#210e1d91');
   // 実際に娘の頭全体が幹に隠れている間だけ、リボンが外れる。
   pair26(g,x,284,distance,turn,x<264)
 }
 function scene(g,img,t,now){
   const {box,fill,gradient,halo,rand}=pen(g);
   // 立ち止まった娘から、足音を追い、窓の音へ。それから画角を引く。
   const x=164+max(0,min(t,6)-2.18)*42+max(0,t-6)*25+max(0,t-10.6)*14;
   const follow=ease(t,1.8,3.35),up=ease(t,6.13,7.86),wide=ease(t,8.62,10.36);
   let cx=x-8+19*follow,cy=251-14*follow,z=3.14-.96*follow;
   cx+=(WX-cx)*up;cy+=(81-cy)*up;z+=(3.12-z)*up;
   cx+=46*wide;cy+=109*wide;z+=(1.12-z)*wide;
   const sway=sin(t*2.19)+.5*cos(6*t),tilt=.7*cos(t*1.94)+.28*sin(t*6);
   cx+=sway;cy+=tilt;
   box(0,0,416,312,'#140f19');
   g.save();g.translate(208-R(z*cx),156-R(z*cy));g.scale(z,z);
   g.drawImage(tile(g,'oldGarden35',650,378,c=>house(c,img)),0,0);
   atWindow(g,t);
   family(g,x,t);
   g.drawImage(tile(g,'elm35',114,345,elm),193,0);
   g.restore();
   const fog=g.createRadialGradient(206,158,64,206,158,253);
   fog.addColorStop(0,'#10091900');fog.addColorStop(.72,'#10091c24');fog.addColorStop(1,'#090410b0');
   box(0,0,416,312,fog);
   // テープの走査線と下端のトラッキング。停止中は日付もそのフレームに留まる。
   for(let j=0;j<312;j+=2)box(0,j,416,1,'#170d2217');
   for(let k=0;k<82;k++)box((rand()*416+now*9)%416,rand()*310,1+rand()*3,1,'#fff1dc22');
   fill([22,17,22,28,31,22],'#150e18a1');fill([21,16,21,26,30,21],'#fffbe6df');
   const date='8.11  17:42:'+String(12+Math.floor(t));
   g.font='bold 11px monospace';g.textAlign='right';
   g.fillStyle='#191020';g.fillText(date,398,26);g.fillStyle='#fff9e5de';g.fillText(date,397,25);
   if(t<.58||t>13.08){
      const power=max(1-ease(t,.13,.58),ease(t,13.08,13.52));
      g.save();g.globalAlpha=power;
      box(0,0,416,312,'#12101a');
      for(let k=0;k<540;k++)box((rand()*416+now*750)%416,(rand()*312+now*460)%312,4+rand()*33,1,k%3?'#d1d2ec46':'#94829e49');
      g.restore()
   }
   for(let i=0;i<21;i++)box((i*197+now*161)%416,305+i%3,rand()*37,1,'#f3d9ca2b');
   const off=ease(t,13.5,13.75);
   if(off>0)box(0,0,416,312,'rgba(7,5,12,'+off+')')
 }
 function paint(ctx,img,s,now){
   const frame=tile(ctx,'playback35',416,312,()=>{}),g=frame.getContext('2d');
   g.save();g.imageSmoothingEnabled=false;scene(g,img,s.fx.at,now);g.restore();
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,0,0,1248,936);ctx.restore()
 }
 return {paint}
})();
