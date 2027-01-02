'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const paths={
 play:'M6 4L20 12 6 20Z',pause:'M7 5V19M17 5V19',left:'M15 5L8 12 15 19',close:'M5 5L19 19M5 19L19 5',
 home:'M3 11L12 3 21 11V21H15V14H9V21H3Z',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 tv:'M2 4H22V18H2ZM8 21H16',phone:'M6 2H18V22H6ZM11 19H13',
 copy:'M9 8H21V21H9ZM5 16H3V3H15V4',reset:'M4 10A8.5 8.5 0 1 1 5 17M4 4V10H10',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 13 12L12 14M12 17V17.2',
 check:'M4 12L10 18 21 6',search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22',
 gear:'M10 2H14L15 5 18 5 21 9 19 12 21 15 18 19 15 19 14 22H10L9 19 6 19 3 15 5 12 3 9 6 5 9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
all('[data-icon]').forEach(x=>x.insertAdjacentHTML('afterbegin',icon(x.dataset.icon)));
const url=$('.url').textContent, modal=$('dialog'), screenBox=$('#screen');
let phone,notice;
function device(value){
 phone=value==='phone';
 document.body.className=value;
 all('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===value)));
 restore();
}
function restore(){
 clearTimeout(notice);
 $('#copy').innerHTML=icon('copy')+'Скопировать ссылку';
 $('#tip').textContent=phone?'Вставь адрес в Lampa → Настройки → Расширения → Добавить плагин.':'На телевизоре набери адрес пультом в Lampa → Настройки → Расширения → Добавить плагин.';
}
all('[data-device]').forEach(b=>b.onclick=()=>device(b.dataset.device));
device(matchMedia('(max-width:680px), (pointer:coarse) and (max-width:1024px)').matches?'phone':'tv');
function nav(){
 $('nav').classList.toggle('compact',innerWidth<=900);
 let section=['help','guide'].find(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.45)||'home';
 if(scrollY+innerHeight>=document.body.scrollHeight-4)section='help';
 all('nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+section));
}
onresize=nav;onscroll=nav;nav();
$('#copy').onclick=async()=>{
 clearTimeout(notice);
 let ok=false;
 try{await navigator.clipboard.writeText(url);ok=true}catch{
  const range=document.createRange(),selection=getSelection();
  range.selectNodeContents($('.url'));selection.removeAllRanges();selection.addRange(range);
  try{ok=document.execCommand('copy')}catch{}
  if(ok)selection.removeAllRanges();
 }
 if(ok)$('#copy').innerHTML=icon('check')+'Ссылка скопирована';
 $('#tip').textContent=ok?'Теперь в Lampa выбери «Добавить плагин» и вставь адрес. На ТВ его можно набрать пультом.':'Выдели адрес и выбери «Копировать» или набери его вручную в Lampa.';
 notice=setTimeout(restore,7500);
};
const titles=['Установка и мастер','Подбор по настроению','Панорама фильма','Сериалы и история'];
$('#rail').innerHTML=titles.map((t,i)=>'<button class="tile" data-demo="'+i+'"><span style="background-image:url(scene'+i+'.webp)">'+icon('play')+'</span>'+t+'</button>').join('');
let demo,index,steps,playing,timer,choices,manual,draft;
const target=(s,action='advance')=>'<button class="focus" data-action="'+action+'">'+s+'</button>';
const panel=(title,body)=>'<div class="panel"><strong>'+title+'</strong>'+body+'</div>';
const menu=(title,button)=>panel(title,target(button));
function wizard(){
 return catalog.steps.map(([title,items],i)=>[title,'Отметь нужное и выбери «Дальше». '+[
 'Для просмотра нужен источник. Amedia работает только в Android APK от 1.12.5.',
 'NUMParser связан с риском кражи данных. Оставь его выключенным.',
 'Для воспроизведения нужен TorrServer.',
 'Выбери ряды для главного экрана.',
 'Настрой рейтинги, трейлеры и комментарии.',
 'Кубик открывает подбор фильмов и сериалов.',
 'Выбери, какие кнопки оставить.',
 'Для плейлистов нужен IPTV от CUB. Для коллекций войди в CUB.'
 ][i],()=>panel('Шаг '+(i+2)+'/9 · '+title,'<div class="options">'+items.map(([name,,warning],j)=>'<label><input type="checkbox" data-row="'+i+'" data-item="'+j+'" '+(choices[i][j]?'checked':'')+'> '+name+(warning?'<small>'+warning+'</small>':'')+'</label>').join('')+'</div>'+target('Дальше'))]);
}
function install(){
 return [
 ['Открой Lampa','Это тренировка. На сайте ничего не устанавливается. Повторяй действия в самом приложении. Если хочешь посмотреть весь путь, нажми «Автопоказ».',target('Lampa')],
 ['Открой настройки',phone?'Коснись шестерёнки справа внизу.':'Стрелкой вверх перейди на верхнюю панель. Найди шестерёнку и нажми OK или щёлкни мышью.','<div class="dock">'+(phone?icon('left')+icon('home'):'<b>Главная</b>')+icon('search')+target(icon('gear')+'Настройки')+'</div>'],
 ['Найди «Расширения»','Прокрути список настроек вниз и выбери «Расширения».',panel('Настройки','<span>Интерфейс</span><span>Плеер</span><span>TMDB</span>'+target('Расширения')+'<span>Родительский контроль</span>')],
 ['Добавь плагин','В разделе расширений выбери плитку со знаком плюс.',menu('Расширения','＋ Добавить плагин')],
 ['Прочитай предупреждение','При первом добавлении Lampa спросит разрешение. Продолжай, только если доверяешь расширению. Если окна нет, переходи к адресу.',menu('Установка стороннего плагина','Установить плагин')],
 ['Введи адрес и подтверди',(phone?'Удерживай поле и выбери «Вставить».':'Набери адрес пультом или вставь его на компьютере.')+' Подтверди ввод на клавиатуре. '+url,()=>panel('Введите адрес плагина','<input type="url" aria-label="Адрес плагина" autocomplete="off" spellcheck="false"><button data-action="fill">Вставить пример</button>'+target('Готово'))],
 ['Выбери способ настройки','Готовый вариант подключает MODS’s по незащищённому HTTP, BWA RC со скрытым кодом и SURS. Чтобы выбрать самостоятельно, нажми «Настрою сам».',panel('Шаг 1/9 · Как настроить?',target('По умолчанию','default')+'<button data-action="custom">Настрою сам</button>')],
 ...(manual?wizard():[]),
 ['Перезапусти Lampa','Проверь результат подключения. Если мастер не появился, открой «Настройки» → «Суперплагин» → «Мастер настройки».',()=>panel('Результат','<div class="options">'+(manual?choices[0].map((v,j)=>v?catalog.steps[0][1][j][0]:'').filter(Boolean).join(' · ')||'Нет онлайн-источников. Вернись к выбору или используй ранее установленный.':'MODS’s · BWA RC · SURS')+'</div>'+target('Перезагрузить сейчас'))],
 ['Открой фильм','Дождись загрузки главной страницы. Выбери обложку понравившегося фильма.',movie('Вторая орбита','Открыть фильм'),0],
 ['Нажми «Смотреть»','Если появится список, выбери доступный сервис, озвучку и качество. Некоторые сервисы требуют входа или подписки.',movie('Вторая орбита','Смотреть'),0],
 ['Теперь повтори в Lampa','Тренировка окончена. Скопируй ссылку на главной странице или набери её на телевизоре. Начни с «Настройки» → «Расширения».',target('Вернуться к ссылке','exit'),0]
 ];
}
function movie(name,btn,info='2026 · Фантастика · 1 ч 48 мин'){
 return '<div class="movie"><h2>'+name+'</h2>'+info+target(icon('play')+btn)+'</div>';
}
function feature(n){
 if(n===1)return [
 ['Открой подбор','Нажми на кубик в верхней панели или выбери «Подбор» в меню.',menu('Главная','⚄ Подбор')],
 ['Выбери «Помоги подобрать»','Для сюрприза есть «Случайный выбор», а для поиска по словам — «Хочу описать словами».',menu('Что посмотреть','Помоги подобрать')],
 ['Фильм или сериал?','Попробуем найти фильм для семейного вечера.',menu('Что посмотреть · тип','Фильм')],
 ['Сколько времени есть?','Для сериала учитывается длина одной серии.',menu('Сколько времени?','До 1,5 часа')],
 ['Выбери настроение','Подбор отберёт семейные фильмы и мультфильмы.',menu('Настроение?','Доброе и семейное')],
 ['С кем будешь смотреть?','Для детей дополнительно проверь возрастной рейтинг.',menu('С кем смотришь?','С детьми')],
 ['Оцени находку','Это вымышленный пример. «Умный подбор» учитывает жанры, историю и оценки. Их можно изменить в журнале оценок.',movie('Лес огоньков','Нравится','Анимация · 1 ч 21 мин')]
 ];
 if(n===2)return [
 ['Открой «Суперплагин»','В настройках Lampa выбери раздел плагина.',menu('Настройки','Суперплагин')],
 ['Перейди к карточке','Здесь можно менять расположение кнопок и скрывать лишние блоки.',menu('Суперплагин','Карточка фильма и сериала')],
 ['Открой «Вид карточки»','Попробуй встроенную «Панораму».',menu('Карточка фильма и сериала','Вид карточки')],
 ['Выбери «Панорама»','Заново открой фильм или сериал, чтобы увидеть изменения.',menu('Вид карточки','Панорама')],
 ['Больше места для кадра','Название и действия внизу. В соседнем пункте «Фон фильма и сериала» можно выбрать слайд-шоу или трейлер без звука.',movie('За солнцем','Смотреть')]
 ];
 return [
 ['Проверь прогресс сезона','S1 5/10 означает пять просмотренных серий первого сезона. Включается в «Главная и каталог» → «Прогресс сезона».',movie('Ночной рейс','Открыть','Сериал · S1 5/10')],
 ['История просмотра','В настройках Суперплагина открой «История просмотра». Позиции хранятся на устройстве для каждого профиля.',menu('История просмотра','Недавние просмотры')],
 ['Вернись к сериалу','Выбери название. Откроется карточка без автоматического запуска.',menu('Недавние просмотры','Ночной рейс · S1 E6')],
 ['Продолжи с места остановки','Иногда нужно снова выбрать серию или подтвердить позицию. Внешний плеер может не передать время.',movie('Ночной рейс','Продолжить','Сезон 1 · Серия 6 · 18:42')]
 ];
}
function autoplay(on){
 clearTimeout(timer);playing=on;
 $('#auto').innerHTML=icon(on?'pause':'play')+(on?'Пауза':'Автопоказ');
 if(on)timer=setTimeout(()=>move(1,true),Math.max(4200,steps[index][1].length*61));
}
function render(){
 const [title,hint,body,scene]=steps[index];
 $('#video').href=['setup','picker','panorama','series'][demo]+(phone?'-phone.mp4':'-TV.mp4');
 $('#heading').textContent=title;$('#hint').textContent=hint;
 $('#label').textContent='Тренировка · '+(phone?'Телефон':'ПК и ТВ')+' · '+(index+1)+' / '+steps.length;
 $('progress').value=(index+1)/steps.length;
 screenBox.style.backgroundImage='linear-gradient(#0003,#0008),url(scene'+(scene??demo)+'.webp)';
 screenBox.innerHTML=typeof body==='function'?body():body;
 const input=$('[type=url]');
 if(input){input.value=playing&&!draft?url:draft;input.oninput=()=>{draft=input.value;autoplay(false)}}
 $('#prev').disabled=!index;
 const last=index===steps.length-1;
 $('#next').textContent=last?'Готово':'Далее';
 autoplay(playing&&!last);
 modal.scrollTop=0;
 $('#screen .focus').focus({preventScroll:true});
}
function move(delta,automatic=false){
 if(!automatic)autoplay(false);
 if(delta<0&&!index)return;
 const address=$('#screen input[type=url]');
 if(delta>0&&address){
  if(!address.value.trim())draft=address.value=url;
  else if(address.value.trim()!==url){
   autoplay(false);$('#hint').textContent='Проверь адрес или нажми «Вставить пример». '+url;
   address.focus();return;
  }
 }
 if(index+delta===steps.length)return modal.close();
 if(delta>0&&demo===0&&index===6){manual=false;steps=install()}
 index+=delta;render();
}
function start(id){
 demo=id;index=0;manual=false;draft='';
 choices=catalog.steps.map(([,rows])=>rows.map(r=>r[1]));
 steps=demo?feature(id):install();playing=!!demo;
 if(!modal.open)modal.showModal();
 render();
}
all('[data-demo]').forEach(b=>b.onclick=()=>start(+b.dataset.demo));
screenBox.onchange=e=>{
 const x=e.target;
 if(x.type==='checkbox'){choices[x.dataset.row][x.dataset.item]=x.checked;autoplay(false)}
};
screenBox.onclick=e=>{
 const action=e.target.closest('button')?.dataset.action;
 if(!action)return;
 autoplay(false);
 if(action==='exit'){modal.close();$('#copy').focus();return}
 if(action==='custom'){manual=true;steps=install();index++;render();return}
 const input=$('[type=url]');
 if(input){
  if(action==='fill'){draft=input.value=url;$('#screen .focus').focus();return}
  if(input.value.trim()!==url){$('#hint').textContent='Проверь адрес или нажми «Вставить пример». '+url;input.focus();return}
 }
 move(1);
};
$('#auto').onclick=()=>{
 if(!playing&&index===steps.length-1){start(demo);autoplay(true);return}
 autoplay(!playing);if(playing)render();
};
$('#next').onclick=()=>move(1);
$('#prev').onclick=()=>move(-1);
$('#reset').onclick=()=>{start(demo);autoplay(false)};
$('#close').onclick=()=>modal.close();
modal.onclose=()=>autoplay(false);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)autoplay(false)});

