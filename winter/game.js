const requests=[
 {name:'Студент',title:'1984',author:'Джордж Оруэлл',section:'classic',coat:'#536b8e',hair:'#392d28',line:'Здравствуйте! Мне нужен «1984» Оруэлла. Все обсуждают эту книгу.'},
 {name:'Читательница',title:'Если все кошки в мире исчезнут',author:'Гэнки Кавамура',section:'modern',coat:'#aa6e81',hair:'#a46f45',line:'У вас есть «Если все кошки в мире исчезнут»? Очень хочу прочитать!'},
 {name:'Пенсионер',title:'Мастер и Маргарита',author:'Михаил Булгаков',section:'classic',coat:'#7d8764',hair:'#c9c4b8',line:'Добрый день! Хотелось бы перечитать «Мастера и Маргариту».'},
 {name:'Девушка',title:'Отрезать тень',author:'Катя Качур',section:'new',coat:'#9a6f9c',hair:'#654134',line:'Подскажите, уже появилась новинка Кати Качур «Отрезать тень»?'},
 {name:'Учительница',title:'Грозовой перевал',author:'Эмили Бронте',section:'classic',coat:'#b17c4d',hair:'#866452',line:'Можно взять «Грозовой перевал» Эмили Бронте? После фильма захотелось прочитать роман.'},
 {name:'Молодой читатель',title:'Луна и Плут',author:'Рейчел Гиллиг',section:'new',coat:'#5f8c88',hair:'#54463d',line:'Здравствуйте, ищу свежую книгу «Луна и Плут» Рейчел Гиллиг.'},
 {name:'Посетительница',title:'Бабушка сказала сидеть тихо',author:'Настасья Реньжина',section:'modern',coat:'#a85454',hair:'#503a31',line:'Мне посоветовали «Бабушка сказала сидеть тихо». Можно взять почитать?'},
 {name:'Школьница',title:'Преступление и наказание',author:'Фёдор Достоевский',section:'classic',coat:'#6d91a4',hair:'#ae7849',line:'Мне задали «Преступление и наказание». Поможете найти?'}
];
const quizQuestions=[
 {q:'Он лечит зверей, добирается до Африки и готов прийти на помощь даже тем, кто не умеет говорить. Кто это?',opts:['Доктор Ватсон','Доктор Айболит','Доктор Живаго'],correct:1,explain:'Доктор Айболит — герой сказок Корнея Чуковского.'},
 {q:'Кто из этих писателей действительно был врачом?',opts:['Антон Чехов','Александр Пушкин','Иван Тургенев'],correct:0,explain:'Чехов окончил медицинский факультет и работал врачом.'},
 {q:'У какой книги герой оставляет свой дом, путешествует и учится ценить то, что было рядом?',opts:['«Мёртвые души»','«Маленький принц»','«Капитанская дочка»'],correct:1,explain:'Маленький принц путешествует по планетам и понимает, как дорога ему его роза.'},
 {q:'Автор этого детектива придумал великого сыщика, но сам увлекался спиритизмом. Кто он?',opts:['Агата Кристи','Эдгар По','Артур Конан Дойл'],correct:2,explain:'Конан Дойл создал Шерлока Холмса и позднее активно интересовался спиритизмом.'},
 {q:'Какое произведение начинается с эпиграфа о том, что честь надо беречь смолоду?',opts:['«Капитанская дочка»','«Ревизор»','«Евгений Онегин»'],correct:0,explain:'Эпиграф «Береги честь смолоду» открывает повесть Пушкина «Капитанская дочка».'}
];
const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),panel=$('article'),foot=$('footer'),audio=$('audio')
c.width=2200;c.height=1240;g.scale(2,2)
let room=0,outside=0,x=550,y=400,goal=null,keys={},face=1,muted=false,walk=0,scale,cam,topY,near,ready=false
let state=JSON.parse(localStorage.winter80||'{"served":0,"q":0,"cat":0,"ticket":0}')
const initial={lights:0,photo:0,served:0,q:0,ticket:0,cat:0,found:[],trip:0,order:0,mysteryStage:0,catStage:0,sausage:false,quizScore:state.q,quizIndex:state.q,quizStarted:!!state.q,quizDone:state.q===5}
state={...initial,...state}
let {mysteryStage,catStage,sausage,quizScore,quizIndex,quizStarted,quizDone}=state
function save(){Object.assign(state,{mysteryStage,catStage,sausage,quizScore,quizIndex,quizStarted,quizDone});localStorage.winter80=JSON.stringify(state)}
function updateHUD(){save()}
function askChoice(name,msg,opts,cb){say(name,msg,opts.map((o,i)=>[o,()=>cb(i)]))}

