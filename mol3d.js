/* Tiny ball-and-stick 3D molecule viewer: rotates while the cursor is over it (tap to spin on touch). */
(function(){
  var COL={C:'#5b6573',H:'#eef1f4',N:'#2f6fe4',O:'#e5432f',S:'#f2bf26',F:'#6fd04a',Cl:'#22b04c',K:'#9145d8',Na:'#b267f0'};
  var RAD={H:.24,C:.36,N:.35,O:.35,S:.46,F:.32,Cl:.46,K:.72,Na:.6};
  function shade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;
    function c(x){return Math.max(0,Math.min(255,Math.round(f>0?x+(255-x)*f:x*(1+f))))}
    return 'rgb('+c(r)+','+c(g)+','+c(b)+')';}
  function Viewer(fig,mol){
    var cv=fig.querySelector('canvas'),ctx=cv.getContext('2d');
    var A=mol.atoms,B=mol.bonds,ay=-0.35,ax=0.25,vel=0,target=0,tilt=0.25,raf=0,W,H,S;
    var R=0,Ry=0;A.forEach(function(a){R=Math.max(R,Math.hypot(a[1],a[3]));Ry=Math.max(Ry,Math.abs(a[2]))});Ry+=0.25*R;
    function size(){var r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;
      W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
      S=Math.min(W/(2*R+1.2),H/(2*Ry+1.2));draw();}
    function draw(){
      ctx.clearRect(0,0,W,H);
      var cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax),P=[],items=[];
      A.forEach(function(a,i){var x=a[1]*cy+a[3]*sy,z=-a[1]*sy+a[3]*cy,y=a[2]*cx-z*sx;z=a[2]*sx+z*cx;
        var f=1+z*0.025;P[i]={x:W/2+x*S*f,y:H/2-y*S*f,z:z,f:f};items.push({t:0,i:i,z:z});});
      B.forEach(function(b){items.push({t:1,b:b,z:(P[b[0]].z+P[b[1]].z)/2-0.3});});
      items.sort(function(a,b){return a.z-b.z});
      items.forEach(function(it){
        if(it.t){var p=P[it.b[0]],q=P[it.b[1]],e1=A[it.b[0]][0],e2=A[it.b[1]][0],o=it.b[2];
          var dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,w=0.15*S*(p.f+q.f)/2;
          var offs=o===2?[-w*0.75,w*0.75]:[0];
          offs.forEach(function(k){var w2=o===2?w*0.62:w;
            var mx=(p.x+q.x)/2+nx*k,my=(p.y+q.y)/2+ny*k;
            [[p.x+nx*k,p.y+ny*k,e1],[q.x+nx*k,q.y+ny*k,e2]].forEach(function(s){
              ctx.lineCap='round';ctx.beginPath();ctx.moveTo(s[0],s[1]);ctx.lineTo(mx,my);
              ctx.strokeStyle=shade(COL[s[2]]||'#999',-0.45);ctx.lineWidth=w2+1.4;ctx.stroke();
              ctx.strokeStyle=shade(COL[s[2]]||'#999',0.05);ctx.lineWidth=w2;ctx.stroke();});});
        }else{var a=A[it.i],p=P[it.i],c=COL[a[0]]||'#999',r=(RAD[a[0]]||.4)*S*p.f;
          var g=ctx.createRadialGradient(p.x-r*.35,p.y-r*.4,r*.1,p.x,p.y,r);
          g.addColorStop(0,shade(c,0.75));g.addColorStop(0.45,c);g.addColorStop(1,shade(c,-0.55));
          ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=g;ctx.fill();}
      });
    }
    function loop(){vel+=(target-vel)*0.08;ay+=vel;ax+=(tilt-ax)*0.08;draw();
      if(Math.abs(vel)>0.0004||target||Math.abs(tilt-ax)>0.001)raf=requestAnimationFrame(loop);else raf=0;}
    function go(){if(!raf)raf=requestAnimationFrame(loop);}
    cv.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){target=0.03;go();}});
    cv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){target=0;tilt=0.25;go();}});
    cv.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=cv.getBoundingClientRect();
      tilt=((e.clientY-r.top)/r.height-0.5)*1.2;target=0.012+0.05*Math.abs((e.clientX-r.left)/r.width-0.5);go();});
    cv.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'){target=target?0:0.03;go();}});
    window.addEventListener('resize',size);size();
  }
  document.querySelectorAll('figure.mol3d').forEach(function(fig){var m=MOLS[fig.dataset.mol];if(m)Viewer(fig,m);});
})();
