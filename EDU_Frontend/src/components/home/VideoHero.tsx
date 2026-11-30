import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const VIDEO_URL = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4';
const POSTER_URL = '/home/agent-edu-hero.jpg';

const VideoHero: React.FC = () => {
  const { t } = useTranslation('home');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(() =>
    typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduceMotion = () => {
      if (preference.matches) setPlaying(false);
    };
    preference.addEventListener('change', reduceMotion);
    return () => preference.removeEventListener('change', reduceMotion);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    let cancelled = false;
    if (playing) {
      void video.play().catch(() => {
        if (!cancelled) setPlaying(false);
      });
    } else {
      video.pause();
    }
    return () => { cancelled = true; };
  }, [playing, failed]);

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate flex h-[calc(100svh-160px)] min-h-[640px] w-full overflow-hidden bg-[#fafafa] md:h-[calc(100svh-190px)] lg:min-h-[520px]"
    >
      <img
        src={POSTER_URL}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 w-full object-cover object-center lg:h-full"
      />
      {!failed && (
        <video
          ref={videoRef}
          src={VIDEO_URL}
          poster={POSTER_URL}
          autoPlay={playing}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onError={() => { setFailed(true); setPlaying(false); }}
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 w-full object-cover object-center lg:h-full"
        />
      )}

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] items-end px-6 pb-10 pt-28 sm:px-12 sm:pb-14 md:px-20 lg:px-28 lg:pb-16">
        <div className="max-w-[310px] sm:max-w-[390px]">
          <Link
            to="/projects"
            className="group mb-4 inline-flex items-center gap-2 rounded-sm text-xs font-medium text-primary-600 transition-colors hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4"
          >
            {t('hero.video.eyebrow')}
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
          </Link>
          <h1 id="home-hero-title" className="mb-3 text-[32px] font-semibold leading-[1.1] tracking-normal text-slate-900 sm:text-[42px]">
            Agent EDU Lab
          </h1>
          <p className="mb-3 text-[20px] font-medium leading-[1.4] text-slate-800 sm:text-[24px]">
            {t('hero.video.headline')}
          </p>
          <p className="mb-5 max-w-[340px] text-[13px] leading-relaxed text-slate-500">
            {t('hero.video.description')}
          </p>
          <Link
            to="/study"
            className="group inline-flex min-h-11 items-center gap-3 rounded-full border border-primary-400 px-5 py-2.5 text-[13px] font-medium text-primary-600 transition-colors duration-200 hover:border-primary-600 hover:bg-primary-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4"
          >
            {t('hero.video.cta')}
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
          </Link>
        </div>
      </div>

      {!failed && (
        <button
          type="button"
          onClick={() => setPlaying(value => !value)}
          aria-label={t(playing ? 'hero.video.pause' : 'hero.video.play')}
          title={t(playing ? 'hero.video.pause' : 'hero.video.play')}
          aria-pressed={playing}
          className="absolute bottom-5 right-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-slate-600 backdrop-blur transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      )}
    </section>
  );
};

export default VideoHero;
