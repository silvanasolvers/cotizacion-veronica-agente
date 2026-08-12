import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, Check, CircleDollarSign, Cpu, Database, Network, Plus, Server, Sparkles, Users, X } from 'lucide-react';
import './styles.css';

gsap.registerPlugin(ScrollTrigger);

const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const EXPIRES_AT = new Date('2026-09-12T23:59:59-05:00').getTime();
const BASE_EXCLUSIVE = 6_915_000;
const BASE_NORMAL = 13_863_000;
const BUNDLE = 18_500_000;
const SKILL_PRICE = 1_450_000;
const SKILL_NORMAL = 1_800_000;
const AgentSystem = React.lazy(() => import('./AgentSystem.jsx'));

const skills = [
  { id: 'marketing', name: 'Marketing Ops', code: 'SK-01', desc: 'Opera redes, automatiza gestión y consolida reportes por lenguaje natural.', icon: Sparkles },
  { id: 'leads', name: 'Leads Ops', code: 'SK-02', desc: 'Califica oportunidades con criterios entrenados y las mueve hacia conversión.', icon: Users, recommended: true },
  { id: 'mission', name: 'Mission Control', code: 'SK-03', desc: 'Integra tareas, CRM, calendarios, datos propios y actividad del agente.', icon: Network },
  { id: 'finance', name: 'Finance Ops', code: 'SK-04', desc: 'Mantiene facturas, conciliación y reportes financieros operativos al día.', icon: CircleDollarSign },
  { id: 'collections', name: 'Collections Ops', code: 'SK-05', desc: 'Recuerda, negocia y recupera cartera con estrategia, contexto y tacto.', icon: Database },
];

const plans = [
  { id: 'none', name: 'Sin gestión', price: 0, desc: '$480.000 por sesión cuando se requiera.' },
  { id: 'basic', name: 'Básica', price: 855_000, desc: 'Soporte funcional: respuesta ≤24 h y resolución ≤30 h.' },
  { id: 'premium', name: 'Premium', price: 2_300_000, desc: 'Respuesta ≤18 h, actualizaciones, tokens, integraciones y 4 h de formación.' },
  { id: 'partner', name: 'Asociado Solvers', price: 5_000_000, desc: 'Respuesta ≤12 h, 4 skills/mes, 8 h de formación y desarrollo a medida.' },
];

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const distance = Math.max(0, EXPIRES_AT - now);
  return {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1000) % 60),
  };
}

function Countdown() {
  const value = useCountdown();
  return <div className="countdown" aria-label="Tiempo restante de la propuesta">
    {Object.entries(value).map(([label, amount]) => <div key={label}><strong>{String(amount).padStart(2, '0')}</strong><span>{label}</span></div>)}
  </div>;
}

