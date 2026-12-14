import { ImageResponse } from "next/og";
import { caseArt } from "./artwork";

export const alt = "What if ads could prove they fit? An interactive prototype by Joscha Koepke.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Preview() {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", alignItems: "center", padding: "60px 68px",
      background: "#f6f7f9", color: "#192537", fontFamily: "sans-serif",
    }}>
      <div style={{ display: "flex", flexDirection: "column", width: 595, height: "100%", justifyContent: "space-between" }}>
        <div style={{ fontSize: 29, color: "#485366" }}>Conversational Ads</div>
        <div style={{ fontSize: 78, letterSpacing: -4, lineHeight: 1.06, fontWeight: 700 }}>What if ads could prove they fit?</div>
        <div style={{ fontSize: 27, color: "#485366" }}>A prototype by Joscha Koepke</div>
      </div>
      <div style={{
        display: "flex", justifyContent: "space-around", alignItems: "center",
        background: "#ffffff", border: "2px solid #e6e8ec", borderRadius: 38, width: 478, height: 414,
        boxShadow: "0px 14px 35px #1d283810", padding: "0 16px",
      }}>
        {[false, true].map((mini) => {
          const color = mini ? "#087751" : "#bf352e";
          return (
            <div key={String(mini)} style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ display: "flex", position: "relative", width: 180, height: 225, alignItems: "flex-end", justifyContent: "center" }}>
                <img src={mini ? caseArt.atlas : caseArt.original} alt="" width={mini ? 150 : 180} height={mini ? 200 : 225} />
                <div style={{ position: "absolute", bottom: 0, left: 15, width: 150, height: 200, border: "4px dashed " + color, borderRadius: 9 }} />
              </div>
              <div style={{ color, fontSize: 25, fontWeight: 700, marginTop: 24 }}>{mini ? "Fits" : "Too large"}</div>
            </div>
          );
        })}
      </div>
    </div>,
    size
  );
}
