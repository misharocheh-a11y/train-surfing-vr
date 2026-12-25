(function(){
  // Тема работает до 15 января 2027 и потом выключается сама
  if(Date.now()>=new Date('2027-01-15T00:00:00+02:00').getTime())return;
  var root=document.documentElement,body=document.body;root.classList.add('ny');
  var KEY='ny-snow',on=true;try{on=localStorage.getItem(KEY)!=='off'}catch(e){}
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Гирлянда
  var g=document.createElement('div');g.className='ny-garland';g.setAttribute('aria-hidden','true');
  var C=['#ff4d5e','#6fd0ff','#f1f4fa','#2f8bff','#ffd166'];
  function lights(){
    g.textContent='';var w=g.clientWidth||innerWidth,n=Math.ceil(w/38);
    for(var i=0;i<n;i++){var b=document.createElement('i'),x=(i+.5)*w/n,y=Math.sin(i/n*Math.PI)*0+Math.pow((x/w-.5)*2,2)*0+Math.abs(Math.sin(i*1.1))*6;
      b.style.cssText='left:'+x+'px;top:'+(10+y)+'px;color:'+C[i%C.length]+';background:'+C[i%C.length]+';animation-delay:'+(i%5)*.3+'s';g.appendChild(b)}
  }
  body.insertBefore(g,body.firstChild);lights();var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(lights,200)});

  // Поздравление на главной
  var hero=document.querySelector('.hero');
  if(hero){var bn=document.createElement('div');bn.className='ny-banner';bn.innerHTML='С Новым <b>2027</b> годом!';hero.parentNode.insertBefore(bn,hero)}

  // Шапка Санты на маске
  var w=document.querySelector('.ghost .wave');
  if(w){w.insertAdjacentHTML('beforeend','<g transform="rotate(-8 200 130)"><path d="M132 132 Q140 40 232 18 Q214 74 272 132 Z" fill="#d62839"/><path d="M132 132 Q140 40 232 18" fill="none" stroke="#ff7d8a" stroke-width="3" opacity=".6"/><rect x="122" y="118" width="160" height="26" rx="13" fill="#f1f4fa"/><circle cx="236" cy="20" r="16" fill="#f1f4fa"/></g>')}

  // Снег
  var cv=document.createElement('canvas');cv.className='ny-snow';cv.setAttribute('aria-hidden','true');body.appendChild(cv);
  var x=cv.getContext('2d'),W,H,F=[],raf;
  function size(){var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
    var n=Math.round(Math.min(110,W/9));F=[];for(var i=0;i<n;i++)F.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.6,s:.4+Math.random()*1.1,p:Math.random()*6.3})}
  function draw(){x.clearRect(0,0,W,H);x.fillStyle='rgba(235,245,255,.9)';
    F.forEach(function(f){f.p+=.012;f.y+=f.s;f.x+=Math.sin(f.p)*.4;if(f.y>H+5){f.y=-5;f.x=Math.random()*W}
      x.beginPath();x.arc(f.x,f.y,f.r,0,6.3);x.fill()});
    raf=requestAnimationFrame(draw)}
  function run(){cancelAnimationFrame(raf);x.clearRect(0,0,W,H);if(on&&!still){size();draw()}else cv.style.display=on?'':'none'}
  addEventListener('resize',function(){if(on&&!still)size()});
  if(!still){var bt=document.createElement('button');bt.type='button';bt.className='ny-toggle';
    function lab(){bt.textContent=on?'❄ Снег: вкл':'❄ Снег: выкл';bt.setAttribute('aria-pressed',on)}
    bt.onclick=function(){on=!on;try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}cv.style.display=on?'':'none';lab();run()};
    lab();body.appendChild(bt)}
  run();
})();
