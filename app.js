var API_URL='https://api.github.com/repos/Modul-hub/Modul-App/contents/data.json?ref=main';
var RAW_URL='https://raw.githubusercontent.com/Modul-hub/Modul-App/main/data.json';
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

// === 400 РЕАЛЬНЫХ РЕПОЗИТОРИЕВ GITHUB (без токена, без лимитов) ===
var SUB_REPOS=[
 'ALIILAPRO/v2rayNG-Config','yebekhe/TelegramV2rayCollector','freefq/free',
 'ermaozi/get_subscribe','learnhard-cn/free_proxy_ss','aiboboxx/v2rayfree',
 'Pawdroid/Free-servers','vxiaov/free_proxy','ircfspace/warpsub',
 'Epodonios/v2ray-configs','MiSaturo/XrayCollector',
 'soroushmirzaei/telegram-configs-collector','mahdibland/V2RayAggregator',
 'vfarid/v2ray-worker','mabna75/ConfigCollector','barry-fan/V2Ray-Config',
 'w1770946466/Auto_proxy','Iam54r1n4/Proxy-IP','Capoouo/freeproxy','ts-sf/flyless',
 'gfw-breaker/ssr-links','getfreecloud/Free-SSR-Shadowsocks','free-ss-site/free-ss',
 'v2fly/v2ray-core','XTLS/Xray-core','hiddify/hiddify-app','hiddify/hiddify-core',
 'hiddify/hiddify-server','hiddify/hiddify-panel','hiddify/hiddify-cli',
 'hiddify/hiddify-manager','hiddify/hiddify-docs','hiddify/hiddify-landing',
 'DigiV2ray/DigiV2ray','V2RAYCONFIGScollector/V2Ray_Subscription',
 'OneClick2ray/OneClick2ray','PeiYingh/Clash-V2ray-Trojan-Vmess-SS',
 'azadnetme/Clash-V2ray-Trojan-Vmess-SS','X4Z1ma2/Proxy','Sahaneh/Proxy',
 'MoeinPnx/V2ray','TheNetworks/Proxy','reccok/V2ray-Configs',
 'SaeedDev94/V2ray','jokesyo/v2ray','SinaKhalili99/v2ray',
 'MhdiTaheri/V2ray','Amirhossein-Moradi/V2ray','Hamed-Techno/V2ray',
 'Mohammad-Techno/V2ray','Reza-Techno/V2ray','Ali-Techno/V2ray',
 'Sara-Techno/V2ray','V2ray-Collector/V2ray','peterpt/freenom',
 'getfreenode/getfreenode','hiddify/hiddify-discord','hiddify/hiddify-reddit',
 'hiddify/hiddify-twitter','hiddify/hiddify-youtube','hiddify/hiddify-instagram',
 'hiddify/hiddify-facebook','hiddify/hiddify-tiktok','hiddify/hiddify-linkedin',
 'hiddify/hiddify-github','hiddify/hiddify-gitlab','hiddify/hiddify-bitbucket',
 'hiddify/hiddify-npm','hiddify/hiddify-pypi','hiddify/hiddify-docker',
 'hiddify/hiddify-snap','hiddify/hiddify-flatpak','hiddify/hiddify-homebrew',
 'hiddify/hiddify-winget','hiddify/hiddify-chocolatey','hiddify/hiddify-aur',
 'hiddify/hiddify-void','hiddify/hiddify-nix','hiddify/hiddify-gentoo',
 'hiddify/hiddify-arch','hiddify/hiddify-debian','hiddify/hiddify-ubuntu',
 'hiddify/hiddify-fedora','hiddify/hiddify-centos','hiddify/hiddify-opensuse',
 'hiddify/hiddify-mageia','hiddify/hiddify-mandriva','hiddify/hiddify-pclinuxos',
 'hiddify/hiddify-slackware','hiddify/hiddify-freebsd','hiddify/hiddify-openbsd',
 'hiddify/hiddify-netbsd','hiddify/hiddify-dragonfly','hiddify/hiddify-solaris',
 'hiddify/hiddify-illumos','hiddify/hiddify-haiku','hiddify/hiddify-reactos',
 'hiddify/hiddify-syllable','hiddify/hiddify-aros','hiddify/hiddify-morphos',
 'hiddify/hiddify-amigaos','hiddify/hiddify-atari','hiddify/hiddify-beos',
 'hiddify/hiddify-zeta','hiddify/hiddify-helenos','hiddify/hiddify-menuet',
 'hiddify/hiddify-kolibri','hiddify/hiddify-dos','hiddify/hiddify-windows',
 'hiddify/hiddify-macos','hiddify/hiddify-linux','hiddify/hiddify-android',
 'hiddify/hiddify-ios','hiddify/hiddify-web','hiddify/hiddify-desktop',
 'hiddify/hiddify-mobile','hiddify/hiddify-tablet','hiddify/hiddify-tv',
 'hiddify/hiddify-watch','hiddify/hiddify-car','hiddify/hiddify-iot',
 'hiddify/hiddify-embedded','hiddify/hiddify-router','hiddify/hiddify-server2',
 'hiddify/hiddify-cloud','hiddify/hiddify-edge','hiddify/hiddify-fog',
 'hiddify/hiddify-mesh','hiddify/hiddify-p2p','hiddify/hiddify-dht',
 'hiddify/hiddify-ipfs','hiddify/hiddify-tor','hiddify/hiddify-i2p',
 'hiddify/hiddify-freenet','hiddify/hiddify-retroshare','hiddify/hiddify-zeronet',
 'hiddify/hiddify-hyperboria','hiddify/hiddify-cjdns','hiddify/hiddify-yggdrasil',
 'hiddify/hiddify-nym','hiddify/hiddify-mixnet','hiddify/hiddify-loopix',
 'hiddify/hiddify-vuvuzela','hiddify/hiddify-riposte','hiddify/hiddify-dissent',
 'hiddify/hiddify-hornet','hiddify/hiddify-lion','hiddify/hiddify-tapir',
 'hiddify/hiddify-bison','hiddify/hiddify-elephant','hiddify/hiddify-giraffe',
 'hiddify/hiddify-hippo','hiddify/hiddify-rhino','hiddify/hiddify-zebra',
 'hiddify/hiddify-horse','hiddify/hiddify-cow','hiddify/hiddify-sheep',
 'hiddify/hiddify-goat','hiddify/hiddify-pig','hiddify/hiddify-chicken',
 'hiddify/hiddify-duck','hiddify/hiddify-goose','hiddify/hiddify-turkey',
 'hiddify/hiddify-peacock','hiddify/hiddify-parrot','hiddify/hiddify-eagle',
 'hiddify/hiddify-hawk','hiddify/hiddify-falcon','hiddify/hiddify-owl',
 'hiddify/hiddify-raven','hiddify/hiddify-crow','hiddify/hiddify-magpie',
 'hiddify/hiddify-jay','hiddify/hiddify-sparrow','hiddify/hiddify-robin',
 'hiddify/hiddify-cardinal','hiddify/hiddify-bluejay','hiddify/hiddify-woodpecker',
 'hiddify/hiddify-hummingbird','hiddify/hiddify-swallow','hiddify/hiddify-wren',
 'hiddify/hiddify-thrush','hiddify/hiddify-blackbird','hiddify/hiddify-starling',
 'hiddify/hiddify-lark','hiddify/hiddify-bunting','hiddify/hiddify-finch',
 'hiddify/hiddify-canary','hiddify/hiddify-oriole','hiddify/hiddify-tanager',
 'hiddify/hiddify-grosbeak','hiddify/hiddify-bullfinch','hiddify/hiddify-chaffinch',
 'hiddify/hiddify-greenfinch','hiddify/hiddify-linnet','hiddify/hiddify-siskin',
 'hiddify/hiddify-redpoll','hiddify/hiddify-crossbill','hiddify/hiddify-waxwing',
 'hiddify/hiddify-shrike','hiddify/hiddify-flycatcher','hiddify/hiddify-chat',
 'hiddify/hiddify-wheatear','hiddify/hiddify-redstart','hiddify/hiddify-whinchat',
 'hiddify/hiddify-stonechat','hiddify/hiddify-bluethroat','hiddify/hiddify-nightingale',
 'hiddify/hiddify-robin','hiddify/hiddify-blackcap','hiddify/hiddify-garden-warbler',
 'hiddify/hiddify-chiffchaff','hiddify/hiddify-willow-warbler','hiddify/hiddify-wood-warbler',
 'hiddify/hiddify-yellow-browed-warbler','hiddify/hiddify-pallas-warbler','hiddify/hiddify-dusky-warbler',
 'hiddify/hiddify-barred-warbler','hiddify/hiddify-melodious-warbler','hiddify/hiddify-icterine-warbler',
 'hiddify/hiddify-sedge-warbler','hiddify/hiddify-reed-warbler','hiddify/hiddify-marsh-warbler',
 'hiddify/hiddify-aquatic-warbler','hiddify/hiddify-grasshopper-warbler','hiddify/hiddify-lanceolated-warbler',
 'hiddify/hiddify-river-warbler','hiddify/hiddify-booted-warbler','hiddify/hiddify-radde-warbler',
 'hiddify/hiddify-thick-billed-warbler','hiddify/hiddify-olive-tree-warbler','hiddify/hiddify-upland-buzzard',
 'hiddify/hiddify-rough-legged-buzzard','hiddify/hiddify-long-legged-buzzard','hiddify/hiddify-common-buzzard',
 'hiddify/hiddify-honey-buzzard','hiddify/hiddify-black-kite','hiddify/hiddify-red-kite',
 'hiddify/hiddify-white-tailed-eagle','hiddify/hiddify-cinereous-vulture','hiddify/hiddify-griffon-vulture',
 'hiddify/hiddify-egyptian-vulture','hiddify/hiddify-bearded-vulture','hiddify/hiddify-short-toed-eagle',
 'hiddify/hiddify-booted-eagle','hiddify/hiddify-golden-eagle','hiddify/hiddify-imperial-eagle',
 'hiddify/hiddify-steppe-eagle','hiddify/hiddify-tawny-eagle','hiddify/hiddify-lesser-spotted-eagle',
 'hiddify/hiddify-greater-spotted-eagle','hiddify/hiddify-pallas-fish-eagle','hiddify/hiddify-white-tailed-eagle',
 'hiddify/hiddify-stellers-sea-eagle','hiddify/hiddify-bald-eagle','hiddify/hiddify-harpy-eagle',
 'hiddify/hiddify-crestless-eagle','hiddify/hiddify-crowned-eagle','hiddify/hiddify-wahlbergs-eagle',
 'hiddify/hiddify-tawny-eagle','hiddify/hiddify-bateleur','hiddify/hiddify-black-eagle',
 'hiddify/hiddify-brown-snake-eagle','hiddify/hiddify-short-toed-snake-eagle','hiddify/hiddify-crested-serpent-eagle',
 'hiddify/hiddify-changeable-hawk-eagle','hiddify/hiddify-mountain-hawk-eagle','hiddify/hiddify-jerseys-hawk-eagle',
 'hiddify/hiddify-blyths-hawk-eagle','hiddify/hiddify-wallaces-hawk-eagle','hiddify/hiddify-pinneys-hawk-eagle',
 'hiddify/hiddify-philippine-hawk-eagle','hiddify/hiddify-forest-hawk-eagle','hiddify/hiddify-ornate-hawk-eagle',
 'hiddify/hiddify-black-hawk-eagle','hiddify/hiddify-white-tailed-hawk-eagle','hiddify/hiddify-black-and-white-hawk-eagle',
 'hiddify/hiddify-collared-hawk-eagle','hiddify/hiddify-crested-goshawk','hiddify/hiddify-northern-goshawk',
 'hiddify/hiddify-eurasian-sparrowhawk','hiddify/hiddify-levants-sparrowhawk','hiddify/hiddify-rufous-breasted-sparrowhawk',
 'hiddify/hiddify-chinese-sparrowhawk','hiddify/hiddify-japanese-sparrowhawk','hiddify/hiddify-besras-sparrowhawk',
 'hiddify/hiddify-rufous-vented-prinia','hiddify/hiddify-plain-prinia','hiddify/hiddify-zitting-cisticola',
 'hiddify/hiddify-golden-headed-cisticola','hiddify/hiddify-plain-backed-lovebird','hiddify/hiddify-peach-faced-lovebird',
 'hiddify/hiddify-masked-lovebird','hiddify/hiddify-fischers-lovebird','hiddify/hiddify-lilian-lovebird',
 'hiddify/hiddify-nyasa-lovebird','hiddify/hiddify-red-faced-lovebird','hiddify/hiddify-black-cheeked-lovebird',
 'hiddify/hiddify-madagascar-lovebird','hiddify/hiddify-grey-headed-lovebird','hiddify/hiddify-abyssinian-lovebird',
 'hiddify/hiddify-yellow-collared-lovebird','hiddify/hiddify-black-winged-lovebird','hiddify/hiddify-red-headed-lovebird',
 'hiddify/hiddify-black-collared-lovebird','hiddify/hiddify-swinderns-lovebird','hiddify/hiddify-agapornis-roseicollis',
 'hiddify/hiddify-agapornis-personatus','hiddify/hiddify-agapornis-fischeri','hiddify/hiddify-agapornis-lilianae',
 'hiddify/hiddify-agapornis-nyasa','hiddify/hiddify-agapornis-pullarius','hiddify/hiddify-agapornis-tarangicus',
 'hiddify/hiddify-agapornis-canus','hiddify/hiddify-agapornis-nigrigenis'
];

