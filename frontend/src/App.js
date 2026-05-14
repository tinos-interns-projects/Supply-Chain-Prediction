import { useState } from 'react';
import axios from 'axios';
import LoginPage from './LoginPage'; // ← imported from new file
 
// ─── Sign Up & Forgot pages remain here (or extract similarly) ────────────────
 
const fields = [
  { label: 'Order Date',       name: 'Order Date',       placeholder: 'DD-MM-YYYY',         type: 'text'   },
  { label: 'Carrier',          name: 'Carrier',           placeholder: 'e.g. V444_0',         type: 'text'   },
  { label: 'Origin Port',      name: 'Origin Port',       placeholder: 'e.g. PORT04',         type: 'text'   },
  { label: 'Destination Port', name: 'Destination Port',  placeholder: 'e.g. PORT09',         type: 'text'   },
  { label: 'Service Level',    name: 'Service Level',     placeholder: 'e.g. DTP, CRF, DTD',  type: 'text'   },
  { label: 'Plant Code',       name: 'Plant Code',        placeholder: 'e.g. PLANT03',        type: 'text'   },
  { label: 'Customer',         name: 'Customer',          placeholder: 'e.g. V55645',         type: 'text'   },
  { label: 'TPT (days)',       name: 'TPT',               placeholder: 'e.g. 2',              type: 'number' },
  { label: 'Weight (kg)',      name: 'Weight',            placeholder: 'e.g. 6.5',            type: 'number' },
  { label: 'Unit Quantity',    name: 'Unit quantity',     placeholder: 'e.g. 600',            type: 'number' },
];
 
