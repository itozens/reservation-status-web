import { useState, useEffect, useRef, useCallback } from "react";
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  TrendingUp, TrendingDown, Minus, ChevronRight, MapPin, ChevronLeft,
  ArrowUpRight,
} from "lucide-react";

// ─── COLOR TOKENS ───
const C = {
  paper: "#F2F1EA", paperDeep: "#EBEAE1", surface: "#FBFBF8",
  ink: "#181A16", inkSec: "#5C5F55", inkDim: "#96988C",
  rule: "#D9D8CB", ruleStrong: "#C7C6B6",
  brick: "#AC3A22", brickDim: "#8C2E1B",
  forest: "#2E5D45", forestDim: "#234934",
  navy: "#2B3F5C", ochre: "#B4791F",
};

const serif = "'Fraunces', 'Iowan Old Style', Georgia, serif";
const body = "'Source Sans 3', 'Inter', -apple-system, sans-serif";
const mono = "'JetBrains Mono', 'SF Mono', Consolas, monospace";

// ═══════════════════════════════════════════════════════
// ░░░  INTRO SCREEN
// ═══════════════════════════════════════════════════════

function IntroScreen({ onEnter }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const elementsRef = useRef([]);
  const [phase, setPhase] = useState(0); // 0=mounting, 1=canvas ready, 2=title, 3=subtitle, 4=button
  const [exiting, setExiting] = useState(false);

  // Staggered reveal
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 100);
    const t2 = setTimeout(() => setPhase(2), 900);
    const t3 = setTimeout(() => setPhase(3), 1700);
    const t4 = setTimeout(() => setPhase(4), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, []);

  // Canvas floating elements
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, dpr;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Create floating measurement elements
    const els = [];
    const count = Math.floor(Math.min(w, 1400) / 45);

    for (let i = 0; i < count; i++) {
      const kind = Math.random();
      els.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.12,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.002,
        size: 14 + Math.random() * 32,
        opacity: 0.14 + Math.random() * 0.22,
        type: kind < 0.35 ? "bracket" : kind < 0.6 ? "tick" : kind < 0.8 ? "line" : "dot",
        accent: Math.random() < 0.12,
        phase: Math.random() * Math.PI * 2,
      });
    }
    elementsRef.current = els;

    let time = 0;
    const draw = () => {
      time += 0.008;
      ctx.clearRect(0, 0, w, h);

      for (const el of els) {
        // Gentle sine drift layered on velocity
        el.x += el.vx + Math.sin(time + el.phase) * 0.06;
        el.y += el.vy + Math.cos(time * 0.7 + el.phase) * 0.04;
        el.rotation += el.vr;

        // Wrap around edges
        if (el.x < -60) el.x = w + 60;
        if (el.x > w + 60) el.x = -60;
        if (el.y < -60) el.y = h + 60;
        if (el.y > h + 60) el.y = -60;

        ctx.save();
        ctx.translate(el.x, el.y);
        ctx.rotate(el.rotation);
        ctx.globalAlpha = el.opacity;

        const color = el.accent ? C.brick : C.inkDim;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = el.accent ? 1.7 : 1.1;
        ctx.lineCap = "round";

        const s = el.size;

        if (el.type === "bracket") {
          // Caliper jaw bracket — ⌐ shape
          ctx.beginPath();
          ctx.moveTo(-s * 0.4, -s * 0.5);
          ctx.lineTo(-s * 0.4, s * 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-s * 0.4, -s * 0.5);
          ctx.lineTo(-s * 0.05, -s * 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-s * 0.4, s * 0.5);
          ctx.lineTo(-s * 0.05, s * 0.5);
          ctx.stroke();
        } else if (el.type === "tick") {
          // Short measurement tick
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.3);
          ctx.lineTo(0, s * 0.3);
          ctx.stroke();
          // cross tick
          ctx.beginPath();
          ctx.moveTo(-s * 0.15, 0);
          ctx.lineTo(s * 0.15, 0);
          ctx.stroke();
        } else if (el.type === "line") {
          // Thin ruled line
          ctx.beginPath();
          ctx.moveTo(-s * 0.6, 0);
          ctx.lineTo(s * 0.6, 0);
          ctx.stroke();
          // fine ticks at ends
          ctx.beginPath();
          ctx.moveTo(-s * 0.6, -s * 0.08);
          ctx.lineTo(-s * 0.6, s * 0.08);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(s * 0.6, -s * 0.08);
          ctx.lineTo(s * 0.6, s * 0.08);
          ctx.stroke();
        } else {
          // Data point circle
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.08, 0, Math.PI * 2);
          ctx.fill();
          // ring
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const handleEnter = () => {
    setExiting(true);
    setTimeout(onEnter, 800);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: C.paper, zIndex: 1000,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      opacity: exiting ? 0 : 1,
      transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
      overflow: "hidden",
    }}>
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      />

      {/* Central content */}
      <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "0 32px" }}>

        {/* Thin caliper line that extends outward */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 32,
          opacity: phase >= 2 ? 1 : 0,
          transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
        }}>
          <div style={{
            width: phase >= 2 ? 60 : 0, height: 1, background: C.brick,
            transition: "width 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }} />
          <div style={{
            width: 6, height: 6, border: `1px solid ${C.brick}`, borderRadius: "50%",
            margin: "0 8px", flexShrink: 0,
          }} />
          <div style={{
            width: phase >= 2 ? 60 : 0, height: 1, background: C.brick,
            transition: "width 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }} />
        </div>

        {/* Title */}
        <div style={{
          fontFamily: serif, fontSize: 58, fontWeight: 600, color: C.ink,
          letterSpacing: -1, lineHeight: 1.05,
          opacity: phase >= 2 ? 1 : 0,
          transform: phase >= 2 ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1), transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)",
        }}>
          Reservation
          <br />
          Status
        </div>

        {/* Subtitle */}
        <div style={{
          fontFamily: mono, fontSize: 11, letterSpacing: 2.5, textTransform: "uppercase",
          color: C.inkDim, marginTop: 20,
          opacity: phase >= 3 ? 1 : 0,
          transform: phase >= 3 ? "translateY(0)" : "translateY(12px)",
          transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.1s, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.1s",
        }}>
          A Labor Market Mispricing Register
        </div>

        {/* Divider */}
        <div style={{
          width: phase >= 3 ? 120 : 0, height: 1, background: C.ruleStrong,
          margin: "28px auto",
          transition: "width 1s cubic-bezier(0.22, 1, 0.36, 1) 0.2s",
        }} />

        {/* Description */}
        <div style={{
          fontFamily: serif, fontSize: 15, fontStyle: "italic", color: C.inkSec,
          maxWidth: 380, margin: "0 auto", lineHeight: 1.6,
          opacity: phase >= 3 ? 1 : 0,
          transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.3s",
        }}>
          Measuring the distance between what Singapore's graduates expect and what the market pays.
        </div>

        {/* Enter button */}
        <div style={{
          marginTop: 40,
          opacity: phase >= 4 ? 1 : 0,
          transform: phase >= 4 ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
        }}>
          <button onClick={handleEnter} style={{
            background: "transparent", border: `1px solid ${C.ink}`,
            color: C.ink, padding: "13px 40px", borderRadius: 2,
            fontFamily: mono, fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
            cursor: "pointer", transition: "all 0.3s ease",
            position: "relative", overflow: "hidden",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = C.ink; e.currentTarget.style.color = C.paper; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.ink; }}
          >
            Open the Register
          </button>
        </div>

        {/* Data stamp */}
        <div style={{
          marginTop: 24, fontFamily: mono, fontSize: 9, color: C.inkDim,
          letterSpacing: 1, textTransform: "uppercase",
          opacity: phase >= 4 ? 0.6 : 0,
          transition: "opacity 1s ease 0.3s",
        }}>
          Singapore · GES 2025
        </div>
      </div>

      {/* Bottom thin line */}
      <div style={{
        position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
        display: "flex", alignItems: "center", gap: 16,
        opacity: phase >= 4 ? 0.3 : 0,
        transition: "opacity 1s ease 0.5s",
      }}>
        <div style={{ width: 30, height: 1, background: C.inkDim }} />
        <div style={{ fontFamily: mono, fontSize: 8, color: C.inkDim, letterSpacing: 1.5, textTransform: "uppercase" }}>
          MOE · MOM · MTI
        </div>
        <div style={{ width: 30, height: 1, background: C.inkDim }} />
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════
// ░░░  MAIN APP
// ═══════════════════════════════════════════════════════

const SECTORS = [
  {
    id: "tech", name: "Technology & IT", icon: "TECH",
    reservationWage: 6950, clearingWage: 6400, gapTrend: "closing",
    underemployRate: 8.2, demandIndex: 92,
    description: "Software, data, cybersecurity, cloud infrastructure",
    byDegree: [
      { degree: "Diploma", reservation: 3170, clearing: 2950, gap: 7.5 },
      { degree: "Bachelor's", reservation: 6950, clearing: 6400, gap: 8.6 },
      { degree: "Master's", reservation: 7670, clearing: 6950, gap: 10.4 },
      { degree: "PhD", reservation: 8460, clearing: 7550, gap: 12.1 },
    ],
    historical: [
      { q: "Q1'23", gap: 14.4, reservation: 5600, clearing: 4800 },
      { q: "Q2'23", gap: 13.3, reservation: 5650, clearing: 4910 },
      { q: "Q3'23", gap: 12.2, reservation: 5700, clearing: 5020 },
      { q: "Q4'23", gap: 11.4, reservation: 5720, clearing: 5080 },
      { q: "Q1'24", gap: 10.7, reservation: 5750, clearing: 5150 },
      { q: "Q2'24", gap: 10.0, reservation: 5770, clearing: 5200 },
      { q: "Q3'24", gap: 9.4, reservation: 5780, clearing: 5250 },
      { q: "Q4'24", gap: 9.0, reservation: 5790, clearing: 5300 },
      { q: "Q1'25", gap: 8.6, reservation: 6950, clearing: 6400 },
    ],
    aiInsight: "Tech's reservation gap has compressed since 2023, one of the fastest corrections in Singapore. Strong demand from cloud and AI hiring is pulling clearing wages up rather than expectations down. Master's and PhD holders face a wider relative gap than Bachelor's or Diploma holders, since postgraduate tech roles carry a steeper prestige premium than the market is currently paying for.",
  },
  {
    id: "finance", name: "Finance & Banking", icon: "FIN",
    reservationWage: 7540, clearingWage: 6000, gapTrend: "stable",
    underemployRate: 14.8, demandIndex: 71,
    description: "Banking, insurance, asset management, fintech",
    byDegree: [
      { degree: "Diploma", reservation: 3290, clearing: 2700, gap: 21.9 },
      { degree: "Bachelor's", reservation: 7540, clearing: 6000, gap: 25.7 },
      { degree: "Master's", reservation: 8370, clearing: 6400, gap: 30.8 },
      { degree: "PhD", reservation: 9290, clearing: 6830, gap: 36.0 },
    ],
    historical: [
      { q: "Q1'23", gap: 23.6, reservation: 6000, clearing: 4830 },
      { q: "Q2'23", gap: 23.9, reservation: 6050, clearing: 4850 },
      { q: "Q3'23", gap: 24.3, reservation: 6100, clearing: 4870 },
      { q: "Q4'23", gap: 24.6, reservation: 6120, clearing: 4860 },
      { q: "Q1'24", gap: 24.9, reservation: 6150, clearing: 4870 },
      { q: "Q2'24", gap: 25.1, reservation: 6180, clearing: 4880 },
      { q: "Q3'24", gap: 25.3, reservation: 6190, clearing: 4900 },
      { q: "Q4'24", gap: 25.5, reservation: 6200, clearing: 5000 },
      { q: "Q1'25", gap: 25.7, reservation: 7540, clearing: 6000 },
    ],
    aiInsight: "Finance exhibits classic Reservation Status persistence. The prestige premium attached to front-office banking roles keeps expectations rigid even as mid-office and ops wages stagnate. PhD holders face the worst gap, since academic credentials don't map to banking hierarchy the way candidates expect.",
  },
  {
    id: "engineering", name: "Engineering", icon: "ENG",
    reservationWage: 6060, clearingWage: 4820, gapTrend: "widening",
    underemployRate: 18.3, demandIndex: 58,
    description: "Mechanical, electrical, civil, chemical engineering",
    byDegree: [
      { degree: "Diploma", reservation: 3530, clearing: 2900, gap: 21.7 },
      { degree: "Bachelor's", reservation: 6060, clearing: 4820, gap: 25.7 },
      { degree: "Master's", reservation: 6840, clearing: 5230, gap: 30.8 },
      { degree: "PhD", reservation: 7720, clearing: 5680, gap: 35.9 },
    ],
    historical: [
      { q: "Q1'23", gap: 21.1, reservation: 4500, clearing: 3670 },
      { q: "Q2'23", gap: 21.8, reservation: 4550, clearing: 3680 },
      { q: "Q3'23", gap: 22.4, reservation: 4600, clearing: 3690 },
      { q: "Q4'23", gap: 23.1, reservation: 4650, clearing: 3700 },
      { q: "Q1'24", gap: 23.6, reservation: 4700, clearing: 3710 },
      { q: "Q2'24", gap: 24.4, reservation: 4720, clearing: 3730 },
      { q: "Q3'24", gap: 24.8, reservation: 4750, clearing: 3750 },
      { q: "Q4'24", gap: 25.4, reservation: 4780, clearing: 3820 },
      { q: "Q1'25", gap: 25.7, reservation: 6060, clearing: 4820 },
    ],
    aiInsight: "Engineering's gap is actively widening, a warning sign. University prestige narratives haven't adjusted to Singapore's shift toward services. The physical engineering job market is structurally smaller than the graduate pipeline, creating persistent oversupply that clearing wages reflect but expectations don't.",
  },
  {
    id: "healthcare", name: "Healthcare", icon: "MED",
    reservationWage: 4450, clearingWage: 4100, gapTrend: "closing",
    underemployRate: 5.1, demandIndex: 88,
    description: "Medicine, nursing, allied health, pharma",
    byDegree: [
      { degree: "Diploma", reservation: 3220, clearing: 3000, gap: 7.3 },
      { degree: "Bachelor's", reservation: 4450, clearing: 4100, gap: 8.5 },
      { degree: "Master's", reservation: 4630, clearing: 4200, gap: 10.2 },
      { degree: "PhD", reservation: 4820, clearing: 4300, gap: 12.1 },
    ],
    historical: [
      { q: "Q1'23", gap: 13.0, reservation: 4100, clearing: 3480 },
      { q: "Q2'23", gap: 12.2, reservation: 4120, clearing: 3540 },
      { q: "Q3'23", gap: 11.5, reservation: 4130, clearing: 3580 },
      { q: "Q4'23", gap: 10.8, reservation: 4140, clearing: 3620 },
      { q: "Q1'24", gap: 10.2, reservation: 4150, clearing: 3650 },
      { q: "Q2'24", gap: 9.8, reservation: 4160, clearing: 3680 },
      { q: "Q3'24", gap: 9.2, reservation: 4170, clearing: 3710 },
      { q: "Q4'24", gap: 8.8, reservation: 4180, clearing: 3750 },
      { q: "Q1'25", gap: 8.5, reservation: 4450, clearing: 4100 },
    ],
    aiInsight: "Healthcare is the closest Singapore gets to gap equilibrium. Structural demand from an aging population keeps clearing wages rising toward expectations. The diploma-level gap remains the narrowest in the sector, meaning vocational healthcare tracks are priced closest to expectations, though not fully closed.",
  },
  {
    id: "legal", name: "Legal", icon: "LAW",
    reservationWage: 9530, clearingWage: 7100, gapTrend: "widening",
    underemployRate: 22.5, demandIndex: 45,
    description: "Law practice, corporate counsel, compliance",
    byDegree: [
      { degree: "Bachelor's (LLB)", reservation: 9530, clearing: 7100, gap: 34.2 },
      { degree: "Master's (LLM)", reservation: 10870, clearing: 7710, gap: 41.0 },
      { degree: "Called to Bar", reservation: 12380, clearing: 8370, gap: 47.9 },
    ],
    historical: [
      { q: "Q1'23", gap: 27.6, reservation: 6500, clearing: 4680 },
      { q: "Q2'23", gap: 28.8, reservation: 6600, clearing: 4680 },
      { q: "Q3'23", gap: 30.1, reservation: 6700, clearing: 4660 },
      { q: "Q4'23", gap: 30.8, reservation: 6800, clearing: 4680 },
      { q: "Q1'24", gap: 31.6, reservation: 6850, clearing: 4660 },
      { q: "Q2'24", gap: 32.4, reservation: 6900, clearing: 4700 },
      { q: "Q3'24", gap: 33.1, reservation: 6950, clearing: 4740 },
      { q: "Q4'24", gap: 33.6, reservation: 6980, clearing: 5100 },
      { q: "Q1'25", gap: 34.2, reservation: 9530, clearing: 7100 },
    ],
    aiInsight: "Legal has Singapore's most severe reservation gap after Arts. The Big Four law firm prestige narrative inflates expectations across the entire pipeline, but only around 15% of graduates enter those firms. The remaining 85% face a market that clears far below their anchored expectations.",
  },
  {
    id: "arts", name: "Arts, Design & Media", icon: "ART",
    reservationWage: 4940, clearingWage: 3460, gapTrend: "widening",
    underemployRate: 31.2, demandIndex: 35,
    description: "Visual arts, graphic design, media production, writing",
    byDegree: [
      { degree: "Diploma", reservation: 3550, clearing: 2600, gap: 36.5 },
      { degree: "Bachelor's", reservation: 4940, clearing: 3460, gap: 42.8 },
      { degree: "Master's (MFA)", reservation: 5980, clearing: 3950, gap: 51.4 },
    ],
    historical: [
      { q: "Q1'23", gap: 32.6, reservation: 4200, clearing: 2310 },
      { q: "Q2'23", gap: 34.1, reservation: 4250, clearing: 2300 },
      { q: "Q3'23", gap: 35.6, reservation: 4300, clearing: 2320 },
      { q: "Q4'23", gap: 36.8, reservation: 4350, clearing: 2350 },
      { q: "Q1'24", gap: 38.1, reservation: 4380, clearing: 2370 },
      { q: "Q2'24", gap: 39.4, reservation: 4400, clearing: 2380 },
      { q: "Q3'24", gap: 40.6, reservation: 4420, clearing: 2400 },
      { q: "Q4'24", gap: 41.8, reservation: 4460, clearing: 2650 },
      { q: "Q1'25", gap: 42.8, reservation: 4940, clearing: 3460 },
    ],
    aiInsight: "Arts & Design is Singapore's clearest case of Anomic Terror: Merton's strain between cultural goals (creative prestige) and institutional means (a market that structurally underpays creative work). MFA holders face the worst gap of any tier in any sector, over 50%. AI-driven content generation is compressing clearing wages further.",
  },
  {
    id: "business", name: "Business & Management", icon: "BIZ",
    reservationWage: 7540, clearingWage: 6000, gapTrend: "stable",
    underemployRate: 16.5, demandIndex: 62,
    description: "General management, marketing, HR, operations",
    byDegree: [
      { degree: "Diploma", reservation: 3290, clearing: 2700, gap: 21.9 },
      { degree: "Bachelor's", reservation: 7540, clearing: 6000, gap: 25.7 },
      { degree: "Master's (MBA)", reservation: 8370, clearing: 6400, gap: 30.8 },
    ],
    historical: [
      { q: "Q1'23", gap: 24.5, reservation: 4600, clearing: 3290 },
      { q: "Q2'23", gap: 24.8, reservation: 4620, clearing: 3300 },
      { q: "Q3'23", gap: 25.0, reservation: 4650, clearing: 3310 },
      { q: "Q4'23", gap: 25.2, reservation: 4680, clearing: 3320 },
      { q: "Q1'24", gap: 25.5, reservation: 4700, clearing: 3340 },
      { q: "Q2'24", gap: 25.6, reservation: 4720, clearing: 3350 },
      { q: "Q3'24", gap: 25.7, reservation: 4740, clearing: 3370 },
      { q: "Q4'24", gap: 25.8, reservation: 4760, clearing: 3500 },
      { q: "Q1'25", gap: 25.7, reservation: 7540, clearing: 6000 },
    ],
    aiInsight: "Business & Management is the default degree with a stable but persistent gap. The MBA partially closes it, but the sheer volume of business graduates keeps the overall clearing wage suppressed. Reservation status here is driven by vague corporate-leadership expectations rather than specific role-level prestige.",
  },
  {
    id: "sciences", name: "Sciences", icon: "SCI",
    reservationWage: 5700, clearingWage: 4250, gapTrend: "widening",
    underemployRate: 25.8, demandIndex: 42,
    description: "Life sciences, chemistry, physics, mathematics",
    byDegree: [
      { degree: "Bachelor's", reservation: 5700, clearing: 4250, gap: 34.1 },
      { degree: "Master's", reservation: 6630, clearing: 4700, gap: 41.1 },
      { degree: "PhD", reservation: 7690, clearing: 5200, gap: 47.9 },
    ],
    historical: [
      { q: "Q1'23", gap: 25.0, reservation: 4600, clearing: 2850 },
      { q: "Q2'23", gap: 26.2, reservation: 4650, clearing: 2880 },
      { q: "Q3'23", gap: 27.5, reservation: 4700, clearing: 2890 },
      { q: "Q4'23", gap: 28.8, reservation: 4750, clearing: 2920 },
      { q: "Q1'24", gap: 30.0, reservation: 4800, clearing: 2950 },
      { q: "Q2'24", gap: 31.2, reservation: 4850, clearing: 2980 },
      { q: "Q3'24", gap: 32.5, reservation: 4900, clearing: 3100 },
      { q: "Q4'24", gap: 33.2, reservation: 4950, clearing: 3250 },
      { q: "Q1'25", gap: 34.1, reservation: 5700, clearing: 4250 },
    ],
    aiInsight: "Sciences is Singapore's hidden crisis sector. The biomedical push of the 2000s–2010s created a prestige narrative around research careers, but local industry never scaled to absorb the pipeline. PhD holders face a gap approaching 50%, among the widest of any tier in Singapore, because research salary expectations collide with far more candidates than PI positions.",
  },
];

const OVERALL_GAP = Math.round(
  (SECTORS.reduce((s, sec) => s + ((sec.reservationWage - sec.clearingWage) / sec.clearingWage) * 100, 0) / SECTORS.length) * 10
) / 10;

const OVERALL_HISTORICAL = [
  { q: "Q1'23", gap: 22.7 }, { q: "Q2'23", gap: 23.2 },
  { q: "Q3'23", gap: 23.7 }, { q: "Q4'23", gap: 24.1 },
  { q: "Q1'24", gap: 24.4 }, { q: "Q2'24", gap: 24.8 },
  { q: "Q3'24", gap: 25.1 }, { q: "Q4'24", gap: 25.4 },
  { q: "Q1'25", gap: 25.7 },
];

const getGapPct = (s) => Math.round(((s.reservationWage - s.clearingWage) / s.clearingWage) * 1000) / 10;
const CLOSING_SECTORS = SECTORS.filter(s => s.gapTrend === "closing").sort((a, b) => getGapPct(a) - getGapPct(b));
const getGapColor = (gap) => gap > 40 ? C.brick : gap > 25 ? C.ochre : gap > 15 ? "#8C7A1E" : C.forest;
const getTrendIcon = (t) => t === "closing" ? TrendingDown : t === "widening" ? TrendingUp : Minus;
const getTrendColor = (t) => t === "closing" ? C.forest : t === "widening" ? C.brick : C.ochre;
const getTrendLabel = (t) => t === "closing" ? "Closing" : t === "widening" ? "Widening" : "Stable";
const fmt = (n) => n.toLocaleString();

// ─── CALIPER ───
function Caliper({ clearing, reservation, gap, width = 340, height = 76, small = false, showLabel = false, snap = false }) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(raf);
  }, []);
  const pad = 28;
  const usable = width - pad * 2;
  const maxVal = reservation * 1.12;
  const xC = pad + (clearing / maxVal) * usable;
  const xR = pad + (reservation / maxVal) * usable;
  const midY = small ? 30 : 34;
  const tickH = small ? 10 : 14;
  const gColor = getGapColor(gap);
  const tickW = snap ? 2.8 : 2;
  const capW = snap ? 2.2 : 1.5;
  const spanW = snap ? 2 : 1.5;
  const tickTransition = "stroke-width 0.25s cubic-bezier(0.4, 0, 0.2, 1)";
  return (
    <div style={{
      opacity: drawn ? 1 : 0,
      transform: drawn ? "scaleX(1)" : "scaleX(0.88)",
      transformOrigin: "center",
      transition: "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
    }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible", maxWidth: "100%", height: "auto", display: "block" }}>
        <line x1={pad} y1={midY} x2={width - pad} y2={midY} stroke={C.rule} strokeWidth={1} />
        <line x1={xC} y1={midY} x2={xR} y2={midY} stroke={gColor} strokeWidth={spanW} strokeDasharray="1 3" style={{ transition: tickTransition, opacity: snap ? 1 : 0.85 }} />
        <line x1={xC} y1={midY - tickH / 2} x2={xC} y2={midY + tickH / 2} stroke={C.forest} strokeWidth={tickW} style={{ transition: tickTransition }} />
        <line x1={xR} y1={midY - tickH / 2} x2={xR} y2={midY + tickH / 2} stroke={gColor} strokeWidth={tickW} style={{ transition: tickTransition }} />
        <line x1={xC - 4} y1={midY - tickH / 2} x2={xC + 4} y2={midY - tickH / 2} stroke={C.forest} strokeWidth={capW} style={{ transition: tickTransition }} />
        <line x1={xC - 4} y1={midY + tickH / 2} x2={xC + 4} y2={midY + tickH / 2} stroke={C.forest} strokeWidth={capW} style={{ transition: tickTransition }} />
        <line x1={xR - 4} y1={midY - tickH / 2} x2={xR + 4} y2={midY - tickH / 2} stroke={gColor} strokeWidth={capW} style={{ transition: tickTransition }} />
        <line x1={xR - 4} y1={midY + tickH / 2} x2={xR + 4} y2={midY + tickH / 2} stroke={gColor} strokeWidth={capW} style={{ transition: tickTransition }} />
        <text x={xC} y={midY + tickH / 2 + 16} textAnchor="middle" fill={C.forestDim} fontSize={small ? 9 : 10} fontFamily={mono}>${fmt(clearing)}</text>
        <text x={xR} y={midY - tickH / 2 - 8} textAnchor="middle" fill={gColor} fontSize={small ? 9 : 10} fontFamily={mono}>${fmt(reservation)}</text>
      </svg>
      {showLabel && (
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 4, fontFamily: mono, fontSize: 9, letterSpacing: 0.4 }}>
          <span style={{ color: C.forestDim }}>● clearing: observed (MOM/MOE)</span>
          <span style={{ color: gColor }}>● reservation: modeled estimate</span>
        </div>
      )}
    </div>
  );
}

