var API_URL='https://api.github.com/repos/Modul-hub/Modul-App/contents/data.json?ref=main';
var RAW_URL='https://raw.githubusercontent.com/Modul-hub/Modul-App/main/data.json';
var GITHUB_TOKEN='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';
var GITHUB_HEADERS={'Authorization':'Bearer '+GITHUB_TOKEN,'Accept':'application/vnd.github.v3+json'};
var appData=null,lastUpdateTime=null,isLoading=false,currentFilter='all';

function showScreen(id){var s=document.getElementById('mainScreen');if(s)s.style.display='none';var f=document.getElementById('footer');if(f)f.style.display='none';var scr=document.getElementById(id);if(scr)scr.classList.add('active')}
function goBack(){['proxyScreen','subscriptionScreen','aboutScreen','privacyScreen'].forEach(function(i){var e=document.getElementById(i);if(e)e.classList.remove('active')});var s=document.getElementById('mainScreen');if(s)s.style.display='block';var f=document.getElementById('footer');if(f)f.style.display='flex'}
function decodeBase64(str){try{var b=atob(str.replace(/\n/g,''));var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder('utf-8').decode(u)}catch(e){return str}}
function finish(type){lastUpdateTime=new Date();if(type==='proxy')renderProxies();else renderSubs();updateLastUpdateText(type);isLoading=false}
function handleError(type){isLoading=false;if(appData){if(type==='proxy')renderProxies();else renderSubs();updateLastUpdateText(type,true)}else{if(type==='proxy')document.getElementById('proxyList').innerHTML='<div class="loading">❌ Ошибка загрузки</div>';else document.getElementById('subscriptionList').innerHTML='<div class="loading">❌ Ошибка загрузки</div>'}}
function autoRefresh(type){if(isLoading)return;isLoading=true;fetch(API_URL+'&='+Date.now()).then(function(r){return r.json()}).then(function(d){if(d.content){appData=JSON.parse(decodeBase64(d.content));finish(type)}else{throw new Error('no content')}}).catch(function(){fetch(RAW_URL+'?t='+Date.now()).then(function(r){return r.json()}).then(function(d){appData=d;finish(type)}).catch(function(){handleError(type)})})}
function updateLastUpdateText(type,isError){var el=document.getElementById(type==='proxy'?'lastUpdateProxy':'lastUpdateSub');if(!el)return;if(isError){el.innerText='⚠️ Не удалось обновить';el.style.color='rgba(255,200,100,0.7)';return}if(!lastUpdateTime){el.innerText='';return}var diff=Math.floor((new Date()-lastUpdateTime)/1000);var t='';if(diff<5)t='Обновлено: только что';else if(diff<60)t='Обновлено: '+diff+' сек назад';else if(diff<3600)t='Обновлено: '+Math.floor(diff/60)+' мин назад';else t='Обновлено: '+Math.floor(diff/3600)+' ч назад';el.innerText=t;el.style.color='rgba(255,255,255,0.4)'}
function filterProxies(type,btn){currentFilter=type;var b=document.querySelectorAll('.filter-btn');for(var i=0;i<b.length;i++)b[i].classList.remove('active');if(btn)btn.classList.add('active');renderProxies()}
function renderProxies(){if(!appData||!appData.telegram_proxy){document.getElementById('proxyList').innerHTML='<div class="loading">Загрузка...</div>';return}var html='';var list=appData.telegram_proxy;for(var i=0;i<list.length;i++){var p=list[i];if(currentFilter!=='all'&&p.type!==currentFilter)continue;var cls=p.type==='MTProto'?'tag-mtproto':'tag-web';html+='<div class="item-card" data-link="'+p.link+'"><div class="item-name">'+p.name+'</div><div class="item-right"><span class="tag '+cls+'">'+p.type+'</span><button class="ping-btn" data-ping="'+p.link+'">⚡</button></div></div>'}document.getElementById('proxyList').innerHTML=html||'<div class="loading">Пусто</div>'}
function extractServer(link){try{return new URL(link).searchParams.get('server')}catch(e){return null}}
function testPing(btn,link){var server=extractServer(link);if(!server){toast('❌ Не удалось определить сервер');return}btn.innerText='⏳';btn.disabled=true;btn.style.color='';var pings=[],attempts=3,current=0,finished=false;var timeout=setTimeout(function(){if(!finished){finished=true;if(pings.length>0)showResult(Math.min.apply(null,pings),btn);else{btn.innerText='∞ мс';btn.style.color='#ef4444';btn.disabled=false}}},8000);function doPing(){if(finished||current>=attempts){if(!finished&&pings.length>0){finished=true;clearTimeout(timeout);showResult(Math.min.apply(null,pings),btn)}return}var start=performance.now();var img=new Image();img.onload=img.onerror=function(){if(finished)return;var ping=Math.max(1,Math.round(performance.now()-start));pings.push(ping);current++;setTimeout(doPing,200)};setTimeout(function(){if(!img.complete&&!finished){img.src='';current++;setTimeout(doPing,100)}},3000);img.src='https://'+server+'/favicon.ico?'+Date.now()+'_'+current}function showResult(ping,button){var c;if(ping<80)c='#4ade80';else if(ping<150)c='#84cc16';else if(ping<250)c='#fbbf24';else if(ping<400)c='#f97316';else c='#ef4444';button.innerText=ping+' мс';button.style.color=c;button.disabled=false}doPing()}
function renderSubs(){if(!appData||!appData.subscriptions){document.getElementById('subscriptionList').innerHTML='<div class="loading">Загрузка...</div>';return}var html='';var list=appData.subscriptions;for(var i=0;i<list.length;i++){var s=list[i];html+='<div class="item-card" data-copy="'+s.link+'"><div class="item-name">'+s.name+'</div><span class="tag tag-copy">📋 Копировать</span></div>'}document.getElementById('subscriptionList').innerHTML=html||'<div class="loading">Пусто</div>'}
function openLink(link){var tg=link;if(link.indexOf('https://t.me/proxy')===0)tg=link.replace('https://t.me/proxy','tg://proxy');else if(link.indexOf('http://t.me/proxy')===0)tg=link.replace('http://t.me/proxy','tg://proxy');else if(link.indexOf('https://t.me/webproxy')===0)tg=link.replace('https://t.me/webproxy','tg://webproxy');else if(link.indexOf('http://t.me/webproxy')===0)tg=link.replace('http://t.me/webproxy','tg://webproxy');else if(link.indexOf('https://t.me/socks')===0)tg=link.replace('https://t.me/socks','tg://socks');else if(link.indexOf('http://t.me/socks')===0)tg=link.replace('http://t.me/socks','tg://socks');if(tg.indexOf('tg://')===0)window.location.href=tg;else window.open(link,'_blank')}
function copyLink(el,link){navigator.clipboard.writeText(link).then(function(){el.classList.add('copied');var n=el.querySelector('.item-name').innerText,t=el.querySelector('.tag-copy')||el.querySelector('.tag-github'),ot=t?t.innerText:'';if(el.querySelector('.item-name'))el.querySelector('.item-name').innerText='✅ Скопировано!';if(t)t.innerText='✔ Готово';var toastEl=document.getElementById('toast');toastEl.innerText='✅ Ссылка скопирована!';toastEl.classList.add('show');setTimeout(function(){el.classList.remove('copied');if(el.querySelector('.item-name'))el.querySelector('.item-name').innerText=n;if(t)t.innerText=ot;toastEl.classList.remove('show')},2000)}).catch(function(){var a=document.createElement('textarea');a.value=link;document.body.appendChild(a);a.select();document.execCommand('copy');document.body.removeChild(a);alert('✅ Ссылка скопирована!\n\n'+link)})}
function toast(text){var t=document.getElementById('toast');t.innerText=text;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2500)}
function checkAnnouncement(){if(!appData)return;var anns=[];if(appData.announcements&&Array.isArray(appData.announcements))anns=appData.announcements.filter(function(a){return a.show});if(anns.length===0&&appData.announcement&&appData.announcement.show)anns=[appData.announcement];if(anns.length===0)return;var ann=anns[anns.length-1];if(!ann.title&&!ann.message)return;var seen=localStorage.getItem('ann_seen');if(seen===ann.id)return;document.getElementById('annTitle').innerText=ann.title||'Объявление';document.getElementById('annMessage').innerText=ann.message||'';document.getElementById('announcementOverlay').classList.add('show');document.getElementById('annClose').onclick=function(){document.getElementById('announcementOverlay').classList.remove('show');localStorage.setItem('ann_seen',ann.id)}}

