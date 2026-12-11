import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, CalendarDays, Send } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { apiError } from '../api/http';
import { Avatar, Button, Field, Modal } from './UI';

const blank = { title: '', description: '', type: 'task', status: 'todo', priority: 'medium', assignee: '', dueDate: '' };
export default function TaskModal({ task, members = [], defaultStatus = 'todo', onClose, onSave, onDelete, onComment }) {
  const [form, setForm] = useState(blank);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [commenting, setCommenting] = useState(false);
  useEffect(() => {
    if (task) setForm({ title: task.title || '', description: task.description || '', type: task.type || 'task', status: task.status || 'todo', priority: task.priority || 'medium', assignee: task.assignee?._id || '', dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '' });
    else setForm({ ...blank, status: defaultStatus });
  }, [task, defaultStatus]);
  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  async function submit(e) {
    e.preventDefault(); setSaving(true); setError('');
    try { await onSave({ ...form, assignee: form.assignee || null, dueDate: form.dueDate || null }); onClose(); }
    catch (err) { setError(apiError(err)); } finally { setSaving(false); }
  }

  async function submitComment() {
    if (!comment.trim()) return;

    setCommenting(true);
    setError('');

    try {
      await onComment(comment.trim());
      setComment('');
    } catch (err) {
      setError(apiError(err));
    } finally {
      setCommenting(false);
    }
  }
  const isEdit = Boolean(task);
  return <Modal title={isEdit ? 'Edit issue' : 'Create issue'} subtitle={isEdit ? 'Update details and follow the discussion.' : 'Add a task or bug to this project.'} onClose={onClose} wide>
    <form className="task-form" onSubmit={submit}>
      <div className="form-main">
        <Field label="Issue title"><input required minLength="3" maxLength="120" autoFocus value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Fix mobile navigation overflow"/></Field>
        <Field label="Description"><textarea rows="4" maxLength="2000" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Add context, expected behaviour or acceptance criteria…"/></Field>
        <div className="form-grid">
          <Field label="Issue type"><select value={form.type} onChange={e => set('type', e.target.value)}><option value="task">Task</option><option value="bug">Bug</option></select></Field>
          <Field label="Priority"><select value={form.priority} onChange={e => set('priority', e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></Field>
          <Field label="Status"><select value={form.status} onChange={e => set('status', e.target.value)}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="review">In review</option><option value="done">Done</option></select></Field>
          <Field label="Assignee"><select value={form.assignee} onChange={e => set('assignee', e.target.value)}><option value="">Unassigned</option>{members.map(m => <option key={m.user?._id || m.user?.id} value={m.user?._id || m.user?.id}>{m.user?.name || 'Member'}</option>)}</select></Field>
        </div>
        <Field label="Due date"><input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)}/></Field>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-actions"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create issue'}</Button></div>
      </div>
      {isEdit && <aside className="task-discussion">
        <div className="discussion-title"><MessageSquare size={16}/> Discussion <span>{task.comments?.length || 0}</span></div>
<div className="comment-form">
  <textarea
    rows="2"
    value={comment}
    onChange={e => setComment(e.target.value)}
    placeholder="Write a comment…"
  />

  <Button
    size="sm"
    type="button"
    loading={commenting}
    disabled={!comment.trim()}
    onClick={submitComment}
  >
    <Send size={14}/> Send
  </Button>
</div>
<div className="comment-list">{[...(task.comments || [])].reverse().map(c => <div className="comment-item" key={c._id}><Avatar name={c.author?.name || 'User'} size="sm"/><div><div className="comment-meta"><strong>{c.author?.name || 'Team member'}</strong><span>{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span></div><p>{c.body}</p></div></div>)}{!task.comments?.length && <p className="muted small">No comments yet. Start the conversation.</p>}</div>
        <div className="activity-box"><strong>Recent activity</strong>{(task.activity || []).slice(-4).reverse().map((a, i) => <p key={a._id || i}><span className="activity-dot"/>{a.actor?.name || 'A team member'} {a.detail || a.action} <small>{formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</small></p>)}</div>
        <button type="button" className="delete-link" onClick={() => { if (window.confirm('Delete this issue permanently?')) onDelete(task._id); }}><Trash2 size={14}/> Delete issue</button>
      </aside>}
    </form>
  </Modal>;
}