function Note({ text }) {
  return (
    <div style={{ borderLeft: `2px solid ${C.brick}`, paddingLeft: 18, paddingTop: 2, paddingBottom: 2 }}>
      <div style={{ fontSize: 10, fontFamily: mono, textTransform: "uppercase", letterSpacing: 1.5, color: C.brickDim, marginBottom: 8, fontWeight: 600 }}>
        Analyst's Note · AI Reading
      </div>
      <div style={{ fontSize: 14, lineHeight: 1.7, color: C.inkSec, fontFamily: serif, fontStyle: "italic" }}>{text}</div>
    </div>
  );
}

function StatBox({ label, value, sub, color }) {
  return (
    <div style={{ borderTop: `2px solid ${C.ink}`, paddingTop: 12, flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: 10, fontFamily: mono, textTransform: "uppercase", letterSpacing: 1.2, color: C.inkDim, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 700, color: color || C.ink, fontFamily: serif }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.inkDim, marginTop: 4, fontFamily: body }}>{sub}</div>}
    </div>
  );
}

function AnimatedNumber({ value, decimals = 1, duration = 900 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const from = 0;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      setDisplay(from + (value - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{display.toFixed(decimals)}</>;
}

function SectorRow({ sector, index, onClick }) {
  const gap = getGapPct(sector);
  const TIcon = getTrendIcon(sector.gapTrend);
  const tColor = getTrendColor(sector.gapTrend);
  const [hovered, setHovered] = useState(false);
  return (
    <div className="ledger-row" onClick={onClick} style={{
      alignItems: "center", gap: 16, padding: "18px 4px",
      borderBottom: `1px solid ${C.rule}`, cursor: "pointer",
      background: hovered ? C.paperDeep : "transparent",
      transform: hovered ? "translateX(3px)" : "translateX(0)",
      transition: "background 0.15s, transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
      animation: "rowEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
      animationDelay: `${index * 45}ms`,
    }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ fontFamily: mono, fontSize: 11, color: C.inkDim }}>{String(index + 1).padStart(2, "0")}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 9, color: C.inkDim, border: `1px solid ${C.rule}`, borderRadius: 3, padding: "2px 5px", letterSpacing: 0.5 }}>{sector.icon}</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: C.ink, fontFamily: serif }}>{sector.name}</span>
        </div>
        <div style={{ fontSize: 12, color: C.inkDim, marginTop: 3, fontFamily: body }}>{sector.description}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Caliper clearing={sector.clearingWage} reservation={sector.reservationWage} gap={gap} width={180} height={54} small snap={hovered} />
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: getGapColor(gap), fontFamily: serif }}>{gap}%</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 5, justifyContent: "flex-end" }}>
        <TIcon size={12} color={tColor} />
        <span style={{ fontSize: 11, color: tColor, fontFamily: mono }}>{getTrendLabel(sector.gapTrend)}</span>
      </div>
      <ChevronRight size={16} color={C.inkDim} />
    </div>
  );
}

