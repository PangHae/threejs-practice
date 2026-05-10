import { useState } from "react";
import BasicScene from "./chapters/01-basic-scene";
import GeometryMaterial from "./chapters/02-geometry-material";
import Lighting from "./chapters/03-lighting";
import AnimationLoop from "./chapters/04-animation-loop";
import OrbitControlsChapter from "./chapters/05-orbit-controls";
import RotationQuaternion from "./chapters/06-rotation-quaternion";
import InstancedMeshChapter from "./chapters/07-instanced-mesh";
import MemoryCleanup from "./chapters/08-memory-cleanup";
import GltfLoader from "./chapters/09-gltf-loader";
import GltfExternal from "./chapters/10-gltf-external";

const CHAPTERS = [
  { id: "01", label: "Basic Scene", Component: BasicScene },
  { id: "02", label: "Geometry & Material", Component: GeometryMaterial },
  { id: "03", label: "Lighting", Component: Lighting },
  { id: "04", label: "Animation Loop", Component: AnimationLoop },
  { id: "05", label: "OrbitControls", Component: OrbitControlsChapter },
  { id: "06", label: "Euler vs Quaternion", Component: RotationQuaternion },
  { id: "07", label: "InstancedMesh", Component: InstancedMeshChapter },
  { id: "08", label: "Memory Cleanup", Component: MemoryCleanup },
  { id: "09", label: "GLTF Loader", Component: GltfLoader },
  { id: "10", label: "GLTF External", Component: GltfExternal },
];

export default function App() {
  const [active, setActive] = useState("01");
  const current = CHAPTERS.find((c) => c.id === active)!;

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "sans-serif",
        background: "#0a0e1a",
        color: "#e2e8f0",
      }}
    >
      <aside
        style={{
          width: "220px",
          borderRight: "1px solid #1e293b",
          padding: "20px 0",
          flexShrink: 0,
        }}
      >
        <p
          style={{
            padding: "0 16px",
            color: "#64748b",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            marginBottom: "12px",
          }}
        >
          CHAPTERS
        </p>
        {CHAPTERS.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "8px 16px",
              background: active === c.id ? "#1e3a5f" : "transparent",
              color: active === c.id ? "#60a5fa" : "#94a3b8",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              borderLeft:
                active === c.id ? "2px solid #3b82f6" : "2px solid transparent",
            }}
          >
            <span style={{ color: "#475569", marginRight: "6px" }}>{c.id}</span>
            {c.label}
          </button>
        ))}
      </aside>

      <main style={{ flex: 1, overflow: "auto" }}>
        <current.Component />
      </main>
    </div>
  );
}
