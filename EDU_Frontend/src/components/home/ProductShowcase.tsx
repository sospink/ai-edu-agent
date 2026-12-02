import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Code2, Monitor, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HomeReveal from './HomeReveal';
import ProductCapture from './ProductCapture';
import './product-showcase.css';

const LAB_IMAGES = ['/home/showcase/build.png', '/home/showcase/run.png', '/home/showcase/deliver.png'];
const ROLE_IMAGES = ['/home/showcase/run.png', '/home/showcase/teacher.png', '/home/showcase/admin.png'];
const ROLE_IMAGES_EN = ['/home/showcase/run.png', '/home/showcase/teacher-en.png', '/home/showcase/admin-en.png'];
const ROLE_LINKS = ['/study', '/teacher/dashboard', '/admin/dashboard'];
const STEP_ICONS = [Code2, Monitor, PackageCheck];
type Step = { label: string; title: string; description: string; tools: string; result: string };
type Role = { label: string; title: string; description: string; points: string[]; cta: string };

function ChoiceTabs({ labels, active, onChange, name, prefix }: { labels: string[]; active: number; onChange: (index: number) => void; name: string; prefix: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return <div role="tablist" aria-label={name} className="showcase-tabs">
    {labels.map((label, index) => <button key={index} ref={element => { refs.current[index] = element; }} type="button" role="tab" id={`${prefix}-tab-${index}`} aria-selected={index === active} aria-controls={`${prefix}-panel`} tabIndex={active === index ? 0 : -1}
      onClick={() => onChange(index)}
      onKeyDown={event => {
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % labels.length;
        else if (event.key === 'ArrowLeft') next = (index + labels.length - 1) % labels.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = labels.length - 1;
        else return;
        event.preventDefault(); onChange(next); refs.current[next]?.focus();
      }}
      className="showcase-tab">{label}<span aria-hidden="true" className={`showcase-tab-line ${active === index ? 'is-selected' : ''}`} /></button>)}
  </div>;
}

export function LabShowcase() {
  const { t } = useTranslation('home');
  const steps = t('showcase.lab.steps', { returnObjects: true }) as Step[];
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const storyRef = useRef<HTMLDivElement>(null);
  const markers = useRef<(HTMLDivElement | null)[]>([]);
  const previewOpen = useRef(false);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1100px) and (min-height: 760px)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!query.matches || !storyRef.current || previewOpen.current) return;
      const box = storyRef.current.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const focus = window.innerHeight * 0.52;
      const distances = markers.current.map(el => el ? Math.abs(el.getBoundingClientRect().top + el.offsetHeight / 2 - focus) : Infinity);
      setActive(distances.indexOf(Math.min(...distances)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    query.addEventListener('change', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      query.removeEventListener('change', schedule);
    };
  }, []);
  const select = (index: number) => {
    setActive(index);
    if (window.matchMedia('(min-width: 1100px) and (min-height: 760px)').matches) markers.current[index]?.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' });
  };
  return <section id="product-lab" className="product-showcase" aria-labelledby="product-lab-title">
    <HomeReveal><header className="showcase-heading"><p className="showcase-eyebrow">{t('showcase.lab.eyebrow')}</p><h2 id="product-lab-title">{t('showcase.lab.title')}<span>{t('showcase.lab.highlight')}</span></h2><p className="showcase-intro">{t('showcase.lab.description')}</p></header></HomeReveal>
    <div ref={storyRef} className="lab-story">
      <div className="lab-story-copy">
        {steps.map((step, index) => { const Icon = STEP_ICONS[index]; return <div key={index} ref={el => { markers.current[index] = el; }} data-active={index === active} className="lab-story-step">
          <span className="showcase-step-number">0{index + 1}<Icon size={19} aria-hidden="true" /></span><h3>{step.title}</h3><p>{step.description}</p>
          <div className="showcase-tools">{step.tools}</div><div className="showcase-result"><Check size={16} aria-hidden="true" />{step.result}</div>
        </div>; })}
      </div>
      <div className="lab-story-preview">
        <ChoiceTabs labels={steps.map(step => step.label)} active={active} onChange={select} name={t('showcase.lab.stepsLabel')} prefix="lab-preview" />
        <div id="lab-preview-panel" role="tabpanel" aria-labelledby={`lab-preview-tab-${active}`} tabIndex={0}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
              <ProductCapture src={LAB_IMAGES[active]} alt={steps[active].title} label={steps[active].tools} onPreviewChange={open => { previewOpen.current = open; }} />
            </motion.div>
          </AnimatePresence>
          <div className="lab-mobile-copy"><h3>{steps[active].title}</h3><p>{steps[active].description}</p></div>
        </div>
        <Link to="/projects" className="showcase-link">{t('showcase.lab.cta')}<ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </div>
  </section>;
}

export function PortalShowcase() {
  const { t, i18n } = useTranslation('home');
  const roles = t('showcase.portals.roles', { returnObjects: true }) as Role[];
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  return <section id="product-portals" className="product-showcase portal-showcase" aria-labelledby="product-portals-title">
    <HomeReveal><header className="showcase-heading"><p className="showcase-eyebrow">{t('showcase.portals.eyebrow')}</p><h2 id="product-portals-title">{t('showcase.portals.title')}<span>{t('showcase.portals.highlight')}</span></h2><p className="showcase-intro">{t('showcase.portals.description')}</p></header></HomeReveal>
    <ChoiceTabs labels={roles.map(role => role.label)} active={active} onChange={setActive} name={t('showcase.portals.tabsLabel')} prefix="portal-preview" />
    <div role="tabpanel" id="portal-preview-panel" aria-labelledby={`portal-preview-tab-${active}`} tabIndex={0}>
      <AnimatePresence mode="wait" initial={false}><motion.div key={active} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }} className="portal-story">
        <ProductCapture src={(i18n.language.startsWith('en') ? ROLE_IMAGES_EN : ROLE_IMAGES)[active]} originalLanguage={active > 0 && i18n.language.startsWith('en') ? 'en' : 'zh'} alt={roles[active].title} label={`Agent EDU · ${roles[active].label}`} />
        <div className="portal-story-copy"><h3>{roles[active].title}</h3><p>{roles[active].description}</p><ul>{roles[active].points.map((point, index) => <li key={index}><Check size={16} aria-hidden="true" />{point}</li>)}</ul><Link to={ROLE_LINKS[active]} className="showcase-link">{roles[active].cta}<ArrowRight size={17} aria-hidden="true" /></Link></div>
      </motion.div></AnimatePresence>
    </div>
  </section>;
}
