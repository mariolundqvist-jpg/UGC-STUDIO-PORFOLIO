import { useState, type FormEvent } from "react";

type Role = "brand" | "creator";

type Lead = {
  role: Role;
  name: string;
  email: string;
  company: string;
  market: string;
  message: string;
  createdAt: string;
};

const MARKETS = [
  "Sverige",
  "Norge",
  "Danmark",
  "Finland",
  "Island",
  "Övriga Europa",
  "Globalt",
];

const IDEAS = [
  {
    tag: "Positionering",
    title: "Coach-ledd matchning, inte bara en lista",
    text: "SideShift och Viral är self-serve. Er edge: du coachar brief, stil och creator-fit så nordiska brands slipper gissa.",
  },
  {
    tag: "Produkt",
    title: "UGC-kontrakt på 48 timmar",
    text: "Brand postar brief → curated creators ansöker → du shortlistar → kontrakt, leverans och usage rights i samma flöde.",
  },
  {
    tag: "Tillväxt",
    title: "Nordiskt nav, global räckvidd",
    text: "Börja i Norden (språk, kultur, trust). Bygg sedan outbound till brands som vill synas i SE/NO/DK/FI — och creators som kan göra ads världen över.",
  },
  {
    tag: "Monetisering",
    title: "Tre tydliga erbjudanden",
    text: "1) Match + kontrakt  2) Retainer coaching för brand-teams  3) Creator academy som fyller marketplace med kvalitet.",
  },
  {
    tag: "Proof",
    title: "Case-loop från dag ett",
    text: "Varje kampanj ger before/after: views, CPM, content-stil. Publicera 3–5 nordiska case — det är er SideShift-moment.",
  },
  {
    tag: "Go-to-market",
    title: "Founding cohort",
    text: "Öppna med 25 brands + 100 vetted creators. Exklusiv waitlist, personlig onboarding, första kontraktet coachat av dig.",
  },
];

function saveLead(lead: Lead) {
  const key = "ugc-studio-leads";
  const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as Lead[];
  existing.unshift(lead);
  localStorage.setItem(key, JSON.stringify(existing.slice(0, 100)));
}

