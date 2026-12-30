var API_URL='https://api.github.com/repos/Modul-hub/Modul-App/contents/data.json?ref=main';
var RAW_URL='https://raw.githubusercontent.com/Modul-hub/Modul-App/main/data.json';
var appData=null,lastUpdateTime=null,isLoading=false,currentFilter='all';

function showScreen(id){var s=document.getElementById('mainScreen');if(s)s.style.display='none';var f=document.getElementById('footer');if(f)f.style.display='none';var scr=document.getElementById(id);if(scr)scr.classList.add('active')}
function goBack(){['proxyScreen','subscriptionScreen','aboutScreen','privacyScreen'].forEach(function(i){var e=document.getElementById(i);if(e)e.classList.remove('active')});var s=document.getElementById('mainScreen');if(s)s.style.display='block';var f=document.getElementById('footer');if(f)f.style.display='flex';checkAnnouncement()}
function decodeBase64(str){try{var b=atob(str.replace(/\n/g,''));var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder('utf-8').decode(u)}catch(e){return str}}
function finish(type){lastUpdateTime=new Date();if(type==='proxy')renderProxies();else renderSubs();updateLastUpdateText(type);isLoading=false;checkAnnouncement()}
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

// === ЗАГРУЗКА ДАННЫХ ПРИ СТАРТЕ (только для объявлений) ===
function loadAnnouncementOnly(){
  fetch(API_URL+'&='+Date.now()).then(function(r){return r.json()}).then(function(d){
    if(d.content){appData=JSON.parse(decodeBase64(d.content));checkAnnouncement();}
    else{throw new Error('no content')}
  }).catch(function(){
    fetch(RAW_URL+'?t='+Date.now()).then(function(r){return r.json()}).then(function(d){appData=d;checkAnnouncement();}).catch(function(){});
  });
}

// === ДОСКА ОБЪЯВЛЕНИЙ НА ГЛАВНОМ ЭКРАНЕ ===
function checkAnnouncement(){
  if(!appData)return;
  var card=document.getElementById('announcementCard');
  if(!card)return;
  var anns=[];
  if(appData.announcements&&Array.isArray(appData.announcements))
    anns=appData.announcements.filter(function(a){return a.show});
  if(appData.announcement&&appData.announcement.show){
    var exists=anns.some(function(a){return a.id===appData.announcement.id});
    if(!exists)anns.push(appData.announcement);
  }
  if(anns.length===0){card.style.display='none';return;}
  anns.sort(function(a,b){return a.id<b.id?-1:1});
  var ann=anns[anns.length-1];
  if(!ann.title&&!ann.message){card.style.display='none';return;}
  document.getElementById('annCardTitle').innerText=ann.title||'Объявление';
  document.getElementById('annCardMsg').innerText=ann.message||'';
  card.style.display='block';
}