function Dashboard({ onSelectSector }) {
  const sorted = [...SECTORS].sort((a, b) => getGapPct(b) - getGapPct(a));
  const worst = sorted[0], best = sorted[sorted.length - 1];
  const avgUnder = Math.round(SECTORS.reduce((s, sec) => s + sec.underemployRate, 0) / SECTORS.length * 10) / 10;
  return (
    <div>
      <div style={{
        textAlign: "center", padding: "36px 20px 40px", marginBottom: 36,
        borderTop: `1px solid ${C.ink}`, borderBottom: `1px solid ${C.ink}`,
        backgroundImage: `radial-gradient(${C.ruleStrong} 0.5px, transparent 0.5px)`, backgroundSize: "16px 16px",
      }}>
        <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: 2, color: C.inkDim, textTransform: "uppercase", marginBottom: 14 }}>Composite Reading, Singapore</div>
        <div style={{ fontFamily: serif, fontSize: 80, fontWeight: 600, color: C.brick, lineHeight: 1, letterSpacing: -1 }}><AnimatedNumber value={OVERALL_GAP} />%</div>
        <div style={{ fontFamily: serif, fontSize: 17, fontStyle: "italic", color: C.ink, marginTop: 14, maxWidth: 460, marginLeft: "auto", marginRight: "auto" }}>
          The gap between what Singapore's graduates expect to earn, and what the market actually pays.
        </div>
        <div style={{ fontFamily: mono, fontSize: 10.5, color: C.inkDim, marginTop: 10, maxWidth: 480, marginLeft: "auto", marginRight: "auto", letterSpacing: 0.3, lineHeight: 1.6 }}>
          This measures where sectors have structurally underpaid relative to prestige norms. It is not a verdict on any individual's judgement. Diploma and Bachelor's clearing wages are grounded in real 2025 government graduate-employment surveys; reservation wages, and Master's/PhD clearing wages, are modeled estimates. See Methodology.
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 16, fontFamily: mono, fontSize: 11 }}>
          <ArrowUpRight size={13} color={C.brick} />
          <span style={{ color: C.brick }}>Composite index, current release</span>
          <span style={{ color: C.inkDim, marginLeft: 10 }}>· GES 2025</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, marginBottom: 36, flexWrap: "wrap" }}>
        <StatBox label="Sectors Tracked" value="08" sub="Singapore labor market" />
        <StatBox label="Widest Gap" value={`${getGapPct(worst)}%`} sub={worst.name} color={C.brick} />
        <StatBox label="Narrowest Gap" value={`${getGapPct(best)}%`} sub={best.name} color={C.forest} />
        <StatBox label="Avg. Underemployment" value={`${avgUnder}%`} sub="Across all sectors" color={C.ochre} />
      </div>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 600, color: C.ink, marginBottom: 2 }}>Composite Gap, Over Time</div>
        <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.8 }}>Illustrative trend · anchored to the current real release at Q1'25</div>
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={OVERALL_HISTORICAL}>
            <defs><linearGradient id="gapGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.brick} stopOpacity={0.18} /><stop offset="100%" stopColor={C.brick} stopOpacity={0.01} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="2 4" stroke={C.rule} vertical={false} />
            <XAxis dataKey="q" tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={{ stroke: C.rule }} tickLine={false} />
            <YAxis domain={[20, 28]} tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={false} tickLine={false} width={32} tickFormatter={v => `${v}%`} />
            <Tooltip contentStyle={{ background: C.surface, border: `1px solid ${C.ruleStrong}`, borderRadius: 4, fontSize: 12, fontFamily: body }} formatter={(v) => [`${v}%`, "Gap Index"]} />
            <Area type="monotone" dataKey="gap" stroke={C.brick} strokeWidth={1.5} fill="url(#gapGrad)" dot={{ fill: C.brick, r: 2.5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div style={{ marginBottom: 36 }}>
        <Note text="Singapore's composite reservation gap sits at 25.7% as of the current release, grounded for the first time in real Diploma and Bachelor's clearing wages from the 2025 government graduate-employment surveys. Prestige expectations are sticky (loss aversion applies to status, not just money), while clearing wages respond to real supply and demand. Sectors with strong demand, like Tech and Healthcare, are self-correcting, while those without, like Arts, Sciences, and Legal, are diverging." />
      </div>

      {/* Closing-gap callout — surfaces the positive counter-narrative */}
      <div style={{ marginBottom: 36, border: `1px solid ${C.forestDim}`, borderLeft: `3px solid ${C.forest}`, padding: "18px 22px", background: `${C.forest}08` }}>
        <div style={{ fontFamily: mono, fontSize: 10, textTransform: "uppercase", letterSpacing: 1.2, color: C.forestDim, marginBottom: 10, fontWeight: 600 }}>
          Where the Gap Is Closing
        </div>
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
          {CLOSING_SECTORS.map(s => (
            <div key={s.id}>
              <div style={{ fontFamily: serif, fontSize: 15, fontWeight: 600, color: C.ink }}>{s.name}</div>
              <div style={{ fontFamily: mono, fontSize: 11, color: C.forest, marginTop: 2 }}>{getGapPct(s)}% gap · narrowing</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12.5, color: C.inkSec, marginTop: 12, fontFamily: body, lineHeight: 1.6, maxWidth: 640 }}>
          If timing matters to your decision, these sectors are the ones where market-clearing wages are actively catching up to expectations, not sectors where you'd need to lower yours.
        </div>
      </div>

      <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 600, color: C.ink, marginBottom: 2 }}>Sector Ledger</div>
      <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.8 }}>Ranked by gap severity. Click a row to open.</div>
      <div style={{ borderTop: `2px solid ${C.ink}`, overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        {sorted.map((s, i) => <SectorRow key={s.id} sector={s} index={i} onClick={() => onSelectSector(s)} />)}
      </div>
    </div>
  );
}

