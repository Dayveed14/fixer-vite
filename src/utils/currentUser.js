import { useMemo, useSyncExternalStore } from "react";
import { getStoredUser } from "../api/client";

/* The signed-in person's display details (localStorage "user"), kept in
   step everywhere on the page when they change, e.g. a new photo. */
const CHANGED = "fixer:user-changed";

export function updateStoredUser(patch) {
  const user = getStoredUser();
  if (!user) return;
  localStorage.setItem("user", JSON.stringify({ ...user, ...patch }));
  window.dispatchEvent(new Event(CHANGED));
}

const subscribe = (fn) => {
  window.addEventListener(CHANGED, fn);
  window.addEventListener("storage", fn); // other tabs
  return () => {
    window.removeEventListener(CHANGED, fn);
    window.removeEventListener("storage", fn);
  };
};

export function useStoredUser() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem("user"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => getStoredUser(), [raw]);
}
