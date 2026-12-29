var API_URL='https://api.github.com/repos/Modul-hub/Modul-App/contents/data.json?ref=main';
var RAW_URL='https://raw.githubusercontent.com/Modul-hub/Modul-App/main/data.json';
var appData=null,lastUpdateTime=null,isLoading=false,currentFilter='all';

function showScreen(id){
  var s=document.getElementById('mainScreen');
  if(s)s.style.display='none';
  var f=document.getElementById('footer');
  if(f)f.style.display='none';
  var scr=document.getElementById(id);
  if(scr)scr.classList.add('active');
}
function goBack(){
  ['proxyScreen','subscriptionScreen','aboutScreen','privacyScreen'].forEach(function(i){
    var e=document.getElementById(i);if(e)e.classList.remove('active');
  });
  var s=document.getElementById('mainScreen');if(s)s.style.display='block';
  var f=document.getElementById('footer');if(f)f.style.display='flex';
}
function decodeBase64(str){
  try{
    var b=atob(str.replace(/\n/g,''));
    var u=new Uint8Array(b.length);
    for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    return new TextDecoder('utf-8').decode(u);
  }catch(e){return str}
}
function finish(type){
  lastUpdateTime=new Date();
  if(type==='proxy')renderProxies();else renderSubs();
  updateLastUpdateText(type);isLoading=false;
}
function handleError(type){
  isLoading=false;
  if(appData){if(type==='proxy')renderProxies();else renderSubs();updateLastUpdateText(type,true)}
  else{
    if(type==='proxy')document.getElementById('proxyList').innerHTML='<div class="loading">❌ Ошибка загрузки</div>';
    else document.getElementById('subscriptionList').innerHTML='<div class="loading">❌ Ошибка загрузки</div>';
  }
}
function autoRefresh(type){
  if(isLoading)return;isLoading=true;
  fetch(API_URL+'&='+Date.now()).then(function(r){return r.json()}).then(function(d){
    if(d.content){appData=JSON.parse(decodeBase64(d.content));finish(type)}else{throw new Error('no content')}
  }).catch(function(){
    fetch(RAW_URL+'?t='+Date.now()).then(function(r){return r.json()}).then(function(d){appData=d;finish(type)}).catch(function(){handleError(type)})
  });
}
function updateLastUpdateText(type,isError){
  var el=document.getElementById(type==='proxy'?'lastUpdateProxy':'lastUpdateSub');if(!el)return;
  if(isError){el.innerText='⚠️ Не удалось обновить, показаны старые данные';el.style.color='rgba(255,200,100,0.7)';return}
  if(!lastUpdateTime){el.innerText='';return}
  var diff=Math.floor((new Date()-lastUpdateTime)/1000);var t='';
  if(diff<5)t='Обновлено: только что';else if(diff<60)t='Обновлено: '+diff+' сек назад';else if(diff<3600)t='Обновлено: '+Math.floor(diff/60)+' мин назад';else t='Обновлено: '+Math.floor(diff/3600)+' ч назад';
  el.innerText=t;el.style.color='rgba(255,255,255,0.4)';
}
function filterProxies(type,btn){
  currentFilter=type;
  var b=document.querySelectorAll('.filter-btn');for(var i=0;i<b.length;i++)b[i].classList.remove('active');
  if(btn)btn.classList.add('active');renderProxies();
}
function renderProxies(){
  if(!appData||!appData.telegram_proxy){document.getElementById('proxyList').innerHTML='<div class="loading">Загрузка...</div>';return}
  var html='';var list=appData.telegram_proxy;
  for(var i=0;i<list.length;i++){
    var p=list[i];if(currentFilter!=='all'&&p.type!==currentFilter)continue;
    var cls=p.type==='MTProto'?'tag-mtproto':'tag-web';
    html+='<div class="item-card" data-link="'+p.link+'"><div class="item-name">'+p.name+'</div><div class="item-right"><span class="tag '+cls+'">'+p.type+'</span><button class="ping-btn" data-ping="'+p.link+'">⚡</button></div></div>';
  }
  document.getElementById('proxyList').innerHTML=html||'<div class="loading">Пусто</div>';
}
function extractServer(link){try{return new URL(link).searchParams.get('server')}catch(e){return null}}
function testPing(btn,link){
  var server=extractServer(link);if(!server){toast('❌ Не удалось определить сервер');return}
  btn.innerText='⏳';btn.disabled=true;btn.style.color='';
  var pings=[],attempts=3,current=0,finished=false;
  var timeout=setTimeout(function(){if(!finished){finished=true;if(pings.length>0)showResult(Math.min.apply(null,pings),btn);else{btn.innerText='∞ мс';btn.style.color='#ef4444';btn.disabled=false}}},8000);
  function doPing(){
    if(finished||current>=attempts){if(!finished&&pings.length>0){finished=true;clearTimeout(timeout);showResult(Math.min.apply(null,pings),btn)}return}
    var start=performance.now();var img=new Image();
    img.onload=img.onerror=function(){if(finished)return;var ping=Math.max(1,Math.round(performance.now()-start));pings.push(ping);current++;setTimeout(doPing,200)};
    setTimeout(function(){if(!img.complete&&!finished){img.src='';current++;setTimeout(doPing,100)}},3000);
    img.src='https://'+server+'/favicon.ico?'+Date.now()+'_'+current;
  }
  function showResult(ping,button){
    var c;if(ping<80)c='#4ade80';else if(ping<150)c='#84cc16';else if(ping<250)c='#fbbf24';else if(ping<400)c='#f97316';else c='#ef4444';
    button.innerText=ping+' мс';button.style.color=c;button.disabled=false;
  }
  doPing();
}
function renderSubs(){
  if(!appData||!appData.subscriptions){document.getElementById('subscriptionList').innerHTML='<div class="loading">Загрузка...</div>';return}
  var html='';var list=appData.subscriptions;
  for(var i=0;i<list.length;i++){var s=list[i];html+='<div class="item-card" data-copy="'+s.link+'"><div class="item-name">'+s.name+'</div><span class="tag tag-copy">📋 Копировать</span></div>'}
  document.getElementById('subscriptionList').innerHTML=html||'<div class="loading">Пусто</div>';
}
function openLink(link){
  var tg=link;
  if(link.indexOf('https://t.me/proxy')===0)tg=link.replace('https://t.me/proxy','tg://proxy');
  else if(link.indexOf('http://t.me/proxy')===0)tg=link.replace('http://t.me/proxy','tg://proxy');
  else if(link.indexOf('https://t.me/webproxy')===0)tg=link.replace('https://t.me/webproxy','tg://webproxy');
  else if(link.indexOf('http://t.me/webproxy')===0)tg=link.replace('http://t.me/webproxy','tg://webproxy');
  else if(link.indexOf('https://t.me/socks')===0)tg=link.replace('https://t.me/socks','tg://socks');
  else if(link.indexOf('http://t.me/socks')===0)tg=link.replace('http://t.me/socks','tg://socks');
  if(tg.indexOf('tg://')===0)window.location.href=tg;else window.open(link,'_blank');
}
function copyLink(el,link){
  navigator.clipboard.writeText(link).then(function(){
    el.classList.add('copied');
    var n=el.querySelector('.item-name').innerText,t=el.querySelector('.tag-copy'),ot=t.innerText;
    el.querySelector('.item-name').innerText='✅ Скопировано!';t.innerText='✔ Готово';
    var toastEl=document.getElementById('toast');toastEl.innerText='✅ Ссылка скопирована!';toastEl.classList.add('show');
    setTimeout(function(){el.classList.remove('copied');el.querySelector('.item-name').innerText=n;t.innerText=ot;toastEl.classList.remove('show')},2000);
  }).catch(function(){
    var a=document.createElement('textarea');a.value=link;document.body.appendChild(a);a.select();document.execCommand('copy');document.body.removeChild(a);
    alert('✅ Ссылка скопирована!\n\n'+link);
  });
}
function toast(text){var t=document.getElementById('toast');t.innerText=text;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2500)}