const sections={
 'Мастер настройки':[
 ['По умолчанию','Подключает MODS’s, BWA RC и SURS, включает подбор, рейтинги, трейлеры, комментарии, торренты и ряды главной. Amedia добавляется только при подтверждённой версии Android APK 1.12.5 или новее.'],
 ['Настрою сам','Пройди восемь списков после выбора режима. Если Lampa уже настроена, сними отметки с дублирующих источников. В конце проверь результат и перезапусти приложение.'],
 ['Первый запуск','Anti-DMCA добавляется автоматически. Мастер также пробует подключить TMDB Proxy. Для него и коллекций нужен вход в CUB. Расширения загружают сторонний код. У MODS’s соединение не защищено, у BWA RC код скрыт.']
 ],
 'Оформление':[
 ['Стиль интерфейса','Классический оставляет заголовок Lampa, кинематографический показывает широкий кадр. Можно вернуться к стилю SuperPlugin или сбросить оформление.'],
 ['Движение и нагрузка','Отключи автосмену кадров, выбери плавное движение или лёгкий режим без видеофона, слайд-шоу и эффектов для слабого телевизора.'],
 ['Панели','Сделай шапку прозрачной или тёмной. Переставь кубик перед поиском или в конец. На телефоне выбери нижнюю панель с кнопкой подбора.'],
 ['Обложки','Меняй скругление углов, скрывай оценки и управляй меткой качества, если каталог передал её.']
 ],
 'Меню и управление':[
 ['Верхняя панель','Оставь нужные значки, включи переключатель каталога и настрой «Источники в списке». С ним можно убрать NUMParser из бокового меню.'],
 ['Таймер сна','Выбери интервал или введи минуты. Встроенный плеер встанет на паузу. В том же меню можно отменить таймер.'],
 ['Порядок разделов настроек','Перемести любимые папки ближе к началу или верни исходный порядок.'],
 ['Клавиатура без микрофона','Убирает значок микрофона. «Назад» закрывает клавиатуру.'],
 ['Внешний вид','Отключи новогодние эффекты и Shots. «Единый стиль» оформляет окна расширений в стиле Lampa.']
 ],
 'Главная и каталог':[
 ['Подборки','Отдельно включи премьеры и топы, русское кино, стриминги, дорамы и донхуа. Обнови главную.'],
 ['Скрывать просмотренное в каталоге','Убирает из каталога то, что ты отметил в Lampa как «Видел».'],
 ['Прогресс сезона и цветные рейтинги','S1 ✓ означает завершённый сезон, S1 5/10 — пять серий из десяти. Для рейтингов можно выбрать палитру.'],
 ['Показывать ЛГБТ-контент','Отключает встроенный фильтр Lampa.']
 ],
 'Карточка фильма и сериала':[
 ['Вид карточки','Размести сведения рядом с постером, на фоне кадра или внизу большого изображения в режиме «Панорама». Открой карточку заново.'],
 ['Фон фильма и сериала','Оставь фон Lampa или выбери широкий кадр, слайд-шоу из TMDB либо трейлер YouTube без звука. Если материалов нет, останется кадр.'],
 ['Элементы карточки','Покажи или скрой слоган, сведения, описание, оценки, реакции, кнопки, закладки, подписки, комментарии, режиссёра, актёров, коллекцию, сезоны, похожие фильмы, рекомендации и теги.'],
 ['Оценка CUB и реакции','Добавляет оценку CUB, при наличии данных рассчитывает её по реакциям. Включи голосование нажатием на реакции.'],
 ['Порядок кнопок','Сначала открой фильм. Вынеси любимые источники из «Смотреть» и действия из «Ещё», переставь их, скрой лишнее. «Трейлеры в карточке» открывают список трейлеров.'],
 ['Комментарии Rezka','Встроенный модуль добавляет отзывы внешнего сайта к комментариям. «Проверить загрузку» показывает последний результат. «Подключение» меняет зеркало, прокси и cookie. Не пересылай cookie другим людям.'],
 ['Коррекция сезонов','Подключаемое расширение для исправления сезонов. После изменения перезапусти Lampa.']
 ],
 'Подбор':[
 ['Показывать подбор','Включает кубик наверху и пункт в меню. Можно также нажать «Открыть подбор» в настройках.'],
 ['Случайный выбор','Укажи фильм или сериал и сразу получи варианты.'],
 ['Помоги подобрать','Укажи время, настроение и компанию. Для сериала время относится к одной серии. «Сериал на вечер» ищет серии до часа. Каталог не всегда знает длительность.'],
 ['Хочу описать словами','Например, «Рождество без ёлок». В TMDB уйдёт поисковая фраза, исключения проверяются локально по названиям и описаниям. Совпадения могут быть неполными.'],
 ['Умный подбор и журнал оценок','Учитывает историю, жанры и оценки. Отмечай понравившееся, неудачное и просмотренное. В журнале можно пересмотреть оценки или очистить их.']
 ],
 'История просмотра':[
 ['Запоминать просмотр на устройстве','Хранит последнюю позицию фильма или сериала отдельно для каждого профиля на этом устройстве. Внешний плеер может не передать позицию.'],
 ['Недавние просмотры','Открой название и нажми «Продолжить». Для TorrServer плагин ищет сохранённый файл, для онлайн-просмотра — прошлый источник. Иногда нужно ещё раз выбрать серию и озвучку.'],
 ['Перенос истории','Сохрани историю в файл, на другом устройстве выбери «Добавить историю из файла». Проверь изменения перед подтверждением. Есть возврат к истории до импорта.']
 ],
 'Торренты':[
 ['Парсер и TorrServer','Парсер ищет раздачи, TorrServer нужен для воспроизведения. Подключи его в Lampa. В «Каталоге парсеров» выбери поиск. Общий поиск работает на Android или с настроенным TorrServer.'],
 ['Искать на двух серверах','Если Lampa поддерживает два адреса Jackett, укажи их в настройках парсера. Метки ① и ② покажут источник результата. Нажми ещё раз, чтобы оставить первый.'],
 ['Список раздач','Включи цветные метки звука и количества раздающих, подбери палитру. «Скрывать диски Blu-ray» убирает также BDRip и BDRemux.'],
 ['Воспроизведение','Пропусти выбор файла, если видео одно. Для нескольких серий останется список. Предзагрузка показывает буфер и скорость. Можно начать просмотр или отменить запросы.'],
 ['Дополнения','«Выбор дорожек» и «Настройки TorrServer» подключаются отдельно как сторонние расширения.']
 ],
 'Расширения':[
 ['Настройки плагинов','Открывает собственные параметры установленных дополнений. «Проверить плагины» показывает, что установлено и включено.'],
 ['ТВ и коллекции','В ручном мастере выбери IPTV от CUB и локальные списки LoganetTV (все каналы) или NGRCH (русские каналы). Проверь доступность через диагностику. Отдельные каналы могут не работать.']
 ],
 'Модули суперплагина':[
 ['Встроенные переключатели','После изменения перезапусти Lampa. Если мешает одна функция, можно отключить только её группу.'],
 ['Меню','«Порядок настроек», «Шапка» и «Мелочи UI» отвечают за папки, верхнюю панель и небольшие изменения управления.'],
 ['Кино','«Раскладка карточки» меняет расположение, «Карточки» добавляют сведения. Отдельно отключаются «Торренты», «Подборки главной» и «Что посмотреть».']
 ],
 'Данные и диагностика':[
 ['Диагностика','Проверь версии, запуск модулей, доступность TMDB, Rezka, плейлистов и TorrServer, объём данных и наличие копии. Отчёт можно скопировать. «GitHub проекта» ведёт к исходникам.'],
 ['Экспорт настроек','Сохраняет параметры и журнал оценок в JSON. Вариант «с интерфейсом Lampa» добавляет оформление и стандартные настройки. История просмотров переносится отдельно.'],
 ['Импорт и восстановление','Выбери ранее сохранённый файл. Перед мастером, импортом и очисткой журнала создаётся локальная копия. «Восстановить копию» поможет откатить изменения.'],
 ['Очистка кеша','Отдельно удаляются временные данные MODS’s и кеш сторонних значков сезонов. Используй при нехватке места.']
 ],
 'Сторонние расширения и сервисы':[
 ['Где подключать','В «Мастере настройки» выбери «Настрою сам». Первые десять сервисов находятся в онлайн-источниках, NUMParser и SURS — в «Каталог и главная». Хаб не устанавливается мастером. Список ниже описывает каталог 4.3. Условия и доступность могут меняться.'],
 ...catalog.catalog.map(([name,desc,note],i)=>[name,([
 'Выбор озвучки и сезонов, пропуск вступления, уведомления о сериях, ТВ и радио. Часть функций платная.',
 'Объединяет несколько онлайн-источников, включая Rezka и Filmix.',
 null,null,null,'Телеканалы и онлайн-видео.',null,null,null,null,
 'Другой каталог с MyShows и аниме. Есть предупреждение о возможной краже данных. Оставь выключенным.',
 null,null,null,'Плейлисты M3U, программа передач, архив, избранное.',null,'Каталог дополнений и проверка кода.',
 'Исправление сезонов в разделе карточки.','Выбор дорожек для торрентов.','Дополнительные параметры сервера в разделе торрентов.'
 ][i]||desc)+(note&&i!==10?' '+note:'')])
 ]
};
$('#list').innerHTML=Object.entries(sections).map(([name,rows])=>'<details><summary>'+name+'</summary><dl>'+rows.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join('')+'</dl></details>').join('');
nav();

