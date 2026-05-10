/**
 * Chapter 06: Euler vs Quaternion
 *
 * 학습 목표:
 * - mesh.rotation (Euler)으로 회전 설정
 * - mesh.quaternion으로 회전 설정
 * - slerp으로 두 quaternion 사이를 부드럽게 보간
 * - Gimbal Lock이 실제로 어떻게 생기는지 체험
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import ChapterLayout from "../../components/ChapterLayout";

export default function RotationQuaternion() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"euler" | "quaternion" | "slerp">("euler");
  const modeRef = useRef<"euler" | "quaternion" | "slerp">("euler");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);

    const camera = new THREE.PerspectiveCamera(60, 700 / 450, 0.1, 100);
    camera.position.set(0, 2, 6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(700, 450);
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 8, 3);
    scene.add(ambient, dirLight);

    const arm = new THREE.Group();

    const part1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 2, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x60a5fa }),
    );
    part1.position.y = 1;
    arm.add(part1);

    const joint = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316 }),
    );
    joint.position.y = 2;
    arm.add(joint);

    const part2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 1.5, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x34d399 }),
    );
    part2.position.y = 3;
    arm.add(part2);

    scene.add(arm);
    scene.add(new THREE.AxesHelper(3));

    // TODO: Quaternion 보간용 시작/끝 정의
    // const startQ = new THREE.Quaternion();
    // const endQ = new THREE.Quaternion();
    // endQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0).normalize(), Math.PI);

    const clock = new THREE.Clock();
    let frameId: number;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (modeRef.current === "euler") {
        // TODO: Euler 방식으로 회전
        // arm.rotation.y = elapsed * 0.8;
        // arm.rotation.x = Math.sin(elapsed * 0.5) * 0.5;
      } else if (modeRef.current === "quaternion") {
        // TODO: setFromAxisAngle으로 Quaternion 직접 설정
        // const q = new THREE.Quaternion();
        // q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), elapsed * 0.8);
        // arm.quaternion.copy(q);
      } else {
        // TODO: slerp으로 두 quaternion 사이를 왕복 보간
        // const t = (Math.sin(elapsed * 0.5) + 1) / 2;
        // arm.quaternion.slerpQuaternions(startQ, endQ, t);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  const btnStyle = (active: boolean) => ({
    padding: "6px 14px",
    background: active ? "#3b82f6" : "#1e293b",
    color: "#fff",
    border: "1px solid #334155",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
  });

  return (
    <ChapterLayout
      title="Chapter 06: Euler vs Quaternion"
      description="세 모드를 전환하면서 회전 방식 차이를 체험해봐. slerp는 로봇팔 애니메이션에 핵심."
    >
      <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
        {(["euler", "quaternion", "slerp"] as const).map((m) => (
          <button key={m} style={btnStyle(mode === m)} onClick={() => setMode(m)}>
            {m}
          </button>
        ))}
      </div>
      <div ref={mountRef} style={{ display: "inline-block" }} />
      <div
        style={{
          marginTop: "10px",
          background: "#0f172a",
          border: "1px solid #1e293b",
          padding: "10px",
          borderRadius: "6px",
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#94a3b8",
        }}
      >
        {mode === "euler" && "📐 arm.rotation.y += delta → 단순하지만 짐벌락 위험"}
        {mode === "quaternion" && "🔢 setFromAxisAngle() → 짐벌락 없음, 안정적"}
        {mode === "slerp" && "🔄 slerpQuaternions(start, end, t) → 두 자세 사이 부드러운 보간"}
      </div>
    </ChapterLayout>
  );
}
