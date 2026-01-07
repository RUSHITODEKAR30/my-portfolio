// React + GSAP powered Work section
(() => {
  const { useEffect, useRef, useState } = React;

  const projects = [
    {
      title: 'StyloOutfit.in',
      desc: 'Responsive e‑commerce website with product listing and cart',
      img: 'https://t4.ftcdn.net/jpg/04/63/37/51/360_F_463375173_vBKRkUbVoCuS9lpUmhdfCc13pprPr148.jpg',
      href: '#'
    },
    {
      title: 'REST API Services',
      desc: 'Spring Boot REST APIs with MySQL integration',
      img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1400&auto=format&fit=crop',
      href: '#'
    },
    { 
      title: 'React Components',
      desc: 'Reusable UI elements and widgets',
      img: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1400&auto=format&fit=crop',
      href: '#'
    }
  ];

  function useTilt() {
    const ref = useRef(null);
    useEffect(() => {
      const el = ref.current; if (!el) return;
      const max = 16; const p = 900;
      const onMove = (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width/2)) / (r.width/2);
        const y = (e.clientY - (r.top + r.height/2)) / (r.height/2);
        el.style.transform = `perspective(${p}px) rotateX(${(-y*max).toFixed(2)}deg) rotateY(${(x*max).toFixed(2)}deg) translateY(-2px)`;
      };
      const onLeave = () => {
        el.style.transform = `perspective(${p}px) rotateX(0deg) rotateY(0deg)`;
      };
      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', onLeave);
      return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave); };
    }, []);
    return ref;
  }

  const Particles = () => {
    const canvasRef = useRef(null);
    useEffect(() => {
      const c = canvasRef.current; if(!c) return; const ctx = c.getContext('2d');
      let w= c.width = c.offsetWidth, h = c.height = c.offsetHeight;
      const onRes = () => { w=c.width=c.offsetWidth; h=c.height=c.offsetHeight; };
      const dots = Array.from({length: 60}, () => ({
        x: Math.random()*w, y: Math.random()*h, r: Math.random()*2+0.6,
        vx:(Math.random()-0.5)*0.2, vy:(Math.random()-0.5)*0.2
      }));
      let mouse={x:w/2,y:h/2};
      c.addEventListener('pointermove', e=>{ const r=c.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; });
      window.addEventListener('resize', onRes);
      let raf;
      const loop = () => {
        ctx.clearRect(0,0,w,h);
        for(const d of dots){
          d.x+=d.vx; d.y+=d.vy;
          if(d.x<0||d.x>w) d.vx*=-1; if(d.y<0||d.y>h) d.vy*=-1;
          const dx=d.x-mouse.x, dy=d.y-mouse.y; const dist=Math.hypot(dx,dy);
          const pull = Math.max(0, 80-dist)/80;
          ctx.beginPath();
          ctx.fillStyle = `hsla(${260+pull*80}, 100%, ${60+pull*20}%, ${0.7})`;
          ctx.shadowColor = '#7a5bf6'; ctx.shadowBlur = 8*pull;
          ctx.arc(d.x, d.y, d.r*(1+pull*0.8), 0, Math.PI*2);
          ctx.fill();
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
      return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onRes); };
    }, []);
    return React.createElement('canvas', { className:'particles', ref: canvasRef });
  };

  const WorkCard = ({p}) => {
    const ref = useTilt();
    return (
      React.createElement('a', {href:p.href||'#', target:'_blank', className:'work-card'},
        React.createElement('div', {className:'work-media', style:{ backgroundImage:`url(${p.img})`}}),
        React.createElement('div', {className:'work-body', ref},
          React.createElement('h3', null, p.title),
          React.createElement('p', null, p.desc)
        )
      )
    );
  };

  const WorkGrid = () => {
    const rootRef = useRef(null);
    useEffect(() => {
      if(!window.gsap) return;
      gsap.registerPlugin(ScrollTrigger);
      // Reveal on scroll
      gsap.from(rootRef.current.querySelectorAll('.work-card'), {
        opacity:0, y:40, rotateX:-8, transformPerspective:800,
        duration:0.8, ease:'power3.out', stagger:0.08,
        scrollTrigger:{ trigger: rootRef.current, start:'top 75%' }
      });
      // Parallax on scroll for subtle depth
      rootRef.current.querySelectorAll('.work-card').forEach((el,i)=>{
        gsap.to(el, {
          y: i%2===0? -20: -6,
          ease:'none',
          scrollTrigger: { trigger: el, start:'top bottom', end:'bottom top', scrub:true }
        });
      });
    }, []);

    return (
      React.createElement('div', {className:'work-grid', ref: rootRef},
        projects.map((p,idx)=> React.createElement(WorkCard, {p, key:idx})),
        React.createElement(Particles, null)
      )
    );
  };

  const mountEl = document.getElementById('work-root');
  if (mountEl) {
    const root = ReactDOM.createRoot(mountEl);
    root.render(React.createElement(WorkGrid));
  }
})();
