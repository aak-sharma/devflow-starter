import { useEffect, useState } from 'react';
import { FolderKanban, Plus, Search, Users, ArrowUpRight, Trash2, Pencil, Layers3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import http, { apiError } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { Avatar, Button, EmptyState, Field, Loader, Modal } from '../components/UI';

const colors = ['#6959d8', '#2678c7', '#16a085', '#d97735', '#cc5a7e', '#64748b'];
const emptyForm = { name: '', key: '', description: '', color: colors[0] };

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const isEditing = Boolean(editing);

  async function load() {
    setLoading(true);
    try { const { data } = await http.get('/projects'); setProjects(data.projects); setError(''); }
    catch (e) { setError(apiError(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const filtered = projects.filter(p => `${p.name} ${p.key} ${p.description}`.toLowerCase().includes(search.toLowerCase()));
  function update(field, value) {
    setForm(p => ({ ...p, [field]: value, ...(field === 'name' && !p.key && !isEditing ? { key: value.replace(/[^a-z0-9]/gi, '').slice(0, 5).toUpperCase() } : {}) }));
  }
  function openCreate() { setEditing(null); setForm(emptyForm); setFormError(''); setShowModal(true); }
  function openEdit(project) {
    setEditing(project);
    setForm({ name: project.name, key: project.key, description: project.description || '', color: project.color || colors[0] });
    setFormError('');
    setShowModal(true);
  }
  async function save(e) {
    e.preventDefault(); setSaving(true); setFormError('');
    try {
      if (isEditing) {
        const { data } = await http.patch(`/projects/${editing._id}`, { name: form.name, description: form.description, color: form.color });
        setProjects(rows => rows.map(p => p._id === editing._id ? data.project : p));
      } else {
        const { data } = await http.post('/projects', form);
        setProjects(rows => [data.project, ...rows]);
      }
      setEditing(null); setForm(emptyForm); setShowModal(false);
    } catch (e) { setFormError(apiError(e)); }
    finally { setSaving(false); }
  }
  async function remove(project) {
    if (!window.confirm(`Delete ${project.name} and all its issues? This cannot be undone.`)) return;
    try { await http.delete(`/projects/${project._id}`); setProjects(rows => rows.filter(x => x._id !== project._id)); }
    catch (e) { setError(apiError(e)); }
  }
  if (loading) return <Loader label="Loading projects"/>;

  return <div className="projects-page">
    <section className="page-heading"><div><div className="eyebrow"><span/> ORGANISE YOUR WORK</div><h1>Projects</h1><p>Spaces for the work your team is building.</p></div><Button onClick={openCreate}><Plus size={16}/> New project</Button></section>
    {error && <div className="alert alert-error">{error}</div>}
    <div className="projects-toolbar"><div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects…"/><span>{filtered.length} projects</span></div><span className="toolbar-note"><Layers3 size={15}/> Your team workspace</span></div>
    {filtered.length ? <div className="project-grid">{filtered.map((p, i) => {
      const isOwner = p.owner?._id === user?.id;
      return <article className="project-card" key={p._id}>
        <div className="project-card-top"><div className="project-symbol" style={{ background: `${p.color || colors[i % colors.length]}18`, color: p.color || colors[i % colors.length] }}><FolderKanban size={21}/></div>
          {isOwner && <div className="project-menu"><button className="icon-btn" title="Edit project" onClick={() => openEdit(p)}><Pencil size={15}/></button><button className="icon-btn" title="Delete project" onClick={() => remove(p)}><Trash2 size={15}/></button></div>}
        </div>
        <Link to={`/projects/${p._id}`} className="project-title-link"><div className="project-key">{p.key}</div><h3>{p.name}</h3></Link>
        <p className="project-description">{p.description || 'A shared space for planning and tracking work.'}</p>
        <div className="project-card-bottom"><div className="member-stack">{p.members?.slice(0, 4).map(m => <span key={m.user?._id} title={m.user?.name}><Avatar name={m.user?.name || 'U'} size="xs"/></span>)}<span className="member-count"><Users size={12}/> {p.members?.length || 1}</span></div><span className="project-open">Open board <ArrowUpRight size={14}/></span></div>
      </article>;
    })}</div> : <EmptyState icon={FolderKanban} title={search ? 'No matching projects' : 'No projects yet'} description={search ? 'Try another search term.' : 'Create a project to bring tasks, bugs and teammates together.'} action={!search && <Button onClick={openCreate}><Plus size={15}/> Create your first project</Button>}/>}
    {showModal && <Modal title={isEditing ? 'Edit project' : 'Create a project'} subtitle={isEditing ? 'Update the details for this workspace.' : 'Give your team a focused place to plan and ship work.'} onClose={() => setShowModal(false)}>
      <form className="stack-form" onSubmit={save}>
        <Field label="Project name"><input required minLength="2" maxLength="80" autoFocus value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Website Redesign"/></Field>
        {!isEditing && <Field label="Project key" hint="A short identifier used to label issues (2–8 characters)."><input required minLength="2" maxLength="8" pattern="[A-Za-z0-9]+" value={form.key} onChange={e => update('key', e.target.value.toUpperCase())} placeholder="WEB"/></Field>}
        {isEditing && <Field label="Project key"><input value={form.key} disabled/></Field>}
        <Field label="Description"><textarea rows="3" maxLength="500" value={form.description} onChange={e => update('description', e.target.value)} placeholder="What is this project about?"/></Field>
        <Field label="Project colour"><div className="color-picker">{colors.map(c => <button type="button" key={c} className={form.color === c ? 'selected' : ''} style={{ background: c }} onClick={() => update('color', c)} aria-label={`Choose ${c}`}/>)}</div></Field>
        {formError && <div className="alert alert-error">{formError}</div>}
        <div className="form-actions"><Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button><Button type="submit" loading={saving}>{isEditing ? 'Save changes' : 'Create project'}</Button></div>
      </form>
    </Modal>}
  </div>;
}
