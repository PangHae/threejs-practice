import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import ChapterLayout from "../../components/ChapterLayout";

function buildSourceScene(): THREE.Scene {
  const scene = new THREE.Scene();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshStandardMaterial({ color: 0x444444 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1;
  scene.add(floor);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0xff6b6b }),
  );
  box.position.set(-1.5, 0, 0);
  scene.add(box);

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0x4ecdc4 }),
  );
  scene.add(sphere);

  const cylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 1.2, 32),
    new THREE.MeshStandardMaterial({ color: 0xffe66d }),
  );
  cylinder.position.set(1.5, 0, 0);
  scene.add(cylinder);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);

  return scene;
}

export default function GltfLoader() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    if (!mountRef.current) return;

    let cancelled = false;
    let frameId: number;
    let objectUrl: string;
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;
    const mount = mountRef.current;

    const w = 800, h = 500;
    const sourceScene = buildSourceScene();

    new GLTFExporter().parseAsync(sourceScene, { binary: true }).then((result) => {
      if (cancelled) return;
      const blob = new Blob([result as ArrayBuffer], { type: "model/gltf-binary" });
      objectUrl = URL.createObjectURL(blob);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x111827);

      const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
      camera.position.set(4, 3, 6);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(w, h);
      mount.appendChild(renderer.domElement);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;

      scene.add(new THREE.GridHelper(10, 10, 0x333333, 0x222222));
      scene.add(new THREE.AxesHelper(3));

      new GLTFLoader().load(
        objectUrl,
        (gltf) => {
          scene.add(gltf.scene);
          setProgress(100);
          setStatus("done");
          const animate = () => {
            frameId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
          };
          animate();
        },
        (xhr) => {
          if (xhr.total > 0) {
            setProgress(Math.round((xhr.loaded / xhr.total) * 100));
          }
        },
        (err) => {
          console.error("GLTFLoader error:", err);
          setStatus("error");
        },
      );
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      controls?.dispose();
      renderer?.dispose();
      if (renderer?.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      sourceScene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
    };
  }, []);

  return (
    <ChapterLayout
      title="Chapter 09: GLTF Export & Load"
      description="GLTFExporter로 씬을 GLB로 직렬화 → ObjectURL → GLTFLoader로 로드. onProgress로 진행률을 받아봐."
    >
      {status !== "done" && (
        <div style={{ width: 800, padding: "40px 0" }}>
          <div
            style={{
              marginBottom: 8,
              color: status === "error" ? "#f87171" : "#94a3b8",
              fontFamily: "monospace",
              fontSize: 13,
            }}
          >
            {status === "error" ? "Error loading GLTF" : `Loading... ${progress}%`}
          </div>
          <div
            style={{
              background: "#1e293b",
              borderRadius: 4,
              height: 8,
              overflow: "hidden",
              width: "100%",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: "#3b82f6",
                transition: "width 0.1s ease",
              }}
            />
          </div>
        </div>
      )}
      <div
        ref={mountRef}
        style={{ display: status === "done" ? "inline-block" : "none", cursor: "grab" }}
      />
    </ChapterLayout>
  );
}