function SectorDetail({ sector, onBack }) {
  const gap = getGapPct(sector);
  const TIcon = getTrendIcon(sector.gapTrend);
  const tColor = getTrendColor(sector.gapTrend);
  return (
    <div>
      <button onClick={onBack}
        style={{ background: "none", border: "none", color: C.navy, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontFamily: mono, marginBottom: 24, padding: 0, textTransform: "uppercase", letterSpacing: 0.8, transition: "color 0.2s ease" }}
        onMouseEnter={e => { e.currentTarget.style.color = C.brick; e.currentTarget.querySelector("svg").style.transform = "translateX(-3px)"; }}
        onMouseLeave={e => { e.currentTarget.style.color = C.navy; e.currentTarget.querySelector("svg").style.transform = "translateX(0)"; }}
      >
        <ChevronLeft size={14} style={{ transition: "transform 0.2s ease" }} /> Back to Ledger
      </button>
      <div style={{ borderTop: `1px solid ${C.ink}`, borderBottom: `1px solid ${C.ink}`, padding: "24px 0", marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ fontFamily: mono, fontSize: 11, color: C.inkDim, border: `1px solid ${C.rule}`, borderRadius: 3, padding: "3px 7px" }}>{sector.icon}</span>
          <div style={{ fontFamily: serif, fontSize: 32, fontWeight: 600, color: C.ink }}>{sector.name}</div>
        </div>
        <div style={{ fontSize: 14, color: C.inkSec, marginTop: 8, fontFamily: body }}>{sector.description}</div>
      </div>
      <div style={{ display: "flex", gap: 24, marginBottom: 32, flexWrap: "wrap" }}>
        <StatBox label="Reservation Gap" value={`${gap}%`} color={getGapColor(gap)} />
        <StatBox label="Underemployment" value={`${sector.underemployRate}%`} color={getGapColor(sector.underemployRate * 1.5)} />
        <StatBox label="Demand Index" value={sector.demandIndex} sub="out of 100" color={sector.demandIndex > 70 ? C.forest : sector.demandIndex > 50 ? C.ochre : C.brick} />
        <div style={{ borderTop: `2px solid ${C.ink}`, paddingTop: 12 }}>
          <div style={{ fontSize: 10, fontFamily: mono, textTransform: "uppercase", letterSpacing: 1.2, color: C.inkDim, marginBottom: 10 }}>Direction</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <TIcon size={16} color={tColor} />
            <span style={{ fontFamily: serif, fontSize: 18, color: tColor, fontWeight: 600 }}>{getTrendLabel(sector.gapTrend)}</span>
          </div>
        </div>
      </div>
      <div style={{ marginBottom: 32, textAlign: "center", padding: "24px 0", borderTop: `1px solid ${C.rule}`, borderBottom: `1px solid ${C.rule}` }}>
        <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>Measured Span (Monthly SGD)</div>
        <Caliper clearing={sector.clearingWage} reservation={sector.reservationWage} gap={gap} width={420} height={90} showLabel />
      </div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 600, color: C.ink, marginBottom: 2 }}>Historical Gap & Wages</div>
        <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.8 }}>Illustrative trend · anchored to the current real release at Q1'25</div>
        <ResponsiveContainer width="100%" height={190}>
          <LineChart data={sector.historical}>
            <CartesianGrid strokeDasharray="2 4" stroke={C.rule} vertical={false} />
            <XAxis dataKey="q" tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={{ stroke: C.rule }} tickLine={false} />
            <YAxis yAxisId="wage" tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={false} tickLine={false} width={42} tickFormatter={v => `$${(v/1000).toFixed(1)}k`} />
            <YAxis yAxisId="gap" orientation="right" tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={false} tickLine={false} width={36} tickFormatter={v => `${v}%`} />
            <Tooltip contentStyle={{ background: C.surface, border: `1px solid ${C.ruleStrong}`, borderRadius: 4, fontSize: 12, fontFamily: body }} />
            <Line yAxisId="wage" type="monotone" dataKey="reservation" stroke={C.brick} strokeWidth={1.5} name="Reservation Wage" dot={false} />
            <Line yAxisId="wage" type="monotone" dataKey="clearing" stroke={C.forest} strokeWidth={1.5} name="Clearing Wage" dot={false} />
            <Line yAxisId="gap" type="monotone" dataKey="gap" stroke={C.navy} strokeWidth={1.5} strokeDasharray="4 3" name="Gap %" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 600, color: C.ink, marginBottom: 16 }}>Gap by Qualification Level</div>
        <div style={{ borderTop: `1px solid ${C.rule}` }}>
          {sector.byDegree.map((d, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "140px 1fr 60px", alignItems: "center", gap: 16, padding: "14px 0", borderBottom: `1px solid ${C.rule}` }}>
              <div style={{ fontSize: 13, color: C.ink, fontFamily: body, fontWeight: 600 }}>{d.degree}</div>
              <div style={{ position: "relative", height: 20, background: C.paperDeep }}>
                <div style={{ position: "absolute", left: 0, top: 0, height: 20, width: `${Math.min(d.gap, 80)}%`, background: `${getGapColor(d.gap)}22`, borderRight: `2px solid ${getGapColor(d.gap)}` }} />
                <div style={{ position: "absolute", left: 8, top: 3, fontSize: 10, color: C.inkSec, fontFamily: mono }}>${fmt(d.clearing)} → ${fmt(d.reservation)}</div>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: getGapColor(d.gap), fontFamily: serif, textAlign: "right" }}>{d.gap}%</div>
            </div>
          ))}
        </div>
      </div>
      <Note text={sector.aiInsight} />
    </div>
  );
}

