import React, { useRef, useEffect } from "react";

export default function UniverseScene() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const phraseIntervalRef = useRef(null);
  const supernovaIntervalRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    // Resize
    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    /*** Nebula background ***/
    function drawNebula() {
      const grad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.8);
      grad.addColorStop(0, "rgba(120,30,60,0.3)");
      grad.addColorStop(0.5, "rgba(20,10,40,0.15)");
      grad.addColorStop(1, "rgba(0,0,0,0.9)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    /*** Stars ***/
    class Star {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.z = Math.random() * W;
        this.pz = this.z;
        this.color = ["#ff4444", "#cc3344", "#aa2244", "#ff6688"][
          Math.floor(Math.random() * 4)
        ];
        this.twinkle = Math.random() * 100;
      }
      update() {
        this.z -= 12;
        if (this.z < 1) this.reset();
        this.twinkle += 0.1;
      }
      draw() {
        const sx = (this.x - W / 2) * (W / this.z) + W / 2;
        const sy = (this.y - H / 2) * (W / this.z) + H / 2;
        const r = Math.max(0.6, (W / this.z) * 0.8);

        const alpha = 0.5 + 0.5 * Math.sin(this.twinkle);

        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 4);
        glow.addColorStop(0, this.color);
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.globalAlpha = alpha * 0.6;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const stars = Array.from({ length: 220 }, () => new Star());

    /*** Planets ***/
    const planetImages = [
      {
        x: W * 0.18,
        y: H * 0.28,
        r: Math.min(120, W * 0.08),
        img: '',
      },
      { x: W * 0.82, y: H * 0.62, r: Math.min(160, W * 0.12), img: '' },
    ];
    const gradientPlanet = {
      x: W * 0.55,
      y: H * 0.82,
      r: Math.min(200, W * 0.14),
      color: "#b66bff",
    };

    function drawImageWithGlow(img, x, y, r) {
      const grad = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.6);
      grad.addColorStop(0, "rgba(255,255,265,0.3)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
    }

    function drawPlanets(time = 0) {
      planetImages.forEach((p, i) => {
        const ox = Math.cos(time / 4000 + i) * (p.r * 0.08);
        const oy = Math.sin(time / 3000 + i) * (p.r * 0.06);
        const cx = p.x + ox;
        const cy = p.y + oy;

        const img = new Image();
        img.src = p.img;
        drawImageWithGlow(img, cx, cy, p.r);
      });

      const p = gradientPlanet;
      const ox = Math.cos(time / 4000) * (p.r * 0.08);
      const oy = Math.sin(time / 3000) * (p.r * 0.06);
      const cx = p.x + ox;
      const cy = p.y + oy;
      const grad = ctx.createRadialGradient(
        cx - p.r / 3,
        cy - p.r / 3,
        p.r / 8,
        cx,
        cy,
        p.r
      );
      grad.addColorStop(0, "rgba(255,255,255,0.9)");
      grad.addColorStop(0.2, p.color);
      grad.addColorStop(1, "rgba(0,0,0,0.0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    /*** Meteors ***/
    class Meteor {
      constructor() {
        this.reset();
      }
      reset() {
        const spawnEdge = Math.random();
        if (spawnEdge < 0.5) {
          this.x = Math.random() * W;
          this.y = -20 - Math.random() * H * 0.2;
        } else {
          this.x = -50 - Math.random() * W * 0.2;
          this.y = Math.random() * H;
        }
        this.len = 80 + Math.random() * 140;
        this.speed = 5 + Math.random() * 6;
        this.angle = (Math.random() * 0.6 + 0.2) * (Math.PI / 4);
        if (Math.random() > 0.5) this.angle = -this.angle;
        this.trail = [];
      }
      update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 10) this.trail.shift();
        this.x += Math.cos(this.angle) * this.speed * 1.6;
        this.y += Math.sin(this.angle) * this.speed * 1.6;
        if (this.x > W + 200 || this.y > H + 200) this.reset();
      }
      draw() {
        for (let i = this.trail.length - 1; i >= 0; i--) {
          const t = this.trail[i];
          const grad = ctx.createLinearGradient(this.x, this.y, t.x, t.y);
          grad.addColorStop(0, "rgba(255,200,150,0.8)");
          grad.addColorStop(1, "rgba(255,50,50,0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(this.x, this.y);
          ctx.lineTo(t.x, t.y);
          ctx.stroke();
        }
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const meteors = Array.from({ length: 6 }, () => new Meteor());

    /*** Text Particles ***/
    let particles = [];
    const phrases = ["ANOMA", "ANOMA PAY", "Sullyswap", "Shrimper","Upward"];
    let phraseIndex = 0;
    const particleSpeedFactor = 0.14;

    class TextParticle {
      constructor(x, y, tx, ty, color) {
        this.x = x;
        this.y = y;
        this.tx = tx;
        this.ty = ty;
        this.color = color;
        this.life = 0;
      }
      update() {
        this.x += (this.tx - this.x) * particleSpeedFactor;
        this.y += (this.ty - this.y) * particleSpeedFactor;
        this.life++;
      }
      draw() {
        const alpha = 0.7 + 0.3 * Math.sin(this.life * 0.08);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 8);
        grad.addColorStop(0, "rgba(255,255,255,0.6)");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(this.x - 8, this.y - 8, 16, 16);

        ctx.globalAlpha = 1;
      }
    }

    function createParticlesForText(text) {
      particles = [];
      const tcanvas = document.createElement("canvas");
      tcanvas.width = W;
      tcanvas.height = H;
      const tctx = tcanvas.getContext("2d");
      tctx.fillStyle = "white";
      const fontSize = Math.min(160, Math.max(40, W / 10));
      tctx.font = `bold ${fontSize}px sans-serif`;
      tctx.textAlign = "center";
      tctx.textBaseline = "middle";
      tctx.fillText(text, W / 2, H / 2);

      const data = tctx.getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y += 6) {
        for (let x = 0; x < W; x += 6) {
          const idx = (y * W + x) * 4;
          if (data[idx + 3] > 128) {
            const startX = Math.random() * W;
            const startY = Math.random() * H;
            const color = "#ffffff";
            particles.push(new TextParticle(startX, startY, x, y, color));
          }
        }
      }
    }

    createParticlesForText(phrases[phraseIndex]);
    phraseIntervalRef.current = setInterval(() => {
      phraseIndex = (phraseIndex + 1) % phrases.length;
      createParticlesForText(phrases[phraseIndex]);
    }, 3500);

    /*** Supernova ***/
    function spawnSupernova(cx, cy) {
      const count = 110;
      for (let i = 0; i < count; i++) {
        const tx = cx + (Math.random() - 0.5) * 900;
        const ty = cy + (Math.random() - 0.5) * 900;
        const colors = ["#ff6b6b", "#ffaa33", "#7dd0ff", "#ffffff"];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push(
          new TextParticle(
            cx + Math.random() * 60 - 30,
            cy + Math.random() * 60 - 30,
            tx,
            ty,
            color
          )
        );
      }
    }
    supernovaIntervalRef.current = setInterval(() => {
      spawnSupernova(
        Math.random() * W * 0.9 + W * 0.05,
        Math.random() * H * 0.9 + H * 0.05
      );
    }, 4800);

    /*** Orbit Logos quanh chữ ***/
    const orbitLogos = [
      {
        img: "https://pbs.twimg.com/profile_images/1923389396671168512/04XToCah_400x400.jpg",
        orbitR: 420,   // xa hơn
        angle: 0,
        speed: 0.003,
        size: 100,
      },
      {
        img: "https://pbs.twimg.com/profile_images/1956306295285276675/UZ89hybZ_400x400.jpg",
        orbitR: 340,
        angle: Math.PI / 3,
        speed: -0.007,
        size: 80,
      },
      {
        img: "https://pbs.twimg.com/profile_images/1954566950065229824/ySzFPvm4_400x400.jpg",
        orbitR: 260,
        angle: Math.PI / 1.5,
        speed: 0.012,
        size: 80,
      },
      {
        img: "https://pbs.twimg.com/profile_images/1948778062000029697/N1WD3JeM_400x400.png",
        orbitR: 200,
        angle: Math.PI / 4,
        speed: -0.02,
        size: 80,
      },
      {
        img: "https://pbs.twimg.com/media/Gz_JA0iWcAAnqN7?format=jpg&name=small",
        orbitR: 160,
        angle: Math.PI / 6,
        speed: 0.028,
        size: 60,
      },
    ];
    
    

    function drawOrbitLogos() {
      const cx = W / 2;
      const cy = H / 2;
      orbitLogos.forEach((logo) => {
        logo.angle += logo.speed;
        const x = cx + Math.cos(logo.angle) * logo.orbitR;
        const y = cy + Math.sin(logo.angle) * logo.orbitR;

        const img = new Image();
        img.src = logo.img;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, logo.size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(img, x - logo.size / 2, y - logo.size / 2, logo.size, logo.size);
        ctx.restore();
      });
    }

    /*** Loop ***/
    function loop(now) {
      rafRef.current = requestAnimationFrame(loop);

      ctx.fillStyle = "rgba(0,0,12,0.3)";
      ctx.fillRect(0, 0, W, H);

      drawNebula();
      drawPlanets(now);
      stars.forEach((s) => {
        s.update();
        s.draw();
      });
      meteors.forEach((m) => {
        m.update();
        m.draw();
      });
      drawOrbitLogos(); // 👈 thêm logo quay quanh chữ
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      if (particles.length > 8000) {
        particles = particles.slice(particles.length - 6000);
      }
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      clearInterval(phraseIntervalRef.current);
      clearInterval(supernovaIntervalRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block relative z-10" />
    </div>
  );
}