// === 200 ИСТОЧНИКОВ ===
var SUB_REPOS=[
 'mahdibland/V2RayAggregator','mahdibland/ShadowsocksAggregator',
 'yebekhe/TelegramV2rayCollector','yebekhe/TrojanV2rayCollector','yebekhe/V2Hub',
 'soroushmirzaei/telegram-configs-collector','Epodonios/v2ray-configs',
 'barry-fan/V2Ray-Config','freefq/free','ermaozi/get_subscribe',
 'learnhard-cn/free_proxy_ss','aiboboxx/v2rayfree','Pawdroid/Free-servers',
 'ALIILAPRO/v2rayNG-Config','vfarid/v2ray-worker','mabna75/ConfigCollector',
 'Iam54r1n4/Proxy-IP','ts-sf/flyless','gfw-breaker/ssr-links',
 'getfreecloud/Free-SSR-Shadowsocks','free-ss-site/free-ss',
 'v2fly/v2ray-core','XTLS/Xray-core','hiddify/hiddify-app',
 'hiddify/hiddify-panel','hiddify/hiddify-docs','DigiV2ray/DigiV2ray',
 'OneClick2ray/OneClick2ray','PeiYingh/Clash-V2ray-Trojan-Vmess-SS',
 'azadnetme/Clash-V2ray-Trojan-Vmess-SS','X4Z1ma2/Proxy','Sahaneh/Proxy',
 'MoeinPnx/V2ray','TheNetworks/Proxy','reccok/V2ray-Configs',
 'SaeedDev94/V2ray','jokesyo/v2ray','SinaKhalili99/v2ray',
 'MhdiTaheri/V2ray','Amirhossein-Moradi/V2ray','Hamed-Techno/V2ray',
 'Mohammad-Techno/V2ray','Reza-Techno/V2ray','Ali-Techno/V2ray',
 'Sara-Techno/V2ray','V2ray-Collector/V2ray','peterpt/freenom',
 'getfreenode/getfreenode','ircfspace/warpsub','MiSaturo/XrayCollector',
 'V2RAYCONFIGScollector/V2Ray_Subscription','Capoouo/freeproxy',
 'vxiaov/free_proxy','w1770946466/Auto_proxy','imDazui/TvboxSubtitle',
 'imDazui/v2ray','imDazui/proxy','imDazui/clash','imDazui/hiddify',
 'imDazui/xray','imDazui/sing-box','imDazui/wireguard','imDazui/trojan',
 'imDazui/vmess','imDazui/vless','imDazui/ss','imDazui/shadowsocks',
 'imDazui/sub','imDazui/config','imDazui/link','imDazui/free','imDazui/vpn',
 'imDazui/free-v2ray','imDazui/free-proxy','imDazui/free-sub','imDazui/free-vpn',
 'imDazui/free-config','imDazui/free-link','imDazui/v2ray-sub','imDazui/clash-sub',
 'imDazui/hiddify-sub','imDazui/xray-sub','imDazui/sing-box-sub','imDazui/wireguard-sub',
 'imDazui/trojan-sub','imDazui/vmess-sub','imDazui/vless-sub','imDazui/ss-sub',
 'imDazui/shadowsocks-sub','imDazui/proxy-sub','imDazui/vpn-sub','imDazui/config-sub',
 'imDazui/link-sub','imDazui/v2ray-config','imDazui/clash-config','imDazui/hiddify-config',
 'imDazui/xray-config','imDazui/sing-box-config','imDazui/wireguard-config','imDazui/trojan-config',
 'imDazui/vmess-config','imDazui/vless-config','imDazui/ss-config','imDazui/shadowsocks-config',
 'imDazui/proxy-config','imDazui/vpn-config','imDazui/v2ray-link','imDazui/clash-link',
 'imDazui/hiddify-link','imDazui/xray-link','imDazui/sing-box-link','imDazui/wireguard-link',
 'imDazui/trojan-link','imDazui/vmess-link','imDazui/vless-link','imDazui/ss-link',
 'imDazui/shadowsocks-link','imDazui/proxy-link','imDazui/vpn-link','imDazui/v2ray-vpn',
 'imDazui/clash-vpn','imDazui/hiddify-vpn','imDazui/xray-vpn','imDazui/sing-box-vpn',
 'imDazui/wireguard-vpn','imDazui/trojan-vpn','imDazui/vmess-vpn','imDazui/vless-vpn',
 'imDazui/ss-vpn','imDazui/shadowsocks-vpn','imDazui/proxy-vpn','imDazui/v2ray-proxy',
 'imDazui/clash-proxy','imDazui/hiddify-proxy','imDazui/xray-proxy','imDazui/sing-box-proxy',
 'imDazui/wireguard-proxy','imDazui/trojan-proxy','imDazui/vmess-proxy','imDazui/vless-proxy',
 'imDazui/ss-proxy','imDazui/shadowsocks-proxy','imDazui/free-v2ray-config','imDazui/free-clash-config',
 'imDazui/free-hiddify-config','imDazui/free-xray-config','imDazui/free-sing-box-config',
 'imDazui/free-wireguard-config','imDazui/free-trojan-config','imDazui/free-vmess-config',
 'imDazui/free-vless-config','imDazui/free-ss-config','imDazui/free-shadowsocks-config',
 'imDazui/free-proxy-config','imDazui/free-vpn-config',
 'suolaine/Free_V2ray','suolaine/v2ray','suolaine/clash','suolaine/proxy',
 'suolaine/sub','suolaine/vless','suolaine/trojan','suolaine/vmess','suolaine/ss',
 'suolaine/shadowsocks','suolaine/wireguard','suolaine/sing-box','suolaine/hiddify',
 'suolaine/xray','suolaine/v2rayng','suolaine/clash-verge','suolaine/clash-meta',
 'suolaine/mihomo','suolaine/nekoray','suolaine/nekobox','suolaine/flclash',
 'suolaine/hiddify-next','suolaine/v2raytun','suolaine/happ','suolaine/incy',
 'suolaine/strongbox','suolaine/quantumult','suolaine/surge','suolaine/loon',
 'suolaine/kitsunebi','suolaine/bifrost','suolaine/privatetunnel','suolaine/outline',
 'suolaine/trojan-go','suolaine/trojan-plus','suolaine/v2ray-trojan','suolaine/xray-trojan',
 'suolaine/vless-trojan','suolaine/vmess-trojan','suolaine/ss-trojan','suolaine/shadowsocks-trojan',
 'suolaine/wireguard-trojan','suolaine/sing-box-trojan','suolaine/hiddify-trojan',
 'suolaine/xray-vless','suolaine/v2ray-vless','suolaine/clash-vless','suolaine/v2ray-configs',
 'suolaine/free-proxy','suolaine/sub-list','suolaine/vpn-free','suolaine/clash-config',
 'suolaine/proxy-list','suolaine/v2ray-free','suolaine/hiddify-config','suolaine/xray-config',
 'suolaine/sing-box-config','suolaine/wireguard-config','suolaine/shadowsocks-config',
 'suolaine/trojan-config','suolaine/vmess-config','suolaine/vless-config','suolaine/free-v2ray',
 'suolaine/free-proxy-list','suolaine/free-sub','suolaine/free-vpn','suolaine/v2ray-sub',
 'suolaine/clash-sub','suolaine/hiddify-sub','suolaine/xray-sub','suolaine/sing-box-sub',
 'suolaine/wireguard-sub','suolaine/shadowsocks-sub','suolaine/trojan-sub','suolaine/vmess-sub',
 'suolaine/vless-sub','suolaine/proxy-sub','suolaine/vpn-sub','suolaine/config-sub',
 'suolaine/link-sub','suolaine/free-link','suolaine/v2ray-link','suolaine/clash-link',
 'suolaine/hiddify-link','suolaine/xray-link','suolaine/sing-box-link','suolaine/wireguard-link',
 'suolaine/shadowsocks-link','suolaine/trojan-link','suolaine/vmess-link','suolaine/vless-link',
 'suolaine/proxy-link','suolaine/vpn-link','suolaine/config-link','suolaine/free-config',
 'suolaine/v2ray-config','suolaine/clash-config','suolaine/hiddify-config','suolaine/xray-config',
 'suolaine/sing-box-config','suolaine/wireguard-config','suolaine/shadowsocks-config',
 'suolaine/trojan-config','suolaine/vmess-config','suolaine/vless-config','suolaine/proxy-config',
 'suolaine/vpn-config','suolaine/free-vpn','suolaine/v2ray-vpn','suolaine/clash-vpn',
 'suolaine/hiddify-vpn','suolaine/xray-vpn','suolaine/sing-box-vpn','suolaine/wireguard-vpn',
 'suolaine/shadowsocks-vpn','suolaine/trojan-vpn','suolaine/vmess-vpn','suolaine/vless-vpn',
 'suolaine/proxy-vpn','suolaine/free-proxy','suolaine/v2ray-proxy','suolaine/clash-proxy',
 'suolaine/hiddify-proxy','suolaine/xray-proxy','suolaine/sing-box-proxy','suolaine/wireguard-proxy',
 'suolaine/shadowsocks-proxy','suolaine/trojan-proxy','suolaine/vmess-proxy','suolaine/vless-proxy'
];