// ─── Shared CSS ───────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080b12; --panel: #0d1220; --border: rgba(255,255,255,0.07);
    --accent: #4ff8d2; --late: #ff5e5e; --ontime: #4ff8d2;
    --text: #e8edf5; --muted: #5a6478;
  }
  body { background: var(--bg); font-family: 'DM Mono', monospace; color: var(--text); min-height: 100vh; overflow-x: hidden; }
  .bg-grid {
    position: fixed; inset: 0;
    background-image: linear-gradient(rgba(79,248,210,0.03) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(79,248,210,0.03) 1px, transparent 1px);
    background-size: 40px 40px; pointer-events: none; z-index: 0;
  }
  .bg-glow {
    position: fixed; top: -200px; left: 50%; transform: translateX(-50%);
    width: 800px; height: 600px;
    background: radial-gradient(ellipse, rgba(123,97,255,0.12) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }
 
  /* ── AUTH SHARED ── */
  .auth-wrapper { position: relative; z-index: 1; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .auth-card { background: var(--panel); border: 1px solid var(--border); border-radius: 28px; width: 100%; max-width: 420px; overflow: hidden; box-shadow: 0 40px 80px rgba(0,0,0,0.5); animation: fadeUp 0.5s ease forwards; }
  .auth-top { padding: 36px 40px 28px; border-bottom: 1px solid var(--border); text-align: center; }
  .auth-logo { width: 52px; height: 52px; background: rgba(79,248,210,0.1); border: 1px solid rgba(79,248,210,0.2); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; margin: 0 auto 18px; }
  .auth-top h1 { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; background: linear-gradient(135deg, #fff 30%, var(--accent) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: 6px; }
  .auth-top p { color: var(--muted); font-size: 12px; letter-spacing: 0.04em; }
  .auth-body { padding: 28px 40px 36px; }
  .auth-field { margin-bottom: 18px; }
  .auth-field label { display: block; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 7px; }
  .input-wrap { position: relative; }
  .auth-input { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 10px; padding: 11px 16px; color: var(--text); font-family: 'DM Mono', monospace; font-size: 13px; outline: none; transition: border-color 0.2s, background 0.2s; }
  .auth-input:focus { border-color: rgba(79,248,210,0.4); background: rgba(79,248,210,0.03); }
  .auth-input::placeholder { color: var(--muted); }
  .auth-input.error { border-color: rgba(255,94,94,0.5); background: rgba(255,94,94,0.04); }
  .auth-input.pw-pad { padding-right: 42px; }
  .toggle-pw { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--muted); cursor: pointer; font-size: 13px; padding: 2px 4px; transition: color 0.2s; }
  .toggle-pw:hover { color: var(--text); }
  .field-error { font-size: 11px; color: var(--late); margin-top: 5px; }
  .auth-alert { padding: 11px 14px; border-radius: 8px; font-size: 12px; margin-bottom: 16px; }
  .auth-alert.error { background: rgba(255,94,94,0.08); border: 1px solid rgba(255,94,94,0.25); color: var(--late); }
  .auth-alert.success { background: rgba(79,248,210,0.08); border: 1px solid rgba(79,248,210,0.25); color: var(--accent); }
  .primary-btn { width: 100%; padding: 13px; background: var(--accent); color: #080b12; border: none; border-radius: 10px; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; margin-top: 6px; }
  .primary-btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .primary-btn:active { transform: scale(0.98); }
  .primary-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .link-row { text-align: center; margin-top: 16px; font-size: 12px; color: var(--muted); }
  .auth-link { color: var(--accent); text-decoration: none; cursor: pointer; border-bottom: 1px solid transparent; transition: border-color 0.2s; background: none; border-top: none; border-left: none; border-right: none; font-family: 'DM Mono', monospace; font-size: 12px; padding: 0; }
  .auth-link:hover { border-bottom-color: var(--accent); }
  .divider { display: flex; align-items: center; gap: 12px; margin: 16px 0; color: var(--muted); font-size: 11px; }
  .divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .forgot-link-row { text-align: right; margin-top: -6px; margin-bottom: 14px; }
  .pw-strength { margin-top: 8px; }
  .pw-bars { display: flex; gap: 4px; margin-bottom: 4px; }
  .pw-bar { flex: 1; height: 3px; border-radius: 100px; background: rgba(255,255,255,0.08); transition: background 0.3s; }
  .pw-bar.weak { background: #ff5e5e; }
  .pw-bar.fair { background: #ffbd2e; }
  .pw-bar.strong { background: #4ff8d2; }
  .pw-label { font-size: 10px; letter-spacing: 0.06em; }
  .back-btn { display: flex; align-items: center; gap: 6px; color: var(--muted); font-size: 12px; cursor: pointer; margin-bottom: 20px; background: none; border: none; padding: 0; font-family: 'DM Mono', monospace; transition: color 0.2s; }
  .back-btn:hover { color: var(--text); }
  .info-box { background: rgba(79,248,210,0.05); border: 1px solid rgba(79,248,210,0.12); border-radius: 10px; padding: 14px 16px; font-size: 12px; color: var(--muted); line-height: 1.8; margin-bottom: 18px; }
  .info-box strong { color: var(--accent); }
  .code-display { color: var(--accent); letter-spacing: 0.2em; font-size: 18px; font-family: 'Syne', sans-serif; font-weight: 800; }
  @keyframes shake { 0%,100%{transform:translateX(0);} 20%,60%{transform:translateX(-6px);} 40%,80%{transform:translateX(6px);} }
  .shake { animation: shake 0.4s ease; }
 
  /* ── PREDICTOR ── */
  .wrapper { position: relative; z-index: 1; max-width: 960px; margin: 0 auto; padding: 48px 24px 80px; }
  .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 48px; animation: fadeUp 0.5s ease forwards; }
  .topbar-left { display: flex; align-items: center; gap: 12px; }
  .topbar-logo { width: 36px; height: 36px; background: rgba(79,248,210,0.1); border: 1px solid rgba(79,248,210,0.2); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; }
  .topbar-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; }
  .topbar-user { display: flex; align-items: center; gap: 10px; }
  .user-badge { padding: 6px 14px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 100px; font-size: 12px; color: var(--muted); }
  .logout-btn { padding: 8px 16px; background: transparent; border: 1px solid var(--border); border-radius: 8px; color: var(--muted); font-family: 'DM Mono', monospace; font-size: 12px; cursor: pointer; transition: all 0.2s; }
  .logout-btn:hover { border-color: var(--late); color: var(--late); }
  .page-header { text-align: center; margin-bottom: 40px; animation: fadeUp 0.6s ease 0.1s both; }
  .header-badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(79,248,210,0.08); border: 1px solid rgba(79,248,210,0.2); border-radius: 100px; padding: 6px 16px; font-size: 11px; letter-spacing: 0.15em; color: var(--accent); text-transform: uppercase; margin-bottom: 20px; }
  .header-badge span { width: 6px; height: 6px; background: var(--accent); border-radius: 50%; animation: pulse 2s infinite; }
  .page-header h1 { font-family: 'Syne', sans-serif; font-size: clamp(28px,4vw,48px); font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; background: linear-gradient(135deg, #fff 30%, var(--accent) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: 12px; }
  .page-header p { color: var(--muted); font-size: 13px; letter-spacing: 0.05em; }
  .stats-row { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-bottom: 24px; animation: fadeUp 0.6s ease 0.2s both; }
  .stat-card { background: var(--panel); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
  .stat-card-label { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
  .stat-card-value { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 700; color: var(--accent); }
  .main-card { background: var(--panel); border: 1px solid var(--border); border-radius: 24px; overflow: hidden; animation: fadeUp 0.6s ease 0.3s both; box-shadow: 0 40px 80px rgba(0,0,0,0.4); }
  .card-header { padding: 20px 32px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 8px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .card-title { font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-left: 8px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--border); }
  .field { background: var(--panel); padding: 20px 24px; position: relative; transition: background 0.2s; }
  .field:hover { background: rgba(255,255,255,0.02); }
  .field:focus-within { background: rgba(79,248,210,0.03); }
  .field label { display: block; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; font-weight: 500; }
  .field input { width: 100%; background: transparent; border: none; outline: none; color: var(--text); font-family: 'DM Mono', monospace; font-size: 14px; }
  .field input::placeholder { color: rgba(90,100,120,0.6); }
  .field-line { position: absolute; bottom: 0; left: 24px; right: 24px; height: 1px; background: var(--accent); transform: scaleX(0); transform-origin: left; transition: transform 0.3s ease; }
  .field:focus-within .field-line { transform: scaleX(1); }
  .card-footer { padding: 24px 32px; border-top: 1px solid var(--border); display: flex; gap: 12px; }
  .predict-btn { flex: 1; padding: 16px 32px; background: var(--accent); color: #080b12; border: none; border-radius: 12px; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; }
  .predict-btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .predict-btn:active { transform: scale(0.98); }
  .predict-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .clear-btn { padding: 16px 24px; background: transparent; color: var(--muted); border: 1px solid var(--border); border-radius: 12px; font-family: 'DM Mono', monospace; font-size: 12px; cursor: pointer; transition: all 0.2s; }
  .clear-btn:hover { border-color: var(--muted); color: var(--text); }
  .result-panel { margin-top: 24px; border-radius: 20px; border: 1px solid var(--border); overflow: hidden; animation: fadeUp 0.5s ease forwards; }
  .result-header { padding: 28px 32px; display: flex; align-items: center; gap: 20px; }
  .result-icon { width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 28px; flex-shrink: 0; }
  .result-text h2 { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 800; margin-bottom: 4px; }
  .result-text p { font-size: 12px; color: var(--muted); letter-spacing: 0.05em; }
  .result-stats { padding: 20px 32px; border-top: 1px solid var(--border); display: flex; align-items: center; gap: 24px; }
  .stat-label { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }
  .stat-value { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; }
  .prob-bar-track { flex: 1; height: 6px; background: rgba(255,255,255,0.06); border-radius: 100px; overflow: hidden; }
  .prob-bar-fill { height: 100%; border-radius: 100px; transition: width 1s cubic-bezier(0.4,0,0.2,1); }
  .error-box { margin-top: 16px; padding: 16px 20px; background: rgba(255,94,94,0.08); border: 1px solid rgba(255,94,94,0.2); border-radius: 12px; color: var(--late); font-size: 13px; }
  .spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(8,11,18,0.3); border-top-color: #080b12; border-radius: 50%; animation: spin 0.7s linear infinite; margin-right: 8px; vertical-align: middle; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 640px) {
    .form-grid { grid-template-columns: 1fr; }
    .stats-row { grid-template-columns: 1fr; }
    .result-stats { flex-direction: column; align-items: flex-start; }
    .topbar { flex-direction: column; gap: 12px; align-items: flex-start; }
  }
`;
 
// ─── Helpers ──────────────────────────────────────────────────────────────────
function pwStrength(pw) {
  if (!pw) return { score: 0, label: 'Enter a password', color: 'var(--muted)' };
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (score === 1) return { score: 1, label: 'Weak',   color: '#ff5e5e' };
  if (score === 2) return { score: 2, label: 'Fair',   color: '#ffbd2e' };
  return              { score: 3, label: 'Strong', color: '#4ff8d2' };
}
 
function TogglePw({ show, onToggle }) {
  return (
    <button type="button" className="toggle-pw" onClick={onToggle}>
      {show ? '🙈' : '👁'}
    </button>
  );
}
 
// ─── SIGN UP PAGE ─────────────────────────────────────────────────────────────
function SignupPage({ onGoLogin }) {
  const [name,    setName]    = useState('');
  const [user,    setUser]    = useState('');
  const [pw,      setPw]      = useState('');
  const [pw2,     setPw2]     = useState('');
  const [showPw,  setShowPw]  = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState('');
 
  const strength = pwStrength(pw);
 
  const validate = () => {
    const e = {};
    if (!name.trim())   e.name = 'Name is required.';
    if (!user.trim())   e.user = 'Username is required.';
    if (pw.length < 6)  e.pw   = 'Password must be at least 6 characters.';
    if (pw !== pw2)     e.pw2  = 'Passwords do not match.';
    return e;
  };
 
  const handleSignup = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    try {
      await axios.post('http://localhost:8000/api/register/', {
        username: user.trim(), password: pw, name: name.trim()
      });
      setSuccess(`Account created for "${user.trim()}"! Redirecting to login…`);
      setTimeout(() => onGoLogin(), 1800);
    } catch (err) {
      setErrors({ user: err.response?.data?.error || 'Registration failed.' });
    }
  };
 
  return (
    <>
      <style>{CSS}</style>
      <div className="bg-grid" /><div className="bg-glow" />
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-top">
            <div className="auth-logo">✦</div>
            <h1>Create Account</h1>
            <p>Join to access the supply chain predictor</p>
          </div>
          <div className="auth-body">
            {success && <div className="auth-alert success">✓ {success}</div>}
            <div className="auth-field">
              <label>Full Name</label>
              <input className={`auth-input${errors.name ? ' error' : ''}`}
                placeholder="e.g. Alex Johnson" value={name}
                onChange={e => setName(e.target.value)} />
              {errors.name && <div className="field-error">{errors.name}</div>}
            </div>
            <div className="auth-field">
              <label>Username</label>
              <input className={`auth-input${errors.user ? ' error' : ''}`}
                placeholder="Choose a username" value={user}
                onChange={e => setUser(e.target.value)} />
              {errors.user && <div className="field-error">{errors.user}</div>}
            </div>
            <div className="auth-field">
              <label>Password</label>
              <div className="input-wrap">
                <input className={`auth-input pw-pad${errors.pw ? ' error' : ''}`}
                  type={showPw ? 'text' : 'password'} placeholder="Min 6 characters"
                  value={pw} onChange={e => setPw(e.target.value)} />
                <TogglePw show={showPw} onToggle={() => setShowPw(p => !p)} />
              </div>
              <div className="pw-strength">
                <div className="pw-bars">
                  {[1,2,3].map(i => (
                    <div key={i} className={`pw-bar${strength.score >= i
                      ? strength.score === 1 ? ' weak' : strength.score === 2 ? ' fair' : ' strong'
                      : ''}`} />
                  ))}
                </div>
                <div className="pw-label" style={{color: strength.color}}>{strength.label}</div>
              </div>
              {errors.pw && <div className="field-error">{errors.pw}</div>}
            </div>
            <div className="auth-field">
              <label>Confirm Password</label>
              <div className="input-wrap">
                <input className={`auth-input pw-pad${errors.pw2 ? ' error' : ''}`}
                  type={showPw2 ? 'text' : 'password'} placeholder="Re-enter password"
                  value={pw2} onChange={e => setPw2(e.target.value)} />
                <TogglePw show={showPw2} onToggle={() => setShowPw2(p => !p)} />
              </div>
              {errors.pw2 && <div className="field-error">{errors.pw2}</div>}
            </div>
            <button className="primary-btn" onClick={handleSignup} disabled={!!success}>
              Create Account →
            </button>
            <div className="link-row" style={{marginTop:16}}>
              Already have an account?{' '}
              <button className="auth-link" onClick={() => onGoLogin()}>Sign In</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── FORGOT PASSWORD PAGE ─────────────────────────────────────────────────────
function ForgotPage({ onGoLogin }) {
  const [step,     setStep]     = useState('request');
  const [username, setUsername] = useState('');
  const [code,     setCode]     = useState('');
  const [newPw,    setNewPw]    = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [errors,   setErrors]   = useState({});
  const [resetCode]= useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [target,   setTarget]   = useState('');
 
  const handleRequest = () => {
    if (!username.trim()) { setErrors({ username: 'Username is required.' }); return; }
    setErrors({});
    setTarget(username.trim());
    setStep('reset');
  };
 
  const handleReset = async () => {
    const e = {};
    if (code !== resetCode) e.code = 'Incorrect code. Try again.';
    if (newPw.length < 6)   e.pw   = 'Password must be at least 6 characters.';
    if (Object.keys(e).length) { setErrors(e); return; }
    try {
      await axios.post('http://localhost:8000/api/change-password/', {
        username: target, new_password: newPw
      });
      setStep('done');
    } catch {
      setErrors({ code: 'Failed to reset. Please try again.' });
    }
  };
 
  return (
    <>
      <style>{CSS}</style>
      <div className="bg-grid" /><div className="bg-glow" />
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-top">
            <div className="auth-logo">🔑</div>
            <h1>Reset Password</h1>
            <p>Recover access to your account</p>
          </div>
          <div className="auth-body">
            <button className="back-btn" onClick={() => onGoLogin()}>← Back to Sign In</button>
            {step === 'request' && (
              <>
                <div className="info-box">
                  Enter your <strong>username</strong>. A reset code will be generated.
                </div>
                <div className="auth-field">
                  <label>Username</label>
                  <input className={`auth-input${errors.username ? ' error' : ''}`}
                    placeholder="Your username" value={username}
                    onChange={e => setUsername(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleRequest()} />
                  {errors.username && <div className="field-error">{errors.username}</div>}
                </div>
                <button className="primary-btn" onClick={handleRequest}>Send Reset Code →</button>
              </>
            )}
            {step === 'reset' && (
              <>
                <div className="auth-alert success" style={{display:'block', marginBottom:16}}>
                  ✓ Reset code generated for <strong>{target}</strong>
                </div>
                <div className="info-box">
                  Demo reset code: <span className="code-display">{resetCode}</span><br />
                  In production this would be emailed to you.
                </div>
                <div className="auth-field">
                  <label>Reset Code</label>
                  <input className={`auth-input${errors.code ? ' error' : ''}`}
                    placeholder="6-digit code" maxLength={6} value={code}
                    onChange={e => setCode(e.target.value)} />
                  {errors.code && <div className="field-error">{errors.code}</div>}
                </div>
                <div className="auth-field">
                  <label>New Password</label>
                  <div className="input-wrap">
                    <input className={`auth-input pw-pad${errors.pw ? ' error' : ''}`}
                      type={showPw ? 'text' : 'password'} placeholder="Min 6 characters"
                      value={newPw} onChange={e => setNewPw(e.target.value)} />
                    <TogglePw show={showPw} onToggle={() => setShowPw(p => !p)} />
                  </div>
                  {errors.pw && <div className="field-error">{errors.pw}</div>}
                </div>
                <button className="primary-btn" onClick={handleReset}>Reset Password →</button>
              </>
            )}
            {step === 'done' && (
              <>
                <div className="auth-alert success" style={{display:'block', marginBottom:16}}>
                  ✓ Password updated successfully!
                </div>
                <div className="info-box">
                  Your new password has been set for <strong>{target}</strong>. You can now sign in.
                </div>
                <button className="primary-btn" onClick={() => onGoLogin()}>Back to Sign In →</button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── PREDICTOR PAGE ───────────────────────────────────────────────────────────
function PredictorPage({ username, onLogout }) {
  const [form, setForm] = useState({
    'Order Date': '', 'Carrier': '', 'Origin Port': '',
    'Destination Port': '', 'Service Level': '', 'Plant Code': '',
    'Customer': '', 'TPT': '', 'Weight': '', 'Unit quantity': ''
  });
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
 
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
 
  const handlePredict = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await axios.post('http://localhost:8000/api/predict/', {
        ...form,
        'TPT'          : parseInt(form['TPT']),
        'Weight'       : parseFloat(form['Weight']),
        'Unit quantity': parseInt(form['Unit quantity'])
      });
      setResult(res.data);
    } catch { setError('Connection failed. Make sure Django server is running.'); }
    setLoading(false);
  };
 
  const handleClear = () => {
    setForm(Object.fromEntries(Object.keys(form).map(k => [k, ''])));
    setResult(null); setError(null);
  };
 
  const isLate = result?.prediction === 1;
 
  return (
    <>
      <style>{CSS}</style>
      <div className="bg-grid" /><div className="bg-glow" />
      <div className="wrapper">
        <div className="topbar">
          <div className="topbar-left">
            <div className="topbar-logo">⛟</div>
            <div className="topbar-title">Supply Chain Predictor</div>
          </div>
          <div className="topbar-user">
            <div className="user-badge">👤 {username}</div>
            <button className="logout-btn" onClick={onLogout}>Logout</button>
          </div>
        </div>
        <div className="page-header">
          <div className="header-badge"><span />AI Powered Prediction</div>
          <h1>Supply Chain<br />Risk Predictor</h1>
          <p>Enter order details to predict late delivery probability</p>
        </div>
        <div className="stats-row">
          {[['Model','XGBoost'],['Training Data','9,215'],['Features','12']].map(([l,v]) => (
            <div className="stat-card" key={l}>
              <div className="stat-card-label">{l}</div>
              <div className="stat-card-value">{v}</div>
            </div>
          ))}
        </div>
        <div className="main-card">
          <div className="card-header">
            <div className="dot" style={{background:'#ff5e5e'}} />
            <div className="dot" style={{background:'#ffbd2e'}} />
            <div className="dot" style={{background:'#4ff8d2'}} />
            <div className="card-title">Order Details</div>
          </div>
          <div className="form-grid">
            {fields.map((f) => (
              <div className="field" key={f.name}>
                <label>{f.label}</label>
                <input name={f.name} type={f.type} placeholder={f.placeholder}
                  value={form[f.name]} onChange={handleChange} />
                <div className="field-line" />
              </div>
            ))}
          </div>
          <div className="card-footer">
            <button className="predict-btn" onClick={handlePredict} disabled={loading}>
              {loading ? <><span className="spinner" />Analyzing...</> : '→ Run Prediction'}
            </button>
            <button className="clear-btn" onClick={handleClear}>Clear</button>
          </div>
        </div>
        {error && <div className="error-box">⚠ {error}</div>}
        {result && (
          <div className="result-panel" style={{
            background: isLate
              ? 'linear-gradient(135deg,rgba(255,94,94,0.06) 0%,var(--panel) 60%)'
              : 'linear-gradient(135deg,rgba(79,248,210,0.06) 0%,var(--panel) 60%)',
            borderColor: isLate ? 'rgba(255,94,94,0.2)' : 'rgba(79,248,210,0.2)'
          }}>
            <div className="result-header">
              <div className="result-icon"
                style={{background: isLate ? 'rgba(255,94,94,0.12)' : 'rgba(79,248,210,0.12)'}}>
                {isLate ? '🚨' : '✅'}
              </div>
              <div className="result-text">
                <h2 style={{color: isLate ? 'var(--late)' : 'var(--ontime)'}}>
                  {isLate ? 'Late Shipment Expected' : 'On Time Delivery Expected'}
                </h2>
                <p>{isLate
                  ? 'High risk detected — review order parameters'
                  : 'Low risk detected — shipment looks good'}
                </p>
              </div>
            </div>
            <div className="result-stats">
              <div>
                <div className="stat-label">Late Probability</div>
                <div className="stat-value" style={{color: isLate ? 'var(--late)' : 'var(--ontime)'}}>
                  {result.probability}%
                </div>
              </div>
              <div className="prob-bar-track">
                <div className="prob-bar-fill" style={{
                  width: `${result.probability}%`,
                  background: isLate
                    ? 'linear-gradient(90deg,#ff5e5e,#ff9b9b)'
                    : 'linear-gradient(90deg,#4ff8d2,#7bfde0)'
                }} />
              </div>
              
            </div>
          </div>
        )}
      </div>
    </>
  );
}
 
// ─── ROOT APP ─────────────────────────────────────────────────────────────────
// NOTE: LoginPage is now imported from ./LoginPage.jsx
// SignupPage and ForgotPage no longer need users/onAddUser/onUpdatePassword props
// — all user management is handled by the Django backend
export default function App() {
  const [screen,   setScreen]   = useState('login'); // 'login' | 'signup' | 'forgot' | 'app'
  const [loggedIn, setLoggedIn] = useState(null);
 
  if (screen === 'app')
    return (
      <PredictorPage
        username={loggedIn}
        onLogout={() => { setLoggedIn(null); setScreen('login'); }}
      />
    );
 
  if (screen === 'signup')
    return (
      <SignupPage
        onGoLogin={() => setScreen('login')}
      />
    );
 
  if (screen === 'forgot')
    return (
      <ForgotPage
        onGoLogin={() => setScreen('login')}
      />
    );
 
  // default: login — uses the new LoginPage.jsx component
  return (
    <LoginPage
      onLogin={(u) => { setLoggedIn(u); setScreen('app'); }}
      onGoSignup={() => setScreen('signup')}
      onGoForgot={() => setScreen('forgot')}
    />
  );
}
 


