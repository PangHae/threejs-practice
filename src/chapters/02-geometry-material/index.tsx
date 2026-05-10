/**
 * Chapter 02: Geometry & Material 종류 비교
 *
 * 학습 목표:
 * - BoxGeometry, SphereGeometry, CylinderGeometry 차이 확인
 * - MeshBasicMaterial vs MeshLambertMaterial vs MeshStandardMaterial 비교
 * - 조명이 없을 때 Basic만 보이고 나머지는 검은색인 이유 확인
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import ChapterLayout from "../../components/ChapterLayout";

export default function GeometryMaterial() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 900 / 400, 0.1, 100);
    camera.position.set(0, 0, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(900, 400);
    renderer.setClearColor(0x1a1a2e);
    mountRef.current.appendChild(renderer.domElement);

    // TODO: 조명 추가 (없으면 Lambert/Standard는 검게 보임)
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 5, 5);
    scene.add(ambient, dirLight);

    // TODO: 왼쪽 - BoxGeometry + MeshBasicMaterial (x: -3)
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.5, 1.5),
      new THREE.MeshStandardMaterial({
        color: 0xff6b6b,
        roughness: 0,
        metalness: 0,
      }),
    );
    box.position.x = -3;
    scene.add(box);

    // TODO: 가운데 - SphereGeometry + MeshLambertMaterial (x: 0)
    // 힌트: SphereGeometry(radius, widthSegments, heightSegments)
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 1.5, 1.5),
      new THREE.MeshStandardMaterial({
        color: 0xff6b6b,
        roughness: 0.5,
        metalness: 0,
      }),
    );
    sphere.position.x = 0;
    scene.add(sphere);

    // TODO: 오른쪽 - CylinderGeometry + MeshStandardMaterial (x: 3)
    // 힌트: CylinderGeometry(radiusTop, radiusBottom, height, segments)
    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 1.5),
      new THREE.MeshStandardMaterial({
        color: 0xff6b6b,
        roughness: 0.1,
        metalness: 1,
      }),
    );
    cylinder.position.x = 3;
    scene.add(cylinder);

    // TODO: 애니메이션 루프로 세 오브젝트 회전
    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      box.rotation.y += 0.01;
      sphere.rotation.y += 0.01;
      cylinder.rotation.y += 0.01;
      renderer.render(scene, camera);
    };
    animate();

    renderer.render(scene, camera);

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <ChapterLayout
      title="Chapter 02: Geometry & Material"
      description="박스/구/원기둥을 나란히 놓고, 조명 유무에 따라 Material이 어떻게 다르게 보이는지 확인해봐."
    >
      <div
        ref={mountRef}
        style={{ border: "1px solid #333", display: "inline-block" }}
      />
      <div
        style={{
          marginTop: "12px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "8px",
        }}
      >
        {[
          { label: "MeshBasicMaterial", desc: "조명 무시, 항상 같은 색" },
          { label: "MeshLambertMaterial", desc: "조명 반응, 광택 없음" },
          { label: "MeshStandardMaterial", desc: "PBR, 가장 사실적" },
        ].map(({ label, desc }) => (
          <div
            key={label}
            style={{ background: "#111", padding: "10px", borderRadius: "6px" }}
          >
            <p
              style={{
                color: "#fff",
                fontFamily: "monospace",
                fontSize: "12px",
                margin: "0 0 4px",
              }}
            >
              {label}
            </p>
            <p style={{ color: "#888", fontSize: "11px", margin: 0 }}>{desc}</p>
          </div>
        ))}
      </div>
    </ChapterLayout>
  );
}
