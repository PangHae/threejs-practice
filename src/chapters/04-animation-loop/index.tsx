/**
 * Chapter 04: requestAnimationFrame + delta time
 *
 * 학습 목표:
 * - requestAnimationFrame vs setInterval 차이
 * - THREE.Clock으로 delta 계산해서 프레임률 독립적 애니메이션 만들기
 * - 고정값(+= 0.01) vs delta 기반(+= speed * delta) 비교
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import ChapterLayout from "../../components/ChapterLayout";

export default function AnimationLoop() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fps, setFps] = useState(0);
  const [useDelta, setUseDelta] = useState(false);
  const useDeltaRef = useRef(false);

  useEffect(() => {
    useDeltaRef.current = useDelta;
  }, [useDelta]);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);
    const camera = new THREE.PerspectiveCamera(75, 700 / 400, 0.1, 100);
    camera.position.z = 4;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(700, 400);
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 5, 5);
    scene.add(ambient, dirLight);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.5, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x00aaff }),
    );
    scene.add(cube);

    // TODO: THREE.Clock 생성
    // const clock = new THREE.Clock();

    let frameId: number;
    let frameCount = 0;
    let lastTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      // TODO: delta 계산
      // const delta = clock.getDelta();

      // TODO: useDeltaRef.current가 true면 delta 기반, false면 고정값
      // if (useDeltaRef.current) {
      //   cube.rotation.y += 1.5 * delta;
      //   cube.rotation.x += 0.5 * delta;
      // } else {
      //   cube.rotation.y += 0.01;
      //   cube.rotation.x += 0.005;
      // }

      renderer.render(scene, camera);

      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 500) {
        setFps(Math.round(frameCount / ((now - lastTime) / 1000)));
        frameCount = 0;
        lastTime = now;
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <ChapterLayout
      title="Chapter 04: Animation Loop & Delta Time"
      description="고정값과 delta 기반 애니메이션의 차이를 토글로 비교해봐. 모니터 주사율이 다른 기기에서 테스트하면 차이가 명확함."
    >
      <div
        style={{
          marginBottom: "12px",
          display: "flex",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setUseDelta((v) => !v)}
          style={{
            padding: "6px 14px",
            background: useDelta ? "#00aaff" : "#333",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {useDelta ? "✅ Delta Time 사용 중" : "❌ 고정값 사용 중"}
        </button>
        <span style={{ color: "#888", fontFamily: "monospace", fontSize: "14px" }}>
          FPS: {fps}
        </span>
      </div>
      <div ref={mountRef} style={{ display: "inline-block" }} />
    </ChapterLayout>
  );
}
