/**
 * Chapter 03: 조명 종류 비교
 *
 * 학습 목표:
 * - AmbientLight: 그림자 없는 전체 환경광
 * - DirectionalLight: 태양 같은 평행광 (그림자 O)
 * - PointLight: 전구처럼 한 점에서 퍼지는 빛
 * - SpotLight: 원뿔 모양 집중 조명
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import ChapterLayout from "../../components/ChapterLayout";

export default function Lighting() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0d0d);

    const camera = new THREE.PerspectiveCamera(60, 800 / 500, 0.1, 100);
    camera.position.set(0, 3, 8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(800, 500);
    renderer.shadowMap.enabled = true;
    mountRef.current.appendChild(renderer.domElement);

    // 바닥 평면 (그림자 받을 용도)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ color: 0x222222 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.5;
    floor.receiveShadow = true;
    scene.add(floor);

    // 중앙 구체 (빛을 받을 용도)
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.3, metalness: 0.1 }),
    );
    sphere.castShadow = true;
    scene.add(sphere);

    // TODO: AmbientLight 추가 (약하게, 0.1~0.2 정도)
    // const ambient = new THREE.AmbientLight(0xffffff, 0.15);
    // scene.add(ambient);

    // TODO: DirectionalLight 추가 (태양처럼 한 방향에서)
    // const dirLight = new THREE.DirectionalLight(0x4488ff, 1);
    // dirLight.position.set(5, 8, 5);
    // dirLight.castShadow = true;
    // scene.add(dirLight);

    // TODO: PointLight 추가 (전구처럼, 반대편에)
    // const pointLight = new THREE.PointLight(0xff4444, 2, 15);
    // pointLight.position.set(-4, 3, -2);
    // scene.add(pointLight);

    // TODO: SpotLight 추가 (위에서 아래로 집중)
    // const spotLight = new THREE.SpotLight(0x44ff88, 2, 20, Math.PI / 8);
    // spotLight.position.set(0, 8, 0);
    // spotLight.castShadow = true;
    // scene.add(spotLight);

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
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
      title="Chapter 03: Lighting"
      description="조명을 하나씩 주석 해제하면서 구체에 미치는 효과를 비교해봐. 조명 없으면 MeshStandardMaterial도 검게 보임."
    >
      <div ref={mountRef} style={{ display: "inline-block" }} />
    </ChapterLayout>
  );
}
