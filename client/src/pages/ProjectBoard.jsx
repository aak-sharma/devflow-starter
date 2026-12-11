import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bug, CalendarDays, ChevronDown, CircleDot, Filter, Plus, Search, SlidersHorizontal, Users, X } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import http, { apiError } from '../api/http';
import { Avatar, Button, EmptyState, Loader } from '../components/UI';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../context/AuthContext';

const columns = [{ key: 'todo', label: 'To do', color: 'gray' }, { key: 'in-progress', label: 'In progress', color: 'blue' }, { key: 'review', label: 'In review', color: 'orange' }, { key: 'done', label: 'Done', color: 'green' }];
export default function ProjectBoard() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [newStatus, setNewStatus] = useState('todo');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showMembers, setShowMembers] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  async function load() { setLoading(true); try { const { data } = await http.get(`/tasks/project/${projectId}`); setTasks(data.tasks); setProject(data.project); setError(''); } catch (e) { setError(apiError(e)); } finally { setLoading(false); } }
  useEffect(() => { load(); }, [projectId]);
  const filtered = useMemo(() => tasks.filter(t => `${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase()) && (typeFilter === 'all' || t.type === typeFilter) && (priorityFilter === 'all' || t.priority === priorityFilter)), [tasks, search, typeFilter, priorityFilter]);
  async function createTask(payload) { const { data } = await http.post(`/tasks/project/${projectId}`, payload); setTasks(p => [data.task, ...p]); }
  async function updateTask(payload) { if (!selected) return; const { data } = await http.patch(`/tasks/${selected._id}`, payload); setTasks(p => p.map(t => t._id === selected._id ? data.task : t)); setSelected(data.task); }
  async function deleteTask(id) { await http.delete(`/tasks/${id}`); setTasks(p => p.filter(t => t._id !== id)); setSelected(null); }
  async function addComment(body) { const { data } = await http.post(`/tasks/${selected._id}/comments`, { body }); setTasks(p => p.map(t => t._id === selected._id ? data.task : t)); setSelected(data.task); }
  async function moveTask(task, status) { try { const { data } = await http.patch(`/tasks/${task._id}`, { status }); setTasks(p => p.map(t => t._id === task._id ? data.task : t)); } catch (e) { setError(apiError(e)); } }
  async function addMember(e) { e.preventDefault(); setAddingMember(true); setMemberError(''); try { const { data } = await http.post(`/projects/${projectId}/members`, { email: memberEmail }); setProject(data.project); setMemberEmail(''); } catch (e) { setMemberError(apiError(e)); } finally { setAddingMember(false); } }
  if (loading) return <Loader label="Loading project board"/>;
  if (error && !project) return <div className="alert alert-error">{error} <Link to="/projects">Back to projects</Link></div>;
  const canManage = project?.owner?._id === user?.id;
  return <div className="board-page"><div className="board-back"><Link to="/projects"><ArrowLeft size={15}/> All projects</Link><span>/</span><span>{project?.key}</span></div>
    <section className="board-heading"><div className="board-title-wrap"><div className="project-symbol board-symbol" style={{ color: project?.color, background: `${project?.color}18` }}><CircleDot size={21}/></div><div><div className="project-key">{project?.key} PROJECT</div><h1>{project?.name}</h1><p>{project?.description || 'Keep the work moving forward.'}</p></div></div><div className="board-heading-actions"><div className="member-stack board-members">{project?.members?.slice(0, 4).map(m => <span key={m.user?._id} title={m.user?.name}><Avatar name={m.user?.name || 'U'} size="sm"/></span>)}</div><button className="btn btn-secondary btn-sm" onClick={() => setShowMembers(true)}><Users size={15}/> Members</button><Button size="sm" onClick={() => { setNewStatus('todo'); setCreating(true); }}><Plus size={15}/> Add issue</Button></div></section>
    <div className="board-toolbar"><div className="search-box board-search"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search issues…"/>{search && <button onClick={() => setSearch('')}><X size={13}/></button>}</div><div className="filter-group"><label><Filter size={14}/><select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}><option value="all">All types</option><option value="task">Tasks</option><option value="bug">Bugs</option></select></label><label><SlidersHorizontal size={14}/><select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}><option value="all">All priorities</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><span className="issue-total">{filtered.length} issues</span></div></div>
    {error && <div className="alert alert-error">{error}</div>}
    <div className="kanban-board">{columns.map(col => { const inColumn = filtered.filter(t => t.status === col.key); return <section className="kanban-column" key={col.key}><header className="column-head"><div className={`column-indicator ${col.color}`}/><strong>{col.label}</strong><span>{inColumn.length}</span><button className="column-add" title={`Add issue to ${col.label}`} onClick={() => { setNewStatus(col.key); setCreating(true); }}><Plus size={15}/></button></header><div className="column-cards">{inColumn.map(task => <article className="issue-card" key={task._id} onClick={() => setSelected(task)} role="button" tabIndex="0" onKeyDown={e => e.key === 'Enter' && setSelected(task)}><div className="issue-card-top"><span className={`issue-type ${task.type}`}>{task.type === 'bug' ? <Bug size={13}/> : <CircleDot size={13}/>} {task.type}</span><span className={`priority-dot priority-${task.priority}`} title={`${task.priority} priority`}/></div><h3>{task.title}</h3>{task.description && <p className="issue-description">{task.description}</p>}<div className="issue-card-meta"><span className="issue-id">{project?.key}-{String(task._id).slice(-5).toUpperCase()}</span>{task.dueDate && <span className={`due-chip ${isPast(new Date(task.dueDate)) && task.status !== 'done' ? 'overdue' : ''}`}><CalendarDays size={12}/>{format(new Date(task.dueDate), 'MMM d')}</span>}</div><div className="issue-card-footer"><span className="comment-count">{task.comments?.length || 0} comments</span><div className="assignee-avatar">{task.assignee ? <Avatar name={task.assignee.name} size="sm"/> : <span className="unassigned">?</span>}</div></div><div className="quick-move" onClick={e => e.stopPropagation()}><select aria-label="Move issue" value={task.status} onChange={e => moveTask(task, e.target.value)}>{columns.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select></div></article>)}{!inColumn.length && <div className="column-empty">No issues here yet</div>}</div></section>; })}</div>
    {!tasks.length && <div className="board-empty"><EmptyState icon={CircleDot} title="A clean board" description="Add your first task or bug to start tracking work." action={<Button onClick={() => setCreating(true)}><Plus size={15}/> Create first issue</Button>}/></div>}
    {(creating || selected) && <TaskModal task={selected} members={project?.members || []} defaultStatus={newStatus} onClose={() => { setCreating(false); setSelected(null); setNewStatus('todo'); }} onSave={selected ? updateTask : createTask} onDelete={deleteTask} onComment={addComment}/>}
    {showMembers && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowMembers(false)}><section className="modal"><header className="modal-head"><div><h2>Project members</h2><p>People who can access this project and its issues.</p></div><button className="icon-btn" onClick={() => setShowMembers(false)}><X size={19}/></button></header><div className="member-list">{project?.members?.map(m => <div className="member-row" key={m.user?._id}><Avatar name={m.user?.name || 'User'}/><div><strong>{m.user?.name}</strong><small>{m.user?.email}</small></div><span className="role-pill">{m.role}</span></div>)}</div>{canManage ? <form className="invite-form" onSubmit={addMember}><label className="field"><span className="field-label">Add a registered user by email</span><input type="email" required value={memberEmail} onChange={e => setMemberEmail(e.target.value)} placeholder="teammate@example.com"/></label>{memberError && <div className="alert alert-error">{memberError}</div>}<Button type="submit" loading={addingMember}><Plus size={15}/> Add member</Button><small className="field-hint">The person must already have a DevFlow account.</small></form> : <p className="field-hint">Only the project owner can add members.</p>}</section></div>}
  </div>;
}
