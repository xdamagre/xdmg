const { Engine, Render, Runner, Bodies, Body, World, Constraint, Vector, Events } = Matter;

// ─────────────────────────────────────────────
// ⚙️  CONFIGURACIÓ — canvia aquí les constants
// ─────────────────────────────────────────────

const CFG = {
  avgShapes: 20,           // Nombre de formes (resultat serà avgShapes ± 2)
  minSizeBase: 200,       // Mida mínima (px, per a pantalla 800px; s'escala)
  maxSizeBase: 300,       // Mida màxima
  chamfer: 0.5,          // Arrodoniment cantonades (0 = quadrat, 0.5 = molt rodó)
  initialVelocityX: -150,  // Velocitat inicial cap a l'esquerra
  initialVelocityYRange: 10, // Variació vertical aleatòria
  angularVelocity: 0.3,  // Velocitat angular inicial màxima
  restitution: 0.5,       // Rebot (0 = cap, 1 = perfecte)
  friction: 0.2,
  frictionAir: 0.04,      // Fregament aire (més alt = frena més)
  anchorAttraction: 2,    // Atracció ancla → centre
  bodyAttraction: 2,      // Atracció blocs → ancla
  wrapMargin: 300,        // Distància fora pantalla per fer wrap horitzontal
  anchorHysteresis: 0.8,  // Un bloc roba l'ancla només si és X vegades més proper (0.8 = 20% més proper)

  // Blocs de navegació (CV / ☎)
  navSizeBase: 70,        // Mida base del quadrat de nav (px, per a pantalla 800px)
  navSizeMin: 70,         // Mida mínima absoluta
  navChamfer: 0.5,        // Arrodoniment cantonades del nav (0 = quadrat, 0.5 = cercle)
  navFontScale: 0.40,     // Mida del símbol respecte el quadrat
  navColor: '#e02020',    // Color de fons dels blocs de nav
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

// Blocs de navegació (CV i Contact) — sempre presents, no aleatorizats
const navBlocks = [
  { label: 'CV',  href: 'cv.html',      color: CFG.navColor },
  { label: '☎',  href: 'contact.html', color: CFG.navColor },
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

    const x = randomBetween(window.innerWidth + rectW, window.innerWidth + rectW * 4);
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

    Body.setVelocity(rect, { x: CFG.initialVelocityX, y: randomBetween(-CFG.initialVelocityYRange, CFG.initialVelocityYRange) });
    Body.setAngularVelocity(rect, randomBetween(-CFG.angularVelocity, CFG.angularVelocity));
    shapes.push(rect);

    const el = document.createElement('div');
    el.className = 'block-label';
    el.textContent = label;
    document.body.appendChild(el);

    // Corda SVG
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:visible;';
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('stroke', '#e02020');
    line.setAttribute('stroke-width', '1.5');
    document.body.appendChild(svg);
    svg.appendChild(line);

    // Posició floating de l'etiqueta (simulació elàstica)
    const tagPos = { x: rectW / 2 + 60, y: -rectH / 2 - 30 }; // offset local inicial
    const tagVel = { x: 0, y: 0 };

    labels.push({ el, svg, line, body: rect, halfW: rectW / 2, halfH: rectH / 2, tagPos, tagVel, label, imgSrc: src });
  }

  World.add(world, shapes);

  // Blocs de navegació: quadrats vermells petits amb text
  const navSize = Math.max(CFG.navSizeMin, CFG.navSizeBase * sizeScale);
  for (const nav of navBlocks) {
    const x = randomBetween(window.innerWidth + navSize, window.innerWidth + navSize * 5);
    const y = randomBetween(navSize + 60, window.innerHeight - navSize);

    // Crea canvas amb el text centrat i cantonades arrodonides
    const canvas = document.createElement('canvas');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = navSize * dpr;
    canvas.height = navSize * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const r = navSize * CFG.navChamfer;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(navSize - r, 0);
    ctx.quadraticCurveTo(navSize, 0, navSize, r);
    ctx.lineTo(navSize, navSize - r);
    ctx.quadraticCurveTo(navSize, navSize, navSize - r, navSize);
    ctx.lineTo(r, navSize);
    ctx.quadraticCurveTo(0, navSize, 0, navSize - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fillStyle = nav.color;
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.font = `bold ${navSize * CFG.navFontScale}px Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nav.label, navSize / 2, navSize / 2);
    const texture = canvas.toDataURL();

    const rect = Bodies.rectangle(x, y, navSize, navSize, {
      chamfer: { radius: navSize * CFG.chamfer },
      restitution: CFG.restitution,
      friction: CFG.friction,
      frictionAir: CFG.frictionAir,
      angle: Math.random() * Math.PI * 2,
      render: { sprite: { texture, xScale: 1 / dpr, yScale: 1 / dpr } },
      label: 'nav'
    });

    Body.setVelocity(rect, { x: CFG.initialVelocityX, y: randomBetween(-CFG.initialVelocityYRange, CFG.initialVelocityYRange) });
    Body.setAngularVelocity(rect, randomBetween(-CFG.angularVelocity, CFG.angularVelocity));

    rect._navHref = nav.href;
    shapes.push(rect);

    // Tag per al bloc de nav (sense cordill, sense label extra)
    const tagPos = { x: navSize * 0.6, y: -navSize * 0.6 };
    const tagVel = { x: 0, y: 0 };
    labels.push({ el: document.createElement('span'), svg: document.createElementNS('http://www.w3.org/2000/svg','svg'), line: document.createElementNS('http://www.w3.org/2000/svg','line'), body: rect, halfW: navSize / 2, halfH: navSize / 2, tagPos, tagVel, label: '', imgSrc: '' });
  }

  World.add(world, shapes.slice(-navBlocks.length));
  setupPhysics();
  animateLabels();
}

function animateLabels() {
  for (const { el, line, body, halfW, halfH, tagPos, tagVel } of labels) {
    const angle = body.angle;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Cantonada superior dreta del bloc en coordenades globals (punt d'ancoratge)
    // Entrem una mica cap a dins (-20px en cada eix local)
    const inset = 20;
    const anchorX = body.position.x + cos * (halfW - inset) - sin * (-(halfH - inset));
    const anchorY = body.position.y + sin * (halfW - inset) + cos * (-(halfH - inset));

    // Posició absoluta actual del tag
    const absX = anchorX + tagPos.x;
    const absY = anchorY + tagPos.y;

    // Física elàstica: ressort cap a posició de repòs + inèrcia de la velocitat del bloc
    const restX = cos * 90;  // posició de repòs: 90px a la dreta de l'ancoratge (cordill llarg)
    const restY = -sin * 10;

    const k = 0.1;    // rigidesa del ressort
    const damp = 0.8; // esmorteïment

    // Força del ressort cap al punt de repòs
    tagVel.x += (restX - tagPos.x) * k;
    tagVel.y += (restY - tagPos.y) * k;

    // Inèrcia: la velocitat del bloc empeny el tag en direcció contrària
    tagVel.x -= body.velocity.x * 0.15;
    tagVel.y -= body.velocity.y * 0.15;

    // Efecte de rotació angular
    tagVel.x -= body.angularVelocity * tagPos.y * 0.3;
    tagVel.y += body.angularVelocity * tagPos.x * 0.3;

    tagVel.x *= damp;
    tagVel.y *= damp;
    tagPos.x += tagVel.x;
    tagPos.y += tagVel.y;

    // Limita la longitud màxima del cordill
    const maxLength = 120;
    const tagDist = Math.hypot(tagPos.x, tagPos.y);
    if (tagDist > maxLength) {
      tagPos.x = (tagPos.x / tagDist) * maxLength;
      tagPos.y = (tagPos.y / tagDist) * maxLength;
      tagVel.x *= 0.3;
      tagVel.y *= 0.3;
    }

    el.style.transform = `translate(${absX}px, ${absY}px) translate(-50%, -50%)`;

    line.setAttribute('x1', anchorX);
    line.setAttribute('y1', anchorY);
    line.setAttribute('x2', absX);
    line.setAttribute('y2', absY);
  }
  requestAnimationFrame(animateLabels);
}

init();

function setupPhysics() {
  let currentAnchor = shapes[0];

  Events.on(engine, 'beforeUpdate', () => {
    if (shapes.length === 0) return;

    const cx = centerX;
    const cy = centerY;

    // Wrap horitzontal
    for (const s of shapes) {
      if (s.position.x < -CFG.wrapMargin) Body.setPosition(s, { x: window.innerWidth + CFG.wrapMargin, y: s.position.y });
      if (s.position.x > window.innerWidth + CFG.wrapMargin) Body.setPosition(s, { x: -CFG.wrapMargin, y: s.position.y });
    }

    // Ancla: canvia només si un altre bloc és significativament més proper (histèresi)
    let minD = Infinity;
    let closest = currentAnchor;
    for (const s of shapes) {
      const d = Math.hypot(s.position.x - cx, s.position.y - cy);
      if (d < minD) { minD = d; closest = s; }
    }
    const currentAnchorDist = Math.hypot(currentAnchor.position.x - cx, currentAnchor.position.y - cy);
    if (minD < currentAnchorDist * CFG.anchorHysteresis) currentAnchor = closest;
    const anchor = currentAnchor;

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
      if (dist < 1) continue;
      const force = CFG.bodyAttraction * s.mass * dist * 0.000001;
      Body.applyForce(s, s.position, {
        x: (dx / dist) * force,
        y: (dy / dist) * force
      });
    }
  });

  // ─── Drag + Click ─────────────────────────────────────────────────────────

  let dragConstraint = null;
  let dragStartPos = null;
  let dragShape = null;
  let dragMoved = false;

  function getPos(e) {
    return e.touches
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
      : { x: e.clientX, y: e.clientY };
  }

  function startDrag(pos) {
    // Ignore clicks inside the header area
    if (pos.y < 64) return;

    dragStartPos = { ...pos };
    dragMoved = false;

    // Find all shapes whose bounds contain the click point
    const candidates = shapes.filter(s => Matter.Bounds.contains(s.bounds, pos));
    if (candidates.length === 0) return;

    // Pick the shape whose CENTER is closest to the click point.
    // This ensures small nav blocks (CV/☎) win over large image blocks behind them.
    // Nav blocks always take priority regardless of distance.
    candidates.sort((a, b) => {
      if (a._navHref && !b._navHref) return -1;
      if (b._navHref && !a._navHref) return 1;
      const da = Math.hypot(a.position.x - pos.x, a.position.y - pos.y);
      const db = Math.hypot(b.position.x - pos.x, b.position.y - pos.y);
      return da - db;
    });

    dragShape = candidates[0];
    const localPoint = Vector.sub(pos, dragShape.position);
    dragConstraint = Constraint.create({
      pointA: { x: pos.x, y: pos.y },
      bodyB: dragShape,
      pointB: localPoint,
      stiffness: 0.1,
      render: { visible: false }
    });
    World.add(world, dragConstraint);
  }

  function moveDrag(pos) {
    if (!dragConstraint) return;
    const dx = pos.x - dragStartPos.x;
    const dy = pos.y - dragStartPos.y;
    if (Math.hypot(dx, dy) > 6) dragMoved = true;
    dragConstraint.pointA = { x: pos.x, y: pos.y };
  }

  function endDrag() {
    if (dragConstraint) {
      World.remove(world, dragConstraint);

      // Si no s'ha mogut → és un click → obre projecte directament
      if (!dragMoved && dragShape) {
        // Bloc de navegació?
        if (dragShape._navHref) {
          window.location.href = dragShape._navHref;
        } else {
          const entry = labels.find(l => l.body === dragShape);
          if (entry && entry.imgSrc) {
            const title = encodeURIComponent(entry.label);
            const img = encodeURIComponent(entry.imgSrc);
            window.location.href = `project.html?title=${title}&img=${img}`;
          }
        }
      }

      dragConstraint = null;
      dragShape = null;
    }
  }

  render.canvas.addEventListener('mousedown', e => startDrag(getPos(e)));
  window.addEventListener('mousemove', e => moveDrag(getPos(e)));
  window.addEventListener('mouseup', endDrag);

  render.canvas.addEventListener('touchstart', e => { e.preventDefault(); startDrag(getPos(e)); }, { passive: false });
  window.addEventListener('touchmove', e => { e.preventDefault(); moveDrag(getPos(e)); }, { passive: false });
  window.addEventListener('touchend', endDrag);
}

// ─── Resize ───────────────────────────────────────────────────────────────

window.addEventListener('resize', () => {
  centerX = window.innerWidth / 2;
  centerY = window.innerHeight / 2;
  render.canvas.width = window.innerWidth;
  render.canvas.height = window.innerHeight;
  render.options.width = window.innerWidth;
  render.options.height = window.innerHeight;
});