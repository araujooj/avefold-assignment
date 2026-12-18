import {reduce,ink} from './motion.js';

const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>t*t*(3-2*t);

export function createOverview(stage,getPlate,promote){
  const panel=$('#overview'),spread=$('#spread'),fallback=$('#fallback');
  const article=stage.querySelector('article');
  const [prev,choose,next,cancel]=panel.querySelectorAll('button');
  let cards=[],active=0,sign=1,progress=0,pan=0,raised=[];
  let state='reading',frame=0,press=null;
  // Finish an open list in HTML if the optional renderer arrives mid-selection.
  const plate=()=>fallback.hidden&&stage.classList.contains('rendered')?getPlate():null;
  const ready=()=>state==='open';

  function pose(t,pull=0,chosen=-1){
    progress=t;
    plate()?.pose(t,sign,pan,raised,pull,chosen);
  }
  function animate(ms,step,done=()=>{}){
    cancelAnimationFrame(frame);
    if(reduce.matches||!plate()){step(1);done();return}
    const start=performance.now();
    function tick(now){
      const t=clamp((now-start)/ms);
      step(t);
      if(t<1)frame=requestAnimationFrame(tick);
      else done();
    }
    frame=requestAnimationFrame(tick);
  }
  function preview(i,immediate=false){
    if(i<0||i>=cards.length)return;
    active=i;
    const item=cards[i];
    $('.preview .meta').textContent=pad(i+1)+' / '+pad(cards.length)+'   ·   '+item.name;
    $('.preview h2').textContent=item.title;
    $('.preview p').textContent=item.summary;
    choose.textContent=i===cards.length-1?'Return to card':'Bring to front';
    prev.disabled=i===(sign===1?0:cards.length-1);
    next.disabled=i===(sign===1?cards.length-1:0);
    for(const button of fallback.children)button.removeAttribute('aria-current');
    fallback.children[i]?.setAttribute('aria-current','true');
    const target=cards.map((_,n)=>Number(n===i));
    if(immediate){raised=target;pan=i;return}
    const from=raised,start=pan;
    animate(230,t=>{
      const u=1-(1-t)**3;
      pan=start+(i-start)*u;
      raised=target.map((value,n)=>from[n]+(value-from[n])*u);
      pose(1);
    });
  }
  function clear(){
    cancelAnimationFrame(frame);
    state='reading';
    press=null;
    panel.hidden=fallback.hidden=true;
    fallback.replaceChildren();
    delete document.documentElement.dataset.browse;
    article.inert=false;
    stage.classList.remove('pick');
    spread.setAttribute('aria-expanded','false');
    progress=0;
    getPlate()?.pose(0,1,0,[]);
  }
  function close(i=cards.length-1){
    if(!ready()&&state!=='opening')return;
    state='closing';
    const changed=i!==cards.length-1;
    const start=progress;
    panel.hidden=true;
    stage.classList.remove('pick');
    let moved=false;
    animate(changed?1130:720,t=>{
      if(!changed){pose(start*(1-smooth(t)));return}
      // Keep the chosen sheet clear until it reaches the outside slot.
      if(t<.66){
        pose(1-.52*smooth(t/.66),t/.66,i);
      }else{
        if(!moved){
          moved=true;
          getPlate()?.reorder(i);
          promote(i);
        }
        pose(.48*(1-smooth((t-.66)/.34)));
      }
    },()=>{
      clear();
      if(changed)ink();
      (changed?$('h1'):spread).focus({preventScroll:true});
    });
  }
  function useFallback(){
    fallback.hidden=false;
    fallback.replaceChildren(...cards.map((item,i)=>{
      const button=document.createElement('button');
      button.className='action';
      button.textContent=pad(i+1)+'  /  '+item.name;
      button.onfocus=()=>preview(i);
      button.onclick=()=>close(i);
      return button;
    }));
  }
  function open(items,direction=1){
    if(state!=='reading')return;
    cards=items;
    sign=plate()?direction:1;
    prev.setAttribute('aria-label',sign===1?'Previous card':'Next card');
    next.setAttribute('aria-label',sign===1?'Next card':'Previous card');
    state='opening';
    article.inert=true;
    document.documentElement.dataset.browse='true';
    spread.setAttribute('aria-expanded','true');
    if(!plate())useFallback();
    preview(cards.length-1,true);
    const start=progress;
    animate(840*(1-start)+1,t=>pose(start+(1-start)*t),()=>{
      state='open';
      panel.hidden=false;
      choose.focus({preventScroll:true});
    });
  }
  function scrub(t,direction,count){
    if(state!=='reading'||!plate())return;
    cancelAnimationFrame(frame);
    sign=direction;
    pan=count-1;
    raised=[];
    pose(t);
  }
  function release(){
    if(state!=='reading'||!progress)return;
    const start=progress;
    animate(300,t=>pose(start*(1-smooth(t))));
  }
  function hit(e){return plate()?.pick(e.clientX,e.clientY)}
  stage.addEventListener('pointermove',e=>{
    if(!ready()||press||e.pointerType==='touch')return;
    const i=hit(e);
    stage.classList.toggle('pick',i!==undefined);
    if(i!==undefined&&i!==active)preview(i);
  });
  stage.addEventListener('pointerdown',e=>{
    if(!ready()||!e.isPrimary||e.button!==0)return;
    stage.setPointerCapture(e.pointerId);
    press={id:e.pointerId,x:e.clientX,y:e.clientY,index:hit(e)};
  });
  stage.addEventListener('pointerup',e=>{
    if(!ready()||press?.id!==e.pointerId)return;
    const dx=e.clientX-press.x;
    if(Math.abs(dx)>34)preview(active-Math.sign(dx)*sign);
    else if(press.index!==undefined&&Math.abs(e.clientY-press.y)<16)close(press.index);
    press=null;
  });
  stage.addEventListener('lostpointercapture',()=>press=null);
  stage.querySelector('canvas').addEventListener('webglcontextlost',()=>{
    if(state!=='reading')clear();
  });
  prev.onclick=()=>preview(active-sign);
  next.onclick=()=>preview(active+sign);
  choose.onclick=()=>close(active);
  cancel.onclick=()=>close();
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){close();return}
    if(!ready()||e.target.closest('.themes'))return;
    const step={ArrowLeft:active-sign,ArrowRight:active+sign,Home:0,End:cards.length-1}[e.key];
    if(step!==undefined){
      e.preventDefault();
      preview(step);
      choose.focus({preventScroll:true});
    }
  });
  return {open,clear,scrub,release,get busy(){return state!=='reading'}};
}
