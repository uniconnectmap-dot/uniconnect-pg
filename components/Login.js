import React, { useState } from "react";
import { login, errorMessage } from "../lib/api";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await login(username.trim(), password);
      onLogin(data);
    } catch (err) {
      setError(errorMessage(err, "Could not sign in. Check that the server is running."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-plate">
        <div className="plate-frame" />
        <img
          src="https://www.uniconnectabroad.com/wp-content/uploads/2022/07/uniconnect_logo.jpg"
          alt="Uniconnect"
          className="login-logo"
        />
        <p className="login-eyebrow">United States Atlas</p>
        <h1 className="login-title">Sign in to continue</h1>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="login-foot">Universities · Cities · Employers</p>
      </div>
    </div>
  );
};

export default Login;