export default function App() {
  const [role, setRole] = useState<Role>("brand");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lead: Lead = {
      role,
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      company: String(data.get("company") ?? "").trim(),
      market: String(data.get("market") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      createdAt: new Date().toISOString(),
    };
    saveLead(lead);
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <>
      <header className="site-header">
        <div className="container inner">
          <a className="logo" href="#top" aria-label="UGC Studio">
            <span className="logo-mark">U</span>
            UGC Studio
          </a>
          <nav className="nav-links" aria-label="Huvudnavigation">
            <a href="#hur">Hur det funkar</a>
            <a href="#coach">Coachen</a>
            <a href="#for-vem">För dig</a>
            <a href="#ideer">Idéer</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="btn btn-primary" href="#anslut">
            Anslut dig
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container">
            <div className="hero-copy">
              <p className="eyebrow rise">Nordens UGC-kontraktstudio</p>
              <h1 className="rise rise-delay-1">
                Brands som vill synas. <em>Creators</em> som levererar.
              </h1>
              <p className="rise rise-delay-2">
                UGC Studio matchar nordiska företagare med rätt creators — och
                coachar dig till kontrakt, content och världsomspännande
                synlighet. Mindre DM-kaos. Mer resultat.
              </p>
              <div className="hero-actions rise rise-delay-3">
                <a className="btn btn-mint" href="#anslut">
                  Jag är ett brand
                </a>
                <a className="btn btn-ghost" href="#anslut" style={{ color: "#fff", borderColor: "rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.08)" }}>
                  Jag är creator
                </a>
              </div>
              <div className="hero-meta rise rise-delay-3">
                <div>
                  <strong>Coach-match</strong>
                  Rätt fit, inte flest följare
                </div>
                <div>
                  <strong>UGC-kontrakt</strong>
                  Scope, rights & payout klart
                </div>
                <div>
                  <strong>Norden → world</strong>
                  Lokal trust, global räckvidd
                </div>
              </div>
            </div>

            <div className="hero-stage rise rise-delay-2" aria-hidden="true">
              <div className="stage-card stage-main">
                <div className="stage-pill">
                  <span className="live" /> Live matchning
                </div>
                <h3>Skincare launch · SE/NO</h3>
                <p>Brief: 8 UGC-reels · paid usage 90 dagar · coachad shortlist</p>
                <div className="match-row">
                  <div className="match-item">
                    <div className="avatar">EK</div>
                    <div>
                      <strong>Elsa K.</strong>
                      <span>Stockholm · Beauty UGC</span>
                    </div>
                    <div className="score">96%</div>
                  </div>
                  <div className="match-item">
                    <div className="avatar">NM</div>
                    <div>
                      <strong>Nora M.</strong>
                      <span>Oslo · Product demos</span>
                    </div>
                    <div className="score">93%</div>
                  </div>
                  <div className="match-item">
                    <div className="avatar">AL</div>
                    <div>
                      <strong>Ava L.</strong>
                      <span>Köpenhamn · Hook-first</span>
                    </div>
                    <div className="score">91%</div>
                  </div>
                </div>
              </div>

              <div className="stage-card stage-side">
                <div className="stage-pill">Kontrakt draft</div>
                <h3>Klart innan inspelning</h3>
                <div className="contract-line">
                  <span>Leverabler</span>
                  <span>8× 9:16</span>
                </div>
                <div className="contract-line">
                  <span>Usage</span>
                  <span>Ads + organic</span>
                </div>
                <div className="contract-line">
                  <span>Marknad</span>
                  <span>Norden + EU</span>
                </div>
                <div className="contract-line">
                  <span>Coach review</span>
                  <span>Included</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="logo-strip">
          <div className="container inner">
            <p>Byggt för nordiska D2C, SaaS och tjänsteföretag</p>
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
              <p className="eyebrow">Problemet</p>
              <h2>Creator-marknadsföring ska inte kännas som ett biarbete.</h2>
              <p>
                Brands jagar replies i DMs. Creators drunknar i otydliga briefs.
                Resultatet: långsam start, svaga kontrakt och content som aldrig
                skalar.
              </p>
            </div>
            <div className="grid-3">
              <article className="problem-card">
                <h3>Kalla DMs</h3>
                <p>
                  Timmar på outreach, få svar, och ingen garanti att stilen
                  passar produkten.
                </p>
              </article>
              <article className="problem-card">
                <h3>Otydliga avtal</h3>
                <p>
                  Usage rights, revisioner och payouts hamnar i mailtrådar —
                  tills något går snett.
                </p>
              </article>
              <article className="problem-card">
                <h3>Ingen coaching</h3>
                <p>
                  Plattformar ger volym. Du ger riktning: hooks, brief och
                  creator-fit som faktiskt konverterar.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="hur" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Hur det funkar</p>
              <h2>Från brief till UGC-kontrakt — i tre steg.</h2>
              <p>
                Samma tydliga flöde som SideShift/Viral, med en coach i mitten
                som kvalificerar matchningen.
              </p>
            </div>
            <div className="grid-3">
              <article className="step-card">
                <span className="num">01</span>
                <h3>Publicera brief</h3>
                <p>
                  Brand beskriver produkt, mål, budget och leverabler. Vi hjälper
                  dig skärpa briefen innan den går live.
                </p>
              </article>
              <article className="step-card">
                <span className="num">02</span>
                <h3>Coachad matchning</h3>
                <p>
                  Creators ansöker med portfolio. Du shortlistar — eller låter
                  coachen rekommendera top fit för kampanjen.
                </p>
              </article>
              <article className="step-card">
                <span className="num">03</span>
                <h3>Kontrakt & leverans</h3>
                <p>
                  Scope, rights och payout i ett avtal. Content review, feedback
                  och godkännande innan utbetalning.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="coach" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="coach-band">
              <div>
                <p className="eyebrow" style={{ color: "var(--mint-soft)" }}>
                  Content coach i centrum
                </p>
                <h2>Inte bara marketplace — en studio med mänsklig edge.</h2>
                <p>
                  Du är content coach och creator-strateg. Brands får rätt
                  creators till sitt brand. Creators får briefs och feedback som
                  höjer nivån. Det är skillnaden mot rena self-serve-verktyg.
                </p>
              </div>
              <div className="coach-stats">
                <div className="coach-stat">
                  <strong>Brief → fit</strong>
                  <span>Coaching på stil, hook och målgrupp</span>
                </div>
                <div className="coach-stat">
                  <strong>Vetted talent</strong>
                  <span>Nordiska creators redo för UGC-kontrakt</span>
                </div>
                <div className="coach-stat">
                  <strong>World-wide ready</strong>
                  <span>Ads-rights & format för global synlighet</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="for-vem" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Två sidor, ett ekosystem</p>
              <h2>För brands som vill växa. För creators som vill tjäna.</h2>
            </div>
            <div className="grid-2">
              <article className="audience-card brand">
                <h3>För brands & företagare</h3>
                <p>
                  Få in fler nordiska bolag som vill skala med UGC — utan att
                  bygga ett helt influencer-team in-house.
                </p>
                <ul>
                  <li>Posta brief och få ansökningar</li>
                  <li>Coachad shortlist mot ditt brand</li>
                  <li>Kontrakt med usage rights för ads</li>
                  <li>Hjälp att synas i Norden och globalt</li>
                </ul>
              </article>
              <article className="audience-card creator">
                <h3>För creators</h3>
                <p>
                  Slip cold pitching. Ansök till kampanjer, bygg portfolio och
                  få coaching som gör dig bokningsbar.
                </p>
                <ul>
                  <li>Paid UGC-möjligheter från nordiska brands</li>
                  <li>Tydliga briefs och fair kontrakt</li>
                  <li>Feedback som höjer din hit-rate</li>
                  <li>Långsiktiga retainer-relationer</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="ideer" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Strategiska idéer</p>
              <h2>Så tar ni plats mot SideShift & Viral — på nordiskt vis.</h2>
              <p>
                Här är riktningen jag rekommenderar för den här nya plattformen.
                Inget från andra projekt — ren UGC Studio-position.
              </p>
            </div>
            <div className="grid-3">
              {IDEAS.map((idea) => (
                <article className="idea-card" key={idea.title}>
                  <span className="tag">{idea.tag}</span>
                  <h3>{idea.title}</h3>
                  <p>{idea.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section join" id="anslut" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="join-panel">
              <div className="join-copy">
                <p className="eyebrow">Founding cohort</p>
                <h2>Anslut ditt brand — eller din creator-profil.</h2>
                <p>
                  Vi bygger nätverket nu. Tidiga brands får prioriterad matchning
                  och coachad first campaign. Creators i first wave får
                  synlighet mot nordiska företagare som aktivt söker UGC.
                </p>
              </div>

              <div>
                <div className="tabs" role="tablist" aria-label="Välj roll">
                  <button
                    type="button"
                    className={`tab ${role === "brand" ? "active" : ""}`}
                    onClick={() => {
                      setRole("brand");
                      setSubmitted(false);
                    }}
                  >
                    Brand
                  </button>
                  <button
                    type="button"
                    className={`tab ${role === "creator" ? "active" : ""}`}
                    onClick={() => {
                      setRole("creator");
                      setSubmitted(false);
                    }}
                  >
                    Creator
                  </button>
                </div>

                {submitted ? (
                  <div className="success" role="status">
                    <strong>Tack — du är med i kön.</strong>
                    <p>
                      Vi hör av oss med next step för{" "}
                      {role === "brand" ? "brands" : "creators"}. Spara gärna
                      sidan och bjud in en kollega i Norden.
                    </p>
                  </div>
                ) : (
                  <form className="form" onSubmit={onSubmit}>
                    <div className="form-row">
                      <div className="field">
                        <label htmlFor="name">Namn</label>
                        <input id="name" name="name" required placeholder="Ditt namn" />
                      </div>
                      <div className="field">
                        <label htmlFor="email">E-post</label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          placeholder="namn@foretag.se"
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="field">
                        <label htmlFor="company">
                          {role === "brand" ? "Företag" : "Creator-handle / bolag"}
                        </label>
                        <input
                          id="company"
                          name="company"
                          required
                          placeholder={
                            role === "brand" ? "Mitt bolag AB" : "@dithandle"
                          }
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="market">Marknad</label>
                        <select id="market" name="market" required defaultValue="Sverige">
                          {MARKETS.map((market) => (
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
                          ? "Vad vill ni skapa / vilken synlighet söker ni?"
                          : "Vilken typ av UGC gör du bäst?"}
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        placeholder={
                          role === "brand"
                            ? "T.ex. 10 UGC-ads för produktlansering i SE + UK"
                            : "T.ex. talking-head demos, unboxing, lifestyle hooks"
                        }
                      />
                    </div>
                    <button className="btn btn-primary" type="submit">
                      Skicka intresseanmälan
                    </button>
                    <p className="form-note">
                      Early access · ingen kreditkort · vi svarar personligen.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="faq" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">FAQ</p>
              <h2>Vanliga frågor</h2>
            </div>
            <div className="faq">
              <details>
                <summary>Är detta en kopia av SideShift eller Viral.app?</summary>
                <p>
                  Nej. Inspirationen är deras tydliga flöde (brief → ansök →
                  kontrakt), men UGC Studio är coach-ledd och Norden-first: du
                  hjälper brands få rätt creators, inte bara en self-serve
                  dashboard.
                </p>
              </details>
              <details>
                <summary>Vem är det för?</summary>
                <p>
                  Nordiska företagare och brands som vill skala med UGC, samt
                  creators som vill ha seriösa kontrakt. Målet är fler bolag i
                  Norden som ansluter — och synlighet som kan nå världen.
                </p>
              </details>
              <details>
                <summary>Behöver creators ha många följare?</summary>
                <p>
                  Nej. UGC handlar om content-kvalitet, stil och conversion —
                  inte bara follower count. Vi matchar på fit.
                </p>
              </details>
              <details>
                <summary>Vad händer efter att jag anmält intresse?</summary>
                <p>
                  Du kommer in i founding cohort. Vi onboardar brands och
                  creators i vågor, med personlig coaching på första
                  kampanjerna.
                </p>
              </details>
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
            <p>Nordiska brands × vetted creators × coachade UGC-kontrakt.</p>
          </div>
          <p>© {new Date().getFullYear()} UGC Studio. Nytt projekt · founding waitlist.</p>
        </div>
      </footer>
    </>
  );
}
