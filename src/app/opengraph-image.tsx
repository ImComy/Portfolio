import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Ahmed El-Shazly (Comy) — MERN Stack Developer & UI/UX Designer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function readPublicPngDataUri(relPath: string): string {
  const fullPath = path.join(process.cwd(), "public", relPath);
  const buf = fs.readFileSync(fullPath);
  return `data:image/png;base64,${buf.toString("base64")}`;
}

function getIsmailiaScene(): "day" | "night" {
  try {
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Cairo",
      hour: "numeric",
      hour12: false,
    }).format(new Date());
    const hour = Number(hourStr);
    return hour >= 6 && hour < 18 ? "day" : "night";
  } catch {
    return "night";
  }
}

function buildPixelCatSvgDataUri(isDay: boolean): string {
  const eyes = isDay
    ? `<rect x="5" y="8" width="2" height="2" fill="#0f172a"/>
       <rect x="9" y="8" width="2" height="2" fill="#0f172a"/>
       <rect x="5" y="8" width="1" height="1" fill="#ffffff"/>
       <rect x="9" y="8" width="1" height="1" fill="#ffffff"/>`
    : `<rect x="5" y="9" width="2" height="1" fill="#0f172a"/>
       <rect x="9" y="9" width="2" height="1" fill="#0f172a"/>`;

  const note = isDay
    ? `<rect x="13" y="2" width="1" height="3" fill="#60a5fa"/>
       <rect x="14" y="2" width="1" height="1" fill="#60a5fa"/>
       <rect x="12" y="4" width="2" height="1" fill="#60a5fa"/>`
    : `<rect x="12" y="2" width="3" height="1" fill="#93c5fd"/>
       <rect x="13" y="3" width="1" height="1" fill="#93c5fd"/>
       <rect x="12" y="4" width="3" height="1" fill="#93c5fd"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">
    <rect x="3" y="3" width="2" height="3" fill="#0f172a"/>
    <rect x="11" y="3" width="2" height="3" fill="#0f172a"/>
    <rect x="4" y="4" width="1" height="2" fill="#f1f5f9"/>
    <rect x="11" y="4" width="1" height="2" fill="#f1f5f9"/>
    <rect x="4" y="5" width="1" height="1" fill="#f472b6"/>
    <rect x="11" y="5" width="1" height="1" fill="#f472b6"/>
    <rect x="4" y="5" width="8" height="1" fill="#0f172a"/>
    <rect x="3" y="6" width="10" height="6" fill="#0f172a"/>
    <rect x="4" y="12" width="8" height="1" fill="#0f172a"/>
    <rect x="4" y="6" width="8" height="6" fill="#f8fafc"/>
    <rect x="3" y="7" width="10" height="4" fill="#f8fafc"/>
    <rect x="2" y="9" width="1" height="1" fill="#94a3b8"/>
    <rect x="13" y="9" width="1" height="1" fill="#94a3b8"/>
    ${eyes}
    <rect x="7" y="10" width="2" height="1" fill="#f472b6"/>
    ${note}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function OpenGraphImage(): ImageResponse {
  const scene = getIsmailiaScene();
  const isDay = scene === "day";

  const skyBg = readPublicPngDataUri(isDay ? "sky/day/1.png" : "sky/night/1.png");
  const celestial = readPublicPngDataUri(
    isDay ? "sky/day/sun.png" : "sky/night/2.png"
  );
  const horizon = readPublicPngDataUri(
    isDay ? "sky/horizon/day.png" : "sky/horizon/night.png"
  );
  const catUri = buildPixelCatSvgDataUri(isDay);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: isDay ? "#6aadff" : "#00003e",
          fontFamily: "sans-serif",
          color: "#ffffff",
        }}
      >
        {/* Pixel Sky Layer */}
        <img
          src={skyBg}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Sun / Moon + Stars Layer */}
        <img
          src={celestial}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Grounded Pixel Horizon */}
        <img
          src={horizon}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "bottom",
          }}
        />

        {/* Left-to-right readability scrim so text pops over both Day & Night skies */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: isDay
              ? "linear-gradient(90deg, rgba(11, 15, 27, 0.78) 0%, rgba(11, 15, 27, 0.48) 58%, rgba(11, 15, 27, 0.14) 100%)"
              : "linear-gradient(90deg, rgba(7, 10, 22, 0.82) 0%, rgba(7, 10, 22, 0.48) 60%, rgba(7, 10, 22, 0.16) 100%)",
          }}
        />

        {/* Main Content */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "54px 68px",
          }}
        >
          {/* Top Bar */}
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
                gap: "10px",
                padding: "8px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(255, 255, 255, 0.22)",
                backgroundColor: "rgba(11, 15, 27, 0.65)",
                fontSize: "18px",
                letterSpacing: "0.08em",
                color: "#93c5fd",
              }}
            >
              <span>COMY · @IMCOMY</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                backgroundColor: "rgba(11, 15, 27, 0.55)",
                fontSize: "17px",
                color: "#e2e8f0",
              }}
            >
              <span>{isDay ? "Ismailia · Day Sky" : "Ismailia · Night Sky"}</span>
            </div>
          </div>

          {/* Centerpiece Bio */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              maxWidth: "820px",
            }}
          >
            <div
              style={{
                fontSize: "22px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: isDay ? "#fcd34d" : "#60a5fa",
                fontWeight: 600,
              }}
            >
              MERN Stack Developer & UI/UX Designer
            </div>
            <div
              style={{
                fontSize: "74px",
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: "-0.03em",
                color: "#ffffff",
              }}
            >
              Ahmed El-Shazly
            </div>
            <div
              style={{
                fontSize: "26px",
                lineHeight: 1.4,
                color: "rgba(241, 245, 249, 0.92)",
              }}
            >
              Designing calm interfaces and shipping full-stack products from scratch — StudySync, Modaresy, Mot7km & SubAny.
            </div>
          </div>

          {/* Bottom Strip + Pixel Cat */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                padding: "10px 18px",
                borderRadius: "12px",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                backgroundColor: "rgba(11, 15, 27, 0.65)",
                fontSize: "19px",
                color: "#e2e8f0",
              }}
            >
              <span>React</span>
              <span style={{ color: "#60a5fa" }}>·</span>
              <span>Next.js</span>
              <span style={{ color: "#60a5fa" }}>·</span>
              <span>TypeScript</span>
              <span style={{ color: "#60a5fa" }}>·</span>
              <span>Node.js</span>
              <span style={{ color: "#60a5fa" }}>·</span>
              <span>MongoDB</span>
            </div>

            {/* Pixel Cat on the Horizon */}
            <img
              src={catUri}
              alt=""
              width={96}
              height={96}
              style={{
                width: "96px",
                height: "96px",
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
