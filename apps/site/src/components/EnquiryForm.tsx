import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

type Status = 'idle' | 'sending' | 'done' | 'error';

export function EnquiryForm() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>('idle');
  const [notRobot, setNotRobot] = useState(false);
  const [form, setForm] = useState({
    name: '',
    business: '',
    mobile: '',
    email: '',
    industry: '',
    enquiryType: 'both',
    city: '',
    size: '',
    message: '',
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    try {
      await axios.post('/api/public/leads', {
        name: form.name,
        businessName: form.business,
        mobile: form.mobile,
        email: form.email || undefined,
        industry: form.industry,
        city: form.city || undefined,
        size: form.size || undefined,
        enquiryType: form.enquiryType,
        message: form.message || undefined,
        // In production a Cloudflare Turnstile token would go here.
        captchaToken: notRobot ? 'checkbox-ok' : '',
      });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  const industries = ['dairy', 'grocery', 'agriculture', 'food', 'water', 'other'];

  return (
    <div className="form-card">
      <h3>{t('enquiry.formTitle')}</h3>
      <p className="sub">{t('enquiry.formSub')}</p>
      {status === 'done' ? (
        <div className="ok-msg">✅ {t('enquiry.success')}</div>
      ) : (
        <form onSubmit={submit} noValidate>
          {status === 'error' && <div className="err-msg">{t('enquiry.error')}</div>}
          <div className="frow">
            <div className="field">
              <label>{t('enquiry.fullName')} <span className="req">*</span></label>
              <input type="text" required value={form.name} onChange={set('name')} />
            </div>
            <div className="field">
              <label>{t('enquiry.businessName')} <span className="req">*</span></label>
              <input type="text" required value={form.business} onChange={set('business')} />
            </div>
          </div>
          <div className="frow">
            <div className="field">
              <label>{t('enquiry.mobile')} <span className="req">*</span></label>
              <input type="tel" required placeholder="+91 " value={form.mobile} onChange={set('mobile')} />
            </div>
            <div className="field">
              <label>{t('enquiry.email')}</label>
              <input type="email" value={form.email} onChange={set('email')} />
            </div>
          </div>
          <div className="frow">
            <div className="field">
              <label>{t('enquiry.industry')} <span className="req">*</span></label>
              <select required value={form.industry} onChange={set('industry')}>
                <option value="" disabled>{t('enquiry.select')}</option>
                {industries.map((i) => (
                  <option key={i} value={t(`industriesList.${i}`)}>{t(`industriesList.${i}`)}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{t('enquiry.enquiryType')}</label>
              <select value={form.enquiryType} onChange={set('enquiryType')}>
                <option value="both">{t('enquiry.typeBoth')}</option>
                <option value="demo">{t('enquiry.typeDemo')}</option>
                <option value="pricing">{t('enquiry.typePricing')}</option>
              </select>
            </div>
          </div>
          <div className="frow">
            <div className="field">
              <label>{t('enquiry.city')}</label>
              <input type="text" value={form.city} onChange={set('city')} />
            </div>
            <div className="field">
              <label>{t('enquiry.size')}</label>
              <input type="text" placeholder="e.g. 200 / 4" value={form.size} onChange={set('size')} />
            </div>
          </div>
          <div className="field full">
            <label>{t('enquiry.message')}</label>
            <textarea placeholder={t('enquiry.messagePlaceholder')} value={form.message} onChange={set('message')} />
          </div>
          <div className="field full">
            <div className="captcha">
              <input type="checkbox" id="cap" required checked={notRobot} onChange={(e) => setNotRobot(e.target.checked)} />
              <label htmlFor="cap" style={{ margin: 0, fontWeight: 500, color: 'var(--ink)' }}>
                {t('enquiry.notRobot')}
              </label>
              <span className="mark">Protected by<br /><strong>Turnstile</strong></span>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={status === 'sending'}>
            {status === 'sending' ? t('enquiry.sending') : `${t('enquiry.submit')} →`}
          </button>
          <p className="form-note">{t('enquiry.consent')}</p>
        </form>
      )}
    </div>
  );
}
