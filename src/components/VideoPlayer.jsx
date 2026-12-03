import { youtubeId } from "../api/automation.api";

/**
 * Plays a DIY video: uploaded files with the browser's player, YouTube
 * videos (found by the weekly automation) with YouTube's privacy-enhanced
 * embed (no tracking cookies until the visitor presses play).
 */
export default function VideoPlayer({ url, poster, title, className }) {
  const id = youtubeId(url);
  if (id) {
    return (
      <div className={`video-embed ${className || ""}`}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`}
          title={title || "Video"}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }
  return <video src={url} poster={poster} className={className} controls playsInline />;
}