function Stamp({ label, color }) {
  return (
    <div style={{
      display: "inline-block", padding: "10px 22px", border: `3px double ${color}`,
      borderRadius: 3, transform: "rotate(-2deg)", fontFamily: mono,
      fontSize: 13, letterSpacing: 2.5, color, fontWeight: 700, textTransform: "uppercase",
    }}>
      {label}
    </div>
  );
}

function PersonalAssessment() {
  const [sector, setSector] = useState("");
  const [degree, setDegree] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [yearsExp, setYearsExp] = useState("0");
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [liveGenerated, setLiveGenerated] = useState(false);

  const compute = async () => {
    const sec = SECTORS.find(s => s.id === sector);
    if (!sec || !degree || !expectedSalary) return;
    const expected = parseInt(expectedSalary);
    const degreeData = sec.byDegree.find(d => d.degree.toLowerCase().includes(degree.toLowerCase()));
    const clearing = degreeData ? degreeData.clearing : sec.clearingWage;
    const sectorReservation = degreeData ? degreeData.reservation : sec.reservationWage;
    const expAdjust = parseInt(yearsExp) * 180;
    const adjustedClearing = clearing + expAdjust;
    const personalGap = ((expected - adjustedClearing) / adjustedClearing) * 100;
    const sectorGap = ((sectorReservation - clearing) / clearing) * 100;
    const relativePosition = personalGap / sectorGap;

    let gapSize, gapColor, fallbackRecommendation;
    if (personalGap <= 5) {
      gapSize = "Narrow Gap"; gapColor = C.forest;
      fallbackRecommendation = `Your expected salary sits within 5% of the experience-adjusted clearing wage for ${sec.name}. This sector is currently pricing close to what you expect, since the market here has largely caught up. A standard search timeline of one to three months is typical at this alignment.`;
    } else if (personalGap <= 20) {
      gapSize = "Moderate Gap"; gapColor = C.ochre;
      fallbackRecommendation = `Your expectation sits ${Math.round(personalGap)}% above where ${sec.name} is currently clearing. That's not a miscalibration on your part. It reflects that only a portion of employers in this sector are paying at this level right now. Historical data suggests gaps in this range add two to four months to a search, largely spent finding the employers who do pay closer to this band.`;
    } else if (personalGap <= 40) {
      gapSize = "Wide Gap"; gapColor = "#B5581E";
      fallbackRecommendation = `Your expectation sits ${Math.round(personalGap)}% above current clearing wages in ${sec.name}. This is a sector-wide pattern, not an individual one: ${sec.name} as a whole carries a ${Math.round(sectorGap)}% gap between prestige expectations and market reality, and yours sits ${relativePosition > 1 ? "somewhat above" : "close to"} that baseline. At this size, gaps typically take six to nine months to close, either through the market moving (see the sector trend below) or through finding the specific employers already paying nearer your target.`;
    } else {
      gapSize = "Severe Gap"; gapColor = C.brick;
      fallbackRecommendation = `Your expectation sits ${Math.round(personalGap)}% above what ${sec.name} is currently clearing. Fewer than 5% of roles in this sector pay at this level for your experience band right now. This is a structural feature of the sector, not a judgement on your qualifications. Worth weighing three paths: waiting out the gap if this sector's trend is closing, targeting the specific qualification tier or sub-field where the gap is narrowest, or looking at adjacent sectors where comparable skills currently clear closer to your expectation.`;
    }

    // "So what" — sector timing, best qualification tier, adjacent sector comparison
    const narrowestTier = [...sec.byDegree].sort((a, b) => a.gap - b.gap)[0];
    const otherSectors = SECTORS.filter(s => s.id !== sec.id)
      .map(s => ({ ...s, gapPct: getGapPct(s) }))
      .sort((a, b) => a.gapPct - b.gapPct)
      .slice(0, 3);

    const baseResult = {
      personalGap: Math.round(personalGap * 10) / 10, sectorGap: Math.round(sectorGap * 10) / 10,
      expected, adjustedClearing, sectorReservation, gapSize, gapColor, recommendation: fallbackRecommendation,
      sectorName: sec.name, sectorTrend: sec.gapTrend, narrowestTier, otherSectors,
    };

    setResult(baseResult);
    setLiveGenerated(false);
    setGenerating(true);

    try {
      const response = await fetch("/api/generate-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectorName: sec.name,
          personalGap: Math.round(personalGap * 10) / 10,
          gapSize,
          sectorGap: Math.round(sectorGap * 10) / 10,
          sectorTrend: sec.gapTrend,
          degree,
          yearsExp,
          expected,
          adjustedClearing,
          narrowestTier,
          otherSectors,
        }),
      });

      if (!response.ok) {
        let detail = "";
        try {
          const errBody = await response.json();
          detail = errBody?.error || "";
        } catch {
          // response wasn't JSON — ignore, we still have the status code
        }
        throw new Error(`Live generation request failed (${response.status})${detail ? `: ${detail}` : ""}`);
      }

      const data = await response.json();
      const liveText = (data.text || "").trim();

      if (liveText) {
        setResult({ ...baseResult, recommendation: liveText });
        setLiveGenerated(true);
      } else {
        console.warn("Live generation returned no text; falling back to static paragraph.");
      }
    } catch (err) {
      // Live generation unavailable — the fallback text set above stays in place,
      // so the tool keeps working either way. Logged so it's actually diagnosable:
      // open the browser console to see the real reason (commonly a missing
      // GEMINI_API_KEY environment variable in the Vercel project settings).
      console.error("Live analysis generation failed, using static fallback:", err.message);
    } finally {
      setGenerating(false);
    }
  };

  const inputStyle = { width: "100%", padding: "11px 14px", background: C.surface, border: `1px solid ${C.ruleStrong}`, borderRadius: 3, color: C.ink, fontSize: 14, fontFamily: body, outline: "none", boxSizing: "border-box" };
  const labelStyle = { fontSize: 10, fontFamily: mono, textTransform: "uppercase", letterSpacing: 1, color: C.inkDim, marginBottom: 8, display: "block", fontWeight: 600 };
  const selectedSector = SECTORS.find(s => s.id === sector);
  const degreeOptions = selectedSector ? selectedSector.byDegree.map(d => d.degree) : [];

  return (
    <div>
      <div style={{ borderTop: `1px solid ${C.ink}`, borderBottom: `1px solid ${C.ink}`, padding: "24px 0", marginBottom: 28 }}>
        <div style={{ fontFamily: serif, fontSize: 30, fontWeight: 600, color: C.ink }}>Personal Gap Calculator</div>
        <div style={{ fontSize: 14, color: C.inkSec, marginTop: 8, fontFamily: body, maxWidth: 560 }}>
          Enter your details to measure the distance between your salary expectations and the market-clearing wage for your sector, qualification, and experience level.
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <div>
          <label style={labelStyle}>Target Sector</label>
          <select value={sector} onChange={e => { setSector(e.target.value); setDegree(""); setResult(null); }} style={{ ...inputStyle, cursor: "pointer" }}>
            <option value="">Select sector</option>
            {SECTORS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Highest Qualification</label>
          <select value={degree} onChange={e => { setDegree(e.target.value); setResult(null); }} style={{ ...inputStyle, cursor: "pointer" }} disabled={!sector}>
            <option value="">{sector ? "Select qualification" : "Select a sector first"}</option>
            {degreeOptions.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Expected Monthly Salary (SGD)</label>
          <input type="number" value={expectedSalary} onChange={e => { setExpectedSalary(e.target.value); setResult(null); }} placeholder="e.g. 5000" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Years of Relevant Experience</label>
          <select value={yearsExp} onChange={e => { setYearsExp(e.target.value); setResult(null); }} style={{ ...inputStyle, cursor: "pointer" }}>
            {[0,1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n === 0 ? "Fresh graduate" : `${n} year${n > 1 ? "s" : ""}`}</option>)}
          </select>
        </div>
      </div>
      <button onClick={compute} disabled={!sector || !degree || !expectedSalary || generating} style={{
        width: "100%", padding: "13px", background: (!sector || !degree || !expectedSalary) ? C.paperDeep : C.ink,
        color: (!sector || !degree || !expectedSalary) ? C.inkDim : C.surface, border: "none", borderRadius: 3,
        fontSize: 12, fontFamily: mono, textTransform: "uppercase", letterSpacing: 1.2, fontWeight: 600,
        cursor: (!sector || !degree || !expectedSalary || generating) ? "not-allowed" : "pointer", marginBottom: 32,
        opacity: generating ? 0.7 : 1,
      }}>
        {generating ? "Generating Analysis…" : "Measure My Gap"}
      </button>
      {result && (
        <div style={{ animation: "fadeIn 0.3s ease" }}>
          <div style={{ textAlign: "center", marginBottom: 28, paddingBottom: 28, borderBottom: `1px solid ${C.rule}` }}>
            <Stamp label={result.gapSize} color={result.gapColor} />
            <div style={{ fontFamily: serif, fontSize: 56, fontWeight: 700, color: result.gapColor, marginTop: 18 }}>
              {result.personalGap > 0 ? "+" : ""}<AnimatedNumber value={result.personalGap} />%
            </div>
            <div style={{ fontSize: 12, color: C.inkDim, marginTop: 4, fontFamily: body }}>Measured against a sector average of {result.sectorGap}%</div>
          </div>
          <div style={{ marginBottom: 28, textAlign: "center" }}>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>Your Measured Span</div>
            <Caliper clearing={result.adjustedClearing} reservation={result.expected} gap={result.personalGap} width={420} height={90} />
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 4, fontFamily: mono, fontSize: 9, letterSpacing: 0.4 }}>
              <span style={{ color: C.forestDim }}>● clearing: observed baseline, experience-adjusted</span>
              <span style={{ color: result.gapColor }}>● expectation: the figure you entered</span>
            </div>
          </div>
          <div style={{ marginBottom: 28 }}>
            <Note text={result.recommendation} />
            {!generating && (
              <div style={{ fontFamily: mono, fontSize: 9, color: C.inkDim, marginTop: 8, letterSpacing: 0.4, textTransform: "uppercase" }}>
                {liveGenerated ? "Generated live, reasoning over the data above" : "Static analysis (live generation unavailable in this context)"}
              </div>
            )}
          </div>

          {/* Where to look next — the "so what" */}
          <div style={{ borderTop: `1px solid ${C.rule}`, paddingTop: 24 }}>
            <div style={{ fontFamily: serif, fontSize: 16, fontWeight: 600, color: C.ink, marginBottom: 16 }}>Where to Look Next</div>

            <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 16, padding: "14px 0", borderBottom: `1px solid ${C.rule}` }}>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase", letterSpacing: 0.8 }}>Sector Timing</div>
              <div style={{ fontSize: 13, color: C.inkSec, fontFamily: body, lineHeight: 1.6 }}>
                {result.sectorTrend === "closing" && `${result.sectorName}'s gap has been closing over the last two years, and clearing wages are actively catching up. Timing may work in your favor if you can wait.`}
                {result.sectorTrend === "widening" && `${result.sectorName}'s gap has been widening. Waiting is less likely to close this gap on its own, so the qualification tier and adjacent-sector options below may matter more here.`}
                {result.sectorTrend === "stable" && `${result.sectorName}'s gap has held roughly steady. Neither waiting nor urgency changes your position much, so the tier and sector comparisons below are the more useful levers.`}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 16, padding: "14px 0", borderBottom: `1px solid ${C.rule}` }}>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase", letterSpacing: 0.8 }}>Narrowest Tier</div>
              <div style={{ fontSize: 13, color: C.inkSec, fontFamily: body, lineHeight: 1.6 }}>
                Within {result.sectorName}, <strong style={{ color: C.ink }}>{result.narrowestTier.degree}</strong> currently shows the narrowest gap in the sector, at {result.narrowestTier.gap}%. Worth knowing if that qualification tier is within reach.
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 16, padding: "14px 0" }}>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase", letterSpacing: 0.8 }}>Adjacent Sectors</div>
              <div>
                <div style={{ fontSize: 13, color: C.inkSec, fontFamily: body, lineHeight: 1.6, marginBottom: 10 }}>
                  Sectors currently clearing closest to expectations, for comparison only, not a suggestion to switch:
                </div>
                <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                  {result.otherSectors.map(s => (
                    <div key={s.id}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: C.ink, fontFamily: serif }}>{s.name}</div>
                      <div style={{ fontFamily: mono, fontSize: 11, color: getGapColor(s.gapPct) }}>{s.gapPct}% gap</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}

