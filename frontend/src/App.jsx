import { useEffect, useMemo, useState } from 'react'
import { api, token } from './api'
import { LayoutDashboard, FolderKanban, CheckSquare, Plus, LogOut, Search, CalendarDays, Activity, Trash2, ArrowUpRight } from 'lucide-react'

const emptyProject = { name: '', description: '', deadline: '' }
const emptyTask = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '' }

export default function App() {
  const [auth, setAuth] = useState(!!token())
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [user, setUser] = useState(localStorage.getItem('devtrack_name') || 'Developer')
  const [projects, setProjects] = useState([])
  const [selected, setSelected] = useState(null)
  const [tasks, setTasks] = useState([])
  const [metrics, setMetrics] = useState({ projects: 0, tasks: 0, completed: 0, inProgress: 0 })
  const [activities, setActivities] = useState([])
  const [query, setQuery] = useState('')
  const [projectModal, setProjectModal] = useState(false)
  const [taskModal, setTaskModal] = useState(false)
  const [projectForm, setProjectForm] = useState(emptyProject)
  const [taskForm, setTaskForm] = useState(emptyTask)
  const [error, setError] = useState('')
  const [page, setPage] = useState('Overview')

  async function load() {
    try {
      const [p, m, a] = await Promise.all([api('/projects'), api('/dashboard'), api('/activity')])
      setProjects(p); setMetrics(m); setActivities(a)
      if (selected) {
        const fresh = p.find(x => x.id === selected.id)
        if (fresh) { setSelected(fresh); setTasks(await api(`/projects/${fresh.id}/tasks`)) }
      }
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { if (auth) load() }, [auth])
  async function authenticate(e) {
    e.preventDefault(); setError('')
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const result = await api(endpoint, { method: 'POST', body: JSON.stringify(form) })
      localStorage.setItem('devtrack_token', result.token)
      localStorage.setItem('devtrack_name', result.name)
      setUser(result.name); setAuth(true)
    } catch (e) { setError(e.message) }
  }
  function logout() {
    localStorage.removeItem('devtrack_token'); localStorage.removeItem('devtrack_name')
    setAuth(false); setProjects([]); setSelected(null); setTasks([])
  }
  async function createProject(e) {
    e.preventDefault()
    try {
      await api('/projects', { method: 'POST', body: JSON.stringify(projectForm) })
      setProjectModal(false); setProjectForm(emptyProject); await load()
    } catch (e) { setError(e.message) }
  }
  async function openProject(p) {
    setSelected(p); setPage('Project Board')
    try { setTasks(await api(`/projects/${p.id}/tasks`)) } catch (e) { setError(e.message) }
  }
  async function createTask(e) {
    e.preventDefault()
    try {
      await api(`/projects/${selected.id}/tasks`, { method: 'POST', body: JSON.stringify(taskForm) })
      setTaskModal(false); setTaskForm(emptyTask); setTasks(await api(`/projects/${selected.id}/tasks`)); await load()
    } catch (e) { setError(e.message) }
  }
  async function updateTask(task, changes) {
    try {
      const updated = { title: task.title, description: task.description, status: task.status, priority: task.priority, dueDate: task.dueDate, ...changes }
      await api(`/tasks/${task.id}`, { method: 'PUT', body: JSON.stringify(updated) })
      setTasks(await api(`/projects/${selected.id}/tasks`)); await load()
    } catch (e) { setError(e.message) }
  }
  async function deleteTask(id) {
    if (!confirm('Delete this task?')) return
    await api(`/tasks/${id}`, { method: 'DELETE' }); setTasks(await api(`/projects/${selected.id}/tasks`)); await load()
  }
  async function deleteProject(p) {
    if (!confirm(`Delete project "${p.name}" and its tasks?`)) return
    try { await api(`/projects/${p.id}`, { method: 'DELETE' }); setSelected(null); setPage('Overview'); await load() }
    catch (e) { setError(e.message) }
  }

  const filtered = useMemo(() => projects.filter(p => p.name.toLowerCase().includes(query.toLowerCase())), [projects, query])
  if (!auth) return <div className="auth-wrap"><div className="auth-card"><div className="brand-mark">D</div><p className="eyebrow">DEVELOPER WORKSPACE</p><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="muted">Plan better. Build faster. Stay in sync.</p>
    <form onSubmit={authenticate}>{mode === 'register' && <label>Full name<input required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Your name" /></label>}<label>Email address<input type="email" required value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="you@example.com" /></label><label>Password<input type="password" minLength="8" required value={form.password} onChange={e => setForm({...form, password:e.target.value})} placeholder="At least 8 characters" /></label><button className="primary full">{mode === 'login' ? 'Sign in' : 'Create account'}</button></form>
    {error && <p className="error">{error}</p>}<p className="switch">{mode === 'login' ? "Don't have an account?" : 'Already registered?'} <button onClick={() => {setMode(mode === 'login' ? 'register' : 'login');setError('')}}>{mode === 'login' ? 'Create one' : 'Sign in'}</button></p></div></div>

  return <div className="app-shell"><aside className="sidebar"><div className="logo"><span className="brand-mark small">D</span><span>devtrack</span></div><div className="nav-label">WORKSPACE</div>
    <button className={`nav-item ${page === 'Overview' ? 'active' : ''}`} onClick={() => {setPage('Overview');setSelected(null)}}><LayoutDashboard size={18}/> Overview</button>
    <button className={`nav-item ${page === 'Projects' ? 'active' : ''}`} onClick={() => {setPage('Projects');setSelected(null)}}><FolderKanban size={18}/> Projects <span className="nav-count">{projects.length}</span></button>
    <button className={`nav-item ${page === 'Project Board' ? 'active' : ''}`} onClick={() => selected && setPage('Project Board')}><CheckSquare size={18}/> Project Board</button>
    <div className="sidebar-bottom"><div className="profile"><div className="avatar">{user.charAt(0).toUpperCase()}</div><div><strong>{user}</strong><small>Workspace owner</small></div><button className="icon-btn" onClick={logout} title="Sign out"><LogOut size={17}/></button></div></div>
  </aside>
  <main className="main"><header className="topbar"><div><span className="crumb">Workspace</span><span className="slash">/</span><strong>{page}</strong></div><div className="top-actions"><span className="online-dot"/> All systems operational <div className="avatar">{user.charAt(0).toUpperCase()}</div></div></header>
    <div className="content">{error && <div className="error-banner">{error}<button onClick={() => setError('')}>×</button></div>}
    {page === 'Overview' && <><div className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Good morning, {user.split(' ')[0]} <span>✦</span></h1><p className="muted">Here's what's happening across your projects.</p></div><button className="primary" onClick={() => setProjectModal(true)}><Plus size={17}/> New project</button></div>
      <div className="metric-grid"><Metric label="Total projects" value={metrics.projects} icon={<FolderKanban/>} tone="violet"/><Metric label="Total tasks" value={metrics.tasks} icon={<CheckSquare/>} tone="blue"/><Metric label="In progress" value={metrics.inProgress} icon={<Activity/>} tone="orange"/><Metric label="Completed tasks" value={metrics.completed} icon={<CheckSquare/>} tone="green"/></div>
      <div className="section-heading"><div><h2>Recent projects</h2><p className="muted">Pick up where you left off.</p></div><button className="text-btn" onClick={() => setPage('Projects')}>View all <ArrowUpRight size={15}/></button></div>
      <div className="project-grid">{projects.slice(0,3).map(p => <ProjectCard key={p.id} project={p} onOpen={() => openProject(p)}/>)}
      {projects.length === 0 && <Empty onClick={() => setProjectModal(true)}/>}</div>
      <div className="section-heading activity-title"><div><h2>Recent activity</h2><p className="muted">Your latest workspace updates.</p></div></div>
      <div className="activity-list">{activities.slice(0,5).map(a => <div className="activity-row" key={a.id}><span className="activity-icon"><Activity size={16}/></span><span>{a.message}</span><time>{new Date(a.createdAt).toLocaleString()}</time></div>)}{activities.length===0 && <p className="muted empty-note">Your activity will appear here.</p>}</div>
    </>}
    {page === 'Projects' && <><div className="page-heading"><div><p className="eyebrow">WORKSPACE</p><h1>Projects</h1><p className="muted">Manage and track all your projects.</p></div><button className="primary" onClick={() => setProjectModal(true)}><Plus size={17}/> New project</button></div><div className="search-box"><Search size={17}/><input placeholder="Search projects..." value={query} onChange={e => setQuery(e.target.value)}/></div><div className="project-grid">{filtered.map(p => <ProjectCard key={p.id} project={p} onOpen={() => openProject(p)} onDelete={() => deleteProject(p)}/>)}</div>{filtered.length===0 && <Empty onClick={() => setProjectModal(true)}/>}</>}
    {page === 'Project Board' && selected && <><div className="page-heading"><div><p className="eyebrow"><button className="back-link" onClick={() => setPage('Projects')}>Projects</button> / BOARD</p><h1>{selected.name}</h1><p className="muted">{selected.description || 'No project description added.'}</p></div><button className="primary" onClick={() => setTaskModal(true)}><Plus size={17}/> Add task</button></div><div className="board">{['TODO','IN_PROGRESS','DONE'].map(status => <section className="board-column" key={status}><div className="column-head"><span className={`status-dot ${status.toLowerCase()}`}/><h3>{status.replace('_',' ')}</h3><span className="count">{tasks.filter(t => t.status===status).length}</span></div>{tasks.filter(t => t.status===status).map(t => <TaskCard key={t.id} task={t} onStatus={s => updateTask(t,{status:s})} onDelete={() => deleteTask(t.id)}/>)}</section>)}</div></>}
    </div>
  </main>
  {projectModal && <Modal title="Create a project" onClose={() => setProjectModal(false)}><form onSubmit={createProject}><label>Project name<input required value={projectForm.name} onChange={e => setProjectForm({...projectForm,name:e.target.value})} placeholder="e.g. Website redesign"/></label><label>Description<textarea value={projectForm.description} onChange={e => setProjectForm({...projectForm,description:e.target.value})} placeholder="What is this project about?"/></label><label>Deadline<input type="date" value={projectForm.deadline} onChange={e => setProjectForm({...projectForm,deadline:e.target.value})}/></label><button className="primary full">Create project</button></form></Modal>}
  {taskModal && <Modal title="Add a task" onClose={() => setTaskModal(false)}><form onSubmit={createTask}><label>Task title<input required value={taskForm.title} onChange={e => setTaskForm({...taskForm,title:e.target.value})} placeholder="e.g. Design login page"/></label><label>Description<textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm,description:e.target.value})}/></label><div className="form-row"><label>Priority<select value={taskForm.priority} onChange={e => setTaskForm({...taskForm,priority:e.target.value})}><option>LOW</option><option>MEDIUM</option><option>HIGH</option></select></label><label>Due date<input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm,dueDate:e.target.value})}/></label></div><button className="primary full">Add task</button></form></Modal>}
  </div>
}

