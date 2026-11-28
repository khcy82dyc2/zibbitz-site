/* The moving-edge map: every part answers a hover or a tap. The blue is what we know (its deep core, the dwellers),
   the strip just inside its edge the gaps (gap-fillers), its outline the answer edge, the red band open questions,
   its outline the question edge, the dots outside path-openers; and the six project dots. */
(function(){
  var c=document.getElementById('edge'),x=c.getContext('2d'),tip=document.getElementById('tip');
  var dpr=Math.min(2,window.devicePixelRatio||1),W,H,S,cx,cy,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N=160,Hm=[],pins=[],dots=[],t0=performance.now(),T=0,G=.6;
  for(var k=0;k<6;k++)Hm.push([Math.random()*2-1,Math.random()*6.28,k+2,.15+Math.random()*.35]);
  for(var p=0;p<7;p++)pins.push({a:Math.random()*6.28,w:.1+Math.random()*.3,ph:Math.random()*6.28});
  for(var d=0;d<140;d++)dots.push({a:Math.random()*6.28,u:Math.sqrt(Math.random())*.92,t:Math.random()*6.28});
  var P=[
   {h:'vision.html',n:'Vision',z:'q',a:-1.75,took:'since 6 Nov · no living mind yet',w:'The mind reversed one of our own changes on its own trial, and the readings showed it was right.'},
   {h:'ddd.html',n:'DDD',z:'q',a:-0.75,took:'3 days · about a speculative model',w:'AI machine-checked 704 of 709 statements in three days and never found its own limit.'},
   {h:'air.html',n:'Beings in the air',z:'q',a:2.25,took:'3 days · nothing unexplained beyond chance',w:'The net heard a Starship launch 2,041 km away and caught Tonga in airport barometers 9,000 km away.'},
   {h:'swell.html',n:'SWELL',z:'a',a:0.45,took:'4 days · paper design',w:'Supermarket chicken as a nanoscale ruler: each fibre read to within 0.15 to 0.18 % on synthetic gels.'},
   {h:'toypick.html',n:'Tidy Tortoise',z:'a',a:1.55,took:'one night · simulation only',w:'Overnight, toy delivery went from 88 % to 93 % and spills from 9.2 % to 0.7 %, in simulation.'},
   {h:'console.html',n:'Game console',z:'c',a:-1.3,took:'41 days · one device',w:'A real action game on a cheap handheld, built only by describing it to an AI.'}];
  var R={
   dwell:['Dwellers','Most of us live deep inside what is known. Real lives are what AI learns from; fed only its own output, it goes bland.'],
   known:['What we know','Everything humanity has worked out. AI is mostly this, squeezed into one model and handed back when you ask.'],
   gap:['Gap-fillers','New answers nobody lives with yet. Someone builds with them, tests them and brings them to people.'],
   aedge:['The answer edge','What we can answer. The bigger the blue, the longer its edge: more frontier, not less.'],
   open:['Open questions','Asked, and not answered yet.'],
   qedge:['The question edge','What we can even think to ask.'],
   pins:['Path-openers','A few people out past the edge, asking what nobody has asked yet. A place to visit, not to live.']};
  var col={q:'255,107,74',a:'159,180,255',c:'255,255,255'},hot=null,pinned=null;
  function wob(th,t,amp){var v=0;for(var i=0;i<Hm.length;i++)v+=Hm[i][0]*Math.cos(Hm[i][2]*th+Hm[i][1]+Hm[i][3]*t)/Hm[i][2];return v*amp}
  // the boundaries, as radius at angle th for the current frame
  function bIn(th){return(G+wob(th,T*.8,.08))*S}
  function bCore(th){return bIn(th)*.55}
  function bGap(th){return(G+.09+wob(th,T*.8,.08))*S}
  function bQ(th){return(G+.32+wob(th+1,T,.12))*S}
  function size(){var b=c.getBoundingClientRect();W=b.width;H=b.height;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    if(W>=820){S=Math.min(W*.27,H*.38);cx=W*.7;cy=H*.53}else{S=Math.min(W*.4,H*.25);cx=W*.5;cy=H*.73}}
  var pat=null;(function(){var h=document.createElement('canvas');h.width=h.height=8;var g=h.getContext('2d');g.fillStyle='#2a1512';g.fillRect(0,0,8,8);g.strokeStyle='rgba(255,107,74,.6)';g.lineWidth=1.5;g.beginPath();g.moveTo(-2,10);g.lineTo(10,-2);g.stroke();pat=x.createPattern(h,'repeat')})();
  function loopPath(f,rev){for(var i=0;i<=N;i++){var j=rev?N-i:i,th=j/N*6.2832,r=f(th);i?x.lineTo(cx+Math.cos(th)*r,cy+Math.sin(th)*r):x.moveTo(cx+Math.cos(th)*r,cy+Math.sin(th)*r)}x.closePath()}
  function fillBand(inner,outer,style){x.beginPath();loopPath(outer,false);if(inner)loopPath(inner,true);x.fillStyle=style;x.fill('evenodd')}
  var pos=[],pinPos=[];
  function frame(ms){T=(ms-t0)/1000;G=.6+.04*Math.sin(T/11)+Math.min(.06,T/600);
    x.clearRect(0,0,W,H);
    var g=x.createRadialGradient(cx,cy,10,cx,cy,S*2.2);g.addColorStop(0,'rgba(79,123,255,.10)');g.addColorStop(1,'rgba(6,7,11,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    fillBand(null,bQ,pat);x.strokeStyle='rgba(255,107,74,.9)';x.lineWidth=1.5;x.beginPath();loopPath(bQ);x.stroke();
    fillBand(null,bGap,'#283a8f');x.strokeStyle='rgba(159,180,255,.9)';x.beginPath();loopPath(bGap);x.stroke();
    fillBand(null,bIn,'#3a56e0');
    var cg=x.createRadialGradient(cx,cy,0,cx,cy,G*.6*S);cg.addColorStop(0,'rgba(20,32,110,.75)');cg.addColorStop(1,'rgba(20,32,110,0)');x.fillStyle=cg;x.beginPath();x.arc(cx,cy,G*.6*S,0,7);x.fill();
    var h=pinned||hot;
    if(h&&h.r){ // light up the part being asked about
      var lit='rgba(255,255,255,.16)';
      if(h.r==='dwell')fillBand(null,bCore,lit);else if(h.r==='known')fillBand(bCore,bIn,lit);else if(h.r==='gap')fillBand(bIn,bGap,lit);else if(h.r==='open')fillBand(bGap,bQ,'rgba(255,140,110,.2)');
      else if(h.r==='aedge'||h.r==='qedge'){x.strokeStyle=h.r==='aedge'?'#dfe6ff':'#ffb09c';x.lineWidth=4;x.beginPath();loopPath(h.r==='aedge'?bGap:bQ);x.stroke()}
    }
    for(var i=0;i<dots.length;i++){var q=dots[i],r=q.u*G*S;x.globalAlpha=.25+.45*(.5+.5*Math.sin(T*1.3+q.t));x.fillStyle='#eef0ff';x.beginPath();x.arc(cx+Math.cos(q.a)*r,cy+Math.sin(q.a)*r,1.3,0,7);x.fill()}x.globalAlpha=1;
    pinPos=[];var pl=h&&h.r==='pins';
    for(var j=0;j<pins.length;j++){var pn=pins[j],th=pn.a+.15*Math.sin(T*pn.w+pn.ph),rr=(G+.38+wob(th+1,T,.12))*S,px=cx+Math.cos(th)*rr,py=cy+Math.sin(th)*rr;pinPos.push([px,py]);
      x.fillStyle=pl?'#ffb09c':'rgba(255,107,74,.55)';x.beginPath();x.arc(px,py,pl?5:3,0,7);x.fill();if(pl){x.strokeStyle='rgba(255,176,156,.6)';x.lineWidth=1;x.beginPath();x.arc(px,py,11,0,7);x.stroke()}}
    pos=[];
    for(var k=0;k<P.length;k++){var pr=P[k],th2=pr.a+.04*Math.sin(T*.3+k),r2;
      if(pr.z==='q')r2=(G+.2+wob(th2+1,T,.12))*S;else if(pr.z==='a')r2=(G+.09+wob(th2,T*.8,.08))*S;else r2=G*.38*S;
      var px2=cx+Math.cos(th2)*r2,py2=cy+Math.sin(th2)*r2,pulse=.5+.5*Math.sin(T*2+k),big=(h&&h.p===k)?1.6:1;
      pos.push([px2,py2]);
      var gl=x.createRadialGradient(px2,py2,0,px2,py2,26*big);gl.addColorStop(0,'rgba(255,255,255,1)');gl.addColorStop(.18,'rgba('+col[pr.z]+',.9)');gl.addColorStop(1,'rgba('+col[pr.z]+',0)');
      x.fillStyle=gl;x.beginPath();x.arc(px2,py2,(20+6*pulse)*big,0,7);x.fill();
      x.font='600 13px system-ui,sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(6,7,11,.85)';x.strokeText(pr.n,px2,py2+30*big);x.fillStyle='#fff';x.fillText(pr.n,px2,py2+30*big);
    }
    if(!reduce)requestAnimationFrame(frame);
  }
  function what(ev){ // which part of the map is under the pointer
    var b=c.getBoundingClientRect(),mx=ev.clientX-b.left,my=ev.clientY-b.top,i,best=-1,bd=34*34,dx,dy,dd;
    for(i=0;i<pos.length;i++){dx=pos[i][0]-mx;dy=pos[i][1]-my;dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=i}}
    if(best>=0)return{p:best,x:mx,y:my};
    for(i=0;i<pinPos.length;i++){dx=pinPos[i][0]-mx;dy=pinPos[i][1]-my;if(dx*dx+dy*dy<16*16)return{r:'pins',x:mx,y:my}}
    var th=Math.atan2(my-cy,mx-cx),r=Math.hypot(mx-cx,my-cy),e=W<600?10:7,o={x:mx,y:my};
    if(Math.abs(r-bGap(th))<e)o.r='aedge';else if(Math.abs(r-bQ(th))<e)o.r='qedge';
    else if(r<bCore(th))o.r='dwell';else if(r<bIn(th))o.r='known';else if(r<bGap(th))o.r='gap';else if(r<bQ(th))o.r='open';else return null;
    return o}
  function same(a,b){return a&&b?(a.p!==undefined?a.p===b.p:a.r===b.r):a===b}
  function show(h){if(!h){tip.hidden=true;return}
    tip.textContent='';function el(t,txt){var e=document.createElement(t);e.textContent=txt;tip.appendChild(e);return e}
    var ax,ay;
    if(h.p!==undefined){var pr=P[h.p];el('b',pr.n);el('span',pr.w);el('small',pr.took);var a=el('a','Enter →');a.href=pr.h;ax=pos[h.p][0];ay=pos[h.p][1]}
    else{el('b',R[h.r][0]);el('span',R[h.r][1]);ax=h.x;ay=h.y}
    tip.hidden=false;var tw=tip.offsetWidth,th=tip.offsetHeight,lx=Math.min(W-tw-12,Math.max(12,ax-tw/2)),ly=ay-th-34;if(ly<70)ly=ay+44;tip.style.left=lx+'px';tip.style.top=ly+'px'}
  c.addEventListener('pointermove',function(ev){if(ev.pointerType!=='mouse')return;var h=what(ev);
    if(!same(h,hot)){hot=h;c.style.cursor=h&&h.p!==undefined?'pointer':'default';if(!pinned)show(h);if(reduce)requestAnimationFrame(frame)}
    else if(h&&!pinned&&h.r)show(h)});
  c.addEventListener('click',function(ev){var h=what(ev);
    if(!h){pinned=null;show(null)}
    else if(h.p!==undefined&&(ev.pointerType==='mouse'||same(pinned,h)))location.href=P[h.p].h;
    else{pinned=h;show(h)}
    if(reduce)requestAnimationFrame(frame)});
  c.addEventListener('pointerleave',function(){hot=null;if(!pinned)show(null);if(reduce)requestAnimationFrame(frame)});
  size();window.addEventListener('resize',size);if('ResizeObserver' in window)new ResizeObserver(function(){size();if(reduce)requestAnimationFrame(frame)}).observe(c);
  requestAnimationFrame(frame);
})();