function play(){if(!muted&&audio.paused){audio.volume=.32;audio.play().catch(()=>{})}}
$('#music').onclick=()=>{muted=!muted;muted?audio.pause():play();$('#music').textContent=muted?'♩̸':'♫'}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function hide(){panel.hidden=true;foot.hidden=false}
function say(name,line,options=[['Продолжить',hide]]){
goal=null;keys={};panel.hidden=false;foot.hidden=true;panel.innerHTML='<h2>'+name+'</h2><p>'+line+'</p>'
for(let [label,fn] of options){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{hide();fn();save()};panel.append(b)}
}
function cat(){if(state.cat===2){state.cat=3;say('Гастингс','Мур-р! Гастингс доел угощение и побежал греться в библиотеку.')}else if(state.cat===3)say('Гастингс','Мур-р-р…');else{state.cat=1;say('Ася','Гастингс, ты как тут оказался? На столе в библиотеке остался пакетик корма. Сейчас принесу!')}}
function ticket(){state.ticket=outside?1:2;say('Читательский билет',outside?'На снегу лежит чей-то билет. Отнесу его к стойке в библиотеке.':'Билет в бюро находок. Хозяин уже звонил и скоро его заберёт!')}
function act(a){if(a){goal=null;a.fn();save()}}
addEventListener('keydown',e=>{if(e.repeat)return;play();let k=e.code;if(k==='Escape')return hide();if(!panel.hidden){if(['Space','Enter','KeyE'].includes(k)&&panel.querySelectorAll('button').length===1){e.preventDefault();hide()}return}
if(['Space','Enter','KeyE'].includes(k)){e.preventDefault();act(near)}else if(k==='KeyJ')journal();else{keys[k]=true;goal=null}})
onkeyup=e=>delete keys[e.code];onblur=()=>keys={}
let sprites=['hall.png','street.png','people.png','corridor.png','kids.png','events.png','staff.png','walk.png','visitors.png','readers.png'].map(src=>{let i=new Image;i.src=src;return i})
let stride=0; let objs=[],hover,mouse,prev=0
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function hit(m){if(outside&&Math.abs(m.x-231)<72&&m.y>=255&&m.y<=351)return objs.find(a=>a.fn===hours);let direct=objs.find(a=>Math.hypot(a.x-m.x,a.y-a.h-18-m.y)<21);if(direct)return direct;if(room===3){let a=objs.find(a=>a.fn===tree&&Math.abs(m.x-treeX)<72&&m.y>treeY-218&&m.y<treeY||a.fn===photo&&Math.abs(m.x-boothX)<84&&m.y>boothY-150&&m.y<boothY);if(a)return a}return objs.find(a=>Math.hypot(a.x-m.x,a.y-a.h-17-m.y)<30||(a===hover||a===near||[tree,photo].includes(a.fn)||'↑↓↗↖'.includes(a.symbol))&&Math.abs(m.x-a.x)<67&&Math.abs(m.y-a.y+a.h+51)<13||Math.abs(m.x-a.x)<30&&m.y<a.y+13&&m.y>a.y-a.h-10)}
function point(e){let r=c.getBoundingClientRect();return{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale}}
c.onpointermove=e=>mouse=point(e);c.onpointerleave=()=>mouse=null
c.onpointerdown=e=>{play();if(!panel.hidden)return; mouse=null;let m=point(e),a=hit(m);goal=a?{...a}:clamp(m.x,m.y)}
function ellipse(X,Y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(X,Y,w,h,0,0,7);g.fill()}
function drawPerson({x:X,y:Y,id,h},t){
let [l,r]=[[120,530],[585,1045],[1130,1580],[1670,2080]][id>=4?0:id],w=h*(r-l)/724
ellipse(X,Y,22,7,'#30162666')
if(!id){g.strokeStyle='#ffe590';g.lineWidth=1.6;ellipse(X,Y,29,10,'#ffc03d40');g.stroke()}
g.save();g.translate(X,Y);g.scale(id===0?face:id===2?-1:1,1)
if(id>=4||(!id&&walk)){
let index=id>=4?id:Math.floor(stride/17)%4
let [sheet,sx,sy,sw,sh]=frames[index],height=h+(walk&&!id?Math.sin(stride*Math.PI/17)*1.8:Math.sin(t*2+id))
let width=height*sw/sh,offset=id===0?[0,-2,0,-2][index]:0
g.drawImage(sprites[sheet],sx,sy,sw,sh,offset-width/2,-height,width,height)
g.restore();return
}

g.drawImage(sprites[2],l,0,r-l,724,-w/2,-h,w,h+Math.sin(3*t+id)*1.3);g.restore()
}
function pin(a,t){if(a.fn===hours)return;
let selected=a===hover||near===a
g.save();g.translate(a.x,a.y-a.h-18+3*Math.sin(3*t+a.x));g.rotate(Math.PI/4);g.shadowColor='#54250c';g.shadowBlur=12;g.fillStyle=selected?'#ffd683':'#172737';g.strokeStyle='#ffdf90';g.lineWidth=1.6;g.fillRect(-11,-11,22,22);g.strokeRect(-11,-11,22,22);g.rotate(-Math.PI/4);g.fillStyle=selected?'#172737':'#ffe2a1';g.font='bold 18px Georgia';g.textAlign='center';g.fillText(a.symbol,0,6);g.restore()
if(a.label==='Ёлка'||a.label==='Фотозона'||a.label==='Остановка'||a.symbol==='↗'||a.symbol==='↓'||a.symbol==='↖'||a.symbol==='↑'||a===hover||a===near){
g.save();g.font='bold 13px Georgia';g.textAlign='center';let w=g.measureText(a.label).width+20,Y=a.y-a.h-62
g.fillStyle='#132335ed';g.strokeStyle='#f5c577';g.beginPath();g.roundRect(a.x-w/2,Y,w,23,9);g.fill();g.stroke();g.fillStyle='#ffe6ac';g.fillText(a.label,a.x,Y+16);g.restore()}
}
function frame(ms){
let t=ms/1000,dt=Math.min(.05,t-prev);prev=t;objs=[]
let add=(x,y,label,symbol,fn,id=-1,h=0)=>objs.push({x,y,label,symbol,fn,id,h})
populate(add,t)
if(panel.hidden){
let dx=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),dy=(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
if(goal){dx=goal.x-x;dy=goal.y-y;if(Math.hypot(dx,dy)<(goal.fn?48:6)){let a=goal;goal=null;dx=dy=0;if(a.fn){act(a);return requestAnimationFrame(frame)}}}
let d=Math.hypot(dx,dy);let X0=x,Y0=y;if(d){if(Math.abs(dx)>1e-3)face=Math.sign(dx);({x,y}=clamp(x+dx/d*dt*190,y+dy/d*dt*190))}
walk=Math.hypot(x-X0,y-Y0);stride+=walk
}else walk=0
scale=Math.min(Math.max(innerWidth/1100,innerHeight/620),innerWidth/(room===3?1080:670),innerHeight/515)
cam=Math.max(Math.min(0,innerWidth-1100*scale),Math.min(0,innerWidth/2-x*scale))
if(innerWidth>1100*scale)cam=(innerWidth-1100*scale)/2
topY=(innerHeight-620*scale)/2
Object.assign(c.style,{width:1100*scale+'px',height:620*scale+'px',left:cam+'px',top:topY+'px'})
hover=mouse&&hit(mouse);near=objs.filter(a=>dist(a,{x,y})<78).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
g.drawImage(sprites[room],0,0,1100,620)
if(outside){signboard();g.save();g.translate(994,232);g.rotate(-.08);g.fillStyle='#131922';g.fillRect(-14,-7,28,13);g.fillStyle='#ffb349';g.font='bold 11px monospace';g.textAlign='center';g.fillText(['214','257','664','674','702','776'][Math.floor(t/15)%6],0,3);g.restore()}
for(let a of objs)if(a.label==='Забытая книга'||a.label==='Роман Жюля Верна'){g.save();g.translate(a.x,a.y+5);g.rotate(-.36);g.scale(1,.72);g.shadowColor='#200e17';g.shadowBlur=8;g.fillStyle='#521f2d';g.fillRect(-14,-8,28,21);g.shadowBlur=0;g.fillStyle='#ffebbf';g.fillRect(-12,7,25,4);g.fillStyle= a.x<400?'#25636a':'#912f34';g.fillRect(-14,-12,28,20);g.strokeStyle='#ffda84';g.strokeRect(-9,-9,20,14);g.fillStyle='#ffda84';g.fillRect(-5,-4,12,2);g.restore()}
if(goal)ellipse(goal.x,goal.y,12,5,'#ffec9bc0')
;[...objs.filter(a=>a.id>=0),{x,y,id:0,h:110}].sort((a,b)=>a.y-b.y).forEach(a=>drawPerson(a,t))
if(room===3)garland(t)
if(outside)for(let i=0;i<230;i++)ellipse((i*227+14*Math.sin(i+t))%1100,(i*151+t*30*(1+i%3))%620,1+i%2,1+i%2,'#ffffffaa')
objs.forEach(a=>pin(a,t))
let hint=hover?'✦　'+hover.label:near?'<b>E</b>　'+near.label:innerWidth<780?'Коснись пола или золотой метки':'<b>WASD</b>　Ходить　　 <b>E</b>　Действие　　 <b>Клик</b>　Подойти'
if(!hover&&!near&&state.order)hint=(state.order===1?'Найти · '+sections[requests[state.served].section][2]:'Выдать · '+requests[state.served].title)
if(foot.innerHTML!==hint)foot.innerHTML=hint;requestAnimationFrame(frame)
}
let decoded=0
Promise.all(sprites.map(i=>i.decode().then(()=>{foot.textContent='Загружаем библиотеку · '+(++decoded)+' из '+sprites.length}))).then(()=>requestAnimationFrame(frame)).catch(()=>foot.textContent='Не удалось загрузить рисунки. Обнови страницу.')
function clamp(X,Y){
if(room===3){
let bound=Math.max(262,treeY-0.95*Math.abs(X-treeX),boothY-0.95*Math.abs(X-boothX))
return {x:Math.max(115,Math.min(985,X)),y:Math.max(bound,Math.min(Y,515-Math.abs(X-550)*.37))}}
X=Math.min(895,Math.max(205,X))
let d=Math.abs(X-550)
return {x:X,y:Math.max(outside?266+Math.abs(X-430)*.154:199+d*.39,Math.min(Y,outside?545-d*.25:523-d*.34))}
}
function mysteryAction(){
 if(mysteryStage===4){say('Читательница','Спасибо! Теперь запомнила: «Дети капитана Гранта».');return;}
 if(mysteryStage===3){mysteryStage=4;updateHUD();say('Читательница','Вот она! Жюль Верн, «Дети капитана Гранта»! Спасибо, Ася, вы волшебница.');return;}
 if(mysteryStage===2){say('Читательница','Да, это она! Посмотрите на полке приключений в детском зале.');return;}
 if(mysteryStage===0){askChoice('Читательница','Помоги найти книгу. Синяя обложка, путешествие, какое-то письмо… Автор вылетел из головы. Что спросить?', ['Герои были детьми?','Сколько стоила книга?','Какой шрифт на обложке?'],i=>{if(i===0){mysteryStage=1;clueTwo();}else say('Читательница','Не помню. Может, спросите про самих героев?');});return;}
 clueTwo();
}
function clueTwo(){askChoice('Читательница','Да! Двое детей ищут пропавшего отца. В бутылке нашли послание, а поиски идут почти через весь мир. Как называется роман?', ['«Дети капитана Гранта»','«Остров сокровищ»','«Робинзон Крузо»'],i=>{if(i===0){mysteryStage=2;updateHUD();say('Ася','Должно быть, это «Дети капитана Гранта» Жюля Верна. Найду на полке приключений в детском зале.');}else say('Читательница','Нет, кажется, в той книге как раз дети ищут своего отца. Попробуем ещё раз?');});}
function mysteryBook(){mysteryStage=3;updateHUD();say('Ася','Вот и «Дети капитана Гранта»! Отнесу читательнице в коридор.');}
function catAction(){
 if(catStage===3){say('Гастингс','Мур-р. Докторская колбаса была защищена успешно.');return;}
 if(catStage===0){catStage=1;updateHUD();say('Ася','Гастингс?! Он спрятался за стеллажом… и убежал в зал мероприятий.');return;}
 if(catStage===2&&!sausage)return say('Ася','Он под столом. Возьму колбасу на кухне слева.')
 if(catStage===1){catStage=2;updateHUD();say('Ася','Гастингс опять ускользнул в служебную комнату. Нужно найти что-нибудь вкусное. Кажется, на кухне есть колбаса.');return;}
 catStage=3;sausage=false;updateHUD();say('Гастингс','Мяу! Докторская? Я как раз защитил докторскую. Осталось только защитить бутерброд.');}
