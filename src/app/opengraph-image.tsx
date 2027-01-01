import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ahmed El-Shazly (Comy) — MERN Stack Developer & UI/UX Designer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0b0f1b",
          backgroundImage:
            "radial-gradient(rgba(96, 165, 250, 0.16) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(148, 163, 184, 0.28)",
              backgroundColor: "rgba(15, 23, 42, 0.78)",
              fontSize: "20px",
              color: "#93c5fd",
              letterSpacing: "0.06em",
            }}
          >
            <span>COMY · IMCOMY.VERCEL.APP</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "20px",
              color: "#cbd5e1",
            }}
          >
            <span>Ismailia, Egypt · Suez Canal University</span>
          </div>
        </div>

        {/* Centerpiece identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "24px",
              color: "#f59e0b",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            MERN Stack Developer & UI/UX Designer
          </div>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            Ahmed El-Shazly
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#94a3b8",
              maxWidth: "880px",
            }}
          >
            Building calm, production-grade web apps, offline-first PWAs, and browser tooling.
          </div>
        </div>

        {/* Bottom proof strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.22)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#cbd5e1",
          }}
        >
          <div style={{ display: "flex", gap: "24px" }}>
            <span>StudySync</span>
            <span style={{ color: "#60a5fa" }}>·</span>
            <span>Modaresy (Creativa 3rd)</span>
            <span style={{ color: "#60a5fa" }}>·</span>
            <span>Mot7km</span>
            <span style={{ color: "#60a5fa" }}>·</span>
            <span>SubAny</span>
          </div>
          <span style={{ color: "#60a5fa" }}>React · Next.js · TypeScript · Node.js</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
