import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import ChapterLayout from "../../components/ChapterLayout";

const DUCK_URL =
  "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb";

export default function GltfExternal() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    if (!mountRef.current) return;

    let cancelled = false;
    let frameId: number;
    const mount = mountRef.current;

    const w = 800, h = 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);

    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 200);
    camera.position.set(3, 2, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    scene.add(new THREE.GridHelper(10, 10, 0x333333, 0x222222));
    scene.add(new THREE.AxesHelper(3));
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    new GLTFLoader().load(
      DUCK_URL,
      (gltf) => {
        if (cancelled) return;

        const box = new THREE.Box3().setFromObject(gltf.scene);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3()).length();

        gltf.scene.position.sub(center);

        camera.position.set(0, size * 0.3, size * 1.2);
        controls.target.set(0, 0, 0);
        controls.update();

        scene.add(gltf.scene);
        setStatus("done");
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

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      controls.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <ChapterLayout
      title="Chapter 10: GLTF 외부 모델 로드"
      description="GLTFLoader로 외부 .glb URL에서 Duck 모델을 직접 로드. Box3으로 bounding box 계산 후 씬 중앙 자동 정렬."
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
            {status === "error" ? "Error loading model" : `Downloading Duck.glb… ${progress}%`}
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
