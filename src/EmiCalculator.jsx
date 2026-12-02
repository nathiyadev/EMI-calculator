import { useEffect, useMemo, useState } from 'react';
import { calculateEmi, toMonths, validate, yearlySchedule, monthlySchedule, maxLoanForEmi, calculateWithExtra, LIMITS } from './emi';

const css = `
:host{display:block;width:100%}
.emi{--ink:#0b1b33;--text:#334155;--muted:#64748b;--line:#e5e9f0;--bg:#f5f7fa;--brand:#1d4ed8;--brand-soft:#eaf1ff;--int:#f59e0b;--bad:#dc2626;
  font-family:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--text);background:var(--bg);width:100%;font-size:14px;line-height:1.5;text-align:left;letter-spacing:0}
.emi *{box-sizing:border-box}
.emi .wrap{max-width:1080px;margin:0 auto;padding:32px 24px 56px}
.emi header{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}
.emi .logo{display:flex;align-items:center;gap:10px;font-weight:700;color:var(--ink);font-size:16px}
.emi .logo i{width:30px;height:30px;border-radius:8px;background:var(--brand);color:#fff;display:grid;place-items:center;font-style:normal;font-size:15px}
.emi .tag{font-size:12px;color:var(--muted)}
.emi h1{margin:0 0 4px;font-size:26px;font-weight:700;color:var(--ink);letter-spacing:-.01em}
.emi .sub{margin:0 0 24px;color:var(--muted)}
.emi .grid{display:grid;grid-template-columns:minmax(300px,380px) 1fr;gap:24px;align-items:start}
@media(max-width:860px){.emi .grid{grid-template-columns:1fr}}
.emi .card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:24px;box-shadow:0 1px 2px rgba(16,24,40,.04)}
.emi .card h2{margin:0 0 18px;font-size:15px;font-weight:600;color:var(--ink)}
.emi .field{margin-bottom:22px}
.emi .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px}
.emi label{font-size:13px;font-weight:500;color:var(--text)}
.emi .box{display:flex;align-items:center;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:0 10px;transition:border-color .15s,box-shadow .15s}
.emi .box:focus-within{border-color:var(--brand);box-shadow:0 0 0 3px rgba(29,78,216,.15)}
.emi .box.bad{border-color:var(--bad)}
.emi .box span{color:var(--muted);font-size:13px}
.emi .box input{border:0;outline:0;background:transparent;width:110px;padding:7px 4px;font:600 14px inherit;font-family:inherit;color:var(--ink);text-align:right;font-variant-numeric:tabular-nums;-moz-appearance:textfield}
.emi .box input::-webkit-outer-spin-button,.emi .box input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.emi .box.sm input{width:56px}
.emi .err{color:var(--bad);font-size:12px;margin-top:6px}
.emi input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:99px;outline:0;cursor:pointer;
  background:linear-gradient(var(--brand),var(--brand)) 0/var(--p,0%) 100% no-repeat,#dbe3ee}
.emi input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid var(--brand);box-shadow:0 1px 3px rgba(0,0,0,.2)}
.emi input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid var(--brand)}
.emi input[type=range]:focus-visible{outline:2px solid var(--brand);outline-offset:6px}
.emi .range-ends{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:6px}
.emi .seg{display:inline-flex;background:#eef2f7;border-radius:8px;padding:2px}
.emi .seg button{border:0;background:transparent;font:500 12px inherit;font-family:inherit;color:var(--muted);padding:4px 10px;border-radius:6px;cursor:pointer}
.emi .seg button.on{background:#fff;color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.emi .kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px}
@media(max-width:560px){.emi .kpis{grid-template-columns:1fr}}
.emi .kpi{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 20px}
.emi .kpi.main{background:var(--brand);border-color:var(--brand);color:#fff}
.emi .kpi small{display:block;font-size:12px;color:var(--muted);margin-bottom:6px}
.emi .kpi.main small{color:rgba(255,255,255,.8)}
.emi .kpi strong{font-size:22px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.emi .kpi.main strong{color:#fff}
.emi .row2{display:grid;grid-template-columns:200px 1fr;gap:24px;align-items:center;margin-bottom:8px}
@media(max-width:560px){.emi .row2{grid-template-columns:1fr;justify-items:center}}
.emi .donut{width:170px;height:170px;border-radius:50%;position:relative;justify-self:center}
.emi .donut:after{content:'';position:absolute;inset:24px;background:#fff;border-radius:50%}
.emi .donut div{position:absolute;inset:0;z-index:1;display:grid;place-content:center;text-align:center}
.emi .donut b{font-size:22px;color:var(--ink)}
.emi .donut span{font-size:11px;color:var(--muted)}
.emi .legend{display:grid;gap:10px;width:100%}
.emi .legend div{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.emi .legend div:last-child{border:0}
.emi .legend span{display:flex;align-items:center;gap:8px;color:var(--text)}
.emi .legend i{width:10px;height:10px;border-radius:3px}
.emi .legend strong{color:var(--ink);font-variant-numeric:tabular-nums}
.emi .chart{width:100%;height:auto;display:block}
.emi .chart text{font-size:10px;fill:var(--muted)}
.emi .tbl-wrap{max-height:320px;overflow:auto;border:1px solid var(--line);border-radius:10px}
.emi table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.emi th,.emi td{padding:10px 14px;text-align:right;white-space:nowrap}
.emi th:first-child,.emi td:first-child{text-align:left}
.emi th{position:sticky;top:0;background:#f8fafc;font-size:12px;font-weight:600;color:var(--muted);border-bottom:1px solid var(--line)}
.emi td{border-bottom:1px solid #f0f3f8;color:var(--ink)}
.emi tr:last-child td{border-bottom:0}
.emi .stack{display:grid;gap:24px}
.emi .empty{padding:48px 24px;text-align:center;color:var(--muted)}
.emi .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.emi .chip{border:1px solid var(--line);background:#fff;color:var(--text);font:500 12px inherit;font-family:inherit;padding:4px 10px;border-radius:99px;cursor:pointer;transition:.15s}
.emi .chip:hover{border-color:var(--brand);color:var(--brand)}
.emi .chip.on{background:var(--brand-soft);border-color:var(--brand);color:var(--brand)}
.emi .types{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:22px}
.emi .type{border:1px solid var(--line);background:#fff;border-radius:10px;padding:10px 4px;cursor:pointer;font:500 12px inherit;font-family:inherit;color:var(--text);display:grid;gap:4px;justify-items:center;transition:.15s}
.emi .type span{font-size:18px}
.emi .type:hover{border-color:var(--brand)}
.emi .type.on{border-color:var(--brand);background:var(--brand-soft);color:var(--brand)}
.emi .words{font-size:12px;color:var(--brand);margin-top:6px;min-height:18px}
.emi .hint{font-size:12px;color:var(--muted);margin-top:4px}
.emi .head2{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;gap:8px;flex-wrap:wrap}
.emi .head2 h2{margin:0}
.emi .actions{display:flex;gap:8px;align-items:center}
.emi .btn{border:1px solid var(--line);background:#fff;color:var(--ink);font:500 12px inherit;font-family:inherit;padding:6px 12px;border-radius:8px;cursor:pointer}
.emi .btn:hover{border-color:var(--brand);color:var(--brand)}
.emi .badge{display:inline-block;background:#ecfdf3;color:#067647;font-size:12px;font-weight:500;padding:2px 10px;border-radius:99px;margin-top:8px}
.emi .tip{position:absolute;pointer-events:none;background:var(--ink);color:#fff;font-size:12px;padding:6px 10px;border-radius:8px;transform:translate(-50%,-110%);white-space:nowrap}
.emi .chart-box{position:relative}
.emi .btn:focus-visible,.emi .chip:focus-visible,.emi .type:focus-visible,.emi .seg button:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.emi .mode{display:grid;grid-template-columns:1fr 1fr;background:#eef2f7;border-radius:10px;padding:3px;margin-bottom:20px}
.emi .mode button{border:0;background:transparent;font:600 13px inherit;font-family:inherit;color:var(--muted);padding:8px;border-radius:8px;cursor:pointer}
.emi .mode button.on{background:#fff;color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.emi .afford{background:var(--brand-soft);border-radius:12px;padding:14px 16px;margin-bottom:22px;color:var(--ink)}
.emi .afford small{display:block;color:var(--muted);font-size:12px}
.emi .afford strong{font-size:20px;color:var(--brand)}
.emi .summary{background:#fff;border:1px solid var(--line);border-left:4px solid var(--brand);border-radius:12px;padding:14px 18px;margin:0 0 24px;color:var(--ink);font-size:15px;line-height:1.6}
.emi .summary b{color:var(--brand)}
.emi .save{background:#ecfdf3;border:1px solid #abefc6;border-radius:12px;padding:14px 16px;color:#067647;margin-top:4px;font-size:13px}
.emi .save strong{font-size:15px}
.emi details.more{margin-bottom:22px;border-top:1px solid var(--line);padding-top:16px}
.emi details.more summary{cursor:pointer;font-weight:600;color:var(--ink);font-size:13px;list-style:none;display:flex;justify-content:space-between}
.emi details.more summary:after{content:'+';color:var(--muted)}
.emi details.more[open] summary:after{content:'–'}
.emi details.more .field{margin:16px 0 0}
.emi .sticky{display:none}
@media(max-width:860px){
  .emi .sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:20;background:var(--brand);color:#fff;padding:12px 20px;justify-content:space-between;align-items:center;box-shadow:0 -4px 16px rgba(0,0,0,.15)}
  .emi .sticky strong{font-size:18px}
  .emi .wrap{padding-bottom:90px}
}
.emi .note{margin-top:24px;font-size:12px;color:var(--muted)}
`;

