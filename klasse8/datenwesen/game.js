(() => {
  'use strict';
  const data = window.GAME_DATA;
  const $ = id => document.getElementById(id);
  const TILE = 32, WIDTH = 48, HEIGHT = 36, SAVE = 'datenwesen-v1';
  const ctx = $('map').getContext('2d');
  const starters = [
    {name:'Pixo', kind:'Funkelfuchs', hp:100, power:46, color:'#f7bd78', dark:'#c57869', ear:'#ef9980'},
    {name:'Quixi', kind:'Lagunenlurch', hp:115, power:43, color:'#80d6e5', dark:'#6296ba', ear:'#a7e7e1'},
    {name:'Moogli', kind:'Moosling', hp:105, power:44, color:'#a9d681', dark:'#648d69', ear:'#7fbf95'}
  ];
  const rawTrainers = [
    ['grass',8,7,'Tara','Sproxi',1],['grass',12,5,'Emil','Knoppi',1],['grass',5,13,'Mila','Blättli',2],['grass',13,14,'Jona','Flaumi',3],
    ['water',20,5,'Nele','Blubbi',1],['water',27,5,'Ben','Koralli',2],['water',19,13,'Amira','Sprudli',2],['water',28,14,'Lio','Woggo',3],
    ['city',36,5,'Alex','Nibi',1],['city',44,5,'Romy','Kabeli',2],['city',35,13,'Kim','Lumi',2],['city',44,14,'Juri','Glitzi',3],
    ['desert',6,23,'Sam','Düno',1],['desert',17,23,'Lara','Kiesli',2],['desert',8,31,'Dina','Flitzi',2],['desert',20,32,'Mika','Sandi',3],
    ['jungle',28,23,'Pia','Tropfi',1],['jungle',39,22,'Can','Ranki',2],['jungle',31,31,'Noa','Pixelu',2],['jungle',44,30,'Jo','Mimmo',3]
  ];
  // Hinweise geben einen Lösungsweg, aber keine der vier Antworten vor.
  const hints = {
    grass:[
      'Überlege, was beim Sortieren der Namen festgelegt wird.',
      'Stelle dir vor, du schiebst in einer Reihe einen Platz dazwischen.',
      'Denke an den Punkt, von dem alle Verzweigungen ausgehen.',
      'Suche den Endpunkt ohne weitere Abzweigung.',
      'Verfolge die Verbindung von der Wurzel zu einem Kind.',
      'Was ändert sich, wenn dieselben Einträge anders sortiert werden?',
      'Kannst du auf mehreren Strecken wieder zum Ausgangspunkt gelangen?',
      'Unterscheide die Stationen von den Linien dazwischen.',
      'Die Zahl beschreibt eine Eigenschaft der Verbindung.',
      'Stelle dir die Generationen als Verzweigungen vor.',
      'Verfolge A über B und C wieder zurück.',
      'Gibt es hier eine feste Reihenfolge oder mehrere Verbindungen?'
    ],
    water:[
      'Überlege, welche Ziffer aus den übrigen berechnet wird.',
      'Gehe die Stellen abwechselnd von links nach rechts durch.',
      'Suche die nächste volle Zehnerzahl und bilde die Differenz.',
      'Die Prüfziffer ergänzt die Summe zu einem Vielfachen von zehn.',
      'Zähle die Stellen von links und prüfe das Wechselmuster.',
      'Beginne rechts mit dem ersten Faktor des Schemas.',
      'Prüfe, ob die Summe schon eine volle Zehnerzahl ist.',
      'Vergleiche die eingegebene und die neu berechnete Ziffer.',
      'Denke daran: Erkennen ist etwas anderes als Reparieren.',
      'Beim Vertauschen ändern sich die Faktoren der beiden Stellen.',
      'Eine einzige Ziffer kann viele verschiedene Nummern prüfen.',
      'Was lässt sich noch lesen, wenn die Striche beschädigt sind?'
    ],
    desert:[
      'Wie lang ist der Weg vom Start zu sich selbst?',
      'Rechne den bisherigen Weg und die nächste Kante zusammen.',
      'Behalte von zwei Wegen zum selben Knoten den kürzeren.',
      'Vergleiche den neuen Kandidaten mit dem bisherigen Wert.',
      'Wähle unter den noch offenen Werten den kleinsten.',
      'Addiere die beiden Teilstrecken und vergleiche mit dem direkten Weg.',
      'Berechne für beide Routen die Gesamtdauer.',
      'Denke an die Zahl aller möglichen Kombinationen.',
      'Prüfe, was die kleinste vorläufige Entfernung bedeutet.',
      'Ein zuerst gefundener Weg muss noch nicht der kürzeste sein.',
      'Addiere beide Routen getrennt.',
      'Vergleiche die Summe der beiden Teilstrecken mit der direkten Dauer.'
    ],
    jungle:[
      'Frage dich, welche kleinen Details beim Verkleinern entfallen können.',
      'Was geschieht mit Daten, die überhaupt nicht mehr gespeichert sind?',
      'Denke an ein verbreitetes Dateiformat für Fotos.',
      'Denke an ein verbreitetes Dateiformat für Musik.',
      'Unterscheide Pixelmaße und gespeicherte Bilddetails.',
      'Wie nennt man sichtbare Störungen nach dem Komprimieren?',
      'Weniger Daten pro Sekunde können den Klang beeinflussen.',
      'Überlege, was pro Sekunde gemessen wird.',
      'Hier geht es um die Genauigkeit eines einzelnen Messwerts.',
      'Vergleiche die Anzahl der Messungen bei gleicher Dauer.',
      'Kann ein verlorenes Textzeichen noch exakt rekonstruiert werden?',
      'Überlege, wie die Datenmenge die Ladezeit beeinflusst.'
    ],
    city:[
      'Ergänze die gewichtete Summe zur nächsten vollen Zehnerzahl.',
      'Prüfe zuerst, ob die Summe schon durch zehn teilbar ist.',
      'Achte darauf, wie sich die gewichtete Summe beim Tausch ändert.',
      'Straßen und Orte bilden Verbindungen und Kreuzungen.',
      'Prüfe, ob es einen Ursprung und geschlossene Wege gibt.',
      'Die Daten bleiben gleich; was ändert die Sortierung?',
      'Rechne den Umweg und die direkte Verbindung aus.',
      'Addiere den bisherigen Abstand und die neue Kante.',
      'Suche den kleinsten Wert unter den offenen Knoten.',
      'Vergleiche starke Verkleinerung mit möglichen Bilddetails.',
      'Mehr Abstufungen benötigen Platz für jeden Messwert.',
      'Suche einen sinnvollen Ausgleich zwischen Größe und Qualität.'
    ]
  };
  const trainers = rawTrainers.map((a,i) => {
    const region = data.regions.find(r=>r.id===a[0]);
    const regionalIndex = rawTrainers.slice(0,i).filter(t=>t[0]===a[0]).length;
    return {id:i,region,x:a[1],y:a[2],name:a[3],creature:a[4],tier:a[5],quizOffset:regionalIndex*3,
      questions:region.questions.slice(regionalIndex*3,regionalIndex*3+3)};
  });
  let player = {x:8,y:9,face:'up'}, starter = null, defeated = new Set(), score = 0;
  let mode = 'intro', selectedTrainer = null, battle = null, toastTimer = 0, moveTimer = 0;
  let audio = null, musicTimer = null, musicTick = 0, soundOn = true, musicMode = '', worldFrame = 0;
  const overlays = ['intro','starters','dialogue','battle','battle-result','world-map','complete'];
  const codes = {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
  const colorByRegion = {grass:'#8dce80',water:'#65b9ce',desert:'#efd194',jungle:'#6bbf8b',city:'#afa4c9'};
  const notesWorld = [330,392,440,523,440,392,294,392,330,392,494,587,494,392,330,294];
  const notesFight = [220,294,330,392,262,330,392,494,220,294,370,440,294,370,440,523];
  function regionAt(x,y){return data.regions[(y<18 ? (x<16?0:x<32?1:4) : (x<24?2:3))];}
  function show(id){overlays.forEach(k=>$(k).hidden=k!==id);mode=id||'world';refreshHud();if(mode==='world')drawWorld();}
  function refreshHud(){
    const here=regionAt(player.x,player.y);
    $('area').textContent=here.name+' · '+score+' Punkte';
    $('counter').textContent=defeated.size+' / 20';
  }
  function save(){
    try {localStorage.setItem(SAVE,JSON.stringify({starter:starters.indexOf(starter),defeated:[...defeated],score,x:player.x,y:player.y}));} catch(e){}
  }
  function readSave(){
    try{
      const s=JSON.parse(localStorage.getItem(SAVE));
      if(!s||!Number.isInteger(s.starter)||!starters[s.starter])return false;
      starter=starters[s.starter];
      defeated=new Set((s.defeated||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<20));
      score=Math.max(0,Number(s.score)||0);
      if(Number.isInteger(s.x)&&s.x>=0&&s.x<WIDTH)player.x=s.x;
      if(Number.isInteger(s.y)&&s.y>=0&&s.y<HEIGHT)player.y=s.y;
      if(trainers.some(t=>t.x===player.x&&t.y===player.y)){player.x=8;player.y=9;}
      return true;
    }catch(e){return false;}
  }
  function reset(){
    starter=null;defeated=new Set();score=0;player={x:8,y:9,face:'up'};
    try{localStorage.removeItem(SAVE);}catch(e){}
    renderStarters();show('starters');setMusic('world');
  }
  function toast(message){
    $('toast').textContent=message;$('toast').hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);
  }
  function resize(){
    const c=$('map'),rect=c.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    c.width=Math.max(1,Math.round(rect.width*dpr));c.height=Math.max(1,Math.round(rect.height*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.imageSmoothingEnabled=false;drawWorld();
  }
  function hash(x,y,n=0){let a=(x*374761393+y*668265263+n*1442695041)|0;a=(a^(a>>>13))*1274126177;return (a^(a>>>16))>>>0;}
  function rectangle(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
  function flower(x,y,color){rectangle(x+2,y,3,3,color);rectangle(x,y+2,7,3,color);rectangle(x+2,y+5,3,2,color);rectangle(x+3,y+3,1,1,'#ffec9a');}
  function tree(x,y,leaf){
    rectangle(x+11,y+17,10,12,'#745c50');rectangle(x+7,y+24,18,3,'#493f4a');
    rectangle(x+4,y+11,24,12,'#345e57');rectangle(x+7,y+7,18,15,leaf);
    rectangle(x+11,y+3,11,7,leaf);rectangle(x+9,y+10,5,4,'#a1d9a1');
    rectangle(x+23,y+15,3,3,'#2c6657');
  }
  function trail(gx,gy,r,px,py){
    const horizontal=(gy===9||gy===27),vertical=(gx===8||gx===24||gx===40);
    if(!horizontal&&!vertical)return false;
    const ground=r==='city'?'#d5d4cb':r==='water'?'#aa886c':r==='desert'?'#ddbb86':'#d7c798';
    rectangle(px,py,32,32,ground);
    if(r==='water'){
      for(let i=2;i<32;i+=8)rectangle(px+1,py+i,30,2,'#725b57');
      rectangle(px+3,py+1,3,30,'#d7b78a');rectangle(px+27,py+1,3,30,'#d7b78a');
    }else if(r==='city'){
      rectangle(px,py+29,32,3,'#9b9ba0');
      rectangle(px+29,py,3,32,'#9b9ba0');
      rectangle(px+4,py+4,3,3,'#f8eabd');
    }else{
      rectangle(px+4,py+6,3,2,'#bbaa7f');rectangle(px+23,py+24,4,2,'#bbaa7f');
    }
    return true;
  }
  function tile(gx,gy,px,py){
    const r=regionAt(gx,gy).id,n=hash(gx,gy)%17;
    const border=(gx===16&&gy<18)||(gx===32&&gy<18)||(gy===18)||(gx===24&&gy>=18);
    const nearTrainer=trainers.some(t=>Math.abs(t.x-gx)+Math.abs(t.y-gy)<2);
    if(r==='grass'){
      rectangle(px,py,32,32,n<4?'#8fca76':n<11?'#a2d484':'#a8d88c');
      if(!trail(gx,gy,r,px,py)){
        rectangle(px+4,py+6,3,5,'#75b866');rectangle(px+25,py+21,2,5,'#6cae65');
        if(n===3||n===8)flower(px+15,py+12,n===3?'#ed9aab':'#fff3d4');
        if(n===0&&!nearTrainer)tree(px,py,'#5da971');
        if(n===13){rectangle(px+7,py+19,19,6,'#638e70');rectangle(px+10,py+14,13,9,'#94bf7c');}
      }
    }else if(r==='water'){
      rectangle(px,py,32,32,n<4?'#5eaec4':'#71bfd0');
      if(!trail(gx,gy,r,px,py)){
        rectangle(px+3,py+4,19,2,'#8bd3d9');rectangle(px+8,py+20,19,2,'#94d6dc');
        if((gx+gy+worldFrame)%5===0)rectangle(px+22,py+11,5,2,'#e1f4dd');
        if(n===3||n===11){rectangle(px+8,py+23,16,5,'#e6d69d');rectangle(px+10,py+20,12,4,'#f4e3ad');rectangle(px+16,py+15,3,6,'#4e9c79');}
        if(n===7){rectangle(px+5,py+12,7,3,'#3f9f8c');rectangle(px+8,py+9,2,8,'#75c6a9');}
      }
    }else if(r==='desert'){
      rectangle(px,py,32,32,n<5?'#e6bb7c':'#f1d59b');
      if(!trail(gx,gy,r,px,py)){
        rectangle(px+3,py+23,23,2,'#d9b178');rectangle(px+11,py+20,14,2,'#d9b178');
        if(n===2||n===9){rectangle(px+16,py+10,5,16,'#4f9d79');rectangle(px+12,py+15,4,4,'#4f9d79');rectangle(px+21,py+14,4,4,'#4f9d79');rectangle(px+18,py+8,2,3,'#a6d187');}
        if(n===14){rectangle(px+8,py+19,17,7,'#ae8b77');rectangle(px+11,py+16,12,4,'#c8a280');}
      }
    }else if(r==='jungle'){
      rectangle(px,py,32,32,n<5?'#519c70':'#62ad78');
      if(!trail(gx,gy,r,px,py)){
        rectangle(px+4,py+6,9,10,'#3b865f');rectangle(px+21,py+15,8,11,'#3e8b63');
        if((n===1||n===8)&&!nearTrainer)tree(px,py,'#348c65');
        if(n===12){rectangle(px+15,py+5,3,20,'#b48a85');rectangle(px+10,py+8,13,4,'#74c68c');flower(px+17,py+12,'#dca2dc');}
        if(n===5&&worldFrame%3===0)rectangle(px+25,py+9,3,3,'#fbe98e');
      }
    }else{
      rectangle(px,py,32,32,'#a0b3bd');
      if(!trail(gx,gy,r,px,py)){
        rectangle(px+2,py+3,28,27,n<6?'#8797b0':'#b9a7bc');
        rectangle(px+5,py+5,22,6,'#596f8c');
        rectangle(px+6,py+14,7,9,'#c7e5df');rectangle(px+19,py+14,7,9,'#c7e5df');
        if(n===2||n===12){rectangle(px+16,py+12,3,14,'#6a5a70');rectangle(px+13,py+10,9,4,'#e2cb87');rectangle(px+15,py+11,5,2,worldFrame%4<2?'#fff5b4':'#f5d477');}
        rectangle(px,py+29,32,3,'#d3d4c2');
      }
    }
    if(border){
      rectangle(px,py+28,32,4,'#dec893');
      if(gx===16||gx===32||gx===24)rectangle(px+28,py,4,32,'#dec893');
    }
  }
  function person(px,py,t){
    const body=defeated.has(t.id)?'#85939c':['#e9988c','#dbaf79','#90b3dd','#b795cc'][t.tier%4];
    rectangle(px+10,py+8,12,11,'#443a4a');
    rectangle(px+11,py+11,10,9,'#efcbaf');
    rectangle(px+9,py+20,14,9,body);
    rectangle(px+10,py+28,5,4,'#354457');rectangle(px+18,py+28,5,4,'#354457');
    rectangle(px+12,py+15,2,2,'#33414b');rectangle(px+19,py+15,2,2,'#33414b');
    if(!defeated.has(t.id)){rectangle(px+13,py-5-(worldFrame%3===0?2:0),6,9,'#ffec93');rectangle(px+15,py+5,3,3,'#ffec93');}
    else{rectangle(px+14,py,8,3,'#c3eed0');rectangle(px+17,py-3,3,8,'#c3eed0');}
  }
  function avatar(px,py){
    rectangle(px+8,py+4,16,6,'#efcf69');rectangle(px+10,py+10,12,11,'#f5cbaa');
    rectangle(px+12,py+15,2,2,'#2c4151');rectangle(px+18,py+15,2,2,'#2c4151');
    rectangle(px+8,py+21,16,8,'#42678e');rectangle(px+10,py+29,5,3,'#39495a');rectangle(px+18,py+29,5,3,'#39495a');
    rectangle(px+8,py+3,16,3,'#876d6b');
    if(player.face==='left')rectangle(px+6,py+20,3,5,'#f5cbaa');
    if(player.face==='right')rectangle(px+23,py+20,3,5,'#f5cbaa');
  }
  function camera(w,h){
    return {
      x:Math.max(0,Math.min(WIDTH*TILE-w,player.x*TILE+TILE/2-w/2)),
      y:Math.max(0,Math.min(HEIGHT*TILE-h,player.y*TILE+TILE/2-h/2))
    };
  }
  function atmosphere(cameraX,cameraY,w,h){
    const glows=[
      [5,4,'rgba(255,239,166,0.12)'],[23,5,'rgba(170,245,247,0.16)'],
      [11,25,'rgba(255,214,144,0.12)'],[34,26,'rgba(178,255,177,0.13)'],
      [40,5,'rgba(231,181,255,0.13)']
    ];
    glows.forEach(([gx,gy,color])=>{
      const x=gx*TILE-cameraX,y=gy*TILE-cameraY;
      if(x< -220||x>w+220||y< -220||y>h+220)return;
      const light=ctx.createRadialGradient(x,y,4,x,y,205);
      light.addColorStop(0,color);light.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=light;ctx.fillRect(x-205,y-205,410,410);
    });
    const colors={grass:'#fff6c2',water:'#e4ffff',desert:'#f9e4b7',jungle:'#dcffb1',city:'#ffe6b4'};
    for(let i=0;i<42;i++){
      const gx=hash(i,12)%WIDTH,gy=hash(i,73)%HEIGHT;
      const px=gx*TILE+((hash(i,19)%20)+6)-cameraX;
      const py=gy*TILE+((hash(i,43)%18)+4)-cameraY;
      if(px<0||py<0||px>w||py>h)continue;
      const pulse=(worldFrame+i)%9;
      if(pulse<3){ctx.globalAlpha=.35+(3-pulse)*.12;rectangle(px,py-(worldFrame%3),2,2,colors[regionAt(gx,gy).id]);}
    }
    ctx.globalAlpha=1;
  }
  function drawWorld(){
    const c=$('map');if(!c.width)return;
    const dpr=Math.min(window.devicePixelRatio||1,2),w=c.width/dpr,h=c.height/dpr;
    const {x:cameraX,y:cameraY}=camera(w,h);
    rectangle(0,0,w,h,'#90bd9a');
    const x0=Math.max(0,Math.floor(cameraX/TILE)-1),x1=Math.min(WIDTH-1,Math.ceil((cameraX+w)/TILE));
    const y0=Math.max(0,Math.floor(cameraY/TILE)-1),y1=Math.min(HEIGHT-1,Math.ceil((cameraY+h)/TILE));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tile(x,y,x*TILE-cameraX,y*TILE-cameraY);
    atmosphere(cameraX,cameraY,w,h);
    trainers.forEach(t=>{if(t.x>=x0&&t.x<=x1&&t.y>=y0&&t.y<=y1)person(t.x*TILE-cameraX,t.y*TILE-cameraY,t);});
    avatar(player.x*TILE-cameraX,player.y*TILE-cameraY);
  }
  function move(direction){
    if(mode!=='world')return;
    const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[direction];
    if(!delta)return;
    player.face=direction;
    const x=player.x+delta[0],y=player.y+delta[1];
    if(x<0||x>=WIDTH||y<0||y>=HEIGHT){toast('Hier endet die Karte.');drawWorld();return;}
    const t=trainers.find(t=>t.x===x&&t.y===y);
    if(t){openDialogue(t);return;}
    const old=regionAt(player.x,player.y).id;
    player.x=x;player.y=y;drawWorld();refreshHud();save();
    if(regionAt(x,y).id!==old)toast(regionAt(x,y).name+' entdeckt!');
  }
  function nearest(){
    const close=trainers.filter(t=>Math.abs(t.x-player.x)+Math.abs(t.y-player.y)<=1);
    if(!close.length){toast('Stelle dich direkt neben eine Person.');return;}
    const ahead={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[player.face];
    openDialogue(close.find(t=>t.x===player.x+ahead[0]&&t.y===player.y+ahead[1])||close[0]);
  }
  function monster(canvas,spec,seed=0){
    canvas.width=32;canvas.height=32;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    const px=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const horn=seed%3;
    px(5,9,5,10,spec.dark);px(22,9,5,10,spec.dark);
    if(horn===0){px(5,3,6,9,spec.ear);px(21,3,6,9,spec.ear);}
    else if(horn===1){px(3,8,7,5,spec.ear);px(22,8,7,5,spec.ear);}
    else{px(9,3,5,8,spec.ear);px(18,3,5,8,spec.ear);}
    px(7,8,18,16,spec.dark);px(9,8,14,16,spec.color);
    px(5,20,22,6,spec.dark);px(8,19,16,8,spec.color);
    px(8,25,6,4,spec.dark);px(18,25,6,4,spec.dark);
    px(10,14,5,5,'#fcfff3');px(18,14,5,5,'#fcfff3');
    px(12,15,2,3,'#293b51');px(20,15,2,3,'#293b51');
    px(15,21,3,2,'#985f6a');px(14,22,1,1,'#985f6a');
    px(7,10,3,3,'#fff6ca');px(22,11,2,3,'#fff6ca');
  }
  function foe(t){
    const palettes={
      grass:['#a4d884','#659969','#f8cb7c'],water:['#81d6e7','#658eb9','#ace7e4'],
      desert:['#e9bd7a','#b37d6e','#f3d996'],jungle:['#99d6a0','#4f9c75','#d6e395'],
      city:['#c9a9e3','#746eaf','#f3bbd1']
    };
    const p=palettes[t.region.id];return {color:p[t.id%3],dark:p[(t.id+1)%3],ear:p[(t.id+2)%3]};
  }
  function renderStarters(){
    const grid=$('starter-grid');grid.replaceChildren();
    starters.forEach((s,i)=>{
      const btn=document.createElement('button');btn.className='starter';btn.type='button';
      const sprite=document.createElement('canvas');monster(sprite,s,i);
      const name=document.createElement('strong');name.textContent=s.name;
      const kind=document.createElement('span');kind.textContent=s.kind;
      const stat=document.createElement('small');stat.textContent=s.hp+' Ausdauer · '+s.power+' Stärke';
      btn.append(sprite,name,kind,stat);
      btn.addEventListener('click',()=>{starter=s;save();show(null);toast(s.name+' ist an deiner Seite!');setMusic('world');});
      grid.append(btn);
    });
  }
  function openDialogue(t){
    selectedTrainer=t;
    $('dialogue-area').textContent=t.region.name+' · Trainer '+(t.id+1)+' / 20';
    $('dialogue-title').textContent=t.name+(defeated.has(t.id)?' · bereits besiegt':' fordert dich heraus!');
    $('dialogue-species').textContent=t.creature;
    $('dialogue-line').textContent=defeated.has(t.id)?'Gut gekämpft! Du kannst noch einmal trainieren.':'Mein Datenwesen wartet auf einen fairen Wissenskampf!';
    $('dialogue-difficulty').textContent='Schwierigkeit: '+('★'.repeat(t.tier))+'☆'.repeat(3-t.tier)+' · '+t.region.topic;
    $('challenge').textContent=defeated.has(t.id)?'Trainingskampf starten':'Zum Kampf herausfordern';
    monster($('dialogue-monster'),foe(t),t.id);show('dialogue');
  }
  function shuffle(){const a=[0,1,2,3];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function hpBar(id,value,max){
    const parent=$(id);parent.querySelector('span').style.width=Math.max(0,100*value/max)+'%';
    parent.classList.toggle('low',value/max<.35);
  }
  function battleHud(){
    $('enemy-name').textContent=battle.trainer.creature+' · '+Math.max(0,battle.enemyHp)+' KP';
    $('ally-name').textContent=starter.name+' · '+Math.max(0,battle.allyHp)+' KP';
    hpBar('enemy-hp',battle.enemyHp,battle.maxEnemy);
    hpBar('ally-hp',battle.allyHp,starter.hp);
  }
  function beginBattle(){
    const t=selectedTrainer;
    battle={trainer:t,enemyHp:[0,68,85,126][t.tier],maxEnemy:[0,68,85,126][t.tier],allyHp:starter.hp,question:0,locked:false};
    $('battle-title').textContent=t.name+' gegen dich';
    $('battle-stage').textContent=t.region.name+' · Stufe '+t.tier;
    $('battle-scene').className='battle-scene '+t.region.id;
    $('battle-scene').querySelectorAll('.battle-fx,.battle-burst,.effective-callout').forEach(el=>el.remove());
    monster($('enemy-sprite'),foe(t),t.id);
    monster($('ally-sprite'),starter,starters.indexOf(starter));
    battleHud();show('battle');setMusic('battle');
    $('battle-log').textContent=t.creature+' erscheint. Wähle die richtige Attacke!';
    renderQuestion();
  }
  function renderQuestion(){
    if(!battle)return;
    const t=battle.trainer,q=t.questions[battle.question];
    if(!q){endBattle(true);return;}
    $('question-topic').textContent=t.region.topic;
    $('question-step').textContent='Runde '+(battle.question+1)+' / '+t.questions.length;
    $('battle-prompt').textContent=q.prompt;
    $('battle-feedback').textContent='';
    const moves=$('moves');moves.replaceChildren();
    shuffle().forEach((index,pos)=>{
      const button=document.createElement('button');button.type='button';button.className='move';
      const prefix=document.createElement('span');prefix.className='move-prefix';prefix.textContent=['A','B','C','D'][pos]+' · ATTACKE';
      button.append(prefix,document.createTextNode(q.answers[index]));
      button.addEventListener('click',()=>attack(index,button));
      moves.append(button);
    });
  }
  function flash(id,style){const node=$(id);node.classList.add(style);setTimeout(()=>node.classList.remove(style),750);}
  function battleEffect(kind,label){
    const scene=$('battle-scene'),node=document.createElement('span');
    node.className='battle-fx'+(kind==='hit'?'':(' '+kind));
    node.setAttribute('aria-hidden','true');scene.append(node);
    setTimeout(()=>node.remove(),700);
    if(label){
      setTimeout(()=>{
        if(mode!=='battle')return;
        const burst=document.createElement('span');
        burst.className='battle-burst'+(kind==='counter'?' ally-burst':kind==='miss'?' miss-label':'');
        burst.textContent=label;burst.setAttribute('aria-hidden','true');
        scene.append(burst);setTimeout(()=>burst.remove(),720);
        if(kind==='hit'){
          flash('enemy-combatant','effective');flash('battle-scene','impact');
          const callout=document.createElement('span');callout.className='effective-callout';
          callout.textContent='Das ist sehr effektiv!';scene.append(callout);
          setTimeout(()=>callout.remove(),950);
        }
        if(kind==='counter'){flash('ally-combatant','hit');flash('battle-scene','impact');}
      },kind==='miss'?350:420);
    }
  }
  function attack(index,button){
    if(!battle||battle.locked)return;
    const b=battle,q=b.trainer.questions[b.question];
    b.locked=true;
    if(index!==q.correct){
      button.disabled=true;button.classList.add('wrong');
      $('battle-log').textContent=starter.name+' setzt an …';
      $('battle-feedback').textContent='Hinweis: '+hints[b.trainer.region.id][b.trainer.quizOffset+b.question]+' Versuche es erneut.';
      flash('ally-combatant','charge');battleEffect('miss','DANEBEN');effect(175,'triangle');
      setTimeout(()=>{
        if(battle!==b)return;
        $('battle-log').textContent='Attacke verfehlt! '+b.trainer.creature+' kontert.';
        retaliate(()=>{
          if(battle!==b)return;
          if(b.allyHp<=0)endBattle(false);
          else b.locked=false;
        });
      },560);
      return;
    }
    $('moves').querySelectorAll('button').forEach(el=>el.disabled=true);
    button.classList.add('correct');
    $('battle-log').textContent=starter.name+' startet die Attacke …';
    $('battle-feedback').textContent='Richtig! '+q.explain;
    flash('ally-combatant','charge');battleEffect('hit','−'+starter.power);effect(660,'square');
    setTimeout(()=>{
      if(battle!==b)return;
      b.enemyHp=Math.max(0,b.enemyHp-starter.power);
      score+=100;save();battleHud();
      $('battle-log').textContent=starter.name+' trifft '+b.trainer.creature+'! Das ist sehr effektiv!';
      if(b.enemyHp<=0){setTimeout(()=>{if(battle===b)endBattle(true);},560);return;}
      setTimeout(()=>{if(battle!==b)return;retaliate(()=>{
        if(battle!==b)return;
        if(b.allyHp<=0){endBattle(false);return;}
        b.question++;b.locked=false;renderQuestion();
      });},300);
    },490);
  }
  function retaliate(done){
    const b=battle;
    battleEffect('counter','−'+[0,8,12,15][b.trainer.tier]);effect(240,'sawtooth');
    setTimeout(()=>{
      if(battle!==b)return;
      b.allyHp=Math.max(0,b.allyHp-[0,8,12,15][b.trainer.tier]);
      battleHud();
      if(b.allyHp>0)$('battle-log').textContent=b.trainer.creature+' antwortet! '+starter.name+' hat noch '+b.allyHp+' KP.';
      done();
    },480);
  }
  function endBattle(won){
    const t=battle.trainer;const first=won&&!defeated.has(t.id);battle=null;
    if(first){defeated.add(t.id);score+=200;save();}
    $('result-eyebrow').textContent=won?'Arena geschafft · '+t.region.name:'Neuer Versuch möglich';
    $('result-title').textContent=won?(t.creature+' besiegt!'):(starter.name+' braucht eine Pause');
    $('result-body').textContent=won?
      (first?'Sehr gut! '+t.name+' ist besiegt. '+defeated.size+' von 20 Personen geschafft. Punkte: '+score+'.':'Trainingskampf gewonnen. Punkte: '+score+'.'):
      ('Die Antworten sind gleich wieder verfügbar. Dein Datenwesen erholt sich vor dem nächsten Kampf vollständig.');
    $('result-next').textContent=won&&defeated.size===20?'Zum Finale':'Zurück zur Karte';
    show('battle-result');setMusic('world');
  }
  function returnToWorld(){
    if(defeated.size===20){$('complete-text').textContent='Alle 20 Trainerinnen und Trainer besiegt. '+score+' Punkte gesammelt. Du beherrschst Datenstrukturen, Prüfziffern, kurze Wege und Datenkompression!';show('complete');}
    else show(null);
  }
  function openMap(){
    if(mode!=='world'&&mode!=='complete')return;
    const c=$('map-mini'),m=c.getContext('2d'),sx=c.width/WIDTH,sy=c.height/HEIGHT;
    m.clearRect(0,0,c.width,c.height);
    [[0,0,16,18,'#8dc97b'],[16,0,16,18,'#77c6d5'],[32,0,16,18,'#b4a9cc'],[0,18,24,18,'#e7bf83'],[24,18,24,18,'#72b68b']].forEach(a=>{m.fillStyle=a[4];m.fillRect(a[0]*sx,a[1]*sy,a[2]*sx,a[3]*sy);});
    m.fillStyle='#efe3b6';m.fillRect(0,18*sy,c.width,4);m.fillRect(16*sx,0,4,18*sy);m.fillRect(32*sx,0,4,18*sy);m.fillRect(24*sx,18*sy,4,18*sy);
    trainers.forEach(t=>{m.fillStyle=defeated.has(t.id)?'#427d70':'#f8f2d4';m.beginPath();m.arc((t.x+.5)*sx,(t.y+.5)*sy,defeated.has(t.id)?3:5,0,Math.PI*2);m.fill();m.strokeStyle='#314961';m.lineWidth=1.5;m.stroke();});
    m.fillStyle='#ed6169';m.beginPath();m.arc((player.x+.5)*sx,(player.y+.5)*sy,6,0,Math.PI*2);m.fill();m.strokeStyle='#fff';m.lineWidth=2;m.stroke();
    $('zone-list').replaceChildren();
    data.regions.forEach(r=>{
      const p=document.createElement('div');p.className='zone-row';
      const count=trainers.filter(t=>t.region===r&&defeated.has(t.id)).length;
      p.textContent=r.name+' · '+count+' / 4';
      $('zone-list').append(p);
    });show('world-map');
  }
  function setupControls(){
    document.querySelectorAll('[data-dir]').forEach(btn=>{
      const direction=btn.dataset.dir;
      btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);move(direction);clearInterval(moveTimer);moveTimer=setInterval(()=>move(direction),155);});
      ['pointerup','pointercancel','lostpointercapture'].forEach(event=>btn.addEventListener(event,()=>clearInterval(moveTimer)));
      btn.addEventListener('click',e=>e.preventDefault());
    });
    document.addEventListener('keydown',e=>{
      if(codes[e.code]){e.preventDefault();if(!e.repeat)move(codes[e.code]);}
      else if(e.code==='Space'||e.code==='Enter'){if(mode==='world'){e.preventDefault();nearest();}}
      else if(e.code==='Escape'){if(mode==='dialogue'||mode==='world-map')show(null);}
    });
    let start=null;
    $('map').addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};});
    $('map').addEventListener('pointerup',e=>{
      if(mode!=='world'||!start)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(Math.abs(dx)+Math.abs(dy)>36){move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));start=null;return;}
      const rect=$('map').getBoundingClientRect(),cam=camera(rect.width,rect.height);
      const wx=Math.floor((e.clientX-rect.left+cam.x)/TILE),wy=Math.floor((e.clientY-rect.top+cam.y)/TILE);
      const t=trainers.find(t=>t.x===wx&&t.y===wy);
      if(t&&Math.abs(t.x-player.x)+Math.abs(t.y-player.y)<=1)openDialogue(t);
      start=null;
    });
    $('talk').addEventListener('click',nearest);
    $('map-button').addEventListener('click',openMap);$('map-action').addEventListener('click',openMap);
    $('map-close').addEventListener('click',()=>show(null));
    $('dialogue-close').addEventListener('click',()=>show(null));
    $('challenge').addEventListener('click',beginBattle);
    $('result-next').addEventListener('click',returnToWorld);
    $('complete-map').addEventListener('click',()=>show(null));
    $('complete-restart').addEventListener('click',reset);
    $('start').addEventListener('click',()=>{ensureAudio();if(starter){show(null);setMusic('world');toast('Willkommen zurück!');}else{renderStarters();show('starters');setMusic('world');}});
    $('new-save').addEventListener('click',()=>{ensureAudio();reset();});
    $('sound-button').addEventListener('click',()=>{
      soundOn=!soundOn;const b=$('sound-button');b.textContent=soundOn?'♫':'♪̸';b.title=soundOn?'Ton ausschalten':'Ton einschalten';b.setAttribute('aria-label',b.title);
      if(soundOn){ensureAudio();setMusic(mode==='battle'?'battle':'world');}else{clearInterval(musicTimer);musicTimer=null;}
    });
  }
  function ensureAudio(){
    if(!soundOn)return;
    try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();}catch(e){soundOn=false;}
  }
  function tone(frequency,kind='triangle',duration=.11,volume=.026){
    if(!soundOn||!audio||audio.state!=='running')return;
    const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    oscillator.type=kind;oscillator.frequency.setValueAtTime(frequency,now);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    oscillator.connect(gain);gain.connect(audio.destination);
    oscillator.start(now);oscillator.stop(now+duration+.01);
  }
  function effect(frequency,kind){tone(frequency,kind,.13,.035);}
  function setMusic(which){
    if(musicMode===which&&musicTimer)return;
    musicMode=which;clearInterval(musicTimer);musicTimer=null;
    if(!soundOn)return;
    const sequence=which==='battle'?notesFight:notesWorld;
    musicTimer=setInterval(()=>{
      const i=musicTick++%sequence.length;
      tone(sequence[i],i%4===0?'square':'triangle',.17,.013);
      if(i%4===0)tone(sequence[i]/2,'sine',.25,.007);
    },which==='battle'?205:270);
  }
  function init(){
    readSave();
    $('start').textContent=starter?'Abenteuer fortsetzen':'Abenteuer starten';
    $('new-save').hidden=!starter;
    document.querySelectorAll('[data-intro]').forEach((c,i)=>monster(c,starters[i],i));
    setupControls();resize();window.addEventListener('resize',resize);
    setInterval(()=>{if(mode==='world'){worldFrame=(worldFrame+1)%30;drawWorld();}},320);
    refreshHud();
  }
  init();
})();
