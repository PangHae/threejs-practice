# Chapter 09: GLTF Export & Load — Design Spec

Date: 2026-05-10

## Goal

Three.js GLTFExporter로 메모리 내 장면을 GLB로 내보낸 뒤, 동일 useEffect 안에서 GLTFLoader로 다시 불러와 렌더링하는 전체 흐름을 이해한다.

## Approach

GLTFExporter → ObjectURL → GLTFLoader (A안)

외부 에셋 파일 없이 코드 한 파일에서 export/import 흐름을 완결한다.

## File Structure

```
src/chapters/09-gltf-loader/
  index.tsx
```

`App.tsx`에 챕터 09 항목 추가.

## Component Design

### Export 단계 (useEffect 내부)

1. `buildSourceScene()` — 박스, 구, 원기둥, 바닥 평면 4개 메쉬 + `MeshStandardMaterial` + `DirectionalLight` + `AmbientLight` 포함한 Three.js Scene 반환
2. `GLTFExporter().parseAsync(sourceScene, { binary: true })` → `ArrayBuffer`
3. `new Blob([arrayBuffer], { type: 'model/gltf-binary' })` → `URL.createObjectURL(blob)` → `objectUrl`

### Load 단계

4. `GLTFLoader().load(objectUrl, onLoad, onProgress, onError)` 호출
   - `onProgress(xhr)` → `setProgress(Math.round(xhr.loaded / xhr.total * 100))`
   - `onLoad(gltf)` → `gltf.scene`을 렌더 씬에 추가, 애니메이션 루프 시작
   - `onError` → console.error

### Render 씬 구성

- `PerspectiveCamera` (fov 60, 800×500)
- `OrbitControls` (enableDamping)
- `GridHelper` + `AxesHelper`
- 조명은 GLB 내부에 포함됨 (export 시 같이 직렬화)

### UI 상태

- `progress: number` (0–100) state
- `progress < 100`: progress bar 표시 (캔버스 숨김)
- `progress === 100`: progress bar 숨기고 캔버스 표시

## Cleanup

```
cancelAnimationFrame → controls.dispose() → renderer.dispose()
→ mountRef.current?.removeChild(domElement)
→ URL.revokeObjectURL(objectUrl)
```

## Constraints

- react-three-fiber 사용 금지
- pnpm 전용
- 추가 패키지 없음 (`three/examples/jsm` 범위 내에서 해결)
