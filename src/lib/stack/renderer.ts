import { $ } from '../dom.ts';
import type { Sheet } from './types.ts';
import {
  WebGLRenderer,
  PerspectiveCamera,
  Scene,
  Group,
  Mesh,
  MeshStandardMaterial,
  DirectionalLight,
  AmbientLight,
  BufferGeometry,
  Float32BufferAttribute,
  Raycaster,
  Vector2,
  CanvasTexture,
  SRGBColorSpace,
  MeshBasicMaterial,
  PlaneGeometry,
} from 'three';
import plate from '../../../docs/design/card/plate.json';
import { createPrints } from './print.ts';

// A sheet has three 5-unit layers. Keep the spacing tied to the real depth.
const SHEET_DEPTH = 24;
const PACKED_GAP = SHEET_DEPTH + 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
function ease(t: number, a: number, b: number) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}

export function mountPlate(stage: HTMLElement) {
  const canvas = $<HTMLCanvasElement>('canvas', stage);
  const deck = $('.deck');
  let stride = 0,
    spreadHeight = 0;
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene(),
    camera = new PerspectiveCamera(40, 1, 10, 4000);
  const ray = new Raycaster();
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(plate.positions, 3));
  shape.setIndex(plate.indices);
  shape.computeVertexNormals();
  // Reverse the horizontal UV axis for a print read from behind the blank.
  const uv = [];
  for (let i = 0; i < plate.positions.length; i += 3)
    uv.push(0.5 - plate.positions[i] / 840, 0.5 + plate.positions[i + 1] / 492);
  shape.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  const paper = new MeshStandardMaterial({ roughness: 0.92 });
  const film = new MeshStandardMaterial({ roughness: 0.32 });
  const backing = new MeshStandardMaterial({ roughness: 0.64 });
  const key = new DirectionalLight(0xfff8f0, 1.65);
  key.position.set(-3, 6, 6);
  const fill = new DirectionalLight(0xb3cfff, 0.58);
  fill.position.set(2, -5, 2);
  scene.add(key, fill, new AmbientLight(0xffffff, 1.8));

  const shadowShape = new PlaneGeometry(1, 1);
  const spot = document.createElement('canvas');
  spot.width = spot.height = 128;
  const ctx = spot.getContext('2d');
  if (!ctx) return null;
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#061238');
  fade.addColorStop(1, '#06123800');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const shadowMap = new CanvasTexture(spot);
  const sheets: ReturnType<typeof makeSheet>[] = [];
  const prints = new Map<string, MeshBasicMaterial>();
  let w = 0,
    h = 0,
    dark = false,
    tiltX = 0,
    tiltY = 0;
  let startX = 0,
    startY = 0;
  let turn = 0,
    sign = 1,
    selection = -1,
    transfer = 0,
    center = 0;
  const print = createPrints(resetPrints);
  function resetPrints() {
    for (const material of prints.values()) {
      material.map?.dispose();
      material.dispose();
    }
    prints.clear();
    draw();
  }
  function reverse(card: Sheet) {
    if (!prints.has(card.art)) {
      const map = new CanvasTexture(print(card, dark, h > w));
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      prints.set(card.art, new MeshBasicMaterial({ map }));
    }
    return prints.get(card.art)!;
  }
  function makeSheet(card: Sheet) {
    const pivot = new Group(),
      layers = new Group();
    pivot.add(layers);
    const front = new Mesh(shape, paper),
      core = new Mesh(shape, film),
      back = new Mesh<BufferGeometry, MeshStandardMaterial | MeshBasicMaterial>(shape, backing);
    core.position.set(0, -7, -5);
    back.position.set(0, -13, -10);
    layers.add(front, core, back);
    const shadow = new Mesh(
      shadowShape,
      new MeshBasicMaterial({
        map: shadowMap,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(pivot, shadow);
    return { card, pivot, layers, back, shadow, lift: 0 };
  }
  function setDeck(cards: Sheet[]) {
    // Keep each physical mesh attached to its memory across links, shuffles
    // and browser history changes.
    const existing = new Map(sheets.map((sheet) => [sheet.card.id, sheet]));
    sheets.length = 0;
    for (const card of cards) {
      const sheet = existing.get(card.id) ?? makeSheet(card);
      existing.delete(card.id);
      sheet.card = card;
      sheet.pivot.userData.index = sheets.length;
      sheets.push(sheet);
    }
    for (const { pivot, shadow } of existing.values()) {
      scene.remove(pivot, shadow);
      shadow.material.dispose();
    }
    selection = -1;
    transfer = 0;
    draw();
  }
  function setLight(value: boolean) {
    dark = value;
    paper.color.set(dark ? 0x122044 : 0xfffdf4);
    film.color.set(dark ? 0x55dcff : 0x2b53f4);
    film.emissive.set(dark ? 0x2364e5 : 0x000434);
    backing.color.set(dark ? 0x284c9e : 0xc4c7da);
    resetPrints();
  }

  // Rotate the whole packet to its edge, then separate its layers. Only the
  // chosen sheet clears the pack vertically before it crosses other slots.
  function draw() {
    if (!w || !sheets.length) return;
    const last = sheets.length - 1;
    const aligned = ease(turn, 0, 0.46),
      fan = ease(turn, 0.54, 1);
    const spread = innerWidth;
    const mobile = spread <= 760;
    const slots = Math.min(last + 1, mobile ? 3 : 5);
    const mid = (slots - 1) / 2;
    const focus = mobile ? center : Math.max(mid, Math.min(last - mid, center));
    const spacing = h > w ? 0.82 : sign < 0 ? 0.83 : 0.72;
    const size = Math.min(
      w * 0.6,
      (spread * 0.91) / (1 + (slots - 1) * spacing),
      h > w ? 240 : 510,
      mobile ? (Math.max(128, (innerHeight - 330) / 1.2) * w) / h : Infinity,
    );

    const lift = ease(transfer, 0, 0.32) * (1 - ease(transfer, 0.62, 1));
    const scale = mix(
      mix(1, 0.64, aligned) + fan * (size / w - 0.64),
      Math.min(size / w, 0.39),
      lift,
    );
    const cross = ease(transfer, 0.33, 0.61);
    const angle =
      sign * ((aligned * Math.PI) / 2 + 0.76 * fan) + (turn ? startY : tiltY) * (1 - aligned);
    stride = size * spacing;
    // In the spread the HTML reading face still measures the full sheet.
    // Lay out the mobile preview below the scaled meshes instead.
    const height = Math.round((h * size) / w);
    if (height !== spreadHeight) {
      spreadHeight = height;
      deck.style.setProperty('--spread-height', height + 'px');
    }
    // Keep both the chosen slot and the front in frame during a long shuffle.
    const windowCenter = mix(focus, mobile ? last : Math.max(mid, last - mid), cross);
    const compression = 1 - lift * 0.42;
    // Keep all edges distinct, including sheets hidden under the reading face.
    // Compress very long packs to fit the viewport while they turn.
    const pitch = Math.min(SHEET_DEPTH + 15, (spread * 0.7) / (last + 1) / 0.64);
    const gap = mix(PACKED_GAP, pitch, aligned * (1 - fan));
    const thickness = Math.min(1, gap / PACKED_GAP);
    const sightline = Math.atan2(size * 0.35, camera.position.z);
    for (const [i, sheet] of sheets.entries()) {
      const { pivot, layers, back, shadow } = sheet;
      const chosen = i === selection;
      const order = i + (chosen ? last - i : i > selection && selection >= 0 ? -1 : 0) * cross;
      const depth = last - order;
      const rank = order - windowCenter;
      const stagger = Math.min(depth, 6) * (1 - aligned);
      pivot.visible = depth <= 6 || aligned > 0;
      shadow.visible = false;
      if (!pivot.visible) continue;
      const hover = sheet.lift * fan * (1 - lift);
      const packed = (depth - last * 0.5 * aligned) * gap;
      const offset = mix(packed, 0, fan) * scale;
      const slot = (rank * stride * compression - size * sightline * 0.3) * fan;
      // Earlier sheets can leave the field of view as the reader pans.
      const offsetX = sign * slot - offset * Math.sin(angle);
      if (Math.abs(offsetX) > spread / 2 + w * scale) {
        pivot.visible = false;
        continue;
      }
      const vertical = (chosen ? 0.56 : -0.56) * h * scale * lift;
      const height = h * scale;
      // Turn outer sheets slightly toward the eye so the next label stays visible.
      const toe = Math.atan2(offsetX, camera.position.z) * fan;
      const baseline = fan * h * (h > w ? 0.016 : 0.055);
      pivot.position.set(
        offsetX + (stagger * 5 * w) / 840,
        (-stagger * 16 * h) / 492 + baseline + hover * height * 0.15 + vertical,
        -offset * Math.cos(angle) + hover * size * 0.095,
      );
      pivot.rotation.set(
        -(turn ? startX : tiltX) * (1 - aligned) - 0.095 * fan,
        angle - toe + sign * hover * 0.22,
        -stagger * 0.012,
        'XYZ',
      );
      pivot.scale.setScalar(scale);
      layers.scale.set(w / 840, h / 492, (SHEET_DEPTH / 15) * thickness);
      back.material = turn >= 0.39 ? reverse(sheet.card) : backing;
      shadow.visible = fan > 0;
      if (shadow.visible) {
        shadow.position.set(
          offsetX,
          -height * 0.52 + baseline + Math.min(0, vertical),
          -size * 0.23,
        );
        shadow.scale.set(size * (0.92 + hover * 0.25), height * 0.28, 1);
        shadow.material.opacity = fan * (dark ? 0.68 : 0.29) * (1 - hover * 0.43);
      }
    }
    renderer.render(scene, camera);
    // CSS uses a downward Y axis. Conjugate the actual front mesh transform
    // so its selectable type and links stay registered all the way to 90°.
    const front = sheets[last].pivot.matrixWorld.elements;
    const flip = [1, -1, 1, 1];
    const css = front.map((v, i) => v * flip[i % 4] * flip[Math.floor(i / 4)]);
    stage.style.setProperty(
      '--pose',
      'perspective(var(--perspective)) matrix3d(' + css.join(',') + ')',
    );
    stage.style.setProperty('--shade', String(1 - aligned));
    stage.classList.toggle('reverse', turn >= 0.46);
  }

  function resize() {
    const portrait = h > w;
    w = stage.clientWidth;
    h = stage.clientHeight;
    const distance = parseFloat(getComputedStyle(stage).getPropertyValue('--perspective'));
    const width = Math.max(innerWidth, w * 1.24),
      height = h * 1.35;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(width, height);
    camera.position.z = distance;
    camera.aspect = width / height;
    camera.fov = (2 * Math.atan((0.5 * height) / distance) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    if (portrait !== h > w) resetPrints();
    else draw();
  }
  function pick(x: number, y: number): number | undefined {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2((2 * (x - box.left)) / box.width - 1, 1 - (2 * (y - box.top)) / box.height),
      camera,
    );
    const targets = sheets.filter((s) => s.pivot.visible).map((s) => s.layers);
    return ray.intersectObjects(targets, true)[0]?.object.parent?.parent?.userData.index;
  }
  resize();
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);
  stage.classList.add('rendered');
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stage.classList.remove('rendered');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    resize();
    stage.classList.add('rendered');
  });
  return {
    setLight,
    setDeck,
    pick,
    get stride() {
      return stride;
    },
    rotate(x: number, y: number) {
      tiltX = x;
      tiltY = y;
      draw();
    },
    pose(
      progress: number,
      direction: number,
      pan: number,
      raised: number[],
      pull = 0,
      chosen = -1,
    ) {
      // Carry the release angle into the turn. Return to a level face.
      if (!turn && progress) {
        startX = tiltX;
        startY = tiltY;
      }
      if (progress >= 0.46) {
        startX = startY = 0;
      }
      turn = progress;
      sign = direction;
      selection = chosen;
      transfer = pull;
      center = pan;
      sheets.forEach((s, i) => (s.lift = raised[i] || 0));
      draw();
    },
  };
}