function checkAnnouncement(){
  if(!appData)return;
  var anns=[];
  if(appData.announcements && Array.isArray(appData.announcements)){
    anns=appData.announcements.filter(function(a){return a.show});
  }
  if(anns.length===0 && appData.announcement && appData.announcement.show){
    anns=[appData.announcement];
  }
  if(anns.length===0)return;
  var ann=anns[anns.length-1];
  if(!ann.title && !ann.message)return;
  var seen=localStorage.getItem('ann_seen');
  if(seen===ann.id)return;
  document.getElementById('annTitle').innerText=ann.title||'Объявление';
  document.getElementById('annMessage').innerText=ann.message||'';
  document.getElementById('announcementOverlay').classList.add('show');
  document.getElementById('annClose').onclick=function(){
    document.getElementById('announcementOverlay').classList.remove('show');
    localStorage.setItem('ann_seen',ann.id);
  };
}

// === ПОИСК ПОДПИСОК НА GITHUB ===
function searchGitHubSubscriptions(){
  var btn=document.getElementById('searchSubBtn');
  var list=document.getElementById('githubSubList');
  btn.disabled=true;
  btn.innerHTML='<span class="spinner"></span>Поиск...';
  list.style.display='block';
  list.innerHTML='<div class="loading">🔍 Ищем подписки на GitHub...</div>';
  
  var queries=[
    'subscription vpn extension:txt',
    'vless subscription extension:txt',
    'vmess subscription extension:json',
    'hiddify subscription extension:txt'
  ];
  
  var allResults=[];
  var completed=0;
  
  queries.forEach(function(query){
    fetch('https://api.github.com/search/code?q='+encodeURIComponent(query)+'&per_page=5')
    .then(function(r){return r.json()})
    .then(function(data){
      if(data.items && data.items.length>0){
        data.items.forEach(function(item){
          if(item.html_url && item.html_url.indexOf('github.com')>=0){
            allResults.push({
              name:item.name||'Подписка',
              link:item.html_url,
              repo:item.repository.full_name
            });
          }
        });
      }
      completed++;
      if(completed===queries.length){
        displayGitHubResults(allResults);
      }
    })
    .catch(function(){
      completed++;
      if(completed===queries.length){
        displayGitHubResults(allResults);
      }
    });
  });
}

