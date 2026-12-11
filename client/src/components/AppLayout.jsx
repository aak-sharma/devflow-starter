import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Bell, ChevronsUpDown, CircleHelp, FolderKanban, LayoutDashboard, LogOut, Settings2, Sparkles, Workflow } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './UI';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() { logout(); navigate('/login'); }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Workflow size={20}/></div><span>devflow<span className="brand-dot">.</span></span></div>
      <div className="workspace-switch"><div className="workspace-icon">D</div><div><strong>DevFlow Studio</strong><small>Free workspace</small></div><ChevronsUpDown size={15}/></div>
      <div className="nav-section-label">WORKSPACE</div>
      <nav className="main-nav">
        <NavLink to="/" end><LayoutDashboard size={17}/> Overview</NavLink>
        <NavLink to="/projects"><FolderKanban size={17}/> Projects</NavLink>
      </nav>
      <div className="nav-section-label nav-spaced">PERSONAL</div>
      <nav className="main-nav">
        <NavLink to="/my-work"><Activity size={17}/> My work <span className="nav-count">Tasks</span></NavLink>
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><Sparkles size={16}/></div><strong>Build better together</strong><p>Keep your team aligned and your work moving.</p><button onClick={() => navigate('/projects')}>Explore projects <span>→</span></button></div>
        <div className="sidebar-links"><button><CircleHelp size={16}/> Help & support</button><button><Settings2 size={16}/> Settings</button></div>
        <div className="profile-row"><Avatar name={user?.name || 'User'}/><div className="profile-info"><strong>{user?.name || 'User'}</strong><small>{user?.email}</small></div><button className="profile-logout" title="Sign out" onClick={signOut}><LogOut size={16}/></button></div>
      </div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="crumb-sep">/</span><strong>DevFlow</strong></div><div className="topbar-right"><span className="topbar-date">Your team workspace</span><button className="icon-btn notification-btn" title="Notifications"><Bell size={17}/><i/></button><Avatar name={user?.name || 'User'} size="sm"/></div></header><div className="page-content"><Outlet/></div></main>
  </div>;
}
