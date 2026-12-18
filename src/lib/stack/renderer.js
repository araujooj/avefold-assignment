import {
  WebGLRenderer, PerspectiveCamera, Scene, Group, Mesh, MeshStandardMaterial,
  DirectionalLight, AmbientLight, BufferGeometry, Float32BufferAttribute,
  Raycaster, CanvasTexture, SRGBColorSpace, MeshBasicMaterial, PlaneGeometry
} from 'three';
import plate from '../../../docs/design/card/plate.json';
import {createPrints} from './print.js';

const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.min(1,Math.max(0,t));
function ease(t,a,b){
  const u=clamp((t-a)/(b-a));
  return u*u*(3-2*u);
}

export function mountPlate(stage){
  const canvas=stage.querySelector('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!context)return null;
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene=new Scene(), camera=new PerspectiveCamera(40,1,10,4000);
  const ray=new Raycaster();
  const shape=new BufferGeometry();
  shape.setAttribute('position',new Float32BufferAttribute(plate.positions,3));
  shape.setIndex(plate.indices);
  shape.computeVertexNormals();
  // Reverse the horizontal UV axis for a print read from behind the blank.
  const uv=[];
  for(let i=0;i<plate.positions.length;i+=3)
    uv.push(.5-plate.positions[i]/840,.5+plate.positions[i+1]/492);
  shape.setAttribute('uv',new Float32BufferAttribute(uv,2));
  const paper=new MeshStandardMaterial({roughness:.92});
  const film=new MeshStandardMaterial({roughness:.32});
  const backing=new MeshStandardMaterial({roughness:.64});
  const key=new DirectionalLight(0xfff8f0,1.65);
  key.position.set(-3,6,6);
  const fill=new DirectionalLight(0xb3cfff,.58);
  fill.position.set(2,-5,2);
  scene.add(key,fill,new AmbientLight(0xffffff,1.8));

  const shadowShape=new PlaneGeometry(1,1);
  const spot=document.createElement('canvas');
  spot.width=spot.height=128;
  const ctx=spot.getContext('2d');
  const fade=ctx.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#061238');fade.addColorStop(1,'#06123800');
  ctx.fillStyle=fade;ctx.fillRect(0,0,128,128);
  const shadowMap=new CanvasTexture(spot);
  const sheets=[],prints=new Map();
  let w=0,h=0,dark=false,tiltX=0,tiltY=0;
  let turn=0,sign=1,selection=-1,transfer=0,center=0;
  const print=createPrints(resetPrints);
  function resetPrints(){
    for(const material of prints.values()){
      material.map.dispose();
      material.dispose();
    }
    prints.clear();
    draw();
  }
  function reverse(card){
    if(!prints.has(card.art)){
      const map=new CanvasTexture(print(card,dark,h>w));
      map.colorSpace=SRGBColorSpace;
      map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
      prints.set(card.art,new MeshBasicMaterial({map}));
    }
    return prints.get(card.art);
  }
  function makeSheet(){
    const pivot=new Group(),layers=new Group();
    pivot.add(layers);
    const front=new Mesh(shape,paper),core=new Mesh(shape,film),back=new Mesh(shape,backing);
    core.position.set(0,-4,-5);
    back.position.set(0,-7,-10);
    layers.add(front,core,back);
    const shadow=new Mesh(shadowShape,new MeshBasicMaterial({
      map:shadowMap,transparent:true,depthWrite:false
    }));
    scene.add(pivot,shadow);
    return {pivot,layers,back,shadow,lift:0};
  }
  function setDeck(cards){
    while(sheets.length>cards.length){
      const {pivot,shadow}=sheets.pop();
      scene.remove(pivot,shadow);
      shadow.material.dispose();
    }
    cards.forEach((card,i)=>{
      const sheet=sheets[i]??=makeSheet();
      sheet.card=card;
      sheet.pivot.userData.index=i;
    });
    draw();
  }
  function reorder(i){
    sheets.push(...sheets.splice(i,1));
    selection=-1;
    transfer=0;
  }
  function setLight(value){
    dark=value;
    paper.color.set(dark?0x122044:0xfffdf4);
    film.color.set(dark?0x55dcff:0x2b53f4);
    film.emissive.set(dark?0x2364e5:0x000434);
    backing.color.set(dark?0x284c9e:0xc4c7da);
    resetPrints();
  }

  // Rotate the whole packet to its edge, then separate its layers. Only the
  // chosen sheet clears the pack vertically before it crosses other slots.
  function draw(){
    if(!w||!sheets.length)return;
    const last=sheets.length-1;
    const aligned=ease(turn,0,.46),fan=ease(turn,.54,1);
    const spread=innerWidth;
    const slots=Math.min(last+1,spread<=760?3:5);
    const mid=(slots-1)/2;
    const focus=Math.max(mid,Math.min(last-mid,center));
    const spacing=h>w ? .82 : sign<0 ? .83 : .72;
    const size=Math.min(w*.60,spread*.91/(1+(slots-1)*spacing),h>w?240:510);

    const lift=ease(transfer,0,.32)*(1-ease(transfer,.62,1));
    const scale=mix(mix(1,.64,aligned)+fan*(size/w-.64),Math.min(size/w,.39),lift);
    const cross=ease(transfer,.33,.61);
    const angle=sign*(aligned*Math.PI/2+.76*fan)+tiltY*(1-aligned);
    const stride=size*spacing;
    // Keep both the chosen slot and the front in frame during a long shuffle.
    const windowCenter=mix(focus,Math.max(mid,last-mid),cross);
    const compression=1-lift*.42;
    // Keep all edges distinct, including sheets hidden under the reading face.
    // Compress very long packs to fit the viewport while they turn.
    const pitch=Math.min(25.2,spread*.7/(last+1)/.64);
    const gap=mix(15.2,pitch,aligned*(1-fan));
    const thickness=Math.min(1,gap/15.2);
    const sightline=Math.atan2(size*.35,camera.position.z);
    for(const [i,sheet] of sheets.entries()){
      const {pivot,layers,back,shadow}=sheet;
      const chosen=i===selection;
      const order=i+(chosen?last-i:i>selection&&selection>=0?-1:0)*cross;
      const depth=last-order;
      const rank=order-windowCenter;
      const stagger=Math.min(depth,6)*(1-aligned);
      pivot.visible=depth<=6||aligned>0;
      shadow.visible=false;
      if(!pivot.visible)continue;
      const hover=sheet.lift*fan*(1-lift);
      const packed=(depth-last*.5*aligned)*gap;
      const offset=mix(packed,0,fan)*scale;
      const slot=(rank*stride*compression-size*sightline*.30)*fan;
      // Earlier sheets can leave the field of view as the reader pans.
      const offsetX=sign*slot-offset*Math.sin(angle);
      if(Math.abs(offsetX)>spread/2+w*scale) {pivot.visible=false;continue}
      const vertical=(chosen ? .56 : -.56)*h*scale*lift;
      const height=h*scale;
      // Turn outer sheets slightly toward the eye so the next label stays visible.
      const toe=Math.atan2(offsetX,camera.position.z)*fan;
      const baseline=fan*h*(h>w ? .016 : .055);
      pivot.position.set(
        offsetX+stagger*5*w/840,
        -stagger*10*h/492+baseline+hover*height*.15+vertical,
        -offset*Math.cos(angle)+hover*size*.095
      );
      pivot.rotation.set(
        -tiltX*(1-aligned)-.095*fan,
        angle-toe+sign*hover*.22,
        -stagger*.012, 'XYZ'
      );
      pivot.scale.setScalar(scale);
      layers.scale.set(w/840,h/492,.8*thickness);
      back.material=turn>=.39?reverse(sheet.card):backing;
      shadow.visible=fan>0;
      if(shadow.visible){
        shadow.position.set(offsetX,-height*.52+baseline+Math.min(0,vertical),-size*.23);
        shadow.scale.set(size*(.92+hover*.25),height*.28,1);
        shadow.material.opacity=fan*(dark ? .68 : .29)*(1-hover*.43);
      }
    }
    renderer.render(scene,camera);
    // CSS uses a downward Y axis. Conjugate the actual front mesh transform
    // so its selectable type and links stay registered all the way to 90°.
    const front=sheets[last].pivot.matrixWorld.elements;
    const flip=[1,-1,1,1];
    const css=front.map((v,i)=>v*flip[i%4]*flip[Math.floor(i/4)]);
    stage.style.setProperty('--pose','perspective(var(--perspective)) matrix3d('+css.join(',')+')');
    stage.style.setProperty('--shade',1-aligned);
    stage.classList.toggle('reverse',turn>=.46);
  }

  function resize(){
    const portrait=h>w;
    w=stage.clientWidth;h=stage.clientHeight;
    const distance=parseFloat(getComputedStyle(stage).getPropertyValue('--perspective'));
    const width=Math.max(innerWidth,w*1.24),height=h*1.35;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    renderer.setSize(width,height);
    camera.position.z=distance;
    camera.aspect=width/height;
    camera.fov=2*Math.atan(.5*height/distance)*180/Math.PI;
    camera.updateProjectionMatrix();
    if(portrait!==(h>w))resetPrints();else draw();
  }
  function pick(x,y){
    const box=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(x-box.left)/box.width-1,y:1-2*(y-box.top)/box.height},camera);
    const targets=sheets.filter(s=>s.pivot.visible).map(s=>s.layers);
    return ray.intersectObjects(targets,true)[0]?.object.parent.parent.userData.index;
  }
  resize();
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize',resize);
  stage.classList.add('rendered');
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    stage.classList.remove('rendered');
  });
  canvas.addEventListener('webglcontextrestored',()=>{resize();stage.classList.add('rendered')});
  return {setLight,setDeck,reorder,pick,
    rotate(x,y){tiltX=x;tiltY=y;draw()},
    pose(progress,direction,pan,raised,pull=0,chosen=-1){
      turn=progress;sign=direction;selection=chosen;transfer=pull;center=pan;
      sheets.forEach((s,i)=>s.lift=raised[i]||0);
      draw();
    }
  };
}