const fmt = (n) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const compact = (n) =>
  n >= 1e7 ? `₹${(n / 1e7).toFixed(1)}Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)}L` : `₹${Math.round(n / 1e3)}K`;
const pct = (v, min, max) => {
  const n = Number(v);
  return Number.isNaN(n) ? 0 : Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100));
};

const words = (n) => {
  if (!Number.isFinite(n) || n < 1) return '';
  const cr = Math.floor(n / 1e7), la = Math.floor((n % 1e7) / 1e5), th = Math.floor((n % 1e5) / 1e3), rest = Math.floor(n % 1e3);
  return [cr && `${cr} Crore`, la && `${la} Lakh`, th && `${th} Thousand`, rest && `${rest}`].filter(Boolean).join(' ');
};
const TYPES = [
  { id: 'home', label: 'Home', icon: '🏠', amount: 2500000, rate: 8.5, tenure: 20 },
  { id: 'car', label: 'Car', icon: '🚗', amount: 800000, rate: 9, tenure: 5 },
  { id: 'personal', label: 'Personal', icon: '👤', amount: 300000, rate: 12, tenure: 3 },
  { id: 'education', label: 'Education', icon: '🎓', amount: 1000000, rate: 9.5, tenure: 7 },
];
const AMOUNT_CHIPS = [100000, 500000, 1000000, 2500000, 5000000];
const RATE_CHIPS = [7, 8.5, 10, 12, 15];
const TENURE_CHIPS = { years: [1, 3, 5, 10, 20], months: [6, 12, 24, 36, 60] };

