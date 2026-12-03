import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import "./Montage";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <AbsoluteFill style={{ transform: "scale(1.08)" }}>
      <OffthreadVideo src={staticFile("s8s.mp4")} startFrom={8} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(1.1) contrast(1.06)" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.45) 100%)" }} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 175, textAlign: "center" }}>
      <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 40, letterSpacing: 8, color: "rgba(255,255,255,0.9)" }}>SVERIGE · TJUST SKÄRGÅRD</div>
      <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 132, letterSpacing: -3, color: "#F2C94C", marginTop: 6, textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>Loftahammar</div>
      <div style={{ direction: "rtl", fontFamily: "Lalezar", fontSize: 78, color: "white", marginTop: 0, WebkitTextStroke: "3px rgba(0,0,0,0.5)", paintOrder: "stroke fill", textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>بلدة صغيرة على بوابة مئات الجزر</div>
    </AbsoluteFill>
  </AbsoluteFill>
);
