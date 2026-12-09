import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import "./css/StaticPage.css";
import Navbar from "./components/Navbar";
import SEO from "./SEO";
import api from "../api/client";
import CoverImage from "./decor/CoverImage";

// Same categories as the admin article/video forms (and the weekly AI content).
const CATEGORIES = ["All", "Hardware", "Software", "Networking", "Security", "Maintenance"];

// Articles and DIY videos share this page: /blog (articles) and /blog?tab=videos.
const TABS = {
  articles: {
    label: "Articles",
    endpoint: "/api/articles/published",
    link: (p) => `/userarticle/${p.slug}`,
    image: (p) => p.hero_image,
    noun: "articles",
  },
  videos: {
    label: "Videos",
    endpoint: "/api/diy-videos/published",
    link: (p) => `/uservideo/${p.slug}`,
    image: (p) => p.thumbnail_url,
    noun: "videos",
  },
};

const authorOf = (p) => p.author || [p.first_name, p.last_name].filter(Boolean).join(" ");

export default function Blog() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "videos" ? "videos" : "articles";
  const config = TABS[tab];

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [lists, setLists] = useState({}); // { articles: [...], videos: [...] }, loaded once each
  const [error, setError] = useState("");

  const posts = lists[tab];
  const loading = !posts && !error;

  useEffect(() => {
    if (lists[tab]) return undefined;
    let cancelled = false;
    setError("");
    api
      .get(TABS[tab].endpoint)
      .then(({ data }) => {
        if (!cancelled) setLists((l) => ({ ...l, [tab]: Array.isArray(data) ? data : [] }));
      })
      .catch((err) => {
        console.error(`Error fetching ${tab}:`, err);
        if (!cancelled) setError(`Unable to load ${TABS[tab].noun}. Please try again later.`);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, lists]);

  const switchTab = (next) => {
    setError("");
    setParams(next === "videos" ? { tab: "videos" } : {}, { replace: true });
  };

  const filtered = (posts || []).filter((post) => {
    const matchCat = activeCategory === "All" || post.category === activeCategory;
    const matchSearch = post.title?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="static-page">
      <SEO
        title={tab === "videos" ? "DIY Repair Videos" : "Repair Tips, Guides & Device Knowledge"}
        description="Expert-verified articles and DIY videos on phone, laptop and PC repair, maintenance and troubleshooting from the Fixer technician team."
        path={tab === "videos" ? "/blog?tab=videos" : "/blog"}
      />

      <Navbar />

      <section className="static-hero">
        <h1 className="static-hero__title">Repair tips, guides &amp; device knowledge</h1>

        <p className="static-hero__sub">Articles and DIY videos, checked by our technician team.</p>

        <div className="blog-tabs" role="tablist" aria-label="Show">
          {Object.entries(TABS).map(([key, t]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`blog-tab ${tab === key ? "active" : ""}`}
              onClick={() => switchTab(key)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="blog-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>

          <input
            className="blog-search__input"
            type="text"
            placeholder={`Search ${config.noun}...`}
            aria-label={`Search ${config.noun}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <section className="static-section">
        <div className="static-section__inner">
          <div className="blog-categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                className={`blog-cat-btn ${activeCategory === category ? "active" : ""}`}
                onClick={() => setActiveCategory(category)}>
                {category}
              </button>
            ))}
          </div>

          {error ? (
            <p className="blog-empty">{error}</p>
          ) : loading ? (
            <p className="blog-empty">Loading {config.noun}...</p>
          ) : filtered.length === 0 ? (
            <p className="blog-empty">
              {posts.length === 0 ? `No ${config.noun} yet.` : `No ${config.noun} found. Try a different search or category.`}
            </p>
          ) : (
            <div className="blog-grid">
              {filtered.map((post) => (
                <Link to={config.link(post)} key={`${tab}-${post.slug}`}>
                  <article className="blog-card">
                    <div className="blog-card__img-wrap">
                      <CoverImage
                        src={config.image(post)}
                        alt={post.image_alt || post.title}
                        className="blog-card__img"
                        category={post.category}
                        title={post.title}
                      />

                      {post.category && <span className="blog-card__category">{post.category}</span>}

                      {tab === "videos" && (
                        <span className="blog-card__play" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="6 4 20 12 6 20 6 4" />
                          </svg>
                        </span>
                      )}
                    </div>

                    <div className="blog-card__body">
                      <h3 className="blog-card__title">{post.title}</h3>

                      <p className="blog-card__excerpt">{post.excerpt}</p>

                      <div className="blog-card__meta">
                        <span>{authorOf(post)}</span>
                        <span className="blog-card__dot">·</span>
                        <span>
                          {new Date(post.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
