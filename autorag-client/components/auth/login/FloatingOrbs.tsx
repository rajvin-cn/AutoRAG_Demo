"use client";

/**
 * 6 large blurred orbs with independent trajectories and extreme slow timing.
 * Each orb uses a unique CSS keyframe (orbDrift1–6) from globals.css.
 * Pure CSS — zero JS, GPU-composited (transform/opacity only).
 */
export function FloatingOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* 480px — primary blue, blur 130px */}
      <div
        className="orb"
        style={{
          width: 480, height: 480,
          top: "-12%", left: "-8%",
          background: "radial-gradient(circle, rgba(37,99,235,0.22) 0%, transparent 70%)",
          filter: "blur(130px)",
          animation: "orbDrift1 55s ease-in-out infinite",
        }}
      />

      {/* 360px — indigo, blur 100px */}
      <div
        className="orb"
        style={{
          width: 360, height: 360,
          top: "50%", right: "-5%",
          background: "radial-gradient(circle, rgba(99,102,241,0.20) 0%, transparent 70%)",
          filter: "blur(100px)",
          animation: "orbDrift2 72s ease-in-out infinite reverse",
          animationDelay: "-18s",
        }}
      />

      {/* 280px — purple, blur 90px */}
      <div
        className="orb"
        style={{
          width: 280, height: 280,
          bottom: "-5%", left: "25%",
          background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)",
          filter: "blur(90px)",
          animation: "orbDrift3 88s ease-in-out infinite",
          animationDelay: "-32s",
        }}
      />

      {/* 200px — emerald, blur 65px */}
      <div
        className="orb"
        style={{
          width: 200, height: 200,
          top: "60%", left: "55%",
          background: "radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)",
          filter: "blur(65px)",
          animation: "orbDrift4 60s ease-in-out infinite reverse",
          animationDelay: "-9s",
        }}
      />

      {/* 140px — cyan, blur 50px */}
      <div
        className="orb"
        style={{
          width: 140, height: 140,
          top: "20%", right: "20%",
          background: "radial-gradient(circle, rgba(6,182,212,0.16) 0%, transparent 70%)",
          filter: "blur(50px)",
          animation: "orbDrift5 45s ease-in-out infinite",
          animationDelay: "-25s",
        }}
      />

      {/* 90px — violet accent, blur 35px */}
      <div
        className="orb"
        style={{
          width: 90, height: 90,
          top: "40%", left: "40%",
          background: "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)",
          filter: "blur(35px)",
          animation: "orbDrift6 80s ease-in-out infinite reverse",
          animationDelay: "-44s",
        }}
      />
    </div>
  );
}
