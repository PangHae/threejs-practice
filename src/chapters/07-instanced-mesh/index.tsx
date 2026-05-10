/**
 * Chapter 07: InstancedMesh 성능 실습
 *
 * 학습 목표:
 * - 일반 Mesh 1000개 vs InstancedMesh 1000개 성능 차이 체험
 * - setMatrixAt()으로 각 인스턴스 위치/회전/크기 설정
 * - renderer.info.render.calls로 draw call 수 확인
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import ChapterLayout from "../../components/ChapterLayout";

export default function InstancedMeshChapter() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(500);
  const [useInstanced, setUseInstanced] = useState(true);
  const [drawCalls, setDrawCalls] = useState(0);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);

    const camera = new THREE.PerspectiveCamera(60, 800 / 500, 0.1, 200);
    camera.position.set(0, 15, 25);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(800, 500);
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 20, 10);
    scene.add(ambient, dirLight);

    const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const material = new THREE.MeshStandardMaterial({ color: 0x3b82f6 });

    const objectsToDispose: THREE.Object3D[] = [];

    if (useInstanced) {
      // TODO: InstancedMesh 방식 (draw call 1번!)
      // const mesh = new THREE.InstancedMesh(geometry, material, count);
      // const dummy = new THREE.Object3D();
      // for (let i = 0; i < count; i++) {
      //   dummy.position.set(
      //     (Math.random() - 0.5) * 20,
      //     Math.random() * 8,
      //     (Math.random() - 0.5) * 20
      //   );
      //   dummy.rotation.y = Math.random() * Math.PI;
      //   dummy.updateMatrix();
      //   mesh.setMatrixAt(i, dummy.matrix);
      // }
      // mesh.instanceMatrix.needsUpdate = true;
      // scene.add(mesh);
      // objectsToDispose.push(mesh);
    } else {
      // TODO: 일반 Mesh 방식 (draw call이 count번!)
      // for (let i = 0; i < count; i++) {
      //   const mesh = new THREE.Mesh(geometry, material);
      //   mesh.position.set(
      //     (Math.random() - 0.5) * 20,
      //     Math.random() * 8,
      //     (Math.random() - 0.5) * 20
      //   );
      //   mesh.rotation.y = Math.random() * Math.PI;
      //   scene.add(mesh);
      //   objectsToDispose.push(mesh);
      // }
    }

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
      setDrawCalls(renderer.info.render.calls);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      controls.dispose();
      objectsToDispose.forEach((obj) => scene.remove(obj));
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, [count, useInstanced]);

  return (
    <ChapterLayout
      title="Chapter 07: InstancedMesh"
      description="같은 박스 수백 개를 그릴 때, 일반 Mesh vs InstancedMesh의 draw call 차이를 확인해봐."
    >
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "12px",
          alignItems: "center",
        }}
      >
        <label style={{ color: "#94a3b8", fontSize: "13px" }}>
          박스 수:
          <input
            type="range"
            min="10"
            max="2000"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            style={{ marginLeft: "8px", width: "120px" }}
          />
          <span style={{ marginLeft: "6px", color: "#fff", fontFamily: "monospace" }}>
            {count}
          </span>
        </label>
        <button
          onClick={() => setUseInstanced((v) => !v)}
          style={{
            padding: "6px 14px",
            background: useInstanced ? "#3b82f6" : "#ef4444",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
          }}
        >
          {useInstanced ? "InstancedMesh" : "일반 Mesh (느림)"}
        </button>
        <span style={{ color: "#fbbf24", fontFamily: "monospace", fontSize: "14px" }}>
          Draw calls: {drawCalls}
        </span>
      </div>
      <div ref={mountRef} style={{ display: "inline-block" }} />
    </ChapterLayout>
  );
}
