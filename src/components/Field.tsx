import { useEffect, useRef } from 'react';
import { useLanguage } from '../i18n';

export function Terrain({ light }: { light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    let frame = 0;
    const rows = 40;
    const columns = 76;
    const mesh = Array.from({ length: rows + 1 }, (_, row) => (
      Array.from({ length: columns + 1 }, (_, column) => {
        const v = row / (rows - 1);
        const u = column / columns;
        const hill = (a: number, b: number, s: number, t: number) => (
          Math.exp(-((u - a) ** 2 / s + (v - b) ** 2 / t))
        );
        const height = .37 * hill(.94, .48, .045, .15)
          + .21 * hill(.64, .65, .025, .085)
          + .2 * hill(.07, .65, .035, .11)
          + .13 * hill(.33, .35, .026, .14);
        const wave = .035 * Math.sin(u * 18 + v * 8) * Math.sin(u * 7 - v * 6);
        return { x: u, y: .48 + .70 * v - height - wave };
      })
    ));

    // Rasterize on resize/theme changes. Pointer motion transforms this surface
    // in the compositor instead of rebuilding the mesh on every frame.
    function draw() {
      frame = 0;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const rgb = light ? '5,5,5' : '212,212,212';
      const trace = (line: (typeof mesh)[number]) => {
        ctx.beginPath();
        ctx.moveTo(0, line[0].y * height);
        for (let i = 1; i <= columns; i++) {
          ctx.lineTo(line[i].x * width, line[i].y * height);
        }
      };

      for (let row = 0; row < rows; row++) {
        const line = mesh[row];
        const next = mesh[row + 1];
        const depth = row / (rows - 1);
        trace(line);
        ctx.lineTo(width, height * 1.5);
        ctx.lineTo(0, height * 1.5);
        ctx.closePath();
        ctx.fillStyle = light ? '#fafafa' : '#050505';
        ctx.fill();
        trace(line);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (.14 + depth * .29) + ')';
        ctx.lineWidth = .75;
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i <= columns; i += 2) {
          const x = line[i].x * width;
          ctx.moveTo(x, line[i].y * height);
          ctx.lineTo(x, next[i].y * height);
        }
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (.08 + depth * .19) + ')';
        ctx.stroke();
      }
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(queue);
    observer.observe(canvas);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [light]);

  return <div className="terrain" aria-hidden="true">
    <canvas ref={ref} className="terrain__surface" />
  </div>;
}

