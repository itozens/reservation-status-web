import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { ChevronDown, ChevronRight, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";

// ─── COLOR TOKENS (consistent with Reservation Status) ───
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
// DATA — verified against the paper. Every point below is either explicitly
// stated in the paper's body text or in a figure caption (both treated as
// citable prose), not read from an unlabeled chart position. Points that
// could only be sourced from a chart image without a matching textual
// statement have been deliberately left out rather than included on
// uncertain footing.
// ═══════════════════════════════════════════════════════

const JOINT = {
  overall: [
    { year: "2024", value: 87.1 }, { year: "2025", value: 88.9 },
  ],
  ftPerm: [
    { year: "2023", value: 84.1 }, { year: "2024", value: 79.5 }, { year: "2025", value: 74.4 },
  ],
  salary: [
    { year: "2024", value: 4500 }, { year: "2025", value: 4500 },
  ],
};

const NUS = {
  overall: [
    { year: "2023", value: 90.5 }, { year: "2024", value: 88.1 }, { year: "2025", value: 89.8 },
  ],
  ftPerm: [
    { year: "2023", value: 85.4 }, { year: "2024", value: 80.9 }, { year: "2025", value: 75.2 },
  ],
  salary: [
    { year: "2025", value: 4746 },
  ],
};

const LENSES = [
  {
    id: "study",
    label: "Deferred Entry",
    stat: "31.5% → 42.8%",
    statLabel: "Residents aged 20 to 24 outside the labour force to pursue further study, 2015 to 2025",
    isProxy: true,
    proxyNote: "The paper is explicit that this is a stated proxy, not a direct measurement. The figure it would ideally rest on, a breakdown of 25 to 29 year olds outside the labour force by qualification, is not published by MOM. The 20 to 24 age band is used instead, and the paper names this substitution as a limitation rather than presenting it as equivalent.",
    economic: "Delaying market entry mechanically shrinks the pool of first-time entrants in a given year, which may partly explain why the aggregate employment rate hasn't collapsed even as full-time permanent placement has.",
    psychological: "Consistent with loss-averse, sunk-cost reasoning. Rather than risk the loss of accepting a role beneath their reference point, a status-protective response is to add further credentials, raising the reference point again instead of lowering it to meet the market.",
    political: "A plausible response to a system that has itself repeatedly raised the credential bar over a decade and a half. Adding qualifications is, in one reading, exactly what the state's own messaging about credentials and mobility would predict a rational actor to do.",
  },
  {
    id: "wages",
    label: "Wage Premium Held",
    stat: "-1.2pp to +0.8pp",
    statLabel: "MTI's fixed-effects estimate of the change in graduate-versus-polytechnic relative wage, 2011 to 2016 expansion. None of the coefficients were statistically significant.",
    isProxy: false,
    economic: "Rules out the simplest oversupply account. If expanding credential supply doesn't compress relative wages, the classical price-adjustment mechanism did not activate.",
    psychological: "A precondition for the psychological argument to have force at all. Had wages fallen sharply, holding out for a full-time permanent role would carry an obvious, mounting financial cost that would eventually override loss-averse reasoning. Because wages held, that cost stayed muted.",
    political: "Stable wages during a state-engineered supply expansion is itself consistent with the state's interest in preserving the credibility of its meritocratic narrative. A visibly falling wage premium would have been a far more immediate threat to that narrative than a slower-moving decline in placement quality.",
  },
  {
    id: "ftperm",
    label: "FT-Permanent Decline",
    stat: "84.1% → 74.4%",
    statLabel: "Full-time permanent employment rate, 2023 to 2025, a consistent decline even as overall employment recovered",
    isProxy: false,
    economic: "The paper's central empirical fact. Overall employment recovering while full-time permanent employment keeps falling, with pay for those who secure it rising, is the signature of a quantity-and-composition friction, not a demand or price failure.",
    psychological: "The observable trace of graduates not immediately disappearing into open unemployment, but moving into part-time, temporary, or freelance arrangements, technically employed, but not yet in the outcome their credential was understood to guarantee.",
    political: "The measurable cost of a promise the state made faster than the labour market could absorb it: jobs available, wages holding, and a shrinking share of graduates in the specific kind of role their credential was built to deliver.",
  },
];

const THEORIES = [
  {
    name: "Pure Oversupply",
    predicts: "Falling relative wages for graduates as credential supply expands",
    shows: "No statistically significant erosion in the graduate wage premium (MTI, 2011-2016)",
    matches: false,
  },
  {
    name: "Pure Cyclical Downturn",
    predicts: "Softening tracks the broad business cycle: employment and vacancies fall together",
    shows: "Job vacancies have exceeded unemployed persons continuously since March 2021",
    matches: false,
  },
  {
    name: "Pure Demand Shortfall",
    predicts: "Flat or falling salaries as employers face less competition for scarce workers",
    shows: "Median salary for full-time permanent graduate roles held steady or rose",
    matches: false,
  },
  {
    name: "Status-Driven Quantity Friction",
    predicts: "Steady or rising pay, stable relative wages, abundant vacancies, and a falling full-time permanent placement rate specifically",
    shows: "Exactly this pattern",
    matches: true,
  },
];

// ─── COMPONENTS ───

function MiniChart({ data, title, unit, color }) {
  return (
    <div style={{ flex: 1, minWidth: 240 }}>
      <div style={{ fontFamily: mono, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: C.inkDim, marginBottom: 8 }}>{title}</div>
      <ResponsiveContainer width="100%" height={140}>
        <LineChart data={data} margin={{ top: 6, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke={C.rule} vertical={false} />
          <XAxis dataKey="year" tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={{ stroke: C.rule }} tickLine={false} />
          <YAxis tick={{ fill: C.inkDim, fontSize: 10, fontFamily: mono }} axisLine={false} tickLine={false} width={40}
            tickFormatter={v => unit === "%" ? `${v}%` : `$${(v/1000).toFixed(1)}k`} domain={["dataMin - 2", "dataMax + 2"]} />
          <Tooltip contentStyle={{ background: C.surface, border: `1px solid ${C.ruleStrong}`, borderRadius: 4, fontSize: 12, fontFamily: body }}
            formatter={v => [unit === "%" ? `${v}%` : `$${v.toLocaleString()}`, title]} />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color, r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
      {data.length <= 2 && (
        <div style={{ fontFamily: mono, fontSize: 9, color: C.inkDim, marginTop: 4, fontStyle: "italic" }}>
          Only {data.length} data point{data.length > 1 ? "s are" : " is"} explicitly stated in the paper for this series.
        </div>
      )}
    </div>
  );
}

function LensCard({ lens, open, onToggle }) {
  return (
    <div style={{ borderBottom: `1px solid ${C.rule}` }}>
      <div onClick={onToggle} style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "18px 4px", cursor: "pointer", gap: 12, flexWrap: "wrap",
      }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 600, color: C.ink }}>{lens.label}</div>
            {lens.isProxy && (
              <div style={{ display: "flex", alignItems: "center", gap: 4, background: `${C.ochre}18`, border: `1px solid ${C.ochre}50`, borderRadius: 3, padding: "2px 7px" }}>
                <AlertCircle size={10} color={C.ochre} />
                <span style={{ fontFamily: mono, fontSize: 9, color: C.ochre, textTransform: "uppercase", letterSpacing: 0.5 }}>Stated Proxy</span>
              </div>
            )}
          </div>
          <div style={{ fontFamily: mono, fontSize: 11, color: C.inkDim, marginTop: 3 }}>{lens.statLabel}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ fontFamily: serif, fontSize: 20, fontWeight: 700, color: C.brick }}>{lens.stat}</div>
          {open ? <ChevronDown size={16} color={C.inkDim} /> : <ChevronRight size={16} color={C.inkDim} />}
        </div>
      </div>
      {open && (
        <div style={{ padding: "0 4px 24px" }}>
          {lens.isProxy && (
            <div style={{ borderLeft: `2px solid ${C.ochre}`, paddingLeft: 14, marginBottom: 18, background: `${C.ochre}08`, padding: "10px 14px" }}>
              <div style={{ fontFamily: mono, fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: C.ochre, fontWeight: 600, marginBottom: 6 }}>Why this is flagged</div>
              <div style={{ fontSize: 12.5, lineHeight: 1.6, color: C.inkSec, fontFamily: body }}>{lens.proxyNote}</div>
            </div>
          )}
          <div className="lens-grid">
            {[
              { label: "Economic", text: lens.economic, color: C.forest },
              { label: "Psychological", text: lens.psychological, color: C.ochre },
              { label: "Political", text: lens.political, color: C.navy },
            ].map(l => (
              <div key={l.label}>
                <div style={{ fontFamily: mono, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: l.color, fontWeight: 600, marginBottom: 8 }}>{l.label}</div>
                <div style={{ fontSize: 13, lineHeight: 1.65, color: C.inkSec, fontFamily: body }}>{l.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ───

export default function ParadoxCompanion() {
  const [dataset, setDataset] = useState("joint");
  const [openLens, setOpenLens] = useState("ftperm");
  const d = dataset === "joint" ? JOINT : NUS;

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Source+Sans+3:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: C.paper, fontFamily: body, color: C.ink,
      WebkitFontSmoothing: "antialiased", width: "100%", overflowX: "hidden",
      display: "flex", flexDirection: "column", alignItems: "center",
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
        .theory-table {
          display: grid;
          grid-template-columns: 170px 1fr 1fr 80px;
          min-width: 680px;
        }
        .lens-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
        }
        @media (max-width: 640px) {
          .lens-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
      `}</style>
      <div style={{ height: 4, background: C.brick, width: "100%" }} />

      <div style={{ maxWidth: 920, width: "100%", padding: "28px 32px 64px" }}>
        {/* Masthead */}
        <div style={{ borderBottom: `1px solid ${C.ink}`, paddingBottom: 20, marginBottom: 32 }}>
          <div style={{ fontFamily: mono, fontSize: 10, letterSpacing: 2, color: C.brickDim, textTransform: "uppercase", marginBottom: 10 }}>
            Companion to "Reservation Status," Shang Leong Jun, July 2026
          </div>
          <div style={{ fontFamily: serif, fontSize: 34, fontWeight: 700, color: C.ink, letterSpacing: -0.5 }}>The Singapore Paradox</div>
          <div style={{ fontSize: 14, color: C.inkSec, marginTop: 8, maxWidth: 640, lineHeight: 1.6 }}>
            Real, verified series that only make sense read together. Every figure on this page is either directly stated in the paper's text or its figure captions. Where the paper itself flags a figure as a proxy rather than a direct measurement, this page flags it too, in the same place, rather than smoothing it over.
          </div>
        </div>

        {/* Hero paradox statement */}
        <div style={{
          textAlign: "center", padding: "32px 20px", marginBottom: 40,
          border: `1px solid ${C.ink}`, backgroundImage: `radial-gradient(${C.ruleStrong} 0.5px, transparent 0.5px)`, backgroundSize: "16px 16px",
        }}>
          <div style={{ fontFamily: mono, fontSize: 10, letterSpacing: 2, color: C.inkDim, textTransform: "uppercase", marginBottom: 16 }}>The Paradox, Stated Plainly</div>
          <div style={{ fontFamily: serif, fontSize: 20, fontStyle: "italic", color: C.ink, maxWidth: 620, margin: "0 auto", lineHeight: 1.6 }}>
            Job vacancies have exceeded the number of unemployed persons every quarter since March 2021.
            Graduate pay, for those who land full-time permanent roles, has held flat at $4,500.
            And yet the share of graduates landing those roles has fallen ten percentage points in two years.
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 24, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontFamily: serif, fontSize: 28, fontWeight: 700, color: C.forest }}>2.9%</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase" }}>Resident unemployment, Q1 2026</div>
            </div>
            <div>
              <div style={{ fontFamily: serif, fontSize: 28, fontWeight: 700, color: C.brick }}>-9.7pp</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase" }}>FT-permanent rate, 2023 to 2025</div>
            </div>
            <div>
              <div style={{ fontFamily: serif, fontSize: 28, fontWeight: 700, color: C.forest }}>$4,500</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, textTransform: "uppercase" }}>Median FT-perm salary, flat 2024 to 2025</div>
            </div>
          </div>
        </div>

        {/* Chart series with toggle */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 4, flexWrap: "wrap", gap: 10 }}>
            <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 600, color: C.ink }}>The Divergence, Charted</div>
            <div style={{ display: "flex", gap: 8 }}>
              {["joint", "nus"].map(k => (
                <button key={k} onClick={() => setDataset(k)} style={{
                  background: dataset === k ? C.ink : "transparent",
                  color: dataset === k ? C.paper : C.inkDim,
                  border: `1px solid ${dataset === k ? C.ink : C.ruleStrong}`,
                  padding: "5px 12px", fontFamily: mono, fontSize: 10, textTransform: "uppercase",
                  letterSpacing: 0.8, cursor: "pointer", borderRadius: 2,
                }}>
                  {k === "joint" ? "Joint (6-AU)" : "NUS Only"}
                </button>
              ))}
            </div>
          </div>
          <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginBottom: 16, textTransform: "uppercase", letterSpacing: 0.6, lineHeight: 1.6 }}>
            {dataset === "joint"
              ? "Headline series across all autonomous universities. 2025 is the first year SIT's survey was folded into the joint figure, so the 2024 to 2025 comparison carries a composition change, per the paper's own note."
              : "Single-institution series, not affected by the SIT composition change, offers a cleaner underlying trend per the paper."}
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <MiniChart data={d.overall} title="Overall Employment Rate" unit="%" color={C.navy} />
            <MiniChart data={d.ftPerm} title="Full-Time Permanent Rate" unit="%" color={C.brick} />
            <MiniChart data={d.salary} title="Median Gross Salary (FT-Perm)" unit="$" color={C.forest} />
          </div>
        </div>

        {/* Three lenses */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 600, color: C.ink, marginBottom: 2 }}>Read Through Three Lenses</div>
          <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.6 }}>
            Click a finding to see how the paper reads it economically, psychologically, and politically at once
          </div>
          <div style={{ borderTop: `2px solid ${C.ink}` }}>
            {LENSES.map(l => (
              <LensCard key={l.id} lens={l} open={openLens === l.id} onToggle={() => setOpenLens(openLens === l.id ? null : l.id)} />
            ))}
          </div>
        </div>

        {/* Competing explanations */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 600, color: C.ink, marginBottom: 2 }}>Competing Explanations, Tested</div>
          <div style={{ fontFamily: mono, fontSize: 10, color: C.inkDim, marginBottom: 16, textTransform: "uppercase", letterSpacing: 0.6 }}>
            What each theory predicts, and what Singapore's own data actually shows
          </div>
          <div style={{ borderTop: `1px solid ${C.rule}`, overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
            {THEORIES.map((t, i) => (
              <div key={i} className="theory-table" style={{
                alignItems: "center", gap: 16,
                padding: "16px 4px", borderBottom: `1px solid ${C.rule}`,
                background: t.matches ? `${C.forest}08` : "transparent",
              }}>
                <div style={{ fontFamily: serif, fontSize: 14, fontWeight: 600, color: C.ink }}>{t.name}</div>
                <div style={{ fontSize: 12.5, color: C.inkSec, lineHeight: 1.5 }}>{t.predicts}</div>
                <div style={{ fontSize: 12.5, color: C.inkSec, lineHeight: 1.5 }}>{t.shows}</div>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  {t.matches
                    ? <div style={{ display: "flex", alignItems: "center", gap: 4, color: C.forest, fontFamily: mono, fontSize: 11, fontWeight: 700 }}><TrendingUp size={14} /> FITS</div>
                    : <div style={{ display: "flex", alignItems: "center", gap: 4, color: C.brickDim, fontFamily: mono, fontSize: 11 }}><TrendingDown size={14} /> no fit</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ borderTop: `1px solid ${C.ink}`, paddingTop: 16, marginTop: 40, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <div style={{ fontSize: 10.5, color: C.inkDim, fontFamily: mono }}>MOE Joint GES 2022 to 2025 · MOM Labour Force Advance Release 2025 · MTI Economic Survey 1Q2024</div>
          <div style={{ fontSize: 10.5, color: C.inkDim, fontFamily: mono }}>One figure on this page is a stated proxy; everything else is directly observed</div>
        </div>
      </div>
    </div>
  );
}
