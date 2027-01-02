/* SuperPlugin v4.1 — единый плагин Lampa. Автор: magikarpus.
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
 function get(k, d) { var v = S.get(NS + k, d); return v === '' && (d === null || d === false) ? d : v; }
 function set(k, v) { try { S.set(NS + k, v); } catch (e) { console.warn('[sp] storage:', k, e); } }
 function qualityLabel(value) {
  // Меняем только метки, сохраняя регистр названий и произвольного текста.
  return String(value).replace(/(^|[^a-zа-яё0-9])((?:blu[ .-]?ray|dolby[ .-]?vision|dolby[ .-]?atmos|truehd|atmos|web[ ._-]?dl(?:rip)?|web[ ._-]?rip|web|bd[ ._-]?(?:remux|rip)|br[ ._-]?rip|remux|bd(?:25|50|66|100)?|bdr|dvd(?:rip|scr|r)?|vhsrip|hdtvrip|hdtv|hdrip|tvrip|satrip|iptv|hls|hdcam(?:rip)?|cam(?:rip)?|hdts|hdtc|ts|tc|telesync|telecine|scr|r5|imax|uhd|fhd|qhd|hd|sd|sdr|hdr(?:10)?|hlg|dv|(?:2|4|8|16)[kк]|[0-9]{3,4}[pi]|hevc|avc|av1|vp9|h\.?26[45]|x26[45]|dts(?:[ -]?hd)?|aac|e?ac[ -]?3|ddp?|flac|pcm|mp[34]|mkv|avi|2d|3d))(?=$|[^a-zа-яё0-9])/gi,function (_,before,part) {
   var key = part.toLowerCase().replace(/[ .-]/g,'');
   var names = {bluray:'Blu-ray',dolbyvision:'Dolby Vision',dolbyatmos:'Dolby Atmos',truehd:'TrueHD',atmos:'Atmos'};
   if (names[key]) return before+names[key];
   if (/^(?:[0-9]{3,4}[pi]|x26[45])$/.test(key)) return before+key;
   return before+part.toUpperCase().replace(/К$/,'K');
  });
 }
 function normalizeQuality(el) {
  var nodes = el.querySelectorAll('.card__quality');
  for (var i=0;i<nodes.length;i++) {
   var label = nodes[i];
   while (label.children.length === 1) label = label.children[0];
   if (label.childNodes.length !== 1 || label.firstChild.nodeType !== 3) continue;
   var raw = label.firstChild.nodeValue, formatted = qualityLabel(raw);
   if (raw !== formatted) label.firstChild.nodeValue = formatted;
  }
 }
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
 var CSS = ".head .sp-head-sleep.sp-sleep-active svg path{fill:currentColor}.head .sp-head-hidden{display:none!important}.sp-panel{background:rgba(0,0,0,.3);border-radius:1em;padding:1em}.sp-title{font-size:1.4em;font-weight:600;line-height:1.3}.sp-muted{opacity:.6}.sp-headline{font-size:1.1em;margin-bottom:.4em}.sp-meta{font-size:1.1em;margin-top:.4em}.sp-btn{display:inline-flex;align-items:center;padding:.8em 1.4em;border-radius:.3em;background:rgba(255,255,255,.1);font-size:1.1em;font-weight:600}.sp-btn.focus{background:#fff;color:#1d1f20}.sp-head-source{display:inline-flex;align-items:center;padding:.4em .8em;border-radius:.3em;font-size:1.1em;font-weight:600}.sp-head-source.focus{background:#fff;color:#1d1f20}.sp-head-source__arrow{width:1em;height:1em;margin-left:.3em}.head .sp-head-picker svg{width:1.75em;height:1.75em;flex:none}.sp-react-row{cursor:pointer;border-radius:1em}.sp-react-row.focus{box-shadow:0 0 0 .3em #fff}.sp-more-btn svg{width:1.4em;height:1.4em;flex-shrink:0}.sp-season{position:absolute;left:0;bottom:.5em;z-index:12;padding:.3em .5em;border-radius:0 .8em .8em 0;background:rgba(0,0,0,.6);color:#fff;font-weight:600;font-size:1em;line-height:1}.sp-phead{padding:1em 1.5em 1.1em}.sp-pgrid{display:flex;flex-wrap:wrap;padding:0 .9em}.sp-pitem{box-sizing:border-box;width:16.6666%;padding:0 .6em 1.4em}.sp-pitem .card{width:100%;margin:0;padding:0}.sp-pitem .card__title{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;height:1.25em;line-height:1.25}.sp-pitem .card__age{margin-top:.18em;line-height:1.25;min-height:1.25em} .sp-pitem{position:relative;margin-bottom:1.55em}.sp-pitem .sp-refresh{position:absolute;top:.55em;right:1.15em;z-index:2;display:flex;align-items:center;justify-content:center;width:2.6em;height:2.6em;border-radius:50%;background:rgba(12,16,22,.80);color:#fff;box-shadow:0 1px 5px rgba(0,0,0,.24);cursor:pointer}.sp-refresh svg{width:1.5em;height:1.5em;pointer-events:none}.sp-pitem .sp-refresh.focus,.sp-pitem .sp-refresh.hover{background:#fff;color:#16191d;box-shadow:0 0 0 .22em #21252b}.sp-pitem .sp-pcard{z-index:0}@media(max-aspect-ratio:6/5){.sp-pitem{width:33.333%}}@media(max-aspect-ratio:3/4){.sp-pitem{width:50%}}.sp-ptools{display:flex;flex-wrap:wrap;padding:0 1.5em 1.1em}.sp-ptools .full-start__button{font-size:1.1em;padding:0 1.15em;margin:0 .6em .6em 0;justify-content:center}.sp-ptools .full-start__button:last-child{margin-right:0}@media(max-width:480px){body.sp-picker-open .head__title{visibility:hidden}}@media(max-width:580px){.sp-ptools .full-start__button{padding:0 .55em;flex-grow:1;margin-right:.35em}.sp-pitem .sp-refresh{width:3.5em;height:3.5em}.sp-ptools .full-start__button{font-size:1.08em;min-height:3em}}body.sp-normalize .pkr-btn,body.sp-normalize .random-movie-rate{font-family:inherit;border-radius:.3em}body.sp-normalize .pkr-btn--primary{background:rgba(255,255,255,.1);color:#fff}body.sp-normalize .pkr-btn.focus{background:#fff;color:#1d1f20}";
 // Отступы ограничены стартовым блоком.
 CSS += '.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__title{margin:0;line-height:1.12}' +
  '.sp-layout .full-start-new__right>.full-start-new__tagline{margin:.35em 0 0;line-height:1.3}' +
  '.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__details>span{position:relative;margin:0;line-height:1.35;max-width:100%;overflow-wrap:anywhere}' +
  '.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__details{column-gap:1.55em;overflow:hidden}' +
  '.sp-layout:not(.sp-classic) .full-start-new__details .sp-unit{white-space:nowrap}' +
  '.sp-layout:not(.sp-classic) .full-start-new__details>span+span:before{content:"•";opacity:1;position:absolute;left:-.76em}' +
  '.sp-layout .sp-off{display:none!important}' +
  '.sp-layout .full-start-new__reactions{flex-wrap:wrap;row-gap:.35em}' +
  '.sp-rev-initial{display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(127,127,127,.23);font-weight:600}' +
  '.sp-review-list .full-review{white-space:normal;overflow-wrap:anywhere;max-width:100%;margin:0 0 1.2em;min-width:0}' +
  '.sp-review-list .full-review__user-email{max-width:none;white-space:normal}' +
  '.sp-review-list .full-review__user{min-width:0}' +
  '.sp-review-list .full-review__text{display:block;max-height:none;white-space:pre-line;overflow:visible}' +
  '.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__details{margin:.28em 0 0;padding:0;min-height:0;height:auto;flex-wrap:wrap;row-gap:.4em}' +
  '.sp-layout:not(.sp-classic) .full-start-new__details>span:first-child{margin-left:0}' +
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
  '.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__title{display:block;overflow:visible;white-space:normal;overflow-wrap:anywhere;-webkit-line-clamp:unset}' +
  '.sp-layout:not(.sp-classic) .full-start-new__tagline,.sp-layout .sp-play-hidden,.sp-layout .sp-chips.sp-empty,.sp-layout .sp-chips:empty,.sp-layout .full-start-new__head:empty,.sp-layout:not(.sp-classic) .full-start-new__details:empty{display:none!important}' +
  '.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__head{display:block;margin:.55em 0 0;white-space:normal;height:auto;line-height:1.35}' +
  '.sp-layout:not(.sp-classic) .full-start-new__head span{color:inherit}.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__head{color:rgba(255,255,255,.78)}' +
  '.sp-badges,.sp-chips,.sp-summary{display:flex;align-items:center;flex-wrap:wrap;gap:.5em}' +
  '.sp-badges{margin-bottom:.8em}.sp-badges>.sp-chips>div,.sp-summary>div{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;font-size:1.1em;height:2em;margin:0;padding:0 .6em;border-radius:.28em;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}' +
  '.sp-badges .sp-chips>div{border:1px solid rgba(255,255,255,.55)}' +
  '.sp-layout .full-start-new__buttons{overflow:visible;gap:.6em}' +
  '.sp-layout .full-start-new__buttons>.full-start__button{margin:0;max-width:100%}' +
  '.sp-layout .full-start__button.focus span{white-space:normal;overflow-wrap:anywhere}' +
  '@media(max-width:580px){.sp-layout .full-start-new__buttons>.full-start__button{padding:0 .72em;min-height:2.8em;height:auto}.sp-layout:not(.sp-classic) .full-start-new__title.twolines{font-size:2.5em}}';
 function palette(mode) {
  return mode === 'soft' ? ['#85dfaf','#8dcaff','#ffc580','#ff9991'] :
   mode === 'dark' ? ['#137041','#1258ae','#ad4d00','#ab2222'] : ['#47cf80','#62baff','#ffa54c','#ff6262'];
 }
 function applyTints() {
  var colors = palette(get('tint_torrent','classic')), style = $('#sp-tints');
  if (!style.length) style = $('<style id="sp-tints">').appendTo('head');
  style.text(['.torrent-item__seeds','.m-audio'].map(function (sel,i) {
   return 'body.sp-torr-color .torrent-item:not(.focus) '+sel+'{color:'+colors[i]+';opacity:1}';
  }).join(''));
 }
 function colorSetting(id,label,changed) {
  registerSetting({component:'superplugin',param:{name:'sp_tint_'+id,type:'select',values:{classic:'Яркие',soft:'Мягкие',dark:'Для светлой темы'},default:'classic'},
   field:{name:label},onChange:changed});
 }
 CSS += 'body.sp-no-np .menu [data-action="numparser"],.sp-plain .snow-effects,.sp-plain .new-year,.sp-no-shots .shots-view-button,.sp-no-shots [data-action="shots"],.card.sp-seen{display:none!important}';
 CSS += '.sp-foot{padding-bottom:env(safe-area-inset-bottom)}.sp-hint{margin-top:.35em;line-height:1.35;font-size:.88em}' +
  '.head .sp-head-source{font-size:1em;flex-shrink:0;width:auto!important;display:flex;align-items:center}.head .sp-head-source__name{max-width:23vw;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}' +
  '.head .sp-head-source svg.sp-head-source__arrow{width:1.1em!important;height:1.1em!important;flex:0 0 1.1em;position:static;opacity:1}.head .sp-head-picker svg,[data-action="sp_discover"] svg{display:block;aspect-ratio:1;flex-shrink:0}' +
  '';
 CSS += '.sp-original,.sp-layout .sp-hidden{display:none!important}.sp-summary>div{background:rgba(255,255,255,.13);color:#fff;font-weight:600}.sp-summary .focus,.sp-summary .hover{background:white;color:#151921}' +
  '.sp-summary svg,.sp-summary img{display:block;width:1.18em;height:1.18em;margin-right:.35em;object-fit:contain}.sp-summary>div>*{pointer-events:none}.sp-positive{margin-right:.75em}' +
  '.sp-early{position:fixed;z-index:9999999;bottom:12%;left:50%;transform:translateX(-50%);background:#147442;color:white;border-radius:.6em;padding:.9em 1.3em;white-space:nowrap}' +
  '.sp-layout .sp-badges.sp-empty{display:none}.sp-layout:not(.sp-classic) .full-start-new__right>.full-start-new__details>span{font-size:1.2em}';
 CSS += ".sp-hero{position:relative;isolation:isolate;overflow:hidden;margin:0 1.5em 1.45em;border-radius:1.1em;height:15em;max-height:34vh;background:#13171c;color:#fff;cursor:pointer}" +
  ".sp-hero>img,.sp-scene img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:60% 35%;pointer-events:none}" +
  ".sp-hero:after,.sp-scene:after{content:\"\";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(90deg,rgba(8,11,15,.97),rgba(8,11,15,.65) 37%,rgba(8,11,15,.05) 78%),linear-gradient(0deg,rgba(8,11,15,.55),transparent 55%);pointer-events:none}" +
  ".sp-hero-copy{position:absolute;z-index:1;top:0;bottom:0;left:2.4em;display:flex;flex-direction:column;justify-content:center;width:66%;align-items:flex-start}" +
  ".sp-hero-label{color:#ffdb80;font-size:1em;font-weight:600;letter-spacing:.1em;text-transform:uppercase;line-height:1.2}" +
  ".sp-hero-title{font-size:2.65em;line-height:1.04;font-weight:600;margin:.22em 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}" +
  ".sp-hero-meta{font-size:1.14em;line-height:1.3;color:#efefef;white-space:pre}" +
  ".sp-hero-go{padding:.64em 1.2em;margin-top:1em;border-radius:.55em;background:rgba(255,255,255,.19);font-size:1.1em;font-weight:600}" +
  ".sp-hero-go.focus,.sp-hero-go.hover{background:#fff;color:#15181b}" +
  ".sp-hero-nav{display:flex;align-items:center;position:absolute;z-index:2;bottom:1.35em;right:1.7em;border-radius:3em;background:rgba(5,7,10,.65);font-variant-numeric:tabular-nums}" +
  ".sp-hero-nav button{width:1.6em;height:1.6em;padding:0;background:none;border:0;cursor:pointer;color:#fff;font-size:2em;line-height:1;border-radius:50%}" +
  ".sp-hero-nav button:hover{background:#ffffff32}" +
  "body[data-sp-corners=\"square\"] .card .card__view,body[data-sp-corners=\"square\"] .card .card__img,body[data-sp-corners=\"square\"] .card .card__view:after{border-radius:0}" +
  "body[data-sp-corners=\"soft\"] .card .card__view,body[data-sp-corners=\"soft\"] .card .card__img,body[data-sp-corners=\"soft\"] .card .card__view:after{border-radius:.8em}" +
  "body[data-sp-corners=\"round\"] .card .card__view,body[data-sp-corners=\"round\"] .card .card__img,body[data-sp-corners=\"round\"] .card .card__view:after{border-radius:1.6em}" +
  "body.sp-no-rating .card__vote,body.sp-no-quality .card__quality{display:none!important}" +
  "body[data-sp-header=\"clear\"] .head,body[data-sp-header=\"clear\"] .head__body{background:transparent!important;backdrop-filter:none!important}" +
  "body[data-sp-header=\"dark\"] .head .head__body{background:rgba(10,13,18,.86)}" +
  "body[data-sp-style=\"cinema\"] .sp-head-picker:not(.focus):not(.hover){color:#ffdc85}" +
  ".sp-framed{position:relative;isolation:isolate}" +
  ".sp-framed .full-start-new__body{position:relative;z-index:1}" +
  ".sp-scene{position:absolute;inset:0;top:0;left:0;right:0;bottom:0;overflow:hidden;pointer-events:none;display:none;background:#111417}" +
  ".sp-framed>.sp-scene{display:block}" +
  ".sp-scene iframe{position:absolute;left:50%;top:50%;width:100%;height:56.25vw;min-height:100%;transform:translate(-50%,-50%);border:0;opacity:0}" +
  ".sp-scene iframe.sp-playing{opacity:.85}" +
  ".sp-canvas{background:#101216!important}" +
  ".sp-canvas .sp-framed{margin-bottom:1.2em}" +
  ".sp-framed .sp-scene:after{background:linear-gradient(90deg,rgba(10,12,16,.87),rgba(10,12,16,.4) 60%,transparent),linear-gradient(0deg,#101216,rgba(16,18,22,.55) 23%,transparent 80%)}" +
  "@media(min-width:581px){" +
  ".full-start-new.sp-framed{padding-top:2em;border-radius:1em}" +
  ".full-start-new.sp-wide .full-start-new__left{display:none}" +
  ".full-start-new.sp-wide .full-start-new__body{min-height:24em;min-height:min(26em,55vh);padding-left:1em}" +
  ".full-start-new.sp-wide .full-start-new__right{max-width:85%}" +
  ".sp-wide .sp-star:not(.focus):not(.hover) svg{color:white}" +
  "}" +
  "body.sp-dock.true--mobile:not(.orientation--landscape) .navigation-bar{padding:0 .85em calc(.85em + env(safe-area-inset-bottom,0px))}" +
  "body.sp-dock.true--mobile:not(.orientation--landscape) .navigation-bar__body{padding:.65em .35em;background:rgba(20,23,28,.96);border-radius:2.2em;border:1px solid rgba(255,255,255,.14);box-shadow:0 .4em 1.3em #0004}" +
  "body.sp-dock .navigation-bar__item{min-height:44px;min-width:44px;display:flex;align-items:center;justify-content:center;flex-direction:column}" +
  "body.sp-dock .navigation-bar__label{margin-top:.42em}" +
  "body.sp-dock .sp-dock-picker{color:#ffdb80}" +
  ".sp-dock-picker svg{width:100%;height:100%}" +
  ".sp-smooth .sp-hero-go,.sp-smooth .navigation-bar__item{transition:background .18s,color .18s}" +
  ".sp-smooth .sp-scene img,.sp-smooth .sp-hero img{animation:spFrame .5s ease-out}" +
  "@keyframes spFrame{from{opacity:.45}to{opacity:1}}" +
  "body.sp-lite .sp-hero,body.sp-lite .navigation-bar__body,body.sp-lite .card__view,body.sp-lite .card__img,body.sp-lite .full-start__background{box-shadow:none!important;animation:none!important;transition:none!important;backdrop-filter:none!important}" +
  "@media(max-width:580px){" +
  ".sp-hero{margin:0 1em 1.4em;height:21em;max-height:none}" +
  ".sp-hero-copy{left:1.35em;width:90%;justify-content:flex-end;padding-bottom:1.3em}" +
  ".sp-hero:after{background:linear-gradient(0deg,#0d1116 3%,rgba(10,13,18,.76) 42%,transparent 94%)}" +
  ".sp-hero-title{font-size:2.2em}" +
  ".sp-hero-go{min-height:44px;display:flex;align-items:center}" +
  ".sp-hero-nav{right:1em;bottom:1.3em}" +
  ".sp-hero-nav button{min-height:44px;min-width:44px}" +
  ".sp-framed .full-start-new__left{visibility:hidden}" +
  ".sp-framed .sp-scene img{object-position:center 20%}" +
  ".sp-framed .sp-scene:after{background:linear-gradient(0deg,#101216,rgba(12,16,21,.55) 25%,transparent 64%)}" +
  "}" +
  "@media(max-height:510px) and (min-width:581px){.sp-hero{height:15em;max-height:none}.sp-hero-title{font-size:2em}}" +
  "@media(max-width:355px){.sp-hero-nav button{min-width:38px}.sp-hero-go{padding:0 .8em}}";
 CSS += '.sp-layout:not(.sp-classic) .full-start-new__head>span{display:inline!important;margin:0!important;padding:0!important}' +
  '.sp-layout:not(.sp-classic) .full-start-new__head>span:before,.sp-layout:not(.sp-classic) .full-start-new__head>span:after{content:none!important}' +
  '.cardify.sp-layout:not(.sp-classic) .full-start-new__head{display:block!important;white-space:normal!important;line-height:1.4;height:auto;margin:.45em 0 .18em}' +
  '.cardify.sp-layout:not(.sp-classic) .cardify__left{min-width:0}' +
  '.cardify.sp-layout:not(.sp-classic) .cardify__left .full-start-new__head,.cardify.sp-layout:not(.sp-classic) .cardify__details,.cardify.sp-layout:not(.sp-classic) .full-start-new__details{margin-left:0!important;padding-left:0!important;text-indent:0!important;text-align:left}' +
  '.cardify.sp-layout:not(.sp-classic) .cardify__details{display:block;margin-bottom:.85em}' +
  '.cardify.sp-layout:not(.sp-classic) .full-start-new__details{display:block!important;margin:0!important;padding:0!important;line-height:1.4;height:auto;white-space:normal}' +
  '.cardify.sp-layout:not(.sp-classic) .full-start-new__details>span{display:inline!important;position:static;margin:0!important;padding:0!important;vertical-align:baseline}' +
  '.cardify.sp-layout:not(.sp-classic) .full-start-new__details>span:before,.cardify.sp-layout:not(.sp-classic) .full-start-new__details>span:after{content:none!important}' +
  '.cardify.sp-layout:not(.sp-classic) .full-start-new__details>span+span:before{content:"•"!important;position:static!important;margin:0 .42em!important;opacity:1}' +
  '.cardify.sp-layout.sp-compact-rates:not(.sp-classic) .cardify__right .full-start-new__rate-line,.cardify.sp-layout.sp-compact-rates:not(.sp-classic) .cardify__right .full-start__rate{display:none!important}' +
  '.sp-cardify-comments-title{visibility:hidden!important}' +
  '.cardify.sp-layout .sp-badges{margin-bottom:.65em;font-size:.92em}' +
  '.sp-layout .sp-quality,.card .card__quality,.card .card__quality>div{text-transform:none!important}' +
  '.sp-layout .sp-summary>div.focus,.sp-layout .sp-summary>div.hover{background:#fff!important;color:#151921!important}' +
  '.sp-layout .sp-summary>div.focus>*,.sp-layout .sp-summary>div.hover>*{color:inherit!important}';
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
  // Стандартные дополнения CUB проверяют эти флаги до установки слушателей.
  if (get('mod_ui_tweaks',true)) {
   if (get('plain_ui',false)) { window.new_year = true; window.lampa_snow = window.lampa_snow || {}; }
   if (get('no_shots',false)) window.plugin_shots_ready = true;
  }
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
 var integrations = [
  {group:'ui',id:'fluidity',name:'Интерфейс телефона · Fluidity',url:'https://werpenart.github.io/Fluidity/fluidity.js',descr:'Мобильная навигация, главная и карточки. После перезапуска открой Настройки → Fluidity.'},
  {group:'cards',id:'cardify',name:'Оформление карточки · Cardify',url:'https://cub.red/plugin/cardify',
   mirrors:['https://bylampa.github.io/cardify.js','https://cub.best/plugin/cardify','https://cub.black/plugin/cardify'],descr:'Для режима ТВ с CUB Premium. На телефоне используй Fluidity.'},
  {group:'cards',id:'season_fix',name:'Коррекция сезонов',url:'https://ipavlin98.github.io/lmp-plugins/season-fix.js'},
  {group:'torrents',id:'tracks',name:'Выбор дорожек',url:'https://lampame.github.io/main/tracks.js'},
  {group:'torrents',id:'ts_settings',name:'Настройки TorrServer',url:'https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js'}
 ];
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
 ].concat(integrations);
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
   if (!inst.status) {
    var saved = pluginsList();
    saved.forEach(function (item) { if (item && item.url === inst.url) item.status = 1; });
    return savePlugins(saved,'enabled');
   }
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
  {id:'torrents', title:'Торренты', multi:true, items:[{t:'Включить торренты',v:'on',checked:true},{t:'Торренты в общем поиске',v:'search',checked:true},{t:'Сразу запустить видео, если в торренте оно одно',v:'one',checked:true},{t:'Предзагрузка TorrServer',v:'preload',checked:true},{t:'Каталог парсеров',v:'parsers',checked:true},{t:'Цветные бейджи торрентов',v:'color',checked:true},{t:'Скрывать диски Blu-ray',v:'hidebd'}]},
  {id:'home', title:'Подборки главной', multi:true, items:[{t:'Премьеры и топы',v:'base',checked:true},{t:'Стриминги',v:'stream',checked:true},{t:'Дорамы и донхуа',v:'dorama',checked:true},{t:'Русское кино',v:'ru',checked:true}]},
  {id:'cards', title:'Карточки фильмов и сериалов', multi:true, items:[{t:'Рейтинг CUB',v:'cub',checked:true},{t:'Цвета рейтингов',v:'color',checked:true},{t:'Бейджи сезонов',v:'seasons',checked:true},{t:'Трейлеры',v:'trailer',checked:true},{t:'Комментарии Rezka',v:'rezka',checked:true}]},
  {id:'discover', title:'Подбор', multi:true, items:[{t:'Показывать кубик и пункт «Подбор»',v:'on',checked:true},{t:'Учитывать оценки',v:'ai',checked:true}]},
  {id:'ui', title:'Интерфейс', multi:true, items:[{t:'Скрыть микрофон',v:'nomic',checked:true},{t:'Кнопка источника в шапке',v:'source',checked:true}]},
  {id:'tv', title:'ТВ и коллекции', multi:true, items:[{t:'IPTV от CUB',v:'iptv',id:'iptv',checked:false},{t:'Коллекции CUB',v:'collections',checked:true}].concat(PLAYLISTS.map(function (p) {
   return {t:p.name,v:p.id,descr:'Бесплатный плейлист · ' + p.url + ' · Для просмотра включите IPTV от CUB'};
  }))}
 ];
 STEPS.forEach(function (step) {
  integrations.forEach(function (ext) {
   if (step.id === ext.group) step.items.push({id:ext.id,name:ext.name,descr:(ext.descr || '')+' · '+ext.url});
  });
 });
 function canAmedia() {
  try {
   if (!Lampa.Platform.is('android') || !window.AndroidJS || !AndroidJS.appVersion) return false;
   var m = /^v?(\d+)\.(\d+)\.(\d+)/i.exec(AndroidJS.appVersion());
   return !!m && (+m[1]>1 || +m[1]===1 && (+m[2]>12 || +m[2]===12 && +m[3]>=5));
  } catch (e) { return false; }
 }
 function recAnswers() { return {
  preset:'rec', online:['modss','bwa'].concat(canAmedia() ? ['amedia'] : []), extra:['surs'],
  torrents:['on','search','one','preload','parsers','color'], home:['base','stream','dorama','ru'],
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
   set('one_video',a.torrents.indexOf('one')>=0);
   S.set('parse_in_search',a.torrents.indexOf('on')>=0 && a.torrents.indexOf('search')>=0);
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
   if (it.id === 'amedia') return canAmedia() && (!a || a.indexOf('amedia')>=0);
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
   if (integrations.indexOf(e) >= 0) {
    if ((a[e.group] || []).indexOf(e.id) >= 0) chosen.push(e);
    return;
   }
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
   if (e.id === 'amedia' && !canAmedia()) { rows.push({name:'Amedia',st:'Нужен Android APK 1.12.5+'}); return; }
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
   field:{name:'Порядок разделов настроек', description:'Порядок папок главного меню настроек'},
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
 var clock, until = 0;
 function markSleep() {
  $('.sp-head-sleep').toggleClass('sp-sleep-active',until > Date.now());
 }
 function sleepLabel(n) {
  var h = Math.floor(n/60), m = n%60;
  return (h ? h+' ч' : '') + (m ? (h ? ' ' : '')+m+' мин' : '');
 }
 function openSleep(back) {
  var left = Math.ceil((until-Date.now())/60000);
  var items = [15,30,45,60,90,120,150].map(function (n) {
   return {title:sleepLabel(n),n:n};
  });
  if (left>0) items.unshift({title:'Отменить таймер',n:0});
  items.push({title:'Своё время в минутах',custom:true});
  function applyMinutes(n) {
   clearTimeout(clock);
   until = n ? Date.now()+60000*n : 0;
   if (n) clock = setTimeout(function () {
    until = 0;
    markSleep();
    var player = Lampa.PlayerVideo;
    if (player && typeof player.pause==='function' && $('body').hasClass('player--viewing')) player.pause();
    Lampa.Noty.show('Таймер сна завершён');
   },60000*n);
   markSleep();
   Lampa.Controller.toggle(back);
   Lampa.Noty.show(n ? 'Таймер на '+sleepLabel(n) : 'Таймер отменён');
  }
  Lampa.Select.show({title:left>0 ? 'Осталось '+sleepLabel(left) : 'Таймер сна',items:items,
   onSelect:function (item) {
    if (!item.custom) return applyMinutes(item.n);
    Lampa.Input.edit({title:'Минут до паузы (1–1440)',value:'',free:true,nosave:true,nomic:true},function (v) {
     var value = String(v == null ? '' : v).trim();
     if (/^\d+$/.test(value) && +value>=1 && +value<=1440) return applyMinutes(+value);
     if (value) Lampa.Noty.show('Введите целое число от 1 до 1440');
     openSleep(back);
    });
   },onBack:function () { Lampa.Controller.toggle(back); }});
 }
 function addSleep() {
  var holder = $('.head .head__actions').first();
  if (!holder.length) holder = $('.head').first();
  if (!holder.length || $('.head .sp-head-sleep').length) return;
  var moon = $('<div class="head__action selector sp-head-sleep" title="Таймер сна" aria-label="Таймер сна">' +
   '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none" d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/></svg></div>');
  moon.on('hover:enter',function () { openSleep('head'); });
  holder.append(moon);
  markSleep();
 }
 function uiHeaderModule() {
  var HEAD = [
   ['search','Поиск','.open--search'], ['settings','Настройки','.open--settings'],
   ['premium','Premium','.open--premium'], ['profile','Профиль','.open--profile'],
   ['friends','Друзья','.open--friends, .head__action.open--friends'],
   ['feed','Лента','.open--feed'], ['notice','Уведомления','.notice--icon'],
   ['broadcast','Трансляции','.open--broadcast'], ['fullscreen','Полный экран','.full--screen, .full-screen'],
   ['reload','Перезагрузка','.m-reload-screen'], ['blackfriday','Акции','.black-friday__button'],
   ['sleep','Таймер сна','.sp-head-sleep'],
   ['split','Разделитель','.head__split'], ['time','Часы','.head__time']
  ];
  var btn = null;
  function applyHead() { addSleep(); HEAD.forEach(function (h) {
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
   btn.find('.sp-head-source__arrow').each(function () { this.style.setProperty('display',get('head_arrow',true) ? 'block' : 'none','important'); });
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
    '<svg class="sp-head-source__arrow" viewBox="0 0 24 24"><path fill="currentColor" d="M3 8l9 9 9-9z"/></svg></div>');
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
     if (a.k === 'head_source') $('body').toggleClass('sp-no-np',get('hide_np',false) && !!a.checked); if (a.k === 'head_source' || a.k === 'head_arrow') refresh(); else applyHead(); },
    onSelect:function (a) { if (a.k === '__edit') editSources(); },
    onBack:function () { Lampa.Controller.toggle('settings_component'); }});
  }
  registerSetting({component:'superplugin', param:{name:'sp_header_open', type:'button'},
   field:{name:'Верхняя панель', description:'Источник, таймер сна и другие кнопки шапки'},
   onChange: openHeaderMenu});
  Lampa.Storage.listener.follow('change', function (e) {
   if (e.name === 'activity') setTimeout(function () { applyHead(); addButton(); refresh(); }, 100);
   else if (e.name.indexOf('sp_head_show_') === 0) applyHead();
   else if (e.name === 'source' || e.name === 'numparser_source_name') refresh(); });
  addButton(); applyHead();
  setInterval(function () {
   if (!document.hidden && (!btn || !btn.closest('body').length || !$('.head .sp-head-sleep').length)) {
    addButton(); applyHead();
   }
  }, 5000);
 }
 /* ── Карточка: раскладка, видимость, реакции, кнопки «Ещё», единая мета ── */
 function future(m) {
  var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(m && (m.release_date || m.first_air_date));
  if (!p) return false;
  var date = new Date(+p[1],p[2]-1,+p[3]);
  return date.getMonth() === +p[2]-1 && date.getDate() === +p[3] && date > new Date();
 }
 function early() {
  $('.sp-early').remove();
  var note = $('<div class="sp-early">Контент ещё не вышел</div>').appendTo('body');
  setTimeout(function () { note.remove(); },2600);
 }
 function coverRating(card) {
  var vote = parseFloat(card.cub_hundred_rating || card.vote_average || 0).toFixed(1);
  return vote > 0 ? (vote >= 10 ? '10' : vote) : '';
 }
 function cardLayoutModule() {
  var lastBody = null, lastEvent = null;
  // После загрузки подробностей Lampa заменяет object.card на data.movie.
  Lampa.Listener.follow('activity',function (e) {
   if (e.type === 'start') checkFullPage();
   if (e.type !== 'init' || e.component !== 'full') return;
   var o = e.object, c = o.card;
   if (c && (!c.id || !o.id || String(c.id) === String(o.id)))
    o.activity.spCover = {rating:coverRating(c),quality:c.quality || c.release_quality};
  });
  // Запуск страницы не зависит от событий full.build и full.complite.
  function checkFullPage() {
   var page = Lampa.Activity.active();
   if (!page || page.component !== 'full' || !page.activity) return;
   var activity = page.activity;
   var delays = [500,1300,2700,4500], attempt = 0;
   function check() {
    var current = Lampa.Activity.active();
    if (!current || current.activity !== activity || !activity.render) return;
    var body = $(activity.render()), start = body.find('.full-start-new').first();
    if (start.hasClass('sp-layout') && (start.hasClass('sp-classic') || start.find('.sp-badges').length)) return;
    var data = activity.spLookData || current.data;
    var movie = (data && data.movie) || current.card;
    if (movie && (movie.number_of_seasons || movie.runtime || Array.isArray(movie.genres)) &&
        (!movie.id || !current.id || String(movie.id) === String(current.id)) && start.find('.full-start-new__title').length) {
     layout(body, {object:current, data:{movie:movie}});
    } else if (attempt < delays.length) setTimeout(check, delays[attempt++]);
   }
   setTimeout(check, delays[attempt++]);
  }
  // На ТВ Navigator иногда пропускает строку за высоким названием.
  function badgeNavigation() {
   var active = Lampa.Controller.enabled(), ctrl = active.controller;
   if (active.name !== 'full_start' || !ctrl || ctrl.spBadges || !ctrl.link || !ctrl.link.render) return;
   var start = $(ctrl.link.render());
   if (!start.hasClass('sp-layout')) return;
   ctrl.spBadges = true;
   var lastButton;
   ['up','down'].forEach(function (dir) {
    var original = ctrl[dir];
    if (typeof original !== 'function') return;
    ctrl[dir] = function () {
     var focus = start.find('.focus:visible').first(), up = dir === 'up';
     if (focus.closest(up ? '.full-start-new__buttons' : '.sp-summary').length && ((!up && lastButton) || !Navigator.canmove(dir))) {
      var target = start.find((up ? '.sp-summary' : '.full-start-new__buttons')+' .selector:visible');
      if (target.length) {
       if (up) lastButton = focus[0];
       Lampa.Controller.collectionFocus(!up && target.is(lastButton) ? lastButton : target[0],start,true);
       return;
      }
     }
     return original.apply(this,arguments);
    };
   });
  }
  if (Lampa.Controller.listener) Lampa.Controller.listener.follow('toggle',function (e) {
   if (e.name === 'full_start') badgeNavigation();
  });
  function fmtDate(s) {
   var p = String(s || '').split('-'), months = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
   return p.length === 3 && months[p[1]-1] && +p[2] ? +p[2]+' '+months[p[1]-1]+' '+p[0] : String(s || '').replace(/(\d{4})\s+год(?:а)?\s*$/i,'$1');
  }
  function money(n) {
   if (!(Number(n) > 0)) return '';
   if (n >= 1e6) return Math.round(n / 1e6) + ' млн $';
   return '$ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  function counters(e) {
   var v = {fire:0,nice:0,think:0,bore:0,shit:0}, rows = (e.data.reactions || {}).result;
   if (Array.isArray(rows)) rows.forEach(function (r) {
    if (r && Object.prototype.hasOwnProperty.call(v,r.type) && /^\d{1,12}$/.test(r.counter))
     v[r.type] = Math.max(v[r.type],+r.counter);
   });
   return v;
  }
  function scores(start,e,v) {
   var values = {}, names = {tmdb:'TMDB',imdb:'IMDb',kp:'КП',cub:'CUB',fovea:'Fovea'};
   start.find('.full-start__rate,[class*="rate--"]').not('.hide').each(function () {
    var box = $(this), match = this.className.match(/rate--(tmdb|imdb|kp|cub|fovea)\b/i);
    var key = match ? match[1].toLowerCase() : box.find('.source--name').text().trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(names,key) || values[key] || (key === 'cub' && !get('cards_cub',true))) return;
    var str = box.children().first().text().trim().replace(',','.');
    var m = /^(\d+(?:\.\d+)?)\s*(?:\/\s*(5|10|100)|(%))?$/.exec(str);
    if (!m) return;
    var value = +m[1] * 10 / (m[3] ? 100 : +(m[2] || 10));
    if (value > 0 && value <= 10) values[key] = value;
   });
   var tmdb = Number(e.data.movie.vote_average);
   if (!values.tmdb && start.hasClass('cardify') && tmdb>0 && tmdb<=10) values.tmdb = tmdb;
   var n = v.fire+v.nice+v.think+v.bore+v.shit, tv = e.object.method === 'tv' || e.data.movie.first_air_date;
   if (!values.cub && get('cards_cub',true) && n >= 20) {
    var weight = tv ? 69 : 274;
    values.cub = ((tv ? 7.436 : 6.584)*weight + v.fire*10 + v.nice*7.5 + v.think*5 + v.bore*2.5)/(weight+n);
   }
   var items = [];
   Object.keys(names).forEach(function (k) {
    if (values[k]) { items.push({title:names[k]+' · '+(+values[k].toFixed(2))}); }
   });
   var cover = e.object.activity.spCover;
   var rating = (cover && cover.rating) || coverRating(e.data.movie);
   if (rating) items.unshift({title:(cover && cover.rating ? 'На обложке' : 'Каталог')+' · '+rating});
   return {items:items,rating:rating};
  }
  function cubIcon(row,type,label) {
   var original = row.find('.reaction--'+type+' img').first().attr('src');
   var path = '/img/reactions/'+type+'.svg';
   var host = (Lampa.Manifest || {}).cub_domain || 'cub.best';
   var url = original || (Lampa.Utils.protocol ? Lampa.Utils.protocol() : 'https://')+host+path;
   var img = $('<img>').attr('alt',label);
   img.on('error',function () {
    var fallback = 'https://cub.best'+path;
    if (this.src !== fallback) this.src = fallback;
    else img.replaceWith($('<span>').text(label+' '));
   });
   return img.attr('src',url);
  }
  var sendingVote = {};
  function guardVotes(start,e) {
   var btn = findReactionButton(start), movie = e.data.movie;
   if (!btn.length || !movie) return;
   var key = (movie.name ? 'tv_' : 'movie_') + movie.id;
   function locked() {
    var votes = S.get('mine_reactions',{})[key];
    return sendingVote[key] || (votes && votes.length) || start.find('.reaction--voted').length;
   }
   firstHandler(btn,'hover:enter','vote',function (event) {
    if (future(e.data.movie)) { event.stopImmediatePropagation(); early(); return; }
    var original = Lampa.Select.show;
    Lampa.Select.show = function (menu) {
     var v = counters(e);
     if (!menu || !Array.isArray(menu.items) || !menu.items.length ||
         !menu.items.every(function (it) { return it && Object.prototype.hasOwnProperty.call(v,it.type); }))
      return original.apply(this,arguments);
     var blocked = locked(), select = menu.onSelect;
     menu.items = menu.items.map(function (it) {
      if (blocked) it = $.extend({},it,{ghost:true,noenter:true});
      it.title = Lampa.Lang.translate('reactions_'+it.type)+' · '+v[it.type];
      return it;
     });
     // Lampa сохраняет голос только после ответа CUB.
     menu.onSelect = function () {
      if (locked()) return Lampa.Controller.toggle('content');
      var cub = Lampa.Api.sources.cub, add = cub && cub.reactionsAdd;
      if (!add) return select.apply(this,arguments);
      cub.reactionsAdd = function (data,ok,fail) {
       var id = data.method+'_'+data.id;
       if (sendingVote[id]) return;
       sendingVote[id] = true;
       function done(callback) {
        return function () {
         delete sendingVote[id];
         if (callback) return callback.apply(this,arguments);
        };
       }
       try { return add.call(this,data,done(ok),done(fail)); }
       catch (err) { delete sendingVote[id]; throw err; }
      };
      try { return select.apply(this,arguments); }
      finally { cub.reactionsAdd = add; }
     };
     return original.apply(this,arguments);
    };
    try { event.stopImmediatePropagation(); btn.data('sp-vote-running',true); btn.triggerHandler('hover:enter'); }
    finally { btn.removeData('sp-vote-running'); Lampa.Select.show = original; }
   });
  }
  function compact(start,e) {
   var line = start.find('.full-start-new__rate-line').first(), row = findReactionsRow(start), btn = findReactionButton(start);
   if (!line.length || !e.data || !e.data.movie) return;
   var bar = start.find('.sp-summary');
   if (!bar.length) {
    if (!start.find('.sp-badges').length) return;
    start.data('spRefreshFocus',true);
    bar = $('<div class="sp-summary"><div class="selector sp-star"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5l3.25 6.63 7.32 1.06-5.3 5.16 1.25 7.29L12 18.2l-6.52 3.44 1.25-7.29-5.3-5.16 7.32-1.06z"/></svg><span></span></div><div class="sp-votes"></div></div>').appendTo(start.find('.sp-badges').first());
    bar.find('.sp-star').on('hover:enter',function () {
     function back() { Lampa.Controller.toggle('content'); }
     Lampa.Select.show({title:'Оценки из 10',items:bar.data('scores'),onSelect:back,onBack:back});
    });
    bar.find('.sp-votes').on('hover:enter',function () {
     var button = findReactionButton(start);
     if (future(e.data.movie)) return early();
     if (button.length) button.trigger('hover:enter');
     else Lampa.Noty.show('Голосование недоступно');
    });
    if (window.MutationObserver) {
     var observer = new MutationObserver(function (changes) {
      if (changes.some(function (c) { return !$.contains(bar[0],c.target) && c.target !== bar[0]; })) refresh();
     });
     observer.observe(start[0],{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
    }
   }
   function refresh() {
    var v = counters(e), s = scores(start,e,v), click = get('card_react_click',true);
    var show = get('card_reactions',true) && row.length;
    var key = JSON.stringify([v,s,show,click,get('card_rates',true)]);
    if (bar.data('state') === key) return;
    bar.data('state',key).data('scores',s.items);
    var rated = !!s.rating && get('card_rates',true);
    bar.toggleClass('hide',!rated && !show);
    bar.find('.sp-star').toggleClass('hide',!rated).find('span').text(s.rating);
    var votes = bar.find('.sp-votes').toggleClass('hide',!show).toggleClass('selector',!!show && click);
    if (show) {
     if (!votes.children().length) {
      votes.append(cubIcon(row,'fire','За'),'<span class="sp-positive"></span>',
       cubIcon(row,'shit','Против'),'<span class="sp-negative"></span>');
     }
     votes.find('.sp-positive').text(v.fire+v.nice);
     votes.find('.sp-negative').text(v.shit+v.think+v.bore);
    }
   }
   line.add(row).addClass('sp-original');
   if (start.hasClass('cardify')) start.addClass('sp-compact-rates');
   refresh();
   if (!btn.length) return;
   btn.toggleClass('hide',get('card_react_click',true) || !get('card_reactions',true));
  }
  // Сохраняем исходные обработчики Lampa, включая закрепление источника.
  function firstHandler(el,type,key,fn) {
   if (el.data('sp-'+key) || !$._data) return;
   el.data('sp-'+key,true).on(type+'.spcard',function (event) {
    if (!el.data('sp-'+key+'-running')) fn(event);
   });
   var handlers = $._data(el[0],'events')[type];
   handlers.splice(handlers.delegateCount || 0,0,handlers.pop());
  }
  function buildHeadline(body, movie, cover) {
   if (!movie) return;
   var title = body.find('.full-start-new__title').first();
   if (!title.length) return;
   var head = body.find('.full-start-new__head').first();
   if (!head.length) head = $('<div class="full-start-new__head">');
   var countries = head.data('spCountries');
   if (countries === undefined) {
    countries = head.clone().children('span').remove().end().text().replace(/^[,\s]+/, '').replace(/\s*\|\s*/g, ', ');
    if (!countries && Array.isArray(movie.production_countries))
     countries = movie.production_countries.map(function (c) { return c && c.name; }).filter(Boolean).join(', ');
    head.data('spCountries', countries);
   }
   var parts = [fmtDate(movie.release_date || movie.first_air_date), countries, movie.budget > 0 ? 'Бюджет '+money(movie.budget) : ''].filter(Boolean);
   if (head.data('spParts') !== JSON.stringify(parts)) {
    head.empty().data('spParts', JSON.stringify(parts));
    parts.forEach(function (part,i) {
     if (i) head.append(document.createTextNode(' • '));
     $('<span>').text(part).appendTo(head);
    });
   }
   var badges = title.siblings('.sp-badges');
   if (!badges.length) badges = $('<div class="sp-badges"><div class="sp-chips"></div></div>').insertBefore(title);
   if (title.next()[0] !== head[0]) title.after(head);
   var chips = badges.children('.sp-chips');
   body.find('.full-start-new__rate-line .full-start__pg,.full-start-new__rate-line .full-start__status').appendTo(chips);
   var quality = (cover && cover.quality) || movie.quality || movie.release_quality;
   if (quality) {
    var label = qualityLabel(quality), badge = chips.find('.sp-quality').first();
    if (!badge.length) badge = $('<div class="full-start__status sp-quality">').appendTo(chips);
    if (badge.text() !== label) badge.text(label);
   }
   chips.toggleClass('sp-empty',!chips.children(':not(.hide)').length);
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
    body.find('.full-start-new__right>div,.cardify__left>div').not('.cardify__left,.cardify__right,.cardify__details,.full-start-new__title,.full-start-new__details,.full-start-new__buttons').each(function () {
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
  function buttonActions(row) {
   var hidden = get('card_hidden',[]);
   row.children('.full-start__button').each(function () {
    var el = $(this), id = actionId(this);
    el.toggleClass('sp-hidden',hidden.indexOf(id)>=0);
    firstHandler(el,'hover:long','actions',function (event) {
     event.stopImmediatePropagation();
     var items = [{title:'Переместить',move:true},{title:'Скрыть',conceal:true}];
     if ($._data(el[0],'events')['hover:long'].length > 1)
      items.push({title:id === 'priority' ? 'Открепить' : 'Действие Lampa / закрепление'});
     var more = findMoreButton(row.closest('.full-start-new'));
     if (more.length && !more.is(':visible')) items.push({title:'Ещё…',more:true});
     function back() { Lampa.Controller.toggle('content'); }
     Lampa.Select.show({title:esc(el.text().trim() || buttonNames[id] || 'Кнопка'),items:items,onBack:back,onSelect:function (a) {
      if (a.move) {
       var current = Lampa.Activity.active();
       if (current && current.activity) lastBody = current.activity.render();
       return editButtonOrder(id,back,true); }
      if (a.more) return more.trigger('hover:enter');
      if (a.conceal) {
       if (row.children('.full-start__button:visible').length < 2) { back(); return Lampa.Noty.show('Оставьте хотя бы одну кнопку'); }
       set('card_hidden',get('card_hidden',[]).concat(id).slice(0,500));
       buttonActions(row); back(); return;
      }
      el.data('sp-actions-running',true);
      try { el.triggerHandler('hover:long'); } finally { el.removeData('sp-actions-running'); }
     }});
    });
   });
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
   buttonActions(row);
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
  function editButtonOrder(focusId,returnTo,direct) {
   var row = lastBody ? lastBody.find('.full-start-new__buttons').first() : $();
   var saved = get('card_button_order',[]), ids = [], labels = {};
   function add(id,label) {
    if (ids.indexOf(id) >= 0) return;
    ids.push(id); labels[id] = label;
   }
   row.children('.full-start__button').not('.sp-hidden,.hide,.sp-off,.sp-play-hidden').each(function () {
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
    setTimeout(function () { editButtonOrder(id,returnTo); },50);
   }
   var items = ids.map(function (id,i) { return {title:(i+1)+'. '+esc(labels[id]),id:id,selected:id===focusId}; });
   items.push({title:'Вернуть порядок и показать скрытые кнопки',reset:true});
   function select(item) {
     if (item.reset) { set('card_hidden',[]); return save([]); }
     var id = item.id, i = ids.indexOf(id);
     var moves = [];
     if (i > 0) moves.push({title:'Влево',to:i-1},{title:'В начало',to:0});
     if (i < ids.length-1) moves.push({title:'Вправо',to:i+1},{title:'В конец',to:ids.length-1});
     if (!moves.length) return editButtonOrder(id,returnTo);
     Lampa.Select.show({title:esc(labels[id]),items:moves,onBack:function () { editButtonOrder(id,returnTo); },
      onSelect:function (move) {
       ids.splice(i,1); ids.splice(move.to,0,id);
       // Сохраняем места действий, доступных только у другого фильма или сериала.
       var rest = ids.slice(), next = saved.map(function (k) { return ids.indexOf(k)<0 ? k : rest.shift(); });
       save(next.concat(rest).filter(Boolean).slice(0,500),id);
      }});
   }
   if (direct && ids.indexOf(focusId)>=0) return select({id:focusId});
   Lampa.Select.show({title:'Порядок кнопок',items:items,onBack:returnTo || function () { Lampa.Controller.toggle('settings_component'); },onSelect:select});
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
    var isPinned = pinned && priority && Lampa.Utils.hash && priority === String(Lampa.Utils.hash(src.clone().removeClass('focus').prop('outerHTML')));
    var kind = (this.className.match(/(?:^|\s)view--([\w-]+)/) || [])[1];
    var key = kind === 'torrent' || kind === 'trailer' ? kind : moreKey([kind,title,sub].join(' ')).slice(5,125);
    if (!key || Object.prototype.hasOwnProperty.call(Object.prototype,key)) return;
    if (kind !== 'torrent' && kind !== 'trailer') {
     var extra = moreKey(this.className.replace(/\b(focus|selector|full-start__button)\b/g,'')).slice(5,36);
     if (extra && !kind) key = key.slice(0,85) + '_' + extra;
     // В JSON переносится только идентификатор, без подписей стороннего источника.
     key = 'source_' + String(Lampa.Utils.hash(key)).replace(/[^a-z0-9]/gi,'');
    }
    // Lampa вычисляет идентификатор закрепления по outerHTML кнопки.
    src.data('spSource',key);
    if (isPinned || active[key]) return;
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
   if (!more.length) return;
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
     if (k.length > 150 || (!Object.prototype.hasOwnProperty.call(reg,k) && Object.keys(reg).length >= 100)) return;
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
   if (more.length) more.toggleClass('hide',get('more_hide',true) && !!btns.children('.full-start__button').not(more).not('.hide,.sp-hidden,.sp-play-hidden,.sp-off').length && !!$._data);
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
   sec.find('.items-line__title').filter(function () {
    return this.textContent.trim() === 'Комментарии';
   }).toggleClass('sp-cardify-comments-title',startSec.hasClass('cardify'));
   startSec.css('padding-bottom', '1.25em');
   if (startSec.next()[0] !== sec[0]) startSec.after(sec);
   var detail = spSecTitle(body, 'Подробнее');
   if (detail.length && sec.next()[0] !== detail[0]) sec.after(detail);
   syncSections(body);
  }
  var VIS = [
   ['card_headline', true, 'Дата выхода, страны и бюджет', function (b) { var h = b.find('.full-start-new__head').first(); if (!h.length) h = b.find('.sp-headline'); return h; }],
   ['card_chips', true, 'Возраст, статус и качество', function (b) { return b.find('.sp-chips'); }],
   ['card_details', true, 'Длительность и жанры'],
   ['card_meta', true, 'Сезоны и серии'],
   ['card_rates', true, 'Звезда с оценкой', function (b) { var r = b.find('.rate--tmdb').first(); if (!r.length) r = b.find('.rate--kp').first(); return r.length ? r.parent() : $(); }],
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
   var nativeHead=body.find('.full-start-new').first();
   if (nativeHead.data('spClassic')===undefined) nativeHead.data('spClassic',lookValue('style')==='classic');
   nativeHead.toggleClass('sp-classic',!!nativeHead.data('spClassic'));
   if (movie) guardVotes(nativeHead,e);
   if (!nativeHead.data('spClassic')) {
    buildHeadline(body, movie, e.object.activity.spCover);
    var details = body.find('.full-start-new__details').first();
    buildMeta(body, movie, details);
    var head = body.find('.full-start-new__head').first();
    if (details.length && head.length && !head.closest('.cardify').length && details.prev()[0] !== head[0]) head.after(details);
    compact(nativeHead,e);
   }
   syncPlay(body);
   surfaceMore(body);
   applyMoreVisibility(body);
   ['Подробнее','Режиссер','Режиссёр','Актеры','Актёры','Коллекция','Коллекции','Рекомендации','Похожие']
    .forEach(function (t) { var s = spSecTitle(body, t); if (s.length) root.append(s); });
   placeComments(body);
   applyVisibility(body);
   body.find('.sp-badges').each(function () {
    $(this).toggleClass('sp-empty',!$(this).children(':not(.hide,.sp-empty)').length);
   });
   buttonActions(body.find('.full-start-new__buttons').first());
   var start = body.find('.full-start-new').first();
   var focus = start.find('.focus').first();
   if ((start.data('spRefreshFocus') || focus.hasClass('sp-off')) && Lampa.Controller.enabled().name === 'full_start' && start.is(':visible')) {
    start.removeData('spRefreshFocus');
    badgeNavigation();
    Lampa.Controller.collectionSet(start,false,true);
    if (!focus.is(':visible')) focus = start.find('.full-start-new__buttons .selector:visible').first();
    Lampa.Controller.collectionFocus(focus,start,true);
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
      if ((Lampa.Activity.active() || {}).activity !== e.link.activity) return;
      var body = e.link.activity.render();
      // Шапка может появиться до complite или пересоздаться после него.
      var start = body.find('.full-start-new').first();
      var data = e.data && e.data.movie ? e.data : e.link.data;
      if (data && data.movie && start.length && !start.hasClass('sp-layout') &&
          start.find('.full-start-new__title').length) {
       layout(body, {object:e.link, data:data});
       return;
      }
      placeComments(body); applyVisibility(body);
     },0);
    }
    return;
   }
   if (e.type !== 'complite' || !e.object || !e.object.activity || !e.data || !e.data.movie) return;
   [100, 900].forEach(function (t) {
    setTimeout(function () { if ((Lampa.Activity.active() || {}).activity === e.object.activity) layout(e.object.activity.render(), e); }, t);
   });
  });
  registerSetting({component:'superplugin', param:{name:'sp_card_vis_btn', type:'button'},
   field:{name:'Элементы карточки', description:'Выберите видимые блоки'},
   onChange: openVis});
  registerSetting({component:'superplugin', param:{name:'sp_more_btn', type:'button'},
   field:{name:'Кнопки из меню «Ещё»', description:'Вынести пункты «…» в карточку и управлять ими'},
   onChange: openMoreMenu});
  registerSetting({component:'superplugin', param:{name:'sp_card_react_click', type:'trigger', default:true},
   field:{name:'Голосовать по нажатию на реакции', description:'Если выключить, для голосования появится отдельная кнопка'},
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
  registerSetting({component:'superplugin',param:{name:'sp_hide_seen',type:'trigger',default:false},
   field:{name:'Скрывать просмотренное в каталоге',description:'По отметкам «Видел» из журнала подбора'},onChange:enhanceCards});
  colorSetting('home','Цвета оценок',enhanceCards);
  function colorVote(el) {
   var card = $(el).closest('.card')[0];
   if (card && card.card_data && card.card_data.cub_hundred_fire) return;
   var v = parseFloat(el.textContent); if (isNaN(v)) return;
   var colors = palette(get('tint_home','classic')), c = colors[v>=8 ? 0 : v>=6 ? 1 : v>3 ? 2 : 3];
   [el].concat(qa(el,'span,div')).forEach(function (ch) {
    if (ch.spOldColor === undefined) ch.spOldColor = $(ch).closest('.sp-pcard').length ? '' : ch.style.color;
    ch.style.color = c;
   });
  }
  var pendingSeasons = Object.create(null), seasonQueue = [], loadingSeasons = 0;
  // Не занимать все соединения TMDB фоновыми значками.
  function pumpSeasons() {
   while (loadingSeasons < 4 && seasonQueue.length) {
    var job = seasonQueue.shift();
    if (!get('cards_seasons',true) || !job.waiting.some(function (draw) {
     return document.body.contains(draw.card);
    })) {
     job.waiting.forEach(function (draw) { draw.card.removeAttribute('data-sp-season'); });
     delete pendingSeasons[job.id];
     continue;
    }
    loadingSeasons++;
    job.load();
   }
  }
  function seasonBadge(cardEl) {
   if (cardEl.hasAttribute('data-sp-season')) return;
   var d = cardEl.card_data;
   if (!d || !/^[1-9]\d*$/.test(d.id) || !(d.name || d.first_air_date) || !cardEl.querySelector('.card__view')) return;
   cardEl.setAttribute('data-sp-season', '1');
   var id = d.id, now = Date.now();
   function draw(info) {
    if (!info || cardEl.card_data !== d || !get('cards_seasons',true)) return;
    var view = cardEl.querySelector('.card__view'); if (!view) return;
    if (view.querySelector('.sp-season')) return;
    var el = document.createElement('div');
    el.className = 'sp-season';
    el.textContent = info.done ? ('S' + info.s + ' ✓') : ('S' + info.s + ' ' + info.a + '/' + info.t);
    view.appendChild(el);
   }
   if (scache[id] && now - scache[id].ts < 864e5) return draw(scache[id].v);
   draw.card = cardEl;
   if (pendingSeasons[id]) { pendingSeasons[id].push(draw); return; }
   var waiting = pendingSeasons[id] = [draw];
   seasonQueue.push({id:id, waiting:waiting, load:function () {
    function finish(info) {
     if (pendingSeasons[id] !== waiting) return;
     delete pendingSeasons[id];
     clearTimeout(expire);
     loadingSeasons--;
     if (info) waiting.forEach(function (show) { show(info); });
     pumpSeasons();
    }
    var expire = setTimeout(function () {
     try { if (net && net.clear) net.clear(); } finally { finish(); }
    },30000);
    try {
     var net = new Lampa.Reguest();
     net.silent(Lampa.TMDB.api('tv/' + id + '?api_key=' + Lampa.TMDB.key() + '&language=ru'), function (data) {
      if (pendingSeasons[id] !== waiting) return;
      var last = data && data.last_episode_to_air;
      if (!data || !Array.isArray(data.seasons) || !last) return finish();
      var cur = null;
      data.seasons.forEach(function (s) { if (s && s.season_number === last.season_number && s.season_number > 0) cur = s; });
      if (!cur) return finish();
      var v = {s:last.season_number, a:last.episode_number || 0, t:cur.episode_count || 0,
               done:(last.episode_number || 0) >= (cur.episode_count || 0)};
      scache[id] = {ts:now, v:v}; trimSeasons(); saveSeasons();
      finish(v);
     }, function () { finish(); }, false);
    } catch (err) { finish(); }
   }});
   pumpSeasons();
  }
  function updateCards(cards) {
   if (!cards.length) return;
   var hidden = get('hide_seen',false), votes = hidden ? get('discover_ratings',{}) : {};
   var colors = get('cards_color',true), seasons = get('cards_seasons',true);
   cards.forEach(function (el) {
    if (!document.body.contains(el)) return;
    var m = el.card_data, r = hidden && m && votes[(m.first_air_date || m.name ? 'tv:' : 'movie:')+m.id];
    el.classList.toggle('sp-seen',!!(r && r.vote === 'watched' && !$(el).closest('.sp-pgrid').length));
    normalizeQuality(el);
    if (colors) qa(el,'.card__vote').forEach(colorVote);
    else qa(el,'.card__vote,.card__vote span,.card__vote div').forEach(function (ch) {
     if (ch.spOldColor !== undefined) { ch.style.color = ch.spOldColor; delete ch.spOldColor; }
    });
    if ((seasons || hidden) && !m && !el.spLateData) {
     el.spLateData = true;
     setTimeout(function () {
      delete el.spLateData;
      if (el.card_data && document.body.contains(el)) enqueue(el);
     },500);
    }
    if (seasons) seasonBadge(el);
    else if (el.hasAttribute('data-sp-season')) $(el).removeAttr('data-sp-season').find('.sp-season').remove();
   });
  }
  function enhanceCards() { updateCards(qa(document,'.card')); }
  var dirty = [], cardTimer;
  function enqueue(card) {
   if (!card || card.spQueued) return;
   card.spQueued = true;
   dirty.push(card);
   if (!cardTimer) cardTimer = setTimeout(function () {
    cardTimer = null;
    var batch = dirty;
    dirty = [];
    batch.forEach(function (el) { delete el.spQueued; });
    updateCards(batch);
   },80);
  }
  if (window.MutationObserver) {
   var obs = new MutationObserver(function (changes) {
    changes.forEach(function (change) {
     if (!change.addedNodes.length) return;
     var parent = change.target.closest ? change.target.closest('.card') : $(change.target).closest('.card')[0];
     Array.prototype.forEach.call(change.addedNodes,function (node) {
      if (node.nodeType !== 1) { if (parent) enqueue(parent); return; }
      if (node.classList.contains('sp-season')) return;
      if (parent) enqueue(parent);
      if (node.classList.contains('card')) enqueue(node);
      else if (node.firstElementChild) qa(node,'.card').forEach(enqueue);
     });
    });
   });
   obs.observe(document.body, {childList:true, subtree:true});
   Lampa.Storage.listener.follow('change',function (e) {
    if (e.name === NS+'discover_ratings' && get('hide_seen',false)) enhanceCards();
   });
   setTimeout(enhanceCards,100);
  } else setInterval(enhanceCards,2000);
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
   var pending = $('<small class="sp-muted"> · Загрузка Rezka…</small>').appendTo($(line.render()).find('.items-line__head').first());
   fetchRezka(movie,function (list) {
    pending.remove();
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
    if (e.type !== 'complite' || !e.data || !e.data.movie || !get('rezka_on',true) || !get('card_comments',true)) return;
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
   field:{name:'Оценка CUB в списке рейтингов', description:'Рассчитывать по реакциям, если есть хотя бы 20 голосов'}});
  registerSetting({component:'superplugin', param:{name:'sp_cards_color', type:'trigger', default:true},
   field:{name:'Цветные рейтинги', description:'Красить цифры рейтинга на карточках'},
   onChange:function () { try { enhanceCards(); } catch (e) {} }});
  registerSetting({component:'superplugin', param:{name:'sp_cards_seasons', type:'trigger', default:true},
   field:{name:'Прогресс сезона', description:'S1 ✓ или S1 5/10 на карточках сериалов'},
   onChange:function () { try { enhanceCards(); } catch (e) {} }});
  registerSetting({component:'superplugin', param:{name:'sp_rezka_on', type:'trigger', default:true},
   field:{name:'Показывать комментарии Rezka', description:'Добавлять их в ленту комментариев Lampa'}});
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
  colorSetting('torrent','Цвета торрентов',applyTints); applyTints();
  // Lampa сама отменяет свой десятисекундный таймер при Enter.
  Lampa.Listener.follow('torrent_file',function (e) {
   if (e.type !== 'render' || !get('one_video',true) || !Array.isArray(e.items) || !e.item) return;
   var video = e.items.filter(function (f) { return f && !/\.(srt|vtt|ass|ssa|sub)$/i.test(f.path); });
   var file = e.element;
   if (video.length !== 1 || video[0] !== file || file.folder_name || !/\.(mkv|avi|mp4|mov|m4v|webm|wmv)$/i.test(file.path) ||
       /(?:^|[\s._\\/-])(sample|trailer|preview|extras?|семпл|сэмпл|трейлер)(?:[\s._\\/-]|$)/i.test(file.path)) return;
   setTimeout(function () {
    var item = $(e.item);
    if (item.closest('.torrent-files:visible').length && !item.data('spPlayed') && !item.data('spResume')) item.trigger('hover:enter');
   },0);
   $(e.item).one('hover:enter.spAuto',function () { $(this).data('spPlayed',true); });
  });
  // Штатный Jackett ведёт два параллельных запроса, каждый со своим ключом и тайм-аутом.
  var dual = Lampa.Parser && Lampa.Parser.get && (Lampa.Params.values || {}).parser_use_link;
  if (dual && dual.both) {
   var nativeGet = Lampa.Parser.get;
   Lampa.Parser.get = function (params,ok,fail) {
    if (S.field('parser_use_link') !== 'both' || S.field('parser_torrent_type') !== 'jackett') return nativeGet.apply(this,arguments);
    return nativeGet.call(this,params,function (data) {
     var seen = {};
     if (data && Array.isArray(data.Results)) data.Results = data.Results.filter(function (item) {
      var m = /urn:btih:([a-f0-9]{40}|[a-z2-7]{32})(?:&|$)/i.exec(item.MagnetUri || '');
      var hash = String(m ? m[1] : item.InfoHash || '').toLowerCase();
      var label = +item.source_rank === 1 ? '②' : '①';
      if (/^(?:[a-f0-9]{40}|[a-z2-7]{32})$/.test(hash)) {
       if (seen[hash]) { if (seen[hash].Tracker.indexOf(label)<0) seen[hash].Tracker += ' '+label; return false; }
       seen[hash] = item;
      }
      item.Tracker = (item.Tracker || '')+' '+label;
      return true;
     });
     ok(data);
    },fail);
   };
   registerSetting({component:'superplugin',param:{name:'sp_dual',type:'button'},
    field:{name:'Искать на двух серверах',description:'① и ② — адреса из настроек парсера Lampa'},
    onChange:function () {
     if (!S.field('jackett_url') || !S.field('jackett_url_two') || S.field('parser_torrent_type') !== 'jackett')
      return Lampa.Noty.show('Укажите оба адреса Jackett в настройках парсера Lampa');
     var both = S.field('parser_use_link') === 'both';
     S.set('parser_use_link',both ? 'one' : 'both');
     Lampa.Noty.show(both ? 'Только первый адрес' : 'Оба адреса Jackett');
    }});
  }
  registerSetting({component:'superplugin',param:{name:'sp_one_video',type:'trigger',default:true},
   field:{name:'Сразу запустить видео, если в торренте оно одно',description:'Пропустить выбор файла. Если видео несколько, откроется список.'}});
  registerSetting({component:'superplugin',param:{name:'parse_in_search',type:'trigger',default:false},
   field:{name:'Торренты в общем поиске',description:'Штатный поиск Lampa. Нужен TorrServer или Android.'}});
  function applyParser(id) {
   var P = {no:{url:'',key:''}, lampa_app:{url:'lampa.app',key:''}, viewbox:{url:'jacred.viewbox.dev',key:'viewbox'},
    trs:{url:'trs.my.to:9118',key:''}, jacred_my:{url:'jacred.my.to',key:''}, jacred:{url:'jac.red',key:''},
    jacred_su:{url:'jacred.su',key:''}, jac_red_ru:{url:'jac-red.ru',key:''}}[id];
   if (!P) return;
   set('parser_id', id);
   if (id === 'no') { S.set('parser_use', false); return; }
   S.set('parser_use', true);
   S.set('jackett_key',''); S.set('jackett_url', P.url); S.set('jackett_key', P.key); S.set('parser_torrent_type', 'jackett');
  }
  if (get('parser_pending', false)) { applyParser(get('parser_id', 'jacred')); set('parser_pending', false); }
  else if (!get('parser_id', '') && !S.get('jackett_url', '') && !S.get('jackett_url_two','') && S.field('parser_torrent_type') === 'jackett' && get('parsers_on', true)) applyParser('lampa_app');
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
  var activePreload;
  var origPlay = Lampa.Player.play;
  Lampa.Player.play = function (data) {
   if (activePreload) activePreload();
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
   if (activePreload) activePreload();
   var html = $('<div class="sp-panel" style="font-size:1.15em;line-height:1.55;text-align:center"><strong style="font-size:2.4em" class="js-percent">—</strong>' +
    '<div style="background:rgba(128,128,128,.35);border-radius:1em;overflow:hidden;margin:.7em 0"><div class="js-level" style="height:.5em;width:0;background:#51cd91"></div></div>' +
    '<div class="js-buff">Определяем размер буфера…</div><div class="js-speed">Скорость —</div><div class="sp-muted js-peer">Поиск пиров…</div></div>');
   var request, poll, timer, stopped = false;
   function stop(play) {
    if (stopped) return;
    stopped = true; activePreload = null; clearTimeout(timer);
    if (request) request.abort();
    if (poll) poll.abort();
    Lampa.Modal.close();
    if (play === true) orig.call(Lampa.Player,data);
    else Lampa.Controller.toggle('content');
   }
   function ready() { stop(true); }
   activePreload = stop;
   Lampa.Modal.open({title:'Предзагрузка',size:'medium',align:'center',html:html,
    buttons:[{name:'Отмена',onSelect:function () { stop(); }},{name:'Смотреть',onSelect:ready}],onBack:function () { stop(); }});
   function bytes(n) { return n > 0 ? Lampa.Utils.bytesToSize(n) : '0 Б'; }
   function stat() {
    if (stopped) return;
    poll = $.ajax({url:base+'/cache',type:'POST',contentType:'application/json',timeout:3000,
     data:JSON.stringify({action:'get',hash:link}),
     complete:function () { if (!stopped) timer = setTimeout(stat,1500); },
     success:function (t) {
      if (stopped || !t || !t.Torrent) return;
      var T = t.Torrent, size = +T.preload_size, loaded = Math.max(0,+T.preloaded_bytes || 0);
      var pct = size > 0 ? Math.min(100,Math.floor(loaded*100/size)) : null;
      html.find('.js-percent').text(pct === null ? '—' : pct+'%');
      html.find('.js-level').css('width',(pct || 0)+'%');
      html.find('.js-buff').text('Буфер '+bytes(loaded)+' / '+(size > 0 ? bytes(size) : '—'));
      html.find('.js-peer').text('Пиры '+(T.active_peers || 0)+' / '+(T.total_peers || 0)+' · раздают '+(T.connected_seeders || 0));
      html.find('.js-speed').text('Скорость '+bytes(+T.download_speed)+'/с');
      if (pct === 100) ready();
     }});
   }
   request = $.ajax({url:clear+'&preload',timeout:120000,success:ready,error:function (_,reason) {
    if (stopped) return;
    stop(); Lampa.Noty.show(reason === 'timeout' ? 'Время ожидания истекло' : 'Предзагрузка недоступна');
   }});
   stat();
  }
  if (window.MutationObserver) {
   var tobs = new MutationObserver(function (changes) {
    if (!get('torr_hidebd', false)) return;
    changes.forEach(function (change) {
     if (!change.addedNodes.length) return;
     $(change.target).closest('.torrent-item').add($(change.addedNodes).filter('.torrent-item')).add($(change.addedNodes).find('.torrent-item')).each(function () {
      var el = this;
      if (/Blu[ .-]?Ray|BD[ .-]?Remux|BD[ .-]?Rip|\.iso/i.test(el.textContent || '')) el.remove();
     });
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
   var cur = get('parser_id', '');
   Lampa.Select.show({title:'Каталог парсеров',
    items: PARSERS.map(function (p) { return {title:p.name, id:p.id, selected:p.id === cur}; }),
    onSelect: function (a) { applyParser(a.id); Lampa.Noty.show('Парсер: ' + a.title + '. Перезапусти Lampa'); },
    onBack: function () { Lampa.Controller.toggle('settings_component'); }});
  }
  registerSetting({component:'superplugin', param:{name:'sp_ts_preload', type:'trigger', default:true},
   field:{name:'Предзагрузка TorrServer', description:'Окно с буфером и скоростью перед стартом'}});
  registerSetting({component:'superplugin', param:{name:'sp_torr_color', type:'trigger', default:true},
   field:{name:'Цветные метки раздач', description:'Звук и количество раздающих'},
   onChange: function (v) { $('body').toggleClass('sp-torr-color', !!v); }});
  registerSetting({component:'superplugin', param:{name:'sp_torr_hidebd', type:'trigger', default:false},
   field:{name:'Скрывать диски Blu-ray', description:'Убирает BluRay/BDRemux/BDRip из списка'}});
  registerSetting({component:'superplugin', param:{name:'sp_parsers_btn', type:'button'},
   field:{name:'Каталог парсеров', description:'Для нового подключения — Lampa.app'},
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
 function discoverUrl(type, filters, page, answers) {
  if (answers && answers.query) return Lampa.TMDB.api('search/'+type+'?api_key='+Lampa.TMDB.key()+'&language=ru&include_adult=false&query='+encodeURIComponent(answers.query)+'&page='+page);
  return Lampa.TMDB.api('discover/' + type + '?api_key=' + Lampa.TMDB.key() +
   '&language=' + (S.field('tmdb_lang') || 'ru') + '&' + filters + '&page=' + page);
 }
 function rankMovies(type, results, smart, answers) {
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
   if (answers && answers.query) {
    if (!/^[1-9]\d*$/.test(m.id) || !(m.title || m.name)) return false;
    var words = [m.title,m.original_title,m.original_name,m.name,m.overview].join(' ').toLowerCase().replace(/ё/g,'е').split(/[^a-zа-я0-9]+/);
    if (answers.exclude.some(function (k) { return words.some(function (word) { return word.indexOf(k)===0; }); })) return false;
   }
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
   '<div class="items-line__title">' + (object.type === 'tv' ? 'Сериалы' : 'Фильмы') + (object.answers && object.answers.query ? ' · по описанию' : object.answers ? ' · по вашим ответам' : ' · случайный выбор') + '</div></div>');
   $('<div class="sp-hint">').text('Зажми постер, чтобы оценить '+(object.type === 'tv' ? 'сериал' : 'фильм')+'. Стрелка заменит один вариант, «Ещё варианты» — все.').appendTo(head);
   var foot = $('<div class="sp-foot" aria-hidden="true">');
   var resizeTimer;
   function delayedFit() { clearTimeout(resizeTimer); resizeTimer = setTimeout(fit,350); }
   function fit() {
    if (destroyed) return;
    var nav = $('.navigation-bar:visible').first(), rect = nav.length && nav[0].getBoundingClientRect();
    var space = rect && rect.top>0 ? window.innerHeight-rect.top : 0;
    grid.css('padding-right',rect && rect.top<=0 && rect.left>0 ? (window.innerWidth-rect.left+10)+'px' : '');
    foot.height(Math.max(0,space)+24);
    scroll.height();
    if (lastFocus && scroll.immediate && document.body.contains(lastFocus)) scroll.immediate($(lastFocus),true);
   }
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
   net.silent(discoverUrl(type, object.filters, page, object.answers), function (data) {
    loading = false;
    if (destroyed) return;
    var more = rankMovies(type, data && data.results, !!object.answers,object.answers);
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
    if (future(m)) return early();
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
   var card = item.find('.sp-pcard'), v = coverRating(m);
   card[0].card_data = m;
   item.find('.sp-refresh').attr('aria-label','Заменить вариант — ' + (m.title || m.name || ''));
   card.removeClass('card--loaded').removeAttr('data-sp-season').find('.sp-season').remove();
   card.find('.card__title').text(m.title || m.name || '').attr('title',m.title || m.name || '');
   card.find('.card__age').text(String(m.release_date || m.first_air_date || '').slice(0, 4));
   if (v && !card.find('.card__vote').length) card.find('.card__view').append('<div class="card__vote"></div>');
   card.find('.card__vote').toggleClass('hide', !v).text(v).css('color', get('cards_color', true) ?
    palette(get('tint_home','classic'))[v >= 8 ? 0 : v >= 6 ? 1 : v > 3 ? 2 : 3] : '');
   card.find('.card__quality').remove();
   if ((m.quality || m.release_quality) && !m.original_name && S.field('card_quality'))
    $('<div class="card__quality"><div></div></div>').appendTo(card.find('.card__view')).children().text(qualityLabel(m.quality || m.release_quality));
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
    if (up) return Lampa.Controller.toggle('head');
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
   scroll.append(foot);
   rebuild();
   if (this.activity && this.activity.loader) this.activity.loader(false);
   return this.render();
  };
  this.start = function () {
   $('body').addClass('sp-picker-open');
   $(window).off('resize orientationchange',delayedFit).on('resize orientationchange',delayedFit); setTimeout(fit,0);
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
  this.pause = this.stop = function () { clearTimeout(resizeTimer); $(window).off('resize orientationchange',delayedFit); $('body').removeClass('sp-picker-open'); };
  this.render = function () { return scroll.render(); };
  this.destroy = function () { clearTimeout(resizeTimer); $(window).off('resize orientationchange',delayedFit); if (!destroyed && (Lampa.Activity.active() || {}).component !== 'sp_picker') $('body').removeClass('sp-picker-open'); destroyed = true; if (net.clear) net.clear(); scroll.destroy(); };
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
    items:[{title:'Случайный выбор',v:'rand'}, {title:'Помоги подобрать',v:'quest'}, {title:'Хочу описать словами',v:'text'}],
    onSelect:function (a) { stepType(a.v); },
    onBack: pback});
  }
  function stepType(mode) {
   Lampa.Select.show({title:'Что посмотреть · тип',
    items:[{title:'Фильм', v:'movie'}, {title:'Сериал', v:'tv'}],
    onSelect:function (a) {
     if (mode === 'rand') fetchPool(a.v, [], '', null);
     else if (mode === 'text') textPicker(a.v);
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
  function textPicker(type) {
   Lampa.Input.edit({title:'Например, хочу про Рождество, но без ёлок',value:'',free:true,nosave:true},function (input) {
    var parts = String(input || '').toLowerCase().replace(/ё/g,'е').split(/\s+(?:но\s+)?без\s+/);
    var query = parts.shift().replace(/^(?:хочу|покажи|найди|что-нибудь|кино|фильмы?|сериалы?|про|о|\s)+\s+/,'').replace(/[,.\s]+$/,'').trim();
    if (!query) return stepMode();
    var exclude = parts.join(' ').split(/[\s,]+/).filter(function (word) { return word.length>1; }).map(function (word) {
     return /^ел(ок|к)/.test(word) ? 'елк' : word.replace(/(ами|ями|ов|ей)$/,'');
    });
    fetchPool(type,[],'',{query:query,exclude:exclude});
   });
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
   net.silent(discoverUrl(type, filters, 1, answers), function (first) {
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
     var pool = rankMovies(type, candidates, !!answers,answers);
     if (pool.length < 6 && pages.length && tries++ < 4)
      return net.silent(discoverUrl(type, filters, pages.shift(), answers), show, function () { show(null); }, false);
     if (!pool.length) return stop('Варианты закончились. Измените подбор');
     stop();
     Lampa.Activity.push({url:'',component:'sp_picker',title:'Что посмотреть',pool:pool,
      type:type,filters:filters,pages:pages,answers:answers || null});
    }
    if (!pages.length) return show(null);
    net.silent(discoverUrl(type, filters, pages.shift(), answers), show, function () { show(null); }, false);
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
   setInterval(function () { if (!document.hidden && get('discover_on', true)) { addMenu(); addHead(); } }, 4000);
   if (Lampa.Controller && Lampa.Controller.listener)
    Lampa.Controller.listener.follow('toggle', function (e) {
     if (e && e.name === 'menu') setTimeout(addMenu, 100);
    });
  }
  start();
  registerSetting({component:'superplugin', param:{name:'sp_discover_on', type:'trigger', default:true},
   field:{name:'Показывать подбор', description:'Кубик в шапке и пункт в боковом меню. После изменения перезапустите Lampa'}});
  registerSetting({component:'superplugin', param:{name:'sp_discover_open', type:'button'},
   field:{name:'Открыть подбор', description:'Случайный выбор, подбор по ответам или поиск по описанию'},
   onChange: function () { openPicker('settings_component'); }});
  registerSetting({component:'superplugin',param:{name:'sp_ai_on',type:'trigger',default:true},
   field:{name:'Умный подбор',description:'Учитывать историю, жанры и оценки в режиме «Помоги подобрать»'}});
  registerSetting({component:'superplugin', param:{name:'sp_journal', type:'button'},
   field:{name:'Журнал оценок', description:'Ваши оценки во всех режимах подбора'},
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

  function styleOptions() {
   $('body').toggleClass('sp-no-np',get('hide_np',false) && get('mod_ui_header',true) && get('head_source',true))
    .toggleClass('sp-plain',get('plain_ui',false)).toggleClass('sp-no-shots',get('no_shots',false));
  }
  styleOptions();
  [['hide_np','Убрать NUMParser из бокового меню','При включённой кнопке источника в шапке'],
   ['plain_ui','Убрать новогоднее оформление','После перезапуска'],
   ['no_shots','Отключить Shots','После перезапуска, если расширение загружается позже']].forEach(function (it) {
   registerSetting({component:'superplugin',param:{name:'sp_'+it[0],type:'trigger',default:false},
    field:{name:it[1],description:it[2]},onChange:styleOptions});
  });
  registerSetting({component:'superplugin',param:{name:'sp_sleep',type:'button'},field:{name:'Таймер сна',description:'Поставит встроенный плеер на паузу'},
   onChange:function () { openSleep('settings_component'); }});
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
   field:{name:'Показывать ЛГБТ-контент', description:'Отключает встроенный фильтр после перезапуска'},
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
 var flags = ('hide_np plain_ui no_shots hide_seen history_on one_video normalize nomic head_source head_arrow trailer cards_cub cards_color cards_seasons rezka_on ' +
  'torrents_use lgbt_flag ts_preload parsers_on torr_color torr_hidebd home_base home_stream home_dorama home_ru ' +
  'discover_on ai_on show_all more_hide card_react_click card_headline card_tagline card_chips play_hide card_details card_meta ' +
  'card_rates card_reactions card_buttons card_book card_subscribe card_comments card_descr card_director card_actors card_collection ' +
  'card_recom card_similar card_seasons card_relrow card_tags card_mood card_metadata').split(' ');
 function configValue(k, v) {
  if (k.indexOf('look_')===0) {
   var opt=k.slice(5);
   return typeof v==='string' && Object.prototype.hasOwnProperty.call(lookOptions,opt) && Object.prototype.hasOwnProperty.call(lookOptions[opt][1],v);
  }
  if (k === 'tint_home' || k === 'tint_torrent') return ['classic','soft','dark'].indexOf(v)>=0;
  if (flags.indexOf(k) >= 0 || /^(mod_|head_show_|morebtn_more_)[а-яёa-z0-9_]{1,160}$/i.test(k)) return typeof v === 'boolean';
  if (/^playbtn_(torrent|trailer|source_[a-z0-9]+)$/i.test(k)) return typeof v === 'boolean';
  if (k === 'parser_id') return typeof v === 'string' && /^(no|lampa_app|viewbox|trs|jacred_my|jacred|jacred_su|jac_red_ru)$/.test(v);
  if (k === 'card_hidden' || k === 'head_hidden' || k === 'order' || k === 'button_order' || k === 'card_button_order')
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
  parse_in_search:[true,false],interface_size:['small','normal','bigger'],poster_size:['w200','w300','w500'],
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
    else Lampa.Noty.show('Хранилище Lampa заполнено. Освободите место в разделе «Данные и диагностика» и повторите попытку.');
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
  downloadFile(doc,doc.lampa ? 'superplugin-lampa.json' : 'superplugin.json');
 }
 function downloadFile(doc,name) {
  var file = new Blob([JSON.stringify(doc)], {type:'application/json'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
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
  if (data.param.name) settingsFields[data.param.name.replace(/^sp_/,'')] = data;
 }
 function buildSettings() {
  var api = Lampa.SettingsApi, root = 'superplugin', index = 0;
  function title(id, name) { api.addParam({component:id,param:{type:'title'},field:{name:name}}); }
  function add(id, key) {
   var field = settingsFields[key];
   field.component = id;
   api.addParam(field);
  }
  title(root, 'Суперплагин 4.1');
  add(root, 'wizard');
  var groups = [
   ['appearance','Оформление'],
   ['ui','Меню и управление'],
   ['home','Главная и каталог'],
   ['film','Карточка фильма и сериала'],
   ['picker','Подбор','discover_open discover_on ai_on journal'],
   ['history','История просмотра'],
   ['torrent','Торренты'],
   ['plugins','Расширения','ext_btn check'],
   ['modules','Модули суперплагина',MODULES.map(function (m) { return 'mod_' + m.id; }).join(' ')],
   ['data','Данные и диагностика']
  ];
  var sections = {
   appearance:[['Общий вид','look_style look_motion'],['Панели','look_header look_mobile fluidity look_dice'],['Главная и обложки','look_hero look_corners look_rating look_quality'],['Фильмы и сериалы','look_layout look_background'],['Сброс','look_reset']],
   ui:[['Быстрый доступ','header_open sleep'],['Меню и ввод','order_btn hide_np nomic'],['Внешний вид','plain_ui no_shots normalize']],
   home:[['Подборки','home_base home_ru home_stream home_dorama'],['Обложки','hide_seen cards_seasons cards_color tint_home'],['Фильтры','lgbt_flag']],
   film:[['Вид и оценки','card_vis_btn cardify season_fix cards_cub card_react_click'],['Кнопки','button_order_btn play_btn more_btn trailer'],['Комментарии Rezka','rezka_on rezka_menu rezka_status']],
   history:[['Просмотры','history_list history_on'],['Резервные копии','history_export history_import history_restore']],
   torrent:[['Поиск','torrents_use parsers_btn dual parse_in_search'],['Список раздач','torr_hidebd torr_color tint_torrent'],['Воспроизведение','one_video ts_preload tracks ts_settings']],
   data:[['Поддержка','diagnose github'],['Резервные копии','export export_full import restore'],['Очистка кеша','season_clean mods_clean']]
  };
  groups.forEach(function (group) {
   var rows = (sections[group[0]] || [['',group[2]]]).map(function (section) {
    return {name:section[0],keys:section[1].split(' ').filter(function (k) { return !!settingsFields[k]; })};
   }).filter(function (row) { return row.keys.length; });
   if (!rows.length) return;
   var id = 'sp_section_' + group[0], pos = ++index;
   api.addComponent({component:id,name:group[1],icon:ICON_BOLT});
   // Шаблон остаётся доступен Settings.create, в корне нужна только одна папка.
   if (api.allComponents) delete api.allComponents()[id];
   rows.forEach(function (row) {
    title(id, row.name || group[1]);
    row.keys.forEach(function (key) { add(id, key); });
   });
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
  function toggleExtension(ext) {
   var inst = findInstalled(ext), disable = inst && inst.status;
   var address = inst ? inst.url : ext.url;
   var message = disable ? 'Выключить '+ext.name+' после перезапуска?' :
    'Включить '+ext.name+' после перезапуска? Lampa будет загружать сторонний код с '+address;
   if (ext.id === 'cardify' && !disable && Lampa.Platform && typeof Lampa.Platform.screen === 'function' && !Lampa.Platform.screen('tv'))
    message = 'Сейчас Lampa в мобильном режиме. Cardify меняет карточку только в режиме ТВ. '+message;
   confirmAction(message,disable ? 'Выключить' : 'Включить',function () {
    var result;
    if (disable) {
     var list = pluginsList();
     list.forEach(function (p) { if (p && p.url === address) p.status = 0; });
     result = savePlugins(list,'disabled');
    } else result = ensurePlugin(ext);
    if (result !== 'failed') {
     var answers = get('wizard_answers', {});
     if (Array.isArray(answers[ext.group])) {
      answers[ext.group] = answers[ext.group].filter(function (id) { return id !== ext.id; });
      if (!disable) answers[ext.group].push(ext.id);
      set('wizard_answers',answers);
     }
    }
    Lampa.Noty.show(result === 'failed' ? 'Не удалось сохранить' : 'Перезапустите Lampa');
   });
  }
 function addSettings() {
  integrations.forEach(function (ext) {
   registerSetting({component:'superplugin',param:{name:'sp_'+ext.id,type:'button'},
    field:{name:ext.name,description:ext.descr || 'Включить или выключить после перезапуска Lampa'},
    onChange:function () { toggleExtension(ext); }});
  });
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
   ['season_clean','Очистить кеш значков сезонов','Кеш стороннего расширения seasonBadgeCache. История сохранится',function () { clearSeasonCache(); }],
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
  row('SuperPlugin 4.1', 'Lampa ' + ((Lampa.Manifest || {}).app_version || 'версия неизвестна'));
  var keys = Object.keys(localStorage), used = 0, mods = 0;
  keys.forEach(function (k) {
   var size = 2 * (k.length + (localStorage.getItem(k) || '').length);
   used += size;
   if (/^modss[._:-]/i.test(k)) mods += size;
  });
  row('localStorage', keys.length + ' записей, примерно ' + Math.ceil(used/1024) + ' КБ, из них MODS’s по префиксу ' + Math.ceil(mods/1024) + ' КБ');
  row('Модули', moduleProblems.join(', ') || 'Ошибок запуска нет');
  row('Rezka', get('rezka_on',true) ? rezStatus : 'Выключено');
  var iptv = findInstalled({url:'https://cub.best/plugin/iptv',mirrors:['https://cub.black/plugin/iptv']});
  row('IPTV от CUB',!iptv ? 'Не установлен' : !iptv.status ? 'Отключён' :
   Lampa.Account && Lampa.Account.logged && Lampa.Account.logged() ? 'Включён, вход выполнен' : 'Включён, проверьте вход в CUB');
  var local = S.get('iptv_playlist_custom',[]);
  PLAYLISTS.forEach(function (entry) {
   if (Array.isArray(local) && local.some(function (item) { return item && item.url === entry.url; }))
    probe(entry.name+' · M3U',entry.url,function (s) { return /^\s*#EXTM3U/.test(s) && /#EXTINF/.test(s) && /^https?:\/\//m.test(s); },'text');
  });
  row('Свой кеш сезонов',Object.keys(get('seasons_cache',{}) || {}).length+' из 300');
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
 // История хранится отдельно от настроек. Ссылки плеера никогда не записываются.
 function watchHistory() {
  if (!window.indexedDB || !window.IDBKeyRange || !Lampa.Player || !Lampa.Player.listener || !Lampa.Player.listener.follow) return;
  var updateCard, db, opening = false, queue = [], session, resume, source, lastSave = 0;
  function profile() {
   var permit = (Lampa.Account || {}).Permit || {}, p = permit.profile || (permit.account || {}).profile;
   return String(p && p.id || 0);
  }
  function issue() { Lampa.Noty.show('История недоступна. Проверьте свободное место и доступ к хранилищу.'); }
  function open(fn) {
   if (db) return fn(db);
   queue.push(fn);
   if (opening) return;
   opening = true;
   try {
    var req = indexedDB.open('superplugin_watch',1);
    req.onupgradeneeded = function () {
     req.result.createObjectStore('meta');
     ['views','backup'].forEach(function (name) {
      var table = req.result.createObjectStore(name,{keyPath:'key'});
      table.createIndex('recent',['profile','updated']);
     });
    };
    req.onerror = function () { opening = false; queue = []; issue(); };
    req.onsuccess = function () {
     db = req.result; opening = false;
     db.onversionchange = function () { db.close(); db = null; };
     queue.splice(0).forEach(function (cb) { cb(db); });
    };
   } catch (err) { opening = false; queue = []; issue(); }
  }
  function identity(m) {
   return (m.media_type === 'tv' || m.first_air_date || m.name && !m.title ? 'tv' : 'movie')+':'+m.id;
  }
  function safe(r) {
   if (!r || typeof r.id !== 'string' || typeof r.action !== 'string' || typeof r.hash !== 'string' || typeof r.catalog !== 'string' || !/^(movie|tv):[1-9]\d{0,14}$/.test(r.id) || typeof r.title !== 'string' || r.title.length > 240 ||
       /:\/\/|[\u0000-\u001f]/.test(r.title) || !/^(?:source_[a-z0-9]+|torrent|)$/.test(r.action) || r.action.length > 80 ||
       !/^(?:[a-f0-9]{40}|)$/i.test(r.hash) || !/^(tmdb|cub)$/.test(r.catalog) ||
       !['file','season','episode','time','duration','updated'].every(function (k) {
        return typeof r[k] === 'number' && isFinite(r[k]) && r[k]>=0 && r[k] <= (k === 'updated' ? Date.now()+86400000 : 1e8);
       })) return null;
   return {id:r.id,title:r.title,catalog:r.catalog,action:r.action,hash:r.hash,file:r.file,
    season:r.season,episode:r.episode,time:r.time,duration:r.duration,updated:r.updated};
  }
  function keyed(r,p) { return $.extend({key:p+'|'+r.id,profile:p},r); }
  function save() {
   if (!session || session.profile !== profile() || !get('history_on',true) || !session.time) return;
   session.updated = lastSave = Date.now();
   var item = safe(session), p = session.profile;
   if (item) open(function (conn) {
    var tx = conn.transaction('views','readwrite'); tx.onabort = issue;
    var table = tx.objectStore('views'), record = keyed(item,p);
    table.get(record.key).onsuccess = function (ev) {
     var recent = ev.target.result;
     if (!recent || recent.updated <= item.updated) table.put(record);
    };
    tx.oncomplete = function () { if (!session && updateCard) updateCard(); };
   });
  }
  function episodeContext(r) {
   var context = {};
   if (r.season) context.season = r.season;
   if (r.episode) context.episode = r.episode;
   return context;
  }
  function start(data) {
   save(); session = null;
   if (!get('history_on',true) || !data || data.iptv || data.youtube || data.trailer) return;
   var card = data.card || data.movie || (Lampa.Activity.active() || {}).card;
   if (!card || !card.id || (card.source && !/^(tmdb|cub)$/.test(card.source))) return;
   var id = identity(card), hash = String(data.torrent_hash || ''), action = source && source.id === id && source.profile === profile() && Date.now()-source.at < 3600000 ? source.key : '';
   if (!hash && action === 'trailer') return;
   var pending = resume;
   resume = null;
   var matched = pending && pending.profile === profile() && pending.until>Date.now() && pending.row.id===id;
   if (matched) {
    var r = pending.row;
    if (hash) matched = r.hash && hash.toLowerCase()===r.hash.toLowerCase() && +data.id===r.file;
    else matched = !r.hash && (!r.action || r.action===action) &&
     r.episode === (+data.episode || 0) && r.season === (+data.season || 0);
    if (matched) seek(r,data,true);
   }
   session = {profile:profile(),id:id,title:String(card.title || card.name || '').slice(0,240),catalog:card.source || 'tmdb',
    hash:/^[a-f0-9]{40}$/i.test(hash) ? hash : '',file:hash ? +data.id || 0 : 0,action:hash ? 'torrent' : action,
    season:+data.season || 0,episode:+data.episode || 0,time:0,duration:0,timeline:(data.timeline || {}).hash};
   if (matched) session.resumeAt = r.time;
   lastSave = 0;
  }
  function progress(time,duration) {
   if (!session || !get('history_on',true) || !(time>0) || !(duration>0) || time>duration) return;
   if (session.resumeAt && session.profile === profile()) {
    var pos = session.resumeAt;
    delete session.resumeAt;
    if (time < 5 && pos > time+2 && pos < duration && Lampa.PlayerVideo && typeof Lampa.PlayerVideo.to === 'function') {
     session.time = pos; session.duration = Math.ceil(duration);
     Lampa.PlayerVideo.to(pos);
     return;
    }
   }
   session.time = Math.floor(time); session.duration = Math.ceil(duration);
   if (Date.now()-lastSave>15000) save();
  }
  var player = Lampa.Player.listener, video = (Lampa.PlayerVideo || {}).listener;
  player.follow('start',start);
  player.follow('external',start);
  player.follow('close',save);
  player.follow('destroy',function () { save(); session = null; });
  if (video) {
   video.follow('timeupdate',function (e) { progress(e.current,e.duration); });
   video.follow('pause',save);
   video.follow('ended',function () { if (session) { session.time = session.duration; save(); } });
  }
  if (Lampa.Timeline && Lampa.Timeline.listener) Lampa.Timeline.listener.follow('update',function (e) {
   var d = e.data || {};
   if (session && !session.resumeAt && session.timeline && d.hash === session.timeline && d.road) progress(d.road.time,d.road.duration);
  });
  window.addEventListener('pagehide',save);
  function seek(r,file,started) {
   if (r.duration && r.time < r.duration*.95) {
    if (!file.timeline || typeof file.timeline !== 'object') file.timeline = {};
    file.timeline.time = r.time; file.timeline.duration = r.duration;
    // Продолжение уже выбрано явно. Позицию применяет progress при готовности плеера.
    var direct = started && Lampa.PlayerVideo && typeof Lampa.PlayerVideo.to === 'function' && video;
    file.timeline.percent = direct ? 0 : Math.round(r.time*100/r.duration);
    file.timeline.continued = !!direct;
   }
  }
  Lampa.Listener.follow('torrent_file',function (e) {
   if (e.type === 'list_close' && resume && resume.row.hash) resume = null;
   if (!resume || resume.profile !== profile() || resume.until<Date.now() || e.type !== 'render') return;
   var r = resume.row, file = e.element;
   if (!r.hash || !file || !e.item) return;
   if (String(file.torrent_hash || '').toLowerCase() !== r.hash.toLowerCase() || +file.id !== r.file ||
       (file.card && file.card.id && identity(file.card) !== r.id)) return;
   var request = resume, item = $(e.item), tries = 0;
   item.data('spResume',true);
   function playFile() {
    if (resume !== request || request.profile !== profile() || item.data('spPlayed')) return;
    if (!item.is(':visible')) {
     if (++tries < 20) return setTimeout(playFile,100);
     item.removeData('spResume');
     resume = null;
     Lampa.Noty.show('Выберите файл для продолжения');
     return;
    }
    seek(r,file,false);
    item.trigger('hover:enter',[episodeContext(r)]);
   }
   setTimeout(playFile,0);
  });
  Lampa.Listener.follow('full',function (e) {
   if (e.type !== 'complite' || !e.object || !e.object.activity || !e.data || !e.data.movie || !get('history_on',true)) return;
   setTimeout(function () {
    if ((Lampa.Activity.active() || {}).activity === e.object.activity) attach(e);
   },120);
  });
  // Не открываем модальное окно Torrent.open по устаревшему хешу.
  // У Torserver.files ответ без file_stats может не вызвать ни один callback.
  function resumeTorrent(r,m,activity,btn,fallback) {
   var ts = Lampa.Torserver, p = profile(), done = false, timer;
   if (!ts || !ts.files || !ts.stream || !ts.ip || !ts.ip()) return fallback('TorrServer не настроен');
   var label = btn.find('span').first(), original = label.text();
   label.text('Проверяем файл…');
   function finish(file,reason,files) {
    if (done) return;
    done = true;
    clearTimeout(timer);
    btn.removeData('spCancelCheck');
    label.text(original);
    if (!reason && !file) return;
    if (!document.body.contains(btn[0]) || $('body').hasClass('player--viewing')) return;
    if (p !== profile() || !get('history_on',true) || (Lampa.Activity.active() || {}).activity !== activity) return;
    if (!file) return fallback(reason);
    try {
     var data = {card:m, title:r.title, first_title:r.title,
      id:file.id, path:file.path, torrent_hash:r.hash, season:r.season, episode:r.episode,
      url:ts.stream(file.path,r.hash,file.id)};
     if (!data.url) return fallback('Не удалось получить ссылку на файл');
     if (ts.toPlayUrl) data.url = ts.toPlayUrl(data.url);
     var playlist = [];
     if (ts.parse && ts.clearFileName) {
      try {
       var videos = ts.clearFileName(files.filter(function (f) {
        return f && f.id != null && typeof f.path === 'string' &&
         (+f.id === r.file || /\.(mkv|mp4|avi|mov|webm|m4v|ts|m2ts|wmv)$/i.test(f.path));
       }));
       videos.sort(function (a,b) { return +a.id - +b.id; });
       videos.forEach(function (f) {
        var info = ts.parse({movie:m,files:videos,filename:f.path_human,path:f.path});
        var entry = +f.id === r.file ? data : {card:m,first_title:r.title,id:f.id,path:f.path,
         torrent_hash:r.hash,season:info.season,episode:info.episode,url:ts.stream(f.path,r.hash,f.id)};
        entry.title = String(f.path_human || r.title).replace(/<[^>]*>/g,'');
        if (info.hash && Lampa.Timeline && Lampa.Timeline.view) entry.timeline = Lampa.Timeline.view(info.hash);
        playlist.push($.extend({},entry));
       });
      } catch (ignored) { playlist = []; }
     }
     seek(r,data,false);
     if (playlist.length) data.playlist = playlist;
     resume = {row:r,profile:p,until:Date.now()+180000};
     Lampa.Player.play(data);
     if (playlist.length && Lampa.Player.playlist) Lampa.Player.playlist(playlist);
    } catch (err) {
     resume = null;
     return fallback('Не удалось запустить файл');
    }
   }
   btn.data('spCancelCheck',function () { finish(); });
   timer = setTimeout(function () { finish(null,'TorrServer не вернул файл за 6 секунд'); },6000);
   try {
    ts.files(r.hash,function (response) {
     if (done) return;
     var files = response && response.file_stats;
     var file = Array.isArray(files) && files.filter(function (f) {
      return f && f.id != null && +f.id === r.file && typeof f.path === 'string' && f.path;
     })[0];
     finish(file,'Сохранённого файла больше нет в раздаче',files);
    },function () { finish(null,'Раздача недоступна в TorrServer'); });
   } catch (err) { finish(null,'Не удалось проверить раздачу'); }
  }
  function attach(e) {
   var m = e.data.movie, id = identity(m), p = profile(), body = e.object.activity.render();
   var row = body.find('.full-start-new__buttons').first();
   if (!row.length) return;
   var sourceSelector = '.buttons--container > .full-start__button';
   function remember(key) { source = {id:id,key:key,profile:p,at:Date.now()}; }
   body.off('hover:enter.spwatch').on('hover:enter.spwatch',sourceSelector,function () {
    var key = $(this).data('spSource');
    if (key) remember(key);
   });
   function refresh() {
    open(function (conn) {
     conn.transaction('views').objectStore('views').get(p+'|'+id).onsuccess = function (event) {
      var r = event.target.result;
      row.find('.button--spresume').remove();
      if (!r || !get('history_on',true) || r.profile !== profile() || r.time >= r.duration*.95 || !r.time) return;
      var btn = $('<div class="full-start__button selector button--spresume">').append(ICON_LIST);
      btn.attr('title','Продолжить просмотр');
      $('<span>').text('Продолжить · '+Math.floor(r.time/60)+' мин'+(r.episode ? ' · '+r.season+'×'+r.episode : '')).appendTo(btn);
      btn.on('hover:enter',function () {
       if (profile() !== p || !get('history_on',true)) return;
       var cancel = btn.data('spCancelCheck');
       if (cancel) { cancel(); return Lampa.Noty.show('Проверка отменена'); }
       resume = null;
       function launch(target) {
        if (profile() !== p || (Lampa.Activity.active() || {}).activity !== e.object.activity) return;
        var key = target.data('spSource') || '';
        remember(key);
        var saved = key === 'torrent' || target.hasClass('view--torrent') ? r :
         $.extend({},r,{action:key,hash:'',file:0});
        resume = {row:saved,profile:p,until:Date.now()+90000};
        target.trigger('hover:enter',[episodeContext(r)]);
       }
       function choose(reason) {
        var choices = body.find(sourceSelector).not('.hide,.disabled,[disabled],[aria-disabled=true],.view--trailer').filter(function () {
         return this.style.display !== 'none' && $(this).data('spSource') !== 'trailer';
        });
        var target = choices.filter(function () { return r.action && $(this).data('spSource') === r.action; });
        if (!reason && target.length === 1) return launch(target);
        if (!reason && choices.length === 1) return launch(choices);
        var items = [];
        choices.each(function () {
         var el = $(this);
         items.push({title:esc(el.text().trim() || 'Источник '+(items.length+1)),el:el});
        });
        var play = row.find('.button--play').not('.hide,.disabled').first();
        if (!items.length && play.length) items.push({title:'Смотреть через Lampa',el:play});
        if (!items.length) return Lampa.Noty.show(reason || 'Нет доступных источников');
        function back() { Lampa.Controller.toggle('content'); }
        Lampa.Select.show({title:reason || 'Выберите источник для продолжения',items:items,
         onBack:back,onSelect:function (item) { back(); launch(item.el); }});
       }
       if (r.hash) resumeTorrent(r,m,e.object.activity,btn,choose);
       else choose();
      }).prependTo(row);
      var start = row.closest('.full-start-new'), focus = start.find('.focus').first();
      if (focus.length && Lampa.Controller.enabled().name === 'full_start') {
       Lampa.Controller.collectionSet(start);
       Lampa.Controller.collectionFocus(focus,start,true);
      }
     };
    });
   }
   updateCard = refresh; refresh();
  }
  function read(name,offset,limit,done) {
   var p = profile();
   open(function (conn) {
    var tx = conn.transaction(name), rows = [];
    tx.onabort = issue;
    tx.objectStore(name).index('recent').openCursor(IDBKeyRange.bound([p,0],[p,Number.MAX_VALUE]),'prev').onsuccess = function (e) {
     var c = e.target.result;
     if (profile() !== p) return;
     if (!c || rows.length === limit) return done(rows,!!c);
     if (offset) { c.advance(offset); offset = 0; return; }
     rows.push(safe(c.value)); c.continue();
    };
   });
  }
  function list(offset) {
   read('views',offset,30,function (rows,more) {
    var items = rows.filter(Boolean).map(function (r) {
     return {title:esc(r.title),subtitle:(r.episode ? r.season+'×'+r.episode+' · ' : '')+Math.floor(r.time/60)+' мин · '+new Date(r.updated).toLocaleDateString(),r:r};
    });
    if (offset) items.unshift({title:'Назад',offset:offset-30});
    if (more) items.push({title:'Дальше',offset:offset+30});
    if (!items.length) return Lampa.Noty.show('История пока пуста');
    Lampa.Select.show({title:'История просмотра',items:items,onBack:function () { Lampa.Controller.toggle('settings_component'); },onSelect:function (a) {
     if (!a.r) return list(a.offset);
     var parts = a.r.id.split(':');
     Lampa.Controller.toggle('content'); Lampa.Activity.push({component:'full',url:'',id:+parts[1],method:parts[0],source:a.r.catalog});
    }});
   });
  }
  // Одна транзакция на снимок профиля и слияние. При нехватке места откатывается целиком.
  function merge(rows,restore,p) {
   if (profile() !== p) return;
   open(function (conn) {
    var tx = conn.transaction(['views','backup','meta'],'readwrite'), views = tx.objectStore('views'), backup = tx.objectStore('backup');
    tx.onabort = issue;
    tx.oncomplete = function () { Lampa.Noty.show('История сохранена'); };
    tx.objectStore('meta').put(true,p);
    var range = IDBKeyRange.bound([p,0],[p,Number.MAX_VALUE]);
    backup.index('recent').openCursor(range).onsuccess = function (e) {
     var c = e.target.result;
     if (c) { c.delete(); c.continue(); return; }
     views.index('recent').openCursor(range).onsuccess = function (ev) {
      var old = ev.target.result;
      if (old) { backup.put(old.value); if (restore) old.delete(); old.continue(); return; }
      rows.forEach(function (r) {
       var item = keyed(r,p);
       views.get(item.key).onsuccess = function (result) {
        var existing = result.target.result;
        if (!existing || existing.updated<item.updated) views.put(item);
       };
      });
     };
    };
   });
  }
  function preview(rows,restore) {
   var p = profile(), unique = {};
   if (!Array.isArray(rows) || (!rows.length && !restore) || !rows.every(function (raw) {
    var r = safe(raw);
    if (!r) return false;
    if (!unique[r.id] || unique[r.id].updated<r.updated) unique[r.id] = r;
    return true;
   })) return Lampa.Noty.show('Нет записей или неверный формат истории');
   rows = Object.keys(unique).map(function (id) { return unique[id]; });
   confirmAction((restore ? 'Заменить историю профиля копией' : 'Добавить историю, оставив более новые позиции')+'? Записей — '+rows.length,restore ? 'Восстановить' : 'Объединить',function () { merge(rows,restore,p); });
  }
  registerSetting({component:'superplugin',param:{name:'sp_history_on',type:'trigger',default:true},field:{name:'Запоминать просмотр на устройстве'}});
  function action(key,name,fn) {
   registerSetting({component:'superplugin',param:{name:'sp_history_'+key,type:'button'},field:{name:name},onChange:fn});
  }
  action('list','Недавние просмотры',function () { list(0); });
  action('export','Сохранить историю в файл',function () {
   read('views',0,Infinity,function (rows) {
    if (!rows.length) return Lampa.Noty.show('История пока пуста');
    downloadFile({superpluginHistory:1,rows:rows.filter(Boolean)},'superplugin-history.json');
   });
  });
  action('restore','Вернуться к истории до импорта',function () {
   var p = profile();
   open(function (conn) {
    conn.transaction('meta').objectStore('meta').get(p).onsuccess = function (e) {
     if (!e.target.result || profile() !== p) return Lampa.Noty.show('Копии истории пока нет');
     read('backup',0,Infinity,function (rows) { preview(rows,true); });
    };
   });
  });
  action('import','Добавить историю из файла',function () {
   var input = document.createElement('input'); input.type = 'file'; input.accept = '.json';
   input.onchange = function () {
    var file = input.files[0], reader = new FileReader();
    if (!file) return;
    reader.onload = function () {
     try { var doc = JSON.parse(reader.result); preview(doc.superpluginHistory === 1 && doc.rows,false); }
     catch (e) { Lampa.Noty.show('Не удалось прочитать историю'); }
    };
    reader.onerror = issue; reader.readAsText(file);
   };
   input.click();
  });
 }
 /* Оформление. Выбор стиля задаёт только значения «По стилю». */
 var lookOptions = {
  style:['Стиль интерфейса',{super:'SuperPlugin',classic:'Классический',cinema:'Кинематографический'},'Классический сохраняет заголовок Lampa. Кинематографический добавляет витрину и широкий кадр. Откройте фильм заново после смены стиля.'],
  hero:['Витрина на главной',{auto:'По стилю',off:'Нет',line:'Из первого ряда',smart:'Рекомендации'},'До шести обложек из текущего каталога. Рекомендации учитывают историю и оценки подбора.'],
  background:['Фон фильма и сериала',{auto:'По стилю',native:'Как в Lampa',still:'Широкий кадр',slides:'Слайд-шоу',video:'Трейлер без звука'},'Слайд-шоу использует кадры TMDB. Трейлер загружается с YouTube. Если материала нет, останется кадр.'],
  layout:['Расположение информации',{auto:'По стилю',poster:'Рядом с постером',wide:'На фоне кадра'},'На телефоне информация остаётся под обложкой. Внешняя тема Cardify управляет своей раскладкой.'],
  corners:['Углы обложек',{auto:'По стилю',square:'Прямые',soft:'Скруглённые',round:'Круглее'}],
  rating:['Рейтинг на обложках',{auto:'По стилю',hide:'Скрыть'},'Цвета оценок и значки сезонов настраиваются в разделе «Главная и каталог».'],
  quality:['Качество на обложках',{auto:'По стилю',show:'Показывать',hide:'Скрыть'},'Метка появится, если каталог передал качество.'],
  header:['Фон верхней панели',{auto:'По стилю',plain:'Как в Lampa',clear:'Прозрачный',dark:'Затемнённый'}],
  dice:['Кубик в шапке',{auto:'По стилю',first:'Перед поиском',last:'После остальных кнопок'},'Видимость кубика меняется в разделе «Подбор».'],
  mobile:['Нижняя панель телефона',{auto:'По стилю',native:'Как в Lampa',dock:'С кнопкой подбора'},'Крупные зоны касания. Кнопка подбора доступна, когда включён подбор.'],
  motion:['Движение и нагрузка',{auto:'По стилю',calm:'Без автосмены',smooth:'Плавно',lite:'Лёгкий режим'},'Лёгкий режим отключает фоновые видео, слайд-шоу, таймер витрины и эффекты оформления.']
 };
 function lookValue(key) {
  var values = lookOptions[key][1], fallback = key === 'style' ? 'super' : 'auto';
  var v = get('look_'+key,fallback);
  if (!Object.prototype.hasOwnProperty.call(values,v)) v = fallback;
  if (v !== 'auto') return v;
  var cinema = get('look_style','super') === 'cinema';
  return ({hero:cinema?'smart':'off', background:cinema?'still':'native', layout:cinema?'wide':'poster',
   corners:cinema?'soft':'native',rating:'show',quality:'native',header:cinema?'dark':'plain',
   dice:'last',mobile:cinema?'dock':'native',motion:cinema?'smooth':'calm'})[key];
 }
 function appearance() {
  var C = Lampa.Controller, root = $('body'), timer, work, active, hero, request, queue, playing = false;
  var video, stopVideo;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function motion() {
   return (lookValue('motion')==='smooth' || (get('look_motion','auto')==='auto' && /^(slides|video)$/.test(lookValue('background')))) && !(reduced && reduced.matches) && !(S.field && S.field('light_version'));
  }
  function ready() {
   return active && Lampa.Activity.active() && Lampa.Activity.active().activity===active && !document.hidden && !playing;
  }
  function rotating() {
   return ready() && motion() && /^(content|items_line|full_start)$/.test(C.enabled().name);
  }
  function chrome() {
   var dice = $('.head .sp-head-picker').first(), search = $('.head .open--search').first();
   if (dice.length && search.length && dice.parent()[0]===search.parent()[0]) {
    if (lookValue('dice')==='first') {
     if (search.prev()[0]!==dice[0]) search.before(dice);
    } else if (dice.next('.head__action').length) dice.parent().append(dice);
   }
   var nav = $('.navigation-bar__body').first(), item = nav.find('.sp-dock-picker');
   var dock = lookValue('mobile')==='dock' && !root.hasClass('mobui');
   root.toggleClass('sp-dock',dock);
   if (!dock || !get('mod_discover',true) || !get('discover_on',true) || !discoverModule) item.remove();
   else if (nav.length && !item.length) {
    var button = $('<div class="navigation-bar__item sp-dock-picker" role="button" aria-label="Подбор"><div class="navigation-bar__icon">'+ICON_DICE+'</div><div class="navigation-bar__label">Подбор</div></div>');
    button.on('click',function () { discoverModule.openPicker('content'); });
    var before = nav.children('[data-action="search"]');
    if (before.length) before.first().before(button); else nav.append(button);
   }
  }
  function marks(scope) {
   if (lookValue('quality')!=='show') return;
   scope.find('.card').each(function () {
    var m=this.card_data, q=m && (m.quality || m.release_quality), view=$(this).find('.card__view').first();
    if (q && view.length && !view.find('.card__quality').length)
     $('<div class="card__quality sp-added-quality"><div></div></div>').appendTo(view).children().text(qualityLabel(q));
   });
  }
  function openHero() {
   if (!hero || !hero.current || !ready()) return;
   var event=document.createEvent('Event');
   event.initEvent('hover:enter',true,true);
   hero.current.el.dispatchEvent(event);
  }
  function bindUp() {
   var ctrl = C.enabled(), handler = ctrl.controller;
   if (!hero || ctrl.name!=='items_line' || !handler || handler.spHeroBound) return;
   var up=handler.up;
   if (typeof up!=='function') return;
   handler.spHeroBound=true;
   handler.up=function () {
    if (!hero || !hero.line.find('.card.focus').length || !ready()) return up.apply(this,arguments);

    function down() { C.toggle('items_line'); }
    C.add('sp_billboard',{
     toggle:function () {
      if (!hero) return down();
      C.collectionSet(hero.box);
      C.collectionFocus(hero.go,hero.box);
     },
     left:function () { if (hero) hero.step(-1); },
     right:function () { if (hero) hero.step(1); },
     down:down,back:down,up:function () { up.call(handler); }
    });
    C.toggle('sp_billboard');
   };
  }
  function makeHero(scope) {
   var mode=lookValue('hero');
   if (mode==='off' || hero || root.hasClass('mobui')) return;
   var line=scope.find('.items-line').first(), items=[], known={};
   if (!line.length || !line.find('.card').length) return;
   var smart=mode==='smart';
   (smart ? scope.find('.items-line').slice(0,5) : line).find('.card').each(function () {
    var m=this.card_data;
    if (!m || !m.id || m.adult || m.gender!==undefined || !m.backdrop_path || !(m.title || m.name) || $(this).is('.hide,.sp-seen')) return;
    var type=m.media_type || (m.first_air_date || m.name ? 'tv' : 'movie');
    var key=type+':'+m.id;
    if (known[key] || !/^(tv|movie)$/.test(type)) return;
    known[key]=true;
    items.push({el:this,m:m,type:type});
   });
   if (!items.length) return;
   if (smart) {
    var lists=['movie','tv'].map(function (type) {
     var group=items.filter(function (x) { return x.type===type; });
     return rankMovies(type,group.map(function (x) {return x.m;}),true).map(function (m) {
      return group.filter(function (x) {return x.m===m;})[0];
     });
    });
    items=[];
    for (var j=0;j<6;j++) lists.forEach(function (list) { if (list[j]) items.push(list[j]); });
   }
   items=items.slice(0,6);
   if (!items.length) return;
   var box=$('<div class="sp-hero"><img alt=""><div class="sp-hero-copy"><div class="sp-hero-label"></div><div class="sp-hero-title"></div><div class="sp-hero-meta"></div><div class="sp-hero-go selector" role="button">Подробнее</div></div><div class="sp-hero-nav"><button aria-label="Предыдущий">‹</button><span></span><button aria-label="Следующий">›</button></div></div>');
   var idx=0, go=box.find('.sp-hero-go'), touch=null;
   hero={line:line, box:box,go:go,step:step};
   function step(by) {
    if (!hero || hero.box!==box) return;
    idx=(idx+by+items.length)%items.length;
    var it=items[idx], m=it.m, vote=coverRating(m), year=String(m.release_date || m.first_air_date || '').slice(0,4);
    hero.current=it;
    box.find('img').attr('src',Lampa.Api.img(m.backdrop_path,lookValue('motion')==='lite'?'w780':'w1280'));
    box.find('.sp-hero-label').text(smart ? 'Рекомендуем' : line.find('.items-line__title').first().text() || 'Сейчас смотрят');
    box.find('.sp-hero-title').text(m.title || m.name);
    box.find('.sp-hero-meta').text([vote && '★ '+vote,it.type==='tv'?'Сериал':'Фильм',year].filter(Boolean).join('   ·   '));
    box.find('.sp-hero-nav span').text((idx+1)+' / '+items.length);
   }
   if (items.length<2) box.find('.sp-hero-nav').hide();
   box.find('button').on('click',function (e) {e.stopPropagation();step($(this).index()===0?-1:1);});
   box.on('touchstart',function (e) {touch=e.originalEvent.touches[0];}).on('touchend',function (e) {
    var end=e.originalEvent.changedTouches[0];
    if (touch && Math.abs(end.clientX-touch.clientX)>45 && Math.abs(end.clientY-touch.clientY)<40) {
     e.preventDefault(); step(end.clientX<touch.clientX?1:-1);
    }
    touch=null;
   });
   go.on('hover:enter',openHero);
   box.on('click',function (e) {openHero();});
   line.prepend(box);
   step(0);
   bindUp();
   if (items.length>1 && motion()) timer=setInterval(function () {
    if (rotating() && box[0].getBoundingClientRect().top>=0 && !box.is(':hover')) step(1);
   },9000);
  }
  function backdrop(scope, data) {
   var start=scope.find('.full-start-new').not('.cardify').first(), m=data && data.movie;
   if (!start.length || !m || m.adult || root.hasClass('mobui') || root.hasClass('card--no-cover')) return;
   var mode=lookValue('background'), wide=lookValue('layout')==='wide';
   if (mode==='native' && !wide) return;
   if (mode==='native') {start.addClass('sp-wide');return;}
   var layer=$('<div class="sp-scene" aria-hidden="true"></div>').prependTo(start);
   var paths=[], i=0, next, key;
   function add(path) {
    if (typeof path==='string' && path.charAt(0)==='/' && paths.indexOf(path)<0 && paths.length<7) paths.push(path);
   }
   function collect(list) { if (Array.isArray(list)) list.forEach(function (x) { if (x) add(x.file_path); }); }
   add(m.backdrop_path);
   collect((m.images || {}).backdrops);
   collect((data.images || {}).backdrops);
   function frame() {
    if (!paths.length || next) return;
    var path=paths[i++%paths.length];
    next=$('<img alt="">').one('load',function () {
     if (!layer[0].parentNode) return;
     layer.children('img').remove();
     layer.prepend(this);
     scope.addClass('sp-canvas');
     start.addClass('sp-framed').toggleClass('sp-wide',wide);
     next=null;
    }).one('error',function () {next=null;});
    next.attr('src',Lampa.Api.img(path,lookValue('motion')==='lite'?'w780':'w1280'));
   }
   if (paths.length) frame();
   if (mode==='slides' && motion()) {
    if (paths.length<2 && Lampa.Reguest && Lampa.TMDB && /^\d+$/.test(String(m.id)) && /^(tmdb|cub)$/.test(m.source || Lampa.Activity.active().source || 'tmdb')) {
     request=new Lampa.Reguest();
     request.timeout(7000);
     request.silent(Lampa.TMDB.api((m.first_air_date || Lampa.Activity.active().method==='tv'?'tv/':'movie/')+m.id+'/images?api_key='+Lampa.TMDB.key()+'&include_image_language=null'),function (res) {
      if (!layer[0].parentNode) return;
      collect((res || {}).backdrops);
      if (!i) frame();
     },function () {},false);
    }
    timer=setInterval(function () {
     if (paths.length>1 && rotating() && start[0].getBoundingClientRect().bottom>0) frame();
    },8500);
   }
   if (mode==='video' && motion() && get('trailer',true)) {
    var clips=(data.videos || {}).results || (m.videos || {}).results || [];
    if (Array.isArray(clips)) clips.some(function (v) {
     if (v && v.site==='YouTube' && v.type==='Trailer' && /^[\w-]{11}$/.test(v.key)) key=v.key;
     return !!key;
    });
    if (key) {
     var host='https://www.youtube-nocookie.com', tries=0, started=false;
     function receive(e) {
      if (!video || e.origin!==host || e.source!==video[0].contentWindow) return;
      var msg;
      try {msg=JSON.parse(e.data);} catch (ignore) {return;}
      var state=msg && msg.info && msg.info.playerState;
      if (state===1) {started=true; video.addClass('sp-playing');}
      if (state===0 || (msg && msg.event==='onError')) stopVideo();
     }
     stopVideo=function () {
      clearInterval(timer);
      window.removeEventListener('message',receive);
      if (video) video.remove();
      video=null; stopVideo=null;
     };
     timer=setInterval(function () {
      if (!rotating() || start[0].getBoundingClientRect().bottom<=0) {
       if (video) stopVideo();
       return;
      }
      if (!start.hasClass('sp-framed')) return;
      if (!video) {
       window.addEventListener('message',receive);
       video=$('<iframe tabindex="-1" title="Фоновый трейлер" allow="autoplay" referrerpolicy="strict-origin-when-cross-origin">')
        .attr('src',host+'/embed/'+key+'?enablejsapi=1&autoplay=1&mute=1&controls=0&playsinline=1').appendTo(layer);
      }
      if (!started) {
       if (++tries>14) return stopVideo();
       video[0].contentWindow.postMessage('{"event":"listening","id":1}',host);
      }
     },900);
    }
   }
  }
  function clean() {
   if (stopVideo) stopVideo();
   if (observer) observer.disconnect();
   clearTimeout(work); clearInterval(timer); clearTimeout(queue);
   if (request && request.clear) request.clear();
   request=null;
   if (hero) {hero.box.remove();hero=null;} queue=null;
   if (active && active.spLookScope) {
    var old=active.spLookScope;
    old.removeClass('sp-canvas').find('.sp-scene').remove();
    old.find('.sp-framed,.sp-wide').removeClass('sp-framed sp-wide');
   }
   active=null;
  }
  function refresh() {
   clean();
   chrome();
   var a=Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active();
   if (!a || !a.activity || !a.activity.render) return;
   active=a.activity;
   var scope=$(active.render());
   active.spLookScope=scope;
   if (observer && scope[0] && root.hasClass('sp-fill-quality')) observer.observe(scope[0],{childList:true,subtree:true});
   marks(scope);
   if (a.component==='full') backdrop(scope,active.spLookData);
   if (a.component==='main' && lookValue('hero')!=='off') {
    var tries=0;
    function read() {
     if (active!==a.activity || hero) return;
     makeHero(scope);
     if (!hero && ++tries<15) work=setTimeout(read,450);
    }
    work=setTimeout(read,150);
   }
  }
  function apply() {
   var style=lookValue('style');
   root.attr('data-sp-style',style).attr('data-sp-corners',lookValue('corners')).attr('data-sp-header',lookValue('header'))
    .toggleClass('sp-fill-quality',lookValue('quality')==='show').toggleClass('sp-no-rating',lookValue('rating')==='hide').toggleClass('sp-no-quality',lookValue('quality')==='hide')
    .toggleClass('sp-smooth',!!motion()).toggleClass('sp-lite',lookValue('motion')==='lite');
   $('.sp-added-quality').remove();
   refresh();
  }
  Object.keys(lookOptions).forEach(function (key) {
   var item=lookOptions[key];
   registerSetting({component:'superplugin',param:{name:'sp_look_'+key,type:'select',values:item[1],default:key==='style'?'super':'auto'},
    field:{name:item[0],description:item[2] || ''},onChange:function () {setTimeout(apply,20);}});
  });
  registerSetting({component:'superplugin',param:{name:'sp_look_reset',type:'button'},field:{name:'Вернуть оформление SuperPlugin',description:'Сбросить только параметры этого раздела'},
   onChange:function () {
    confirmAction('Вернуть оформление SuperPlugin?','Вернуть',function () {
     Object.keys(lookOptions).forEach(function (k) {set('look_'+k,k==='style'?'super':'auto');});
     apply(); Lampa.Controller.back();
    });
   }});
  Lampa.Listener.follow('full',function (e) {
   if (e.type!=='complite' || !e.object || !e.object.activity) return;
   e.object.activity.spLookData=e.data;
   if (Lampa.Activity.active().activity===e.object.activity) refresh();
  });
  Lampa.Listener.follow('activity',function (e) {
   if (e.type==='start') refresh();
   if (e.type==='destroy' && e.object && e.object.activity) {
    if (e.object.activity===active) clean();
    delete e.object.activity.spLookData;
    delete e.object.activity.spLookScope;
   }
  });
  if (C.listener) C.listener.follow('toggle',function () {
   bindUp();
   if (video && !rotating()) stopVideo();
  });
  if (Lampa.Player && Lampa.Player.listener) {
   Lampa.Player.listener.follow('start',function () {playing=true;if (video) stopVideo();});
   Lampa.Player.listener.follow('destroy',function () {playing=false;});
  }
  $(document).on('visibilitychange.spLook',function () {if (document.hidden && video) stopVideo();});
  if (window.MutationObserver) {
   var observer=new MutationObserver(function (changes) {
    if (queue || !active || !root.hasClass('sp-fill-quality')) return;
    if (changes.some(function (c) {return c.addedNodes.length && !$(c.target).closest('.card__view').length;}))
     queue=setTimeout(function () {queue=null;if (active) marks(active.spLookScope);},180);
   });
  }
  apply();
  setTimeout(chrome,800);
 }

 function boot() {
  migrate(); injectCss();
  var installed = pluginsList(), renamed = false;
  installed.forEach(function (item) {
   if (item && /^https?:\/\/magikarpus\.github\.io\/superplugin\/superplugin\.js(?:[?#]|$)/i.test(item.url) &&
       (!item.name || item.name === item.url || /^superplugin\.js$/i.test(item.name))) {
    item.name = 'SuperPlugin'; renamed = true;
   }
  });
  if (renamed) savePlugins(installed,'named');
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
  try { watchHistory(); } catch (e) { moduleProblems.push('История просмотра'); }
  try { appearance(); } catch (err) { moduleProblems.push('Оформление'); console.error('[super]', 'appearance', err); }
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
 window.SuperPlugin = {version:'4.1', author:'magikarpus', wizard:function(){ wizard(0); },
  catalog:CATALOG, ensure:ensurePlugin, picker:function(){ if (discoverModule) discoverModule.openPicker('content'); }};
})();
