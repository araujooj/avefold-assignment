import {mountPlate} from './renderer.js';
import {changeSheet,parallax,preload,reduce} from './motion.js';
import {createOverview} from './overview.js';
const notes=NOTES,profile=PROFILE;
const $=s=>document.querySelector(s);
const root=document.documentElement;
const stage=$('.stage');
const modal=$('dialog');
const [job,city]=profile.role.split(' · ');
const names={index:'Profile',niv:'Niv',vectorvest:'VectorVest',bundleiq:'bundleIQ','connected-writing':'Connected writing'};
const art={index:'head',niv:'film',vectorvest:'paper',bundleiq:'sky','connected-writing':'weave'};
const pad=n=>String(n).padStart(2,'0');
const isNote=id=>Object.hasOwn(notes,id);
const arrow='<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
const indexHash=location.hash.slice(1);
let route=[isNote(indexHash)?indexHash:'index'];
if(history.state?.route?.every(isNote)&&history.state.route.at(-1)===route[0])route=history.state.route;
// The trail records visits. The stack holds physical sheets, including repeats.
// Moving one to the front records a visit without manufacturing a new sheet.
let deck=history.state?.deck?.every(isNote)?history.state.deck:[...route];
history.replaceState({route,deck},'');
let plate;
const overview=createOverview(stage,()=>plate,index=>{
  const [id]=deck.splice(index,1);
  deck.push(id);
  route=[...route,id];
  history.pushState({route,deck},'','#'+id);
  render(false);
});
const summaries={};
function sheet(id){
  return {name:names[id],art:art[id],code:pad(Object.keys(names).indexOf(id)+1)};
}
function showStack(direction=1){
  const cards=deck.map(id=>{
    if(!summaries[id]){
      const temp=document.createElement('template');
      temp.innerHTML=notes[id].body;
      const paragraph=temp.content.querySelector('p')?.textContent||'';
      summaries[id]=paragraph.split(/(?<=\.)\s+/)[0];
    }
    return {...sheet(id),title:notes[id].title,summary:summaries[id]};
  });
  overview.open(cards,direction);
}
$('#spread').onclick=()=>showStack();
function render(moveFocus=true){
  const id=route.at(-1), note=notes[id], home=id==='index';
  stage.classList.toggle('note',!home);
  stage.dataset.study=art[id];
  plate?.setDeck(deck.map(sheet));
  $('.deck').style.setProperty('--depth',Math.min(6,deck.length-1));
  $('#spread .count').textContent=pad(deck.length);
  $('#record').textContent='MX–'+pad(Object.keys(names).indexOf(id)+1)+' / '+names[id];
  $('#location').textContent=home?city:'Memory '+pad(route.length);
  $('#content').innerHTML='<h1 tabindex="-1"></h1>'+(home?
    '<p class="role">'+job+'</p><div class="skills">'+profile.skills.map((s,i)=>
      '<a href="'+s.href+'"><span class="meta">'+pad(i+1)+'</span>'+s.text+arrow+'</a>'
    ).join('')+'</div>':note.body);
  $('#content h1').textContent=note.title;
  for(const a of document.querySelectorAll('#content a[href$=".md"]')){
    a.href='#'+a.getAttribute('href').slice(0,-3);
  }
  $('#trail .count').textContent=pad(route.length);
  $('#trail .marks').innerHTML='<i></i>'.repeat(Math.min(route.length,5));
  $('#back').hidden=route.length===1;
  $('#home').hidden=home;
  $('.stage .barcode').hidden=!home||route.length>1;
  document.title=note.title+' · Memex';
  if(moveFocus){
    $('#content h1').focus({preventScroll:true});
    if($('.deck').getBoundingClientRect().top<0)$('.deck').scrollIntoView({block:'start'});
  }
}
function visit(id){
  if(overview.busy)overview.clear();
  if(!isNote(id)||id===route.at(-1))return;
  route=[...route,id];
  deck=[...deck,id];
  history.pushState({route,deck},'','#'+id);
  changeSheet(render,true);
}
document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="#"]');
  if(!anchor||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  visit(anchor.hash.slice(1));
});
window.addEventListener('popstate',event=>{
  modal.close();
  overview.clear();
  const previousLength=route.length;
  const id=location.hash.slice(1);
  route=event.state?.route||[isNote(id)?id:'index'];
  deck=event.state?.deck||[...route];
  changeSheet(render,route.length>previousLength);
});
$('#back').onclick=()=>history.back();
$('#home').onclick=()=>route[0]==='index'?history.go(1-route.length):visit('index');
$('#trail').onclick=()=>{
  $('ol').replaceChildren(...route.map((id,i)=>{
    const item=document.createElement('li');
    const btn=document.createElement('button');
    btn.innerHTML='<span class="meta">'+pad(i+1)+'</span>'+names[id];
    if(i===route.length-1)btn.setAttribute('aria-current','step');
    btn.onclick=()=>{modal.close();if(i<route.length-1)history.go(i+1-route.length)};
    item.append(btn);
    return item;
  }));
  modal.showModal();
  $('ol').scrollTop=$('ol').scrollHeight;
};
$('.dialog-bar button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
render(false);
const finishLoading=preload();
try{plate=mountPlate(stage)}catch(e){console.warn('Using the HTML surface',e)}
plate?.setDeck(deck.map(sheet));
function theme(value){
  root.dataset.theme=value;
  $('.themes input[value="'+value+'"]').checked=true;
  plate?.setLight(value==='dark');
  try{localStorage.setItem('memex-card-theme',value)}catch{}
}
$('.themes').onchange=e=>theme(e.target.value);
theme(root.dataset.theme);
finishLoading();

// A damped return keeps the pointer and the projected surface aligned.
let x=0,y=0,tx=0,ty=0,vx=0,vy=0,drag=null,loop=0,last=0;
const limit=t=>Math.min(.26,Math.max(-.26,t));
function draw(){
  if(!plate)stage.style.setProperty('--pose','perspective(var(--perspective)) rotateX('+x+'rad) rotateY('+y+'rad)');
  parallax(x,y);
  plate?.rotate(x,y);
}
function update(time){
  const dt=Math.min(1/30,(time-last)/1000);
  last=time;
  vx=(vx+(tx-x)*340*dt)*Math.exp(-24*dt);
  vy=(vy+(ty-y)*340*dt)*Math.exp(-24*dt);
  x+=vx*dt;y+=vy*dt;
  if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy)<.0005){
    x=tx;y=ty;vx=vy=loop=0;
  }else loop=requestAnimationFrame(update);
  draw();
}
function aim(a,b){
  tx=limit(a);ty=limit(b);
  if(!loop){last=performance.now();loop=requestAnimationFrame(update)}
}
stage.onpointerdown=e=>{
  if(overview.busy||reduce.matches||!e.isPrimary||e.button!==0||e.target.closest('a,button')||
    (e.pointerType==='mouse'&&e.target.closest('#content')))return;
  stage.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  stage.classList.add('dragging');
};
stage.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  aim((drag.y-e.clientY)*.003,dx*.003);
  const distance=Math.min(380,stage.clientWidth*.67);
  overview.scrub(Math.max(0,Math.min(1,(Math.abs(dx)-44)/distance)),Math.sign(dx)||1,deck.length);
  const ready=Math.abs(dx)>100;
  if(ready!==stage.classList.contains('ready')){
    stage.classList.toggle('ready',ready);
    $('.hint span').textContent=ready?'Release to view':'Drag to tilt';
  }
};
stage.onpointerup=e=>{
  if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>100)showStack(Math.sign(e.clientX-drag.x));
};
stage.onlostpointercapture=()=>{
  if(!drag)return;
  overview.release();
  drag=null;stage.classList.remove('dragging','ready');aim(0,0);
  $('.hint span').textContent='Drag to tilt';
};
reduce.onchange=()=>{
  if(drag)stage.releasePointerCapture(drag.id);
  cancelAnimationFrame(loop);
  x=y=tx=ty=vx=vy=loop=0;
  draw();
};