function App() {
  const root = useRef();
  const [selected, setSelected] = useState(['leads']);
  const [scope, setScope] = useState('agent');
  const [planId, setPlanId] = useState('premium');
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let frame;
    const raf = (time) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
    frame = requestAnimationFrame(raf);
    const context = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((item) => gsap.fromTo(item, { y: 42, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 86%' } }));
    }, root);
    return () => { cancelAnimationFrame(frame); lenis.destroy(); context.revert(); };
  }, []);

  const activePlan = plans.find((plan) => plan.id === planId);
  const combined = scope === 'bundle';
  const monthly = Math.round(activePlan.price * (combined ? 1.25 : 1));
  const development = combined ? BUNDLE : BASE_EXCLUSIVE;
  const skillTotal = selected.length * SKILL_PRICE;
  const oneTime = development + skillTotal;
  const normalReference = (combined ? BASE_NORMAL + 15_361_000 : BASE_NORMAL) + selected.length * SKILL_NORMAL;
  const saving = normalReference - oneTime;
  const installments = useMemo(() => [oneTime * 0.5, oneTime * 0.3, oneTime * 0.2], [oneTime]);
  const toggleSkill = (id) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return <main ref={root}>
    <header className="nav shell">
      <a className="brand" href="#top" aria-label="Solvers, inicio"><span className="brand-symbol">S/</span><span><b>SOLVERS</b><small>PROPUESTA // VR-01</small></span></a>
      <a className="nav-action" href="#configurar">Configurar sistema <ArrowDownRight size={15} /></a>
    </header>

    <section className="hero shell" id="top">
      <div className="hero-copy" data-reveal>
        <div className="eyebrow"><span className="live-dot" /> PROPUESTA PARA VERÓNICA RESTREPO</div>
        <h1>Una inteligencia propia para operar la metodología <span>fractional.</span></h1>
        <p>Cuando clientes, tareas y datos viven en herramientas separadas, crecer exige coordinarlo todo a mano. Este agente convierte esa fragmentación en una operación entrenada, conectada y de tu propiedad.</p>
        <div className="hero-price"><div><span>VALOR NORMAL</span><del>{COP.format(BASE_NORMAL)}</del></div><div><span>EXCLUSIVO VERÓNICA</span><strong>{COP.format(BASE_EXCLUSIVE)}</strong></div></div>
      </div>
      <div className="hero-system" aria-label="Visualización del sistema multiagente">
        <Suspense fallback={<div className="canvas-fallback">CARGANDO SISTEMA</div>}><AgentSystem activeCount={selected.length} /></Suspense>
        <div className="system-badge"><Cpu size={16} /><span>AGENTES ACTIVOS</span><strong>{String(selected.length + 1).padStart(2, '0')}</strong></div>
      </div>
    </section>

    <section className="proof-strip"><div className="shell proof-grid">
      <div><Server /><span>INFRAESTRUCTURA</span><strong>100% PROPIA</strong></div>
      <div><Cpu /><span>MODELOS</span><strong>FRONTIER</strong></div>
      <div><Network /><span>ORQUESTACIÓN</span><strong>MULTIAGENTE</strong></div>
      <div><Database /><span>CONEXIONES</span><strong>DATOS PROPIOS</strong></div>
    </div></section>

    <section className="section shell" data-reveal>
      <div className="section-heading"><div><span className="index">01 / CAPACIDAD</span><h2>No suma otra herramienta.<br />Coordina las que ya existen.</h2></div><p>Código, visión, razonamiento y tareas agénticas viven bajo una misma capa. Los perfiles separan responsabilidades; las skills convierten conocimiento operativo en acciones repetibles.</p></div>
      <div className="capability-grid">
        {['Modelos frontier para código, visión y razonamiento', 'Tools generales para investigar, producir y operar', 'Equipos multiagente con funciones y perfiles independientes', 'Creación de skills y conexión segura a plataformas de datos'].map((text, i) => <div className="capability" key={text}><span>0{i + 1}</span><p>{text}</p></div>)}
      </div>
    </section>

    <section className="config-section" id="configurar">
      <div className="shell" data-reveal>
        <div className="section-heading"><div><span className="index">02 / CONFIGURADOR</span><h2>Diseña la operación<br />que necesitas hoy.</h2></div><p>Selecciona alcance, skills y nivel de acompañamiento. El sistema calcula inversión, ahorro y pagos sin mezclar costos externos.</p></div>
        <div className="config-layout">
          <div className="controls">
            <div className="control-block">
              <div className="control-title"><span>PASO 01</span><h3>Alcance del desarrollo</h3></div>
              <div className="segmented">
                <button className={scope === 'agent' ? 'active' : ''} onClick={() => setScope('agent')}><span>Solo Fase 1</span><strong>{COP.format(BASE_EXCLUSIVE)}</strong></button>
                <button className={scope === 'bundle' ? 'active' : ''} onClick={() => setScope('bundle')}><span>Fase 1 + Fase 2</span><strong>{COP.format(BUNDLE)}</strong><em>MEJOR VALOR</em></button>
              </div>
            </div>

            <div className="control-block">
              <div className="control-title"><span>PASO 02</span><h3>Skills de lanzamiento</h3><small>{selected.length} seleccionadas</small></div>
              <div className="skills-list">
                {skills.map((skill) => { const Icon = skill.icon; const active = selected.includes(skill.id); return <motion.button layout className={`skill ${active ? 'active' : ''}`} onClick={() => toggleSkill(skill.id)} key={skill.id} aria-pressed={active}>
                  <div className="skill-icon"><Icon size={18} /></div><div><span>{skill.code} {skill.recommended && <em>RECOMENDADA</em>}</span><h4>{skill.name}</h4><p>{skill.desc}</p></div><div className="skill-price"><del>{COP.format(SKILL_NORMAL)}</del><strong>{COP.format(SKILL_PRICE)}</strong></div><div className="skill-toggle">{active ? <Check size={15} /> : <Plus size={15} />}</div>
                </motion.button>; })}
                <div className="custom-skill"><div><span>SK-XX</span><h4>Skill a la medida</h4><p>Diseñada alrededor de un proceso propio.</p></div><strong>SEGÚN ALCANCE</strong></div>
              </div>
            </div>

            <div className="control-block">
              <div className="control-title"><span>PASO 03</span><h3>Gestión mensual opcional</h3></div>
              <div className="plan-list">
                {plans.map((plan) => <button key={plan.id} className={planId === plan.id ? 'active' : ''} onClick={() => setPlanId(plan.id)}><div><span>{plan.name}</span><p>{plan.desc}</p></div><strong>{plan.price ? `${COP.format(Math.round(plan.price * (combined ? 1.25 : 1)))}/mes` : '$0/mes'}</strong></button>)}
              </div>
            </div>
          </div>

          <aside className="summary">
            <div className="summary-head"><span>CONFIGURACIÓN VR-01</span><span className="status"><i /> ACTIVA</span></div>
            <div className="summary-main"><span>INVERSIÓN ÚNICA</span><AnimatePresence mode="wait"><motion.strong key={oneTime} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{COP.format(oneTime)}</motion.strong></AnimatePresence><p>Desarrollo {combined ? 'de las dos fases' : 'del agente'} + {selected.length} skill{selected.length === 1 ? '' : 's'}.</p></div>
            <div className="saving"><span>AHORRO SOBRE REFERENCIA</span><strong>{COP.format(saving)}</strong></div>
            <div className="summary-rows"><div><span>Desarrollo</span><strong>{COP.format(development)}</strong></div><div><span>Skills</span><strong>{COP.format(skillTotal)}</strong></div><div><span>Gestión opcional</span><strong>{monthly ? `${COP.format(monthly)}/mes` : 'Por sesión'}</strong></div></div>
            <div className="payments"><span>PAGOS DEL DESARROLLO</span>{['Inicio 50%', 'Semana 2 · 30%', `Cierre ${combined ? 'semana 6' : 'semana 4'} · 20%`].map((label, i) => <div key={label}><span>{label}</span><strong>{COP.format(installments[i])}</strong></div>)}</div>
            <button className="primary" onClick={() => setSummaryOpen(true)}>Revisar configuración <ArrowDownRight size={17} /></button>
          </aside>
        </div>
      </div>
    </section>

    <section className="external shell" data-reveal>
      <div className="section-heading"><div><span className="index">03 / PROPIEDAD</span><h2>La infraestructura queda<br />a nombre de Verónica.</h2></div><p>El servidor y el consumo de modelos no son mensualidad de Solvers. Son costos externos transparentes, cubiertos directamente por la operación.</p></div>
      <div className="external-grid"><div><Server /><span>SERVIDOR PROPIO</span><strong>≈ {COP.format(600_000)} / año</strong><p>Infraestructura provisionada para quedar bajo propiedad de Verónica.</p></div><div><Cpu /><span>MODELOS + HERRAMIENTAS</span><strong>≈ $200.000–$500.000 / mes</strong><p>Requiere tarjeta con saldo. El consumo real depende del uso.</p></div><div><Users /><span>ENTREGA</span><strong>{combined ? '6 SEMANAS' : '4 SEMANAS'}</strong><p>Desde que requerimientos, accesos e información estén completos.</p></div></div>
    </section>

    <section className="validity">
      <div className="shell validity-grid"><div><span>CONDICIÓN EXCLUSIVA</span><h2>El precio tiene una ventana.<br />La infraestructura queda.</h2><p>Propuesta válida hasta el 12 de septiembre de 2026.</p></div><Countdown /></div>
    </section>

    <footer className="shell"><div className="brand"><span className="brand-symbol">S/</span><span><b>SOLVERS</b><small>INFRAESTRUCTURA INTELIGENTE</small></span></div><p>Verónica Restrepo · Propuesta confidencial · 2026</p></footer>

    <AnimatePresence>{summaryOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSummaryOpen(false)}><motion.div className="modal" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSummaryOpen(false)} aria-label="Cerrar"><X /></button><span>CONFIGURACIÓN LISTA</span><h2>{combined ? 'Agente + plataforma' : 'Infraestructura inteligente propia'}</h2><strong>{COP.format(oneTime)}</strong><p>{selected.length} skills de lanzamiento · {activePlan.name} · Entrega en {combined ? 6 : 4} semanas.</p><div className="modal-note">Esta vista es una simulación comercial. La aceptación formal se documenta con alcance y contrato definitivos.</div></motion.div></motion.div>}</AnimatePresence>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
