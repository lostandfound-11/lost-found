import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          color: "#e8e8e8",
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: -1,
          borderRadius: 12,
        }}
      >
        L<span style={{ color: "#ffffff" }}>&amp;</span>F
      </div>
    ),
    size,
  );
}
