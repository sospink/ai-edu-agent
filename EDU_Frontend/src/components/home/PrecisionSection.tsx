import React from 'react';
import { useTranslation } from 'react-i18next';
import HomeReveal from './HomeReveal';
import { motion, useReducedMotion } from 'framer-motion';

const LOGO_ICON = '/home/platform-mark.png';
const BACKGROUND = '/home/learning-journey.webp';
const LINE_GRADIENT =
  'linear-gradient(to bottom, #fe881b 0%, #ac24ff 25%, #f79fff 50%, #ffd600 66%, #fe881b 84%, transparent 100%)';
const STAGE_IDS = ['learn', 'build', 'verify', 'deliver'] as const;

const PrecisionSection: React.FC = () => {
  const { t } = useTranslation('home');
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="learning-journey"
      aria-labelledby="learning-journey-title"
      className="relative isolate w-full overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <motion.img
        src={BACKGROUND}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reducedMotion ? 0 : 1.1 }}
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-bottom mix-blend-multiply"
      />
      <HomeReveal><header className="mx-auto flex max-w-5xl flex-col items-center gap-7 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700">
          <img src={LOGO_ICON} alt="" width={20} height={20} className="h-5 w-5 shrink-0 object-contain" />
          {t('journey.badge')}
        </div>
        <div className="space-y-5">
          <h2 id="learning-journey-title" className="text-[28px] font-medium leading-[1.2] tracking-normal text-slate-900 sm:text-[36px] lg:text-[48px]">
            <span className="block">{t('journey.title')}</span>
            <span className="block bg-clip-text pb-1 text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #2ba7ff, #ca45ff 50%, #fe881b)' }}>
              {t('journey.highlight')}
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-[15px] leading-relaxed text-slate-500 sm:text-base">
            {t('journey.description')}
          </p>
        </div>
      </header></HomeReveal>

      <ol className="relative mx-auto mt-12 hidden h-[340px] w-full max-w-7xl sm:block lg:mt-14 lg:h-[400px]">
        {STAGE_IDS.map((id, index) => (
          <motion.li
            key={id}
            className="absolute w-[24%] text-slate-800"
            style={{ left: `${index * 25}%`, bottom: `${index * 28 + 20}px` }}
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reducedMotion ? 0 : 0.6, delay: reducedMotion ? 0 : index * 0.09 }}
          >
            <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/90 px-3 py-3 text-base font-medium lg:px-5 lg:text-lg">
              <img src={LOGO_ICON} alt="" width={18} height={18} className="h-[18px] w-[18px] shrink-0 object-contain" />
              <h3>{t(`journey.stages.${id}.label`)}</h3>
            </div>
            <div className="relative mt-2 min-h-[172px] pl-8 pr-2 lg:pl-12">
              <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-px lg:left-7" style={{ backgroundImage: LINE_GRADIENT }} />
              <ul className="flex min-h-[172px] flex-col justify-between py-1 text-[13px] leading-snug text-slate-600 lg:text-base">
                {[0, 1, 2, 3].map(item => (
                  <li key={item} className="py-2">{t(`journey.stages.${id}.items.${item}`)}</li>
                ))}
              </ul>
            </div>
          </motion.li>
        ))}
      </ol>

      <ol className="mx-auto mt-10 flex w-full max-w-sm flex-col gap-3 sm:hidden">
        {STAGE_IDS.map((id, index) => {
          const isRight = index % 2 !== 0;
          return (
            <motion.li key={id}
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: reducedMotion ? 0 : 0.5 }}
              className={`flex flex-col ${isRight ? 'items-end text-right' : 'items-start text-left'}`}>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 text-[15px] font-medium text-slate-800">
                <img src={LOGO_ICON} alt="" width={18} height={18} className="h-[18px] w-[18px] shrink-0 object-contain" />
                <h3>{t(`journey.stages.${id}.label`)}</h3>
              </div>
              <div className={`relative mt-1 ${isRight ? 'mr-6 pr-6' : 'ml-6 pl-6'}`}>
                <div aria-hidden="true" className={`absolute inset-y-0 w-px ${isRight ? 'right-0' : 'left-0'}`} style={{ backgroundImage: LINE_GRADIENT }} />
                <ul className="py-2 text-sm leading-relaxed text-slate-600">
                  {[0, 1, 2, 3].map(item => (
                    <li key={item} className="py-2">{t(`journey.stages.${id}.items.${item}`)}</li>
                  ))}
                </ul>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
};

export default PrecisionSection;
