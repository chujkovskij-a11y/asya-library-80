'use strict';
const c=document.querySelector('#game'),g=c.getContext('2d');g.imageSmoothingEnabled=false;
const $=s=>document.querySelector(s), W=480,H=288;
let scene='inside',p={x:233,y:230,dir:'up',walk:0},keys={},found=new Set(),visited=false,returned=false,sound=true,started=false,t=0,last=0,dialog=true;
let busTime=0, served=0, nextReader=0, readerClock=0, order=null, readers=[];
const music=$('#bgm');music.volume=.42;
function startAudio(){if(!started){started=true;if(sound)music.play().catch(()=>{});}}
$('#music').onclick=()=>{startAudio();sound=!sound;$('#music').textContent=sound?'♫ Вкл.':'♫ Выкл.';sound?music.play().catch(()=>{}):music.pause();};
function say(who,msg){clearChoices();dialog=true;$('#speaker').textContent=who;$('#message').textContent=msg;$('#dialog').classList.remove('hide');keys={};}
function close(){if(choiceCallback)return;dialog=false;$('#dialog').classList.add('hide');startAudio();}
$('#dialog').onclick=close;$('#dialog').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();close()}};
const keymap={ArrowUp:'up',w:'up',ц:'up',ArrowDown:'down',s:'down',ы:'down',ArrowLeft:'left',a:'left',ф:'left',ArrowRight:'right',d:'right',в:'right'};
addEventListener('keydown',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(choiceCallback){if(/^[1-9]$/.test(k)){e.preventDefault();selectChoice(Number(k)-1)}else if(keymap[k]||['e','у',' ','Enter'].includes(k))e.preventDefault();return;}if(keymap[k]||['e','у',' ','Enter'].includes(k)){e.preventDefault();startAudio();if(keymap[k]){if(dialog)close();keys[keymap[k]]=true}else if(!e.repeat)act();}});addEventListener('keyup',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(keymap[k])keys[keymap[k]]=false});addEventListener('blur',()=>keys={});
for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{e.preventDefault();startAudio();if(choiceCallback)return;if(dialog)close();b.setPointerCapture(e.pointerId);keys[b.dataset.dir]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[b.dataset.dir]=false;}
$('#interact').onclick=act;$('#reset').onclick=()=>{scene='inside';p={x:233,y:230,dir:'up',walk:0};found.clear();visited=returned=false;busTime=0;resetExpansion();initReaders();updateHUD();say('Ася','Новый день! Помогу читателям, осмотрю библиотеку и схожу к остановке.');};
const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)},txt=(s,x,y,sz=8,col='#fff0d3',align='center')=>{g.fillStyle=col;g.textAlign=align;g.font='bold '+sz+'px monospace';g.fillText(s,x,y)},shade=(x,y,w,h)=>R(x+3,y+4,w,h,'#23383d33');
function rand(n){let z=Math.sin(n*127.1+311.7)*43758.5453;return z-Math.floor(z)}
function tile(x,y,w,h,base,colors,step=12){R(x,y,w,h,base);for(let yy=y;yy<y+h;yy+=step)for(let xx=x;xx<x+w;xx+=step){let n=rand(xx+yy*61);if(n>.66)R(xx+2,yy+3,Math.min(3,w+x-xx-2),1,colors[0]);if(n<.3)R(xx,yy,Math.min(step,w+x-xx),1,colors[1]);}}
function windowAt(x,y,w,h){R(x-2,y-2,w+4,h+4,'#596871');R(x,y,w,h,'#c4dde2');R(x+2,y+2,w-4,h-4,'#a8c6ce');R(x+Math.floor(w/2),y,2,h,'#e5e9df');R(x,y+Math.floor(h/2),w,2,'#e5e9df');R(x+3,y+3,2,h-6,'#e0e9e3');R(x-3,y+h,w+6,3,'#f3ded0');}
const bookColors=['#be5752','#e1b46c','#537c72','#7282a1','#9d756d','#ebe0bb','#737d57'];
function shelf(x,y,w,seed=0){shade(x,y,w,25);R(x,y,w,25,'#60483e');R(x+1,y+1,w-2,3,'#c29260');for(let j=0;j<2;j++){R(x+2,y+4+j*10,w-4,9,'#896349');for(let i=3;i<w-3;){let n=rand(i*4+seed+j*83),bw=2+Math.floor(n*3),bh=6+Math.floor(rand(i+seed)*3);R(x+i,y+12+j*10-bh,bw,bh,bookColors[Math.floor(rand(i*9+seed+j)*bookColors.length)]);R(x+i,y+13+j*10-bh,bw,1,'#e9d8b260');i+=bw+1}R(x+1,y+13+j*10,w-2,2,'#e0b27a');}R(x,y,2,25,'#ad7b52');R(x+w-2,y,2,25,'#563c39');}
function table(x,y,w=42,h=21){shade(x,y,w,h+4);R(x+3,y+h,3,7,'#705142');R(x+w-6,y+h,3,7,'#705142');R(x,y,w,h,'#946d50');R(x+1,y+1,w-2,h-3,'#dfba84');R(x+2,y+2,w-4,2,'#f1d4a3');}
function chair(x,y,color='#75877c'){R(x,y,11,12,'#553e37');R(x+1,y+1,9,7,color);R(x+1,y+10,2,4,'#553e37');R(x+8,y+10,2,4,'#553e37')}
function plant(x,y){R(x-4,y+4,8,7,'#98604f');R(x-5,y+2,10,3,'#c17e62');R(x-1,y-7,2,11,'#4e6148');R(x-7,y-7,6,5,'#5e8b69');R(x+1,y-10,6,7,'#729b63');R(x-5,y-12,6,5,'#8baa77');}
function openbook(x,y){R(x,y,10,6,'#704f46');R(x,y,4,5,'#fff0c6');R(x+5,y,5,5,'#e8d8ae');R(x+4,y,1,6,'#ad8b70');}
function rug(x,y,w,h){R(x,y,w,h,'#9b615c');R(x+2,y+2,w-4,h-4,'#b27870');R(x+5,y+5,w-10,h-10,'#c5917d');for(let i=x+7;i<x+w-6;i+=9){R(i,y+3,3,2,'#e1ba91');R(i,y+h-5,3,2,'#e1ba91');}}
const insideWalls=[[10,31,460,29],[17,67,84,25],[17,113,84,25],[17,159,84,25],[130,68,85,25],[130,116,85,25],[130,164,85,25],[266,70,43,38],[343,70,43,38],[266,141,43,31],[343,141,43,31],[402,54,60,25],[402,116,60,25],[24,221,72,26],[325,220,130,25]];
function indoor(){R(0,0,W,H,'#273b3d');tile(9,53,462,224,'#c5ad8c',['#d2bd9e','#bca384'],13);for(let y=55;y<277;y+=13)for(let x=10;x<471;x+=26)R(x+((y%2)*13),y,1,12,'#bca384');R(9,30,462,26,'#d7cdb5');R(9,52,462,5,'#847e6f');R(7,30,3,247,'#eee0ca');R(470,30,3,247,'#eee0ca');for(let x of [37,124,222,316,413])windowAt(x,35,28,15);R(9,277,204,8,'#7e7569');R(266,277,205,8,'#7e7569');R(213,272,53,14,'#897b6b');R(219,274,41,12,'#4c6467');R(237,274,2,12,'#d2c2ac');R(230,280,3,1,'#e9c98b');R(245,280,3,1,'#e9c98b');
rug(218,244,42,26);rug(250,61,148,136);
for(let [x,y,w] of insideWalls.slice(1,7))shelf(x,y,w,x+y);
shelf(402,54,60,5);shelf(402,116,60,50);
for(let [x,y] of [[266,81],[343,81],[266,145],[343,145]]){chair(x+15,y-11);table(x,y,43,19);chair(x+15,y+22);openbook(x+7,y+6);R(x+30,y+4,5,6,'#9a6970');}
table(24,221,72,23);R(27,225,17,12,'#4a5a58');R(29,226,13,8,'#8ab2aa');R(33,237,8,2,'#4a5a58');openbook(60,228);R(77,226,12,8,'#f0e2c2');chair(53,208);
R(325,220,130,25,'#a77257');R(326,221,128,20,'#dbb381');R(327,221,126,3,'#edc9a1');for(let x of [338,386,430]){R(x,224,13,10,'#424e50');R(x+2,225,9,6,'#91bac6');R(x+3,235,7,2,'#505d58');}for(let x of [340,388,432])chair(x,249);
for(let [x,y] of [[19,205],[457,198],[457,91],[115,68]])plant(x,y);
R(107,201,101,2,'#bca687');txt('АБОНЕМЕНТ',113,214,7,'#624f40');txt('ЧИТАЛЬНЫЙ ЗАЛ',324,65,7,'#774e4a');txt('КОМПЬЮТЕРЫ',389,215,7,'#5e5449');txt('ВЫХОД',239,269,7,'#f5e1b9');
}
const outdoorsWalls=[[18,35,284,100],[330,39,140,75],[24,157,24,17],[113,148,18,18],[329,135,81,20],[444,132,22,18],[2,230,476,58]];
function tree(x,y,seed){R(x-3,y-17,6,25,'#a2a19a');R(x-1,y-15,2,20,'#f0eee3');for(let j=0;j<5;j++)R(x-3+((j%2)*2),y-13+j*4,3,1,'#636d69');for(let i=0;i<8;i++){let dx=(rand(seed+i)*36-18)|0,dy=(rand(seed+i*6)*19-27)|0;R(x+dx,y+dy,11,3,'#536865');R(x+dx+2,y+dy-2,9,2,'#dceae9');}R(x-12,y+7,24,3,'#aabfc5');}
function outdoor(){tile(0,0,480,288,'#d4e4e6',['#f0f7f4','#c4d5d9'],12);R(0,204,480,26,'#aebfc2');for(let x=0;x<480;x+=18){R(x,205,1,25,'#98aeb4');R(x,216,18,1,'#bdcdd0');}R(0,230,480,58,'#626d76');R(0,230,480,3,'#e7e7db');R(0,280,480,4,'#9daeb4');for(let x=0;x<480;x+=40)R(x,255,24,2,'#cdd6d7');R(0,202,480,2,'#f6f7ee');
R(20,33,282,104,'#859496');R(18,30,284,100,'#e5e4d8');R(17,30,286,5,'#677b7e');for(let y=36;y<131;y+=9){R(18,y,284,1,'#c6c9c4');for(let x=18;x<303;x+=11)R(x,y,1,9,'#ced0c9');}R(18,124,284,6,'#9aa5a3');for(let x of [28,73,218,263]){windowAt(x,69,29,39);for(let j=0;j<4;j++)R(x+3+j*7,70,1,37,'#667575');}
R(128,75,64,59,'#858d89');R(132,80,56,50,'#596965');R(135,82,24,46,'#74817d');R(161,82,24,46,'#6a7774');R(158,82,2,48,'#465b59');R(153,101,2,7,'#d4b28c');R(163,101,2,7,'#d4b28c');R(137,90,8,10,'#d7bd93');R(174,96,7,10,'#daa564');R(123,71,74,5,'#657a7a');R(126,68,69,3,'#a2aaa2');R(128,74,2,11,'#667977');R(191,74,2,11,'#667977');R(121,132,79,6,'#9ba9ad');R(117,138,87,6,'#b4c1c2');R(110,144,101,5,'#e8eeed');R(105,84,18,11,'#faf5e5');txt('80',114,92,7,'#b14b49');txt('БИ',127,57,14,'#4f5c5b');txt('Б',145,57,14,'#bb514c');txt('ЛИОТЕКА',190,57,14,'#4f5c5b');R(145,62,32,1,'#9da5a2');
R(330,37,140,78,'#b1aa9c');R(329,32,142,8,'#879598');for(let y=43;y<108;y+=20)for(let x=337;x<460;x+=26)windowAt(x,y,15,12);R(330,112,140,5,'#8a9495');
for(let [x,y,seed] of [[28,164,31],[121,160,50],[307,105,73],[453,145,20],[307,178,15]])tree(x,y,seed);
R(325,131,89,6,'#426568');R(329,137,81,21,'#a4c4ca');R(330,138,79,1,'#dae9e6');R(329,137,3,31,'#4e6669');R(407,137,3,31,'#4e6669');R(368,137,2,21,'#637e81');R(339,156,56,5,'#886b55');R(342,161,3,7,'#53676a');R(389,161,3,7,'#53676a');R(336,132,70,3,'#78a6af');R(416,124,2,46,'#5c6e71');R(412,122,10,13,'#457caa');R(414,124,6,8,'#f4f3df');R(415,126,4,4,'#457caa');txt('БИБЛИОТЕКА',370,128,8,'#465e63');R(435,164,9,10,'#55746e');R(434,163,11,2,'#6f9084');
for(let x=15;x<480;x+=29){let y=186+Math.floor(rand(x)*13);R(x,y,2,1,'#b1c9cc');R(x+3,y+2,2,1,'#f1f8f5');}
// The route number is rendered on the actual vehicle, not just its stop.
const route=routes[Math.floor(busTime/15)%routes.length], phase=busTime%15;
let bx=phase<8? -105+phase*51.875:phase<10?310:310+(phase-10)*57;
bus(bx,239,route);
R(338,168,64,15,'#52696c');txt('214 257 664',370,174,7,'#f1e7c7');txt('674 702 776',370,181,7,'#f1e7c7');
}
const routes=['214','257','664','674','702','776'];
function bus(x,y,route){R(x+5,y+22,92,3,'#404a52');R(x,y,102,22,'#34596d');R(x+2,y+1,98,19,'#9fc9d3');R(x+3,y+13,96,7,'#f4f1dc');R(x+3,y+17,96,3,'#4b91b6');for(let i=0;i<6;i++)R(x+5+i*15,y+3,13,9,'#3f5966');R(x+91,y+3,9,12,'#3c5965');for(let a of [14,82]){R(x+a,y+19,10,7,'#354048');R(x+a+3,y+21,4,3,'#9ca8a7')}R(x+99,y+15,3,3,'#f9df9b');R(x+73,y+1,26,10,'#24363e');txt(route,x+86,y+9,9,'#ffd77c');R(x+39,y+13,20,7,'#2d4d60');txt(route,x+49,y+19,7,'#f5ecd0');}
function person(x,y,dir='down',moving=0,coat='#ac6155',hair='#5b4038',isPlayer=false){x=Math.round(x);y=Math.round(y);R(x-7,y-1,15,3,'#34484655');let step=moving?Math.sin(moving*12)>0?2:-2:0;R(x-5,y-6,4,6+step,'#3c4855');R(x+1,y-6,4,6-step,'#3c4855');R(x-5,y+step,4,2,'#384044');R(x+1,y-step,4,2,'#384044');R(x-7,y-16,14,11,coat);R(x-7,y-14,3,7,'#d38470');R(x+4,y-15,3,8,'#724c4a');R(x-5,y-25,10,9,hair);R(x-7,y-22,14,7,hair);if(dir!=='up'){R(x-4,y-22,8,7,'#f0c4a5');R(x-5,y-25,10,4,hair);if(dir==='left')R(x-4,y-20,1,2,'#3c4041');else if(dir==='right')R(x+3,y-20,1,2,'#3c4041');else{R(x-3,y-20,1,2,'#3c4041');R(x+2,y-20,1,2,'#3c4041')}R(x-1,y-16,2,1,'#a46b66')}else R(x-5,y-22,10,8,hair);if(isPlayer){R(x-5,y-14,10,3,'#ead3ae');R(x+3,y-12,3,5,'#ead3ae');if(scene==='outside'){R(x-6,y-27,12,4,'#b96d60');R(x-7,y-24,14,3,'#d48973')}}}
const items=[{id:'a',x:112,y:103,desc:'«Маленький принц»'},{id:'b',x:234,y:149,desc:'«Приключения Шерлока Холмса»'},{id:'c',x:402,y:196,desc:'«Муми-тролли»'}];
const sections={
  classic:{x:58,y:101,label:'Классика',color:'#b5774e'},
  modern:{x:172,y:102,label:'Популярная проза',color:'#6b8c76'},
  new:{x:172,y:150,label:'Новинки',color:'#7498ab'}
};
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
const readerSlots=[[128,231],[179,204],[310,191]];
function spawnReader(slot,ready=false){
 if(nextReader>=requests.length)return;
 const [x,y]=readerSlots[slot], data=requests[nextReader++];
 let r={...data,slot,x:ready?x:239,y:ready?y:269,dir:'down',walk:0,state:ready?'waiting':'arriving',path:ready?[]:[[239,210],[x,210],[x,y]]};
 readers.push(r);
}
function initReaders(){served=0;nextReader=0;readerClock=0;order=null;readers=[];spawnReader(0,true);spawnReader(1,true);}
function updateReaders(dt){
 if(scene!=='inside')return;
 readerClock+=dt;
 if(readerClock>=3){readerClock=0;for(let i=0;i<readerSlots.length;i++)if(!readers.some(r=>r.slot===i)){spawnReader(i);break;}}
 for(let r of readers){
  if(!r.path.length)continue;
  const [x,y]=r.path[0], dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy),v=45*dt;
  r.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';r.walk+=dt;
  if(d<=v){r.x=x;r.y=y;r.path.shift();if(!r.path.length){r.walk=0;if(r.state==='arriving'){r.state='waiting';r.dir='down';}else r.state='gone';}}
  else {r.x+=dx*v/d;r.y+=dy*v/d;}
 }
 readers=readers.filter(r=>r.state!=='gone');
}
function readerAction(r){
 if(order&&order.reader!==r){say(r.name,'Ничего страшного, я подожду, пока вы закончите с другим читателем.');return;}
 if(!order){order={reader:r,carrying:false};updateHUD();say(r.name,r.line+' (Найдите книгу: '+sections[r.section].label+'.)');return;}
 if(!order.carrying){say(r.name,'Я подожду здесь. Мне нужна книга «'+r.title+'».');return;}
 served++;order=null;r.state='leaving';r.path=[[r.x,210],[239,210],[239,269]];r.walk=0;updateHUD();
 say(r.name,'Спасибо, Ася! Именно «'+r.title+'». До свидания!');
}
function takeOrderBook(){if(!order||order.carrying)return;order.carrying=true;updateHUD();say('Ася','Нашла: «'+order.reader.title+'» — '+order.reader.author+'. Теперь нужно отдать книгу читателю.');}
function readerTargets(){
 const a=readers.filter(r=>r.state==='waiting').map(r=>({x:r.x,y:r.y,r:21,label:order?.reader===r&&order.carrying?'Выдать книгу':'Читатель',fn:()=>readerAction(r)}));
 if(order&&!order.carrying){let sec=sections[order.reader.section];a.push({...sec,r:18,label:'Взять нужную книгу',fn:takeOrderBook});}
 return a;
}
function drawReaders(){
 for(let [key,sec] of Object.entries(sections)){R(sec.x-26,sec.y-12,52,9,'#614d40');txt(sec.label,sec.x,sec.y-5,6,'#f4dfbb');}
 if(order&&!order.carrying){const sec=sections[order.reader.section];marker(sec.x,sec.y-8);R(sec.x-5,sec.y-3,10,5,'#87524c');R(sec.x-4,sec.y-4,8,4,sec.color);}
 for(let r of readers){person(r.x,r.y,r.dir,r.walk,r.coat,r.hair);if(r.state==='waiting'){if(order?.reader===r&&order.carrying)txt('✓',r.x,r.y-29,9,'#eaf6a4');else marker(r.x,r.y-23);}if(r.state==='leaving'){R(r.x+5,r.y-12,5,7,'#c7ab73');R(r.x+6,r.y-11,3,5,'#e8d8ae');}}
}
const targets=()=>extraScene(scene)?roomTargets():scene==='inside'?[...mainExpansionTargets(),...readerTargets(),{x:239,y:263,r:23,label:'Выйти на улицу',fn:()=>change('outside')},{x:52,y:205,r:22,label:'Поговорить',fn:()=>say('Коллега',found.size===3?'Спасибо, Ася! Все книги на месте.':'Если увидишь забытые книги, собери их, пожалуйста. Их три.')},...items.filter(i=>!found.has(i.id)).map(i=>({...i,r:18,label:'Поднять книгу',fn:()=>{found.add(i.id);updateHUD();say('Ася','Нашла '+i.desc+'! '+(found.size===3?'Все книги собраны.':'Осталось: '+(3-found.size)+'.'))}}))]:[{x:160,y:148,r:25,label:'Войти в библиотеку',fn:()=>change('inside')},{x:370,y:181,r:30,label:'Осмотреть остановку',fn:()=>{visited=true;updateHUD();say('Ася','Остановка «Библиотека». Здесь останавливаются автобусы 214, 257, 664, 674, 702 и 776. Можно вернуться в тепло.')}},{x:275,y:188,r:19,label:'Поговорить',fn:()=>say('Прохожий','Добрый день! В библиотеке сегодня тепло? Скоро зайду за книгой.')}];
function near(){return targets().filter(z=>Math.hypot(p.x-z.x,p.y-z.y)<z.r).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0]}
function act(){startAudio();if(dialog){close();return}let n=near();if(n)n.fn()}
function change(s){scene=s;p.x=s==='inside'?239:160;p.y=s==='inside'?253:160;p.dir=s==='inside'?'up':'down';keys={};if(s==='inside'&&visited&&!returned){returned=true;say('Ася','Как хорошо дома, среди книг! '+(found.size===3?'Все дела сделаны.':'Прогулка удалась. Можно ещё поискать книги.'))}updateHUD();}
function updateHUD(){$('#location').textContent=roomLabels[scene]||'Библиотека №80';$('#extra-count').textContent='Квесты '+finishedQuests()+'/3';$('#count').textContent='Находки '+found.size+'/3 · Читатели '+served+'/'+requests.length;$('#quest').textContent=order?(order.carrying?'Выдать: «'+order.reader.title+'»':'Найти: «'+order.reader.title+'» · '+sections[order.reader.section].label):served===requests.length?'Все читатели обслужены!':found.size===3&&returned?'Прогулка завершена! Можно гулять дальше.':visited?'Остановка найдена · вернись в библиотеку':found.size===3?'Книги собраны · прогуляйся к остановке':'Свободная прогулка · новые залы вверху';if(!order&&expansionStatus())$('#quest').textContent=expansionStatus();}
function valid(x,y){if(x<13||x>467||y<(scene==='outside'?119:64)||y>(scene==='outside'?226:267))return false;return !(scene==='inside'?insideWalls:scene==='outside'?outdoorsWalls:roomWalls[scene]).some(([a,b,w,h])=>x+5>a&&x-5<a+w&&y+2>b&&y-5<b+h);}
function update(dt){if(scene==='outside')busTime+=dt;if(dialog)return;updateReaders(dt);let dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0);if(dx||dy){p.dir=Math.abs(dy)>0?dy>0?'down':'up':dx>0?'right':'left';let v=74*dt/Math.hypot(dx,dy);if(valid(p.x+dx*v,p.y))p.x+=dx*v;if(valid(p.x,p.y+dy*v))p.y+=dy*v;p.walk+=dt}else p.walk=0;const n=near();$('#hint').textContent=n?'E · '+n.label:'';$('#hint').classList.toggle('hide',!n);}
function marker(x,y){let a=1+Math.round(Math.sin(t*5));R(x-1,y-15-a,3,6,'#efca73');R(x-1,y-7-a,3,2,'#efca73');}
function draw(){if(scene==='inside'){indoor();for(let i of items)if(!found.has(i.id)){R(i.x-4,i.y-3,8,6,'#594746');R(i.x-3,i.y-4,7,5,'#b85c55');R(i.x-2,i.y-2,5,2,'#e8cda4');marker(i.x,i.y)}person(52,205,'down',0,'#697d75','#755449');person(323,106,'left',0,'#8a8795','#53483f');person(412,199,'up',0,'#73868a','#8e6548');drawReaders();roomDoor(239,57,'КОРИДОР');}else if(extraScene(scene)){drawRoom();}else{outdoor();person(275,188,'right',0,'#5f7c8b','#53514e');person(390,190,'left',0,'#7d6e83','#5c514b');marker(370,181);for(let i=0;i<42;i++){let x=(rand(i*17)*480+t*(3+i%3)*1.8)%480,y=(rand(i*13+2)*288+t*(9+i%5))%288;R(x,y,i%6===0?2:1,1,'#fff9e8');}}
person(p.x,p.y,p.dir,p.walk,'#a94e55','#68433b',true);if(order?.carrying){R(p.x+5,p.y-13,6,8,'#895957');R(p.x+6,p.y-12,4,6,'#eaddbd');}if(!dialog){let n=near();if(n)marker(p.x,p.y-21)}}
function loop(ms){let dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;t+=dt;update(dt);draw();requestAnimationFrame(loop)}resetExpansion();initReaders();updateHUD();requestAnimationFrame(loop);
