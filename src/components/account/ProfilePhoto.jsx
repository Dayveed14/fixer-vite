import { useRef, useState } from "react";
import { removeAvatar, uploadAvatar } from "../../api/auth.api";
import { shrinkPhoto } from "../../utils/avatarImage";
import { updateStoredUser } from "../../utils/currentUser";

/** Add, change or remove your own photo. */
export default function ProfilePhoto({ user }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(null); // "save" | "remove"
  const [error, setError] = useState("");

  const run = async (kind, work) => {
    setBusy(kind);
    setError("");
    try {
      const { avatar_url } = await work();
      updateStoredUser({ avatar_url });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const choose = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be chosen again
    if (file) run("save", async () => uploadAvatar(await shrinkPhoto(file)));
  };

  return (
    <>
      <input ref={input} type="file" accept="image/*" hidden onChange={choose} aria-label="Profile photo" />
      <div className="photo-actions">
        <button type="button" className="photo-btn" disabled={Boolean(busy)} onClick={() => input.current.click()}>
          {busy === "save" ? "Uploading…" : user.avatar_url ? "Change photo" : "Add photo"}
        </button>
        {user.avatar_url && (
          <button type="button" className="photo-btn photo-btn--remove" disabled={Boolean(busy)} onClick={() => run("remove", removeAvatar)}>
            {busy === "remove" ? "Removing…" : "Remove"}
          </button>
        )}
      </div>
      {error && (
        <p className="photo-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
