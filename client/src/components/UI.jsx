import { LoaderCircle, Plus, X } from 'lucide-react';

export function Loader({ label = 'Loading' }) { return <div className="loader-wrap"><LoaderCircle className="spin" size={24}/><span>{label}…</span></div>; }
export function Button({ children, variant = 'primary', size = '', loading = false, className = '', ...props }) {
  return <button {...props} className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`} disabled={loading || props.disabled}>{loading && <LoaderCircle className="spin" size={16}/>}{children}</button>;
}
export function Modal({ title, subtitle, onClose, children, wide = false }) {
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><header className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={19}/></button></header>{children}</section></div>;
}
export function EmptyState({ icon: Icon = Plus, title, description, action }) { return <div className="empty-state"><div className="empty-icon"><Icon size={25}/></div><h3>{title}</h3><p>{description}</p>{action}</div>; }
export function Avatar({ name = 'U', size = 'md' }) { const initials = name.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase(); return <span className={`avatar avatar-${size}`}>{initials || 'U'}</span>; }
export function Field({ label, hint, error, children }) { return <label className="field"><span className="field-label">{label}</span>{children}{hint && <small className="field-hint">{hint}</small>}{error && <small className="field-error">{error}</small>}</label>; }
