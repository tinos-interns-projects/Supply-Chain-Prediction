import { useState } from 'react';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080b12; --panel: #0d1220; --border: rgba(255,255,255,0.07);
    --accent: #4ff8d2; --late: #ff5e5e; --text: #e8edf5; --muted: #5a6478;
  }
  body { background: var(--bg); font-family: 'DM Mono', monospace; color: var(--text); min-height: 100vh; }

  .bg-grid {
    position: fixed; inset: 0;
    background-image: linear-gradient(rgba(79,248,210,0.03) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(79,248,210,0.03) 1px, transparent 1px);
    background-size: 40px 40px; pointer-events: none; z-index: 0;
  }
  .bg-glow {
    position: fixed; top: -200px; left: 50%; transform: translateX(-50%);
    width: 800px; height: 600px;
    background: radial-gradient(ellipse, rgba(123,97,255,0.14) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }
  .bg-glow2 {
    position: fixed; bottom: -300px; right: -100px; width: 600px; height: 600px;
    background: radial-gradient(ellipse, rgba(79,248,210,0.06) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }

  .login-wrapper {
    position: relative; z-index: 1; min-height: 100vh;
    display: flex; align-items: center; justify-content: center; padding: 24px;
  }
  .login-card {
    width: 100%; max-width: 420px;
    background: var(--panel); border: 1px solid var(--border);
    border-radius: 28px; overflow: hidden;
    box-shadow: 0 40px 80px rgba(0,0,0,0.6);
    animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards;
  }

  /* Top section */
  .card-top { padding: 40px 40px 28px; border-bottom: 1px solid var(--border); text-align: center; }
  .logo-wrap {
    width: 56px; height: 56px; background: rgba(79,248,210,0.08);
    border: 1px solid rgba(79,248,210,0.18); border-radius: 16px;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 20px; position: relative;
  }
  .logo-icon { font-size: 26px; line-height: 1; }
  .logo-ping {
    position: absolute; top: -3px; right: -3px;
    width: 10px; height: 10px; background: var(--accent);
    border-radius: 50%; border: 2px solid var(--panel);
  }
  .logo-ping::after {
    content: ''; position: absolute; inset: -3px; border-radius: 50%;
    background: rgba(79,248,210,0.4); animation: ping 2s cubic-bezier(0,0,0.2,1) infinite;
  }
  .card-top h1 {
    font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800;
    letter-spacing: -0.02em;
    background: linear-gradient(135deg, #fff 30%, var(--accent) 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text; margin-bottom: 6px;
  }
  .card-top p { color: var(--muted); font-size: 12px; letter-spacing: 0.04em; }

  /* Body */
  .card-body { padding: 32px 40px 36px; }

  .alert { padding: 11px 14px; border-radius: 8px; font-size: 12px; margin-bottom: 16px; }
  .alert.error { background: rgba(255,94,94,0.08); border: 1px solid rgba(255,94,94,0.25); color: var(--late); }
  .alert.success { background: rgba(79,248,210,0.08); border: 1px solid rgba(79,248,210,0.25); color: var(--accent); }

  .field { margin-bottom: 20px; }
  .field label { display: block; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
  .input-wrap { position: relative; }
  .inp {
    width: 100%; background: rgba(255,255,255,0.03); border: 1px solid var(--border);
    border-radius: 10px; padding: 12px 16px; color: var(--text);
    font-family: 'DM Mono', monospace; font-size: 13px; outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }
  .inp:focus {
    border-color: rgba(79,248,210,0.45); background: rgba(79,248,210,0.03);
    box-shadow: 0 0 0 3px rgba(79,248,210,0.07);
  }
  .inp::placeholder { color: rgba(90,100,120,0.55); }
  .inp.has-icon { padding-right: 44px; }
  .inp-icon {
    position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
    font-size: 15px; cursor: pointer; background: none; border: none;
    color: var(--muted); padding: 2px 4px; transition: color 0.2s; line-height: 1;
  }
  .inp-icon:hover { color: var(--text); }

  .row-between { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .remember { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); cursor: pointer; user-select: none; }
  .checkbox {
    width: 16px; height: 16px; background: rgba(255,255,255,0.04);
    border: 1px solid var(--border); border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: all 0.2s; cursor: pointer; font-size: 10px;
  }
  .checkbox.checked { background: rgba(79,248,210,0.15); border-color: rgba(79,248,210,0.5); color: var(--accent); }
  .forgot {
    font-size: 12px; color: var(--accent); background: none; border: none;
    cursor: pointer; font-family: 'DM Mono', monospace; padding: 0;
    border-bottom: 1px solid transparent; transition: border-color 0.2s;
  }
  .forgot:hover { border-bottom-color: var(--accent); }

  .btn {
    width: 100%; padding: 14px; background: var(--accent); color: #080b12;
    border: none; border-radius: 10px; font-family: 'Syne', sans-serif;
    font-size: 13px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
    cursor: pointer; transition: all 0.2s;
  }
  .btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .btn:active { transform: scale(0.98); }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
  .btn.success { background: rgba(79,248,210,0.9); }

  .divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; color: var(--muted); font-size: 11px; }
  .divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  .signup-row { text-align: center; font-size: 12px; color: var(--muted);margin-top: 20px; }
  .signup-link {
    color: var(--accent); background: none; border: none; cursor: pointer;
    font-family: 'DM Mono', monospace; font-size: 12px; padding: 0;
    border-bottom: 1px solid transparent; transition: border-color 0.2s;
  }
  .signup-link:hover { border-bottom-color: var(--accent); }

  .spinner {
    display: inline-block; width: 13px; height: 13px;
    border: 2px solid rgba(8,11,18,0.3); border-top-color: #080b12;
    border-radius: 50%; animation: spin 0.7s linear infinite;
    vertical-align: middle; margin-right: 6px;
  }

  .status-bar {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    padding: 10px; border-top: 1px solid var(--border);
    font-size: 10px; letter-spacing: 0.1em; color: var(--muted);
  }
  .status-dot { width: 5px; height: 5px; background: var(--accent); border-radius: 50%; animation: pulse 2s infinite; }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 480px) {
    .card-top, .card-body { padding-left: 24px; padding-right: 24px; }
    .social-row { grid-template-columns: 1fr; }
  }
`;

export default function LoginPage({ onLogin, onGoSignup, onGoForgot }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      // ── Connect to your Django backend ──────────────────────────────────
      const res = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => onLogin && onLogin(username.trim()), 1000);
      } else {
        const data = await res.json();
        setError(data.error || 'Invalid username or password.');
      }
    } catch {
      setError('Cannot connect to server. Make sure Django is running.');
    }

    setLoading(false);
  };

  const handleKeyDown = (e, next) => {
    if (e.key === 'Enter') next ? next() : handleLogin();
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="bg-grid" />
      <div className="bg-glow" />
      <div className="bg-glow2" />

      <div className="login-wrapper">
        <div className="login-card">

          {/* ── Top ── */}
          <div className="card-top">
            <div className="logo-wrap">
              <div className="logo-icon">⛟</div>
              <div className="logo-ping" />
            </div>
            <h1>Welcome Back</h1>
            <p>Sign in to your Supply Chain account</p>
          </div>

          {/* ── Body ── */}
          <div className="card-body">

            {error && <div className="alert error">⚠ {error}</div>}
            {success && <div className="alert success">✓ Login successful! Redirecting…</div>}

            <div className="field">
              <label>Username</label>
              <input
                className="inp"
                type="text"
                placeholder="Enter your username"
                autoComplete="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => handleKeyDown(e, () => document.getElementById('pw-input')?.focus())}
              />
            </div>

            <div className="field">
              <label>Password</label>
              <div className="input-wrap">
                <input
                  id="pw-input"
                  className="inp has-icon"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => handleKeyDown(e)}
                />
                <button
                  type="button"
                  className="inp-icon"
                  onClick={() => setShowPw(p => !p)}
                  tabIndex={-1}
                >
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="row-between">
              <div className="remember" onClick={() => setRemember(p => !p)}>
                <div className={`checkbox${remember ? ' checked' : ''}`}>
                  {remember ? '✓' : ''}
                </div>
                Remember me
              </div>
              <button className="forgot" onClick={onGoForgot}>
                Forgot password?
              </button>
            </div>

            <button
              className={`btn${success ? ' success' : ''}`}
              onClick={handleLogin}
              disabled={loading || success}
            >
              {loading
                ? <><span className="spinner" />Signing in…</>
                : success
                  ? '✓ Success!'
                  : 'Sign In →'}
            </button>

            
            
            <div className="signup-row">
              Don't have an account?{' '}
              <button className="signup-link" onClick={onGoSignup}>
                Sign Up
              </button>
            </div>
          </div>

          {/* ── Status bar ── */}
          <div className="status-bar">
            <div className="status-dot" />
            SECURE CONNECTION · SSL ENCRYPTED
          </div>

        </div>
      </div>
    </>
  );
}
