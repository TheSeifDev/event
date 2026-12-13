import { ImageResponse } from "next/og";

export const alt = "Tazkara — event registration, QR tickets and door scanning";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const navy = "#14163a";
const gold = "#e8b23a";
const paper = "#f7f7fb";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: navy,
          padding: "80px 90px",
          color: paper,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: gold,
              color: navy,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            T
          </div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>Tazkara</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.15,
            }}
          >
            <div style={{ display: "flex" }}>
              Events, QR tickets and door scanning
            </div>
            <div style={{ display: "flex", color: gold }}>in one platform</div>
          </div>
          <div style={{ fontSize: 30, color: "#c9cbe4", maxWidth: 900 }}>
            Create the event, share the registration link, email QR tickets and
            scan guests in and out with live attendance stats.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 26 }}>
          {["Public registration", "Atomic scanning", "Live stats + CSV"].map(
            (label) => (
              <div
                key={label}
                style={{
                  border: `1px solid ${gold}`,
                  color: gold,
                  borderRadius: 999,
                  padding: "10px 24px",
                  display: "flex",
                }}
              >
                {label}
              </div>
            ),
          )}
        </div>
      </div>
    ),
    size,
  );
}
