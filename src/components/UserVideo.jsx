import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api, { getStoredUser } from "../api/client";
import { toRichHtml } from "../utils/richText";
import VideoPlayer from "./VideoPlayer";
import { youtubeId } from "../api/automation.api";
import "../dashboard/Article.css";
import Navbar from "./components/Navbar";
import SEO from "./SEO";
import { SITE_URL } from "../config/seo";

const API = "/api/diy-videos";

function excerptFrom(html, maxLen = 160) {
  if (!html) return undefined;
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + "…";
}

export default function UserVideo() {
  const { slug } = useParams();

  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadVideo = async () => {
      try {
        let data;
        try {
          ({ data } = await api.get(`${API}/${encodeURIComponent(slug)}`));
        } catch (publicError) {
          // Drafts aren't public. Admins can still preview them here.
          if (publicError.status !== 404 || getStoredUser()?.role !== "admin") throw publicError;
          ({ data } = await api.get(`/api/diy-videos/manage/${encodeURIComponent(slug)}`));
        }
        setVideo(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [slug]);

  if (loading) {
    return (
      <div className="article-page">
        <h2>Loading video...</h2>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="article-page">
        <SEO title="Video not found" path="/blog" noindex />
        <h2>Video not found.</h2>

        <Link to="/blog" className="back-btn">
          ← Back to Videos
        </Link>
      </div>
    );
  }

  const description = excerptFrom(video.content);

  return (
    <div>
      <SEO
        title={video.title}
        description={description}
        path={`/uservideo/${video.slug}`}
        // Admin previews of drafts must never be indexed.
        noindex={Boolean(video.status) && video.status !== "published"}
        image={video.thumbnail_url}
        type="video.other"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: video.title,
          description,
          thumbnailUrl: video.thumbnail_url ? [video.thumbnail_url] : undefined,
          uploadDate: video.created_at,
          ...(youtubeId(video.video_url)
            ? { embedUrl: `https://www.youtube.com/embed/${youtubeId(video.video_url)}` }
            : { contentUrl: video.video_url }),
          publisher: {
            "@type": "Organization",
            name: "Fixer",
            logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
          },
        }}
      />
      <Navbar />
      <div className="article-page">
        <Link to="/" className="back-btn">
          ← Back to Videos
        </Link>
        <div className="article-container">
          <VideoPlayer url={video.video_url} poster={video.thumbnail_url} title={video.title} className="hero-image" />

          <div className="article-content">
            <span className="article-category">{video.category}</span>

            <h1>{video.title}</h1>

            <div className="article-meta">
              <span>{new Date(video.created_at).toLocaleDateString()}</span>

              <span>{video.views} Views</span>
            </div>

            <div
              className="article-body"
              dangerouslySetInnerHTML={{
                __html: toRichHtml(video.content),
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
