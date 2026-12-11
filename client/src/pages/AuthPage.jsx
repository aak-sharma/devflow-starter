import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Workflow, ArrowRight, Github, ShieldCheck, Users, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Field } from '../components/UI';
import { apiError } from '../api/http';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/" replace/>;
  const set = (key, value) => setForm(p => ({ ...p, [key]: value }));
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError('');
    try { await (isRegister ? register(form) : login({ email: form.email, password: form.password })); navigate('/'); }
    catch (err) { setError(apiError(err)); } finally { setLoading(false); }
  }
  return <div className="auth-shell">
    <section className="auth-visual"><div className="auth-brand"><div className="brand-mark"><Workflow size={20}/></div><span>devflow<span className="brand-dot">.</span></span></div><div className="auth-hero"><div className="eyebrow"><span/> YOUR TEAM. IN SYNC.</div><h1>Less chaos.<br/><em>More flow.</em></h1><p>A focused workspace to plan projects, track issues and ship great work together.</p><div className="auth-feature"><span><Zap size={17}/></span><div><strong>Move work forward</strong><small>Simple workflows that keep everyone aligned.</small></div></div><div className="auth-feature"><span><Users size={17}/></span><div><strong>One team workspace</strong><small>Projects, tasks and conversations in one place.</small></div></div><div className="auth-feature"><span><ShieldCheck size={17}/></span><div><strong>Work with confidence</strong><small>Your projects stay scoped to your team.</small></div></div></div><div className="auth-visual-footer">© 2026 DevFlow · Made for teams that build</div></section>
    <section className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><div className="brand-mark"><Workflow size={20}/></div><span>devflow<span className="brand-dot">.</span></span></div><div className="auth-heading"><span className="eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>{isRegister ? 'Create your account' : 'Sign in to DevFlow'}</h2><p>{isRegister ? 'Start managing your projects with clarity.' : 'Enter your details to access your workspace.'}</p></div>
      <form className="auth-form" onSubmit={submit}>{isRegister && <Field label="Full name"><input required minLength="2" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your name" autoComplete="name"/></Field>}<Field label="Email address"><input required type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@company.com" autoComplete="email"/></Field><Field label="Password" hint={isRegister ? 'Use at least 8 characters.' : undefined}><input required minLength={isRegister ? 8 : 1} type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Enter your password" autoComplete={isRegister ? 'new-password' : 'current-password'}/></Field>{error && <div className="alert alert-error">{error}</div>}<Button type="submit" block loading={loading}>{isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={16}/></Button></form>
      <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to DevFlow?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p><div className="auth-note"><ShieldCheck size={14}/> Secure access to your workspace</div></div></section>
  </div>;
}
