// Three.js Creative Workspace (proxy models, ready to swap GLBs later)
(() => {
  const pastel = {
    base: 0xE7EEF8, sub: 0xBFD4E5, paper: 0xFEFDFB, cool: 0xAEC2E9, accent: 0x6366F1
  };

  const canvas = document.getElementById('studio');
  if(!canvas) return;
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(3.6, 2.1, 5.4);

  function resize(){
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = Math.max(380, (canvas.parentElement.clientWidth)*0.5);
    renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Lights
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 0.85);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(3, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.radius = 4; key.shadow.camera.near = 1; key.shadow.camera.far = 20;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x6366F1, 0.4); fill.position.set(-4,2,-2); scene.add(fill);

  // Floor with soft shadows
  const floorGeo = new THREE.CircleGeometry(6, 64);
  const floorMat = new THREE.MeshStandardMaterial({color: pastel.paper, roughness: 0.95, metalness: 0});
  const floor = new THREE.Mesh(floorGeo, floorMat); floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; scene.add(floor);

  // Desk (rounded box)
  function roundedBox(w,h,d,r){
    const shape = new THREE.Shape(); const rr=Math.min(r, w/2, d/2);
    shape.moveTo(-w/2+rr, -d/2);
    shape.lineTo(w/2-rr, -d/2); shape.quadraticCurveTo(w/2, -d/2, w/2, -d/2+rr);
    shape.lineTo(w/2, d/2-rr); shape.quadraticCurveTo(w/2, d/2, w/2-rr, d/2);
    shape.lineTo(-w/2+rr, d/2); shape.quadraticCurveTo(-w/2, d/2, -w/2, d/2-rr);
    shape.lineTo(-w/2, -d/2+rr); shape.quadraticCurveTo(-w/2, -d/2, -w/2+rr, -d/2);
    const extrude = new THREE.ExtrudeGeometry(shape, {depth:h, bevelEnabled:false});
    extrude.rotateX(-Math.PI/2);
    return extrude;
  }

  const deskMat = new THREE.MeshStandardMaterial({color: pastel.base, roughness: 0.6, metalness: 0.05});
  const desk = new THREE.Mesh(roundedBox(3, 0.12, 1.2, 0.14), deskMat);
  desk.position.set(0, 0.62, 0); desk.castShadow = true; desk.receiveShadow=true; scene.add(desk);

  // Monitor with gloss
  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.02, 0.06), new THREE.MeshPhysicalMaterial({
    color: pastel.cool, roughness: 0.25, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05
  }));
  screen.position.set(0, 1.4, -0.1); screen.castShadow = true; scene.add(screen);
  const gloss = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.98), new THREE.MeshBasicMaterial({
    color: 0xffffff, opacity: 0.15, transparent: true
  })); gloss.position.set(0.1, 0.02, 0.035); gloss.rotation.y = -0.25; screen.add(gloss);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.1,0.5,24), new THREE.MeshStandardMaterial({color: pastel.sub, roughness:.6}));
  stand.position.set(0, 1.05, 0.05); stand.castShadow = true; scene.add(stand);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,0.04,48), new THREE.MeshStandardMaterial({color: pastel.sub, roughness:.7}));
  base.position.set(0, 0.66, 0.05); base.castShadow = true; scene.add(base);

  // Keyboard and mouse
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.28), new THREE.MeshStandardMaterial({color: pastel.paper, roughness: .9}));
  kb.position.set(-0.1, 0.69, 0.2); kb.castShadow=true; scene.add(kb);
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.05, 12, 24), new THREE.MeshStandardMaterial({color: pastel.paper, roughness:.8}));
  mouse.position.set(0.5, 0.71, 0.22); mouse.castShadow=true; scene.add(mouse);

  // Plants
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.18, 24), new THREE.MeshStandardMaterial({color: 0xD9E4F2, roughness:.8}));
  pot.position.set(-1.2, 0.72, -0.2); pot.castShadow=true; scene.add(pot);
  const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshStandardMaterial({color: 0x9AD1A5, roughness:.7}));
  leaves.position.set(-1.2, 0.95, -0.2); leaves.castShadow=true; scene.add(leaves);

  // Proxy stylized avatar (capsule + sphere head) with idle breathing
  const bodyMat = new THREE.MeshStandardMaterial({color: pastel.accent, roughness:.5, metalness:.1});
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.6, 12, 24), bodyMat);
  torso.position.set(1.1, 0.95, 0.0); torso.castShadow=true; scene.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshStandardMaterial({color: 0xE8E8F6, roughness:.6}));
  head.position.set(0, 0.46, 0); torso.add(head);

  // Floating tech icons (glass/plastic look)
  function glass(color){ return new THREE.MeshPhysicalMaterial({color, metalness:0.05, roughness:0.15, transmission:0.5, thickness:0.4, clearcoat:1, clearcoatRoughness:0.1}); }
  const icons = new THREE.Group(); scene.add(icons);
  function addIcon(mesh, x,y,z){ mesh.position.set(x,y,z); mesh.castShadow=true; icons.add(mesh); }

  // HTML tag icon (< >)
  const brMat = glass(0xAEC2E9);
  const chevron = new THREE.TorusGeometry(0.14, 0.04, 24, 48, Math.PI*0.9);
  const left = new THREE.Mesh(chevron, brMat); left.rotation.z = Math.PI/2; left.position.x = -0.08;
  const right = new THREE.Mesh(chevron, brMat); right.rotation.z = -Math.PI/2; right.position.x = 0.08;
  const htmlIcon = new THREE.Group(); htmlIcon.add(left); htmlIcon.add(right); addIcon(htmlIcon, -0.6, 1.5, 0.3);

  // CSS {} icon (smooth S-curve tube shaped to resemble a brace)
  const braceCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12,  0.22, 0.0),
    new THREE.Vector3(-0.02,  0.12, 0.02),
    new THREE.Vector3( 0.02,  0.02, 0.03),
    new THREE.Vector3(-0.02, -0.08, 0.02),
    new THREE.Vector3(-0.12, -0.18, 0.0)
  ], false, 'catmullrom', 0.5);
  const cssGeom = new THREE.TubeGeometry(braceCurve, 64, 0.035, 20, false);
  const cssIcon = new THREE.Mesh(cssGeom, glass(0xBFD4E5)); cssIcon.rotation.y = Math.PI/2; addIcon(cssIcon, -0.2, 1.3, -0.4);

  // JS logo (rounded box)
  const jsIcon = new THREE.Mesh(new THREE.BoxGeometry(0.28,0.28,0.06), glass(0xE7EEF8)); jsIcon.position.set(0.5,1.6,-0.2); jsIcon.rotation.z = 0.2; addIcon(jsIcon, 0.5,1.6,-0.2);

  // React atom logo (torus + orbits)
  const atom = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshPhysicalMaterial({color:0xBFD4E5, roughness:0.2, metalness:0, transmission:.2, thickness:.4}));
  atom.add(core);
  const ringGeom = new THREE.TorusGeometry(0.16, 0.02, 24, 48);
  for(let i=0;i<3;i++){ const ring = new THREE.Mesh(ringGeom, glass(0xAEC2E9)); ring.rotation.set(i===0?Math.PI/2:0, i===1?Math.PI/2:0, 0); atom.add(ring); }
  addIcon(atom, 0.2, 1.8, 0.35);

  // Node hexagon
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.06,6), glass(0xC7D6EC)); addIcon(hex, -0.9, 1.75, -0.1);

  // Git branch (two spheres and a tube)
  const git = new THREE.Group();
  const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), glass(0xAEC2E9));
  const n2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), glass(0xAEC2E9));
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1,0,0), new THREE.Vector3(0.0,0.08,0.02), new THREE.Vector3(0.1,0.16,0.04)]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.02, 12, false), glass(0xAEC2E9));
  n1.position.set(-0.1,0,0); n2.position.set(0.1,0.16,0.04); git.add(n1,tube,n2); addIcon(git, -0.4, 1.75, 0.2);

  // Window light shaft (quad with gradient)
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2), new THREE.MeshBasicMaterial({color:0xFFFFFF, transparent:true, opacity:0.07}));
  shaft.position.set(-1.6, 1.6, -1.8); shaft.rotation.set(-0.2, 0.8, -0.05); scene.add(shaft);

  // Animation state
  const clock = new THREE.Clock();
  const target = new THREE.Vector3(0.2, 1.2, 0);
  let t = 0;

  function animate(){
    const dt = Math.min(0.033, clock.getDelta());
    t += dt;

    // Camera slow drift around target
    const radius = 5.2; const speed = 0.08; const angle = t*speed;
    camera.position.x = Math.cos(angle)*radius*0.7 + 2.2;
    camera.position.z = Math.sin(angle)*radius*0.6 + 3.4;
    camera.lookAt(target);

    // Avatar breathing (subtle)
    torso.position.y = 0.95 + Math.sin(t*1.2)*0.02;
    head.position.y = 0.46 + Math.sin(t*1.4+0.4)*0.01;

    // Icons floating + slow rotation
    icons.children.forEach((m,i)=>{
      m.position.y += Math.sin(t*0.8 + i)*0.003;
      m.rotation.y += 0.005;
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();
