import { useTranslation } from 'react-i18next';
import { setLanguage, SUPPORTED_LANGUAGES, type SiteLanguage } from './i18n';

/** Batch 0 shell — a minimal hero + language switcher. Full landing lands in Batch 3. */
export function App() {
  const { t, i18n } = useTranslation();

  return (
    <div>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(255,255,255,.9)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div
          className="wrap"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}
        >
          <span className="brand" style={{ fontWeight: 800, fontSize: 20 }}>
            DewRoute
          </span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {SUPPORTED_LANGUAGES.map((lng) => (
              <button
                key={lng}
                className="btn btn-ghost"
                style={{ padding: '6px 14px', fontWeight: i18n.language === lng ? 700 : 500 }}
                onClick={() => setLanguage(lng as SiteLanguage)}
              >
                {lng.toUpperCase()}
              </button>
            ))}
            <a className="btn btn-primary" href="#">
              {t('nav.requestDemo')}
            </a>
          </div>
        </div>
      </header>

      <section style={{ background: 'var(--bg-soft)', padding: '78px 0' }}>
        <div className="wrap">
          <span className="eyebrow">{t('hero.eyebrow')}</span>
          <h1 style={{ fontSize: 'clamp(34px,5vw,55px)', lineHeight: 1.06, marginTop: 12 }}>
            {t('hero.title1')}
            <br />
            <span
              style={{
                background: 'linear-gradient(120deg,var(--brand),var(--accent))',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {t('hero.title2')}
            </span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--ink-soft)', margin: '22px 0 30px', maxWidth: '33em' }}>
            {t('hero.lead')}
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <a className="btn btn-primary" href="#">
              {t('hero.ctaPrimary')} →
            </a>
            <a className="btn btn-ghost" href="#">
              {t('hero.ctaSecondary')}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
