import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { TIMEOUTS } from "../api/client";
import "./ArticleForm.css";
import VideoPlayer from "../components/VideoPlayer";
import { youtubeId } from "../api/automation.api";

const API = "/api/diy-videos";

export default function EditVideo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "",
    content: "",
    status: "draft",
    excerpt: "",
    tags: "",
  });

  const [preview, setPreview] = useState("");
  const [video, setVideo] = useState(null);

  useEffect(() => {
    loadVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadVideo = async () => {
    try {
      // Admin endpoint: any status, looked up by id.
      const { data } = await api.get(`${API}/manage/${encodeURIComponent(id)}`);

      setForm({
        title: data.title,
        category: data.category,
        content: data.content,
        status: data.status,
        excerpt: data.excerpt,
        tags: data.tags,
      });

      // video_url is already a full Cloudinary URL — no prefix needed.
      setPreview(data.video_url);
    } catch (err) {
      console.error(err);
      alert("Unable to load video.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleVideo = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setVideo(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("title", form.title);
      formData.append("category", form.category);
      formData.append("content", form.content);
      formData.append("status", form.status);
      formData.append("excerpt", form.excerpt);
      formData.append("tags", form.tags);

      if (video) {
        formData.append("video", video);
      }

      await api.put(`${API}/${id}`, formData, { timeout: TIMEOUTS.upload });

      alert("Video updated successfully.");

      navigate("/adminvideos");
    } catch (err) {
      console.error(err);
      alert("Failed to update video.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2 style={{ padding: 30 }}>Loading...</h2>;
  }

  return (
    <div className="article-form-page">
      <div className="article-form-card">
        <h2>Edit Video</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Tags</label>

            <input
              type="text"
              name="tags"
              value={form.tags}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required>
              <option value="">Select Category</option>

              <option value="Hardware">Hardware</option>

              <option value="Software">Software</option>

              <option value="Networking">Networking</option>

              <option value="Security">Security</option>

              <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>

            <select name="status" value={form.status} onChange={handleChange}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="form-group">
            <label>Excerpt</label>

            <textarea
              id="excerpt"
              name="excerpt"
              value={form.excerpt}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, excerpt: e.target.value }))
              }
              rows={4}
              placeholder="A short summary shown in the video list..."
            />
          </div>

          <div className="form-group">
            <label>Description / Instructions</label>

            <textarea
              id="content"
              name="content"
              value={form.content}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, content: e.target.value }))
              }
              rows={12}
              placeholder="Step-by-step instructions to go with the video.\n\nUse blank lines to separate paragraphs."
            />
          </div>

          <div className="form-group">
            <label>Video File</label>

            <input type="file" accept="video/*" onChange={handleVideo} />
            {youtubeId(preview) && (
              <small className="field-hint">This video plays from YouTube. Only choose a file if you want to replace it with your own upload.</small>
            )}
          </div>

          {preview && (
            <div className="image-preview">
              <div style={{ maxWidth: 640 }}>
                <VideoPlayer url={preview} title="Preview" />
              </div>
            </div>
          )}

          <button className="submit-btn" disabled={saving}>
            {saving ? "Updating..." : "Update Video"}
          </button>
        </form>
      </div>
    </div>
  );
}
