'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Minus, Plus, RotateCcw } from 'lucide-react';

import { tableware, disposeTableware } from './tablewareGeometry';

export default function TablewareModel({
  index,
  name,
  photo,
}: {
  index: number;
  name: string;
  photo: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<OrbitControls | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: el,
        alpha: true,
        antialias: true,
      });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, index === 0 ? 2.1 : 4.6, index === 0 ? 6 : 4.3);
    const orbit = new OrbitControls(camera, el);
    controls.current = orbit;
    orbit.enablePan = false;
    orbit.minDistance = 3;
    orbit.maxDistance = 10;
    orbit.update();
    orbit.saveState();
    const model = tableware(index);
    if (index === 3 || index === 4) model.rotation.set(0.7, 0, -0.4);
    const sun = new T.DirectionalLight(0xfff4e4, 2.35);
    sun.position.set(-4, 6, 4);
    scene.add(model, sun, new T.HemisphereLight(0xfffaff, 0xc7a888, 1.65));
    const draw = () => renderer.render(scene, camera);
    orbit.addEventListener('change', draw);
    const observer = new ResizeObserver(() => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      orbit.dispose();
      disposeTableware(model);
      renderer.dispose();
    };
  }, [index]);
  function zoom(factor: number) {
    const orbit = controls.current;
    if (orbit) {
      orbit.object.position.multiplyScalar(factor);
      orbit.update();
    }
  }
  if (failed)
    return (
      <div>
        <Image
          src={'/images/real/' + photo + '.jpg'}
          width={240}
          height={190}
          alt={name}
          className="mx-auto h-48 object-contain"
        />
        3D unavailable. Showing the product photo.
      </div>
    );
  return (
    <>
      <div className="modelStage">
        <canvas
          ref={canvas}
          aria-label={name + ' illustrative 3D model'}
          tabIndex={0}
          onKeyDown={(e) => {
            if (!e.key.startsWith('Arrow')) return;
            e.preventDefault();
            const orbit = controls.current;
            if (orbit) {
              const pos = new T.Spherical().setFromVector3(
                orbit.object.position,
              );
              pos.theta +=
                e.key === 'ArrowLeft'
                  ? -0.25
                  : e.key === 'ArrowRight'
                    ? 0.25
                    : 0;
              pos.phi +=
                e.key === 'ArrowUp' ? -0.2 : e.key === 'ArrowDown' ? 0.2 : 0;
              orbit.object.position.setFromSpherical(pos.makeSafe());
              orbit.update();
            }
          }}
        />
        <div>
          <button aria-label="Zoom in" onClick={() => zoom(0.85)}>
            <Plus />
          </button>
          <button aria-label="Zoom out" onClick={() => zoom(1.18)}>
            <Minus />
          </button>
          <button
            aria-label="Reset view"
            onClick={() => controls.current?.reset()}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <small>Drag or use arrow keys to rotate · Illustrative model</small>
    </>
  );
}
