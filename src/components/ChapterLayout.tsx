import type { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

export default function ChapterLayout({ title, description, children }: Props) {
  return (
    <div style={{ padding: "24px" }}>
      <h2 style={{ marginBottom: "4px" }}>{title}</h2>
      <p style={{ color: "#888", marginBottom: "16px", fontSize: "14px" }}>
        {description}
      </p>
      {children}
    </div>
  );
}
