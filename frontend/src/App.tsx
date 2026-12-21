import { useState, type FormEvent, type ReactNode } from 'react';
import { Activity, Apple, Baby, BarChart3, CheckCircle2, ChevronLeft, ClipboardList, HeartPulse, House, LayoutDashboard, LoaderCircle, Menu, RotateCcw, Settings, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import { predict } from './services/api';

type Result = { risk: string; probabilities: Record<string, number> | null };
const riskNames: Record<string, string> = { '0': 'Low', '1': 'Moderate', '2': 'High' };
const nav = [
  { name: 'Overview', icon: LayoutDashboard }, { name: 'Risk Assessment', icon: Baby },
  { name: 'Assessment History', icon: ClipboardList }, { name: 'Analytics & Insights', icon: BarChart3 },
  { name: 'Model Monitoring', icon: Activity }, { name: 'Settings', icon: Settings },
];

function SelectField({ label, name, values, required = true }: { label: string; name: string; values: string[]; required?: boolean }) {
  return <label className="field"><span>{label}{required && <em> *</em>}</span><select name={name} required={required}>{values.map(v => <option key={v}>{v}</option>)}</select></label>;
}
function NumberField({ label, name, min, step = 1, hint }: { label: string; name: string; min?: number; step?: number; hint?: string }) {
  return <label className="field"><span>{label} *</span><input name={name} type="number" min={min} step={step} required aria-describedby={hint ? `${name}-hint` : undefined}/>{hint && <small id={`${name}-hint`}>{hint}</small>}</label>;
}
function Section({ icon: Icon, title, description, children }: { icon: typeof Baby; title: string; description: string; children: ReactNode }) {
  return <section className="form-section"><div className="section-heading"><span className="section-icon"><Icon size={18}/></span><div><h3>{title}</h3><p>{description}</p></div></div><div className="field-grid">{children}</div></section>;
}

export default function App() {
  const [page, setPage] = useState('Risk Assessment'); const [collapsed, setCollapsed] = useState(false);
  const [busy, setBusy] = useState(false); const [result, setResult] = useState<Result | null>(null); const [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; if (!form.reportValidity()) return;
    setBusy(true); setError(''); setResult(null); const f = new FormData(form); const yes = (key: string) => f.get(key) === 'Yes';
    try { setResult(await predict({ birth_order: Number(f.get('birth_order')), weight_for_age: Number(f.get('weight_for_age')), parental_education: f.get('parental_education'), frequency_of_meals: Number(f.get('frequency_of_meals')), dietary_diversity: Number(f.get('dietary_diversity')), access_to_healthcare: yes('access_to_healthcare'), clean_water: yes('clean_water'), sanitation_facilities: yes('sanitation_facilities'), availability_of_food: yes('availability_of_food'), seasonal_variations: yes('seasonal_variations'), market_access: yes('market_access'), location: f.get('location') as string })); }
    catch (x) { setError(x instanceof Error ? x.message : 'Unable to complete assessment. Check the API connection and try again.'); }
    finally { setBusy(false); }
  }
  const title = page;
  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <aside className="sidebar"><div className="brand"><span className="brand-mark"><HeartPulse size={21}/></span><span className="brand-name">Nourish<span>Care</span><small>CHILD HEALTH PLATFORM</small></span><button className="collapse" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar"><ChevronLeft size={17}/></button></div>
      <div className="nav-label">WORKSPACE</div><nav>{nav.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => setPage(name)} title={collapsed ? name : undefined}><Icon size={18}/><span>{name}</span>{name === 'Risk Assessment' && <i/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={17}/><span>Private & secure<small>Assessment data stays in session</small></span></div><div className="version">NOURISHCARE · SCREENING</div></div>
    </aside>
    <div className="main-area"><header className="topbar"><button className="mobile-menu" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle navigation"><Menu size={20}/></button><div><div className="crumb">Workspace <b>/</b> {title}</div><h1>{title}</h1></div><div className="top-status"><span className="status-dot"/> Screening support</div></header>
      <main className="content">{page === 'Risk Assessment' ? <><div className="intro"><div><h2>Child nutrition risk screening</h2><p>Enter the child and household details to generate a model based screening result.</p></div><span className="intro-tag"><Sparkles size={15}/> Decision support</span></div>
        <div className="notice"><Stethoscope size={18}/><p><b>For trained health workers</b><br/>This tool supports screening and does not replace clinical assessment or diagnosis.</p></div>
        <form className="assessment-card" onSubmit={submit}><div className="card-top"><div><h2>Assessment details</h2><p>Fields marked <em>*</em> are required. Enter information as recorded during the assessment.</p></div><span className="step-pill">01 <span>/</span> Child profile</span></div>
          <Section icon={Baby} title="Child and household profile" description="Basic details to identify the child’s household context."><NumberField label="Birth order" name="birth_order" min={1} hint="Position among siblings (starting at 1)."/><NumberField label="Weight-for-age" name="weight_for_age" step={0.1} hint="Use the value recorded by your health team."/><SelectField label="Parental education" name="parental_education" values={['Primary','Secondary','Tertiary']}/><SelectField label="Community location" name="location" values={['Homa Bay','Kakamega','Kisumu','Migori','Narok','Siaya']}/></Section>
          <Section icon={Apple} title="Nutrition and dietary information" description="Reported meal frequency and dietary diversity."><NumberField label="Meals per day" name="frequency_of_meals" min={1}/><NumberField label="Dietary diversity score" name="dietary_diversity" min={0} hint="Enter the score used by your assessment protocol."/></Section>
          <Section icon={House} title="Household and community conditions" description="Availability of essential resources and services."><SelectField label="Access to healthcare" name="access_to_healthcare" values={['Yes','No']}/><SelectField label="Access to clean water" name="clean_water" values={['Yes','No']}/><SelectField label="Sanitation facilities available" name="sanitation_facilities" values={['Yes','No']}/><SelectField label="Food availability" name="availability_of_food" values={['Yes','No']}/><SelectField label="Seasonal variation affects food access" name="seasonal_variations" values={['Yes','No']}/><SelectField label="Market access" name="market_access" values={['Yes','No']}/></Section>
          {error && <div className="error-box" role="alert">{error}</div>}
          <div className="form-actions"><button type="reset" className="reset-button" onClick={() => {setResult(null);setError('')}}><RotateCcw size={16}/> Reset form</button><button className="submit-button" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17}/> Assessing…</> : <><HeartPulse size={17}/> Generate screening result</>}</button></div>
        </form>
        {result && <section className="result-card" aria-live="polite"><div className="result-head"><span className="result-icon"><CheckCircle2 size={20}/></span><div><small>SCREENING RESULT</small><h2>{riskNames[result.risk] ?? `Class ${result.risk}`} risk</h2></div></div><p className="result-copy">The model assigned this assessment to the <b>{riskNames[result.risk]?.toLowerCase() ?? 'reported'} risk</b> category.</p>{result.probabilities && <div className="confidence"><div><span>Model score for this category</span><b>{((result.probabilities[result.risk] ?? 0) * 100).toFixed(1)}%</b></div><div className="meter"><i style={{width:`${Math.max(0,Math.min(100,(result.probabilities[result.risk]??0)*100))}%`}}/></div><small>This is model confidence, not the probability that a child has a clinical condition.</small></div>}<div className="next-step"><HeartPulse size={17}/><p><b>Recommended next step</b><br/>Review findings and follow your local nutrition screening and referral protocol with a qualified health professional.</p></div></section>}
      </> : <section className="empty-page"><span><ClipboardList size={24}/></span><h2>{page}</h2><p>This section has no connected backend data yet. Complete an assessment to use the available screening service.</p><button className="submit-button" onClick={() => setPage('Risk Assessment')}>Go to risk assessment</button></section>}</main>
      <footer className="app-footer">NourishCare <span>·</span> Machine learning screening support <span className="footer-right">Use with professional assessment</span></footer>
    </div>
  </div>;
}
