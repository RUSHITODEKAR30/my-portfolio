/* Year + name init */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* Smooth anchor scroll */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const id = a.getAttribute('href');
    if(id.length>1){
      e.preventDefault();
      document.querySelector(id)?.scrollIntoView({behavior:'smooth'});
    }
  });
});

/* Scroll reveal */
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
},{threshold:0.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

/* Skills animations (GSAP optional) */
function initSkillsAnimations(){
  const grid = document.getElementById('skills-grid');
  if(!grid || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const cards = grid.querySelectorAll('.skill-card');
  gsap.from(cards, {
    opacity:0, y:24, rotateX:-8, transformPerspective:800,
    duration:0.8, ease:'power3.out', stagger:0.05,
    scrollTrigger:{ trigger: grid, start:'top 75%' }
  });
  cards.forEach((el, i)=>{
    gsap.to(el, {
      y: '-=6', duration: 2 + Math.random()*1.2, repeat:-1, yoyo:true, ease:'sine.inOut',
      delay: i*0.05
    });
    el.addEventListener('mouseenter', ()=> gsap.to(el, {scale:1.04, duration:0.18, ease:'power2.out'}));
    el.addEventListener('mouseleave', ()=> gsap.to(el, {scale:1, duration:0.2, ease:'power2.out'}));
  });
}
initSkillsAnimations();

/* 3D Tilt on cards */
const tiltCards = document.querySelectorAll('.tilt');
const damp = (a,b,t)=>a+(b-a)*t; // linear interpolation

tiltCards.forEach(card=>{
  let bounds;
  const max = 12; // deg
  const reset = ()=>{
    card.style.transform = `perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)`;
    card.classList.remove('is-tilting');
  };
  const onMove = (e)=>{
    bounds ||= card.getBoundingClientRect();
    const cx = bounds.left + bounds.width/2;
    const cy = bounds.top + bounds.height/2;
    const px = (e.clientX - cx) / (bounds.width/2);
    const py = (e.clientY - cy) / (bounds.height/2);
    const rx = damp(0, (-py)*max, .9);
    const ry = damp(0, (px)*max, .9);
    card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  };
  card.addEventListener('mousemove', e=>{ card.classList.add('is-tilting'); onMove(e); });
  card.addEventListener('mouseleave', ()=> reset());
  card.addEventListener('mouseenter', ()=> bounds = undefined);
  card.addEventListener('touchstart', ()=>{});
});

/* Parallax blobs in sections */
const parallaxEls = [...document.querySelectorAll('.layer-3d .parallax')].map(el=>({
  el,
  depth: parseFloat(el.dataset.depth||"60")
}));

let scrollY = window.scrollY;
window.addEventListener('scroll', ()=>{ scrollY = window.scrollY; });

/* Three.js animated background: floating triangles + depth fog */
const canvas = document.getElementById('bg');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0b0a16, 6, 22);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
camera.position.set(0, 0.6, 10);

// Resize
function resize(){
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w/h; camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);

// Geometry cloud
const group = new THREE.Group();
scene.add(group);
const triGeom = new THREE.ConeGeometry(0.2, 0.5, 3);
triGeom.rotateX(Math.PI/2);
const material = new THREE.MeshStandardMaterial({
  color: 0x7a5bf6,
  roughness: 0.6,
  metalness: 0.2,
  emissive: 0x120e2b,
  emissiveIntensity: 0.8,
});

const count = 140;
for(let i=0;i<count;i++){
  const m = material.clone();
  m.color.offsetHSL(Math.random()*0.08, 0.2, (Math.random()-0.5)*0.2);
  const mesh = new THREE.Mesh(triGeom, m);
  resetPos(mesh, true);
  group.add(mesh);
}

function resetPos(mesh, spread=false){
  const r = spread ? 12 : 10;
  mesh.position.set((Math.random()-0.5)*r*2, (Math.random()-0.5)*r*1.2, -Math.random()*18-2);
  mesh.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
  const s = Math.random()*0.9 + 0.3;
  mesh.scale.set(s,s,s);
  mesh.userData.vx = (Math.random()-0.5)*0.002;
  mesh.userData.vy = (Math.random()-0.5)*0.002;
  mesh.userData.vz = 0.008 + Math.random()*0.01;
}

// Lights
const amb = new THREE.AmbientLight(0x413c7a, 1.2);
scene.add(amb);
const dir = new THREE.DirectionalLight(0x8a5cf6, 0.8);
dir.position.set(3,5,2);
scene.add(dir);

// Parallax with mouse
const mouse = {x:0,y:0};
window.addEventListener('pointermove', (e)=>{
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

let last = performance.now();
function tick(now){
  const dt = Math.min(0.032, (now-last)/1000); last = now;

  // Parallax elements follow pointer and scroll
  for(const p of parallaxEls){
    const dx = mouse.x * (p.depth/120) * 30; // pointer factor
    const dy = -mouse.y * (p.depth/120) * 30;
    const sy = (scrollY % 400) * (p.depth/120) * 0.15; // slow scroll drift
    p.el.style.transform = `translate3d(${dx}px, ${dy+sy}px, 0)`;
  }

  group.rotation.y += (mouse.x * 0.5 - group.rotation.y) * 0.04;
  group.rotation.x += (-mouse.y * 0.3 - group.rotation.x) * 0.04;

  for(const mesh of group.children){
    mesh.position.z += mesh.userData.vz * dt * 60;
    mesh.position.x += mesh.userData.vx * dt * 60;
    mesh.position.y += mesh.userData.vy * dt * 60;
    mesh.rotation.x += 0.01;
    mesh.rotation.y += 0.007;
    if(mesh.position.z > 6){ resetPos(mesh); mesh.position.z = -18; }
  }

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