function BalanceChart({ principal, rows }) {
  const [hover, setHover] = useState(null);
  const W = 560, H = 220, L = 52, R = 12, T = 12, B = 28;
  const pts = [{ year: 0, balance: principal }, ...rows];
  const x = (i) => L + (i / (pts.length - 1 || 1)) * (W - L - R);
  const y = (v) => T + (1 - v / principal) * (H - T - B);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.balance).toFixed(1)}`).join(' ');
  const area = `${line} L${x(pts.length - 1)} ${H - B} L${x(0)} ${H - B} Z`;
  const step = Math.max(1, Math.ceil(pts.length / 8));
  return (
    <div className="chart-box">
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Outstanding loan balance by year"
      onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        const px = ((e.clientX - b.left) / b.width) * W;
        setHover(Math.min(pts.length - 1, Math.max(0, Math.round(((px - L) / (W - L - R)) * (pts.length - 1)))));
      }}>
      <defs>
        <linearGradient id="emi-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1d4ed8" stopOpacity=".22" />
          <stop offset="1" stopColor="#1d4ed8" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={L} x2={W - R} y1={y(principal * f)} y2={y(principal * f)} stroke="#e5e9f0" />
          <text x={L - 8} y={y(principal * f) + 3} textAnchor="end">{compact(principal * f)}</text>
        </g>
      ))}
      <path d={area} fill="url(#emi-area)" />
      <path d={line} fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map((p, i) =>
        i % step === 0 || i === pts.length - 1 ? (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle">{`Yr ${p.year}`}</text>
        ) : null
      )}
      {hover !== null && (
        <g>
          <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#94a3b8" strokeDasharray="3 3" />
          <circle cx={x(hover)} cy={y(pts[hover].balance)} r="5" fill="#fff" stroke="#1d4ed8" strokeWidth="2.5" />
        </g>
      )}
    </svg>
    {hover !== null && (
      <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(pts[hover].balance) / H) * 100}%` }}>
        Year {pts[hover].year}: {fmt(pts[hover].balance)}
      </div>
    )}
    </div>
  );
}

