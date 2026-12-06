import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { formatMoney } from "@/lib/format";
import { getAllVehicles, getLowestDailyRate } from "@/lib/fleet/repository";

export const alt = `${siteConfig.name}: car hire by the day`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The card shown when the site is shared: a highway sign. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#22282B",
      }}
    >
      <div
        style={{
          width: 1040,
          height: 470,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 80px",
          background: "#0B6E4F",
          borderRadius: 40,
          border: "10px solid #0B6E4F",
          boxShadow: "inset 0 0 0 8px #ffffff",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: -2 }}>{siteConfig.name}</div>
        <div style={{ fontSize: 44, marginTop: 24, opacity: 0.92 }}>
          {`${getAllVehicles().length} cars from ${formatMoney(getLowestDailyRate() * 100)} a day`}
        </div>
        <div style={{ display: "flex", marginTop: 44 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              style={{ width: 90, height: 14, background: "#F5C518", marginRight: 50 }}
            />
          ))}
        </div>
      </div>
    </div>,
    size,
  );
}
