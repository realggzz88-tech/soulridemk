import type { ReactNode } from "react";

export function Stamp({
  children,
  tone = "ember",
  rotate = -3,
  hidden = false,
}: {
  children: ReactNode;
  tone?: "ember" | "teal";
  rotate?: number;
  hidden?: boolean;
}) {
  return (
    <span
      className={`stamp ${tone === "teal" ? "stamp--teal" : ""}`}
      style={{ ["--rot" as string]: `${rotate}deg` }}
      aria-hidden={hidden ? true : undefined}
    >
      {children}
    </span>
  );
}
