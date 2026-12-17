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

type Video = {
  id: string;
  title: string;
  description: string;
  external_url: string;
  content_type: string | null;
  has_file: boolean;
  created_at: string;
};

const copy = {
  sv: {
    title: "Creator-studio",
    lead: "Bygg din portfolio: bio, sociala länkar och videos. Sparat i UGC Studios databas.",
    profile: "Din profil",
    displayName: "Visningsnamn",
    bio: "Om dig",
    email: "E-post",
    socials: "Sociala kanaler",
    saveProfile: "Spara profil",
    saving: "Sparar…",
    saved: "Profil sparad.",
    videos: "Dina videos",
    videoTitle: "Titel",
    videoDesc: "Beskrivning",
    videoUrl: "Videolänk (TikTok, Drive, Loom…)",
    videoFile: "Eller ladda upp fil (max 8 MB)",
    addVideo: "Lägg till video",
    empty: "Inga videos ännu.",
    delete: "Ta bort",
    back: "Till startsidan",
    loadError: "Kunde inte ladda studio. Försök igen.",
    saveError: "Kunde inte spara.",
    sampleNote: "Lokalt används en utvecklingsdatabas. I publikation sparas allt i Postgres.",
  },
  en: {
    title: "Creator studio",
    lead: "Build your portfolio: bio, social links and videos. Saved in the UGC Studio database.",
    profile: "Your profile",
    displayName: "Display name",
    bio: "About you",
    email: "Email",
    socials: "Social channels",
    saveProfile: "Save profile",
    saving: "Saving…",
    saved: "Profile saved.",
    videos: "Your videos",
    videoTitle: "Title",
    videoDesc: "Description",
    videoUrl: "Video link (TikTok, Drive, Loom…)",
    videoFile: "Or upload a file (max 8 MB)",
    addVideo: "Add video",
    empty: "No videos yet.",
    delete: "Delete",
    back: "Back to home",
    loadError: "Could not load studio. Please try again.",
    saveError: "Could not save.",
    sampleNote: "Locally we use a development database. In production everything is saved to Postgres.",
  },
  no: {
    title: "Creator-studio",
    lead: "Bygg portfolio: bio, sosiale lenker og videoer. Lagret i UGC Studios database.",
    profile: "Din profil",
    displayName: "Visningsnavn",
    bio: "Om deg",
    email: "E-post",
    socials: "Sosiale kanaler",
    saveProfile: "Lagre profil",
    saving: "Lagrer…",
    saved: "Profil lagret.",
    videos: "Dine videoer",
    videoTitle: "Tittel",
    videoDesc: "Beskrivelse",
    videoUrl: "Videolenke (TikTok, Drive, Loom…)",
    videoFile: "Eller last opp fil (maks 8 MB)",
    addVideo: "Legg til video",
    empty: "Ingen videoer ennå.",
    delete: "Slett",
    back: "Til forsiden",
    loadError: "Kunne ikke laste studio. Prøv igjen.",
    saveError: "Kunne ikke lagre.",
    sampleNote: "Lokalt brukes en utviklingsdatabase. I produksjon lagres alt i Postgres.",
  },
  da: {
    title: "Creator-studio",
    lead: "Byg din portfolio: bio, sociale links og videoer. Gemt i UGC Studios database.",
    profile: "Din profil",
    displayName: "Visningsnavn",
    bio: "Om dig",
    email: "E-mail",
    socials: "Sociale kanaler",
    saveProfile: "Gem profil",
    saving: "Gemmer…",
    saved: "Profil gemt.",
    videos: "Dine videoer",
    videoTitle: "Titel",
    videoDesc: "Beskrivelse",
    videoUrl: "Videolink (TikTok, Drive, Loom…)",
    videoFile: "Eller upload fil (maks 8 MB)",
    addVideo: "Tilføj video",
    empty: "Ingen videoer endnu.",
    delete: "Slet",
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
  const [addingVideo, setAddingVideo] = useState(false);
  const [profile, setProfile] = useState<Profile>({
    display_name: "",
    bio: "",
    email: "",
    tiktok: "",
    instagram: "",
    youtube: "",
    website: "",
  });
  const [videos, setVideos] = useState<Video[]>([]);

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
        const [profileRes, videosRes] = await Promise.all([
          fetch("/api/creators/profile"),
          fetch("/api/creators/videos"),
        ]);
        if (!profileRes.ok || !videosRes.ok) {
          throw new Error("load_failed");
        }
        const profileJson = (await profileRes.json()) as { profile: Profile };
        const videosJson = (await videosRes.json()) as { videos: Video[] };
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
        setVideos(videosJson.videos ?? []);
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

  async function addVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddingVideo(true);
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const res = await fetch("/api/creators/videos", {
        method: "POST",
        body: data,
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "save_failed");
      }
      const json = (await res.json()) as { video: Video };
      setVideos((prev) => [json.video, ...prev]);
      form.reset();
    } catch {
      setError(t.saveError);
    } finally {
      setAddingVideo(false);
    }
  }

  async function removeVideo(id: string) {
    setError(null);
    const res = await fetch(`/api/creators/videos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError(t.saveError);
      return;
    }
    setVideos((prev) => prev.filter((video) => video.id !== id));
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
            <div className="studio-grid">
              <form className="studio-card form" onSubmit={saveProfile}>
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

              <div className="studio-stack">
                <form className="studio-card form" onSubmit={addVideo}>
                  <h3>{t.videos}</h3>
                  <div className="field">
                    <label htmlFor="title">{t.videoTitle}</label>
                    <input id="title" name="title" required />
                  </div>
                  <div className="field">
                    <label htmlFor="description">{t.videoDesc}</label>
                    <textarea id="description" name="description" rows={3} />
                  </div>
                  <div className="field">
                    <label htmlFor="externalUrl">{t.videoUrl}</label>
                    <input id="externalUrl" name="externalUrl" type="url" />
                  </div>
                  <div className="field">
                    <label htmlFor="file">{t.videoFile}</label>
                    <input id="file" name="file" type="file" accept="video/*" />
                  </div>
                  <button className="btn btn-mint" type="submit" disabled={addingVideo}>
                    {addingVideo ? t.saving : t.addVideo}
                  </button>
                </form>

                <div className="video-list">
                  {videos.length === 0 ? (
                    <p className="form-note">{t.empty}</p>
                  ) : (
                    videos.map((video) => (
                      <article key={video.id} className="video-item">
                        <div>
                          <h3>{video.title}</h3>
                          {video.description ? <p>{video.description}</p> : null}
                          {video.external_url ? (
                            <a href={video.external_url} target="_blank" rel="noreferrer">
                              {video.external_url}
                            </a>
                          ) : null}
                          {video.has_file ? (
                            <video
                              controls
                              src={`/api/creators/videos/${video.id}/file`}
                              style={{ width: "100%", marginTop: "0.75rem", borderRadius: "12px" }}
                            />
                          ) : null}
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => void removeVideo(video.id)}
                        >
                          {t.delete}
                        </button>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </>
  );
}
