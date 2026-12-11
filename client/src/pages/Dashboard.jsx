import { useEffect, useState } from 'react';
import { ArrowRight, AlertCircle, ArrowUpRight, CheckCircle2, CircleDot, Clock3, FolderKanban, Plus, Sparkles, Target, TrendingUp, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import { apiError } from '../api/http';
import http from '../api/http';
import { useAuth } from '../context/AuthContext';
import { Avatar, Button, EmptyState, Loader } from '../components/UI';

const statusLabels = { todo: 'To do', 'in-progress': 'In progress', review: 'In review', done: 'Done' };
function StatCard({ label, value, icon: Icon, tone, hint }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value ?? '—'}</div><div className="stat-hint">{hint}</div></div>; }
export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { http.get('/dashboard').then(r => setData(r.data)).catch(e => setError(apiError(e))).finally(() => setLoading(false)); }, []);
  if (loading) return <Loader label="Loading your overview"/>;
  const s = data?.stats;
  const firstName = user?.name?.split(' ')[0] || 'there';
  return <div className="dashboard-page">
    <section className="welcome-row"><div><div className="eyebrow"><span/> YOUR WORKSPACE AT A GLANCE</div><h1>Good to see you, {firstName} <span className="wave">✦</span></h1><p>Here’s what’s happening across your projects today.</p></div><Link to="/projects" className="btn btn-primary"><Plus size={16}/> New project</Link></section>
    {error && <div className="alert alert-error">{error}</div>}
    <section className="stat-grid"><StatCard label="Active projects" value={s?.projects ?? 0} icon={FolderKanban} tone="purple" hint="Projects you’re part of"/><StatCard label="Open issues" value={(s?.total ?? 0) - (s?.done ?? 0)} icon={CircleDot} tone="blue" hint={`${s?.done ?? 0} completed so far`}/><StatCard label="In progress" value={s?.inProgress ?? 0} icon={Zap} tone="orange" hint="Work currently moving"/><StatCard label="Overdue" value={s?.overdue ?? 0} icon={AlertCircle} tone="rose" hint={`${s?.bugs ?? 0} open bugs across projects`}/></section>
    <section className="dashboard-grid"><div className="panel recent-panel"><div className="panel-head"><div><h2>Recently updated</h2><p>The latest movement across your workspace</p></div><Link to="/projects" className="text-link">View projects <ArrowRight size={14}/></Link></div>{data?.recentTasks?.length ? <div className="recent-list">{data.recentTasks.map(task => <Link className="recent-item" to={`/projects/${task.project?._id}`} key={task._id}><span className={`issue-type ${task.type}`}><span>{task.type === 'bug' ? '⌁' : '◇'}</span></span><div className="recent-main"><strong>{task.title}</strong><small>{task.project?.key} · {task.project?.name}</small></div><span className={`status-pill status-${task.status}`}>{statusLabels[task.status]}</span><div className="recent-assignee">{task.assignee ? <Avatar name={task.assignee.name} size="sm"/> : <span className="unassigned">—</span>}</div><span className="recent-time">{formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}</span></Link>)}</div> : <EmptyState icon={FolderKanban} title="Your workspace is ready" description="Create your first project and add issues to see activity here." action={<Link to="/projects" className="btn btn-primary"><Plus size={15}/> Create a project</Link>}/>}</div>
      <div className="right-stack"><div className="panel progress-panel"><div className="panel-head"><div><h2>Delivery snapshot</h2><p>Across all your projects</p></div><Target size={18} className="muted-icon"/></div><div className="progress-visual"><div className="progress-ring" style={{ '--progress': `${s?.total ? (s.done / s.total) * 100 : 0}%` }}><div><strong>{s?.total ? Math.round((s.done / s.total) * 100) : 0}%</strong><small>complete</small></div></div></div><div className="progress-legend"><div><span className="legend-dot done-dot"/>Completed <strong>{s?.done ?? 0}</strong></div><div><span className="legend-dot progress-dot"/>In progress <strong>{s?.inProgress ?? 0}</strong></div><div><span className="legend-dot todo-dot"/>In review <strong>{s?.review ?? 0}</strong></div></div></div><div className="tip-card"><div className="tip-spark"><Sparkles size={17}/></div><div><strong>Keep momentum going</strong><p>Break bigger work into smaller issues and keep statuses up to date.</p><Link to="/projects">Go to your projects <ArrowUpRight size={13}/></Link></div></div></div></section>
  </div>;
}