function Metric({label,value,icon,tone}) { return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><p>{label}</p><strong>{value}</strong><span className="metric-foot">Across your workspace</span></div> }
function ProjectCard({project:p,onOpen,onDelete}) { const progress = p.taskCount ? Math.round(p.completedCount/p.taskCount*100) : 0; return <article className="project-card"><div className="project-card-top"><span className="project-symbol"><FolderKanban size={19}/></span><span className="status-pill">{p.status}</span></div><h3>{p.name}</h3><p className="project-desc">{p.description || 'No description added yet.'}</p><div className="progress-meta"><span>Progress</span><strong>{progress}%</strong></div><div className="progress-track"><div style={{width:`${progress}%`}}/></div><div className="project-meta"><span><CheckSquare size={14}/> {p.completedCount}/{p.taskCount} tasks</span><span><CalendarDays size={14}/> {p.deadline || 'No deadline'}</span></div><div className="card-actions"><button className="secondary" onClick={onOpen}>Open project <ArrowUpRight size={15}/></button>{onDelete && <button className="icon-btn danger" onClick={onDelete}><Trash2 size={16}/></button>}</div></article> }
function TaskCard({task:t,onStatus,onDelete}) { return <article className="task-card"><div className="task-top"><span className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</span><button className="icon-btn" onClick={onDelete}><Trash2 size={14}/></button></div><h4>{t.title}</h4><p>{t.description || 'No description'}</p><div className="task-bottom"><span>{t.dueDate || 'No due date'}</span><select value={t.status} onChange={e => onStatus(e.target.value)}><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option></select></div></article> }
function Modal({title,onClose,children}) { return <div className="modal-backdrop" onMouseDown={e => e.target===e.currentTarget && onClose()}><div className="modal"><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}>×</button></div>{children}</div></div> }
function Empty({onClick}) { return <div className="empty-state"><div className="empty-symbol"><FolderKanban size={24}/></div><h3>No projects yet</h3><p>Create your first project to start organizing work.</p><button className="primary" onClick={onClick}><Plus size={16}/> Create project</button></div> }
