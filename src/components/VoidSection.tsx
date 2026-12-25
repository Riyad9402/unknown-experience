import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import type { SiteContent } from '../types';

interface VoidSectionProps {
  content: SiteContent;
}

export function VoidSection({ content }: VoidSectionProps) {
  const canvasHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const isMobile = window.innerWidth < 768;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.z = isMobile ? 10 : 8.5;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    host.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const geometries = [
      new THREE.TorusKnotGeometry(0.95, 0.22, isMobile ? 48 : 84, 12),
      new THREE.OctahedronGeometry(0.9, 0),
      new THREE.BoxGeometry(1.1, 1.1, 1.1),
      new THREE.TetrahedronGeometry(0.85, 0),
      new THREE.TorusGeometry(0.8, 0.16, 12, 32),
    ];

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c0e,
      metalness: 0.94,
      roughness: 0.16,
    });

    const limeWireMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });

    const objects: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; speed: number }> = [];
    const positions = [
      [-3.1, 1.4, -0.5],
      [3.0, -1.1, 0.4],
      [-2.2, -1.8, 0.9],
      [2.4, 1.7, -1.2],
      [0, 0.1, 0.2],
    ];

    geometries.forEach((geo, idx) => {
      const mat = idx % 2 === 0 ? darkMat : limeWireMat;
      const mesh = new THREE.Mesh(geo, mat);
      const [x, y, z] = positions[idx];
      mesh.position.set(x, y, z);
      group.add(mesh);
      objects.push({ mesh, baseX: x, baseY: y, speed: 0.4 + idx * 0.14 });
    });

    const rimLime = new THREE.PointLight(0xc8ff00, 18, 22);
    rimLime.position.set(3, 3, 5);
    scene.add(rimLime);

    const rimSilver = new THREE.PointLight(0xd8dbe0, 12, 22);
    rimSilver.position.set(-4, -2, 4);
    scene.add(rimSilver);
    scene.add(new THREE.AmbientLight(0x1e1e1e, 1.2));

    const target = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      target.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    host.addEventListener('pointermove', onPointer, { passive: true });

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!prefersReduced) {
        group.rotation.y += (target.x * 0.45 - group.rotation.y) * 0.05;
        group.rotation.x += (target.y * 0.35 - group.rotation.x) * 0.05;

        objects.forEach((obj, i) => {
          obj.mesh.rotation.x = t * 0.18 * obj.speed;
          obj.mesh.rotation.y = t * 0.24 * obj.speed;
          obj.mesh.position.y = obj.baseY + Math.sin(t * obj.speed + i) * 0.35;
          obj.mesh.position.x = obj.baseX + target.x * (0.25 + i * 0.06);
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      darkMat.dispose();
      limeWireMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="void"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#050505] px-6 py-24 md:px-14"
    >
      <div ref={canvasHostRef} data-cursor="DRAG" className="absolute inset-0 z-0" />

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-[#8a8d93]">
        <span>01 / SPATIAL CHAMBER</span>
        <span className="text-[#c8ff00]">LIVE 3D FIELD</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none relative z-10 max-w-4xl"
      >
        <h2 className="text-monumental font-display font-bold uppercase text-white">
          {content.voidTitle}
        </h2>
        <p className="mt-6 max-w-lg font-mono text-xs uppercase leading-relaxed tracking-[0.2em] text-[#9b9ea5] md:text-sm">
          {content.voidSubtitle}
        </p>
      </motion.div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#6d7076]">
        <span>MOVE CURSOR OR TOUCH</span>
        <span>COORDINATES // 00.42.91</span>
      </div>
    </section>
  );
}
