/* SuperPlugin v3.0 — единый плагин Lampa. Автор: magikarpus.
   Основано на: head_source (magikarpus), head_filter (@and7ey), no-mic (@pavelpikta),
   notrailer (llpp.in), etor/lgbt (CUB), cub-rating (@rootu), seasons/vote_colour/dorama/tmdb_mod (tvigl),
   rezka comments (@BDV_Burik), ts-preload (@rootu), pubtorr (LME), surs (Roman V),
   random_movie (timurmaltsev), picker (mragasferon), torrent_styles (@pavelpikta),
   anti-dmca (@levende), паттерн настроек (sanprojects/lampa-hub), токены app.css (yumata/lampa). */
(function () {
 'use strict';
 if (window.__superplugin) return;
 window.__superplugin = true;

 var S = Lampa.Storage, NS = 'sp_';
 function get(k, d) { var v = S.get(NS + k, d); return v === '' && d === null ? null : v; }
 function set(k, v) { try { S.set(NS + k, v); } catch (e) { console.warn('[sp] storage:', k, e); } }
 function qa(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
 function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }

 function spLeaf(body, txt) {
  var f = null;
  body.find('div,span').each(function () {
   if (f) return;
   if (!this.children.length && (this.textContent || '').trim() === txt) f = $(this);
  });
  return f || $();
 }
 function spRoot(body) { var r = body.find('.full-start-new').parent(); return r.length ? r : body; }
 function spSec(body, el) {
  var root = spRoot(body), n = el;
  while (n.length && n.parent().length && n.parent()[0] !== root[0]) n = n.parent();
  return (n.length && n.parent()[0] === root[0]) ? n : $();
 }
 function spSecTitle(body, t) {
  var title = body.find('.items-line__title').filter(function () {
   var text = this.textContent.trim();
   return text === t || (t === 'Подробнее' && text === 'Подробно');
  }).first();
  return title.length ? spSec(body, title) : $();
 }
 function findReactionsRow(body) {
  var row = body.find('.full-start-new__reactions, .full-start__reactions').first();
  if (!row.length) row = body.find('[class*="reactions"]').first();
  if (!row.length) {
   var el = null;
   body.find('div,span').each(function () {
    if (el) return;
    var t = (this.textContent || '').trim();
    if (/^(🔥|👍|🤔|💩|😴)/.test(t) && t.length < 12) el = this;
   });
   if (el) row = $(el).parent();
  }
  return row;
 }
 function findReactionButton(body) {
  var btns = body.find('.full-start-new__buttons, .full-start__buttons').first();
  if (!btns.length) return $();
  var btn = null;
  btns.children().each(function () {
   if (btn) return;
   var c = this.className || '', h = this.innerHTML || '', t = (this.textContent || '');
   if (/reaction/i.test(c) || /reaction/i.test(h) || /Реакц/i.test(t)) btn = $(this);
  });
  return btn || $();
 }
 function findMoreButton(body) {
  var btns = body.find('.full-start-new__buttons, .full-start__buttons').first();
  if (!btns.length) return $();
  var btn = null;
  btns.children().each(function () {
   if (btn) return;
   var c = this.className || '', t = (this.textContent || '').trim();
   if (/button--(?:options|more)\b/i.test(c) || /^[.·•]{3}$/.test(t)) btn = $(this);
  });
  return btn || $();
 }

 var GH_REPO = 'magikarpus/superplugin';
 var ICON_BOLT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2 3 14h7l-1 8 11-12h-7l1-8z"/></svg>';
 var ICON_DICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/></svg>';
 var ICON_USERS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
 var ICON_SPARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>';
 var ICON_LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>';
 var ICON_INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
 function moreIcon(title) {
  var t = (title || '').toLowerCase();
  if (/друз|посовет|подел/.test(t)) return ICON_USERS;
  if (/факт/.test(t)) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9H9Zm1 3h4m-3 2h2m-1-5v-6m-2-2 2 2 2-2"/></svg>';
  if (/ai|ассист/.test(t)) return ICON_SPARK;
  if (/рекоменд|подбор/.test(t)) return ICON_LIST;
  if (/факт|интересн|инфо/.test(t)) return ICON_INFO;
  return ICON_LIST;
 }
 function moreKey(title) {
  return 'more_' + String(title || '').toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '_').replace(/^_+|_+$/g, '');
 }

 var CSS = ".head .sp-head-hidden{display:none!important}.sp-panel{background:rgba(0,0,0,.3);border-radius:1em;padding:1em}.sp-title{font-size:1.4em;font-weight:600;line-height:1.3}.sp-muted{opacity:.6}.sp-headline{font-size:1.1em;margin-bottom:.4em}.sp-meta{font-size:1.1em;margin-top:.4em}.sp-btn{display:inline-flex;align-items:center;padding:.8em 1.4em;border-radius:.3em;background:rgba(255,255,255,.1);font-size:1.1em;font-weight:600}.sp-btn.focus{background:#fff;color:#1d1f20}.sp-head-source{display:inline-flex;align-items:center;padding:.4em .8em;border-radius:.3em;font-size:1.1em;font-weight:600}.sp-head-source.focus{background:#fff;color:#1d1f20}.sp-head-source__arrow{width:1em;height:1em;margin-left:.3em}.sp-head-picker{width:2.2em;height:2.2em;padding:.3em}.sp-head-picker.focus{background:#fff;color:#1d1f20;border-radius:.3em}.sp-react-row{cursor:pointer;border-radius:1em}.sp-react-row.focus{box-shadow:0 0 0 .3em #fff}.sp-more-btn svg{width:1.4em;height:1.4em;flex-shrink:0}.sp-season{position:absolute;left:0;bottom:.5em;z-index:12;padding:.3em .5em;border-radius:0 .8em .8em 0;background:rgba(0,0,0,.6);color:#fff;font-weight:600;font-size:1em;line-height:1}.sp-phead{padding:1em 1.5em 1.1em}.sp-phead .sp-muted{font-size:1.1em}.sp-pgrid{display:flex;flex-wrap:wrap;padding:0 .9em}.sp-pitem{box-sizing:border-box;width:16.6666%;padding:0 .6em 1.4em}.sp-pitem .card{width:100%;margin:0;padding:0}.sp-pitem .card__title{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;height:1.25em;line-height:1.25}.sp-pitem .card__age{margin-top:.18em;line-height:1.25;min-height:1.25em} .sp-pitem{position:relative;margin-bottom:1.55em}.sp-pitem .sp-refresh{position:absolute;top:.55em;right:1.15em;z-index:2;display:flex;align-items:center;justify-content:center;width:2.6em;height:2.6em;border-radius:50%;background:rgba(12,16,22,.80);color:#fff;box-shadow:0 1px 5px rgba(0,0,0,.24);cursor:pointer}.sp-refresh svg{width:1.5em;height:1.5em;pointer-events:none}.sp-pitem .sp-refresh.focus,.sp-pitem .sp-refresh.hover{background:#fff;color:#16191d;box-shadow:0 0 0 .22em #21252b}.sp-pitem .sp-pcard{z-index:0}@media(max-aspect-ratio:6/5){.sp-pitem{width:33.333%}}@media(max-aspect-ratio:3/4){.sp-pitem{width:50%}}.sp-ptools{display:flex;flex-wrap:wrap;padding:0 1.5em 1.1em}.sp-ptools .full-start__button{font-size:1.1em;padding:0 1.15em;margin:0 .6em .6em 0;justify-content:center}.sp-ptools .full-start__button:last-child{margin-right:0}@media(max-width:480px){body.sp-picker-open .head__title{visibility:hidden}}@media(max-width:580px){.sp-ptools .full-start__button{padding:0 .55em;flex-grow:1;margin-right:.35em}.sp-pitem .sp-refresh{width:3.5em;height:3.5em}.sp-ptools .full-start__button{font-size:1.08em;min-height:3em}.sp-phead .sp-muted{opacity:.85}}body.sp-torr-color .torrent-item__seeds{color:#33cc33}body.sp-torr-color .torrent-item__bitrate{color:#ff9933}body.sp-torr-color .torrent-item__ffprobe .m-audio{background:rgba(60,160,240,.3);color:#fff;border-radius:.3em}body.sp-torr-color .torrent-item__ffprobe .m-channels{background:rgba(70,200,130,.3);color:#fff;border-radius:.3em}body.sp-torr-color .torrent-item__size{opacity:.7}body.sp-normalize .pkr-btn,body.sp-normalize .random-movie-rate{font-family:inherit;border-radius:.3em}body.sp-normalize .pkr-btn--primary{background:rgba(255,255,255,.1);color:#fff}body.sp-normalize .pkr-btn.focus{background:#fff;color:#1d1f20}";
 // Отступы ограничены стартовым блоком.
 CSS += '.sp-layout .full-start-new__right>.full-start-new__head{margin:0 0 .35em}' +
  '.sp-layout .full-start-new__right>.full-start-new__title{margin:0;line-height:1.12}' +
  '.sp-layout .full-start-new__right>.full-start-new__tagline{margin:.35em 0 0;line-height:1.3}' +
  '.sp-layout .full-start-new__right>.full-start-new__details>span{position:relative;margin:0;line-height:1.35;max-width:100%;overflow-wrap:anywhere}' +
  '.sp-layout .full-start-new__right>.full-start-new__details{column-gap:1.45em;overflow:hidden;row-gap:.22em}' +
  '.sp-layout .full-start-new__details .sp-unit{white-space:nowrap}' +
  '.sp-layout .full-start-new__details>span+span:before{content:"·";opacity:.65;position:absolute;left:-.87em}' +
  '.sp-layout .sp-off{display:none!important}' +
  '.sp-layout .full-start-new__reactions{flex-wrap:wrap;row-gap:.35em}' +
  '.sp-rev-initial{display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(127,127,127,.23);font-weight:600}' +
  '.sp-review-list .full-review{white-space:normal;overflow-wrap:anywhere;max-width:100%;margin:0 0 1.2em;min-width:0}' +
  '.sp-review-list .full-review__user-email{max-width:none;white-space:normal}' +
  '.sp-review-list .full-review__user{min-width:0}' +
  '.sp-review-list .full-review__text{display:block;max-height:none;white-space:pre-line;overflow:visible}' +
  '.sp-layout .full-start-new__right>.full-start-new__details{margin:.65em 0 0;padding:0;min-height:0;height:auto;flex-wrap:wrap;row-gap:.4em}' +
  '.sp-layout .full-start-new__details>span:first-child{margin-left:0}' +
  '.sp-layout .full-start-new__right>.full-start-new__rate-line{padding-top:0;margin:.8em 0 0;flex-wrap:wrap;row-gap:.5em}' +
  '.sp-layout .full-start-new__right>.full-start-new__reactions{margin:1em 0 0;padding:0;max-width:100%;width:fit-content}' +
  '.sp-layout .full-start-new__rate-line,.sp-layout .full-start-new__reactions{gap:.55em .75em;min-height:0}' +
  '.sp-layout .full-start-new__rate-line>.full-start__rate{margin:0!important}' +
  '.sp-layout .full-start-new__reactions>div:not(.reaction){padding:0}' +
  '.sp-layout .full-start__rate,.sp-layout .full-start__rate>div:first-child,.sp-layout .reaction{border-radius:.5rem}' +
  '.sp-layout .reaction,.sp-layout .full-start__rate{background-color:rgba(0,0,0,.32);box-sizing:border-box;height:2.4rem}' +
  '.sp-layout .reaction--voted{background-color:rgba(255,255,255,.32)}' +
  '.sp-layout .full-start__rate>div:first-child{height:100%}' +
  '.sp-layout .full-start-new__buttons>.sp-more-btn>svg{margin:0}' +
  '.sp-layout .full-start-new__right>.full-start-new__buttons{margin:1.25em 0 0;flex-wrap:wrap;row-gap:.65em}';
 CSS += '.sp-layout.full-start-new{padding-bottom:2em}' +
  '.sp-layout .full-start-new__right{min-width:0}' +
  '.sp-layout .full-start-new__right>.full-start-new__title{display:block;overflow:visible;white-space:normal;overflow-wrap:anywhere;-webkit-line-clamp:unset}' +
  '.sp-layout .full-start-new__tagline,.sp-layout .sp-play-hidden,.sp-layout .sp-chips.sp-empty,.sp-layout .sp-chips:empty,.sp-layout .full-start-new__head:empty,.sp-layout .full-start-new__details:empty{display:none!important}' +
  '.sp-layout .full-start-new__right>.full-start-new__head{display:flex;flex-wrap:wrap;gap:.3em 1em;margin:.6em 0 0;white-space:normal;height:auto;line-height:1.35}' +
  '.sp-layout .sp-chips{display:flex;flex-wrap:wrap;gap:.55em;margin-bottom:.75em}' +
  '.sp-layout .sp-chips>*{margin:0;line-height:1.1}' +
  '.sp-layout .full-start-new__buttons{overflow:visible;gap:.6em}' +
  '.sp-layout .full-start-new__buttons>.full-start__button{margin:0;max-width:100%}' +
  '.sp-layout .full-start__button.focus span{white-space:normal;overflow-wrap:anywhere}' +
  '@media(max-width:580px){.sp-layout .full-start-new__buttons>.full-start__button{padding:0 .72em;min-height:2.8em;height:auto}.sp-layout .full-start-new__title.twolines{font-size:2.5em}}';
 function injectCss() {
  if ($('#super-css').length) return;
  $('head').append('<style id="super-css">' + CSS + '</style>');
  $('body').toggleClass('sp-normalize', get('normalize', true));
  $('body').toggleClass('sp-torr-color', get('torr_color', true));
 }

 (function () {
  var L = window.lampa_settings; if (!L) return;
  if (S.get('sp_torrents_use', true)) { L.torrents_use = true; L.demo = false; L.read_only = false; }
  if (S.get('sp_lgbt_flag', true)) { L.disable_features = L.disable_features || {}; L.disable_features.lgbt = true; }
 })();

 var MIGRATE = {
  'head_source_visible':'head_source','head_source_arrow':'head_arrow','head_source_hidden':'head_hidden',
  'head_filter_show_search':'head_show_search','head_filter_show_settings':'head_show_settings',
  'head_filter_show_premium':'head_show_premium','head_filter_show_profile':'head_show_profile',
  'head_filter_show_feed':'head_show_feed','head_filter_show_notice':'head_show_notice',
  'head_filter_show_broadcast':'head_show_broadcast','head_filter_show_fullscreen':'head_show_fullscreen',
  'head_filter_show_reload':'head_show_reload','head_filter_show_blackfriday':'head_show_blackfriday',
  'head_filter_show_split':'head_show_split','head_filter_show_time':'head_show_time',
  'tmdb_mod_enabled':'home_enabled','random_movie_ratings_v1':'discover_ratings',
  'dso_torrent_styles_coloredBadges':'torr_color',
  'rezka_comment_host':'rezka_host','rezka_comment_cookie':'rezka_cookie','rezka_comment_proxy':'rezka_proxy'
 };
 function migrate() {
  if (get('migrated')) return;
  Object.keys(MIGRATE).forEach(function (old) {
   var v = S.get(old, null);
   if (v !== '' && v != null && localStorage.getItem(NS + MIGRATE[old]) === null) set(MIGRATE[old], v);
  });
  set('migrated', true);
 }

 var CATALOG = [
  {id:'modss',group:'online',name:"MODS's",author:'@modss_group',url:'http://modss.tv',mirrors:['http://lampa.stream/modss','http://n.modss.tv'],badges:['free','vip','bot'],descr:'Озвучки и сезоны одним экраном, скип интро, пуши о сериях, ТВ+радио. VIP=4K.',def:'primary'},
  {id:'bwa',group:'online',name:'BWA RC',author:'@bwa',url:'https://bwa.ad/rc',mirrors:[],badges:['free'],descr:'Rezka, VideoCDN, HDVB, Filmix и др. Авто-зеркала.',def:'backup'},
  {id:'online_mod',group:'online',name:'Онлайн Мод',author:'@t_anton',url:'https://nb557.github.io/plugins/online_mod.js',mirrors:['https://nb557.surge.sh/online_mod.js'],badges:['free','risk'],descr:'Lumex, HDrezka, FanSerials. Хаб помечает код: eval.',def:'off'},
  {id:'showy',group:'online',name:'Showy',author:'@showybot',url:'http://showwwy.com/m.js',mirrors:['http://showy.online/m.js'],badges:['free','bot','4k','unstable'],descr:'Кнопка Showy FREE. Условия просмотра зависят от сервиса.',def:'off'},
  {id:'z01',group:'online',name:'Z01',author:'@z01support',url:'http://z01.online/live',mirrors:[],badges:['free'],descr:'Фильмы и сериалы онлайн.',def:'off'},
  {id:'skaz_tv',group:'online',name:'Skaz TV & Online',author:'@helpiptv',url:'http://skaz.tv/tv.js',mirrors:['http://skaztv.online/tv.js'],badges:['free','tv'],descr:'1900+ каналов + онлайн 4K.',def:'off'},
  {id:'onlineskaz',group:'online',name:'Онлисказ 4K',author:'@helpiptv',url:'http://skaz.tv/onlines.js',mirrors:[],badges:['free','4k'],descr:'Онлайн 4K без ТВ.',def:'off'},
  {id:'netfix',group:'online',name:'NetFix',author:'@netfix_party',url:'https://netfix.cc/netfix.js',mirrors:[],badges:['free'],descr:'Кино и сериалы, высокое качество.',def:'off'},
  {id:'filmix',group:'online',name:'Filmix',author:'@filmix',url:'https://lampaplugins.github.io/store/fx.js',mirrors:[],badges:['account'],descr:'Каталог Filmix, нужен аккаунт.',def:'off'},
  {id:'amedia',group:'online',name:'Amedia',author:'@byskaz',url:'https://skaz.tv/amedia/a.js',mirrors:[],badges:['android'],descr:'Онлайн только для Android (apk 1.12.5+).',def:'off'},
  {id:'stream',group:'online',name:'Онлайн Stream',author:'',url:'http://arkmv.ru/vod',mirrors:[],badges:['free'],descr:'Онлайн-просмотр, резерв.',def:'off'},
  {id:'np',group:'source',name:'NUMParser',author:'igorek1986',url:'https://igorek1986.github.io/lampa-plugins/np.js',mirrors:[],badges:['account'],descr:'Альтернативный каталог: непросмотренное, таймкоды на сервере, MyShows, аниме, 4K. Включайте отдельно.',def:'off'},
  {id:'surs',group:'home',name:'SURS',author:'Roman V (aviamovie)',url:'https://aviamovie.github.io/surs.js',mirrors:[],badges:['free'],descr:'Подборки на главной по жанрам, стримингам и сборам.',def:'on'},
  {id:'antidmca',group:'core',name:'Anti-DMCA',author:'@levende',url:'https://levende.github.io/lampa-plugins/anti-dmca.js',mirrors:[],badges:['free'],descr:'Открывает карточки, скрытые по жалобам правообладателей.',def:'on'},
  {id:'tmdb_proxy',group:'core',name:'TMDB Proxy',author:'CUB/Lampa',url:'https://cub.best/plugin/tmdb-proxy',mirrors:['https://cub.black/plugin/tmdb-proxy'],badges:['official'],descr:'Прокси TMDB для РФ.',def:'on'},
  {id:'iptv',group:'core',name:'IPTV',author:'CUB/Lampa',url:'https://cub.best/plugin/iptv',mirrors:['https://cub.black/plugin/iptv'],badges:['official','account'],descr:'m3u, EPG, архив, избранное.',def:'on'},
  {id:'collections',group:'core',name:'Коллекции',author:'CUB/Lampa',url:'https://cub.best/plugin/collections',mirrors:['https://cub.black/plugin/collections'],badges:['official','account'],descr:'Подборки сообщества CUB.',def:'on'},
  {id:'hub',group:'core',name:'Хаб расширений',author:'sanprojects',url:'https://sanprojects.github.io/lampa-hub/lampa-hub.js',mirrors:[],badges:['trusted'],descr:'Единый магазин + проверка кода.',def:'on'}
 ];

 // Метки сканера Lampa Hub от 30.12.2026 не являются заключением о безопасности.
 var notes = {
  modss:'Хаб предупреждает об HTTP и eval. Доступность не подтверждена.',
  bwa:'Хаб отмечает обфускацию.', showy:'HTTP. В веб-версии HTTPS загрузка может блокироваться.',
  online_mod:'Риск по оценке хаба (eval, stealer).',np:'Риск по оценке хаба (stealer).',
  iptv:'В Lampa 3.5.8 канал на главной регистрируется без имени и заголовка.',
  z01:'Загрузчик HTTP.',skaz_tv:'HTTP. В проверенной версии кнопка не появилась.',
  onlineskaz:'Хаб отмечает HTTP, eval и загрузчик.',netfix:'Хаб отмечает обфускацию.',
  amedia:'Хаб отмечает обфускацию.',stream:'Предупреждение хаба. Ответ HTTP 502 при проверке.'
 };
 function pluginsList() {
  var list = S.get('plugins', []);
  if (typeof list === 'string') { try { list = JSON.parse(list); } catch (e) { list = []; } }
  if (Object.prototype.toString.call(list) !== '[object Array]') list = [];
  return list;
 }
 function findInstalled(e) {
  var list = pluginsList(), urls = [e.url].concat(e.mirrors || []);
  for (var i = 0; i < list.length; i++) if (list[i] && urls.indexOf(list[i].url) >= 0) return list[i];
  return null;
 }
 function savePlugins(list, status) {
  try {
   S.set('plugins', list);
   if (localStorage.getItem('plugins') === JSON.stringify(list)) return status;
  } catch (e) {}
  return 'failed';
 }
 function ensurePlugin(e) {
  var inst = findInstalled(e);
  if (inst) {
   if (!inst.status) { inst.status = 1; return savePlugins(pluginsList(), 'enabled'); }
   return 'exists';
  }
  var list = pluginsList();
  list.push({url: e.url, name: e.name, status: 1});
  return savePlugins(list, 'added');
 }

 function editText(title, key, def, after) {
  Lampa.Input.edit({title: title, value: get(key, def || ''), free: true, nosave: true}, function (v) {
   set(key, (v || '').trim());
   Lampa.Noty.show('Сохранено: ' + title);
   if (after) after();
   try { Lampa.Controller.toggle('settings_component'); } catch (e) {}
  });
 }

 function ghMenu() {
  var url = 'https://github.com/' + GH_REPO;
  Lampa.Select.show({title: 'GitHub проекта',
   items: [{title: url, subtitle: 'Скопировать ссылку', v: 'copy'}],
   onSelect: function () {
    try {
     Lampa.Utils.copyTextToClipboard(url, function () { Lampa.Noty.show('Ссылка скопирована'); },
      function () { Lampa.Noty.show(url); });
    } catch (e) { Lampa.Noty.show(url); }
   },
   onBack: function () { Lampa.Controller.toggle('settings_component'); }});
 }

 /* ── Визард ── */
 var PLAYLISTS = [
  {id:'loganettv',name:'LoganetTV · Все каналы',url:'https://loganettv.github.io/playlists/all.m3u'},
  {id:'ngrch',name:'NGRCH · Русские каналы',url:'https://ngrch.github.io/iptv/ru.m3u'}
 ];
 function addPlaylist(p) {
  var key = 'iptv_playlist_custom', list = S.get(key,[]);
  if (!Array.isArray(list)) return 'Неизвестный формат списка IPTV';
  if (list.some(function (item) { return item && String(item.url || '').trim() === p.url; })) return 'Уже добавлен';
  var next = list.concat([{id:Lampa.Utils.uid(),custom:true,url:p.url,name:p.name}]);
  try {
   S.set(key,next);
   if (localStorage.getItem(key) === JSON.stringify(next)) return 'Добавлен в локальные плейлисты IPTV';
  } catch (err) { console.warn('[super] IPTV',err); }
  return 'Не удалось подтвердить сохранение';
 }

 var STEPS = [
  {id:'preset', title:'Как настроить?', items:[{t:'По умолчанию',v:'rec'},{t:'Настрою сам',v:'full'}]},
  {id:'online', title:'Онлайн-источники', multi:true, source:function(){ return CATALOG.filter(function(e){return e.group==='online';}); }},
  {id:'extra', title:'Каталог и главная', multi:true, source:function(){ return CATALOG.filter(function(e){return e.group==='source' || e.group==='home';}); }},
  {id:'torrents', title:'Торренты', multi:true, items:[{t:'Включить торренты',v:'on',checked:true},{t:'Предзагрузка TorrServer',v:'preload',checked:true},{t:'Каталог парсеров',v:'parsers',checked:true},{t:'Цветные бейджи торрентов',v:'color',checked:true},{t:'Скрывать Blu-Ray диски',v:'hidebd'}]},
  {id:'home', title:'Подборки главной', multi:true, items:[{t:'Премьеры и топы',v:'base',checked:true},{t:'Стриминги',v:'stream',checked:true},{t:'Дорамы и донхуа',v:'dorama',checked:true},{t:'Русское кино',v:'ru',checked:true}]},
  {id:'cards', title:'Карточка фильма', multi:true, items:[{t:'Рейтинг CUB',v:'cub',checked:true},{t:'Цвета рейтингов',v:'color',checked:true},{t:'Бейджи сезонов',v:'seasons',checked:true},{t:'Трейлеры',v:'trailer',checked:true},{t:'Комментарии Rezka',v:'rezka',checked:true}]},
  {id:'discover', title:'Что посмотреть', multi:true, items:[{t:'Подборщик',v:'on',checked:true},{t:'Учитывать оценки',v:'ai',checked:true}]},
  {id:'ui', title:'Интерфейс', multi:true, items:[{t:'Скрыть микрофон',v:'nomic',checked:true},{t:'Кнопка источника в шапке',v:'source',checked:true}]},
  {id:'tv', title:'ТВ и коллекции', multi:true, items:[{t:'IPTV от CUB',v:'iptv',id:'iptv',checked:false},{t:'Коллекции CUB',v:'collections',checked:true}].concat(PLAYLISTS.map(function (p) {
   return {t:p.name,v:p.id,descr:'Бесплатный плейлист · ' + p.url + ' · Для просмотра включите IPTV от CUB'};
  }))}
 ];
 function recAnswers() { return {
  preset:'rec', online:['modss','bwa'], extra:['surs'],
  torrents:['on','preload','parsers','color'], home:['base','stream','dorama','ru'],
  cards:['cub','color','seasons','trailer','rezka'], discover:['on','ai'],
  ui:['nomic','source'], tv:['collections'] }; }

 function applyAnswers() {
  var a = get('wizard_answers', {});
  if (a.ui) { set('nomic', a.ui.indexOf('nomic') >= 0); set('head_source', a.ui.indexOf('source') >= 0); }
  if (a.cards) {
   set('trailer', a.cards.indexOf('trailer') >= 0);
   set('cards_cub', a.cards.indexOf('cub') >= 0);
   set('cards_color', a.cards.indexOf('color') >= 0);
   set('cards_seasons', a.cards.indexOf('seasons') >= 0);
   set('rezka_on', a.cards.indexOf('rezka') >= 0);
  }
  if (a.torrents) {
   set('torrents_use', a.torrents.indexOf('on') >= 0);
   set('ts_preload', a.torrents.indexOf('preload') >= 0);
   set('parsers_on', a.torrents.indexOf('parsers') >= 0);
   set('torr_color', a.torrents.indexOf('color') >= 0);
   set('torr_hidebd', a.torrents.indexOf('hidebd') >= 0);
  }
  if (a.home) {
   set('home_base', a.home.indexOf('base') >= 0);
   set('home_stream', a.home.indexOf('stream') >= 0);
   set('home_dorama', a.home.indexOf('dorama') >= 0);
   set('home_ru', a.home.indexOf('ru') >= 0);
  }
  if (a.discover) { set('discover_on', a.discover.indexOf('on') >= 0); set('ai_on', a.discover.indexOf('ai') >= 0); }
 }

 function defChecked(it, st) {
  var a = get('wizard_answers', {})[st.id];
  if (it.id === 'np' && !findInstalled(it) && !wizardNP) return false;
  if (a) return a.indexOf(it.v || it.id) >= 0;
  return !!it.checked || it.def === 'primary' || it.def === 'backup' || it.def === 'on';
 }

 var wizardBack = 'content', wizardNP = false;
 function wizard(i) {
  if (!i) wizardNP = false;
  if (!i && Lampa.Controller.enabled().name !== 'select') wizardBack = Lampa.Controller.enabled().name === 'settings_component' ? 'settings_component' : 'content';
  i = i || 0;
  var st = STEPS[i];
  if (!st) return finishWizard();
  var raw = st.source ? st.source() : st.items;
  var items = raw.map(function (it) {
   return {
    title: it.name || it.t,
    subtitle: (it.author ? 'Автор: ' + it.author + ' · ' : '') + (it.descr || '') + (notes[it.id] ? ' ' + notes[it.id] : ''),
    checkbox: !!st.multi, checked: defChecked(it, st), value: it.v || it.id
   };
  });
  if (st.multi) {
   var answers = get('wizard_answers', {});
   answers[st.id] = items.filter(function (it) { return it.checked; }).map(function (it) { return it.value; });
   set('wizard_answers', answers);
  }
  if (st.multi) items.push({title:'Дальше', value:'__next'});
  Lampa.Select.show({
   title:'Шаг ' + (i + 1) + '/' + STEPS.length + ' · ' + st.title, items:items,
   onCheck:function (a) {
    var ans = get('wizard_answers', {}); var arr = ans[st.id] = ans[st.id] || [];
    if (a.value === 'np') wizardNP = !!a.checked;
    var ix = arr.indexOf(a.value);
    if (a.checked && ix < 0) arr.push(a.value);
    if (!a.checked && ix >= 0) arr.splice(ix, 1);
    set('wizard_answers', ans);
   },
   onSelect:function (a) {
    var ans = get('wizard_answers', {});
    if (a.value === '__next') return wizard(i + 1);
    ans[st.id] = a.value; set('wizard_answers', ans);
    if (st.id === 'preset' && a.value === 'rec') { set('wizard_answers', recAnswers()); return finishWizard(); }
    wizard(i + 1);
   },
   onBack:function () {
    if (i > 0) return wizard(i - 1);
    set('wizard_skipped', true);
    Lampa.Controller.toggle(wizardBack);
   }
  });
 }

 function finishWizard() {
  var a = get('wizard_answers', {});
  // Оставляем место и для списка расширений, и для параметров мастера.
  if (seasonCacheSize() > 256 * 1024 && storageSize() > 10 * 1024 * 1024 - 32768)
   return clearSeasonCache(finishWizard);
  if (!backup('Мастер настройки',null,finishWizard)) return;
  applyAnswers();
  var onlineIds = Array.isArray(a.online) ? a.online : ['modss','bwa'];
  var extraIds = a.extra || [], tvIds = a.tv || [];
  var chosen = [];
  var selected = PLAYLISTS.filter(function (p) { return tvIds.indexOf(p.id) >= 0; });
  CATALOG.forEach(function (e) {
   if (e.id === 'hub') return;
   if (e.id === 'tmdb_proxy') { chosen.push(e); return; }
   if (e.group === 'online') { if (onlineIds.indexOf(e.id) >= 0) chosen.push(e); return; }
   if (e.group === 'source' || e.group === 'home') { if (extraIds.indexOf(e.id) >= 0) chosen.push(e); return; }
   if (e.id === 'iptv' || e.id === 'collections') { if (tvIds.indexOf(e.id) >= 0) chosen.push(e); return; }
   if (e.def === 'on') chosen.push(e);
  });
  set('configured', true);
  var rows = [], needReboot = false;
  chosen.forEach(function (e) {
   if ((e.url.indexOf('cub.best') >= 0 || e.url.indexOf('cub.black') >= 0) &&
       Lampa.Account && !Lampa.Account.logged()) { rows.push({name: e.name, st: '✗ нужен вход в CUB'}); return; }
   var r = ensurePlugin(e);
   if (r === 'added') { rows.push({name: e.name, st: '✓ добавлен в Расширения'}); needReboot = true; }
   else if (r === 'enabled') { rows.push({name: e.name, st: '✓ включён'}); needReboot = true; }
   else rows.push({name: e.name, st: r === 'failed' ? 'Не удалось сохранить' : 'Уже установлен'});
  });
  selected.forEach(function (p) { rows.push({name:p.name,st:addPlaylist(p)}); });
  if (selected.length) {
   var iptv = findInstalled({url:'https://cub.best/plugin/iptv',mirrors:['https://cub.black/plugin/iptv']});
   if (!iptv || !iptv.status) rows.push({name:'IPTV от CUB',st:'Для просмотра включите расширение'});
  }
  var html = $('<div class="sp-panel" style="max-height:60vh;overflow:auto"></div>');
  rows.forEach(function (r) {
   html.append('<div style="padding:.3em 0;border-bottom:1px solid rgba(255,255,255,.1)">' + r.st + ' · ' + r.name + '</div>');
  });
  html.append('<div style="margin-top:1em;opacity:.7">' +
   (needReboot ? 'Перезапусти Lampa, чтобы загрузить расширения.' : 'Список расширений не изменился.') + '</div>');
  Lampa.Modal.open({
   title: 'Результат', size: 'medium', align: 'center', html: html,
   buttons: [
    {name:'Перезагрузить сейчас', onSelect: function () { Lampa.Modal.close(); window.location.reload(); }},
    {name:'Позже', onSelect: function () { Lampa.Modal.close(); Lampa.Controller.toggle(wizardBack); }}
   ],
   onBack: function () { Lampa.Modal.close(); Lampa.Controller.toggle(wizardBack); }
  });
 }

 /* ── Порядок настроек + агрегатор ── */
 function settingsOrderModule() {
  var CORE = ['superplugin','interface','player','parser','server','account','plugins','content_rows','tmdb','parental_control','data','remote_configuration','shots','more'];
  var NAMES = {'superplugin':'Суперплагин','interface':'Интерфейс','player':'Плеер','parser':'Парсер',
   'server':'TorrServer','content_rows':'Каналы','tmdb':'TMDB','parental_control':'Родительский контроль','data':'Кеш и данные','remote_configuration':'Удалённая конфигурация','shots':'Shots','account':'Синхронизация','plugins':'Расширения','lampa_hub':'Хаб расширений','more':'Остальное'};
  var aggPending = false;
  function host() { var m = Lampa.Settings.main && Lampa.Settings.main(); return m && m.render().find('.settings-folder').first().parent(); }
  function isForeign(id) { return CORE.indexOf(id) < 0 && id.indexOf('sp_') !== 0; }
  function scan(h) { var ext = {};
   h.find('.settings-folder').each(function () { var id = this.getAttribute('data-component');
    if (id && isForeign(id)) ext[id] = $(this).find('.settings-folder__name').text() || id; });
   if (JSON.stringify(ext) !== JSON.stringify(get('ext_folders',{}))) set('ext_folders', ext); }
  function apply() { var h = host(); if (!h || !h.length) return;
   if (h.find('[data-component=superplugin]').length && !get('order_orig', []).length) set('order_orig', h.children('.settings-folder').map(function () {
    return this.getAttribute('data-component'); }).get());
   scan(h);
   var order = get('order', CORE).map(function (id) { return id === 'torrserver' ? 'server' : id; });
   var all = get('show_all', false), folders = h.children('.settings-folder');
   folders.each(function () {
    var id = this.getAttribute('data-component');
    if (id && isForeign(id)) $(this).toggleClass('hide', !all);
   });
   folders.sort(function (a, b) {
    var x = order.indexOf(a.dataset.component), y = order.indexOf(b.dataset.component);
    return (x < 0 ? order.length : x) - (y < 0 ? order.length : y);
   }).appendTo(h);
   var m = Lampa.Settings.main(); if (m && m.update) m.update(); }
  function openAgg(backCtx) {
   var ext = get('ext_folders', {}), keys = Object.keys(ext);
   if (!keys.length) return Lampa.Noty.show('Открой один раз главное меню настроек — список появится');
   Lampa.Select.show({title:'Настройки плагинов',
    items: keys.map(function (k) { return {title: ext[k], comp: k}; }),
    onSelect: function (a) {
     aggPending = true;
     Lampa.Select.close();
     setTimeout(function () {
      try { Lampa.Settings.create(a.comp); }
      catch (e) { aggPending = false; Lampa.Noty.show('Не удалось открыть: ' + a.title); }
     }, 30);
    },
    onBack: function () { Lampa.Controller.toggle(backCtx || 'settings_component'); }});
  }
  function move(id) { var order = get('order', CORE).slice(), i = order.indexOf(id);
   var items = [{title:'Выше', d:-1}, {title:'Ниже', d:1},
                {title:'В начало', d:'first'}, {title:'В конец', d:'last'}];
   Lampa.Select.show({title: NAMES[id] || id, items: items,
    onSelect: function (a) {
     if (i >= 0) order.splice(i, 1);
     var j = a.d === 'first' ? 0 : a.d === 'last' ? order.length :
      Math.max(0, Math.min(order.length, (i < 0 ? order.length : i) + a.d));
     order.splice(j, 0, id);
     set('order', order); apply(); setTimeout(editor, 50); },
    onBack: editor }); }
  function editor() { var order = get('order', CORE).slice();
   var items = order.map(function (id, i) { return {title:(i + 1) + '. ' + (NAMES[id] || id), id:id}; });
   items.push({title:'Пресет: рекомендуемый', act:'rec'}, {title:'Откатить: как было', act:'orig'},
    {title:'Чужие папки в корне', checkbox:true, checked:get('show_all', false), act:'show_all'});
   Lampa.Select.show({title:'Порядок настроек', items:items,
    onCheck: function (a) { if (a.act === 'show_all') { set('show_all', !!a.checked); apply(); } },
    onSelect: function (a) {
     if (a.act === 'rec') { set('order', CORE); apply(); return setTimeout(editor, 50); }
     if (a.act === 'orig') { var o = get('order_orig', []); if (o.length) { set('order', o); apply(); } return setTimeout(editor, 50); }
     if (a.act) return;
     move(a.id); },
    onBack: function () { Lampa.Controller.toggle('settings_component'); }}); }
  registerSetting({component:'superplugin', param:{name:'sp_order_btn', type:'button'},
   field:{name:'Порядок настроек', description:'Порядок папок главного меню настроек'},
   onChange: editor});
  registerSetting({component:'superplugin', param:{name:'sp_ext_btn', type:'button'},
   field:{name:'Настройки плагинов', description:'Родные настройки сторонних плагинов'},
   onChange: function () { openAgg('settings_component'); }});
  Lampa.Settings.listener.follow('open', function (e) {
   if (e.name === 'main') {
    setTimeout(apply, 0);
    if (aggPending) { aggPending = false; setTimeout(function () { openAgg('settings'); }, 80); }
   }
  });
  setTimeout(apply, 0);
 }

 /* ── Шапка ── */
 function uiHeaderModule() {
  var HEAD = [
   ['search','Поиск','.open--search'], ['settings','Настройки','.open--settings'],
   ['premium','Premium','.open--premium'], ['profile','Профиль','.open--profile'],
   ['friends','Друзья','.open--friends, .head__action.open--friends'],
   ['feed','Лента','.open--feed'], ['notice','Уведомления','.notice--icon'],
   ['broadcast','Трансляции','.open--broadcast'], ['fullscreen','Полный экран','.full--screen, .full-screen'],
   ['reload','Перезагрузка','.m-reload-screen'], ['blackfriday','Акции','.black-friday__button'],
   ['split','Разделитель','.head__split'], ['time','Часы','.head__time']
  ];
  var btn = null;
  function applyHead() { HEAD.forEach(function (h) {
   $('.head').find(h[2]).toggleClass('sp-head-hidden', !get('head_show_' + h[0], true)); }); }
  // Не каждый API каталога реализует главную страницу Lampa.
  function sources() {
   var labels = (Lampa.Params.values || {}).source || {}, api = Lampa.Api.sources || {};
   var list = [], seen = [], keys = Object.keys(labels);
   Object.keys(api).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
   keys.forEach(function (key) {
    var src = api[key];
    if (!src || seen.indexOf(src) >= 0) return;
    if (key === 'bwa_fovea' && api.fovea && typeof api.fovea.main === 'function') return;
    var num = key.toLowerCase() === 'numparser';
    var name = num ? S.get('numparser_source_name','NUMParser') :
     (labels[key] || (key === 'bwa_fovea' ? 'Fovea' : key.toUpperCase()));
    var route = typeof src.main === 'function' ? 'main' : '';
    if (typeof src.category === 'function' && (num || !route)) route = 'category';
    if (!route && key === 'bwa_fovea' && $('.menu [data-action="bwa_fovea"]').length) route = 'menu';
    if (!route) return;
    seen.push(src);
    list.push({key:key,name:String(name),route:route,source:num && api[name] === src ? name : key});
   });
   return list;
  }
  function currentSource() {
   var page = Lampa.Activity.active() || {}, api = Lampa.Api.sources || {};
   var key = /^(main|category|category_full)$/.test(page.component) && page.source || S.field('source');
   if (api.numparser && api[key] === api.numparser) return 'numparser';
   return key === 'bwa_fovea' && api.fovea ? 'fovea' : key;
  }
  function refresh() { if (!btn) return;
   var cur = currentSource(), names = (Lampa.Params.values || {}).source || {};
   var title = cur === 'numparser' ? S.get('numparser_source_name','NUMParser') :
    (names[cur] || (cur === 'bwa_fovea' ? 'Fovea' : cur));
   btn.find('.sp-head-source__name').text(title || 'TMDB');
   btn.find('.sp-head-source__arrow')[get('head_arrow', true) ? 'show' : 'hide']();
   btn[get('head_source', true) ? 'show' : 'hide'](); }
  function switchSource(key) {
   var entry = sources().filter(function (s) { return s.key === key; })[0];
   if (!entry) {
    Lampa.Controller.toggle('head');
    return Lampa.Noty.show('Источник недоступен. Откройте список заново.');
   }
   if (entry.route === 'menu') {
    Lampa.Controller.toggle('head');
    $('.menu [data-action="bwa_fovea"]').first().trigger('hover:enter');
    return;
   }
   var home = entry.route === 'main';
   var page = {url:'',component:entry.route,title:entry.name,page:1,source:entry.source};
   if (home && ((Lampa.Params.values || {}).source || {})[key]) S.set('source',key);
   if (home && (Lampa.Activity.active() || {}).component === 'main') Lampa.Activity.replace(page,true);
   else Lampa.Activity.push(page);
   refresh();
  }
  function openList() { var hidden = get('head_hidden', []), current = currentSource();
   var list = sources().filter(function (s) { return hidden.indexOf(s.key) < 0; });
   if (!list.length) return Lampa.Noty.show('Нет доступных источников');
   Lampa.Select.show({title:'Источник',
    items: list.map(function (s) { return {title:esc(s.name), key:s.key, selected:s.key === current}; }),
    onSelect: function (a) { switchSource(a.key); },
    onBack: function () { try { Lampa.Controller.toggle('head'); } catch (e) { Lampa.Controller.toggle('content'); } }}); }
  // Версия 3.0 могла сохранить служебный каталог вместо главной.
  var savedSource = S.get('source','tmdb'), available = Lampa.Api.sources || {};
  if (/^(numparser|bwa_fovea)$/i.test(savedSource) && !(available[savedSource] && typeof available[savedSource].main === 'function') &&
      available.tmdb && typeof available.tmdb.main === 'function') S.set('source','tmdb');
  function addButton() {
   // В старой оболочке у нового значка меню иногда нет стилей и SVG занимает 300×150.
   var icon = $('.head .head__menu-icon svg').first();
   if (icon.width() >= 290 && icon.height() >= 145) icon.css({width:'1.6em',height:'1.6em',display:'block',margin:'0 .75em'});
   if (btn && btn.closest('body').length) return;
   btn = $('<div class="head__action selector sp-head-source"><span class="sp-head-source__name"></span>' +
    '<svg class="sp-head-source__arrow" viewBox="0 0 24 24"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg></div>');
   var holder = $('.head .head__actions');
   if (!holder.length) holder = $('.head');
   if (holder.length) { holder.prepend(btn); btn.on('hover:enter', openList); refresh(); }
  }
  function editSources() { var hidden = get('head_hidden', []).slice();
   Lampa.Select.show({title:'Источники в списке',
    items: sources().map(function (s) { return {title:esc(s.name), key:s.key, checkbox:true, checked:hidden.indexOf(s.key) < 0}; }),
    onCheck: function (a) { var i = hidden.indexOf(a.key);
     if (a.checked && i >= 0) hidden.splice(i, 1);
     if (!a.checked && i < 0) hidden.push(a.key);
     set('head_hidden', hidden); },
    onBack: function () { openHeaderMenu(); }}); }
  function openHeaderMenu() {
   var items = [
    {title:'Кнопка источника в шапке', checkbox:true, checked:get('head_source', true), k:'head_source'},
    {title:'Стрелка у названия', checkbox:true, checked:get('head_arrow', true), k:'head_arrow'},
    {title:'Источники в списке →', k:'__edit'},
    {title:'Элементы шапки', separator:true}
   ];
   HEAD.forEach(function (h) {
    items.push({title:h[1], checkbox:true, checked:get('head_show_' + h[0], true), k:'head_show_' + h[0]});
   });
   Lampa.Select.show({title:'Шапка', items:items,
    onCheck:function (a) { if (!a.k) return; set(a.k, !!a.checked);
     if (a.k === 'head_source' || a.k === 'head_arrow') refresh(); else applyHead(); },
    onSelect:function (a) { if (a.k === '__edit') editSources(); },
    onBack:function () { Lampa.Controller.toggle('settings_component'); }});
  }
  registerSetting({component:'superplugin', param:{name:'sp_header_open', type:'button'},
   field:{name:'Верхняя панель', description:'Источники и кнопки'},
   onChange: openHeaderMenu});
  Lampa.Storage.listener.follow('change', function (e) {
   if (e.name === 'activity') setTimeout(function () { applyHead(); addButton(); refresh(); }, 100);
   else if (e.name.indexOf('sp_head_show_') === 0) applyHead();
   else if (e.name === 'source' || e.name === 'numparser_source_name') refresh(); });
  addButton(); applyHead();
  setInterval(function () { addButton(); applyHead(); }, 5000);
 }

 /* ── Карточка: раскладка, видимость, реакции, кнопки «Ещё», единая мета ── */
 function cardLayoutModule() {
  var ORDER = ['rate--tmdb','rate--imdb','rate--kp','rate--cub'];
  var lastBody = null, lastEvent = null;
  function rank(el) { var c = el.className || '';
   for (var i = 0; i < ORDER.length; i++) if (c.indexOf(ORDER[i]) >= 0) return i;
   return 50; }
  function fmtDate(s) { if (!s) return ''; var p = String(s).split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : s; }
  function money(n) {
   if (!(Number(n) > 0)) return '';
   if (n >= 1e6) return Math.round(n / 1e6) + ' млн $';
   return '$ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  function fillCub(el, e) {
   var COEF = {fire:10, nice:7.5, think:5, bore:2.5, shit:0};
   var r = (e.data && e.data.reactions && e.data.reactions.result) || [];
   var sum = 0, cnt = 0;
   if (!Array.isArray(r)) return;
   r.forEach(function (x) { if (!x || COEF[x.type] === undefined) return;
    sum += (x.counter || 0) * COEF[x.type]; cnt += Number(x.counter || 0); });
   if (cnt < 20) return;
   var isTv = e.object.method === 'tv';
   var avg = isTv ? 7.436 : 6.584, m = isTv ? 69 : 274;
   el.removeClass('hide').find('> div').eq(0).text(((avg * m + sum) / (m + cnt)).toFixed(1).replace('10.0','10'));
  }
  function ensureCub(body, e) {
   if (!get('cards_cub', true)) { body.find('.sp-cub').addClass('hide'); return; }
   if (!e.object || (e.object.source !== 'cub' && e.object.source !== 'tmdb')) return;
   var ex = body.find('.rate--cub').first();
   if (ex.length) { if (ex.hasClass('hide')) fillCub(ex, e); return; }
   var anchor = body.find('.rate--kp').first();
   if (!anchor.length) anchor = body.find('.rate--tmdb').first();
   if (!anchor.length) anchor = body.find('.rate--imdb').first();
   if (!anchor.length) return;
   var el = $('<div class="full-start__rate rate--cub sp-cub hide"><div></div><div class="source--name">CUB</div></div>');
   anchor.after(el); fillCub(el, e);
  }
  // Сводка CUB иногда содержит несколько записей одного типа. Счётчик уже общий.
  Lampa.Listener.follow('full',function (e) {
   if (e.type !== 'start' || !e.data || !e.data.reactions || !Array.isArray(e.data.reactions.result)) return;
   var unique = [];
   e.data.reactions.result.forEach(function (item) {
    if (!item || !item.type) return;
    var old = unique.filter(function (r) { return r.type === item.type; })[0];
    if (!old) unique.push(item);
    else if (Number(item.counter) > Number(old.counter)) unique[unique.indexOf(old)] = item;
   });
   e.data.reactions.result = unique;
  });
  function buildHeadline(body, movie) {
   if (!movie) return;
   var title = body.find('.full-start-new__title').first();
   if (!title.length) return;
   var head = body.find('.full-start-new__head').first();
   if (!head.length) head = $('<div class="full-start-new__head">');
   var countries = head.data('spCountries');
   if (countries === undefined) {
    countries = head.clone().children('span').remove().end().text().replace(/^[,\s]+/, '').replace(/\s*\|\s*/g, ', ');
    if (!countries && Array.isArray(movie.production_countries))
     countries = movie.production_countries.map(function (c) { return c.name; }).filter(Boolean).join(', ');
    head.data('spCountries', countries);
   }
   var parts = [fmtDate(movie.release_date || movie.first_air_date), countries, money(movie.budget)].filter(Boolean);
   if (head.data('spParts') !== JSON.stringify(parts)) {
    head.empty().data('spParts', JSON.stringify(parts));
    parts.forEach(function (part) { $('<span>').text(part).appendTo(head); });
   }
   if (title.next()[0] !== head[0]) title.after(head);
   var chips = title.siblings('.sp-chips');
   if (!chips.length) chips = $('<div class="sp-chips">').insertBefore(title);
   body.find('.full-start-new__rate-line .full-start__pg,.full-start-new__rate-line .full-start__status').appendTo(chips);
   var quality = movie.release_quality || movie.quality;
   chips.toggleClass('sp-empty',!quality && !chips.children(':not(.hide)').length);
   if (quality && !chips.find('.sp-quality').length)
    $('<div class="full-start__status sp-quality">').text(String(quality).replace(/^качество\s*:?\s*/i,'').toUpperCase()).appendTo(chips);
  }
  function quantity(n, forms) {
   var end = n % 10, tens = n % 100;
   return n + ' ' + forms[tens >= 11 && tens <= 14 ? 2 : end === 1 ? 0 : end >= 2 && end <= 4 ? 1 : 2];
  }
  function nextEpisode(value) {
   if (!/^\d{4}-\d\d-\d\d$/.test(value)) return '';
   var now = new Date(), today = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
   var days = (Date.parse(value + 'T00:00:00Z') - today) / 86400000;
   if (!(days >= 0)) return '';
   if (days === 0) return 'Новая серия сегодня';
   if (days === 1) return 'Новая серия завтра';
   return 'До выхода ' + quantity(days,['день','дня','дней']);
  }
  function buildMeta(body, movie, details) {
   if (!movie || !details.length) return;
   var parts = [], show = get('card_details',true);
   var mins = Number(movie.runtime || (movie.episode_run_time || [])[0]);
   if (show && mins > 0) parts.push(Lampa.Utils.secondsToTime(mins * 60,true));
   if (get('card_meta',true)) {
    if (movie.number_of_seasons > 0) parts.push(quantity(movie.number_of_seasons,['сезон','сезона','сезонов']));
    if (movie.number_of_episodes > 0) parts.push(quantity(movie.number_of_episodes,['серия','серии','серий']));
    var episode = body.data('sp-episode');
    body.find('.full-start-new__right>div').not('.full-start-new__title,.full-start-new__details,.full-start-new__buttons').each(function () {
     var m = this.textContent.match(/(\d+)\s*Серия из\s*\d+\s*-\s*S(\d+)/);
     if (m) { episode = 'S' + m[2] + 'E' + m[1]; body.data('sp-episode',episode); $(this).addClass('hide'); }
    });
    if (episode) parts.push(episode);
    var next = nextEpisode((movie.next_episode_to_air || {}).air_date);
    if (next) parts.push(next);
   }
   var genres = show && Array.isArray(movie.genres) ? movie.genres.slice(0,5).map(function (g) {
    var name = g && g.name || '';
    return name.charAt(0).toUpperCase() + name.slice(1);
   }).filter(Boolean).join(', ') : '';
   if (genres) parts.push(genres);
   var signature = JSON.stringify(parts);
   if (details.data('spLine') === signature) return;
   details.data('spLine',signature).empty().removeClass('hide');
   parts.forEach(function (text) { $('<span>').toggleClass('sp-unit',text !== genres).text(text).appendTo(details); });
  }
  function bindReactions(body) {
   var row = findReactionsRow(body);
   var btn = findReactionButton(body);
   row.find('.sp-reaction-add').remove();
   if (!row.length) return;
   if (!get('card_react_click', true)) {
    row.removeData('sp-bound').removeClass('selector sp-react-row').off('hover:enter.spreact');
    if (btn.length) btn.removeClass('hide');
    return;
   }
   if (btn.length) btn.addClass('hide');
   row.addClass('selector sp-react-row');
   if (!row.data('sp-bound')) {
    row.data('sp-bound', 1);
    row.on('hover:enter.spreact', function () {
     if (btn.length) btn.trigger('hover:enter');
     else Lampa.Noty.show('Реакции недоступны');
    });
    try {
     var en = Lampa.Controller.enabled();
     var act = Lampa.Activity.active();
     if (en && en.name === 'content' && act && act.component === 'full') Lampa.Controller.toggle('content');
    } catch (e) {}
   }
  }
  var buttonNames = {play:'Смотреть',book:'Избранное',reaction:'Реакции',subscribe:'Подписаться',
   options:'Ещё',more:'Ещё',priority:'Закреплённая кнопка'};
  function actionId(el) {
   var play = el.getAttribute('data-sp-play'), more = el.getAttribute('data-sp-more');
   if (play) return 'play_' + play;
   if (more) return 'more_' + Lampa.Utils.hash(more);
   if ($(el).hasClass('button--priority')) return 'priority';
   var match = el.className.match(/(?:^|\s)button--([\w-]+)/);
   return match ? match[1] : 'extra_' + Lampa.Utils.hash(el.textContent.trim() || el.className.replace(/\bfocus\b/g,'').trim());
  }
  // Двигаем сами узлы, чтобы пульт шёл в том же порядке, что и кнопки.
  function orderRow(row) {
   if (!row.length) return false;
   var nodes = row.children('.full-start__button').get();
   var natural = (row.data('spNatural') || []).filter(function (node) { return nodes.indexOf(node) >= 0; });
   nodes.forEach(function (node,i) {
    if (natural.indexOf(node) >= 0) return;
    var prev = i ? natural.indexOf(nodes[i-1]) : -1;
    natural.splice(prev + 1,0,node);
   });
   row.data('spNatural',natural);
   var order = get('card_button_order',[]);
   var sorted = natural.slice();
   function rank(node) {
    var i = order.indexOf(actionId(node));
    return i < 0 ? order.length + natural.indexOf(node) : i;
   }
   if (order.length) sorted.sort(function (a,b) { return rank(a) - rank(b); });
   var changed = false;
   sorted.forEach(function (el,i) {
    if (nodes[i] === el) return;
    row[0].insertBefore(el,nodes[i]);
    nodes.splice(nodes.indexOf(el),1); nodes.splice(i,0,el); changed = true;
   });
   return changed;
  }
  function editButtonOrder(focusId) {
   var row = lastBody ? lastBody.find('.full-start-new__buttons').first() : $();
   var saved = get('card_button_order',[]), ids = [], labels = {};
   function add(id,label) {
    if (ids.indexOf(id) >= 0) return;
    ids.push(id); labels[id] = label;
   }
   row.children('.full-start__button').not('.hide,.sp-off,.sp-play-hidden').each(function () {
    var id = actionId(this);
    add(id,buttonNames[id] || this.textContent.trim() || 'Дополнительная кнопка');
   });
   if (!ids.length) {
    add('play','Смотреть');
    var sources = $.extend({torrent:'Торренты',trailer:'Трейлеры'},get('play_registry',{}));
    Object.keys(sources).forEach(function (k) { if (get('playbtn_'+k,false)) add('play_'+k,sources[k]); });
    ['book','reaction','subscribe','options'].forEach(function (k) { add(k,buttonNames[k]); });
    var extra = get('more_registry',{});
    Object.keys(extra).forEach(function (k) { if (get('morebtn_'+k,true)) add('more_'+Lampa.Utils.hash(k),extra[k]); });
    var initial = ids.slice();
    function pos(k) { var i = saved.indexOf(k); return i < 0 ? saved.length + initial.indexOf(k) : i; }
    ids.sort(function (a,b) { return pos(a)-pos(b); });
   }
   function save(list,id) {
    set('card_button_order',list);
    if (lastBody) syncPlay(lastBody);
    setTimeout(function () { editButtonOrder(id); },50);
   }
   var items = ids.map(function (id,i) { return {title:(i+1)+'. '+esc(labels[id]),id:id,selected:id===focusId}; });
   items.push({title:'Вернуть исходный порядок',reset:true});
   Lampa.Select.show({title:'Порядок кнопок',items:items,onBack:function () { Lampa.Controller.toggle('settings_component'); },
    onSelect:function (item) {
     if (item.reset) return save([]);
     var id = item.id, i = ids.indexOf(id);
     var moves = [];
     if (i > 0) moves.push({title:'Влево',to:i-1},{title:'В начало',to:0});
     if (i < ids.length-1) moves.push({title:'Вправо',to:i+1},{title:'В конец',to:ids.length-1});
     if (!moves.length) return editButtonOrder(id);
     Lampa.Select.show({title:esc(labels[id]),items:moves,onBack:function () { editButtonOrder(id); },
      onSelect:function (move) {
       ids.splice(i,1); ids.splice(move.to,0,id);
       // Сохраняем места действий, доступных только у другого фильма или сериала.
       var rest = ids.slice(), next = saved.map(function (k) { return ids.indexOf(k)<0 ? k : rest.shift(); });
       save(next.concat(rest).filter(Boolean).slice(0,500),id);
      }});
    }});
  }
  registerSetting({component:'superplugin',param:{name:'sp_button_order_btn',type:'button'},
   field:{name:'Порядок кнопок',description:'Откройте фильм или сериал, чтобы увидеть его кнопки в списке'},
   onChange:function () { editButtonOrder(); }});
  // В Lampa onWatch при единственном источнике сразу начинает просмотр.
  // Читаем те же дочерние элементы, вызываем оригинал только по Enter.
  function syncPlay(body) {
   var start = body.find('.full-start-new').first(), row = start.find('.full-start-new__buttons');
   var play = row.children('.button--play').first(), container = start.find('.buttons--container').first();
   if (!play.length || !container.length) { orderRow(row); return; }
   var focus = start.find('.focus').first(), changed = false, active = {}, registry = $.extend({},get('play_registry', {}));
   var priority = String(S.get('full_btn_priority','')), pinned = row.children('.button--priority:not(.hide)').length;
   var anchor = play, count = 0, keepPlay = false, direct = play.hasClass('button--kinopoisk');
   if (!direct) container.children('.full-start__button:not(.hide,.disabled,[disabled],[aria-disabled=true])').each(function () {
    var src = $(this), title = src.text().trim().replace(/\s+/g,' '), sub = String(src.data('subtitle') || '');
    if (!title || this.style.display === 'none') return;
    if (pinned && priority && Lampa.Utils.hash && priority === String(Lampa.Utils.hash(src.clone().removeClass('focus').prop('outerHTML')))) return;
    var kind = (this.className.match(/(?:^|\s)view--([\w-]+)/) || [])[1];
    var key = kind === 'torrent' || kind === 'trailer' ? kind : moreKey([kind,title,sub].join(' ')).slice(5,125);
    if (!key || Object.prototype.hasOwnProperty.call(Object.prototype,key)) return;
    if (kind !== 'torrent' && kind !== 'trailer') {
     var extra = moreKey(this.className.replace(/\b(focus|selector|full-start__button)\b/g,'')).slice(5,36);
     if (extra && !kind) key = key.slice(0,85) + '_' + extra;
     // В JSON переносится только идентификатор, без подписей стороннего источника.
     key = 'source_' + String(Lampa.Utils.hash(key)).replace(/[^a-z0-9]/gi,'');
    }
    if (active[key]) return;
    active[key] = true;
    if (!Object.prototype.hasOwnProperty.call(registry,key) && Object.keys(registry).length >= 100) { keepPlay = true; return; }
    registry[key] = (title + (sub ? ' · ' + sub : '')).slice(0,120);
    if (!get('playbtn_' + key, false)) return;
    var button = row.children('[data-sp-play="' + key + '"]');
    if (!button.length) {
     button = $('<div class="full-start__button selector">').attr('data-sp-play',key);
     button.on('hover:enter',function () {
      var target = $(this).data('spTarget');
      if (target && target.parent()[0] === container[0] && !target.is('.hide,.disabled,[disabled],[aria-disabled=true]') && target[0].style.display !== 'none')
       target.trigger('hover:enter',[{}]);
     });
     changed = true;
    }
    if (!button.data('spTarget') || button.data('spTarget')[0] !== this || button.text() !== title) {
     var icon = src.find('svg').first();
     button.empty().append(icon.length ? icon.clone() : ICON_LIST).append($('<span>').text(title)).data('spTarget',src);
    }
    if (!button.parent().length) anchor.after(button);
    anchor = button; count++;
   });
   row.children('[data-sp-play]').each(function () {
    if (!active[this.getAttribute('data-sp-play')] || !get('playbtn_' + this.getAttribute('data-sp-play'),false) || direct) {
     $(this).remove(); changed = true;
    }
   });
   if (JSON.stringify(registry) !== JSON.stringify(get('play_registry',{}))) set('play_registry',registry);
   var hide = !keepPlay && count > 0 && !!get('play_hide',false);
   if (play.hasClass('sp-play-hidden') !== hide) {
    play.toggleClass('sp-play-hidden',hide).toggleClass('selector',!hide); changed = true;
   }
   if (orderRow(row)) changed = true;
   if (changed && focus.length && /^(content|full_start)$/.test(Lampa.Controller.enabled().name) && start.is(':visible')) {
    Lampa.Controller.collectionSet(start);
    Lampa.Controller.collectionFocus(focus.is(':visible') ? focus : row.children('.selector:visible').first(), start, true);
   }
   if (!start.data('spWatch') && window.MutationObserver) {
    var observer = new MutationObserver(function () {
     if (!document.documentElement.contains(start[0])) return;
     syncPlay(body);
    });
    observer.observe(container[0],{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','disabled','aria-disabled']});
    observer.observe(row[0],{childList:true});
    observer.observe(play[0],{attributes:true,attributeFilter:['class']});
    start.data('spWatch',observer);
   }
  }
  function openPlayMenu() {
   var reg = $.extend({torrent:'Торренты',trailer:'Трейлеры'},get('play_registry',{}));
   var items = Object.keys(reg).map(function (k) {
    return {title:esc(reg[k]),checkbox:true,checked:get('playbtn_' + k,false),k:k};
   });
   items.push({title:'Скрывать «Смотреть»',subtitle:'Если есть вынесенные действия',checkbox:true,checked:get('play_hide',false),k:'__hide'});
   Lampa.Select.show({title:'Кнопки из меню «Смотреть»',items:items,onSelect:function () {},
    onCheck:function (a) {
     set(a.k === '__hide' ? 'play_hide' : 'playbtn_' + a.k,!!a.checked);
     if (lastBody) syncPlay(lastBody);
    },onBack:function () { Lampa.Controller.toggle('settings_component'); }});
  }
  registerSetting({component:'superplugin',param:{name:'sp_play_btn',type:'button'},
   field:{name:'Кнопки из меню «Смотреть»',description:'Откройте карточку, чтобы добавить доступные источники в список'},onChange:openPlayMenu});


  function surfaceMore(body) {
   if (body.attr('data-sp-more-done')) return;
   var tries = parseInt(body.attr('data-sp-more-tries') || '0', 10);
   if (tries > 3) return;
   var btns = body.find('.full-start-new__buttons, .full-start__buttons').first();
   if (!btns.length) return;
   var more = findMoreButton(body);
   if (!more.length) { body.attr('data-sp-more-done', '1'); return; }
   body.attr('data-sp-more-tries', String(tries + 1));
   var orig = Lampa.Select.show, captured = null, restored = false;
   function restore() { if (!restored) { restored = true; Lampa.Select.show = orig; } }
   Lampa.Select.show = function (params) { captured = params; restore(); };
   
   try { more.trigger('hover:enter'); } finally { restore(); }
   setTimeout(function () {
    
    if (!captured || !captured.items || !captured.items.length) return;
    body.attr('data-sp-more-done', '1');
    var reg = $.extend({}, get('more_registry', {}));
    captured.items.forEach(function (it) {
     if (!it || it.separator || typeof it.onSelect !== 'function') return;
     var k = moreKey(it.title);
     if (k.length > 150 || (!Object.prototype.hasOwnProperty.call(reg,k) && Object.keys(reg).length >= 100)) { body.data('spKeepMore',true); return; }
     reg[k] = String(it.title).slice(0,150);
     if (btns.find('[data-sp-more="' + k + '"]').length) return;
     var b = $('<div class="full-start__button selector sp-more-btn" data-sp-more="' + k + '">' +
      moreIcon(it.title) + '<span>' + esc(it.title) + '</span></div>');
     b.on('hover:enter', function () { try { it.onSelect(it); } catch (e) {} });
     b.toggleClass('hide', !get('morebtn_' + k, true));
     btns.append(b);
    });
    if (JSON.stringify(get('more_registry', {})) !== JSON.stringify(reg)) set('more_registry', reg);
    applyMoreVisibility(body);
    orderRow(btns);
    try {
     var act = Lampa.Activity.active();
     var start = body.find('.full-start-new').first(), focus = start.find('.focus').first();
     if (act && act.component === 'full' && focus.length && Lampa.Controller.enabled().name === 'full_start') {
      Lampa.Controller.collectionSet(start);
      Lampa.Controller.collectionFocus(focus.is(':visible') ? focus : false,start,true);
     }
    } catch (e) {}
   }, 80);
  }
  function applyMoreVisibility(body) {
   var btns = body.find('.full-start-new__buttons, .full-start__buttons').first();
   if (!btns.length) return;
   btns.find('[data-sp-more]').each(function () {
    var k = this.getAttribute('data-sp-more');
    $(this).toggleClass('hide', !get('morebtn_' + k, true));
   });
   var more = findMoreButton(body);
   if (more.length) more.toggleClass('hide', !body.data('spKeepMore') && !!btns.find('[data-sp-more]:not(.hide)').length && get('more_hide', true));
  }
  // У Lampa порядок переходов с пульта хранится отдельно от DOM.
  function syncSections(body) {
   var act = Lampa.Activity.active(), page = act && act.activity && act.activity.component;
   if (!page || act.component !== 'full' || !Array.isArray(page.items) || !page.items.length ||
       act.activity.render()[0] !== body[0]) return;
   var nodes = spRoot(body).children().toArray(), current = page.items[page.active];
   var refs = page.items.map(function (item) { return item.render && $(item.render())[0]; });
   if (!current || refs.some(function (el) { return nodes.indexOf(el) < 0; })) return;
   var ordered = page.items.slice().sort(function (a, b) {
    return nodes.indexOf(refs[page.items.indexOf(a)]) - nodes.indexOf(refs[page.items.indexOf(b)]);
   });
   ordered.forEach(function (item, i) { page.items[i] = item; });
   page.active = page.items.indexOf(current);
  }
  function placeComments(body) {
   var startSec = body.find('.full-start-new').first();
   if (!startSec.length) return;
   var sec = spSecTitle(body, 'Комментарии');
   if (!sec.length || sec[0] === startSec[0]) return;
   if ($.contains(startSec[0], sec[0])) return;
   startSec.css('padding-bottom', '1.25em');
   if (startSec.next()[0] !== sec[0]) startSec.after(sec);
   var detail = spSecTitle(body, 'Подробнее');
   if (detail.length && sec.next()[0] !== detail[0]) sec.after(detail);
   syncSections(body);
  }
  var VIS = [
   ['card_headline', true, 'Шапка: дата, страны, бюджет', function (b) { var h = b.find('.full-start-new__head').first(); if (!h.length) h = b.find('.sp-headline'); return h; }],
   ['card_chips', true, 'Возраст, статус и качество', function (b) { return b.find('.sp-chips'); }],
   ['card_details', true, 'Длительность и жанры'],
   ['card_meta', true, 'Сезоны и серии'],
   ['card_rates', true, 'Рейтинги', function (b) { var r = b.find('.rate--tmdb').first(); if (!r.length) r = b.find('.rate--kp').first(); return r.length ? r.parent() : $(); }],
   ['card_reactions', true, 'Реакции', function (b) { return findReactionsRow(b); }],
   ['card_buttons', true, 'Кнопки просмотра', function (b) { return b.find('.full-start-new__buttons, .full-start__buttons'); }],
   ['card_book', true, 'Избранное', function (b) { return b.find('.full-start-new__buttons>.button--book'); }, 'sp-off'],
   ['card_subscribe', true, 'Подписаться', function (b) { return b.find('.full-start-new__buttons>.button--subscribe'); }, 'sp-off'],
   ['card_comments', true, 'Комментарии', function (b) { return spSecTitle(b, 'Комментарии'); }],
   ['card_descr', true, 'Подробнее', function (b) { return spSecTitle(b, 'Подробнее'); }],
   ['card_director', true, 'Режиссёр', function (b) { var s = spSecTitle(b, 'Режиссер'); if (!s.length) s = spSecTitle(b, 'Режиссёр'); return s; }],
   ['card_actors', true, 'Актёры', function (b) { var s = spSecTitle(b, 'Актеры'); if (!s.length) s = spSecTitle(b, 'Актёры'); return s; }],
   ['card_collection', true, 'Коллекция', function (b) { var s = spSecTitle(b, 'Коллекция'); if (!s.length) s = spSecTitle(b, 'Коллекции'); return s; }],
   ['card_recom', true, 'Рекомендации', function (b) { return spSecTitle(b, 'Рекомендации'); }],
   ['card_similar', true, 'Похожие', function (b) { return spSecTitle(b, 'Похожие'); }],
   ['card_seasons', true, 'Список сезонов', function (b) { var s = spSecTitle(b, 'Сезоны'); if (!s.length) s = b.find('.full-seasons, .full-episodes').first(); return s; }],
   ['card_relrow', false, 'Полоска дата/бюджет/страны', function (b) { var l = spLeaf(b, 'Дата релиза'); return l.length ? l.parent().parent() : $(); }],
   ['card_tags', false, 'Полоска жанр/производство/теги', function (b) { var l = spLeaf(b, 'Теги'); return l.length ? l.parent().parent() : $(); }],
   ['card_mood', false, 'Настроения', function (b) { return spSecTitle(b, 'Настроения').add(spSecTitle(b, 'Настроение')); }],
   ['card_metadata', false, 'Метаданные', function (b) { return spSecTitle(b, 'Метаданные'); }]
  ];
  function applyVisibility(body) {
   VIS.forEach(function (v) {
    if (!v[3]) return; // Строку длительности и серий собирает buildMeta.
    var el = v[3](body);
    if (el && el.length) el.toggleClass(v[4] || 'hide', !get(v[0], v[1]));
   });

  }
  function layout(body, e) {
   if (!body || !body.length || !body.find('.full-start-new').length) return;
   lastBody = body; lastEvent = e;
   body.find('.full-start-new').addClass('sp-layout');
   var movie = e && e.data && e.data.movie;
   var root = spRoot(body);
   buildHeadline(body, movie);
   var details = body.find('.full-start-new__details').first();
   buildMeta(body, movie, details);
   var rateLine = body.find('.rate--tmdb').first().parent();
   if (!rateLine.length) rateLine = body.find('.rate--kp').first().parent();
   if (details.length && !details.prev().hasClass('full-start-new__head')) body.find('.full-start-new__head').first().after(details);

   ensureCub(body, e);
   if (rateLine.length) {
    rateLine.children().toArray().sort(function (a, b) { return rank(a) - rank(b); })
     .forEach(function (el) { rateLine.append(el); });
   }
   var reactions = findReactionsRow(body);
   if (reactions.length && rateLine.length) {
    rateLine.after(reactions);

   }

   bindReactions(body);
   syncPlay(body);
   surfaceMore(body);
   applyMoreVisibility(body);


   ['Подробнее','Режиссер','Режиссёр','Актеры','Актёры','Коллекция','Коллекции','Рекомендации','Похожие']
    .forEach(function (t) { var s = spSecTitle(body, t); if (s.length) root.append(s); });
   placeComments(body);
   applyVisibility(body);
   var start = body.find('.full-start-new').first();
   if (start.find('.sp-off.focus').length && Lampa.Controller.enabled().name === 'full_start') {
    Lampa.Controller.collectionSet(start,false,true);
    Lampa.Controller.collectionFocus(false,start,true);
   }
  }
  function openVis() {
   var items = VIS.map(function (v) {
    return {title: v[2], checkbox: true, checked: get(v[0], v[1]), k: v[0]};
   });
   Lampa.Select.show({title:'Элементы карточки', items:items,
    onCheck:function (a) { set(a.k, !!a.checked);
     if (lastBody) { try { layout(lastBody, lastEvent); } catch (e) {} } },
    onSelect:function () {},
    onBack:function () { Lampa.Controller.toggle('settings_component'); }});
  }
  function openMoreMenu() {
   var reg = get('more_registry', {}), keys = Object.keys(reg);
   keys.sort(function (a,b) {
    return Number(/посоветовать.*друз/i.test(reg[b])) - Number(/посоветовать.*друз/i.test(reg[a]));
   });
   var items = keys.map(function (k) {
    return {title: reg[k], checkbox: true, checked: get('morebtn_' + k, true), k: k};
   });
   if (!items.length) items.push({title: 'Открой карточку фильма — список соберётся сам', subtitle: 'Кнопки меню «…» станут видимыми'});
   items.push({title:'Скрывать кнопку «…»', checkbox:true, checked:get('more_hide', true), k:'__hide'});
   items.push({title:'Пересобрать на открытой карточке', k:'__rescan'});
   Lampa.Select.show({title:'Кнопки из меню «Ещё»', items:items,
    onCheck:function (a) {
     if (a.k === '__hide') { set('more_hide', !!a.checked); }
     else set('morebtn_' + a.k, !!a.checked);
     if (lastBody) { try { applyMoreVisibility(lastBody); } catch (e) {} }
    },
    onSelect:function (a) {
     if (a.k === '__rescan' && lastBody) {
      lastBody.removeAttr('data-sp-more-done');
      lastBody.attr('data-sp-more-tries', '0');
      lastBody.find('[data-sp-more]').remove();
      try { surfaceMore(lastBody); } catch (e) {}
      Lampa.Noty.show('Пересобираю кнопки');
     }
    },
    onBack:function () { Lampa.Controller.toggle('settings_component'); }});
  }
  Lampa.Listener.follow('full', function (e) {
   // Lampa создаёт следующие ряды только при прокрутке.
   if (e.type === 'build' && e.item && e.item.render) {
    if (e.name === 'metadata_tags') $(e.item.render()).toggleClass('hide', !get('card_mood',false));
    if (e.name === 'metadata_chart') $(e.item.render()).toggleClass('hide', !get('card_metadata',false));
    if (e.name === 'discuss') $(e.item.render()).toggleClass('hide', !get('card_comments',true));
    if (e.link && e.link.activity && !e.link.spPending) {
     e.link.spPending = true;
     setTimeout(function () {
      e.link.spPending = false;
      if (Lampa.Activity.active().activity !== e.link.activity) return;
      var body = e.link.activity.render();
      placeComments(body); applyVisibility(body);
     },0);
    }
    return;
   }
   if (e.type !== 'complite') return;
   [100, 900, 3000].forEach(function (t) {
    setTimeout(function () { if (Lampa.Activity.active().activity === e.object.activity) layout(e.object.activity.render(), e); }, t);
   });
  });
  registerSetting({component:'superplugin', param:{name:'sp_card_vis_btn', type:'button'},
   field:{name:'Элементы карточки', description:'Выберите видимые блоки'},
   onChange: openVis});
  registerSetting({component:'superplugin', param:{name:'sp_more_btn', type:'button'},
   field:{name:'Кнопки из меню «Ещё»', description:'Вынести пункты «…» в карточку и управлять ими'},
   onChange: openMoreMenu});
  registerSetting({component:'superplugin', param:{name:'sp_card_react_click', type:'trigger', default:true},
   field:{name:'Реакции по нажатию на ряд', description:'Меню реакций открывается кликом по самим реакциям'},
   onChange:function () { if (lastBody) { try { layout(lastBody, lastEvent); } catch (e) {} } }});
 }

 /* ── Карточки: цвета, сезоны, Rezka — один раз, без перезагрузок ── */
 function cardsModule() {
  var rezCache = {}, rezPending = {}, rezWait = {};
  var scache = get('seasons_cache', {}), seasonTimer;
  if (!scache || typeof scache !== 'object' || Array.isArray(scache)) scache = {};
  function saveSeasons() {
   if (seasonTimer) return;
   seasonTimer = setTimeout(function () {
    seasonTimer = null;
    // Не тратим последние килобайты хранилища на временные данные.
    if (JSON.stringify(scache).length <= 32768 && storageSize() < 9.5 * 1024 * 1024)
     set('seasons_cache',scache);
   },1200);
  }
  function trimSeasons() {
   var now = Date.now();
   Object.keys(scache).forEach(function (k) {
    if (!scache[k] || !scache[k].v || !(now - scache[k].ts < 864e5) || now < scache[k].ts) delete scache[k];
   });
   var keys = Object.keys(scache);
   if (keys.length > 300) keys.sort(function (a,b) { return scache[b].ts - scache[a].ts; })
    .slice(300).forEach(function (k) { delete scache[k]; });
  }
  var oldCount = Object.keys(scache).length;
  trimSeasons();
  if (oldCount !== Object.keys(scache).length) set('seasons_cache',scache);
  function colorVote(el) {
   var v = parseFloat(el.textContent); if (isNaN(v)) return;
   var c = v >= 8 ? '#33cc33' : v >= 6 ? '#3399ff' : v > 3 ? '#ff9933' : '#ff3333';
   el.style.color = c;
   el.classList.remove('hide');
   qa(el, 'span,div').forEach(function (ch) { ch.style.color = c; });
  }
  function seasonBadge(cardEl) {
   if (!get('cards_seasons', true) || !cardEl || cardEl.getAttribute('data-sp-season')) return;
   var d = cardEl.card_data;
   if (!d || !(d.name || d.first_air_date)) return;
   cardEl.setAttribute('data-sp-season', '1');
   var id = d.id, now = Date.now();
   function draw(info) {
    if (!info || cardEl.card_data !== d) return;
    var view = cardEl.querySelector('.card__view'); if (!view) return;
    if (view.querySelector('.sp-season')) return;
    var el = document.createElement('div');
    el.className = 'sp-season';
    el.textContent = info.done ? ('S' + info.s + ' ✓') : ('S' + info.s + ' ' + info.a + '/' + info.t);
    view.appendChild(el);
   }
   if (scache[id] && now - scache[id].ts < 864e5) return draw(scache[id].v);
   var net = new Lampa.Reguest();
   net.silent(Lampa.TMDB.api('tv/' + id + '?api_key=' + Lampa.TMDB.key() + '&language=ru'), function (data) {
    var last = data && data.last_episode_to_air;
    if (!data || !data.seasons || !last) return;
    var cur = null;
    data.seasons.forEach(function (s) { if (s.season_number === last.season_number && s.season_number > 0) cur = s; });
    if (!cur) return;
    var v = {s:last.season_number, a:last.episode_number || 0, t:cur.episode_count || 0,
             done:(last.episode_number || 0) >= (cur.episode_count || 0)};
    scache[id] = {ts:now, v:v}; trimSeasons(); saveSeasons();
    draw(v);
   }, function () {}, false);
  }
  function enhanceCards() {
   if (get('cards_color', true)) qa(document, '.card__vote').forEach(colorVote);
   if (get('cards_seasons', true)) qa(document, '.card:not([data-sp-season])').forEach(seasonBadge);
  }
  if (window.MutationObserver) {
   var obs = new MutationObserver(function () { try { enhanceCards(); } catch (e) {} });
   obs.observe(document.body, {childList:true, subtree:true});
  }
  setInterval(function () { try { enhanceCards(); } catch (e) {} }, 1200);

  rezStatus = 'Нет запросов';
  function rezkaSettings() {
   var host = (get('rezka_host', 'https://rezka.ag') || '').replace(/\/+$/, '');
   var cookie = get('rezka_cookie', ''), proxy = (get('rezka_proxy', 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/') || '');
   if (proxy && proxy.charAt(proxy.length - 1) !== '/') proxy += '/';
   return {host:host, cookie:cookie, proxy:proxy};
  }
  function via(cfg, path, page) {
   return cfg.proxy + (cfg.cookie ? 'param/Cookie=' + encodeURIComponent(cfg.cookie) + '/' : '') +
    (page ? 'param/Referer=' + encodeURIComponent(page) + '/' : '') + cfg.host + path;
  }
  function rezKey(movie) { return (movie.first_air_date || movie.name ? 'tv:' : 'movie:') + movie.id; }
  function fetchRezka(movie, cb) {
   var key = rezKey(movie);
   if (rezCache[key]) return cb(rezCache[key]);
   if (!rezWait[key]) rezWait[key] = [];
   rezWait[key].push(cb);
   if (rezPending[key] > Date.now()) return;
   rezPending[key] = Date.now() + 45000;
   var cfg = rezkaSettings(), net = new Lampa.Reguest();
   net.timeout(15000);
   var label = movie.title || movie.name || movie.original_title || movie.original_name || '';
   var year = String(movie.first_air_date || movie.release_date || '').slice(0, 4);
   var query = movie.original_title || movie.original_name || label;
   rezStatus = 'Поиск на Rezka';
   function done(list, reason) {
    delete rezPending[key];
    var cached = Object.keys(rezCache);
    if (cached.length >= 12) delete rezCache[cached[0]];
    if (list && JSON.stringify(list).length <= 128 * 1024) rezCache[key] = list;
    rezStatus = reason || (list.length ? 'Загружено комментариев — ' + list.length : 'Нет комментариев');
    var callbacks = rezWait[key] || [];
    delete rezWait[key];
    callbacks.forEach(function (fn) { fn(list || []); });
   }
   function failed() { done(null, 'Нет ответа от зеркала или прокси'); }
   function denied(text) { return /Anubis|Доступ запрещён|Проверяем, что вы не бот/i.test(text); }
   function search(term, retry) {
    var q = encodeURIComponent(term) + (year ? '+' + year : '');
    net.silent(via(cfg, '/search/?do=search&subaction=search&q=' + q), function (txt) {
     if (denied(txt)) return done(null, 'Rezka отклонила запрос поиска');
     var doc = new DOMParser().parseFromString(txt, 'text/html');
     var results = qa(doc, '.b-content__inline_item');
     var item = results.filter(function (el) {
      return !year || el.textContent.indexOf(year) >= 0 || (el.getAttribute('data-url') || '').indexOf(year) >= 0;
     })[0];
     if (!item && retry && label && label !== term) return search(label, false);
     if (!item) return done(null, 'Совпадение не найдено');
     var nid = item.getAttribute('data-id'), a = item.querySelector('a[href]');
     var page = item.getAttribute('data-url') || (a && a.getAttribute('href')) || '';
     if (page.charAt(0) === '/') page = cfg.host + page;
     if (!/^\d+$/.test(nid)) return done(null, 'В ответе нет идентификатора фильма');
     comments(nid, page);
    }, failed, false, {dataType:'text',headers:{'Content-Type':'text/html'}});
   }
   function comments(nid, page) {
    var path = '/ajax/get_comments/?t=' + Date.now() + '&news_id=' + nid + '&cstart=1&type=0&comment_id=0&skin=hdrezka';
    net.silent(via(cfg, path, page), function (raw) {
     if (denied(raw)) return done(null, 'Rezka закрыла доступ к комментариям');
     var j; try { j = typeof raw === 'string' ? JSON.parse(raw) : raw; if (!j) return done([]); }
     catch (e) { return done(null, 'Неизвестный ответ Rezka'); }
     var cdoc = new DOMParser().parseFromString(j.comments || '', 'text/html');
     var root = cdoc.querySelector('.comments-tree-list');
     if (!root) return done([]);
     var list = [];
     qa(root, 'li').forEach(function (li) {
      var u = li.querySelector('.name, .b-comment__user');
      var d = li.querySelector('.date, .b-comment__time');
      var t = li.querySelector('.message .text, .text');
      if (!t) return;
      list.push({user: u ? u.textContent.trim() : 'Аноним', date: d ? d.textContent.trim() : '', text: t.textContent.trim()});
     });
     done(list);
    }, failed, false, {dataType:'text',headers:{'Content-Type':'text/plain'}});
   }
   search(query, true);
  }
  S.listener.follow('change', function (e) {
   if (/^sp_rezka_(host|cookie|proxy)$/.test(e.name)) {
    rezCache = {}; rezStatus = 'Откройте карточку для повторной проверки';
   }
  });
  function showRev(c) {
   Lampa.Modal.open({title: esc(c.user || 'Комментарий'), size: 'medium',
    html: $('<div class="sp-panel"><div class="sp-muted">' + esc(c.date) + '</div><div style="margin-top:.6em;line-height:1.45">' + esc(c.text) + '</div></div>'),
    onBack: function () { Lampa.Modal.close(); Lampa.Controller.toggle('content'); }});
  }
  // У отзыва Rezka нет идентификатора CUB. Не подключаем к нему голосование CUB.
  function reviewItem(c, full) {
   var item = Lampa.Maker.make('Discuss',{comment:' ',params:{line:{full_text:full}}},function (m) { return m.only('Line'); });
   item.use({onCreate:function () {
    var el = $(this.render()).attr('data-sp-rev','1');
    var user = c.user || 'Аноним';
    el.find('.full-review__text').text(!full && c.text.length > 120 ? c.text.slice(0,120) + '…' : c.text);
    var who = $('<div class="full-review__user loaded">');
    $('<div class="full-review__user-icon sp-rev-initial">').text(user.slice(0,1).toUpperCase()).appendTo(who);
    $('<div class="full-review__user-email">').text(user + ' · Rezka' + (full && c.date ? ' · ' + c.date : '')).appendTo(who);
    el.find('.full-review__footer').empty().append(who);
    el.on('hover:enter',function () { showRev(c); });
   }});
   return item;
  }
  function cleanComments(list) {
   var seen = Object.create(null);
   return list.filter(function (c) {
    var key = c.user + '\n' + c.text;
    if (!c.text || seen[key]) return false;
    seen[key] = true; return true;
   });
  }
  function copyCub(list) {
   return list.filter(function (c) { return c && (c.comment || c.text); }).map(function (c) {
    var entry = $.extend({},c); delete entry.params; return entry;
   });
  }
  // Штатный переход «Ещё» начинается со второй страницы. Сначала показываем
  // уже загруженную первую страницу и Rezka, затем запрашиваем продолжение CUB.
  function CommentsPage(object) {
   object.params = {items:{mapping:'list'}};
   var page = Lampa.Maker.make('Category',object,function (m) { return m.only('Explorer','Next','Empty','Items'); });
   page.use({
    onCreate:function () {
     var self = this;
     $(this.body).addClass('sp-review-list');
     function render(list) {
      if (self.destroyed) return;
      var extra = cleanComments(list).map(function (c) { return {spReview:c,params:{}}; });
      self.build({results:copyCub(object.first).concat(extra),total_pages:object.pages,page:1});
     }
     if (object.includeRezka && get('rezka_on',true)) fetchRezka(object.card,render);
     else render([]);
    },
    onNext:function (resolve,reject) {
     Lampa.Api.sources.cub.discussGet({id:object.id,method:object.method,page:object.page},function (data) {
      resolve({results:copyCub(data.result || [])});
     },function () { object.page--; reject(); });
    },
    onCreateAndAppend:function (entry) {
     entry.params = {line:{full_text:true}};
     var item = entry.spReview ? reviewItem(entry.spReview,true) :
      Lampa.Maker.make('Discuss',entry,function (m) { return m.only('Line','Read'); });
     this.emit('instance',item,entry);
     item.create();
     $(item.render()).addClass('type--vertical');
     this.emit('append',item,entry);
    }
   });
   return page;
  }
  function wireLine(line,movie) {
   if (line.spWired) return;
   line.spWired = true;
   var first = copyCub(line.data.results), pages = Number(line.data.total_pages) || 1;
   var dead = false, include = !!get('rezka_on',true);
   function openAll() {
    Lampa.Activity.push({component:'sp_comments',url:'',title:'Комментарии',card:movie,
     method:movie.name || movie.first_air_date ? 'tv' : 'movie',id:movie.id,page:1,
     pages:pages,first:first,includeRezka:include});
   }
   line.use({onlyMore:openAll,onDestroy:function () { dead = true; }});
   if (!include || !get('card_comments',true)) return;
   fetchRezka(movie,function (list) {
    if (dead || !get('rezka_on',true) || !list.length) return;
    list = cleanComments(list);
    if (!list.length) return;
    var sec = $(line.render()), head = sec.find('.items-line__head');
    if (pages <= 1 && !head.find('.items-line__more').length) {
     $('<div class="items-line__more selector">').text(Lampa.Lang.translate('more')).on('hover:enter',openAll).appendTo(head);
    }
    // Добавляем в данные ряда, чтобы прокрутка Lampa знала обо всех карточках.
    if (line.more && line.items[line.items.length-1] === line.more) {
     line.items.pop(); $(line.more.render()).remove(); line.more = null;
    }
    list.slice(0,12).forEach(function (c) {
     line.data.results.push({params:{createInstance:function () { return reviewItem(c,false); }}});
    });
    line.emit('scroll');
    var focus = sec.find('.focus').first();
    if (focus.length && Lampa.Controller.own && Lampa.Controller.own(line)) {
     Lampa.Controller.collectionSet(sec);
     Lampa.Controller.collectionFocus(focus,sec);
    }
   });
  }
  if (Lampa.Maker && Lampa.Maker.make && Lampa.Component && Lampa.Component.add) {
   Lampa.Component.add('sp_comments',CommentsPage);
   Lampa.Listener.follow('full',function (e) {
    if (e.type === 'build' && e.name === 'discuss' && e.item && e.data && e.data.movie) wireLine(e.item,e.data.movie);
    if (e.type !== 'complite' || !e.data.movie || !get('rezka_on',true) || !get('card_comments',true)) return;
    var movie = e.data.movie, page = e.link;
    if (!page || !page.rows || movie.adult || page.rows.some(function (r) { return r[0] === 'discuss'; })) return;
    if (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.discuss) return;
    fetchRezka(movie,function (list) {
     if (!list.length || page.destroyed || !page.items || !page.rows || !get('rezka_on',true)) return;
     if (page.rows.some(function (r) { return r[0] === 'discuss'; })) return;
     page.rows.splice(page.items.length,0,['discuss',{movie:movie,title:Lampa.Lang.translate('title_comments'),results:[],total_pages:1}]);
     if (page.items.length === page.rows.length - 1) {
      page.fragment = document.createDocumentFragment();
      page.emit('createAndAppend',page.rows[page.items.length]);
      page.scroll.append(page.fragment);
      Lampa.Layer.visible(page.scroll.render());
     } else page.emit('scroll',0);
    });
   });
  }

  registerSetting({component:'superplugin', param:{name:'sp_cards_cub', type:'trigger', default:true},
   field:{name:'Рейтинг CUB в карточке', description:'Байесовский рейтинг из реакций'}});
  registerSetting({component:'superplugin', param:{name:'sp_cards_color', type:'trigger', default:true},
   field:{name:'Цветные рейтинги', description:'Красить цифры рейтинга на карточках'},
   onChange:function () { try { enhanceCards(); } catch (e) {} }});
  registerSetting({component:'superplugin', param:{name:'sp_cards_seasons', type:'trigger', default:true},
   field:{name:'Бейджи сезонов', description:'S1 ✓ или S1 5/10 на карточках сериалов'},
   onChange:function () { try { enhanceCards(); } catch (e) {} }});
  registerSetting({component:'superplugin', param:{name:'sp_rezka_on', type:'trigger', default:true},
   field:{name:'Комментарии Rezka', description:'Подмешиваются в родной горизонтальный фид'}});
  registerSetting({component:'superplugin', param:{name:'sp_rezka_status',type:'button'},
   field:{name:'Проверить загрузку',description:'Результат последнего запроса'},
   onChange:function () { Lampa.Noty.show(esc(rezStatus)); }});
  registerSetting({component:'superplugin', param:{name:'sp_rezka_menu', type:'button'},
   field:{name:'Подключение', description:'Зеркало, прокси и cookie'},
   onChange: function () {
    Lampa.Select.show({title:'Rezka',
     items:[{title:'Зеркало: ' + esc(get('rezka_host', 'https://rezka.ag')), k:'host'},
            {title:'Cookie: ' + (get('rezka_cookie', '') ? 'задан' : 'нет'), k:'cookie'},
            {title:'CORS-прокси: ' + (get('rezka_proxy', '') ? 'задан' : 'нет'), k:'proxy'}],
     onSelect:function (a) {
      if (a.k === 'host') editText('Зеркало Rezka', 'rezka_host', 'https://rezka.ag');
      if (a.k === 'cookie') editText('Cookie Rezka', 'rezka_cookie', '');
      if (a.k === 'proxy') editText('CORS-прокси Rezka', 'rezka_proxy', 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/');
     },
     onBack:function () { Lampa.Controller.toggle('settings_component'); }});
   }});
 }

 /* ── Торренты ── */
 function torrentsModule() {
  function applyParser(id) {
   var P = {no:{url:'',key:''}, lampa_app:{url:'lampa.app',key:''}, viewbox:{url:'jacred.viewbox.dev',key:'viewbox'},
    trs:{url:'trs.my.to:9118',key:''}, jacred_my:{url:'jacred.my.to',key:''}, jacred:{url:'jac.red',key:''},
    jacred_su:{url:'jacred.su',key:''}, jac_red_ru:{url:'jac-red.ru',key:''}}[id];
   if (!P) return;
   set('parser_id', id);
   if (id === 'no') { S.set('parser_use', false); return; }
   S.set('parser_use', true);
   S.set('jackett_url', P.url); S.set('jackett_key', P.key); S.set('parser_torrent_type', 'jackett');
  }
  if (get('parser_pending', false)) { applyParser(get('parser_id', 'jacred')); set('parser_pending', false); }
  else if (!get('parser_id', '') && !S.get('jackett_url', '') && get('parsers_on', true)) applyParser('jacred');
  function tsIP() {
   return (Lampa.Torserver && Lampa.Torserver.ip) ? Lampa.Torserver.ip() :
    S.get(S.field('torrserver_use_link') === 'two' ? 'torrserver_url_two' : 'torrserver_url');
  }
  if (Lampa.Torserver && Lampa.Torserver.stream && get('ts_preload', true)) {
   var stream = Lampa.Torserver.stream;
   Lampa.Torserver.stream = function () {
    var url = stream.apply(this, arguments);
    return get('ts_preload', true) && typeof url === 'string' ? url.replace(/&preload(?=&|$)/, '&play') : url;
   };
  }
  var origPlay = Lampa.Player.play;
  Lampa.Player.play = function (data) {
   var ip = tsIP();
   if (get('ts_preload', true) && data && typeof data.url === 'string' && ip && data.url.indexOf(ip) > -1 && data.url.indexOf('link=') > -1) {
    preload(data, origPlay); return;
   }
   return origPlay.apply(this, arguments);
  };
  function preload(data, orig) {
   var m = data.url.match(/^(https?:\/\/[^/?#]+)(\/(?:[^?#]*\/)?stream\/[^?#]*)\?([^#]+)/i);
   if (!m) return orig.call(Lampa.Player, data);
   var base = m[1] + m[2].split('/stream/')[0], args = m[3].split('&');
   var link = (m[3].match(/(?:^|&)link=([^&]+)/) || [])[1];
   if (!link) return orig.call(Lampa.Player, data);
   var clear = m[1] + m[2] + '?' + args.filter(function (v) { return !/^(play|preload|stat)(=|$)/.test(v); }).join('&');
   var html = $('<div class="sp-panel"><div class="sp-title">Предзагрузка</div>' +
    '<div class="sp-muted js-peer" style="margin-top:.5em">Подключились: —</div>' +
    '<div class="sp-muted js-buff">Буфер: —</div>' +
    '<div class="sp-muted js-speed">Скорость: —</div></div>');
   var request, stopped = false;
   function stop() { stopped = true; if (request) request.abort(); Lampa.Modal.close(); }
   Lampa.Modal.open({title:'Предзагрузка', align:'center', html:html,
    buttons:[
     {name:'Отмена', onSelect:function () { stop(); Lampa.Controller.toggle('content'); }},
     {name:'Смотреть', onSelect:function () { stop(); orig.call(Lampa.Player, data); }}
    ],
    onBack:function () { stop(); Lampa.Controller.toggle('content'); }});
   function stat() {
    if (stopped) return;
    $.ajax({url: base + '/cache', type:'POST', contentType:'application/json',
     data: JSON.stringify({action:'get', hash: link}), timeout: 2000,
     success: function (t) {
      if (stopped) return;
      if (!t || !t.Torrent) return setTimeout(stat, 1500);
      var T = t.Torrent, p = Math.floor((T.preloaded_bytes || 0) * 100 / (T.preload_size || 1));
      html.find('.js-peer').text('Подключились: ' + (T.active_peers || 0) + ' / ' + (T.total_peers || 0) +
       ' · раздают: ' + (T.connected_seeders || 0));
      html.find('.js-buff').text('Буфер: ' + Lampa.Utils.bytesToSize(T.preloaded_bytes || 0) + ' / ' +
       Lampa.Utils.bytesToSize(T.preload_size || 1) + ' (' + p + '%)');
      html.find('.js-speed').text('Скорость: ' + Lampa.Utils.bytesToSize((T.download_speed || 0) * 8, true));
      setTimeout(stat, 1500);
     },
     error: function () { if (!stopped) setTimeout(stat, 2000); }});
   }
   request = $.ajax({url: clear + '&preload', timeout: 1800000, error:function () { if (!stopped) { stop(); Lampa.Noty.show('Предзагрузка недоступна'); orig.call(Lampa.Player, data); } }, success:function () { if (!stopped) { stop(); orig.call(Lampa.Player, data); } }});
   stat();
  }
  if (window.MutationObserver) {
   var tobs = new MutationObserver(function () {
    if (!get('torr_hidebd', false)) return;
    qa(document, '.torrent-item').forEach(function (el) {
     if (/Blu[ .-]?Ray|BD[ .-]?Remux|BD[ .-]?Rip|\.iso/i.test(el.textContent || '')) el.remove();
    });
   });
   tobs.observe(document.body, {childList:true, subtree:true});
  }
  var PARSERS = [
   {id:'jacred', name:'Jac.red'}, {id:'no', name:'Без парсера'},
   {id:'lampa_app', name:'Lampa.app'}, {id:'viewbox', name:'Viewbox'},
   {id:'trs', name:'Trs.my.to'}, {id:'jacred_my', name:'Jacred.my.to'},
   {id:'jacred_su', name:'JacRed.su'}, {id:'jac_red_ru', name:'jac-red.ru'}
  ];
  function openParsers() {
   var cur = get('parser_id', 'jacred');
   Lampa.Select.show({title:'Каталог парсеров',
    items: PARSERS.map(function (p) { return {title:p.name, id:p.id, selected:p.id === cur}; }),
    onSelect: function (a) { applyParser(a.id); Lampa.Noty.show('Парсер: ' + a.title + '. Перезапусти Lampa'); },
    onBack: function () { Lampa.Controller.toggle('settings_component'); }});
  }
  registerSetting({component:'superplugin', param:{name:'sp_ts_preload', type:'trigger', default:true},
   field:{name:'Предзагрузка TorrServer', description:'Окно с буфером и скоростью перед стартом'}});
  registerSetting({component:'superplugin', param:{name:'sp_torr_color', type:'trigger', default:true},
   field:{name:'Цветные бейджи торрентов', description:'Сиды, битрейт, аудиодорожки и число каналов'},
   onChange: function (v) { $('body').toggleClass('sp-torr-color', !!v); }});
  registerSetting({component:'superplugin', param:{name:'sp_torr_hidebd', type:'trigger', default:false},
   field:{name:'Скрывать Blu-Ray диски', description:'Убирает BluRay/BDRemux/BDRip из списка'}});
  registerSetting({component:'superplugin', param:{name:'sp_parsers_btn', type:'button'},
   field:{name:'Каталог парсеров', description:'По умолчанию jac.red'},
   onChange: function () { if (get('parsers_on', true)) openParsers(); else Lampa.Noty.show('Выключено в мастере'); }});
 }

 /* ── Подборки главной ── */
 function homeRowsModule() {
  if (!Lampa.ContentRows || !Lampa.ContentRows.add) return;
  var today = new Date().toISOString().substr(0, 10);
  var ROWS = [
   {pack:'base', t:'Свежие премьеры', u:'discover/movie', p:'sort_by=primary_release_date.desc&with_release_type=4|5|6&primary_release_date.lte=' + today + '&vote_count.gte=50&vote_average.gte=6&without_genres=99'},
   {pack:'base', t:'Топ фильмов недели', u:'trending/movie/week', p:''},
   {pack:'base', t:'Топ сериалов недели', u:'trending/tv/week', p:''},
   {pack:'ru', t:'Новинки русского кино', u:'discover/movie', p:'with_original_language=ru&sort_by=primary_release_date.desc&with_release_type=4|5|6&primary_release_date.lte=' + today},
   {pack:'ru', t:'Русские сериалы', u:'discover/tv', p:'with_original_language=ru&sort_by=last_air_date.desc&first_air_date.gte=2020-01-01'},
   {pack:'dorama', t:'Популярные дорамы', u:'discover/tv', p:'with_original_language=ko|zh|ja&with_genres=18&without_genres=16&sort_by=popularity.desc&vote_count.gte=30'},
   {pack:'dorama', t:'Донхуа', u:'discover/tv', p:'with_original_language=zh&with_genres=16&sort_by=popularity.desc&vote_count.gte=10'},
   {pack:'stream', t:'Хиты Netflix', u:'discover/tv', p:'with_networks=213&sort_by=last_air_date.desc&first_air_date.gte=2020-01-01&vote_count.gte=500'},
   {pack:'stream', t:'Кинопоиск Originals', u:'discover/tv', p:'with_networks=3827&sort_by=first_air_date.desc&language=ru'}
  ];
  ROWS.forEach(function (row, idx) {
   Lampa.ContentRows.add({
    name: 'sp_row_' + idx, title: row.t, index: 1, screen: ['main'],
    call: function (params, screen) {
     return function (call) {
      if (!get('home_' + row.pack, true)) return call({results: [], title: row.t, nomore: true});
      var net = new Lampa.Reguest();
      net.silent(Lampa.TMDB.api(row.u + '?api_key=' + Lampa.TMDB.key() +
       '&language=' + (S.field('tmdb_lang') || 'ru') + (row.p ? '&' + row.p : '')), function (data) {
       call({results:(data && data.results) || [], title:row.t, nomore:true});
      }, function () { call({results:[], title:row.t, nomore:true}); }, false);
     };
    }
   });
  });
  registerSetting({component:'superplugin', param:{name:'sp_home_base', type:'trigger', default:true},
   field:{name:'Премьеры и топы', description:'Нужна перезагрузка главной'}});
  registerSetting({component:'superplugin', param:{name:'sp_home_ru', type:'trigger', default:true},
   field:{name:'Русское кино', description:'Нужна перезагрузка главной'}});
  registerSetting({component:'superplugin', param:{name:'sp_home_dorama', type:'trigger', default:true},
   field:{name:'Дорамы и донхуа', description:'Нужна перезагрузка главной'}});
  registerSetting({component:'superplugin', param:{name:'sp_home_stream', type:'trigger', default:true},
   field:{name:'Стриминги', description:'Нужна перезагрузка главной'}});
 }

 /* ── Страница подборки: всё внутри нативного скролла ── */
 function discoverUrl(type, filters, page) {
  return Lampa.TMDB.api('discover/' + type + '?api_key=' + Lampa.TMDB.key() +
   '&language=' + (S.field('tmdb_lang') || 'ru') + '&' + filters + '&page=' + page);
 }
 function rankMovies(type, results, smart) {
  if (!Array.isArray(results)) return [];
  var votes = get('discover_ratings', {}), weights = {}, history = {}, ids = {};
  smart = smart && get('ai_on', true);
  function boost(genres, factor) {
   if (Array.isArray(genres)) genres.forEach(function (id) { weights[id] = (weights[id] || 0) + factor; });
  }
  if (smart) {
   Object.keys(votes).forEach(function (k) {
    var v = votes[k];
    if (v && k.indexOf(type + ':') === 0) boost(v.genres, v.vote === 'like' ? 3 : v.vote === 'dislike' ? -2 : 0);
   });
   try {
    var list = Lampa.Favorite.get({type:'history'});
    if (Array.isArray(list)) list.slice(0, 60).forEach(function (m) {
     if (!m || (m.source && !/^(tmdb|cub)$/.test(m.source))) return;
     if ((m.media_type || (m.first_air_date || m.name ? 'tv' : 'movie')) !== type) return;
     history[m.id] = true;
     boost(m.genre_ids, .2);
    });
   } catch (e) {}
  }
  return results.filter(function (m) {
   if (!m || !m.id || ids[m.id] || votes[type + ':' + m.id]) return false;
   ids[m.id] = true; return true;
  }).map(function (m) {
   var score = Math.random();
   if (smart) {
    score += (Number(m.vote_average) || 0) * .15;
    if (history[m.id]) score -= 20;
    if (Array.isArray(m.genre_ids)) m.genre_ids.forEach(function (id) {
     score += Math.max(-3, Math.min(3, weights[id] || 0));
    });
   }
   return {movie:m, score:score};
  }).sort(function (a,b) { return b.score - a.score; }).map(function (v) { return v.movie; });
 }
 function PickerComponent(object) {
  var self = this;
  var scroll = new Lampa.Scroll({mask: true, over: true});
  scroll.height();
  var head = $('<div class="sp-phead">' +
   '<div class="sp-muted">' + (object.type === 'tv' ? 'Сериалы' : 'Фильмы') + (object.answers ? ' · по вашим ответам' : ' · случайный подбор') + '</div></div>');
  var grid = $('<div class="sp-pgrid"></div>');
  var tools = $('<div class="sp-ptools"></div>');
  var pool = Array.isArray(object.pool) ? object.pool.slice() : [], type = object.type || 'movie', cursor = object.cursor || 0;
  var lastFocus = null;
  function key(m) { return type + ':' + m.id; }
  function ratings() { return get('discover_ratings', {}); }
  var loading = false, destroyed = false, seen = {}, batch = 6, emptyPages = 0;
  var pages = Array.isArray(object.pages) ? object.pages.slice() : [], net = new Lampa.Reguest();
  pool.forEach(function (m) { seen[m.id] = true; });
  function refill() {
   if (destroyed || loading || !pages.length || pool.length - cursor > 10) return;
   var page = pages.shift();
   loading = true;
   net.timeout(12000);
   net.silent(discoverUrl(type, object.filters, page), function (data) {
    loading = false;
    if (destroyed) return;
    var more = rankMovies(type, data && data.results, !!object.answers);
    if (cursor >= 60) { pool.splice(0,cursor); cursor = 0; }
    var previous = pool.length;
    more.forEach(function (m) {
     if (!seen[m.id]) { seen[m.id] = true; pool.push(m); }
    });
    emptyPages = pool.length === previous ? emptyPages + 1 : 0;
    if (pool.length - cursor < batch && emptyPages < 3) refill();
   }, function () { loading = false; pages.unshift(page); }, false);
  }
  function nextMovie() {
   var votes = ratings();
   while (cursor < pool.length) {
    var m = pool[cursor++];
    if (!votes[key(m)]) { refill(); return m; }
   }
   refill();
   return null;
  }
  function exhausted() {
   Lampa.Noty.show(loading ? 'Загружаю варианты. Повторите через секунду' : 'Варианты закончились. Измените подбор');
  }
  function openFull(m) {
   Lampa.Activity.push({url: '', component: 'full', id: m.id, method: type, card: m, source: 'tmdb'});
  }
  function collection(focus) {
   var items = scroll.render();
   Lampa.Controller.collectionSet(items,false,true);
   Lampa.Controller.collectionFocus(focus || lastFocus || false, items);
  }
  function focusEl(el) { lastFocus = el; scroll.update($(el), true); }
  function cleanPlaceholders(card) {
   card.find('*').each(function () {
    if (!this.children.length) {
     var t = (this.textContent || '').trim();
     if (/^\{[a-z_]+\}$/i.test(t)) $(this).text('');
    }
   });
  }
  // Lampa привязывает мышь и касания к исходным селекторам. Меняем только содержимое.
  function buildItem() {
   var item = $('<div class="sp-pitem"></div>');
   var card = $(Lampa.Template.js('card')).addClass('selector sp-pcard');
   card.find('.card__quality, .card__type, .card__markers').remove();
   cleanPlaceholders(card);
   function open() { openFull(card[0].card_data); }
   card.on('hover:focus', function () { focusEl(this); }).on('hover:enter', open);
   card.on('hover:long', function () {
    var m = card[0].card_data;
    Lampa.Select.show({title:esc(m.title || m.name || ''),items:[
     {title:'Нравится',vote:'like'},{title:'Не нравится',vote:'dislike'},{title:'Видел',vote:'watched'}
    ],onSelect:function (a) {
     var journal = $.extend({},ratings());
     journal[key(m)] = {title:String(m.title || m.name || '').slice(0,300),updated:Date.now(),vote:a.vote,
      genres:Array.isArray(m.genre_ids) ? m.genre_ids.slice(0,32) : []};
     // Журнал — данные пользователя. Не вытесняем его старые оценки автоматически.
     var encoded = JSON.stringify(journal);
     if (encoded.length > 256 * 1024)
      Lampa.Noty.show('Журнал заполнен. Сохраните экспорт перед очисткой журнала.');
     else {
      try {
       localStorage.setItem(NS+'discover_ratings',encoded);
       set('discover_ratings',journal);
      } catch (e) { Lampa.Noty.show('Оценка не сохранена. Проверьте свободное место в Lampa.'); }
     }
     Lampa.Controller.toggle('content');
    },onBack:function () { Lampa.Controller.toggle('content'); }});
   });
   item.append(card);
   // Соседний элемент поверх постера не передаёт нажатие в карточку.
   var refresh = $('<div class="selector sp-refresh" role="button" aria-label="Заменить вариант" title="Заменить вариант">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 4v6h-6M20.7 10A9 9 0 1 0 19 18"/></svg></div>');
   refresh.on('hover:focus',function () { focusEl(this); }).on('hover:enter',function () {
    var next = nextMovie();
    if (!next) return exhausted();
    paint(item, next);
    lastFocus = this;
    Lampa.Controller.collectionFocus(this, scroll.render());
   });
   return item.append(refresh);
  }
  function paint(item, m) {
   item.removeClass('hide');
   var card = item.find('.sp-pcard'), v = Number(m.vote_average) || 0;
   card[0].card_data = m;
   item.find('.sp-refresh').attr('aria-label','Заменить вариант — ' + (m.title || m.name || ''));
   card.removeClass('card--loaded').removeAttr('data-sp-season').find('.sp-season').remove();
   card.find('.card__title').text(m.title || m.name || '').attr('title',m.title || m.name || '');
   card.find('.card__age').text(String(m.release_date || m.first_air_date || '').slice(0, 4));
   if (v && !card.find('.card__vote').length) card.find('.card__view').append('<div class="card__vote"></div>');
   card.find('.card__vote').toggleClass('hide', !v).text(v ? v.toFixed(1) : '').css('color', get('cards_color', true) ?
    (v >= 8 ? '#33cc33' : v >= 6 ? '#3399ff' : v > 3 ? '#ff9933' : '#ff3333') : '');
   var img = card.find('.card__img')[0];
   if (img) {
    img.onload = function () { card.addClass('card--loaded'); };
    img.onerror = function () { img.onerror = null; img.src = './img/img_broken.svg'; card.addClass('card--loaded'); };
    img.src = m.poster_path ? Lampa.Api.img(m.poster_path, 'w342') : './img/img_broken.svg';
   }
  }
  function rebuild() {
   var count = 0;
   for (var i = 0; i < batch; i++) {
    var m = nextMovie();
    if (!m) break;
    var item = grid.children().eq(i);
    if (!item.length) item = buildItem().appendTo(grid);
    paint(item, m);
    count++;
   }
   if (!count) return exhausted();
   grid.children().slice(count).addClass('hide');
   lastFocus = grid.find('.sp-pcard')[0];
   scroll.reset();
   collection(lastFocus);
  }
  // Вверх с постера — его обновление, ещё раз вверх — предыдущий ряд или панель.
  function navigate(dir) {
   var current = $(lastFocus), item = current.closest('.sp-pitem');
   var target, up = dir === 'up', horizontal = dir === 'left' || dir === 'right';
   if (!item.length) {
    if (dir !== 'down') return Navigator.move(dir);
    target = grid.find('.sp-pcard:visible').first();
   } else {
    var refresh = current.hasClass('sp-refresh'), items = grid.children(':visible');
    if (horizontal) {
     var next = item.index() + (dir === 'left' ? -1 : 1);
     if (next < 0 || next >= items.length) return;
     target = items.eq(next).find(refresh ? '.sp-refresh' : '.sp-pcard');
    } else if (up !== refresh) target = item.find(up ? '.sp-refresh' : '.sp-pcard');
    else {
     var cols = items.filter(function () { return this.offsetTop === items[0].offsetTop; }).length;
     var index = item.index() + (up ? -cols : cols);
     if (index >= items.length) return;
     target = index < 0 ? tools.children().first() : items.eq(index).find('.sp-pcard');
    }
   }
   if (target.length) Lampa.Controller.collectionFocus(target,scroll.render());
  }
  function buildTools() {
   [['Ещё варианты', function () { rebuild(); }],
    ['Изменить подбор', function () { discoverModule.changePicker(object); }],
    ['Журнал оценок', function () { discoverModule.openJournal(); }]].forEach(function (a) {
     var b = $('<div class="full-start__button selector"><span>' + a[0] + '</span></div>');
     b.on('hover:focus', function () { focusEl(b[0]); });
     b.on('hover:enter', a[1]);
     tools.append(b);
    });
  }
  this.create = function () {
   scroll.append(head);
   buildTools();
   scroll.append(tools);
   scroll.append(grid);
   rebuild();
   if (this.activity && this.activity.loader) this.activity.loader(false);
   return this.render();
  };
  this.start = function () {
   $('body').addClass('sp-picker-open');
   Lampa.Controller.add('content', {
    link: self,
    toggle: function () { collection(); },
    left: function () { navigate('left'); },
    right: function () { navigate('right'); },
    up: function () { navigate('up'); },
    down: function () { navigate('down'); },
    back: function () { self.back(); }
   });
   Lampa.Controller.toggle('content');
  };
  this.back = function () { Lampa.Activity.backward(); };
  this.pause = this.stop = function () { $('body').removeClass('sp-picker-open'); };
  this.render = function () { return scroll.render(); };
  this.destroy = function () { if (!destroyed && (Lampa.Activity.active() || {}).component !== 'sp_picker') $('body').removeClass('sp-picker-open'); destroyed = true; if (net.clear) net.clear(); scroll.destroy(); };
 }

 /* ── Что посмотреть: случайный / опросник → страница подборки ── */
 var discoverModule;
 function initDiscover() {
  var MOODS = [
   ['Смешное', ['35']], ['Романтика', ['10749']], ['Мрачное и напряжённое', ['27','53']],
   ['Захватывающее', ['28','12']], ['Доброе и семейное', ['10751','16']],
   ['Подумать', ['878','9648']], ['Любое', []]
  ];
  var COMPANY = [
   ['Один', []], ['Вдвоём', ['10749']], ['Компанией', ['35','28']], ['С детьми', ['16','10751']]
  ];
  var TIMES = [
   ['До 40 минут', 'lte=40'], ['До 1,5 часа', 'lte=90'], ['До 2 часов', 'lte=120'],
   ['Сериал на вечер', 'evening'], ['Неважно', '']
  ];
  var backCtx = 'menu', registered = false;
  function ratings() { return get('discover_ratings', {}); }
  function pback() {
   try { Lampa.Controller.toggle(backCtx); }
   catch (e) { try { Lampa.Controller.toggle('content'); } catch (e2) {} }
  }
  function register() {
   if (registered) return;
   try { Lampa.Component.add('sp_picker', PickerComponent); registered = true; } catch (e) {}
  }
  function openPicker(ctx) { register(); backCtx = ctx || 'menu'; setTimeout(function () { stepMode(); }, 30); }
  function addMenu() {
   if ($('[data-action="sp_discover"]').length) return;
   var list = $('.menu .menu__list').eq(0);
   if (!list.length) list = $('.menu__list').eq(0);
   if (!list.length) list = $('.menu__body').eq(0);
   if (!list.length) list = $('.menu').eq(0);
   if (!list.length) return;
   var item = $('<div class="menu__item selector" data-action="sp_discover"><div class="menu__ico">' + ICON_DICE + '</div><div class="menu__text">Подбор</div></div>');
   item.on('hover:enter', function () { openPicker('menu'); });
   list.append(item);
   var hidden = S.get('menu_hide',[]), order = S.get('menu_sort',[]);
   if (Array.isArray(hidden) && (hidden.indexOf('Подбор') >= 0 || hidden.indexOf('Что посмотреть') >= 0)) item.addClass('hidden');
   if (Array.isArray(order)) {
    var pos = Math.max(order.indexOf('Подбор'),order.indexOf('Что посмотреть'));
    if (pos >= 0) {
     var next = list.children().filter(function () { return order.indexOf($(this).find('.menu__text').text().trim()) > pos; }).first();
     if (next.length) next.before(item);
    }
   }
  }
  function addHead() {
   if ($('.sp-head-picker').length) return;
   var holder = $('.head .head__actions'); if (!holder.length) holder = $('.head');
   if (!holder.length) return;
   var b = $('<div class="head__action selector sp-head-picker">' + ICON_DICE + '</div>');
   b.on('hover:enter', function () { openPicker('head'); });
   holder.append(b);
  }
  function stepMode() {
   Lampa.Select.show({title:'Что посмотреть',
    items:[{title:'Удиви меня', v:'rand'}, {title:'Давай уточним', v:'quest'}],
    onSelect:function (a) { stepType(a.v); },
    onBack: pback});
  }
  function stepType(mode) {
   Lampa.Select.show({title:'Что посмотреть · тип',
    items:[{title:'Фильм', v:'movie'}, {title:'Сериал', v:'tv'}],
    onSelect:function (a) {
     if (mode === 'rand') fetchPool(a.v, [], '', null);
     else stepTime(a.v);
    },
    onBack:function () { stepMode(); }});
  }
  function stepTime(type) {
   Lampa.Select.show({title:type === 'tv' ? 'Сколько времени на серию?' : 'Сколько времени?',
    items: TIMES.map(function (t) { return {title:t[0], v:t[1]}; }),
    onSelect:function (a) { stepMood(a.v === 'evening' ? 'tv' : type, a.v, type); },
    onBack:function () { stepType('quest'); }});
  }
  function stepMood(type, time, initial) {
   Lampa.Select.show({title:'Настроение?',
    items: MOODS.map(function (m) { return {title:m[0], v:m[1]}; }),
    onSelect:function (a) { stepCompany(type, time, a.v, initial); },
    onBack:function () { stepTime(initial || type); }});
  }
  function stepCompany(type, time, mood, initial) {
   Lampa.Select.show({title:'С кем смотришь?',
    items: COMPANY.map(function (c) { return {title:c[0], v:c[1]}; }),
    onSelect:function (a) {
     var genres = mood.slice();
     if (a.v.length) {
      if (a.v.indexOf('16') >= 0) genres = a.v.slice();
      else if (!genres.length) genres = a.v.slice();
      else a.v.forEach(function (g) { if (genres.indexOf(g) < 0) genres.push(g); });
     }
     fetchPool(type, genres, time, {time: time, mood: mood, company: a.v});
    },
    onBack:function () { stepMood(type, time, initial); }});
  }
  function fetchPool(type, genres, time, answers) {
   register();
   var net = new Lampa.Reguest(), cancelled = false;
   function stop(message) {
    if (cancelled) return;
    Lampa.Loading.stop();
    if (message) { pback(); Lampa.Noty.show(message); }
   }
   Lampa.Loading.start(function () { cancelled = true; if (net.clear) net.clear(); Lampa.Loading.stop(); pback(); });
   var filters = 'sort_by=popularity.desc&include_adult=false&vote_count.gte=50';
   if (type === 'tv') {
    // TMDB использует отдельный справочник жанров сериалов.
    var tv = {'28':'10759','12':'10759','878':'10765','27':'9648','53':'80','10749':'18'};
    genres = genres.map(function (g) { return tv[g] || g; })
     .filter(function (g,i,all) { return all.indexOf(g) === i; });
    if (time === 'evening') time = 'lte=60';
   }
   if (genres.length) filters += '&with_genres=' + genres.join('|');
   if (time) filters += '&with_runtime.gte=1&with_runtime.' + time;
   net.timeout(12000);
   net.silent(discoverUrl(type, filters, 1), function (first) {
    if (cancelled) return;
    var total = Math.min(Number(first && first.total_pages) || 0, 500);
    if (!total) return stop('Нет вариантов. Измените параметры подбора');
    var pages = [];
    for (var i = 2; i <= total; i++) pages.push(i);
    for (var j = pages.length - 1; j > 0; j--) {
     var k = Math.floor(Math.random() * (j + 1)), tmp = pages[j]; pages[j] = pages[k]; pages[k] = tmp;
    }
    var candidates = Array.isArray(first.results) ? first.results.slice() : [], tries = 0;
    function show(data) {
     if (cancelled) return;
     var results = Array.isArray(data && data.results) ? data.results : [];
     candidates = candidates.concat(results);
     var pool = rankMovies(type, candidates, !!answers);
     if (pool.length < 6 && pages.length && tries++ < 4)
      return net.silent(discoverUrl(type, filters, pages.shift()), show, function () { show(null); }, false);
     if (!pool.length) return stop('Варианты закончились. Измените подбор');
     stop();
     Lampa.Activity.push({url:'',component:'sp_picker',title:'Что посмотреть',pool:pool,
      type:type,filters:filters,pages:pages,answers:answers || null});
    }
    if (!pages.length) return show(null);
    net.silent(discoverUrl(type, filters, pages.shift()), show, function () { show(null); }, false);
   }, function () { stop('Нет связи с TMDB'); }, false);
  }
  function changePicker(object) {
   backCtx = 'content';
   stepType('quest');
  }
  function openJournal() {
   var from = Lampa.Activity.active().component === 'sp_picker' && Lampa.Controller.enabled().name === 'content' ? 'content' : 'settings_component';
   var r = ratings(), keys = Object.keys(r).sort(function (a, b) { return r[b].updated - r[a].updated; });
   if (!keys.length) return Lampa.Noty.show('Оценок пока нет');
   var items = keys.map(function (k) {
    var v = r[k];
    var mark = v.vote === 'like' ? 'Нравится' : v.vote === 'dislike' ? 'Не нравится' : 'Видел';
    return {title: mark + ' · ' + esc(v.title || k), k: k};
   });
   items.push({title:'Очистить журнал', k:'__clear'});
   Lampa.Select.show({title:'Журнал оценок', items: items,
    onSelect: function (a) {
     if (a.k === '__clear') { if (!backup('Очистка журнала')) return; set('discover_ratings', {}); Lampa.Controller.toggle(from); Lampa.Noty.show('Журнал очищен'); return; }
     var parts = a.k.split(':');
     Lampa.Activity.push({url:'', component:'full', id:parseInt(parts[1], 10), method:parts[0], source:'tmdb'});
    },
    onBack: function () {
     Lampa.Controller.toggle(from);
    }});
  }
  function start() {
   register();
   if (!get('discover_on', true)) return;
   addMenu(); addHead();
   setInterval(function () { if (get('discover_on', true)) { addMenu(); addHead(); } }, 4000);
   if (Lampa.Controller && Lampa.Controller.listener)
    Lampa.Controller.listener.follow('toggle', function (e) {
     if (e && e.name === 'menu') setTimeout(addMenu, 100);
    });
  }
  start();
  registerSetting({component:'superplugin', param:{name:'sp_discover_on', type:'trigger', default:true},
   field:{name:'Что посмотреть', description:'Кнопка в шапке, пункт меню и кнопка ниже'}});
  registerSetting({component:'superplugin', param:{name:'sp_discover_open', type:'button'},
   field:{name:'Открыть подборщик', description:'Удиви меня или Давай уточним'},
   onChange: function () { openPicker('settings_component'); }});
  registerSetting({component:'superplugin',param:{name:'sp_ai_on',type:'trigger',default:true},
   field:{name:'Умный подбор',description:'Учитывать историю, жанры и оценки в режиме «Давай уточним»'}});
  registerSetting({component:'superplugin', param:{name:'sp_journal', type:'button'},
   field:{name:'Журнал оценок', description:'Оценки из обоих режимов подбора'},
   onChange: openJournal});
  registerSetting({component:'superplugin', param:{name:'sp_github', type:'button'},
   field:{name:'GitHub проекта', description:'Ссылка на репозиторий суперплагина'},
   onChange: ghMenu});
  discoverModule = {openPicker: openPicker, openJournal: openJournal, changePicker: changePicker};
 }

 /* ── Мелочи UI ── */
 function uiTweaksModule() {
  if (Lampa.Input && Lampa.Input.edit && !Lampa.Input.edit.__sp) {
   var orig = Lampa.Input.edit;
   Lampa.Input.edit = function (params, cb) { var p = $.extend({}, params || {});
    if (get('nomic', true) && p.nomic !== false) p.nomic = true;
    return orig.call(this, p, cb); };
   Lampa.Input.edit.__sp = true; }
  function refocus(el) { try { var $kb = $(el), $inp = $kb.find('.simple-keyboard-input').first();
   Lampa.Controller.collectionSet($kb);
   if ($inp.length) { Lampa.Controller.collectionFocus($inp, $kb); try { $inp[0].focus(); } catch (e) {} }
   else Lampa.Controller.collectionFocus(false, $kb); } catch (e) {} }
  function strip(el) { if (!el || !el.querySelectorAll) return;
   var nodes = qa(el, '.simple-keyboard-mic, [data-skbtn="{MIC}"], [data-skbtn="{mic}"]');
   if (!nodes.length) return;
   nodes.forEach(function (n) { n.remove(); });
   el.classList.remove('simple-keyboard--with-mic');
   refocus(el); requestAnimationFrame(function () { refocus(el); });
   setTimeout(function () { refocus(el); }, 0); }
  function stripAll() { qa(document, '.simple-keyboard').forEach(strip); }
  if (Lampa.Controller && Lampa.Controller.listener) Lampa.Controller.listener.follow('toggle', function (e) {
   if (e && e.name === 'keybord' && get('nomic', true))
    requestAnimationFrame(function () { stripAll(); requestAnimationFrame(stripAll); }); });
  window.addEventListener('keydown', function (e) { try {
   if (!get('nomic', true) || e.repeat || e.defaultPrevented) return;
   var code = e.keyCode != null ? e.keyCode : e.which;
   if (!(code === 27 || code === 461 || code === 10009 || e.key === 'Escape')) return;
   var en = Lampa.Controller.enabled && Lampa.Controller.enabled();
   if (!en || en.name !== 'keybord') return;
   var a = document.activeElement;
   if (!a || !a.classList || !a.classList.contains('simple-keyboard-input')) return;
   e.preventDefault(); e.stopPropagation(); Lampa.Controller.back();
  } catch (err) {} }, true);
  Lampa.Listener.follow('full', function (e) { if (e.type !== 'complite') return;
   e.object.activity.render().find('.view--trailer').toggleClass('hide', !get('trailer', true)); });
  registerSetting({component:'superplugin', param:{name:'sp_nomic', type:'trigger', default:true},
   field:{name:'Клавиатура без микрофона', description:'Назад закрывает клавиатуру'}});
  registerSetting({component:'superplugin', param:{name:'sp_trailer', type:'trigger', default:true},
   field:{name:'Трейлеры в карточке', description:'Кнопка открывает стандартный список трейлеров'}});
  registerSetting({component:'superplugin', param:{name:'sp_torrents_use', type:'trigger', default:true},
   field:{name:'Парсер и TorrServer', description:'Применится после перезапуска'},
   onChange: function () { Lampa.Noty.show('Перезапусти Lampa для применения'); }});
  registerSetting({component:'superplugin', param:{name:'sp_lgbt_flag', type:'trigger', default:true},
   field:{name:'Фильтр ЛГБТ', description:'Применится после перезапуска'},
   onChange: function () { Lampa.Noty.show('Перезапусти Lampa для применения'); }});
 }

 var MODULES = [
  {id:'settings_order', name:'Порядок настроек', authors:['magikarpus','sanprojects (паттерн)'], init:settingsOrderModule},
  {id:'ui_header', name:'Шапка', authors:['magikarpus','@and7ey'], init:uiHeaderModule},
  {id:'ui_tweaks', name:'Мелочи UI', authors:['@pavelpikta','llpp.in','CUB'], init:uiTweaksModule},
  {id:'card_layout', name:'Раскладка карточки', authors:['magikarpus'], init:cardLayoutModule},
  {id:'cards', name:'Карточки', authors:['@rootu','tvigl','@BDV_Burik'], init:cardsModule},
  {id:'torrents', name:'Торренты', authors:['@rootu','LME','@pavelpikta'], init:torrentsModule},
  {id:'home_rows', name:'Подборки главной', authors:['tvigl','Roman V'], init:homeRowsModule},
  {id:'discover', name:'Что посмотреть', authors:['timurmaltsev','mragasferon'], init:initDiscover}
 ];

 // Переносим только настройки интерфейса и журнал. Секреты и адреса прокси остаются на устройстве.
 var flags = ('normalize nomic head_source head_arrow trailer cards_cub cards_color cards_seasons rezka_on ' +
  'torrents_use lgbt_flag ts_preload parsers_on torr_color torr_hidebd home_base home_stream home_dorama home_ru ' +
  'discover_on ai_on show_all more_hide card_react_click card_headline card_tagline card_chips play_hide card_details card_meta ' +
  'card_rates card_reactions card_buttons card_book card_subscribe card_comments card_descr card_director card_actors card_collection ' +
  'card_recom card_similar card_seasons card_relrow card_tags card_mood card_metadata').split(' ');
 function configValue(k, v) {
  if (flags.indexOf(k) >= 0 || /^(mod_|head_show_|morebtn_more_)[а-яёa-z0-9_]{1,160}$/i.test(k)) return typeof v === 'boolean';
  if (/^playbtn_(torrent|trailer|source_[a-z0-9]+)$/i.test(k)) return typeof v === 'boolean';
  if (k === 'parser_id') return typeof v === 'string' && /^(no|lampa_app|viewbox|trs|jacred_my|jacred|jacred_su|jac_red_ru)$/.test(v);
  if (k === 'head_hidden' || k === 'order' || k === 'button_order' || k === 'card_button_order')
   return Array.isArray(v) && v.length <= 500 && v.every(function (s) { return typeof s === 'string' && /^[a-z0-9_.-]{1,100}$/i.test(s); });
  if (k !== 'discover_ratings' || !v || typeof v !== 'object' || Array.isArray(v)) return false;
  return Object.keys(v).every(function (id) {
   var r = v[id];
   return /^(tv|movie):\d+$/.test(id) && r && ['like','dislike','watched'].indexOf(r.vote) >= 0 &&
    typeof r.title === 'string' && typeof r.updated === 'number' && Array.isArray(r.genres) &&
    r.genres.every(function (n) { return typeof n === 'number'; }) &&
    Object.keys(r).every(function (field) { return ['title','updated','vote','genres'].indexOf(field) >= 0; });
  });
 }
 function snapshot() {
  var data = {};
  Object.keys(localStorage).forEach(function (name) {
   if (name.indexOf(NS) !== 0) return;
   var k = name.slice(NS.length);
   if (k === 'backup_v1' || k === 'seasons_cache') return;
   var value = get(k, null);
   if (configValue(k, value)) data[k] = value;
  });
  return data;
 }
 // Только явные переносимые параметры. Lampa хранит меню по переведённым подписям.
 var portable = {
  interface_size:['small','normal','bigger'],poster_size:['w200','w300','w500'],
  background_type:['simple','complex','poster'],glass_opacity:['easy','medium','blacked'],
  card_interfice_type:['new','old'],background:[true,false],card_interfice_poster:[true,false],
  card_interfice_cover:[true,false],card_interfice_reactions:[true,false]
 };
 var menuLabels = 'Главная|Лента|Фильмы|Мультфильмы|Сериалы|Персоны|Каталог|Фильтр|Релизы|Аниме|Избранное|История|Подписки|Расписание|Достижения|Торренты|Настройки|Информация|Консоль|Редактировать|Подбор'.split('|');
 function validNative(k,v) {
  if (k === 'menu_sort' || k === 'menu_hide')
   return Array.isArray(v) && v.length <= menuLabels.length && v.every(function (t,i) {
    return menuLabels.indexOf(t) >= 0 && v.indexOf(t) === i && (k !== 'menu_hide' || !/^(Настройки|Редактировать)$/.test(t));
   });
  return Object.prototype.hasOwnProperty.call(portable,k) && portable[k].indexOf(v) >= 0;
 }
 function nativeSnapshot() {
  var out = {};
  Object.keys(portable).forEach(function (k) {
   var v = S.field(k);
   if (validNative(k,v)) out[k] = v;
  });
  if (S.field('language') === 'ru') ['menu_sort','menu_hide'].forEach(function (k) {
   var v = S.get(k,[]);
   if (Array.isArray(v)) v = v.map(function (t) { return t === 'Что посмотреть' ? 'Подбор' : t; });
   if (Array.isArray(v)) out[k] = v.filter(function (t,i) { return validNative(k,[t]) && v.indexOf(t) === i; });
  });
  return out;
 }
 function nativeChanges(doc) {
  if (doc.superplugin === 1) return {};
  var out = {}, data = doc.lampa;
  if (doc.superplugin !== 2 || !data || typeof data !== 'object' || Array.isArray(data)) throw Error();
  Object.keys(data).forEach(function (k) {
   var v = data[k];
   if (!validNative(k,v)) throw Error();
   if (k === 'menu_sort' || k === 'menu_hide') {
    if (S.field('language') !== 'ru') return;
    var current = S.get(k,[]);
    if (!Array.isArray(current)) return;
    v = v.concat(current.filter(function (t) { return t !== 'Что посмотреть' && !validNative(k,[t]); }));
   }
   out[k] = v;
  });
  return out;
 }


 var backupName = NS + 'backup_v1';
 function seasonCacheSize() {
  return 2 * (localStorage.getItem('seasonBadgeCache') || '').length;
 }
 function storageSize() {
  return Object.keys(localStorage).reduce(function (n,k) {
   return n + 2 * (k.length + (localStorage.getItem(k) || '').length);
  },0);
 }
 function clearSeasonCache(retry) {
  var size = seasonCacheSize();
  if (!size) return Lampa.Noty.show('Кеш значков сезонов не найден');
  var prompt = (retry ? 'В хранилище Lampa мало места. ' : '') +
   'Удалить только кеш значков сезонов (seasonBadgeCache, около ' + Math.ceil(size/1024) +
   ' КБ)? История, избранное и настройки сохранятся.';
  confirmAction(prompt,retry ? 'Очистить и продолжить' : 'Очистить',function () {
   try {
    if (S.erase) S.erase('seasonBadgeCache');
    else localStorage.removeItem('seasonBadgeCache');
    if (seasonCacheSize()) throw Error();
   } catch (e) { return Lampa.Noty.show('Не удалось очистить кеш значков сезонов'); }
   if (retry) retry();
   else Lampa.Noty.show('Кеш значков сезонов очищен');
  },retry ? wizardBack : 'settings_component');
 }
 function backup(reason, native, retry) {
  try {
   var previous = {};
   Object.keys(native || {}).forEach(function (k) { previous[k] = localStorage.getItem(k); });
   localStorage.setItem(backupName, JSON.stringify({time:Date.now(),reason:reason,settings:snapshot(),previous:previous}));
   return true;
  } catch (e) {
   console.warn('[super] backup',e.name);
   if (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014) {
    if (retry && seasonCacheSize()) clearSeasonCache(retry);
    else Lampa.Noty.show('Хранилище Lampa заполнено. Освободите место в разделе «Расширения» и повторите попытку.');
   } else Lampa.Noty.show('Не удалось создать резервную копию (' + e.name + '). Изменения не применены.');
   return false;
  }
 }
 function restoreBackup() {
  var saved;
  try { saved = JSON.parse(localStorage.getItem(backupName)); } catch (e) {}
  if (!saved || !saved.settings || typeof saved.time !== 'number' ||
      !Object.keys(saved.settings).every(function (k) { return configValue(k, saved.settings[k]); }))
   return Lampa.Noty.show('Нет доступной резервной копии');
  confirmAction('Восстановить настройки и журнал за ' + new Date(saved.time).toLocaleString() +
   '? Список расширений останется прежним. Lampa перезапустится.', 'Восстановить', function () {
    var changes = saved.settings;
    Object.keys(snapshot()).forEach(function (k) {
     if (!Object.prototype.hasOwnProperty.call(changes,k)) changes[k] = null;
    });
    var previous = saved.previous || {};
    if (!Object.keys(previous).every(function (k) {
     return (Object.prototype.hasOwnProperty.call(portable,k) || k === 'menu_sort' || k === 'menu_hide') &&
      (previous[k] === null || typeof previous[k] === 'string');
    })) return Lampa.Noty.show('Копия повреждена');
    writeConfig(changes,previous);
   });
 }
 function exportConfig(extended) {
  var data = snapshot();
  var doc = {superplugin:1, settings:data};
  if (extended === true) { delete data.parser_id; doc.superplugin = 2; doc.lampa = nativeSnapshot(); }
  var file = new Blob([JSON.stringify(doc)], {type:'application/json'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = doc.lampa ? 'superplugin-lampa.json' : 'superplugin.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
 }
 function confirmAction(title, label, action, back) {
  function close() { Lampa.Modal.close(); Lampa.Controller.toggle(back || 'settings_component'); }
  Lampa.Modal.open({title:'Суперплагин', html:$('<div class="sp-panel">').text(title),
   buttons:[{name:'Отмена',onSelect:close},{name:label,onSelect:function () { close(); action(); }}], onBack:close});
 }
 function importConfig() {
  var input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = function () {
   var file = input.files[0];
   if (!file) return;
   if (file.size > 8388608) return Lampa.Noty.show('Файл больше 8 МБ');
   var reader = new FileReader();
   reader.onerror = function () { Lampa.Noty.show('Не удалось прочитать файл'); };
   reader.onload = function () {
    var data, keys, native;
    try {
     var doc = JSON.parse(reader.result);
     data = doc.settings; keys = Object.keys(data);
     native = nativeChanges(doc);
     if ((doc.superplugin === 2 && keys.indexOf('parser_id') >= 0) || Array.isArray(data) || (!keys.length && !Object.keys(native).length) || !keys.every(function (k) { return configValue(k, data[k]); })) throw Error();
    } catch (e) { return Lampa.Noty.show('Некорректный файл настроек Суперплагина'); }
    confirmAction('Заменить параметры из файла и перезапустить Lampa?' +
     (Object.keys(native).length ? ' Также изменится интерфейс Lampa.' : '') +
     (data.discover_ratings ? ' Журнал оценок будет заменён.' : '') +
     (data.parser_id ? ' Будет применён выбранный парсер.' : ''), 'Импортировать', function () {
     if (backup('Импорт',native)) writeConfig(data,native);
    });
   };
   reader.readAsText(file);
  };
  input.click();
 }
 function writeConfig(data,native) {
     data.configured = true; data.migrated = true;
     if (data.parser_id) data.parser_pending = true;
     var before = {};
     try {
      var all = native || {};
      Object.keys(data).forEach(function (k) { all[NS + k] = data[k]; });
      Object.keys(all).forEach(function (name) {
       var v = all[name];
       before[name] = localStorage.getItem(name);
       if (v === null) localStorage.removeItem(name);
       else localStorage.setItem(name, typeof v === 'object' ? JSON.stringify(v) : String(v));
      });
     } catch (err) {
      Object.keys(before).reverse().forEach(function (name) {
       if (before[name] === null) localStorage.removeItem(name);
       else localStorage.setItem(name, before[name]);
      });
      return Lampa.Noty.show('Не удалось сохранить настройки. Проверьте свободное место');
     }
     window.location.reload();
 }
 function cleanMods() {
  var keys = Object.keys(localStorage).filter(function (k) {
   return /^modss[._:-](cache|temp|tmp)([._:-]|$)/i.test(k) && !/token|auth|cookie|login|password|history|favorite|settings/i.test(k);
  });
  if (!keys.length) return Lampa.Noty.show("Кеш MODS's не найден");
  var size = keys.reduce(function (sum, k) { return sum + localStorage.getItem(k).length; }, 0);
  confirmAction("Удалить кеш MODS's? Записей " + keys.length + ', около ' + Math.ceil(size / 512) + ' КБ.', 'Удалить', function () {
   keys.forEach(function (k) { if (S.erase) S.erase(k); else localStorage.removeItem(k); });
   Lampa.Noty.show("Кеш MODS's удалён");
  });
 }
 // Сначала собираем настройки активных модулей, затем строим меню.
 var settingsFields = {};
 function registerSetting(data) {
  if (data.param.name) settingsFields[data.param.name.slice(3)] = data;
 }
 function buildSettings() {
  var api = Lampa.SettingsApi, root = 'superplugin', index = 0;
  function title(id, name) { api.addParam({component:id,param:{type:'title'},field:{name:name}}); }
  function add(id, key) {
   var field = settingsFields[key];
   field.component = id;
   api.addParam(field);
  }
  title(root, 'Суперплагин 3.0');
  add(root, 'wizard');
  var groups = [
   ['ui','Интерфейс','header_open nomic normalize'],
   ['home','Главная','home_base home_ru home_stream home_dorama'],
   ['picker','Подбор','discover_on ai_on discover_open journal'],
   ['film','Карточка фильма и сериала','card_vis_btn button_order_btn play_btn more_btn card_react_click trailer cards_cub cards_color cards_seasons'],
   ['reviews','Комментарии Rezka','rezka_on rezka_status rezka_menu'],
   ['torrent','Торренты','torrents_use parsers_btn ts_preload torr_color torr_hidebd'],
   ['plugins','Расширения','check ext_btn order_btn season_clean mods_clean'],
   ['modules','Модули',MODULES.map(function (m) { return 'mod_' + m.id; }).join(' ') + ' lgbt_flag'],
   ['data','Диагностика и данные','diagnose restore export export_full import github']
  ];
  groups.forEach(function (group) {
   var keys = group[2].split(' ').filter(function (k) { return !!settingsFields[k]; });
   if (!keys.length) return;
   var id = 'sp_section_' + group[0], pos = ++index;
   api.addComponent({component:id,name:group[1],icon:ICON_BOLT});
   // Шаблон остаётся доступен Settings.create, в корне нужна только одна папка.
   if (api.allComponents) delete api.allComponents()[id];
   title(id, group[1]);
   keys.forEach(function (key) { add(id, key); });
   api.addParam({component:root,param:{name:'sp_open_' + group[0],type:'button'},
    field:{name:group[1]},onChange:function () {
     Lampa.Settings.create(id, {onBack:function () { Lampa.Settings.create(root,{last_index:pos}); }});
    }});
  });
 }
 function repairFolderIcons(body) {
  $(body).find('.settings-folder__icon').each(function () {
   if (!this.firstElementChild && /^\s*(undefined|null)\s*$/.test(this.textContent))
    this.innerHTML = ICON_BOLT;
  });
 }
 function addSettings() {
  var listener = Lampa.Settings && Lampa.Settings.listener;
  if (listener && listener.follow) listener.follow('open', function (e) {
   if (!e || !e.body) return;
   repairFolderIcons(e.body);
   // Other extensions may populate their folders later in the same event.
   setTimeout(function () { repairFolderIcons(e.body); }, 0);
  });
  Lampa.SettingsApi.addComponent({component:'superplugin', name:'Суперплагин', icon:ICON_BOLT});
  registerSetting({component:'superplugin', param:{name:'sp_wizard', type:'button'},
   field:{name:'Мастер настройки'},
   onChange:function(){ wizard(0); }});
  [['diagnose','Диагностика','Модули, источники и подключение',diagnose],
   ['restore','Восстановить копию','Автоматически перед мастером, импортом и очисткой журнала',restoreBackup],
   ['export','Экспорт настроек','Скачать настройки и журнал оценок в JSON',exportConfig],
   ['export_full','Экспорт с интерфейсом Lampa','Оформление, карточки и стандартные пункты русского меню',function () { exportConfig(true); }],
   ['import','Импорт настроек','Выбрать файл JSON и перезапустить Lampa',importConfig],
   ['season_clean','Очистить кеш значков сезонов','Только seasonBadgeCache, после подтверждения',function () { clearSeasonCache(); }],
   ['mods_clean',"Очистить кеш MODS's",'Удалить временные данные после подтверждения',cleanMods]
  ].forEach(function (item) {
   registerSetting({component:'superplugin', param:{name:'sp_' + item[0], type:'button'},
    field:{name:item[1],description:item[2]}, onChange:item[3]});
  });
  registerSetting({component:'superplugin', param:{name:'sp_normalize', type:'trigger', default:true},
   field:{name:'Единый стиль', description:'Оформлять окна расширений в стиле Lampa'},
   onChange:function(v){ $('body').toggleClass('sp-normalize', !!v); }});
  registerSetting({component:'superplugin', param:{name:'sp_check', type:'button'},
   field:{name:'Проверить плагины', description:'Кто установлен и включён в Расширениях'},
   onChange: function () {
    var rows = [];
    CATALOG.forEach(function (e) {
     var inst = findInstalled(e);
     rows.push({title: e.name,
      subtitle: (notes[e.id] ? notes[e.id] + ' ' : '') + (!inst ? '— не установлен' : (inst.status ? '✓ установлен и включён' : '✓ установлен, выключен'))});
    });
    Lampa.Select.show({title: 'Состояние плагинов', items: rows,
     onSelect: function () {},
     onBack: function () { Lampa.Controller.toggle('settings_component'); }});
   }});
  MODULES.forEach(function (m) {
   registerSetting({component:'superplugin',
    param:{name:'sp_mod_' + m.id, type:'trigger', default:true},
    field:{name:m.name, description:''},
    onChange:function(){ Lampa.Noty.show('Применится после перезапуска'); }});
  });
 }

 var moduleProblems = [], rezStatus = 'Модуль выключен';
 function diagnose() {
  var lines = [], box = $('<div class="sp-panel"></div>'), closed = false, requests = [];
  function row(name, value) {
   var el = $('<div style="padding:.4em 0;line-height:1.35"></div>').appendTo(box);
   function update(v) { el.text(name + ' · ' + v); }
   lines.push(el); update(value); return update;
  }
  function probe(name, url, check, format) {
   var update = row(name, 'Проверка…');
   requests.push($.ajax({url:url,timeout:6500,dataType:format || 'json',
    success:function (d) { if (!closed) update(check(d) ? 'Доступен' : 'Неожиданный ответ'); },
    error:function (xhr, status) {
     if (!closed) update(status === 'parsererror' ? 'Ответ не в формате JSON' :
      (xhr.status ? 'HTTP ' + xhr.status : 'Нет ответа с устройства'));
    }}));
  }
  row('SuperPlugin 3.0', 'Lampa ' + ((Lampa.Manifest || {}).app_version || 'версия неизвестна'));
  var keys = Object.keys(localStorage), used = 0, mods = 0;
  keys.forEach(function (k) {
   var size = 2 * (k.length + (localStorage.getItem(k) || '').length);
   used += size;
   if (/^modss[._:-]/i.test(k)) mods += size;
  });
  row('localStorage', keys.length + ' записей, примерно ' + Math.ceil(used/1024) + ' КБ, из них MODS’s по префиксу ' + Math.ceil(mods/1024) + ' КБ');
  row('Модули', moduleProblems.join(', ') || 'Ошибок запуска нет');
  row('Rezka', get('rezka_on',true) ? rezStatus : 'Выключено');
  row('Парсер', S.get('parser_use',false) ? 'Включён' : 'Выключен');
  row('Кеш значков сезонов',Math.ceil(seasonCacheSize()/1024) + ' КБ (seasonBadgeCache)');
  row('Копия', localStorage.getItem(backupName) ? 'Создана' : 'Ещё нет');
  try {
   probe('TMDB', discoverUrl('movie','include_adult=false',1), function (d) { return d && Array.isArray(d.results); });
  } catch (e) { row('TMDB', 'Нет API'); }
  var np = findInstalled({url:'https://igorek1986.github.io/lampa-plugins/np.js'});
  if (np && np.status) probe('NUMParser','https://np.flowbyte.cc/api/categories',Array.isArray);
  else row('NUMParser', np ? 'Выключен' : 'Не установлен');
  var server;
  try { if (Lampa.Torserver.ip()) server = Lampa.Torserver.url(); } catch (e) {}
  if (server) probe('TorrServer',server.replace(/\/$/,'') + '/echo',function (s) { return /torrserver|matri[xks]/i.test(s); },'text');
  else row('TorrServer','Не настроен');
  function close() {
   closed = true; requests.forEach(function (req) { if (req && req.abort) req.abort(); });
   Lampa.Modal.close(); Lampa.Controller.toggle('settings_component');
  }
  Lampa.Modal.open({title:'Диагностика',html:box,size:'medium',align:'center',onBack:close,
   buttons:[{name:'Закрыть',onSelect:close},{name:'Скопировать отчёт',onSelect:function () {
    var report = lines.map(function (line) { return line.text(); }).join('\n');
    Lampa.Utils.copyTextToClipboard(report,function () { Lampa.Noty.show('Отчёт скопирован'); },
     function () { Lampa.Noty.show('Буфер обмена недоступен'); });
   }}]});
 }
 function boot() {
  migrate(); injectCss();
  if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent || !Lampa.SettingsApi.addParam) {
   console.warn('[super] Нет SettingsApi'); return;
  }
  addSettings();
  MODULES.forEach(function (m) { if (get('mod_' + m.id, true)) {
   var unavailable = (m.id === 'home_rows' && !(Lampa.ContentRows && Lampa.ContentRows.add)) ||
    (m.id === 'discover' && !(Lampa.Component && Lampa.Component.add && Lampa.Scroll && Lampa.TMDB)) ||
    (m.id === 'torrents' && !(Lampa.Player && Lampa.Player.play)) ||
    (m.id === 'ui_header' && !(Lampa.Params && Lampa.Params.select && Lampa.Api)) ||
    (m.id === 'settings_order' && !(Lampa.Settings && Lampa.Settings.listener));
   if (unavailable) { moduleProblems.push(m.name); return; }
   try { m.init(); } catch (err) { moduleProblems.push(m.name); console.error('[super]', m.id, err); } } });
  buildSettings();
  /* anti-dmca включён по умолчанию: дописываем в Расширения, если ещё нет */
  var ad = null;
  CATALOG.forEach(function (e) { if (e.id === 'antidmca') ad = e; });
  if (ad && !findInstalled(ad) && !get('configured', false)) ensurePlugin(ad);
  if (!get('configured', false) && !get('wizard_skipped', false))
   setTimeout(function () { wizard(0); }, 1500);
 }
 if (window.appready) boot();
 else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') boot(); });

 window.SuperPlugin = {version:'3.0', author:'magikarpus', wizard:function(){ wizard(0); },
  catalog:CATALOG, ensure:ensurePlugin, picker:function(){ if (discoverModule) discoverModule.openPicker('content'); }};
})();
