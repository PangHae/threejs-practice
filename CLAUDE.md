# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 환경 요구사항

- **Node**: nvm `22.21.1` 고정 (`nvm use 22.21.1`)
- **패키지 매니저**: `pnpm` 전용 — npm/yarn 사용 금지
- **스택**: React + TypeScript + Vite + 순수 `three` 패키지 (react-three-fiber 사용 금지)

## 주요 명령어

```bash
pnpm dev        # 개발 서버 (http://localhost:5173)
pnpm build      # 프로덕션 빌드
pnpm preview    # 빌드 결과 미리보기
```

## 아키텍처

챕터별 독립 Three.js 실습 환경. 사이드바에서 챕터를 선택하면 해당 컴포넌트가 메인 영역에 렌더링된다.

```
src/
├── chapters/          # 챕터별 Three.js 실습 (01~08)
├── components/
│   └── ChapterLayout.tsx   # 챕터 공통 래퍼 (title, description + 캔버스 슬롯)
├── App.tsx            # 사이드바 네비게이션 + 챕터 라우팅
└── index.css
```

### Three.js 컴포넌트 패턴

모든 챕터는 동일한 구조를 따른다:

```tsx
const mountRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  // 1. Scene / Camera / Renderer 생성 후 mountRef.current에 append
  // 2. 애니메이션 루프 시작
  return () => {
    // cleanup: cancelAnimationFrame → dispose → removeChild
  };
}, []);

return <div ref={mountRef} />;
```

### 챕터 목록

| 챕터 | 주제 |
|------|------|
| 01 | Scene + Camera + Renderer 기초 (정적 렌더링) |
| 02 | Geometry & Material 종류 비교 (Basic / Lambert / Standard) |
| 03 | 조명 종류 비교 (Ambient / Directional / Point / Spot) |
| 04 | Animation Loop + delta time (THREE.Clock) |
| 05 | OrbitControls (damping, dispose) |
| 06 | Euler vs Quaternion + slerp 보간 |
| 07 | InstancedMesh 성능 실습 (draw call 비교) |
| 08 | dispose() + useEffect cleanup (메모리 누수 시연) |

### 주의사항

- 챕터 02부터는 `renderer.dispose()` + `mountRef.current?.removeChild(renderer.domElement)` cleanup 패턴 적용
- OrbitControls 사용 시 `controls.dispose()`도 cleanup에 포함
- InstancedMesh는 `setMatrixAt()` 후 반드시 `instanceMatrix.needsUpdate = true`