function Methodology() {
  const sections = [
    { n: "01", title: "What Is the Reservation Gap?", content: "The Reservation Gap measures the percentage difference between the median salary graduates and job-seekers expect to accept (the reservation wage, inflated by prestige expectations we term Reservation Status) and the actual median salary at which employers and candidates transact, the market-clearing wage. A 0% gap means expectations match reality. Higher gaps indicate structural mispricing: people are holding out for salaries the market isn't offering at scale." },
    { n: "02", title: "Core Theoretical Framework", content: "The model synthesizes three mechanisms. Reservation Status, analogous to reservation wage but prestige-based, draws on Akerlof and Kranton's identity economics (2000). Loss aversion applied to status, drawing on Kahneman and Tversky's prospect theory (1979), predicts that downward revisions in expected status feel disproportionately worse than equivalent gains, creating sticky expectations. Anomic Terror, grounded in Merton's strain theory (1938), describes the psychological distress produced when the gap between culturally prescribed goals and available means widens, which further rigidifies expectations." },
    { n: "04", title: "Data Sources & Currency", content: "Diploma-level clearing wages: 2025 Polytechnic Graduate Employment Survey, a joint release from Singapore's five polytechnics published January 2026, reporting on the October 2025 graduating cohort. Bachelor's-level clearing wages: 2025 Joint Autonomous Universities Graduate Employment Survey (MOE), reporting on the November 2025 cohort, accessed via secondary sources that cite and republish the primary data.gov.sg release. Master's, PhD, and Called-to-Bar figures are derived, not observed; see the disclosure below. Underemployment and Demand Index figures remain illustrative estimates, not yet grounded in a specific dataset. Data currency: both graduate-employment surveys are published annually, Polytechnic GES typically in January and University GES typically in March, each covering the preceding year's cohort. This site is not connected to a live feed and does not update automatically. Refreshing it means checking for that year's new release around those two points and re-deriving the figures using the method below." },
    { n: "05", title: "What AI Does Here, and What It Doesn't", content: "AI never generates the gap scores, trend analysis, or gap-size tiers; those are derived from the model described above, not from a language model. What AI does generate is the narration layered on top of those numbers. Sector-level annotations (on the Ledger and Sector Detail pages) are pre-written, fixed text. The Personal Assessment page's paragraph is generated live: your inputs and the resulting gap, tier, sector trend, and comparison sectors are passed to a language model as fixed facts, and it writes a short paragraph reasoning over them. It cannot introduce a number that wasn't already computed. If live generation is unavailable, the tool falls back to a pre-written paragraph for your gap tier automatically. Either way, the underlying data and calculations are identical; only the wording differs." },
  ];
  return (
    <div>
      <div style={{ borderTop: `1px solid ${C.ink}`, borderBottom: `1px solid ${C.ink}`, padding: "24px 0", marginBottom: 28 }}>
        <div style={{ fontFamily: serif, fontSize: 30, fontWeight: 600, color: C.ink }}>Methodology & Sources</div>
        <div style={{ fontSize: 14, color: C.inkSec, marginTop: 8, fontFamily: body }}>How the Reservation Gap Index is constructed</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "50px 1fr", gap: 20, padding: "22px 0", borderBottom: `1px solid ${C.rule}` }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: C.inkDim }}>{sections[0].n}</div>
        <div>
          <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 8 }}>{sections[0].title}</div>
          <div style={{ fontSize: 13.5, color: C.inkSec, lineHeight: 1.75, fontFamily: body, maxWidth: 640 }}>{sections[0].content}</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "50px 1fr", gap: 20, padding: "22px 0", borderBottom: `1px solid ${C.rule}` }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: C.inkDim }}>{sections[1].n}</div>
        <div>
          <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 8 }}>{sections[1].title}</div>
          <div style={{ fontSize: 13.5, color: C.inkSec, lineHeight: 1.75, fontFamily: body, maxWidth: 640 }}>{sections[1].content}</div>
        </div>
      </div>

      {/* Prominent disclosure — observed vs. modeled */}
      <div style={{ display: "grid", gridTemplateColumns: "50px 1fr", gap: 20, padding: "24px 22px", margin: "4px 0", background: `${C.brick}08`, border: `1px solid ${C.brickDim}`, borderLeft: `3px solid ${C.brick}` }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: C.brickDim, fontWeight: 700 }}>03</div>
        <div>
          <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 10 }}>What's Observed vs. What's Modeled</div>
          <div style={{ fontSize: 13.5, color: C.inkSec, lineHeight: 1.75, fontFamily: body, maxWidth: 640 }}>
            This is the distinction to hold onto when reading any number on this site. <strong style={{ color: C.ink }}>Diploma and Bachelor's clearing wages</strong> come directly from the 2025 government graduate-employment surveys described in Section 04, real, dated, and citable. <strong style={{ color: C.ink }}>Master's, PhD, and Called-to-Bar clearing wages</strong> are not observed anywhere, Singapore has no postgraduate equivalent to these surveys. They're derived by applying each field's own real Honours-versus-non-Honours salary differential, a matched real pair already present in the survey data, to the real Bachelor's figure once for Master's and again for the next tier up. <strong style={{ color: C.ink }}>Reservation wages</strong>, and every gap percentage on this site, are modeled, not observed. No agency publishes a reservation wage. This tool calibrates it from the theoretical framework above: a base anchoring premium combined with a sector-specific multiplier informed by each sector's real graduate employment-rate softness and its established prestige narrative. That multiplier is a disclosed judgment call, not a formula anyone could independently reproduce from raw data alone. The quarterly historical trend lines are a shape-preserving reconstruction anchored to the current real figures at one end, not a quarter-by-quarter data pull; Singapore's official wage data isn't published at that granularity.
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "50px 1fr", gap: 20, padding: "22px 0", borderBottom: `1px solid ${C.rule}` }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: C.inkDim }}>{sections[2].n}</div>
        <div>
          <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 8 }}>{sections[2].title}</div>
          <div style={{ fontSize: 13.5, color: C.inkSec, lineHeight: 1.75, fontFamily: body, maxWidth: 640 }}>{sections[2].content}</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "50px 1fr", gap: 20, padding: "22px 0", borderBottom: `1px solid ${C.rule}` }}>
        <div style={{ fontFamily: mono, fontSize: 13, color: C.inkDim }}>{sections[3].n}</div>
        <div>
          <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 8 }}>{sections[3].title}</div>
          <div style={{ fontSize: 13.5, color: C.inkSec, lineHeight: 1.75, fontFamily: body, maxWidth: 640 }}>{sections[3].content}</div>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════