function displayGitHubResults(results){
  var btn=document.getElementById('searchSubBtn');
  var list=document.getElementById('githubSubList');
  btn.disabled=false;
  btn.innerHTML='🔍 Найти подписки на GitHub';
  
  if(results.length===0){
    list.innerHTML='<div class="loading">😔 Ничего не найдено. Попробуй позже.</div>';
    return;
  }
  
  var html='<h3 style="text-align:center;margin-bottom:16px;color:#a78bfa">🔍 Найдено на GitHub ('+results.length+' шт.)</h3>';
  results.forEach(function(r,i){
    html+='<div class="item-card" data-copy="'+r.link+'">';
    html+='<div class="item-name">'+r.name+'<br><span style="font-size:11px;color:rgba(255,255,255,0.5)">'+r.repo+'</span></div>';
    html+='<span class="tag tag-github">📋 Копировать</span>';
    html+='</div>';
  });
  
  list.innerHTML=html;
  toast('✅ Найдено '+results.length+' подписок');
}

document.addEventListener('click',function(e){
  var t=e.target.closest('[data-action]');
  if(t){
    var a=t.getAttribute('data-action');
    if(a==='proxy'){showScreen('proxyScreen');autoRefresh('proxy')}
    else if(a==='subscription'){showScreen('subscriptionScreen');autoRefresh('sub')}
    else if(a==='about'){showScreen('aboutScreen')}
    else if(a==='privacy'){document.getElementById('aboutScreen').classList.remove('active');showScreen('privacyScreen')}
    else if(a==='back'){goBack()}
    else if(a==='refresh-proxy'){var b=document.getElementById('refreshProxyBtn');b.disabled=true;b.innerHTML='<span class="spinner"></span>Обновление...';isLoading=false;autoRefresh('proxy');setTimeout(function(){b.disabled=false;b.innerHTML='🔄 Обновить список';toast('✅ Список обновлён')},1500)}
    else if(a==='refresh-sub'){var b=document.getElementById('refreshSubBtn');b.disabled=true;b.innerHTML='<span class="spinner"></span>Обновление...';isLoading=false;autoRefresh('sub');setTimeout(function(){b.disabled=false;b.innerHTML='🔄 Обновить список';toast('✅ Список обновлён')},1500)}
    else if(a==='search-sub'){searchGitHubSubscriptions()}
    return;
  }
  var f=e.target.closest('[data-filter]');
  if(f){filterProxies(f.getAttribute('data-filter'),f);return}
  var p=e.target.closest('[data-ping]');
  if(p){e.stopPropagation();testPing(p,p.getAttribute('data-ping'));return}
  var c=e.target.closest('[data-copy]');
  if(c){copyLink(c,c.getAttribute('data-copy'));return}
  var l=e.target.closest('[data-link]');
  if(l){openLink(l.getAttribute('data-link'));return}
});

setTimeout(function(){
  var sp=document.getElementById('splashScreen');
  if(sp){
    sp.classList.add('hide');
    setTimeout(function(){
      sp.style.display='none';
      checkAnnouncement();
    },600);
  }
},2200);
