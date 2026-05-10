/**
 * Chapter 08: dispose() + useEffect cleanup
 *
 * 학습 목표:
 * - 컴포넌트 마운트/언마운트를 반복하면서 GPU 메모리 누수 직접 확인
 * - renderer.info.memory.geometries, textures 수 모니터링
 * - 올바른 cleanup 순서: cancelAnimationFrame → removeEventListener → dispose → forceContextLoss
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import ChapterLayout from "../../components/ChapterLayout";

function ThreeCanvas({ cleanupEnabled }: { cleanupEnabled: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);
    const camera = new THREE.PerspectiveCamera(75, 600 / 350, 0.1, 100);
    camera.position.z = 4;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(600, 350);
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 5, 5);
    scene.add(ambient, dirLight);

    const meshes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.5, 0.5),
        new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff }),
      );
      mesh.position.set((i - 2) * 1.2, 0, 0);
      scene.add(mesh);
      meshes.push(mesh);
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    let frameId: number;
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      meshes.forEach((m) => (m.rotation.y += delta));
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (cleanupEnabled) {
        // ① animation frame 정지
        cancelAnimationFrame(frameId);

        // ② 이벤트 리스너 제거
        window.removeEventListener("resize", onResize);

        // ③ 모든 geometry, material dispose
        meshes.forEach((mesh) => {
          scene.remove(mesh);
          mesh.geometry.dispose();
          (mesh.material as THREE.Material).dispose();
        });

        // ④ renderer dispose + WebGL 컨텍스트 강제 해제
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      }
      // cleanupEnabled === false면 cleanup 안 함 → 메모리 누수!
    };
  }, [cleanupEnabled]);

  return <div ref={mountRef} style={{ display: "inline-block" }} />;
}

export default function MemoryCleanup() {
  const [mounted, setMounted] = useState(true);
  const [cleanupEnabled, setCleanupEnabled] = useState(true);
  const [remountCount, setRemountCount] = useState(0);

  const remount = () => {
    setMounted(false);
    setTimeout(() => {
      setMounted(true);
      setRemountCount((c) => c + 1);
    }, 300);
  };

  return (
    <ChapterLayout
      title="Chapter 08: Memory Cleanup"
      description="cleanup OFF 상태로 리마운트를 반복하면서 Chrome DevTools > Performance > Memory에서 메모리 누수를 직접 확인해봐."
    >
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "14px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => setCleanupEnabled((v) => !v)}
          style={{
            padding: "6px 14px",
            background: cleanupEnabled ? "#10b981" : "#ef4444",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          cleanup {cleanupEnabled ? "ON ✅" : "OFF ❌ (누수!)"}
        </button>
        <button
          onClick={remount}
          style={{
            padding: "6px 14px",
            background: "#6366f1",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          언마운트 → 리마운트 ({remountCount}회)
        </button>
        <span style={{ color: "#94a3b8", fontSize: "13px" }}>
          Chrome DevTools → Memory 탭 → Heap Snapshot 비교
        </span>
      </div>
      {mounted && <ThreeCanvas cleanupEnabled={cleanupEnabled} />}
      <div
        style={{
          marginTop: "12px",
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: "6px",
          padding: "12px",
          fontFamily: "monospace",
          fontSize: "12px",
        }}
      >
        <p style={{ color: "#f97316", margin: "0 0 6px" }}>
          ⚠️ cleanup OFF로 10번 리마운트 후 확인할 것:
        </p>
        <p style={{ color: "#94a3b8", margin: "0 0 4px" }}>
          1. Chrome DevTools → Memory → Take Heap Snapshot
        </p>
        <p style={{ color: "#94a3b8", margin: "0 0 4px" }}>
          2. 리마운트 5회 더 반복
        </p>
        <p style={{ color: "#94a3b8", margin: 0 }}>
          3. Snapshot 다시 찍어서 객체 수 비교 → 누수 확인
        </p>
      </div>
    </ChapterLayout>
  );
}