// === ПОИСК ПОДПИСОК НА GITHUB (С ДИАГНОСТИКОЙ) ===

var KNOWN_REPOS=[
  'PeiYingh/Clash-V2ray-Trojan-Vmess-SS',
  'ALIILAPRO/v2rayNG-Config',
  'yebekhe/TelegramV2rayCollector',
  'freefq/free',
  'ermaozi/get_subscribe',
  'learnhard-cn/free_proxy_ss',
  'aiboboxx/v2rayfree',
  'Pawdroid/Free-servers',
  'vxiaov/free_proxy',
  'barry-fan/V2Ray-Config',
  'ircfspace/warpsub',
  'mabna75/ConfigCollector',
  'Epodonios/v2ray-configs',
  'azadnetme/Clash-V2ray-Trojan-Vmess-SS',
  'MiSaturo/XrayCollector',
  'soroushmirzaei/telegram-configs-collector',
  'DigiV2ray/DigiV2ray',
  'V2RAYCONFIGScollector/V2Ray_Subscription',
  'OneClick2ray/OneClick2ray',
  'X4Z1ma2/Proxy',
  'Sahaneh/Proxy',
  'MoeinPnx/V2ray',
  'Capoouo/freeproxy',
  'TheNetworks/Proxy',
  'vfarid/v2ray-worker'
];