export function Atmosphere({ light }: { light: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cross = useRef<HTMLDivElement>(null);
  const theme = useRef(light);
  const invalidate = useRef<(() => void) | null>(null);
  const { lang } = useLanguage();

  useEffect(() => {
    theme.current = light;
    invalidate.current?.();
  }, [light]);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext('2d');
    if (!context) return;
    const ctx = context;
    const cursor = cross.current!;
    const coordinates = document.getElementById('coordinates');
    const figure = document.querySelector<HTMLElement>('.specimen__figure');
    const terrain = document.querySelector<HTMLElement>('.terrain__surface');
    const hero = document.getElementById('hero');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(pointer: fine)').matches;
    let width = innerWidth;
    let height = innerHeight;
    let ratio = Math.min(devicePixelRatio, 1.25);
    let frame = 0;
    let lastFrame = performance.now();
    let lastParticles = 0;
    let lastReadout = 0;
    let lastScroll = scrollY;
    let scrollPosition = lastScroll;
    let boost = 0;
    let mouseX = -1000;
    let mouseY = -1000;
    let pointerInside = false;
    let cursorDirty = true;
    let readoutDirty = false;
    let particlesDirty = true;
    let heroVisible = true;
    let tiltX = 0;
    let tiltY = 0;
    let magnetX = 0;
    let magnetY = 0;
    let hovered: Element | null = null;
    let hoverBox: DOMRect | null = null;
    let hoverBoxDirty = false;

    const flakes = Array.from({ length: 55 }, () => {
      const depth = Math.random();
      const size = 1 + depth ** 3 * 5.2;
      const path = new Path2D();
      path.moveTo(-size * .42, -size);
      path.lineTo(size * .52, -size * .3);
      path.lineTo(size * .34, size * 1.35);
      path.lineTo(-size * .4, size * .4);
      path.closePath();
      return {
        x: Math.random(), y: Math.random(), depth,
        angle: Math.random() * 7, vx: 0, vy: 0, path
      };
    });

    function wake() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function resize() {
      width = innerWidth;
      height = innerHeight;
      ratio = Math.min(devicePixelRatio, 1.25);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      hoverBoxDirty = true;
      particlesDirty = true;
      wake();
    }

    // Input handlers only record state. Layout reads and visual writes happen
    // once per animation frame, regardless of the mouse's polling rate.
    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      pointerInside = true;
      cursorDirty = true;
      readoutDirty = true;
      wake();
    }

    function over(event: PointerEvent) {
      const target = event.target;
      const next = target instanceof Element ? target.closest('button,a') : null;
      if (next === hovered) return;
      hovered = next;
      hoverBoxDirty = true;
      cursorDirty = true;
      wake();
    }

    function leave() {
      pointerInside = false;
      readoutDirty = false;
      hovered = null;
      hoverBox = null;
      cursorDirty = true;
      mouseX = mouseY = -1000;
      wake();
    }

    function scroll() {
      scrollPosition = scrollY;
      hoverBoxDirty = !!hovered;
      wake();
    }

    function visibility() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = performance.now();
      lastParticles = 0;
      lastScroll = scrollPosition = scrollY;
      if (document.hidden) leave();
      else wake();
    }

    function paintParticles(now: number) {
      const delta = reduced ? 0 : Math.min((now - lastParticles) / 16.667, 2);
      lastParticles = now;
      particlesDirty = false;
      boost = reduced ? 0 : Math.min(9, boost * Math.pow(.91, delta)
        + Math.abs(scrollPosition - lastScroll) * .04);
      lastScroll = scrollPosition;
      const friction = Math.pow(.93, delta);
      const rgb = theme.current ? '5,5,5' : '250,250,250';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, element.width, element.height);

      for (const flake of flakes) {
        const dx = flake.x * width - mouseX;
        const dy = flake.y * height - mouseY;
        const distance = Math.hypot(dx, dy);
        if (pointerInside && distance < 95 && distance > 0) {
          const force = (95 - distance) * .005 * delta;
          flake.vx += dx / distance * force;
          flake.vy += dy / distance * force;
        }
        flake.vx *= friction;
        flake.vy *= friction;
        flake.angle += delta * .008;
        flake.x += (flake.vx + .12 + Math.sin(flake.angle) * .2) * delta / width;
        flake.y += (flake.vy + .16 + flake.depth * .45 + boost) * delta / height;
        if (flake.y > 1.04) flake.y = -.04;
        if (flake.x > 1.02) flake.x = -.02;
        if (flake.x < -.03) flake.x = 1;
        const cosine = Math.cos(flake.angle) * ratio;
        const sine = Math.sin(flake.angle) * ratio;
        ctx.setTransform(cosine, sine, -sine, cosine,
          flake.x * width * ratio, flake.y * height * ratio);
        ctx.fillStyle = 'rgba(' + rgb + ',' + (.16 + flake.depth * .4) + ')';
        ctx.fill(flake.path);
      }
    }

    function tick(now: number) {
      frame = 0;
      if (document.hidden) return;
      const delta = Math.min((now - lastFrame) / 1000, .05);
      lastFrame = now;

      // Read layout before any DOM writes, and only when the target changes.
      if (hoverBoxDirty) {
        hoverBox = hovered?.getBoundingClientRect() ?? null;
        hoverBoxDirty = false;
      }
      let targetMagnetX = 0;
      let targetMagnetY = 0;
      if (hoverBox && pointerInside && !reduced) {
        const dx = hoverBox.x + hoverBox.width / 2 - mouseX;
        const dy = hoverBox.y + hoverBox.height / 2 - mouseY;
        const distance = Math.hypot(dx, dy);
        const attraction = .18 * Math.max(0, 1 - distance / 80);
        targetMagnetX = dx * attraction;
        targetMagnetY = dy * attraction;
      }
      const magnetSmoothing = 1 - Math.exp(-24 * delta);
      magnetX += (targetMagnetX - magnetX) * magnetSmoothing;
      magnetY += (targetMagnetY - magnetY) * magnetSmoothing;
      const magnetMoving = Math.abs(targetMagnetX - magnetX)
        + Math.abs(targetMagnetY - magnetY) > .02;

      if (finePointer && (cursorDirty || magnetMoving)) {
        cursor.style.transform = 'translate3d(' + (mouseX + magnetX)
          + 'px,' + (mouseY + magnetY) + 'px,0)';
        cursor.style.opacity = pointerInside ? '1' : '0';
        cursor.classList.toggle('cursor--snap', !!hovered);
        cursorDirty = false;
      }

      if (heroVisible) {
        if (coordinates && readoutDirty && now - lastReadout >= 100) {
          coordinates.textContent = 'X: ' + String(Math.round(mouseX)).padStart(4, '0')
            + ' / Y: ' + String(Math.round(mouseY)).padStart(4, '0');
          lastReadout = now;
          readoutDirty = false;
        }
        if (!reduced) {
          const targetX = pointerInside ? mouseX / width - .5 : 0;
          const targetY = pointerInside ? .5 - mouseY / height : 0;
          const smoothing = 1 - Math.exp(-12 * delta);
          const moving = Math.abs(targetX - tiltX) + Math.abs(targetY - tiltY) > .0001;
          if (moving) {
            tiltX += (targetX - tiltX) * smoothing;
            tiltY += (targetY - tiltY) * smoothing;
            if (figure) figure.style.transform = 'perspective(700px) rotateY('
              + tiltX * 9 + 'deg) rotateX(' + tiltY * 5 + 'deg)';
            if (terrain) terrain.style.transform = 'perspective(900px) translate3d('
              + tiltX * 6 + 'px,' + tiltY * 4 + 'px,0) rotateX('
              + tiltY + 'deg) rotateY(' + tiltX + 'deg) scale(1.03)';
          }
        }
      }

      // Keep cursor updates at display refresh rate while bounding canvas work.
      if (particlesDirty || (!reduced && now - lastParticles >= 1000 / 60 - .5)) {
        paintParticles(now);
      }
      if (!reduced || (heroVisible && readoutDirty)) wake();
    }

    const observer = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      wake();
    });
    if (hero) observer.observe(hero);
    invalidate.current = () => {
      particlesDirty = true;
      wake();
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('blur', leave);
    document.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', visibility);

    return () => {
      invalidate.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      window.removeEventListener('blur', leave);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [lang]);

  return <>
    <canvas ref={canvas} aria-hidden="true" className="atmosphere" />
    <div className="cursor" ref={cross} aria-hidden="true" />
  </>;
}