// ░░░  ROOT — orchestrates intro → app transition
// ═══════════════════════════════════════════════════════

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [selectedSector, setSelectedSector] = useState(null);
  const [appVisible, setAppVisible] = useState(false);

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Source+Sans+3:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  const handleEnter = () => {
    setShowIntro(false);
    setTimeout(() => setAppVisible(true), 50);
  };

  const tabs = [
    { id: "dashboard", label: "Ledger" },
    { id: "personal", label: "Personal Assessment" },
    { id: "methodology", label: "Methodology" },
  ];

  const handleSelectSector = (sector) => { setSelectedSector(sector); setTab("sector"); };

  if (showIntro) return <IntroScreen onEnter={handleEnter} />;

  const viewKey = tab === "sector" && selectedSector ? `sector-${selectedSector.id}` : tab;

  return (
    <div style={{
      minHeight: "100vh", background: C.paper, fontFamily: body, color: C.ink,
      WebkitFontSmoothing: "antialiased", overflowX: "hidden", width: "100%",
      display: "flex", flexDirection: "column", alignItems: "center",
      opacity: appVisible ? 1 : 0, transform: appVisible ? "translateY(0)" : "translateY(12px)",
      transition: "opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
    }}>
      <style>{`
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          overflow-x: hidden;
          scrollbar-gutter: stable;
        }
        *, *::before, *::after {
          box-sizing: border-box;
        }
        @keyframes rowEnter {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes viewEnter {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ledger-row {
          display: grid;
          grid-template-columns: 40px 1fr 200px 90px 100px 20px;
          min-width: 620px;
        }
      `}</style>
      <div style={{ height: 4, background: C.brick, width: "100%" }} />
      <div style={{ padding: "22px 32px 0", maxWidth: 920, width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 16 }}>
          <div>
            <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 26, letterSpacing: -0.5, color: C.ink }}>Reservation Status</div>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase", letterSpacing: 1.5, marginTop: 4 }}>A Labor Market Mispricing Register</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
              <MapPin size={12} color={C.inkDim} />
              <span style={{ fontSize: 12, color: C.inkSec, fontFamily: body }}>Singapore Edition</span>
            </div>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginTop: 4 }}>GES 2025</div>
          </div>
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${C.ink}`, borderBottom: `1px solid ${C.rule}`, maxWidth: 920, width: "100%" }}>
        <div style={{ display: "flex", padding: "0 32px" }}>
          {tabs.map(t => {
            const active = tab === t.id || (tab === "sector" && t.id === "dashboard");
            return (
              <button key={t.id} onClick={() => { setTab(t.id); if (t.id !== "dashboard") setSelectedSector(null); }}
                style={{
                  background: "none", border: "none", borderBottom: `2px solid ${active ? C.brick : "transparent"}`,
                  color: active ? C.ink : C.inkDim, padding: "12px 18px 10px", cursor: "pointer",
                  fontSize: 12, fontFamily: mono, textTransform: "uppercase", letterSpacing: 1,
                  fontWeight: active ? 700 : 500, marginBottom: -1,
                  transition: "color 0.25s ease, border-color 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.color = C.inkSec; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.color = C.inkDim; }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <div key={viewKey} style={{ maxWidth: 920, width: "100%", padding: "32px 32px 64px", animation: "viewEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) both" }}>
        {tab === "dashboard" && <Dashboard onSelectSector={handleSelectSector} />}
        {tab === "sector" && selectedSector && <SectorDetail sector={selectedSector} onBack={() => setTab("dashboard")} />}
        {tab === "personal" && <PersonalAssessment />}
        {tab === "methodology" && <Methodology />}
      </div>
      <div style={{ borderTop: `1px solid ${C.ink}`, padding: "18px 32px", maxWidth: 920, width: "100%", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 10.5, color: C.inkDim, fontFamily: mono }}>MOE Poly GES 2025 · MOE Uni GES 2025 · Derived estimates for advanced tiers</div>
        <div style={{ fontSize: 10.5, color: C.inkDim, fontFamily: mono }}>Reservation wages are modeled estimates, not observed data · AI annotations are explanatory, not advisory</div>
      </div>
    </div>
  );
}
