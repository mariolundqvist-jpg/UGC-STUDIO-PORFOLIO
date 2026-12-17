"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  LANGS,
  PLAN_PRICES,
  dictionaries,
  detectLang,
  type Lang,
  type PlanId,
} from "../i18n";

type Role = "brand" | "creator";
type Billing = "monthly" | "yearly";

function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>("sv");
  const [role, setRole] = useState<Role>("brand");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);

  useEffect(() => {
    const initial = detectLang();
    setLang(initial);
    document.documentElement.lang = initial;
  }, []);

  function changeLang(next: Lang) {
    setLang(next);
    localStorage.setItem("ugc-studio-lang", next);
    document.documentElement.lang = next;
  }

  const t = dictionaries[lang];

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const payload = {
      role,
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      company: String(data.get("company") ?? "").trim(),
      market: String(data.get("market") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      plan: selectedPlan ?? undefined,
      billing,
    };
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error("save_failed");
      }
      setSubmitted(true);
      event.currentTarget.reset();
    } catch {
      setFormError(t.formError);
    } finally {
      setSubmitting(false);
    }
  }

  function choosePlan(plan: PlanId) {
    setSelectedPlan(plan);
    setRole("brand");
    setSubmitted(false);
    document.getElementById("anslut")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <header className="site-header">
        <div className="container inner">
          <a className="logo" href="#top" aria-label="UGC Studio">
            <span className="logo-mark">U</span>
            UGC Studio
          </a>
          <nav className="nav-links" aria-label={t.navAria}>
            <a href="#hur">{t.navHow}</a>
            <a href="#coach">{t.navCoach}</a>
            <a href="#for-vem">{t.navAudience}</a>
            <a href="#priser">{t.navPricing}</a>
            <a href="#faq">{t.navFaq}</a>
          </nav>
          <div className="header-actions">
            <div className="lang-switch" role="group" aria-label="Language">
              {LANGS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`lang-btn ${lang === item.code ? "active" : ""}`}
                  onClick={() => changeLang(item.code)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <a className="btn btn-ghost" href="/creator">
              {t.navPortfolio}
            </a>
            <a className="btn btn-primary" href="#anslut">
              {t.navCta}
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container">
            <div className="hero-copy">
              <p className="eyebrow rise">{t.heroEyebrow}</p>
              <h1 className="rise rise-delay-1">
                {t.heroTitleBefore}
                <em>{t.heroTitleEm}</em>
                {t.heroTitleAfter}
              </h1>
              <p className="rise rise-delay-2">{t.heroLead}</p>
              <div className="hero-actions rise rise-delay-3">
                <a className="btn btn-mint" href="#anslut">
                  {t.ctaBrand}
                </a>
                <a
                  className="btn btn-ghost"
                  href="#anslut"
                  style={{
                    color: "#fff",
                    borderColor: "rgba(255,255,255,0.25)",
                    background: "rgba(255,255,255,0.08)",
                  }}
                >
                  {t.ctaCreator}
                </a>
              </div>
              <div className="hero-meta rise rise-delay-3">
                <div>
                  <strong>{t.metaMatchTitle}</strong>
                  {t.metaMatchText}
                </div>
                <div>
                  <strong>{t.metaContractTitle}</strong>
                  {t.metaContractText}
                </div>
                <div>
                  <strong>{t.metaReachTitle}</strong>
                  {t.metaReachText}
                </div>
              </div>
            </div>

            <div className="hero-stage rise rise-delay-2" aria-hidden="true">
              <div className="stage-card stage-main">
                <div className="stage-pill">
                  <span className="live" /> {t.stageLive}
                </div>
                <h3>{t.stageBriefTitle}</h3>
                <p>{t.stageBriefText}</p>
                <div className="match-row">
                  <div className="match-item">
                    <div className="avatar">EK</div>
                    <div>
                      <strong>Elsa K.</strong>
                      <span>{t.stageCreator1Role}</span>
                    </div>
                    <div className="score">96%</div>
                  </div>
                  <div className="match-item">
                    <div className="avatar">NM</div>
                    <div>
                      <strong>Nora M.</strong>
                      <span>{t.stageCreator2Role}</span>
                    </div>
                    <div className="score">93%</div>
                  </div>
                  <div className="match-item">
                    <div className="avatar">AL</div>
                    <div>
                      <strong>Ava L.</strong>
                      <span>{t.stageCreator3Role}</span>
                    </div>
                    <div className="score">91%</div>
                  </div>
                </div>
              </div>

              <div className="stage-card stage-side">
                <div className="stage-pill">{t.stageContractPill}</div>
                <h3>{t.stageContractTitle}</h3>
                <div className="contract-line">
                  <span>{t.stageDeliverables}</span>
                  <span>8× 9:16</span>
                </div>
                <div className="contract-line">
                  <span>{t.stageUsage}</span>
                  <span>Ads + organic</span>
                </div>
                <div className="contract-line">
                  <span>{t.stageMarket}</span>
                  <span>Norden + EU</span>
                </div>
                <div className="contract-line">
                  <span>{t.stageCoach}</span>
                  <span>{t.stageIncluded}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="logo-strip">
          <div className="container inner">
            <p>{t.stripText}</p>
            <div className="brand-chips">
              <span>Beauty</span>
              <span>Health</span>
              <span>Food</span>
              <span>Fintech</span>
              <span>Fashion</span>
              <span>B2B SaaS</span>
            </div>
          </div>
        </div>

        <section className="section" id="problem">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">{t.problemEyebrow}</p>
              <h2>{t.problemTitle}</h2>
              <p>{t.problemLead}</p>
            </div>
            <div className="grid-3">
              <article className="problem-card">
                <h3>{t.problem1Title}</h3>
                <p>{t.problem1Text}</p>
              </article>
              <article className="problem-card">
                <h3>{t.problem2Title}</h3>
                <p>{t.problem2Text}</p>
              </article>
              <article className="problem-card">
                <h3>{t.problem3Title}</h3>
                <p>{t.problem3Text}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="hur" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">{t.howEyebrow}</p>
              <h2>{t.howTitle}</h2>
              <p>{t.howLead}</p>
            </div>
            <div className="grid-3">
              <article className="step-card">
                <span className="num">01</span>
                <h3>{t.step1Title}</h3>
                <p>{t.step1Text}</p>
              </article>
              <article className="step-card">
                <span className="num">02</span>
                <h3>{t.step2Title}</h3>
                <p>{t.step2Text}</p>
              </article>
              <article className="step-card">
                <span className="num">03</span>
                <h3>{t.step3Title}</h3>
                <p>{t.step3Text}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="coach" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="coach-band">
              <div>
                <p className="eyebrow" style={{ color: "var(--mint-soft)" }}>
                  {t.coachEyebrow}
                </p>
                <h2>{t.coachTitle}</h2>
                <p>{t.coachLead}</p>
              </div>
              <div className="coach-stats">
                <div className="coach-stat">
                  <strong>{t.coachStat1Title}</strong>
                  <span>{t.coachStat1Text}</span>
                </div>
                <div className="coach-stat">
                  <strong>{t.coachStat2Title}</strong>
                  <span>{t.coachStat2Text}</span>
                </div>
                <div className="coach-stat">
                  <strong>{t.coachStat3Title}</strong>
                  <span>{t.coachStat3Text}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="for-vem" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">{t.audienceEyebrow}</p>
              <h2>{t.audienceTitle}</h2>
            </div>
            <div className="grid-2">
              <article className="audience-card brand">
                <h3>{t.brandTitle}</h3>
                <p>{t.brandLead}</p>
                <ul>
                  {t.brandBullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article className="audience-card creator">
                <h3>{t.creatorTitle}</h3>
                <p>{t.creatorLead}</p>
                <ul>
                  {t.creatorBullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="priser" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">{t.pricingEyebrow}</p>
              <h2>{t.pricingTitle}</h2>
              <p>{t.pricingLead}</p>
            </div>

            <div className="billing-toggle" role="group" aria-label="Billing">
              <button
                type="button"
                className={`tab ${billing === "monthly" ? "active" : ""}`}
                onClick={() => setBilling("monthly")}
              >
                {t.billingMonthly}
              </button>
              <button
                type="button"
                className={`tab ${billing === "yearly" ? "active" : ""}`}
                onClick={() => setBilling("yearly")}
              >
                {t.billingYearly}
                <span className="save-pill">{t.saveLabel}</span>
              </button>
            </div>

            <div className="pricing-grid">
              {t.plans.map((plan) => {
                const price = PLAN_PRICES[plan.id][billing];
                const featured = plan.id === "growth";
                return (
                  <article
                    key={plan.id}
                    className={`price-card ${featured ? "featured" : ""} ${
                      selectedPlan === plan.id ? "selected" : ""
                    }`}
                  >
                    {featured ? <span className="badge">{t.popular}</span> : null}
                    <h3>{plan.name}</h3>
                    <p className="price-blurb">{plan.blurb}</p>
                    <p className="price-amount">
                      <strong>{formatUsd(price)}</strong>
                      <span>
                        {billing === "monthly" ? t.perMonth : t.perYear}
                      </span>
                    </p>
                    <ul>
                      {plan.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className={`btn ${featured ? "btn-primary" : "btn-ghost"}`}
                      onClick={() => choosePlan(plan.id)}
                    >
                      {t.planCta}
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="enterprise-band">
              <div>
                <h3>{t.enterpriseTitle}</h3>
                <p>{t.enterpriseText}</p>
              </div>
              <a className="btn btn-mint" href="#anslut">
                {t.enterpriseCta}
              </a>
            </div>

            <div className="edu-band">
              <div>
                <p className="eyebrow">{t.eduTitle}</p>
                <p>{t.eduText}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section join" id="anslut" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="join-panel">
              <div className="join-copy">
                <p className="eyebrow">{t.joinEyebrow}</p>
                <h2>{t.joinTitle}</h2>
                <p>{t.joinLead}</p>
                {selectedPlan ? (
                  <p className="selected-plan-note">
                    {t.plans.find((p) => p.id === selectedPlan)?.name} ·{" "}
                    {formatUsd(PLAN_PRICES[selectedPlan][billing])}
                    {billing === "monthly" ? t.perMonth : t.perYear}
                  </p>
                ) : null}
              </div>

              <div>
                <div className="tabs" role="tablist" aria-label={t.roleAria}>
                  <button
                    type="button"
                    className={`tab ${role === "brand" ? "active" : ""}`}
                    onClick={() => {
                      setRole("brand");
                      setSubmitted(false);
                    }}
                  >
                    {t.roleBrand}
                  </button>
                  <button
                    type="button"
                    className={`tab ${role === "creator" ? "active" : ""}`}
                    onClick={() => {
                      setRole("creator");
                      setSubmitted(false);
                    }}
                  >
                    {t.roleCreator}
                  </button>
                </div>

                {submitted ? (
                  <div className="success" role="status">
                    <strong>{t.successTitle}</strong>
                    <p>
                      {role === "brand" ? t.successTextBrand : t.successTextCreator}
                    </p>
                  </div>
                ) : (
                  <form className="form" onSubmit={onSubmit}>
                    <div className="form-row">
                      <div className="field">
                        <label htmlFor="name">{t.labelName}</label>
                        <input
                          id="name"
                          name="name"
                          required
                          placeholder={t.phName}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="email">{t.labelEmail}</label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          placeholder={t.phEmail}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="field">
                        <label htmlFor="company">
                          {role === "brand"
                            ? t.labelCompanyBrand
                            : t.labelCompanyCreator}
                        </label>
                        <input
                          id="company"
                          name="company"
                          required
                          placeholder={
                            role === "brand"
                              ? t.phCompanyBrand
                              : t.phCompanyCreator
                          }
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="market">{t.labelMarket}</label>
                        <select
                          key={lang}
                          id="market"
                          name="market"
                          required
                          defaultValue={t.markets[0]}
                        >
                          {t.markets.map((market) => (
                            <option key={market} value={market}>
                              {market}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="message">
                        {role === "brand"
                          ? t.labelMessageBrand
                          : t.labelMessageCreator}
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        placeholder={
                          role === "brand"
                            ? t.phMessageBrand
                            : t.phMessageCreator
                        }
                      />
                    </div>
                    {formError ? <p className="form-error">{formError}</p> : null}
                    <button
                      className="btn btn-primary"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting ? t.submitting : t.submit}
                    </button>
                    <p className="form-note">{t.formNote}</p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="faq" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">{t.faqEyebrow}</p>
              <h2>{t.faqTitle}</h2>
            </div>
            <div className="faq">
              {t.faqs.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container inner">
          <div>
            <div className="logo" style={{ marginBottom: "0.5rem" }}>
              <span className="logo-mark">U</span>
              UGC Studio
            </div>
            <p>{t.footerTag}</p>
          </div>
          <p>
            © {new Date().getFullYear()} {t.footerCopy}
          </p>
        </div>
      </footer>
    </>
  );
}
