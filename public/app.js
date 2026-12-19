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