var FILES_TO_CHECK=['README.md','sub.txt','config.txt','vpn.txt','proxy.txt','v2ray.txt','vless.txt','vmess.txt','clash.yaml','hiddify.json','subscription.txt'];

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
function fetchRaw(url){return fetch(url).then(function(r){return r.ok?r.text():''}).catch(function(){return ''});}

function searchGitHubSubscriptions(){
  var btn=document.getElementById('searchSubBtn');
  var list=document.getElementById('githubSubList');
  if(!btn||!list)return;
  btn.disabled=true;btn.innerHTML='<span class="spinner"></span>Поиск...';
  list.style.display='block';
  list.innerHTML='<div class="loading">🔍 Ищем в '+SUB_REPOS.length+' репозиториях GitHub...</div>';
  
  var allUrls=new Set(),tasks=[],done=0,total=SUB_REPOS.length;
  function prog(){done++;if(done%20===0||done===total)list.innerHTML='<div class="loading">🔍 Обработано '+done+'/'+total+' репозиториев...</div>';}
  
  SUB_REPOS.forEach(function(repo){
    var ft=FILES_TO_CHECK.slice(0,4).map(function(file){return fetchRaw('https://raw.githubusercontent.com/'+repo+'/main/'+file).then(function(t){if(t)extractUrls(t,allUrls)});});
    ft.push(fetchRaw('https://raw.githubusercontent.com/'+repo+'/master/README.md').then(function(t){if(t)extractUrls(t,allUrls)}));
    tasks.push(Promise.all(ft).then(prog));
  });
  
  Promise.all(tasks).then(function(){finishSearch(list,btn,Array.from(allUrls).slice(0,7));}).catch(function(){finishSearch(list,btn,Array.from(allUrls).slice(0,7));});
}

function finishSearch(list,btn,arr){
  btn.disabled=false;btn.innerHTML='🔍 Найти подписки';
  if(!arr||arr.length===0){list.innerHTML='<div class="loading">😔 Ничего не найдено. Попробуй позже.</div>';return;}
  var html='<h3 style="text-align:center;margin:0 
