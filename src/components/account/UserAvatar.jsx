import { useState } from "react";
import "./UserAvatar.css";

const initialsOf = (user, name) =>
  (name || [user?.first_name, user?.last_name].filter(Boolean).join(" "))
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

/** A person's photo, or their initials. Decorative: their name is always beside it. */
export default function UserAvatar({ user, name = "", size = 40, className = "" }) {
  const [broken, setBroken] = useState(null);
  const url = user?.avatar_url;
  return (
    <span className={`user-avatar ${className}`} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {url && url !== broken ? <img src={url} alt="" onError={() => setBroken(url)} /> : initialsOf(user, name) || "?"}
    </span>
  );
}
