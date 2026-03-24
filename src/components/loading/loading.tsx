import React from "react";

type LoadingProps = {
  style?: React.CSSProperties;
  open?: boolean;
  size?: number; // optional size in pixels
};

export function Loading({ style, open = true, size = 40 }: LoadingProps) {
  if (!open) return null;

  const flexStyle = style?.height ? {} : { flex: 1 };

  return (
    <div
      style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 500, ...flexStyle, ...style }}
    >
      <div
        className="w-10 h-10 border-4 border-t-transparent border-blue-500 rounded-full animate-spin"
        style={{ width: size, height: size }}
      />
    </div>
  );
}