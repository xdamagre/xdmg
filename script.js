const { Engine, Render, Runner, Bodies, Body, World, Constraint, Vector, Events } = Matter;

// ─────────────────────────────────────────────
// ⚙️  CONFIGURACIÓ — canvia aquí les constants
// ─────────────────────────────────────────────

const CFG = {
  // Nombre de formes (el resultat serà avgShapes ± 2)
  avgShapes: 15,

  // Mida dels blocs (en px, per a pantalla de 800px; s'escala automàticament)
  minSizeBase: 200,
  maxSizeBase: 300,

  // Arrodoniment de les cantonades (0 = quadrat, 0.5 = molt arrodonit)
  chamfer: 0.5,

  // Velocitat inicial cap a l'esquerra
  initialVelocityX: -100,
  // Variació vertical aleatòria
  initialVelocityYRange: 1,

  // Velocitat angular inicial màxima
  angularVelocity: 0.05,

  // Física dels blocs
  restitution: 0.6,   // rebot (0 = no rebota, 1 = rebot perfecte)
  friction: 0.1,
  frictionAir: 0.04,  // fregament amb l'aire (més alt = frena més)

  // Atracció del bloc ancla cap al centre de la pantalla
  anchorAttraction: 1.5,

  // Atracció dels altres blocs cap a l'ancla
  bodyAttraction: 1.5,

  // Distància mínima per aplicar atracció (evita stutter en contacte)
  minAttractionDist: 100,

  // Distància fora de la pantalla per fer wrap horitzontal
  wrapMargin: 300,
};

// ─────────────────────────────────────────────

const engine = Engine.create();
const world = engine.world;
engine.world.gravity.y = 0;

const render = Render.create({
  element: document.body,
  engine: engine,
  options: {
    width: window.innerWidth,
    height: window.innerHeight,
    wireframes: false,
    background: 'transparent'
  }
});

Render.run(render);
Runner.run(Runner.create(), engine);

let centerX = window.innerWidth / 2;
let centerY = window.innerHeight / 2;

// Parets dalt i baix
const thickness = 150;
const topWall = Bodies.rectangle(window.innerWidth / 2, -thickness / 2, window.innerWidth * 4, thickness, { isStatic: true, render: { visible: false } });
const bottomWall = Bodies.rectangle(window.innerWidth / 2, window.innerHeight + thickness / 2, window.innerWidth * 4, thickness, { isStatic: true, render: { visible: false } });
World.add(world, [topWall, bottomWall]);

