import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "viwash — Urus cucian semudah balas chat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FCE7F3",
          color: "#500724",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 36,
            fontWeight: 600,
            color: "#BE185D",
            marginBottom: 24,
          }}
        >
          viwash
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.1,
            marginBottom: 24,
          }}
        >
          Urus cucian semudah balas chat.
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#831843",
            textAlign: "center",
            maxWidth: 820,
          }}
        >
          Pesan laundry kiloan atau satuan, cek estimasi biaya, dan pantau
          status cucian dalam satu tempat.
        </div>
      </div>
    ),
    { ...size }
  );
}
