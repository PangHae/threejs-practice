/**
 * Chapter 05: OrbitControls
 *
 * 학습 목표:
 * - OrbitControls import 경로 확인 (three/examples/jsm)
 * - damping 켜면 controls.update()가 animate 루프에 있어야 함
 * - 마우스 드래그(회전), 휠(줌), 우클릭(패닝) 조작 체험
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import ChapterLayout from "../../components/ChapterLayout";

export default function OrbitControlsChapter() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);

    const w = 800, h = 500;
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    camera.position.set(3, 3, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    mountRef.current.appendChild(renderer.domElement);

    // TODO: OrbitControls 생성
    // const controls = new OrbitControls(camera, renderer.domElement);
    // controls.enableDamping = true;
    // controls.dampingFactor = 0.05;
    // controls.minDistance = 2;
    // controls.maxDistance = 20;

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 8, 5);
    scene.add(ambient, dirLight);

    const group = new THREE.Group();
    const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0xa8e6cf, 0xd7aefb];
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.8, 0.8),
        new THREE.MeshStandardMaterial({ color: colors[i] }),
      );
      mesh.position.set(
        Math.cos(i * Math.PI * 0.4) * 2,
        0,
        Math.sin(i * Math.PI * 0.4) * 2,
      );
      group.add(mesh);
    }
    scene.add(group);
    scene.add(new THREE.AxesHelper(3));
    scene.add(new THREE.GridHelper(10, 10, 0x333333, 0x222222));

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      // TODO: controls.update() 호출 (damping 쓸 때 필수!)
      // controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      // TODO: controls.dispose()도 해줘야 이벤트 리스너가 제거됨
      // controls.dispose();
      renderer.dispose();
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <ChapterLayout
      title="Chapter 05: OrbitControls"
      description="마우스로 회전/줌/패닝해봐. AxesHelper로 좌표계(빨=x, 초=y, 파=z) 확인. damping 없애면 뭐가 달라지는지 비교해봐."
    >
      <div ref={mountRef} style={{ display: "inline-block", cursor: "grab" }} />
    </ChapterLayout>
  );
}
