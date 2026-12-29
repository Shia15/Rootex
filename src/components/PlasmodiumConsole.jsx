import React, { useEffect, useMemo, useRef, useState } from "react";

const MODES = {
  idle:   { label: "Idle", color: "#a78bfa", note: "Low-activity equilibrium", swirl: 0.10, density: 86, pulse: 0.20 },
  flow:   { label: "Flow", color: "#67e8f9", note: "Directional transport field", swirl: 0.85, density: 118, pulse: 0.42 },
  shield: { label: "Shield", color: "#fbbf24", note: "Protective-shell visualization", swirl: 0.18, density: 148, pulse: 0.30 },
  clean:  { label: "Clean", color: "#86efac", note: "Particle-rejection wave", swirl: 0.35, density: 110, pulse: 0.72 },
  adapt:  { label: "Adapt", color: "#f9a8d4", note: "Reconfiguration and recovery", swirl: 0.58, density: 128, pulse: 0.56 },
};

const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const stamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

function chooseMode(s) {
  if (s.radiationRisk >= 0.72) return "shield";
  if (s.dustLoad >= 0.58) return "clean";
  if (s.systemHealth <= 0.48) return "adapt";
  if (s.solarInput <= 0.18) return "idle";
  if (s.motionIntent >= 0.55) return "flow";
  return "idle";
}

function buildTasks(s, mode) {
  const tasks = [];
  if (s.radiationRisk >= 0.72) tasks.push({ id: "risk-shield", level: "HIGH", title: "Hold protective visualization", detail: "Risk index crossed the configured threshold." });
  if (s.dustLoad >= 0.58) tasks.push({ id: "dust-purge", level: "MED", title: "Run clean-cycle visualization", detail: "Dust-load signal requests a purge wave." });
  if (s.systemHealth <= 0.48) tasks.push({ id: "health-review", level: "HIGH", title: "Review system stability", detail: "Health score is below the operating threshold." });
  if (s.solarInput <= 0.18) tasks.push({ id: "energy-conserve", level: "LOW", title: "Reduce animation intensity", detail: "Low simulated solar input favors a quiet state." });
  if (tasks.length === 0) tasks.push({ id: "observe", level: "LOW", title: "Continue passive monitoring", detail: `No threshold crossed; ${MODES[mode].label} remains available.` });
  return tasks.slice(0, 4);
}