// Пульт перемещает фокус по видимым элементам, в том числе внутри мастера.
document.addEventListener('keydown',e=>{
 const active=document.activeElement;
 if(e.key==='Backspace'&&modal.open&&active.type!=='url'){
  e.preventDefault();if(index)move(-1);else modal.close();return;
 }
 if(e.key==='Enter'&&active.type==='url'){$('#screen .focus').click();return}
 if(e.key==='Enter'&&active.type==='checkbox'){e.preventDefault();active.click();return}
 if(!e.key.startsWith('Arrow'))return;
 const side=['ArrowLeft','ArrowRight'].includes(e.key);
 if(active.type==='url'&&side)return;
 e.preventDefault();
 const items=Array.from((modal.open?modal:document).querySelectorAll('button:enabled,a,summary,input,[tabindex="0"]')).filter(x=>x.getClientRects().length);
 const delta=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
 if(modal.open&&side&&screenBox.contains(active)){move(delta);return}
 const box=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
 const [x,y]=box(active);
 const score=el=>{
  const [a,b]=box(el);
  const ahead=delta*(side?a-x:b-y);
  return ahead>5?ahead+Math.abs(side?b-y:a-x)*2:Infinity;
 };
 const next=items.includes(active)?items.filter(el=>isFinite(score(el))).sort((a,b)=>score(a)-score(b))[0]:$('#copy');
 if(!side&&active.tagName==='SUMMARY'&&active.parentElement.open&&delta===1&&active.parentElement.getBoundingClientRect().bottom>innerHeight){
  window.scrollBy(0,innerHeight*.6);return;
 }
 if(next){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'})}
 else if(!side)window.scrollBy(0,innerHeight*.6*delta);
});
