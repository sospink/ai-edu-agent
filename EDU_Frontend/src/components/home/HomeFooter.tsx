import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Code2, GraduationCap, Pause, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HomeReveal from './HomeReveal';

const VIDEO_URL = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260503_104800_bc43ae09-f494-43e3-97d7-2f8c1692cfd7.mp4';
const POSTER_URL = '/home/footer-poster.jpg';
const MARK_URL = '/home/platform-mark.png';

const SHORTCUTS = [
  { to: '/study', label: 'study', icon: GraduationCap },
  { to: '/projects', label: 'projects', icon: Code2 },
  { to: '/ai-square', label: 'square', icon: Sparkles },
  { to: '/docs', label: 'docs', icon: BookOpen },
] as const;

const HomeFooter: React.FC = () => {
  const { t } = useTranslation('home');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(() =>
    typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { if (preference.matches) setPlaying(false); };
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    let cancelled = false;
    // 页脚进入视口后才播放，避免用户还在浏览首屏时并行解码两个视频。
    const observer = new IntersectionObserver(([entry]) => {
      if (playing && entry.isIntersecting) {
        void video.play().catch(() => { if (!cancelled) setPlaying(false); });
      } else {
        video.pause();
      }
    }, { threshold: 0.1 });
    observer.observe(video);
    return () => {
      cancelled = true;
      observer.disconnect();
      video.pause();
    };
  }, [playing, failed]);

  return (
    <footer aria-label={t('homeFooter.label')} className="home-motion relative isolate z-10 overflow-hidden px-4 pb-6 pt-16 sm:px-6 lg:px-12">
      <div className="relative z-10 mx-auto grid max-w-[1150px] gap-4 min-[860px]:grid-cols-[350px_minmax(0,1fr)]">
        <HomeReveal className="relative flex min-h-[340px] min-w-0 flex-col justify-between overflow-hidden rounded-[28px] bg-[#1e4fc0] p-8 text-white shadow-[0_12px_40px_rgba(21,76,189,0.2)]">
          <img src={POSTER_URL} alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
          {!failed && (
            <video
              ref={videoRef}
              src={VIDEO_URL}
              poster={POSTER_URL}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              onError={() => { setFailed(true); setPlaying(false); }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-[#102f80]/30" />
          <div className="relative flex items-center gap-3">
            <img src={MARK_URL} alt="" width={36} height={36} className="h-9 w-9 rounded-xl bg-white p-1" />
            <span className="text-[22px] font-semibold tracking-normal">Agent EDU Lab</span>
          </div>
          <div className="relative mb-7 mt-16">
            <p className="text-[19px] leading-relaxed">
              {t('homeFooter.tagline')}
              <span className="mt-1 block text-white/75">{t('homeFooter.taglineAccent')}</span>
            </p>
          </div>
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-white/90">{t('homeFooter.explore')}</span>
            <div className="flex gap-2">
              {SHORTCUTS.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  aria-label={t(`homeFooter.${label}`)}
                  title={t(`homeFooter.${label}`)}
                  className="home-footer-link flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950/85 text-white shadow-lg transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
          {!failed && (
            <button
              type="button"
              onClick={() => setPlaying(value => !value)}
              aria-label={t(playing ? 'homeFooter.pause' : 'homeFooter.play')}
              title={t(playing ? 'homeFooter.pause' : 'homeFooter.play')}
              aria-pressed={playing}
              className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/30 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {playing ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
            </button>
          )}
        </HomeReveal>

        <HomeReveal delay={0.1} className="relative mt-7 flex min-w-0 flex-col justify-between rounded-[28px] bg-white/60 p-6 shadow-sm backdrop-blur-md sm:p-10 min-[860px]:mt-0">
          <div aria-hidden="true" className="pointer-events-none absolute -top-6 right-7 flex flex-col items-center gap-3 sm:-top-9">
            <div className="flex h-[72px] w-[72px] rotate-[-10deg] items-center justify-center rounded-[22px] bg-[#e7f0ff] shadow-[6px_12px_24px_rgba(30,79,192,0.22)] sm:h-24 sm:w-24">
              <img src={MARK_URL} alt="" width={64} height={64} className="h-12 w-12 rotate-[10deg] object-contain sm:h-16 sm:w-16" />
            </div>
            <span className="hidden text-sm italic text-slate-400 sm:block">{t('homeFooter.corner')}</span>
          </div>
          <nav aria-label={t('homeFooter.navigation')} className="grid grid-cols-2 gap-x-6 gap-y-8 pt-14 sm:gap-x-10 sm:pr-24 sm:pt-2">
            <div>
              <h3 className="mb-5 text-base font-medium text-slate-500">{t('homeFooter.learnTitle')}</h3>
              <ul className="space-y-3.5 text-sm font-semibold text-slate-900">
                {SHORTCUTS.slice(0, 3).map(({ to, label }) => (
                  <li key={to}><Link className="rounded-sm transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 motion-reduce:transition-none" to={to}>{t(`homeFooter.${label}`)}</Link></li>
                ))}
                <li><Link className="rounded-sm hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" to="/ai-square/hub">{t('homeFooter.skills')}</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-5 text-base font-medium text-slate-500">{t('homeFooter.supportTitle')}</h3>
              <ul className="space-y-3.5 text-sm font-semibold text-slate-900">
                <li><Link className="rounded-sm hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" to="/docs">{t('homeFooter.docs')}</Link></li>
                <li><a className="rounded-sm hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" href="#learning-journey">{t('homeFooter.journey')}</a></li>
                <li><Link className="rounded-sm hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" to="/teacher/dashboard">{t('homeFooter.teacher')}</Link></li>
                <li><Link className="rounded-sm hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" to="/admin/login">{t('homeFooter.admin')}</Link></li>
              </ul>
            </div>
          </nav>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <p className="text-xs leading-relaxed text-slate-400">
              © {new Date().getFullYear()} Agent EDU Lab.<br />{t('homeFooter.rights')}
            </p>
            <div className="flex min-w-0 flex-col gap-4">
              <p className="text-sm leading-relaxed text-slate-500">
                {t('homeFooter.ctaLead')}
                <strong className="block text-lg font-semibold text-slate-900">{t('homeFooter.ctaTitle')}</strong>
              </p>
              <Link to="/study" className="inline-flex min-h-11 items-center justify-between gap-5 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4 motion-reduce:transition-none">
                {t('homeFooter.cta')}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </HomeReveal>
      </div>

      <div aria-hidden="true" className="pointer-events-none relative z-0 mx-auto -mt-3 max-w-[1150px] select-none sm:-mt-9">
        <svg viewBox="0 0 1200 205" className="block h-auto w-full" focusable="false">
          <text x="600" y="167" textAnchor="middle" textLength="1160" lengthAdjust="spacingAndGlyphs" fontSize="170" fontWeight="700" fill="rgba(15,23,42,0.045)">Agent EDU Lab</text>
        </svg>
      </div>
    </footer>
  );
};

export default HomeFooter;