function BubbleCanvas({ mode, paused }) {
  const canvasRef = useRef(null);
  const modeRef = useRef(mode);
  const pausedRef = useRef(paused);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let frame = 0;
    const nodes = Array.from({ length: 170 }, (_, i) => {
      const a = (i / 170) * Math.PI * 2;
      const r = 28 + ((i * 37) % 170);
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, phase: i * 0.71, orbit: 0.25 + (i % 9) * 0.07 };
    });
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(box.width * dpr));
      canvas.height = Math.max(1, Math.floor(box.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (pausedRef.current) return;
      frame += 0.008;
      const m = MODES[modeRef.current];
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      const radius = Math.min(w, h) * 0.39;
      const pulse = 1 + Math.sin(frame * (1 + m.pulse * 3)) * 0.025 * m.pulse;
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 1.25);
      grad.addColorStop(0, "rgba(85,65,145,.20)");
      grad.addColorStop(1, "rgba(5,8,22,0)");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = m.color; ctx.globalAlpha = 0.28 + m.pulse * 0.18; ctx.lineWidth = 1.2;
      [0.57, 0.78, 1].forEach((scale, idx) => {
        ctx.beginPath(); ctx.arc(0, 0, radius * scale * pulse, 0, Math.PI * 2); ctx.stroke();
      });
      nodes.forEach((n, i) => {
        const a = n.phase + frame * m.swirl * n.orbit;
        const r = radius * (0.22 + ((i * 19) % 73) / 100) * pulse;
        const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.78;
        n.drawX = x; n.drawY = y;
        ctx.beginPath(); ctx.fillStyle = i % 4 === 0 ? "#f8dba8" : m.color;
        ctx.globalAlpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(frame * 2 + n.phase));
        ctx.arc(x, y, i % 7 === 0 ? 3 : 1.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.strokeStyle = m.color; ctx.globalAlpha = 0.11; ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i += 2) {
        const a = nodes[i], b = nodes[(i + 11) % nodes.length];
        ctx.beginPath(); ctx.moveTo(a.drawX, a.drawY); ctx.lineTo(b.drawX, b.drawY); ctx.stroke();
      }
      if (modeRef.current === "clean") {
        ctx.beginPath(); ctx.strokeStyle = "#86efac"; ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.5; ctx.arc(0, 0, radius * (0.4 + (frame * 0.12) % 0.6), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    };
    draw();
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, []);
  return <canvas ref={canvasRef} className="px-bubble-canvas" aria-label={`Animated bubble field in ${MODES[mode].label} mode`} />;
}

function Meter({ label, value, onChange, hint }) {
  return <label className="px-meter">
    <span><b>{label}</b><strong>{Math.round(value * 100)}%</strong></span>
    <input type="range" min="0" max="1" step="0.01" value={value} onChange={e => onChange(Number(e.target.value))} />
    <small>{hint}</small>
  </label>;
}

export default function PlasmodiumConsole() {
  const [signals, setSignals] = useState({ solarInput: 0.72, dustLoad: 0.22, radiationRisk: 0.12, systemHealth: 0.94, motionIntent: 0.35 });
  const [automatic, setAutomatic] = useState(true);
  const [manualMode, setManualMode] = useState("idle");
  const [paused, setPaused] = useState(false);
  const [events, setEvents] = useState([{ time: stamp(), message: "SMTQ monitor initialized in simulation mode." }]);
  const activeMode = automatic ? chooseMode(signals) : manualMode;
  const tasks = useMemo(() => buildTasks(signals, activeMode), [signals, activeMode]);
  const mode = MODES[activeMode];

  const updateSignal = (key, value) => setSignals(prev => ({ ...prev, [key]: clamp(value) }));
  useEffect(() => {
    setEvents(prev => [{ time: stamp(), message: `Mode evaluated → ${mode.label} (${automatic ? "AUTO" : "MANUAL"}).` }, ...prev].slice(0, 8));
  }, [activeMode, automatic]); // event history is intentionally bounded

  const digest = useMemo(() => ({
    timestamp: new Date().toISOString(),
    operatingMode: activeMode,
    control: automatic ? "automatic" : "manual",
    signals: Object.fromEntries(Object.entries(signals).map(([k, v]) => [k, Number(v.toFixed(2))])),
    activeTasks: tasks,
    interpretation: "Retrospective state scoring and local reinitialization; not physical time reversal.",
  }), [activeMode, automatic, signals, tasks]);

  const exportSnapshot = () => {
    const blob = new Blob([JSON.stringify({ product: "AETHER x Rootex", module: "Plasmodium Bubble Console", digest, events }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "rootex-plasmodium-snapshot.json"; a.click();
    URL.revokeObjectURL(url);
  };

  return <section className="px-console" id="plasmodium-console">
    <style>{`
      .px-console{margin:56px auto 72px;max-width:1180px;color:#eef0ff;font-family:Inter,system-ui,sans-serif}
      .px-kicker{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#b7a4ff}
      .px-heading{font-size:clamp(28px,4vw,44px);font-weight:750;letter-spacing:-.04em;margin:8px 0}
      .px-sub{color:#b9bdd4;max-width:720px;line-height:1.65;font-size:14px}
      .px-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(280px,.8fr);gap:16px;margin-top:22px}
      .px-card{background:linear-gradient(145deg,rgba(35,31,73,.76),rgba(10,14,31,.88));border:1px solid rgba(190,174,255,.16);border-radius:20px;padding:18px;box-shadow:0 18px 55px rgba(0,0,0,.18)}
      .px-card h3{font-size:14px;margin:0 0 14px;font-weight:700;letter-spacing:.02em}
      .px-stage{height:390px;position:relative;overflow:hidden;border-radius:16px;background:radial-gradient(ellipse at 50% 48%,rgba(84,57,150,.25),rgba(7,10,24,.96) 68%)}
      .px-bubble-canvas{width:100%;height:100%;display:block}
      .px-stage-label{position:absolute;left:16px;bottom:14px;font-size:11px;color:#c8c2e7;letter-spacing:.12em;text-transform:uppercase}
      .px-live{position:absolute;right:14px;top:14px;border:1px solid rgba(255,255,255,.15);border-radius:999px;padding:6px 10px;font-size:10px;color:#d8d5ef;background:#101329aa}
      .px-modes{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
      .px-btn{border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.045);color:#e9e7fa;border-radius:11px;padding:9px 12px;font-size:11px;cursor:pointer}
      .px-btn.active{border-color:#a78bfa;background:rgba(139,92,246,.18);color:white}
      .px-btn:focus-visible{outline:2px solid #67e8f9;outline-offset:2px}
      .px-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .px-pill{font-size:10px;color:#d4c8ff;border:1px solid rgba(167,139,250,.28);border-radius:99px;padding:5px 9px}
      .px-meters{display:grid;gap:16px}
      .px-meter span{display:flex;justify-content:space-between;font-size:12px;color:#d8d8eb}
      .px-meter strong{font-variant-numeric:tabular-nums;color:#f8dba8}
      .px-meter input{width:100%;accent-color:#a78bfa;margin:9px 0 3px}
      .px-meter small{display:block;color:#888eaa;font-size:10px}
      .px-task{border-top:1px solid rgba(255,255,255,.08);padding:11px 0}
      .px-task b{font-size:12px}.px-task p{font-size:11px;color:#9da4bf;margin:4px 0 0;line-height:1.5}
      .px-level{font-size:9px;letter-spacing:.12em;margin-right:7px;color:#f8dba8}
      .px-event{font-size:11px;color:#aeb4cc;padding:8px 0;border-top:1px solid rgba(255,255,255,.07)}
      .px-event time{color:#8b83b8;margin-right:9px;font-variant-numeric:tabular-nums}
      .px-foot{font-size:10px;color:#858da9;line-height:1.55;margin-top:14px}
      .px-bottom{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
      @media(max-width:780px){.px-grid,.px-bottom{grid-template-columns:1fr}.px-stage{height:320px}}
    `}</style>
    <div className="px-kicker">AETHER × ROOTEX / LIVE MODULE</div>
    <div className="px-row" style={{alignItems:"end",flexWrap:"wrap"}}>
      <div><h2 className="px-heading">Plasmodium Bubble Console</h2><p className="px-sub">An interactive simulation of a self-monitoring bubble field. SMTQ agents evaluate signals, arbitrate a mode, surface tasks and write a compact state digest.</p></div>
      <span className="px-pill">SIMULATION · LOCAL ONLY</span>
    </div>
    <div className="px-grid">
      <div className="px-card">
        <div className="px-row"><h3>01 / Dynamic field</h3><span className="px-pill">{mode.label.toUpperCase()} MODE</span></div>
        <div className="px-stage"><BubbleCanvas mode={activeMode} paused={paused} /><span className="px-live">{paused ? "PAUSED" : "● RUNNING"}</span><span className="px-stage-label">Plasmodium field · {mode.note}</span></div>
        <div className="px-row" style={{marginTop:14,flexWrap:"wrap"}}>
          <div className="px-modes">{Object.entries(MODES).map(([id,m]) => <button key={id} className={`px-btn ${activeMode===id ? "active" : ""}`} onClick={() => { setAutomatic(false); setManualMode(id); }}>{m.label}</button>)}</div>
          <div style={{display:"flex",gap:7}}><button className="px-btn" onClick={() => setPaused(v=>!v)}>{paused ? "Resume" : "Pause"}</button><button className="px-btn" onClick={() => {setSignals({solarInput:.72,dustLoad:.22,radiationRisk:.12,systemHealth:.94,motionIntent:.35});setAutomatic(true);setPaused(false);}}>Reset</button></div>
        </div>
      </div>
      <div className="px-card">
        <div className="px-row"><h3>02 / Signal observatory</h3><span className="px-pill">INPUTS 0–100</span></div>
        <div className="px-meters">
          <Meter label="Solar input" value={signals.solarInput} onChange={v=>updateSignal("solarInput",v)} hint="Simulated energy availability signal" />
          <Meter label="Dust load" value={signals.dustLoad} onChange={v=>updateSignal("dustLoad",v)} hint="Synthetic particulate-load signal" />
          <Meter label="Radiation risk" value={signals.radiationRisk} onChange={v=>updateSignal("radiationRisk",v)} hint="Test index only; not a radiation detector" />
          <Meter label="System health" value={signals.systemHealth} onChange={v=>updateSignal("systemHealth",v)} hint="Synthetic stability score" />
          <Meter label="Motion intent" value={signals.motionIntent} onChange={v=>updateSignal("motionIntent",v)} hint="Requested movement intensity" />
        </div>
        <div className="px-row" style={{marginTop:18}}><span style={{fontSize:11,color:"#b9bdd4"}}>Mode arbitration</span><button className={`px-btn ${automatic?"active":""}`} onClick={()=>setAutomatic(v=>!v)}>{automatic ? "AUTO ON" : "MANUAL"}</button></div>
        <p className="px-foot">Automatic priority: radiation risk → dust load → system health → low solar input → motion intent → idle. Manual mode remains available.</p>
      </div>
    </div>
    <div className="px-bottom">
      <div className="px-card"><div className="px-row"><h3>03 / SMTQ task queue</h3><span className="px-pill">{tasks.length} ACTIVE</span></div>
        {tasks.map(t=><div className="px-task" key={t.id}><span className="px-level">{t.level}</span><b>{t.title}</b><p>{t.detail}</p></div>)}
        <p className="px-foot">Task suggestions are generated from the sliders above. They do not control physical equipment.</p>
      </div>
      <div className="px-card"><div className="px-row"><h3>04 / Mnēsis memory digest</h3><button className="px-btn" onClick={exportSnapshot}>Export JSON</button></div>
        <div className="px-task"><b>Current state</b><p>{mode.label} · {automatic ? "automatic arbitration" : "manual override"} · {paused ? "animation paused" : "animation active"}</p></div>
        <div className="px-task"><b>Why this state?</b><p>{mode.note}. Signals are evaluated retrospectively for diagnostics; no physical time reversal is implied.</p></div>
        <div className="px-task"><b>Recent transitions</b>{events.slice(0,5).map((e,i)=><div className="px-event" key={i}><time>{e.time}</time>{e.message}</div>)}</div>
        <p className="px-foot">Digest is held in page memory and can be exported. Persistent database sync is a later integration step.</p>
      </div>
    </div>
    <p className="px-foot">Engineering boundary: bubble motion, solar input, contamination, shielding, bio-inspired sensing and “qubit” agents are represented here as software models and user-adjustable simulation signals. This prototype does not demonstrate radiation protection, self-cleaning hardware, biological sensing, plasma generation, energy harvesting or quantum computation.</p>
  </section>;
}
