import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = isMobile ? 7.2 : 5.6;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    container.appendChild(renderer.domElement);

    // Core dark obsidian icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(isMobile ? 1.35 : 1.65, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0c,
      metalness: 0.92,
      roughness: 0.18,
      flatShading: true,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    // Electric lime outer wireframe cage
    const wireGeo = new THREE.IcosahedronGeometry(isMobile ? 1.68 : 2.02, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wire);

    // Floating silver dust particles (reduced on mobile)
    const particleCount = isMobile ? 160 : 420;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 14;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xd8dbe0,
      size: 0.025,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Dramatic rim lighting
    const keyLight = new THREE.DirectionalLight(0xc8ff00, 2.2);
    keyLight.position.set(4, 3, 4);
    scene.add(keyLight);

    const silverLight = new THREE.DirectionalLight(0xd8dbe0, 1.8);
    silverLight.position.set(-4, -3, 2);
    scene.add(silverLight);

    scene.add(new THREE.AmbientLight(0x222222, 1.1));

    let mouseX = 0;
    let mouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!prefersReduced) {
        core.rotation.y = t * 0.16 + mouseX * 0.5;
        core.rotation.x = t * 0.09 + mouseY * 0.35;
        wire.rotation.y = -t * 0.11 + mouseX * 0.3;
        wire.rotation.x = t * 0.07 + mouseY * 0.2;
        particles.rotation.y = t * 0.02;
        core.position.y = Math.sin(t * 0.9) * 0.12;
        wire.position.y = Math.sin(t * 0.9 + 0.4) * 0.12;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 z-0 opacity-90" />;
}
