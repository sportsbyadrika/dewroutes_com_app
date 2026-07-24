import { useTranslation } from 'react-i18next';
import { setLanguage, SUPPORTED_LANGUAGES, type SiteLanguage } from './i18n';
import { EnquiryForm } from './components/EnquiryForm';

const APP_URL = '/app';
const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function App() {
  const { t, i18n } = useTranslation();

  return (
    <>
      {/* NAV */}
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#top">
            <span className="logo" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 15c3-6 5-9 8-9 2 0 3 1.5 3 3 0 2.5-3 4-6 4-2 0-3 .8-3 2 0 1.4 1.2 2 3 2 3 0 5-2 7-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            DewRoute
          </a>
          <nav className="nav-links">
            <a href="#features">{t('nav.features')}</a>
            <a href="#how">{t('nav.how')}</a>
            <a href="#industries">{t('nav.industries')}</a>
            <a href="#pricing">{t('nav.pricing')}</a>
          </nav>
          <div className="nav-cta">
            <div className="lang-toggle">
              {SUPPORTED_LANGUAGES.map((lng) => (
                <button
                  key={lng}
                  className={i18n.language === lng ? 'active' : ''}
                  onClick={() => setLanguage(lng as SiteLanguage)}
                >
                  {lng.toUpperCase()}
                </button>
              ))}
            </div>
            <a href={APP_URL} className="btn btn-ghost">{t('nav.signIn')}</a>
            <a href="#enquiry" className="btn btn-primary">{t('nav.requestDemo')}</a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <div id="top" className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">{t('hero.eyebrow')}</span>
            <h1>
              {t('hero.title1')}
              <br />
              <span className="hl">{t('hero.title2')}</span>
            </h1>
            <p className="lead">{t('hero.lead')}</p>
            <div className="hero-cta">
              <a href="#enquiry" className="btn btn-primary">{t('hero.ctaPrimary')} →</a>
              <a href="#pricing" className="btn btn-ghost">{t('hero.ctaSecondary')}</a>
            </div>
            <div className="hero-tags">
              <span><i className="dot" /> {t('hero.tag1')}</span>
              <span><i className="dot" /> {t('hero.tag2')}</span>
              <span><i className="dot" /> {t('hero.tag3')}</span>
            </div>
          </div>
          <div className="panel" aria-hidden="true">
            <div className="panel-top">
              <i className="win-dot" style={{ background: '#ff5f57' }} />
              <i className="win-dot" style={{ background: '#febc2e' }} />
              <i className="win-dot" style={{ background: '#28c840' }} />
              <span className="panel-title">{t('hero.panelTitle')}</span>
            </div>
            <div className="panel-body">
              <div className="kpi-row">
                <div className="kpi"><div className="n teal">128</div><div className="l">{t('hero.stops')}</div></div>
                <div className="kpi"><div className="n green">96%</div><div className="l">{t('hero.delivered')}</div></div>
                <div className="kpi"><div className="n">₹41.2k</div><div className="l">{t('hero.billed')}</div></div>
              </div>
              <div className="route-row"><span className="who"><span className="av">SR</span> Sunrise Hotel · 12 packs</span><span className="pill ok">{t('hero.delivered')}</span></div>
              <div className="route-row"><span className="who"><span className="av">GK</span> Green Kart · 6 curd, 2 ghee</span><span className="pill ok">{t('hero.delivered')}</span></div>
              <div className="route-row"><span className="who"><span className="av">RN</span> Ravi Nair · 3 packs</span><span className="pill wait">En route</span></div>
              <div className="route-row" style={{ marginBottom: 0 }}><span className="who"><span className="av">MB</span> Meena Bhat · 4 packs</span><span className="pill wait">En route</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* TRUST */}
      <div className="trust">
        <div className="wrap">
          <p>{t('trust.title')}</p>
          <div className="trust-logos">
            <span>DairyFresh</span><span>AgriLink</span><span>GroceryGo</span><span>PureWater</span><span>FarmDirect</span>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="features">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t('features.eyebrow')}</span>
            <h2>{t('features.title')}</h2>
            <p>{t('features.lead')}</p>
          </div>
          <div className="grid3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div className="card" key={n}>
                <div className="ic">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M3 6h18M3 12h18M3 18h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                </div>
                <h3>{t(`features.f${n}t`)}</h3>
                <p>{t(`features.f${n}d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t('how.eyebrow')}</span>
            <h2>{t('how.title')}</h2>
          </div>
          <div className="steps">
            {[1, 2, 3, 4].map((n) => (
              <div className="step" key={n}>
                <h3>{t(`how.s${n}t`)}</h3>
                <p>{t(`how.s${n}d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section id="industries" className="industries">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t('industries.eyebrow')}</span>
            <h2>{t('industries.title')}</h2>
            <p>{t('industries.lead')}</p>
          </div>
          <div className="grid4">
            <div className="ind"><div className="emoji">🥛</div><h3>{t('industries.i1t')}</h3><p>{t('industries.i1d')}</p></div>
            <div className="ind"><div className="emoji">🛒</div><h3>{t('industries.i2t')}</h3><p>{t('industries.i2d')}</p></div>
            <div className="ind"><div className="emoji">🌾</div><h3>{t('industries.i3t')}</h3><p>{t('industries.i3d')}</p></div>
            <div className="ind"><div className="emoji">🍱</div><h3>{t('industries.i4t')}</h3><p>{t('industries.i4d')}</p></div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="features">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t('pricing.eyebrow')}</span>
            <h2>{t('pricing.title')}</h2>
            <p>{t('pricing.lead')}</p>
          </div>
          <div className="grid3 price">
            <div className="plan">
              <h3>{t('pricing.starterName')}</h3>
              <div className="price">₹—<small>{t('pricing.perMonth')}</small></div>
              <p className="note">{t('pricing.starterNote')}</p>
              <ul>
                {['s1', 's2', 's3', 's4'].map((k) => (<li key={k}><Check /> {t(`pricing.${k}`)}</li>))}
              </ul>
              <a href="#enquiry" className="btn btn-ghost">{t('pricing.getPricing')}</a>
            </div>
            <div className="plan popular">
              <span className="badge">{t('pricing.popular')}</span>
              <h3>{t('pricing.growthName')}</h3>
              <div className="price">₹—<small>{t('pricing.perMonth')}</small></div>
              <p className="note">{t('pricing.growthNote')}</p>
              <ul>
                {['g1', 'g2', 'g3', 'g4'].map((k) => (<li key={k}><Check /> {t(`pricing.${k}`)}</li>))}
              </ul>
              <a href="#enquiry" className="btn btn-primary">{t('nav.requestDemo')}</a>
            </div>
            <div className="plan">
              <h3>{t('pricing.enterpriseName')}</h3>
              <div className="price">{t('pricing.custom')}</div>
              <p className="note">{t('pricing.enterpriseNote')}</p>
              <ul>
                {['e1', 'e2', 'e3', 'e4'].map((k) => (<li key={k}><Check /> {t(`pricing.${k}`)}</li>))}
              </ul>
              <a href="#enquiry" className="btn btn-ghost">{t('pricing.contactSales')}</a>
            </div>
          </div>
        </div>
      </section>

      {/* ENQUIRY */}
      <section id="enquiry" className="enquiry">
        <div className="wrap enq-grid">
          <div>
            <span className="eyebrow" style={{ color: '#7ee2b8' }}>{t('enquiry.eyebrow')}</span>
            <h2>{t('enquiry.title')}</h2>
            <p className="lead">{t('enquiry.lead')}</p>
            <ul className="enq-points">
              {['p1', 'p2', 'p3'].map((k) => (
                <li key={k}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {t(`enquiry.${k}`)}
                </li>
              ))}
            </ul>
          </div>
          <EnquiryForm />
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <a className="brand" href="#top">
                <span className="logo"><svg viewBox="0 0 24 24" fill="none"><path d="M4 15c3-6 5-9 8-9 2 0 3 1.5 3 3 0 2.5-3 4-6 4-2 0-3 .8-3 2 0 1.4 1.2 2 3 2 3 0 5-2 7-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg></span>
                DewRoute
              </a>
              <p className="desc">{t('footer.desc')}</p>
            </div>
            <div className="foot-col"><h4>{t('footer.product')}</h4><a href="#features">{t('nav.features')}</a><a href="#how">{t('nav.how')}</a><a href="#pricing">{t('nav.pricing')}</a><a href="#industries">{t('nav.industries')}</a></div>
            <div className="foot-col"><h4>{t('footer.company')}</h4><a href="#">{t('footer.about')}</a><a href="#enquiry">{t('footer.contact')}</a><a href="#">{t('footer.blog')}</a><a href="#">{t('footer.careers')}</a></div>
            <div className="foot-col"><h4>{t('footer.legal')}</h4><a href="#">{t('footer.privacy')}</a><a href="#">{t('footer.terms')}</a><a href="#">{t('footer.security')}</a></div>
          </div>
          <div className="foot-bot">
            <span>{t('footer.rights')}</span>
            <span>{t('footer.madeIn')}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