const STORE = 'emi-calculator-v1';
const loadSaved = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };

export default function EmiCalculator({ defaultAmount = 500000, defaultRate = 9.5, defaultTenure = 5, defaultUnit = 'years', persist = false }) {
  const saved = useMemo(() => (persist ? loadSaved() : {}), [persist]);
  const [amount, setAmount] = useState(String(saved.amount ?? defaultAmount));
  const [rate, setRate] = useState(String(saved.rate ?? defaultRate));
  const [tenure, setTenure] = useState(String(saved.tenure ?? defaultTenure));
  const [unit, setUnit] = useState(saved.unit ?? defaultUnit);
  const [mode, setMode] = useState(saved.mode ?? 'emi');
  const [budget, setBudget] = useState(String(saved.budget ?? 25000));
  const [extra, setExtra] = useState(String(saved.extra ?? 0));
  const [view, setView] = useState('yearly');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (persist) try { localStorage.setItem(STORE, JSON.stringify({ amount, rate, tenure, unit, mode, budget, extra })); } catch { /* storage unavailable */ }
  }, [persist, amount, rate, tenure, unit, mode, budget, extra]);

  const afford = mode === 'afford';
  const n0 = toMonths(Number(tenure), unit);
  const maxLoan = afford ? maxLoanForEmi(Number(budget), Number(rate), n0) : NaN;
  const P = afford ? (Number.isFinite(maxLoan) ? Math.round(maxLoan) : 0) : Number(amount);

  const errors = useMemo(() => {
    const e = validate({ amount: afford ? String(P) : amount, rate, tenure, unit });
    if (afford) {
      delete e.amount;
      const b = Number(budget);
      if (!budget || Number.isNaN(b) || b < 500) e.budget = 'Enter a monthly amount of at least ₹500';
      else if (P < LIMITS.amount.min || P > LIMITS.amount.max) e.budget = 'That budget gives a loan outside the supported range';
    }
    return e;
  }, [afford, P, amount, rate, tenure, unit, budget]);
  const valid = Object.keys(errors).length === 0;
  const months = toMonths(Number(tenure), unit);
  const result = useMemo(() => (valid ? calculateEmi(P, Number(rate), months) : null), [valid, P, rate, months]);
  const rows = useMemo(() => (valid ? yearlySchedule(P, Number(rate), months) : []), [valid, P, rate, months]);

  const extraN = Math.max(0, Number(extra) || 0);
  const prepay = useMemo(() => (valid && extraN > 0 ? calculateWithExtra(P, Number(rate), months, extraN) : null), [valid, extraN, P, rate, months]);
  const monthly = useMemo(() => (valid && view === 'monthly' ? monthlySchedule(P, Number(rate), months) : []), [valid, view, P, rate, months]);
  const payoff = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  }, [months]);
  const activeType = TYPES.find((t) => String(t.amount) === amount && String(t.rate) === rate && String(t.tenure) === tenure && unit === 'years');

  const applyType = (t) => { setAmount(String(t.amount)); setRate(String(t.rate)); setTenure(String(t.tenure)); setUnit('years'); };

  const downloadCsv = () => {
    const data = monthlySchedule(P, Number(rate), months);
    const csv = ['Month,EMI,Principal,Interest,Balance', ...data.map((r) => [r.month, r.emi, r.principal, r.interest, r.balance].map((v, i) => (i ? v.toFixed(2) : v)).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'emi-schedule.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const copySummary = async () => {
    const t = `Loan ${fmt(P)} @ ${rate}% for ${months} months → EMI ${fmt(result.emi)}, total interest ${fmt(result.totalInterest)}, total payment ${fmt(result.totalPayment)}`;
    try { await navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard unavailable */ }
  };

  const changeUnit = (u) => {
    if (u === unit) return;
    const t = Number(tenure);
    if (Number.isFinite(t) && t > 0) setTenure(String(u === 'months' ? t * 12 : Math.max(1, Math.round(t / 12))));
    setUnit(u);
  };

  const field = (id, label, value, setValue, { min, max, step, prefix, suffix, sliderMin = min, sliderMax, ends, extra, small, chips, chipLabel, format, parse, hint }) => (
    <div className="field">
      <div className="top">
        <label htmlFor={`emi-${id}`}>{label}</label>
        {extra}
        <div className={`box${errors[id] ? ' bad' : ''}${small ? ' sm' : ''}`}>
          {prefix && <span>{prefix}</span>}
          <input
            id={`emi-${id}`} {...(format ? { type: 'text', inputMode: 'numeric' } : { type: 'number', inputMode: 'decimal', min, max, step })}
            value={format ? format(value) : value}
            onChange={(e) => setValue(parse ? parse(e.target.value) : e.target.value)} aria-invalid={!!errors[id]}
            aria-describedby={errors[id] ? `emi-${id}-err` : undefined}
          />
          {suffix && <span>{suffix}</span>}
        </div>
      </div>
      <input
        type="range" aria-label={`${label} slider`} min={sliderMin} max={sliderMax} step={step}
        value={Math.min(sliderMax, Math.max(sliderMin, Number(value) || sliderMin))}
        style={{ '--p': `${pct(value, sliderMin, sliderMax)}%` }} onChange={(e) => setValue(e.target.value)}
      />
      <div className="range-ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>
      {hint && !errors[id] && <div className="words">{hint}</div>}
      {chips && (
        <div className="chips">
          {chips.map((c) => (
            <button key={c} type="button" className={`chip${String(c) === String(value) ? ' on' : ''}`} onClick={() => setValue(String(c))}>{chipLabel(c)}</button>
          ))}
        </div>
      )}
      {errors[id] && <div className="err" id={`emi-${id}-err`} role="alert">{errors[id]}</div>}
    </div>
  );

  const principalPct = result ? (P / result.totalPayment) * 100 : 0;

  return (
    <div className="emi">
      <style>{css}</style>
      <div className="wrap">
        <header>
          <div className="logo"><i>₹</i>LoanWise</div>
          <span className="tag">Reducing-balance method</span>
        </header>
        <h1>EMI Calculator</h1>
        <p className="sub">Estimate your monthly instalment, total interest and repayment schedule.</p>

        <div className="grid">
          <section className="card" aria-label="Loan details">
            <h2>Loan details</h2>
            <div className="mode" role="group" aria-label="Calculation mode">
              <button type="button" className={!afford ? 'on' : ''} aria-pressed={!afford} onClick={() => { if (afford && P >= LIMITS.amount.min && P <= LIMITS.amount.max) setAmount(String(P)); setMode('emi'); }}>Calculate my EMI</button>
              <button type="button" className={afford ? 'on' : ''} aria-pressed={afford} onClick={() => setMode('afford')}>How much can I borrow?</button>
            </div>
            {!afford && <div className="types" role="group" aria-label="Loan type presets">
              {TYPES.map((t) => (
                <button key={t.id} type="button" className={`type${activeType === t ? ' on' : ''}`} aria-pressed={activeType === t} onClick={() => applyType(t)}>
                  <span aria-hidden="true">{t.icon}</span>{t.label}
                </button>
              ))}
            </div>}
            {afford ? (
              <>
                {field('budget', 'Monthly EMI I can afford', budget, setBudget, {
                  min: 500, max: 1000000, step: 1000, prefix: '₹', sliderMin: 1000, sliderMax: 200000, ends: ['₹1K', '₹2L'],
                  format: (v) => (v === '' ? '' : Number(v).toLocaleString('en-IN')), parse: (v) => v.replace(/\D/g, '').slice(0, 7),
                  chips: [10000, 25000, 50000, 100000], chipLabel: compact,
                })}
                {valid && (
                  <div className="afford"><small>You can borrow about</small><strong>{fmt(P)}</strong></div>
                )}
              </>
            ) : (
              <>
            {field('amount', 'Loan amount', amount, setAmount, {
              min: LIMITS.amount.min, max: LIMITS.amount.max, step: 10000, prefix: '₹',
              sliderMax: 10000000, ends: ['₹1K', '₹1Cr'],
              format: (v) => (v === '' ? '' : Number(v).toLocaleString('en-IN')), parse: (v) => v.replace(/\D/g, '').slice(0, 9),
              hint: words(P) && `₹ ${words(P)}`,
              chips: AMOUNT_CHIPS, chipLabel: compact,
            })}
              </>
            )}
            {field('rate', 'Interest rate (p.a.)', rate, setRate, {
              min: 0, max: LIMITS.rate.max, step: 0.1, suffix: '%', sliderMax: 30, small: true, ends: ['0%', '30%'],
              chips: RATE_CHIPS, chipLabel: (c) => `${c}%`,
            })}
            {field('tenure', 'Loan tenure', tenure, setTenure, {
              min: 1, max: unit === 'years' ? 40 : 480, step: 1, small: true,
              chips: TENURE_CHIPS[unit], chipLabel: (c) => (unit === 'years' ? `${c} yr` : `${c} mo`),
              sliderMax: unit === 'years' ? 30 : 360, ends: unit === 'years' ? ['1 yr', '30 yrs'] : ['1 mo', '360 mo'],
              extra: (
                <div className="seg" role="group" aria-label="Tenure unit">
                  {['years', 'months'].map((u) => (
                    <button key={u} type="button" className={u === unit ? 'on' : ''} aria-pressed={u === unit} onClick={() => changeUnit(u)}>
                      {u === 'years' ? 'Years' : 'Months'}
                    </button>
                  ))}
                </div>
              ),
            })}
            <details className="more" open={extraN > 0}>
              <summary>Optional: pay extra every month</summary>
              {field('extra', 'Extra monthly payment', extra, setExtra, {
                min: 0, max: 10000000, step: 1000, prefix: '₹', sliderMin: 0, sliderMax: 100000, ends: ['₹0', '₹1L'],
                format: (v) => (v === '' ? '' : Number(v).toLocaleString('en-IN')), parse: (v) => v.replace(/\D/g, '').slice(0, 8),
                chips: [0, 2000, 5000, 10000], chipLabel: (c) => (c ? compact(c) : 'None'),
              })}
            </details>
          </section>

          <div className="stack" aria-live="polite">
            {result ? (
              <>
                <p className="summary">
                  You'll pay <b>{fmt(result.emi)}</b> every month for{' '}
                  <b>{months % 12 === 0 ? `${months / 12} year${months === 12 ? '' : 's'}` : `${months} months`}</b>. In total you'll repay{' '}
                  <b>{fmt(result.totalPayment)}</b>, of which <b>{fmt(result.totalInterest)}</b> is interest.
                </p>
                <div className="kpis">
                  <div className="kpi main"><small>Monthly EMI</small><strong>{fmt(result.emi)}</strong></div>
                  <div className="kpi"><small>Total interest</small><strong>{fmt(result.totalInterest)}</strong></div>
                  <div className="kpi"><small>Total payment</small><strong>{fmt(result.totalPayment)}</strong></div>
                </div>

                <section className="card">
                  <h2>Payment breakup</h2>
                  <div className="row2">
                    <div className="donut" role="img" aria-label={`${principalPct.toFixed(0)}% principal, ${(100 - principalPct).toFixed(0)}% interest`}
                      style={{ background: `conic-gradient(#1d4ed8 0 ${principalPct}%, #f59e0b ${principalPct}% 100%)` }}>
                      <div><b>{principalPct.toFixed(0)}%</b><span>principal</span></div>
                    </div>
                    <div className="legend">
                      <div><span><i style={{ background: '#1d4ed8' }} />Principal amount</span><strong>{fmt(P)}</strong></div>
                      <div><span><i style={{ background: '#f59e0b' }} />Interest payable</span><strong>{fmt(result.totalInterest)}</strong></div>
                      <div><span><i style={{ background: '#94a3b8' }} />Tenure</span><strong>{months} months</strong></div>
                      <div><span><i style={{ background: '#10b981' }} />Interest vs principal</span><strong>{((result.totalInterest / P) * 100).toFixed(0)}%</strong></div>
                    </div>
                  </div>
                  <span className="badge">Debt-free by {payoff}</span>
                  {prepay && prepay.months < months && (
                    <div className="save" style={{ marginTop: 16 }}>
                      Paying <strong>{fmt(extraN)}</strong> extra each month saves you <strong>{fmt(result.totalInterest - prepay.totalInterest)}</strong> in interest
                      and clears the loan <strong>{months - prepay.months} months</strong> earlier.
                    </div>
                  )}
                </section>

                <section className="card">
                  <h2>Outstanding balance</h2>
                  <BalanceChart principal={P} rows={rows} />
                </section>

                <section className="card">
                  <div className="head2">
                    <h2>Amortization schedule</h2>
                    <div className="actions">
                      <div className="seg" role="group" aria-label="Schedule view">
                        {['yearly', 'monthly'].map((v) => (
                          <button key={v} type="button" className={v === view ? 'on' : ''} aria-pressed={v === view} onClick={() => setView(v)}>{v === 'yearly' ? 'Yearly' : 'Monthly'}</button>
                        ))}
                      </div>
                      <button type="button" className="btn" onClick={copySummary}>{copied ? 'Copied ✓' : 'Copy summary'}</button>
                      <button type="button" className="btn" onClick={downloadCsv}>Download CSV</button>
                    </div>
                  </div>
                  <div className="tbl-wrap">
                    <table>
                      <thead>
                        <tr><th>{view === 'yearly' ? 'Year' : 'Month'}</th>{view === 'monthly' && <th>EMI</th>}<th>Principal</th><th>Interest</th><th>Balance</th></tr>
                      </thead>
                      <tbody>
                        {view === 'yearly'
                          ? rows.map((r) => (<tr key={r.year}><td>{r.year}</td><td>{fmt(r.principal)}</td><td>{fmt(r.interest)}</td><td>{fmt(r.balance)}</td></tr>))
                          : monthly.map((r) => (<tr key={r.month}><td>{r.month}</td><td>{fmt(r.emi)}</td><td>{fmt(r.principal)}</td><td>{fmt(r.interest)}</td><td>{fmt(r.balance)}</td></tr>))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            ) : (
              <section className="card empty">Fix the highlighted fields to see your EMI.</section>
            )}
          </div>
        </div>
        {result && (
          <div className="sticky" aria-hidden="true"><span>Monthly EMI</span><strong>{fmt(result.emi)}</strong></div>
        )}
        <p className="note">Figures are estimates for illustration and exclude processing fees, insurance and taxes.</p>
      </div>
    </div>
  );
}
