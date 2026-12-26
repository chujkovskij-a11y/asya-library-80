'use strict';
// Provisional layout: each room is an independently replaceable map.
const roomLabels={inside:'Основной зал',hall:'Коридор',kids:'Детский зал',events:'Зал мероприятий',staff:'Служебная комната',outside:'Челябинская улица'};
const roomWalls={
 hall:[[36,91,70,40],[374,91,70,40],[28,181,82,23],[372,181,80,23],[206,105,68,21]],
 kids:[[24,62,95,25],[144,62,94,25],[262,62,94,25],[386,62,70,25],[35,125,96,25],[35,185,96,25],[180,120,58,32],[294,120,58,32],[359,171,70,35],[170,216,66,22]],
 events:[[22,63,436,30],[43,127,58,15],[43,157,58,15],[43,187,58,15],[159,127,58,15],[159,157,58,15],[159,187,58,15],[275,127,58,15],[275,157,58,15],[275,187,58,15],[391,127,58,15],[391,157,58,15],[391,187,58,15],[389,224,70,25]],
 staff:[[24,63,130,27],[173,63,128,27],[327,63,128,27],[26,127,85,28],[26,192,85,25],[163,123,94,37],[314,123,126,29],[322,187,109,31]]
};
let mysteryStage=0,catStage=0,sausage=false,quizIndex=0,quizScore=0,quizStarted=false,quizDone=false,choiceCallback=null,choiceList=[];
const quizQuestions=[
 {q:'Он лечит зверей, добирается до Африки и готов прийти на помощь даже тем, кто не умеет говорить. Кто это?',opts:['Доктор Ватсон','Доктор Айболит','Доктор Живаго'],correct:1,explain:'Доктор Айболит — герой сказок Корнея Чуковского.'},
 {q:'Кто из этих писателей действительно был врачом?',opts:['Антон Чехов','Александр Пушкин','Иван Тургенев'],correct:0,explain:'Чехов окончил медицинский факультет и работал врачом.'},
 {q:'У какой книги герой оставляет свой дом, путешествует и учится ценить то, что было рядом?',opts:['«Мёртвые души»','«Маленький принц»','«Капитанская дочка»'],correct:1,explain:'Маленький принц путешествует по планетам и понимает, как дорога ему его роза.'},
 {q:'Автор этого детектива придумал великого сыщика, но сам увлекался спиритизмом. Кто он?',opts:['Агата Кристи','Эдгар По','Артур Конан Дойл'],correct:2,explain:'Конан Дойл создал Шерлока Холмса и позднее активно интересовался спиритизмом.'},
 {q:'Какое произведение начинается с эпиграфа о том, что честь надо беречь смолоду?',opts:['«Капитанская дочка»','«Ревизор»','«Евгений Онегин»'],correct:0,explain:'Эпиграф «Береги честь смолоду» открывает повесть Пушкина «Капитанская дочка».'}
];
// Reset quests without changing the original library tasks.
function resetExpansion(){mysteryStage=0;catStage=0;sausage=false;quizIndex=0;quizScore=0;quizStarted=false;quizDone=false;clearChoices();}
function clearChoices(){choiceCallback=null;choiceList=[];const el=$('#choices');if(el){el.innerHTML='';el.classList.add('hide');}const tip=$('#dialog-tip');if(tip)tip.textContent='E / пробел · далее';}
function askChoice(who,msg,opts,callback){
 say(who,msg);choiceCallback=callback;choiceList=opts;
 const el=$('#choices');el.innerHTML='';el.classList.remove('hide');$('#dialog-tip').textContent='Выберите ответ · 1–'+opts.length;
 opts.forEach((opt,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+opt;b.addEventListener('click',e=>{e.stopPropagation();selectChoice(i)});el.appendChild(b);});
}
function selectChoice(i){if(!choiceCallback||i<0||i>=choiceList.length)return;const cb=choiceCallback;clearChoices();cb(i);}
function mysteryAction(){
 if(mysteryStage===4){say('Читательница','Спасибо! Теперь запомнила: «Дети капитана Гранта».');return;}
 if(mysteryStage===3){mysteryStage=4;updateHUD();say('Читательница','Вот она! Жюль Верн, «Дети капитана Гранта»! Спасибо, Ася, вы волшебница.');return;}
 if(mysteryStage===2){say('Читательница','Да, это она! Посмотрите на полке приключений в детском зале.');return;}
 if(mysteryStage===0){mysteryStage=1;updateHUD();askChoice('Читательница','Помоги найти книгу. Синяя обложка, путешествие, какое-то письмо… Автор вылетел из головы. Что спросить?', ['Герои были детьми?','Сколько стоила книга?','Какой шрифт на обложке?'],i=>{if(i===0)clueTwo();else say('Читательница','Не помню. Может, спросите про самих героев?');});return;}
 clueTwo();
}
function clueTwo(){askChoice('Читательница','Да! Двое детей ищут пропавшего отца. В бутылке нашли послание, а поиски идут почти через весь мир. Как называется роман?', ['«Дети капитана Гранта»','«Остров сокровищ»','«Робинзон Крузо»'],i=>{if(i===0){mysteryStage=2;updateHUD();say('Ася','Должно быть, это «Дети капитана Гранта» Жюля Верна. Найду на полке приключений в детском зале.');}else say('Читательница','Нет, кажется, в той книге как раз дети ищут своего отца. Попробуем ещё раз?');});}
function mysteryBook(){mysteryStage=3;updateHUD();say('Ася','Вот и «Дети капитана Гранта»! Отнесу читательнице в коридор.');}
function catAction(){
 if(catStage===3){say('Гастингс','Мур-р. Докторская колбаса была защищена успешно.');return;}
 if(catStage===0){catStage=1;updateHUD();say('Ася','Гастингс?! Он спрятался за стеллажом… и убежал в зал мероприятий.');return;}
 if(!sausage){catStage=2;updateHUD();say('Ася','Гастингс опять ускользнул в служебную комнату. Нужно найти что-нибудь вкусное. Кажется, на кухне есть колбаса.');return;}
 catStage=3;sausage=false;updateHUD();say('Гастингс','Мяу! Докторская? Я как раз защитил докторскую. Осталось только защитить бутерброд.');}
