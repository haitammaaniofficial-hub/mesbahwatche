import { ImageResponse } from "next/og";

export const alt = "Mesbah Watches — Montres & coffrets cadeaux";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #111111, #000000)", color: "#ffffff" }}>
        <div style={{ fontSize: 96, letterSpacing: 18, fontFamily: "serif" }}>MESBAH</div>
        <div style={{ fontSize: 26, letterSpacing: 22, color: "#b59460", marginTop: 8 }}>WATCHES</div>
        <div style={{ fontSize: 30, marginTop: 56, color: "#a3a3a3" }}>Montres, accessoires & coffrets cadeaux</div>
      </div>
    ),
    size,
  );
}