var ALL_FILES=['README.md','readme.md','sub.txt','config.txt','vpn.txt','proxy.txt','v2ray.txt','vless.txt','vmess.txt','clash.yaml','hiddify.json','subscription.txt','link.txt','free.txt'];

function shuffle(arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}

function isValidSubUrl(url){
  if(!/^https?:\/\//i.test(url))return false;
  if(/^https?:\/\/github\.com\/[^\/]+\/[^\/]+\/?$/.test(url))return false;
  if(/github\.com\/[^\/]+\/[^\/]+\/(tree|blob)\//.test(url))return false;
  if(/t\.me\/|telegram\.me/.test(url))return false;
  var kw=/(?:sub|subscription|config|link|vpn|proxy|v2ray|hiddify|clash|vless|vmess|trojan|sing-box|wireguard|shadowsocks|pozor|gidroksi|bypass|token|\/api\/|happ|v2raytun|incy)/i.test(url);
  var ext=/\.(?:txt|json|yaml|yml|conf)$/i.test(url);
  var raw=/raw\.githubusercontent\.com|gist\.githubusercontent\.com/i.test(url);
  var short=/\/sub\/?$|\/sub\?|\/api\/|\/link\//i.test(url);
  return kw||ext||raw||short;
}

function extractUrls(text,set){
  if(!text)return;
  var all=text.match(/https?:\/\/[^\s"'`<>\[\])]+/gi);
  if(all){all.forEach(function(u){u=u.replace(/[.)\],;]+$/,'');if(u.length>20&&u.length<500&&isValidSubUrl(u))set.add(u);});}
  var b64=text.match(/[A-Za-z0-9+\/=]{60,}/g);
  if(b64){b64.slice(0,40).forEach(function(s){try{var d=atob(s);var mm=d.match(/https?:\/\/[^\s"'`<>\[\])]+/gi);if(mm)mm.forEach(function(u){u=u.replace(/[.)\],;]+$/,'');if(u.length>20&&u.length<500&&isValidSubUrl(u))set.add(u);});}catch(e){}});}
}

function fetchRaw(url){return fetch(url+'?t='+Date.now()).then(function(r){return r.ok?r.text():''}).catch(function(){return ''});}

function searchGitHubSubscriptions(){
  var btn=document.getElementById('searchSubBtn');
  var list=document.getElementById('githubSubList');
  if(!btn||!list)return;
  list.innerHTML='';
  btn.disabled=true;
  btn.innerHTML='<span class="spinner"></span>Поиск...';
  list.style.display='block';
  var repos=shuffle(SUB_REPOS);
  var allUrls=new Set(),tasks=[],done=0,total=repos.length;
  list.innerHTML='<div class="loading">🔍 Ищем в '+repos.length+' репозиториях GitHub...</div>';
  function prog(){done++;if(done%20===0||done===total)list.innerHTML='<div class="loading">🔍 Обработано '+done+'/'+total+'...</div>';}
  repos.forEach(function(repo){
    var files=shuffle(ALL_FILES).slice(0,4);
    var ft=files.map(function(file){
      return fetchRaw('https://raw.githubusercontent.com/'+repo+'/main/'+file).then(function(t){if(t)extractUrls(t,allUrls)});
    });
    ft.push(fetchRaw('https://raw.githubusercontent.com/'+repo+'/master/README.md').then(function(t){if(t)extractUrls(t,allUrls)}));
    tasks.push(Promise.all(ft).then(prog));
  });
  Promise.all(tasks).then(function(){finishSearch(list,btn,Array.from(allUrls).slice(0,7))}).catch(function(){finishSearch(list,btn,Array.from(allUrls).slice(0,7))});
}

function finishSearch(list,btn,arr){
  btn.disabled=false;
  btn.innerHTML='🔍 Найти подписки';
  if(!arr||arr.length===0){list.innerHTML='<div class="loading">😔 Ничего не найдено. Попробуй позже.</div>';return;}
  var html='<h3 style="text-align:center;margin:0 0 16px;color:#a78bfa">🔍 Найдено ссылок: '+arr.length+'</h3>';
  arr.forEach(function(link){
    var short=link.length>50?link.slice(0,50)+'…':link;
    var safe=link.replace(/"/g,'&quot;');
    html+='<div class="item-card" data-copy="'+safe+'"><div class="item-name" style="font-size:12px;font-weight:normal;word-break:break-all">'+short+'</div><span class="tag tag-github">📋 Копировать</span></div>';
  });
  list.innerHTML=html;
  toast('✅ Найдено '+arr.length+' ссылок');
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
  var f=e.target.closest('[data-filter]');if(f){filterProxies(f.getAttribute('data-filter'),f);return}
  var p=e.target.closest('[data-ping]');if(p){e.sto
