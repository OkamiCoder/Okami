import { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
export default function Sculpture({
  lines,
  light
}: {
  lines: [string, string];
  light: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [first, second] = lines;
  const theme = useRef(light);
  const renderTheme = useRef<((light: boolean) => void) | null>(null);
  useLayoutEffect(() => {
    theme.current = light;
    renderTheme.current?.(light);
  }, [light]);
  useEffect(() => {
    const root = host.current!;
    let disposed = false,
      frame = 0,
      visible = true,
      ready = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setClearColor(0, 0);
    root.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.OrthographicCamera(),
      group = new THREE.Group();
    scene.add(group);
    camera.position.z = 20;
    const target = new THREE.Vector2(),
      pointer = new THREE.Vector2();
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uPointer: {
          value: pointer
        },
        uLight: {
          value: theme.current ? 1 : 0
        }
      },
      vertexShader: 'varying vec3 vNormal; varying float vY; void main(){vNormal=normalize(normalMatrix*normal); vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vNormal; varying float vY; uniform vec2 uPointer; uniform float uLight;
      void main(){vec3 n=normalize(vNormal);float face=smoothstep(.55,.98,n.z);
      float band=sin(vY*2.3+uPointer.x*.13+n.y*.8);float front=.86+.12*band;
      float edge=.13+.65*pow(abs(dot(n,normalize(vec3(-.6,.8,.3)))),2.);
      float shade=mix(edge,front,face);shade=mix(shade,1.-shade,uLight);
      gl_FragColor=vec4(vec3(shade),1.);}`
    });
    const geometry: TextGeometry[] = [];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let modelWidth = 1,
      modelHeight = 1,
      last = 0,
      time = 0;
    function size() {
      const {
        width: w,
        height: h
      } = root.getBoundingClientRect();
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      const fitted = Math.min(w / (modelWidth * 1.065), h / (modelHeight * 1.11));
      camera.left = -w / fitted / 2;
      camera.right = -camera.left;
      camera.top = h / fitted / 2;
      camera.bottom = -camera.top;
      camera.near = .1;
      camera.far = 100;
      camera.updateProjectionMatrix();
      if (ready) renderer.render(scene, camera);
    }
    const resize = new ResizeObserver(size);
    resize.observe(root);
    function move(e: PointerEvent) {
      target.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    }
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden || !ready || disposed) return;
      const delta = Math.min((now - last) / 1000, .05);
      time += delta;
      last = now;
      pointer.lerp(target, 1 - Math.exp(-8 * delta));
      group.rotation.set(.09 + (reduce ? 0 : Math.sin(time * .31) * .025 + pointer.y * .035), -.13 + (reduce ? 0 : Math.cos(time * .27) * .035 + pointer.x * .045), .035 + (reduce ? 0 : Math.sin(time * .17) * .012));
      renderer.render(scene, camera);
      if (!reduce) frame = requestAnimationFrame(draw);
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    renderTheme.current = light => {
      material.uniforms.uLight.value = light ? 1 : 0;
      wake();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    visibility.observe(root);
    window.addEventListener('pointermove', move, {
      passive: true
    });
    document.addEventListener('visibilitychange', wake);
    root.addEventListener('webglcontextlost', lost, true);
    function lost() {
      root.classList.remove('sculpture--ready');
      ready = false;
    }
    new FontLoader().load(import.meta.env.BASE_URL + 'assets/hero-type.json', font => {
      if (disposed) return;
      const block = new THREE.Group();
      const texts = [first, second];
      texts.forEach((text, i) => {
        const g = new TextGeometry(text, {
          font,
          size: i ? 1.74 : 1,
          depth: .085,
          curveSegments: 8,
          bevelEnabled: true,
          bevelThickness: .014,
          bevelSize: .012,
          bevelSegments: 3
        });
        geometry.push(g);
        const mesh = new THREE.Mesh(g, material);
        mesh.position.y = i ? 0 : 1.62;
        block.add(mesh);
      });
      const bounds = new THREE.Box3().setFromObject(block),
        center = bounds.getCenter(new THREE.Vector3());
      modelWidth = bounds.max.x - bounds.min.x;
      modelHeight = bounds.max.y - bounds.min.y;
      block.position.copy(center).negate();
      group.add(block);
      ready = true;
      size();
      last = performance.now();
      if (frame) cancelAnimationFrame(frame);
      draw(last);
      root.classList.add('sculpture--ready');
    }, undefined, () => {});
    return () => {
      renderTheme.current = null;
      disposed = true;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', wake);
      root.removeEventListener('webglcontextlost', lost, true);
      geometry.forEach(g => g.dispose());
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      root.classList.remove('sculpture--ready');
    };
  }, [first, second]);
  return <div className="sculpture" ref={host}><h1><span>{first}</span><strong>{second}</strong></h1></div>;
}
