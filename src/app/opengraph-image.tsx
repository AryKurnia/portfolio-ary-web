import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const DISPLAY_HOST = SITE_URL.replace(/^https?:\/\//, "");

/** Open Graph card bergaya terminal monokrom, 100% statis (build-safe offline). */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1A1A1A",
          padding: 48,
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            border: "1px solid #2E2E2E",
            borderRadius: 16,
            backgroundColor: "#141414",
            overflow: "hidden",
          }}
        >
          {/* Window chrome */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 28px",
              borderBottom: "1px solid #2E2E2E",
              backgroundColor: "#1A1A1A",
            }}
          >
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#5C5C5C" }} />
              <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#5C5C5C" }} />
              <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#5C5C5C" }} />
            </div>
            <div style={{ fontSize: 18, color: "#A3A3A3" }}>portfolio — arykurnia</div>
            <div style={{ width: 56 }} />
          </div>

          {/* Main body */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 72px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28 }}>
              <svg width="48" height="48" viewBox="0 0 16 16" fill="#FFFFFF">
                <rect x="3" y="5" width="1" height="1" />
                <rect x="2" y="6" width="3" height="1" />
                <rect x="1" y="7" width="2" height="1" />
                <rect x="4" y="7" width="2" height="1" />
                <rect x="7" y="3" width="2" height="10" />
                <rect x="13" y="3" width="2" height="1" />
                <rect x="12" y="4" width="2" height="1" />
                <rect x="11" y="5" width="2" height="1" />
                <rect x="10" y="6" width="2" height="1" />
                <rect x="10" y="7" width="1" height="2" />
                <rect x="10" y="9" width="2" height="1" />
                <rect x="11" y="10" width="2" height="1" />
                <rect x="12" y="11" width="2" height="1" />
                <rect x="13" y="12" width="2" height="1" />
              </svg>
              <div style={{ fontSize: 22, color: "#A3A3A3" }}>$ whoami</div>
            </div>

            <div
              style={{
                fontSize: 76,
                fontWeight: 700,
                color: "#FFFFFF",
                lineHeight: 1.1,
                letterSpacing: -1,
              }}
            >
              {SITE_NAME}
            </div>

            <div
              style={{
                marginTop: 20,
                fontSize: 32,
                color: "#A3A3A3",
                lineHeight: 1.3,
              }}
            >
              Web &amp; Back-End Developer
            </div>
          </div>

          {/* Status bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 28px",
              borderTop: "1px solid #2E2E2E",
              backgroundColor: "#1A1A1A",
              fontSize: 20,
            }}
          >
            <div style={{ color: "#E5E5E5" }}>Next.js · Node.js · TypeScript · REST API</div>
            <div style={{ color: "#A3A3A3" }}>{DISPLAY_HOST}</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
