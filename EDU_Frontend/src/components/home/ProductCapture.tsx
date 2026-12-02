import React, { useEffect, useRef, useState } from 'react';
import { Expand, ImageOff, RotateCw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageDialog } from '@/components/common/PageDialog';

interface ProductCaptureProps {
  src: string;
  alt: string;
  label: string;
  originalLanguage?: 'zh' | 'en';
  onPreviewChange?: (open: boolean) => void;
}

export default function ProductCapture({ src, alt, label, originalLanguage = 'zh', onPreviewChange }: ProductCaptureProps) {
  const { t, i18n } = useTranslation('home');
  const [open, setOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const changeOpen = (value: boolean) => { onPreviewChange?.(value); setOpen(value); };
  useEffect(() => { setStatus('loading'); setAttempt(0); }, [src]);
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 0);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onPreviewChange?.(false); setOpen(false); }
      if (event.key === 'Tab') { event.preventDefault(); closeRef.current?.focus({ preventScroll: true }); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <figure className="showcase-capture">
        <div className="showcase-capture-bar">
          <span className="flex min-w-0 items-center gap-2"><img src="/home/platform-mark.png" alt="" className="h-4 w-4" /><span className="truncate">{label}</span></span>
          <button ref={triggerRef} type="button" disabled={status !== 'ready'} onClick={() => changeOpen(true)} aria-label={t('showcase.enlarge')} title={t('showcase.enlarge')} className="showcase-icon-button">
            <Expand size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="showcase-capture-media" aria-busy={status === 'loading'}>
          {status === 'loading' && <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-sm text-slate-500" role="status">{t('showcase.loading')}</div>}
          {status !== 'error' && <img key={`${src}-${attempt}`} src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setStatus('ready')} onError={() => setStatus('error')} className={`h-full w-full object-contain transition-opacity duration-300 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`} />}
          {status === 'error' && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm text-slate-500" role="status">
            <ImageOff size={24} aria-hidden="true" /><p>{t('showcase.unavailable')}</p>
            <button type="button" className="flex items-center gap-2 rounded-md px-3 py-2 text-primary-600 focus-visible:ring-2" onClick={() => { setStatus('loading'); setAttempt(value => value + 1); }}><RotateCw size={15} />{t('showcase.retry')}</button>
          </div>}
        </div>
        <figcaption className="showcase-capture-caption"><span>{t('showcase.capture')}</span>{i18n.language.startsWith('en') && originalLanguage === 'zh' && <span>{t('showcase.sourceLanguage')}</span>}</figcaption>
      </figure>
      <PageDialog isOpen={open} onClose={() => changeOpen(false)} panelClassName="max-w-[1440px]">
        <div role="dialog" aria-modal="true" aria-label={`${t('showcase.keyboard')}: ${label}`}>
          <div className="flex items-center justify-between gap-4 px-5 py-3"><span className="text-sm font-medium">{label}</span><button ref={closeRef} type="button" aria-label={t('showcase.close')} className="showcase-icon-button" onClick={() => changeOpen(false)}><X size={20} /></button></div>
          <img src={src} alt={alt} className="max-h-[calc(100svh-150px)] w-full object-contain" />
        </div>
      </PageDialog>
    </>
  );
}
