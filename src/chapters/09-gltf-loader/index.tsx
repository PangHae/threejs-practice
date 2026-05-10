import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import ChapterLayout from "../../components/ChapterLayout";

// ─────────────────────────────────────────────────────────────────────────────
// [1단계] 내보낼 Three.js 씬을 만드는 함수
//
// 이 씬은 "데이터 소스" 역할만 한다.
// canvas에 붙이지 않으므로 화면에 절대 표시되지 않는다.
// Exporter에게 "이 도형들을 GLB 바이너리로 변환해줘" 라고 넘겨줄 재료다.
// ─────────────────────────────────────────────────────────────────────────────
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

    // cleanup 함수에서도 접근해야 하는 값들을 여기에 선언
    let cancelled = false;
    let frameId: number;
    let objectUrl: string;
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;
    const mount = mountRef.current;

    const w = 800, h = 500;

    // ─────────────────────────────────────────────────────────────────────────
    // [2단계] 소스 씬 생성
    //
    // 아직 아무것도 화면에 그리지 않는다.
    // 이 객체는 Exporter에게 넘길 "재료"다.
    // ─────────────────────────────────────────────────────────────────────────
    const sourceScene = buildSourceScene();

    // ─────────────────────────────────────────────────────────────────────────
    // [3단계] GLTFExporter: sourceScene → GLB 바이너리로 직렬화 (비동기)
    //
    // parseAsync는 Promise를 반환한다.
    // 즉, 이 줄에서 함수가 블로킹되지 않고 바로 다음 줄로 넘어간다.
    // 변환이 끝나면 .then() 콜백이 호출된다.
    //
    // binary: true → .glb 포맷 (바이너리). false면 .gltf (JSON)
    // ─────────────────────────────────────────────────────────────────────────
    new GLTFExporter().parseAsync(sourceScene, { binary: true }).then((result) => {
      // 컴포넌트가 이미 언마운트됐으면 이후 로직을 전부 건너뜀
      if (cancelled) return;

      // ───────────────────────────────────────────────────────────────────────
      // [4단계] GLB 바이너리 → 메모리 URL(ObjectURL) 생성
      //
      // result는 ArrayBuffer (GLB 바이너리 데이터).
      // Blob으로 감싼 뒤 URL.createObjectURL로 "blob:http://..." 형태의
      // 가상 URL을 만든다.
      //
      // 이 URL은 실제 파일이 아니라 메모리에만 존재한다.
      // GLTFLoader는 URL을 받아서 fetch하기 때문에, 파일 경로 대신
      // 이 메모리 URL을 넘기면 네트워크 없이 로드할 수 있다.
      // ───────────────────────────────────────────────────────────────────────
      const blob = new Blob([result as ArrayBuffer], { type: "model/gltf-binary" });
      objectUrl = URL.createObjectURL(blob);

      // ───────────────────────────────────────────────────────────────────────
      // [5단계] 렌더링용 씬 / 카메라 / 렌더러 생성
      //
      // sourceScene(2단계)과 완전히 별개인 새 씬이다.
      // sourceScene은 Exporter에 넘긴 "원본 데이터"고,
      // 이 scene은 GLTFLoader가 로드한 결과물을 담아서 실제로 그릴 씬이다.
      //
      // renderer.domElement는 <canvas> 태그다.
      // mount.appendChild로 DOM에 붙여야 비로소 화면에 보인다.
      // ───────────────────────────────────────────────────────────────────────
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x111827);

      const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
      camera.position.set(4, 3, 6);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(w, h);
      mount.appendChild(renderer.domElement); // 여기서 canvas가 화면에 붙음

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;

      scene.add(new THREE.GridHelper(10, 10, 0x333333, 0x222222));
      scene.add(new THREE.AxesHelper(3));

      // ───────────────────────────────────────────────────────────────────────
      // [6단계] GLTFLoader: ObjectURL → 파싱 (비동기)
      //
      // 내부적으로 fetch(objectUrl)을 호출한다.
      // 파싱이 끝나면 성공 콜백(첫 번째 인자)이 호출된다.
      // ───────────────────────────────────────────────────────────────────────
      new GLTFLoader().load(
        objectUrl,

        // 성공 콜백: GLB 파싱 완료 시 호출됨
        (gltf) => {
          // ─────────────────────────────────────────────────────────────────
          // [7단계] 로드된 모델을 렌더링 씬에 추가
          //
          // gltf.scene은 GLB 안에 들어있던 오브젝트 트리다.
          // 5단계에서 만든 렌더링용 scene에 add해야 실제로 그려진다.
          // ─────────────────────────────────────────────────────────────────
          scene.add(gltf.scene);
          setProgress(100);
          setStatus("done");

          // ─────────────────────────────────────────────────────────────────
          // [8단계] 애니메이션 루프 시작 → 여기서 처음으로 렌더링이 일어남
          //
          // renderer.render(scene, camera)가 실제로 픽셀을 canvas에 찍는다.
          // 이 호출이 없으면 canvas가 DOM에 있어도 화면은 검은색이다.
          //
          // requestAnimationFrame은 매 프레임마다 animate를 재귀 호출해서
          // 화면을 계속 갱신한다 (보통 60fps).
          // ─────────────────────────────────────────────────────────────────
          const animate = () => {
            frameId = requestAnimationFrame(animate);
            controls.update(); // damping 계산
            renderer.render(scene, camera); // 실제 픽셀 그리기
          };
          animate(); // 루프 시작
        },

        // 진행률 콜백: 다운로드/파싱 중간중간 호출됨
        (xhr) => {
          if (xhr.total > 0) {
            setProgress(Math.round((xhr.loaded / xhr.total) * 100));
          }
        },

        // 에러 콜백
        (err) => {
          console.error("GLTFLoader error:", err);
          setStatus("error");
        },
      );
    });

    // ─────────────────────────────────────────────────────────────────────────
    // cleanup: 컴포넌트 언마운트 시 자원 해제
    //
    // cancelled = true로 설정하면 아직 진행 중인 비동기 콜백들이
    // 자원을 새로 만들지 않고 조기 종료된다 (66번 줄 if 체크).
    // ─────────────────────────────────────────────────────────────────────────
    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      controls?.dispose();
      renderer?.dispose();
      if (renderer?.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      if (objectUrl) URL.revokeObjectURL(objectUrl); // 메모리 URL 해제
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