function sausageAction(){if(catStage===3||sausage)return;sausage=true;updateHUD();say('Ася','Взяла маленький кусочек колбасы. Гастингс точно не устоит!');}
function quizAction(){if(quizDone){askChoice('Ведущий','Твой результат: '+quizScore+' из '+quizQuestions.length+'. Сыграем ещё раз?', ['Повторить квиз','Пока нет'],i=>{if(i===0){quizDone=false;quizIndex=0;quizScore=0;quizStarted=true;quizAsk();}else say('Ведущий','До новых встреч!');});return;}if(!quizStarted){quizStarted=true;quizIndex=0;quizScore=0;updateHUD();say('Ведущий','Добро пожаловать на литературный квиз! Пять вопросов, по одному баллу. Подойди ко мне ещё раз, когда будешь готова.');return;}quizAsk();}
function quizAsk(){const q=quizQuestions[quizIndex];askChoice('Литературный квиз · '+(quizIndex+1)+'/5',q.q,q.opts,i=>{const good=i===q.correct;if(good)quizScore++;quizIndex++;if(quizIndex===quizQuestions.length){quizDone=true;updateHUD();say('Ведущий',(good?'Верно! ':'Не совсем. ')+q.explain+' Итог: '+quizScore+'/5. '+(quizScore===5?'Блестяще!':'Спасибо за игру!'));}else{updateHUD();say('Ведущий',(good?'Верно! ':'Не совсем. ')+q.explain+' Подойди ко мне для следующего вопроса.');}});}
function finishedQuests(){return Number(mysteryStage===4)+Number(catStage===3)+Number(quizDone);}
function expansionStatus(){if(mysteryStage===2)return 'Книга по описанию · найди роман в детском зале';if(mysteryStage===3)return 'Отнеси «Дети капитана Гранта» в коридор';if(catStage===1)return 'Гастингс убежал в зал мероприятий';if(catStage===2)return sausage?'Гастингс ждёт в служебной комнате':'Найди колбасу в служебной комнате';if(quizStarted&&!quizDone)return 'Литературный квиз · '+quizIndex+'/5';return '';}
function extraScene(s){return Object.hasOwn(roomWalls,s);}
function goRoom(s,x,y){scene=s;p.x=x;p.y=y;p.dir='up';p.walk=0;keys={};$('#hint').classList.add('hide');updateHUD();}
function doorTarget(x,y,label,s,nx,ny){return {x,y,r:23,label,fn:()=>goRoom(s,nx,ny)};}
function mainExpansionTargets(){return [doorTarget(239,65,'В коридор','hall',240,251)];}
function roomTargets(){
 const back=doorTarget(240,260,'В коридор','hall',240,229);
 if(scene==='hall')return [doorTarget(240,260,'В основной зал','inside',239,76),doorTarget(53,65,'Детский зал','kids',240,251),doorTarget(240,65,'Зал мероприятий','events',240,251),doorTarget(427,65,'Служебная комната','staff',240,251),{x:125,y:163,r:22,label:mysteryStage===3?'Отдать книгу':'Читательница',fn:mysteryAction}];
 if(scene==='kids')return [back,...(mysteryStage===2?[{x:81,y:161,r:21,label:'Взять роман Жюля Верна',fn:mysteryBook}]:[]),...(catStage===0?[{x:390,y:218,r:23,label:'Рыжий кот',fn:catAction}]:[])];
 if(scene==='events')return [back,{x:239,y:110,r:22,label:'Литературный квиз',fn:quizAction},...(catStage===1?[{x:383,y:211,r:22,label:'Гастингс',fn:catAction}]:[])];
 if(scene==='staff')return [back,...(!sausage&&catStage!==3?[{x:131,y:204,r:22,label:'Колбаса',fn:sausageAction}]:[]),...(catStage===2||catStage===3?[{x:302,y:226,r:22,label:sausage?'Угостить Гастингса':'Гастингс',fn:catAction}]:[])];return [];
}
// Original pixel-art furniture and tiles, deliberately schematic until reference photographs arrive.
function roomBase(wall,floor,trim){R(0,0,W,H,'#273b3d');tile(9,53,462,224,floor,['#e6d5b599','#a9948366'],13);R(9,30,462,26,wall);R(9,52,462,5,trim);R(7,30,3,247,'#eee0ca');R(470,30,3,247,'#eee0ca');R(9,277,462,8,trim);}
function roomDoor(x,y,label,down=false){R(x-22,y-24,44,26,'#63554e');R(x-19,y-22,38,23,'#a27d61');R(x-15,y-20,30,17,'#6c807b');R(x-13,y-18,26,13,'#9cbbb5');R(x+12,y-8,3,3,'#efcb8d');R(x-25,y+1,50,4,'#bfa68a');R(x-34,y-32,68,12,'#475955');txt(label,x,y-23,7,'#f4e5c7');if(down)marker(x,y+5);}
function poster(x,y,col,words){R(x,y,38,27,'#786858');R(x+2,y+2,34,23,'#f1dfbe');R(x+5,y+5,28,10,col);for(let i=0;i<3;i++)R(x+6,y+17+i*2,26-i*4,1,'#927450');txt(words,x+19,y+13,6,'#fff2d8');}
function cartoonCat(x,y,walking=false){R(x-8,y,17,2,'#35444744');R(x-7,y-7,13,8,'#c87a3c');R(x-4,y-10,9,7,'#e49c4e');R(x-7,y-12,3,5,'#b76835');R(x+3,y-12,3,5,'#b76835');R(x-3,y-7,1,1,'#343633');R(x+2,y-7,1,1,'#343633');R(x-1,y-5,2,1,'#f0d6ab');R(x+6,y-6,7,2,'#bd773e');R(x+11,y-11+Math.round(Math.sin(t*4)),2,6,'#bd773e');R(x-6,y+1,3,2,'#93573a');R(x+3,y+1,3,2,'#93573a');}
function hallArt(){roomBase('#c9d5cd','#b9b6a5','#7d897d');for(let x=16;x<470;x+=30)R(x,65,1,211,'#a9ac9b');roomDoor(53,57,'ДЕТСКИЙ ЗАЛ');roomDoor(240,57,'МЕРОПРИЯТИЯ');roomDoor(427,57,'СЛУЖЕБНАЯ');roomDoor(240,276,'ОСНОВНОЙ ЗАЛ',true);
 for(let [x,y] of [[36,91],[374,91]]){R(x,y,70,40,'#6d5042');R(x+2,y+2,66,35,'#c9a474');for(let i=0;i<5;i++)R(x+5+i*13,y+6,10,25,['#7f9991','#ba7c60','#8c8fa2','#708173','#a06058'][i]);}
 for(let [x,y] of [[28,181],[372,181]]){R(x,y,82,23,'#936d53');R(x+1,y+1,80,17,'#d6b184');R(x+3,y+19,76,4,'#6f5045');}
 R(206,105,68,21,'#7c6250');R(208,107,64,16,'#e6d8aa');txt('БИБЛИОТЕКА 80',240,118,7,'#725849');poster(147,34,'#a95756','КНИГИ');poster(293,34,'#5e827d','АФИША');for(let [x,y] of [[20,84],[460,84],[145,241],[335,241]])plant(x,y);
 person(125,163,'down',0,'#98736d','#945d42');if(mysteryStage!==4)marker(125,140);txt('Читательница',125,176,7,'#5a5146');
}
function kidsArt(){roomBase('#d8cba8','#d5bd93','#93836a');for(let x of [84,181,288,397])windowAt(x,35,36,16);roomDoor(240,276,'КОРИДОР',true);for(let [x,y,w] of roomWalls.kids.slice(0,6))shelf(x,y,w,x+y);rug(151,101,222,109);
 for(let [x,y] of [[180,120],[294,120]]){table(x,y,58,24);chair(x+6,y+24,'#9f7c6e');chair(x+38,y+24,'#6b9b88');openbook(x+12,y+10);R(x+35,y+5,8,8,'#b593b3');}
 R(359,171,70,35,'#6d746e');R(362,173,64,29,'#a9af90');R(363,175,30,13,'#d5b87e');R(394,175,28,13,'#b78775');table(170,216,66,18);openbook(185,220);R(207,220,8,7,'#527e9b');for(let [x,y] of [[18,108],[455,107],[452,233]])plant(x,y);
 txt('ПРИКЛЮЧЕНИЯ',83,147,7,'#fff2cf');if(mysteryStage===2){R(77,156,9,6,'#416f8b');R(78,157,7,1,'#e5cc96');marker(81,153);}
 person(262,189,'left',0,'#9c7891','#7f573b');person(335,207,'up',0,'#6b8c8c','#a96f49');if(catStage===0){cartoonCat(390,218);marker(390,205);}
}
function eventsArt(){roomBase('#aebcc1','#c4ab92','#697e82');for(let x of [49,167,290,410])windowAt(x,35,34,16);roomDoor(240,276,'КОРИДОР',true);R(22,63,436,30,'#71544d');R(25,65,430,24,'#be9271');R(178,58,124,30,'#394a50');R(181,61,118,24,'#586b70');txt('ЛИТЕРАТУРНЫЙ КВИЗ',240,77,9,'#f6e2b8');R(24,63,42,23,'#9a5356');R(414,63,42,23,'#9a5356');
 for(let [x,y] of roomWalls.events.slice(1,13)){for(let i=0;i<4;i++)chair(x+i*15,y,'#9a6661');}
 table(389,224,70,25);R(404,228,11,8,'#e1cfad');R(429,230,9,6,'#77949a');person(239,110,'down',0,'#597779','#54463d');marker(239,87);person(120,155,'up',0,'#ad7466','#594538');person(342,184,'up',0,'#749196','#775638');if(catStage===1){cartoonCat(383,211);marker(383,198);}
}
function staffArt(){roomBase('#bdc6bd','#c6b59d','#7f8a80');for(let [x,y,w] of roomWalls.staff.slice(0,3))shelf(x,y,w,x+y);roomDoor(240,276,'КОРИДОР',true);for(let [x,y,w,h] of roomWalls.staff.slice(3)){table(x,y,w,h-3);chair(x+10,y+h,'#87968a');}
 R(35,132,22,17,'#586c70');R(38,134,16,10,'#96bac2');R(73,134,22,14,'#e1d8c6');R(78,138,15,2,'#a79b85');for(let i=0;i<3;i++)R(174+i*23,129,18,11,['#9d7765','#6c9094','#b2a278'][i]);
 R(327,129,41,13,'#e5ddd1');R(329,132,37,8,'#6e7f82');R(387,128,18,17,'#c6c3b3');R(389,131,14,5,'#657b7e');R(341,192,17,13,'#b5a897');R(344,196,11,8,'#504b42');R(392,191,10,14,'#bf8e66');R(393,191,8,3,'#eee0c3');R(33,198,30,10,'#f0e0d0');R(39,199,16,7,'#a45c57');
 if(!sausage&&catStage!==3){R(124,200,14,6,'#b66c65');R(125,201,3,4,'#e6b293');R(135,201,3,4,'#e6b293');marker(131,199);}
 if(catStage===2||catStage===3){cartoonCat(302,226);if(catStage===2)marker(302,213);}
 person(282,153,'down',0,'#67857b','#986c51');txt('СЛУЖЕБНАЯ',240,110,8,'#67594b');
}
function drawRoom(){if(scene==='hall')hallArt();else if(scene==='kids')kidsArt();else if(scene==='events')eventsArt();else if(scene==='staff')staffArt();}
