"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  LANGS,
  dictionaries,
  detectLang,
  type Lang,
} from "../i18n";

type Profile = {
  display_name: string;
  bio: string;
  email: string;
  tiktok: string;
  instagram: string;
  youtube: string;
  website: string;
};

const copy = {
  sv: {
    title: "Creator-studio",
    lead: "Bygg din portfolio med bio och länkar till TikTok, Instagram, YouTube och webb — där ditt material redan finns.",
    profile: "Din profil",
    displayName: "Visningsnamn",
    bio: "Om dig",
    email: "E-post",
    socials: "Sociala kanaler",
    socialHint: "Länka kanalerna där du publicerar. Brands tittar där — ingen filuppladdning behövs.",
    saveProfile: "Spara profil",
    saving: "Sparar…",
    saved: "Profil sparad.",
    back: "Till startsidan",
    loadError: "Kunde inte ladda studio. Försök igen.",
    saveError: "Kunde inte spara.",
    sampleNote: "Lokalt används en utvecklingsdatabas. I publikation sparas allt i Postgres.",
  },
  en: {
    title: "Creator studio",
    lead: "Build your portfolio with a bio and links to TikTok, Instagram, YouTube and your site — where your work already lives.",
    profile: "Your profile",
    displayName: "Display name",
    bio: "About you",
    email: "Email",
    socials: "Social channels",
    socialHint: "Link the channels where you publish. Brands review there — no file uploads needed.",
    saveProfile: "Save profile",
    saving: "Saving…",
    saved: "Profile saved.",
    back: "Back to home",
    loadError: "Could not load studio. Please try again.",
    saveError: "Could not save.",
    sampleNote: "Locally we use a development database. In production everything is saved to Postgres.",
  },
  no: {
    title: "Creator-studio",
    lead: "Bygg portfolio med bio og lenker til TikTok, Instagram, YouTube og nettsted — der materialet ditt allerede ligger.",
    profile: "Din profil",
    displayName: "Visningsnavn",
    bio: "Om deg",
    email: "E-post",
    socials: "Sosiale kanaler",
    socialHint: "Lenk kanalene der du publiserer. Brands ser der — ingen filopplasting trengs.",
    saveProfile: "Lagre profil",
    saving: "Lagrer…",
    saved: "Profil lagret.",
    back: "Til forsiden",
    loadError: "Kunne ikke laste studio. Prøv igjen.",
    saveError: "Kunne ikke lagre.",
    sampleNote: "Lokalt brukes en utviklingsdatabase. I produksjon lagres alt i Postgres.",
  },
  da: {
    title: "Creator-studio",
    lead: "Byg din portfolio med bio og links til TikTok, Instagram, YouTube og website — hvor dit materiale allerede ligger.",
    profile: "Din profil",
    displayName: "Visningsnavn",
    bio: "Om dig",
    email: "E-mail",
    socials: "Sociale kanaler",
    socialHint: "Link kanalerne, hvor du publicerer. Brands ser der — ingen filupload nødvendig.",
    saveProfile: "Gem profil",
    saving: "Gemmer…",
    saved: "Profil gemt.",
    back: "Til forsiden",
    loadError: "Kunne ikke indlæse studio. Prøv igen.",
    saveError: "Kunne ikke gemme.",
    sampleNote: "Lokalt bruges en udviklingsdatabase. I produktion gemmes alt i Postgres.",
  },
} as const;

export default function CreatorStudio() {
  const [lang, setLang] = useState<Lang>("sv");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profile, setProfile] = useState<Profile>({
    display_name: "",
    bio: "",
    email: "",
    tiktok: "",
    instagram: "",
    youtube: "",
    website: "",
  });

  const t = copy[lang];
  const landing = dictionaries[lang];

  useEffect(() => {
    const initial = detectLang();
    setLang(initial);
    document.documentElement.lang = initial;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const profileRes = await fetch("/api/creators/profile");
        if (!profileRes.ok) {
          throw new Error("load_failed");
        }
        const profileJson = (await profileRes.json()) as { profile: Profile };
        if (cancelled) return;
        if (profileJson.profile) {
          setProfile({
            display_name: profileJson.profile.display_name ?? "",
            bio: profileJson.profile.bio ?? "",
            email: profileJson.profile.email ?? "",
            tiktok: profileJson.profile.tiktok ?? "",
            instagram: profileJson.profile.instagram ?? "",
            youtube: profileJson.profile.youtube ?? "",
            website: profileJson.profile.website ?? "",
          });
        }
      } catch {
        if (!cancelled) setError(t.loadError);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [lang, t.loadError]);

  function changeLang(next: Lang) {
    setLang(next);
    localStorage.setItem("ugc-studio-lang", next);
    document.documentElement.lang = next;
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/creators/profile", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          displayName: profile.display_name,
          bio: profile.bio,
          email: profile.email,
          tiktok: profile.tiktok,
          instagram: profile.instagram,
          youtube: profile.youtube,
          website: profile.website,
        }),
      });
      if (!res.ok) throw new Error("save_failed");
      setProfileSaved(true);
    } catch {
      setError(t.saveError);
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="container inner">
          <a className="logo" href="/" aria-label="UGC Studio">
            <span className="logo-mark">U</span>
            UGC Studio
          </a>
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
            <a className="btn btn-ghost" href="/">
              {t.back}
            </a>
          </div>
        </div>
      </header>

      <main className="section studio">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{landing.navPortfolio}</p>
            <h2>{t.title}</h2>
            <p>{t.lead}</p>
            <p className="form-note">{t.sampleNote}</p>
          </div>

          {error ? <p className="form-error">{error}</p> : null}
          {loading ? <p>{landing.submitting}</p> : null}

          {!loading ? (
            <form className="studio-card form studio-card-wide" onSubmit={saveProfile}>
              <h3>{t.profile}</h3>
              <div className="field">
                <label htmlFor="display_name">{t.displayName}</label>
                <input
                  id="display_name"
                  value={profile.display_name}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, display_name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="email">{t.email}</label>
                <input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="bio">{t.bio}</label>
                <textarea
                  id="bio"
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, bio: e.target.value }))
                  }
                  rows={5}
                />
              </div>
              <h3>{t.socials}</h3>
              <p className="form-note">{t.socialHint}</p>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="tiktok">TikTok</label>
                  <input
                    id="tiktok"
                    value={profile.tiktok}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, tiktok: e.target.value }))
                    }
                    placeholder="@handle or URL"
                  />
                </div>
                <div className="field">
                  <label htmlFor="instagram">Instagram</label>
                  <input
                    id="instagram"
                    value={profile.instagram}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, instagram: e.target.value }))
                    }
                    placeholder="@handle or URL"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="youtube">YouTube</label>
                  <input
                    id="youtube"
                    value={profile.youtube}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, youtube: e.target.value }))
                    }
                    placeholder="@channel or URL"
                  />
                </div>
                <div className="field">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    value={profile.website}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, website: e.target.value }))
                    }
                    placeholder="https://"
                  />
                </div>
              </div>
              <button className="btn btn-primary" type="submit" disabled={savingProfile}>
                {savingProfile ? t.saving : t.saveProfile}
              </button>
              {profileSaved ? <p className="form-note">{t.saved}</p> : null}
            </form>
          ) : null}
        </div>
      </main>
    </>
  );
}