function sausageAction(){if(catStage===3||sausage)return;sausage=true;updateHUD();say('Ася','Взяла маленький кусочек колбасы. Гастингс точно не устоит!');}
function quizAction(){if(quizDone){askChoice('Ведущий','Твой результат: '+quizScore+' из '+quizQuestions.length+'. Сыграем ещё раз?', ['Повторить квиз','Пока нет'],i=>{if(i===0){quizDone=false;quizIndex=0;quizScore=0;quizStarted=true;quizAsk();}else say('Ведущий','До новых встреч!');});return;}if(!quizStarted){quizStarted=true;quizIndex=0;quizScore=0;updateHUD();say('Ведущий','Добро пожаловать на литературный квиз! Пять вопросов, по одному баллу. Подойди ко мне ещё раз, когда будешь готова.');return;}quizAsk();}
function quizAsk(){const q=quizQuestions[quizIndex];askChoice('Литературный квиз · '+(quizIndex+1)+'/5',q.q,q.opts,i=>{const good=i===q.correct;if(good)quizScore++;quizIndex++;if(quizIndex===quizQuestions.length){quizDone=true;updateHUD();say('Ведущий',(good?'Верно! ':'Не совсем. ')+q.explain+' Итог: '+quizScore+'/5. '+(quizScore===5?'Блестяще!':'Спасибо за игру!'));}else{updateHUD();say('Ведущий',(good?'Верно! ':'Не совсем. ')+q.explain+' Подойди ко мне для следующего вопроса.');}});}
function finishedQuests(){return Number(mysteryStage===4)+Number(catStage===3)+Number(quizDone)+Number(state.lights===3)+Number(state.photo===3);}
const rooms=['Основной зал','Челябинская улица','','Коридор','Детский зал','Зал мероприятий','Служебная комната']
const sections={classic:[236,335,'Классика'],modern:[407,267,'Популярная проза'],new:[687,270,'Новинки']}
const books=['Маленький принц','Приключения Шерлока Холмса','Муми-тролли']
function change(n){
mouse=near=goal=null;keys={};let old=room;room=n;outside=n===1
x=outside?410:550;y=outside?329:n===0&&old===3?294:422
$('#place').textContent=rooms[n]
if(n===0&&old===1&&state.trip===1){state.trip=2;say('Ася','Как хорошо дома, среди книг! '+(state.found.length===3?'Все потерянные книги уже на месте.':'Надо проверить, не осталось ли забытых книг.'))}
}
function journal(){
let s=state,a=requests[s.served],line=(ok,v)=>(ok?'✓ ':'◇ ')+v
say('Зимняя смена · '+finishedQuests()+'/5',[
line(s.lights===3,['Коридор · осмотри ёлку','Детский зал · узнай порядок цветов','Коридор · настрой гирлянду','Огни на ёлке'][s.lights]),
line(s.photo===3,['Коридор · загляни в фотозону','Служебная · найди плёнку','Фотозона · сделай снимок','Зимняя открытка'][s.photo]),
line(mysteryStage===4,['Коридор · поговори с читательницей','Коридор · разгадай описание','Детский зал · найди роман Жюля Верна','Коридор · отдай роман читательнице','Книга по описанию'][mysteryStage]),
line(catStage===3,['Детский зал · разыщи Гастингса','Зал мероприятий · догони Гастингса',sausage?'Служебная · угости Гастингса':'Служебная · найди колбасу','Гастингс и докторская'][catStage]),
line(quizDone,'Зал мероприятий · квиз '+quizIndex+'/5, баллов '+quizScore),
'<b>Дела библиотеки</b>',
line(s.served===8,'Читатели · '+s.served+'/8 '+(s.order?' · '+(s.order===1?sections[a.section][2]:'Выдай книгу')+' «'+a.title+'»':'')),
line(s.found.length===3,'Основной зал · забытые книги '+s.found.length+'/3'),
line(s.trip===2,['Осмотри остановку','Вернись с остановки','Прогулка к остановке'][s.trip]),
line(s.ticket===2,['Найди читательский билет на улице','Отнеси билет к стойке в зале','Билет возвращён'][s.ticket]),
line(s.cat===3,[catStage===3?'Найди кота на улице':'Прогулка с котом · после докторской','Возьми корм в основном зале','Принеси корм на улицу','Кот вернулся с прогулки'][s.cat])
].join('<br>'),[['К игре',hide],['Новая смена',()=>say('Начать сначала?','Прогресс этой смены будет сброшен.',[['Отмена',hide],['Начать',()=>{state={...initial,found:[]};mysteryStage=catStage=quizIndex=quizScore=0;quizDone=quizStarted=sausage=false;state.quizScore=state.quizIndex=0;change(0)}]])]])
}
function reader(){let a=requests[state.served]
if(state.order===2){state.order=0;state.served++;return say(a.name,'Спасибо, Ася! Именно «'+a.title+'». До свидания!')}
state.order=1;say(a.name,a.line+'<br><br>Отдел «'+sections[a.section][2]+'».')}
function take(){let a=requests[state.served];state.order=2;say('Ася','«'+a.title+'» — '+a.author+'. Теперь отнесу книгу читателю.')}
function findBook(i){state.found.push(i);say('Ася','Нашла «'+books[i]+'»! '+(state.found.length===3?'Все три книги на месте.':'Осталось найти ещё '+(3-state.found.length)+'.'))}
function populate(add,t){
let door=(X,Y,n,arrow='↑')=>add(X,Y,rooms[n],arrow,()=>change(n))
if(room===0){
door(577,225,3);door(533,513,1,'↓')
if(state.served%2===0&&state.served!==6)add(735,384,'У окна','…',()=>say('Нина','Я зашла на пять минут, а уже дочитала до середины. Можно посидеть ещё немного?'),10,98)
else if(state.served%2)add(355,383,'У стеллажа','…',()=>say('Илья','Пока жду друга, выбираю книгу для зимних каникул. Что-нибудь с путешествиями.'),4,104)
if(state.served<8){
let girl=state.served%2
add(girl?733:355,382,state.order===2?'Выдать книгу':'Читатель','!',reader,[4,5,1,7,8,9,10,11][state.served],state.served===7?89:107)
if(state.order===1){let [X,Y,title]=sections[requests[state.served].section];add(X,Y,title,'✦',take)}
}
;[[300,410],[505,360],[805,412]].forEach(([X,Y],i)=>{if(!state.found.includes(i))add(X,Y,'Забытая книга','✦',()=>findBook(i))})
if(state.cat===1)add(220,390,'Взять корм','✦',()=>{state.cat=2;say('Ася','Вот и корм! Скорее на остановку.')})
add(851,335,state.ticket===1?'Вернуть билет':'Стойка выдачи',state.ticket===1?'!':'i',state.ticket===1?ticket:()=>say('Коллега',state.found.length===3?'Спасибо! Все книги на месте.':'Собери, пожалуйста, три забытые книги в основном зале.'))
}
if(room===1){
door(355,280,0,'↖');add(231,342,'Режим работы','i',hours)
add(803,337,'Остановка','i',()=>{state.trip=Math.max(1,state.trip);say('Остановка «Библиотека»','Автобусы 214, 257, 664, 674, 702 и 776. Пора возвращаться в тепло.')})
add(486,383,'Прохожий','…',()=>say('Прохожий','Добрый день! В библиотеке сегодня тепло? Скоро зайду за книгой.'),1,106)
if(state.cat!==3&&(catStage===3||state.cat>0))add(692,421,'Гастингс','!',cat,3,72)
if(!state.ticket)add(575,490,'Поднять билет','✦',ticket)
}
if(room===3){
door(123,295,4,'↖');door(550,260,5);door(990,295,6,'↗');door(550,509,0,'↓')
add(treeX,treeY,'Ёлка','✧',tree)
add(boothX,boothY,'Фотозона','◉',photo)
add(259,394,mysteryStage===3?'Отдать роман':'Читательница',mysteryStage===4?'♥':'!',mysteryAction,2,103)
}
if(room===4)add(435,402,'Юная читательница','…',()=>say('Маша','Если бы у меня был свой кит, я бы читала ему вслух «Конька-Горбунка». Интересно, он бы узнал своего родственника?'),11,87)
if(room===5)add(330,367,'Участник квиза','…',()=>say('Миша','У меня своя стратегия. Если в вопросе есть врач и писатель, первым делом вспоминаю Чехова.'),9,105)
if(room===6)add(525,315,'Коллега','…',()=>say('Вера Павловна',state.photo===1?'Плёнка на столе справа от окна, посмотри за формулярами.':'Я ещё помню, как мы подписывали каждую открытку от руки. Одну даже прислали обратно с благодарностью!'),8,102)
if(room===4&&state.lights===1)add(582,332,'Бумажная цепочка','✧',chain)
if(room===6&&state.photo===1)add(778,340,'Фотоплёнка','✦',film)
if(room>=4)door(550,509,3,'↓')
if(room===4&&mysteryStage===2)add(310,298,'Роман Жюля Верна','✦',mysteryBook)
if(room===5)add(548,304,'Литературный квиз','?',quizAction,6,109)
if(room===6&&!sausage&&catStage===2)add(255,340,'Докторская','✦',sausageAction)
if((catStage!==3||state.cat===3)&&room===[4,5,6,6][catStage])add(721,397,sausage?'Угостить кота':'Гастингс',catStage===3?'♥':'!',catAction,3,76)
}
function chain(){
state.lights=2
say('Бумажная цепочка','На каждом колечке нарисован свой огонёк. Сначала рубин, за ним изумруд, последним — сапфир. Попробую повторить этот узор на ёлке.')
}
function tree(){
if(state.lights===3)return say('Огни на ёлке','Гирлянда переливается тремя цветами. На нижней ветке блестит крошечная книжка.')
if(state.lights<2){state.lights=1;return say('Огни на ёлке','У гирлянды сбилась праздничная программа. Ребята из детского зала сделали бумажную цепочку с подсказкой. Найду её под китом.')}
colors([])
}
function colors(seq){
let names=['Красный','Зелёный','Синий']
if(seq.length===3){
if(seq.join('')==='012'){state.lights=3;return say('Огни на ёлке','Получилось! От нижних веток до самой звезды побежали разноцветные огоньки.')}
return say('Огни на ёлке','Лампочки мигнули и погасли. Вспомни порядок камней.',[['Ещё раз',()=>colors([])],['Позже',hide]])}
say('Огни на ёлке','Рубин, изумруд, сапфир. Выбери цвета по порядку.<br><b>'+seq.map(i=>names[i]).join(' → ')+'</b>',names.map((n,i)=>[n,()=>colors([...seq,i])]).concat([['Позже',hide]]))
}
function film(){state.photo=2;say('Служебная комната','За стопкой формуляров нашлась последняя кассета. Теперь можно вернуться в фотозону в коридоре.')}
function photo(){
if(state.photo<2){state.photo=1;return say('Зимняя открытка','В фотоаппарате закончилась плёнка. В служебной комнате справа от окна лежала запасная кассета.')}
say('Зимняя открытка','Кого позовём в кадр?', [['Только Ася',()=>snapshot(false)],['С Гастингсом',()=>snapshot(true)],['Позже',hide]])
}
function snapshot(withCat){
const card=document.createElement('canvas');card.width=1080;card.height=1080
const p=card.getContext('2d'),bg=sprites[3]
p.fillStyle='#fff1d1';p.fillRect(0,0,1080,1080)
p.drawImage(bg,(boothX-162)*bg.width/1100,(boothY-230)*bg.height/620,324*bg.width/1100,275*bg.height/620,30,30,1020,866)
p.shadowColor='#23152488';p.shadowBlur=17;p.shadowOffsetY=8
p.drawImage(sprites[2],120,0,410,724,withCat?274:389,338,300,530)
if(withCat)p.drawImage(sprites[2],1670,0,410,724,564,450,242,427)
p.shadowBlur=p.shadowOffsetY=0;p.fillStyle='#772c26';p.textAlign='center';p.font='italic 62px Georgia';p.fillText('С Новым годом!',540,980)
p.font='29px Georgia';p.fillText('Библиотека №80   ✦   Ивановское',540,1037)
state.photo=3
say('Зимняя открытка','',[['Сохранить PNG',()=>{let link=document.createElement('a');link.download='Асина библиотека.png';link.href=card.toDataURL();link.click()}],['Переснять',photo],['Готово',hide]])
card.style.cssText='display:block;margin:auto;width:min(100%,45vh);height:auto'
panel.querySelector('p').append(card)
}
const treeX=385,treeY=305,boothX=772,boothY=306
const strands=[[[371,62],[399,76],[410,85]],[[347,111],[418,130],[432,142]],[[322,190],[449,153],[441,140]],[[360,243],[459,216],[453,199]]]
function garland(t){
g.save();g.globalCompositeOperation='lighter'
strands.forEach(([[a,b],[m,n],[u,v]],j)=>{
let N=6+j*4
for(let k=0;k<N;k++){
let q=k/N,r=1-q,X=r*r*a+2*r*q*m+q*q*u,Y=r*r*b+2*r*q*n+q*q*v
let hue=state.lights===3?['#ff4242','#22db74','#478aff'][(k+j)%3]:'#ffbf47'
g.globalAlpha=.5+.45*Math.sin(t*3-k*.83+j)
g.shadowColor=hue;g.shadowBlur=12;ellipse(X,Y,3,3,hue);ellipse(X,Y,1.5,1.5,'#fffddc')
}})
g.restore()
}
function hours(){
say('Библиотека №80','<b>Вт–Вс · 12:00–20:00</b><br>Выходной — понедельник.<br>Санитарный день — последний вторник месяца.<br><br><a style="color:#ffdb8d" href="https://xn------5cddl3bnj8adhigmkjgc2p.xn--p1ai/lib80" target="_blank" rel="noopener noreferrer">Страница библиотеки №80 ↗</a>')
}
function signboard(){
g.save();g.translate(231,342)
ellipse(0,1,40,7,'#201c3344')
g.fillStyle='#473331';g.fillRect(-33,-35,6,36);g.fillRect(27,-35,6,36)
g.shadowColor='#17172988';g.shadowBlur=7;g.fillStyle='#173243';g.strokeStyle='#e5c27c';g.lineWidth=2
g.beginPath();g.roundRect(-67,-81,134,69,5);g.fill();g.stroke()
g.shadowBlur=0;g.textAlign='center';g.fillStyle='#ffe1a1';g.font='bold 13px Georgia';g.fillText('Библиотека №80',0,-62)
g.fillStyle='#fff5dc';g.font='bold 14px Georgia';g.fillText('Вт–Вс',0,-43);g.font='bold 17px Georgia';g.fillText('12:00–20:00',0,-23)
g.restore()
}
const frames=[
[7,81,11,452,696],
[7,693,11,268,697],
[7,1150,11,451,696],
[7,1757,11,270,696],
[8,145,12,282,707],
[8,678,24,280,696],
[8,1179,4,324,715],
[8,1744,16,263,704],
[9,174,7,297,716],
[9,636,2,337,721],
[9,1169,16,323,707],
[9,1727,9,288,714],
]
