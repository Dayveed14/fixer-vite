import api from "./client";

export const login = (credentials) =>
  api.post("/api/users/login", credentials).then((r) => r.data);

export const register = (details) =>
  api.post("/api/users/register", details).then((r) => r.data);

export const logout = () => api.post("/api/users/logout").then((r) => r.data);

export const getMe = () => api.get("/api/users/me").then((r) => r.data);

/**
 * Changes the logged-in user's password (any role). Signs the account
 * out everywhere else; this browser gets a fresh session cookie.
 */
export const changePassword = ({ currentPassword, newPassword }) =>
  api
    .patch("/api/users/me/password", {
      current_password: currentPassword,
      new_password: newPassword,
    })
    .then((r) => r.data);

/** Emails a reset link. Always answers the same way, account or not. */
export const forgotPassword = (email) =>
  api.post("/api/users/forgot-password", { email }).then((r) => r.data);

/** Is a reset link still usable? → { valid, email (partly hidden) } */
export const verifyResetToken = (token) =>
  api.post("/api/users/reset-password/verify", { token }).then((r) => r.data);

/** Sets a new password with a reset link. Signs the account out everywhere. */
export const resetPassword = ({ token, password }) =>
  api.post("/api/users/reset-password", { token, password }).then((r) => r.data);
