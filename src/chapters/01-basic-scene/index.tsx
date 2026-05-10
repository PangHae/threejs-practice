/**
 * Chapter 01: Scene + Camera + Renderer 기초
 *
 * 학습 목표:
 * - Three.js의 3대 핵심 객체(Scene, Camera, Renderer)를 직접 생성해보기
 * - <canvas>와 WebGLRenderer의 관계 이해
 * - render() 한 번 호출로 정적 화면 그리기
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import ChapterLayout from "../../components/ChapterLayout";

export default function BasicScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // TODO: Scene 생성
    // const scene = new THREE.Scene();

    // TODO: PerspectiveCamera 생성
    // 힌트: PerspectiveCamera(fov, aspect, near, far)
    // const camera = new THREE.PerspectiveCamera(75, 800 / 600, 0.1, 1000);
    // camera.position.set(0, 0, 5);

    // TODO: WebGLRenderer 생성 후 mountRef에 붙이기
    // const renderer = new THREE.WebGLRenderer({ antialias: true });
    // renderer.setSize(800, 600);
    // mountRef.current.appendChild(renderer.domElement);

    // TODO: BoxGeometry + MeshBasicMaterial로 큐브 만들기
    // const geometry = new THREE.BoxGeometry(1, 1, 1);
    // const material = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
    // const cube = new THREE.Mesh(geometry, material);
    // scene.add(cube);

    // TODO: 한 번만 렌더링 (정적 화면)
    // renderer.render(scene, camera);

    return () => {
      // renderer.dispose();
      // geometry.dispose();
      // material.dispose();
    };
  }, []);

  return (
    <ChapterLayout
      title="Chapter 01: Basic Scene"
      description="Scene + Camera + Renderer 세 객체를 만들고 큐브 하나를 정적으로 렌더링해봐."
    >
      <div
        ref={mountRef}
        style={{ border: "1px solid #333", display: "inline-block" }}
      />
      <div
        style={{
          marginTop: "16px",
          background: "#111",
          padding: "12px",
          borderRadius: "6px",
        }}
      >
        <p
          style={{
            color: "#0f0",
            fontFamily: "monospace",
            fontSize: "13px",
            margin: 0,
          }}
        >
          💡 TODO 주석을 하나씩 풀어가며 큐브를 화면에 띄워봐.
        </p>
      </div>
    </ChapterLayout>
  );
}
