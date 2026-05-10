# GLTF Export & Load Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chapter 09를 추가해 GLTFExporter로 씬을 메모리에서 GLB로 직렬화하고, GLTFLoader로 다시 불러와 progress bar와 함께 렌더링한다.

**Architecture:** `useEffect` 하나 안에서 Export → ObjectURL → Load 순서로 진행한다. 외부 에셋 파일 없이 코드 한 파일에 전체 흐름이 담긴다. 로드 완료 후 OrbitControls로 씬을 탐색할 수 있다.

**Tech Stack:** React 19, TypeScript, Three.js 0.184 (`GLTFExporter`, `GLTFLoader`, `OrbitControls`)

---

### Task 1: Chapter 09 컴포넌트 생성

**Files:**
- Create: `src/chapters/09-gltf-loader/index.tsx`

> 이 프로젝트에는 테스트 프레임워크가 없으므로 TypeScript 컴파일(`pnpm build`)을 타입 검증으로, 브라우저 시각 확인을 기능 검증으로 사용한다.

- [ ] **Step 1: 파일 생성**

`src/chapters/09-gltf-loader/index.tsx` 파일을 아래 내용으로 생성한다:

```tsx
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

    let frameId: number;
    let objectUrl: string;
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;
    const mount = mountRef.current;

    const w = 800, h = 500;
    const sourceScene = buildSourceScene();

    new GLTFExporter().parseAsync(sourceScene, { binary: true }).then((result) => {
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
      cancelAnimationFrame(frameId);
      controls?.dispose();
      renderer?.dispose();
      if (renderer?.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      if (objectUrl) URL.revokeObjectURL(objectUrl);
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
        style={{ display: status === "done" ? "inline-block" : "none" }}
      />
    </ChapterLayout>
  );
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

```bash
pnpm build
```

Expected: 에러 없이 빌드 성공

- [ ] **Step 3: Commit**

```bash
git add src/chapters/09-gltf-loader/index.tsx
git commit -m "feat: add Chapter 09 GLTF export & load component"
```

---

### Task 2: App.tsx에 Chapter 09 등록

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: import 추가**

`src/App.tsx` 파일의 기존 import 블록 맨 아래(MemoryCleanup import 바로 다음)에 추가:

```tsx
import GltfLoader from "./chapters/09-gltf-loader";
```

- [ ] **Step 2: CHAPTERS 배열에 항목 추가**

`CHAPTERS` 배열의 마지막 항목(`{ id: "08", ... }`) 뒤에 추가:

```tsx
{ id: "09", label: "GLTF Loader", Component: GltfLoader },
```

- [ ] **Step 3: TypeScript 컴파일 확인**

```bash
pnpm build
```

Expected: 에러 없이 빌드 성공

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat: register Chapter 09 GLTF Loader in sidebar"
```

---

### Task 3: 브라우저 시각 확인

**Files:** (없음, 검증만)

- [ ] **Step 1: 개발 서버 시작**

```bash
pnpm dev
```

Expected: `http://localhost:5173` 에서 서버 시작

- [ ] **Step 2: 브라우저에서 확인**

1. 사이드바에서 "09 GLTF Loader" 클릭
2. 파란 progress bar가 0% → 100%로 채워지는 것 확인
3. 로딩 완료 후 Three.js 캔버스 나타나는 것 확인
4. 빨간 박스 / 청록 구 / 노란 원기둥 / 회색 바닥이 씬에 보이는 것 확인
5. 마우스 드래그/휠로 OrbitControls 동작 확인
6. 브라우저 콘솔에 에러 없는 것 확인
