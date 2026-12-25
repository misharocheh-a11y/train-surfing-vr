document.querySelectorAll('form[data-form]').forEach(function(f){
  f.addEventListener('submit',function(e){
    e.preventDefault();var o=f.querySelector('.msg'),b=f.querySelector('button'),d={};
    new FormData(f).forEach(function(v,k){d[k]=v});b.disabled=true;
    fetch(f.dataset.form,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){if(!r.ok)throw 0;o.className='msg';o.textContent='Принято. Спасибо!';f.reset()})
      .catch(function(){o.className='msg err';o.textContent='Не получилось отправить. Проверь данные и попробуй ещё раз.'})
      .finally(function(){b.disabled=false});
  });
});

// Обратный отсчёт до релиза
(function(){
  var c=document.getElementById('count');if(!c)return;
  var end=new Date(c.dataset.date).getTime();
  if(!end||isNaN(end)){c.hidden=true;return}
  var el={};['d','h','m','s'].forEach(function(u){el[u]=c.querySelector('[data-u="'+u+'"]')});
  function two(n){return n<10?'0'+n:''+n}
  function tick(){
    var t=end-Date.now();
    if(t<=0){
      c.classList.add('done');c.querySelector('.count-t').textContent='Игра уже вышла!';
      var j=document.getElementById('join');if(j)j.hidden=true;
      document.querySelectorAll('a[href="#join"]').forEach(function(a){a.hidden=true});
      return;
    }
    el.d.textContent=Math.floor(t/864e5);el.h.textContent=two(Math.floor(t/36e5)%24);
    el.m.textContent=two(Math.floor(t/6e4)%60);el.s.textContent=two(Math.floor(t/1e3)%60);
    setTimeout(tick,1000);
  }
  tick();
})();

// Кнопка «Узнать о релизе»: прокрутить к форме и поставить курсор в поле email
document.querySelectorAll('a[href="#join"]').forEach(function(a){
  a.addEventListener('click',function(e){
    var j=document.getElementById('join');if(!j)return;
    e.preventDefault();j.scrollIntoView({behavior:'smooth',block:'center'});
    setTimeout(function(){var i=j.querySelector('input');if(i)i.focus({preventScroll:true})},600);
  });
});
