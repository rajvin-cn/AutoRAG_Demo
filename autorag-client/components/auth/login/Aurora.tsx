"use client";

/** Aurora gradient background — animated blue/purple/indigo blobs, pure CSS. */
export function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Base dark background */}
      <div className="absolute inset-0" style={{ background: "#040814" }} />

      {/* Aurora blob 1 — blue */}
      <div
        className="aurora-blob"
        style={{
          top: "-20%",
          left: "-10%",
          width: "70%",
          height: "60%",
          background: "radial-gradient(ellipse, rgba(59,130,246,0.28) 0%, transparent 70%)",
          animationDuration: "18s",
          animationDelay: "0s",
        }}
      />

      {/* Aurora blob 2 — purple */}
      <div
        className="aurora-blob"
        style={{
          top: "30%",
          right: "-15%",
          width: "65%",
          height: "65%",
          background: "radial-gradient(ellipse, rgba(124,58,237,0.13) 0%, transparent 70%)",
          animationDuration: "22s",
          animationDelay: "-6s",
          animationDirection: "reverse",
        }}
      />

      {/* Aurora blob 3 — indigo center */}
      <div
        className="aurora-blob"
        style={{
          top: "10%",
          left: "20%",
          width: "60%",
          height: "70%",
          background: "radial-gradient(ellipse, rgba(79,70,229,0.16) 0%, transparent 65%)",
          animationDuration: "26s",
          animationDelay: "-12s",
        }}
      />

      {/* Aurora blob 4 — cyan accent */}
      <div
        className="aurora-blob"
        style={{
          bottom: "-10%",
          left: "30%",
          width: "55%",
          height: "50%",
          background: "radial-gradient(ellipse, rgba(0,212,255,0.10) 0%, transparent 70%)",
          animationDuration: "20s",
          animationDelay: "-4s",
          animationDirection: "reverse",
        }}
      />

      {/* Fine dot-grid overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  );
}