// Utils
function randomBetween(min, max) { return Math.random() * (max - min) + min; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// Imatges i etiquetes
const imageData = [
  { src: 'img/img1.png',  label: 'Catifa' },
  { src: 'img/img2.png',  label: 'Jaqueta' },
  { src: 'img/img3.png',  label: 'Ornament' },
  { src: 'img/img4.png',  label: 'Manuscrit' },
  { src: 'img/img5.png',  label: 'Marc' },
  { src: 'img/img6.png',  label: 'Night Garden' },
  { src: 'img/img7.png',  label: 'Miranda' },
  { src: 'img/img8.png',  label: 'Hotline TNT' },
  { src: 'img/img9.png',  label: 'Peix' },
  { src: 'img/img10.png', label: 'CHB' },
  { src: 'img/img11.png', label: 'الظلام' },
  { src: 'img/img12.png', label: '36 Days of Type' },
  { src: 'img/img13.png', label: 'Catifa II' },
  { src: 'img/img14.png', label: 'Desire To Create' },
  { src: 'img/img15.png', label: 'Cal·ligrafia' },
  { src: 'img/img16.png', label: 'Carl Perkins' },
  { src: 'img/img17.png', label: 'Kaitlin & Sean' },
  { src: 'img/img18.png', label: 'January 2024' },
  { src: 'img/img19.png', label: 'Shape Collection' },
];

const numberOfShapes = randomInt(CFG.avgShapes - 2, CFG.avgShapes + 2);
const shapes = [];
const labels = [];

const sizeScale = Math.min(window.innerWidth, window.innerHeight) / 800;
const minSize = Math.max(60, CFG.minSizeBase * sizeScale);
const maxSize = Math.max(120, CFG.maxSizeBase * sizeScale);

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

async function init() {
  const shuffled = [...imageData].sort(() => Math.random() - 0.5).slice(0, numberOfShapes);

  for (let i = 0; i < shuffled.length; i++) {
    const { src, label } = shuffled[i];
    const img = await loadImage(src);

    const rectW = randomBetween(minSize, maxSize);
    const rectH = randomBetween(minSize, maxSize);
    const xScale = rectW / (img.naturalWidth || rectW);
    const yScale = rectH / (img.naturalHeight || rectH);

    const x = randomBetween(rectW, window.innerWidth - rectW);
    const y = randomBetween(rectH + 60, window.innerHeight - rectH);

    const chamferR = Math.min(rectW, rectH) * CFG.chamfer;
    const rect = Bodies.rectangle(x, y, rectW, rectH, {
      chamfer: { radius: chamferR },
      restitution: CFG.restitution,
      friction: CFG.friction,
      frictionAir: CFG.frictionAir,
      angle: Math.random() * Math.PI * 2,
      render: { sprite: { texture: src, xScale, yScale } }
    });

    Body.setVelocity(rect, { x: randomBetween(CFG.initialVelocityX-70, CFG.initialVelocityX+70), y: randomBetween(-CFG.initialVelocityYRange, CFG.initialVelocityYRange) });
    Body.setAngularVelocity(rect, randomBetween(-CFG.angularVelocity, CFG.angularVelocity));
    shapes.push(rect);

    const el = document.createElement('div');
    el.className = 'block-label';
    el.textContent = label;
    document.body.appendChild(el);
    labels.push({ el, body: rect });
  }

  World.add(world, shapes);
  setupPhysics();
  animateLabels();
}

function animateLabels() {
  for (const { el, body } of labels) {
    el.style.transform = `translate(${body.position.x}px, ${body.position.y}px) rotate(${body.angle}rad)`;
  }
  requestAnimationFrame(animateLabels);
}

init();

function setupPhysics() {

Events.on(engine, 'beforeUpdate', () => {
  if (shapes.length === 0) return;

  const cx = centerX;
  const cy = centerY;

  // Wrap horitzontal
  for (const s of shapes) {
    if (s.position.x < -CFG.wrapMargin) Body.setPosition(s, { x: window.innerWidth + CFG.wrapMargin, y: s.position.y });
    if (s.position.x > window.innerWidth + CFG.wrapMargin) Body.setPosition(s, { x: -CFG.wrapMargin, y: s.position.y });
  }

  // Ancla: el bloc més proper al centre
  let anchor = shapes[0];
  let minD = Infinity;
  for (const s of shapes) {
    const d = Math.hypot(s.position.x - cx, s.position.y - cy);
    if (d < minD) { minD = d; anchor = s; }
  }

  // Ancla atreta cap al centre
  const adx = cx - anchor.position.x;
  const ady = cy - anchor.position.y;
  const adist = Math.hypot(adx, ady);
  if (adist > 1) {
    const force = CFG.anchorAttraction * anchor.mass * adist * 0.000002;
    Body.applyForce(anchor, anchor.position, {
      x: (adx / adist) * force,
      y: (ady / adist) * force
    });
  }

  // Resta atretes cap a l'ancla
  for (const s of shapes) {
    if (s === anchor) continue;
    const dx = anchor.position.x - s.position.x;
    const dy = anchor.position.y - s.position.y;
    const dist = Math.hypot(dx, dy);
    if (dist < CFG.minAttractionDist) continue;
    const force = CFG.bodyAttraction * s.mass * dist * 0.000001;
    Body.applyForce(s, s.position, {
      x: (dx / dist) * force,
      y: (dy / dist) * force
    });
  }
});

let dragConstraint = null;

function getPos(e) {
  return e.touches
    ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
    : { x: e.clientX, y: e.clientY };
}

function startDrag(pos) {
  for (const shape of shapes) {
    if (Matter.Bounds.contains(shape.bounds, pos)) {
      const localPoint = Vector.sub(pos, shape.position);
      dragConstraint = Constraint.create({
        pointA: { x: pos.x, y: pos.y },
        bodyB: shape,
        pointB: localPoint,
        stiffness: 0.1,
        render: { visible: false }
      });
      World.add(world, dragConstraint);
      break;
    }
  }
}

function moveDrag(pos) {
  if (dragConstraint) dragConstraint.pointA = { x: pos.x, y: pos.y };
}

function endDrag() {
  if (dragConstraint) { World.remove(world, dragConstraint); dragConstraint = null; }
}

render.canvas.addEventListener('mousedown', e => startDrag(getPos(e)));
window.addEventListener('mousemove', e => moveDrag(getPos(e)));
window.addEventListener('mouseup', endDrag);

render.canvas.addEventListener('touchstart', e => { e.preventDefault(); startDrag(getPos(e)); }, { passive: false });
window.addEventListener('touchmove', e => { e.preventDefault(); moveDrag(getPos(e)); }, { passive: false });
window.addEventListener('touchend', endDrag);

} // end setupPhysics

window.addEventListener('resize', () => {
  centerX = window.innerWidth / 2;
  centerY = window.innerHeight / 2;
  render.canvas.width = window.innerWidth;
  render.canvas.height = window.innerHeight;
  render.options.width = window.innerWidth;
  render.options.height = window.innerHeight;
});