var SEARCH_QUERIES=[
  'v2ray subscription in:name,description',
  'clash proxy config in:name',
  'hiddify subscription in:name',
  'free vpn subscription in:name',
  'vless vmess sub in:name',
  'trojan proxy config in:name',
  'xray subscription in:name',
  'sing-box config in:name',
  'v2rayNG config in:name',
  'free proxy list in:name',
  'vpn subscription link in:name',
  'v2ray collector in:name',
  'telegram proxy config in:name',
  'shadowsocks subscription in:name',
  'wireguard config in:name'
];

var URL_PATTERNS=[
  /https?:\/\/[^\s"'`<>\[\]]*(?:sub|subscription|subscribe|link|config|vpn|proxy|v2ray|hiddify|clash|vless|vmess|trojan|sing-box|singbox|wireguard)[^\s"'`<>\[\]]*/gi,
  /https?:\/\/raw\.githubusercontent\.com\/[^\s"'`<>\[\]]+/gi,
  /https?:\/\/gist\.githubusercontent\.com\/[^\s"'`<>\[\]]+/gi,
  /https?:\/\/[^\s"'`<>\[\]]*\.github\.io\/[^\s"'`<>\[\]]*(?:sub|config|vpn)[^\s"'`<>\[\]]*/gi,
  /https?:\/\/[^\s"'`<>\[\]]*\/(?:sub|config|link|vpn)[^\s"'`<>\[\]]*/gi
];

function extractUrls(text,set){
  if(!text)return;
  URL_PATTERNS.forEach(function(re){
    var m;
    var r=new RegExp(re.source,'gi');
    while((m=r.exec(text))!==null){
      var u=m[0].replace(/[.)]$/,'');
      if(u.length>20&&u.length<500)set.add(u);
    }
  });
  var b64=text.match(/[A-Za-z0-9+\/=]{60,}/g);
  if(b64){b64.slice(0,50).forEach(function(s){try{extractUrls(atob(s),set)}catch(e){}});}
}

function searchGitHubSubscriptions(){
  var btn=document.getElementById('searchSubBtn');
  var list=document.getElementById('githubSubList');
  if(!btn||!list)return;
  btn.disabled=true;
  btn.innerHTML='<span class="spinner"></span>Проверка...';
  list.style.display='block';
  list.innerHTML='<div class="loading">🔍 Проверяем токен...</div>';

  fetch('https://api.github.com/user',{headers:GITHUB_HEADERS})
  .then(function(r){
    if(!r.ok) throw new Error('Токен не работает! Код: '+r.status);
    return r.json();
  })
  .then(function(user){
    list.innerHTML='<div class="loading">✅ Токен работает! Пользователь: '+user.login+'<br>Ищем подписки...</div>';
    return doSearch(list,btn);
  })
  .catch(function(err){
    list.innerHTML='<div class="loading" style="color:#ef4444">❌ Ошибка: '+err.message+'<br><br>Проверь токен в настройках GitHub</div>';
    btn.disabled=false;
    btn.innerHTML='🔍 Найти подписки на GitHub';
  });
}

function doSearch(list,btn){
  var allUrls=new Set();
  var allRepos=new Set();
  var tasks=[];
  var done=0;
  var total=KNOWN_REPOS.length+SEARCH_QUERIES.length;

  function updateProgress(){
    done++;
    list.innerHTML='<div class="loading">🔍 Обработано '+done+'/'+total+'...</div>';
  }

  KNOWN_REPOS.forEach(function(repo){
    tasks.push(
      fetch('https://api.github.com/repos/'+repo+'/readme',{headers:GITHUB_HEADERS})
      .then(function(r){return r.ok?r.text():''})
      .then(function(text){extractUrls(text,allUrls);updateProgress()})
      .catch(function(){updateProgress()})
    );
  });

  SEARCH_QUERIES.forEach(function(q){
    tasks.push(
      fetch('https://api.github.com/search/repositories?q='+encodeURIComponent(q)+'&sort=updated&order=desc&per_page=5',{headers:GITHUB_HEADERS})
      .then(function(r){return r.json()})
      .then(function(data){
        if(data.items&&data.items.length>0){
          data.items.forEach(function(it){allRepos.add(it.full_name)});
        }
        updateProgress();
      })
      .catch(function(){updateProgress()})
    );
  });

  Promise.all(tasks).then(function(){
    list.innerHTML='<div class="loading">🔍 Парсим найденные репозитории ('+allRepos.size+' шт.)...</div>';
    var repoArray=Array.from(allRepos).slice(0,20);
    var repoTasks=repoArray.map(function(repo){
      return fetch('https://api.github.com/repos/'+repo+'/readme',{headers:GITHUB_HEADERS})
        .then(function(r){return r.ok?r.text():''})
        .then(function(text){extractUrls(text,allUrls)})
        .catch(function(){});
    });
    return Promise.all(repoTasks);
  }).then(function(){
    var arr=Array.from(allUrls).slice(0,50);
    finishSearch(list,btn,arr);
  }).catch(function(){
    var arr=Array.from(allUrls).slice(0,50);
    finishSearch(list,btn,arr);
  });
}

function finishSearch(list,btn,arr){
  btn.disabled=false;
  btn.innerHTML='🔍 Найти подписки на GitHub';
  if(!arr||arr.length===0){
    list.innerHTML='<div class="loading">😔 Ничего не найдено. Попробуй позже.</div>';
    return;
  }
  var html='<h3 style="text-align:center;margin:0 0 16px;color:#a78bfa">🔍 Найдено ссылок: '+arr.length+'</h3>';
  arr.forEach(function(link,i){
    var short=link.length>50?link.slice(0,50)+'…':link;
    var safe=link.replace(/"/g,'&quot;');
    html+='<div class="item-card" data-copy="'+safe+'">';
    html+='<div class="item-name" style="font-size:12px;font-weight:normal;word-break:break-all">'+short+'</div>';
    html+='<span class="tag tag-github">📋 Копировать</span>';
    html+='</div>';
  });
  list.innerHTML=html;
  toast('✅ Найдено '+arr.length+' ссылок');
}

document.addEventListener('click',function(e){
  var t=e.target.closest('[data-action]');
  if(t){var a=t.getAttribute('data-action');
    if(a==='proxy'){showScreen('proxyScreen');autoRefresh('proxy')}
    else if(a==='subscription'){showScreen('subscriptionScreen');autoRefresh('sub')}
    else if(a==='about'){showScreen('aboutScreen')}
    else if(a==='privacy'){document.getElementById('aboutScreen').classList.remove('active');showScreen('privacyScreen')}
    else if(a==='back'){goBack()}
    else if(a==='refresh-proxy'){var b=document.getElementById('refreshProxyBtn');b.disabled=true;b.innerHTML='<span class="spinner"></span>Обновление...';isLoading=false;autoRefresh('proxy');setTimeout(function(){b.disabled=false;b.innerHTML='🔄 Обновить список';toast('✅ Список обновлён')},1500)}
    else if(a==='refresh-sub'){var b=document.getElementById('refreshSubBtn');b.disabled=true;b.innerHTML='<span class="spinner"></span>Обновление...';isLoading=false;autoRefresh('sub');setTimeout(function(){b.disabled=false;b.innerHTML='🔄 Обновить список';toast('✅ Список обновлён')},1500)}
    else if(a==='search-sub'){searchGitHubSubscriptions()}
    return;}
  var f=e.target.closest('[data-filter]');if(f){filterProxies(f.getAttribute('data-filter'),f);return}
  var p=e.target.closest('[data-ping]');if(p){e.stopPropagation();testPing(p,p.getAttribute('data-ping'));return}
  var c=e.target.closest('[data-copy]');if(c){copyLink(c,c.getAttribute('data-copy'));return}
  var l=e.target.closest('[data-link]');if(l){openLink(l.getAttribute('data-link'));return}
});

setTimeout(function(){var sp=document.getElementById('splashScreen');if(sp){sp.classList.add('hide');setTimeout(function(){sp.style.display='none';checkAnnouncement()},600)}},2200);
