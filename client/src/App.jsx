import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import api from './api';
import './App.css';

function AppShell({ children, user, onLogout }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>EduConnect</h1>
          <p>Learn, teach, and grow together</p>
        </div>
        <nav>
          <Link to="/">Catalog</Link>
          <Link to="/dashboard">Dashboard</Link>
          {user ? (
            <button type="button" onClick={onLogout}>Logout</button>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}

function ProtectedRoute({ user, children }) {
  return user ? children : <Navigate to="/login" replace />;
}

function HomePage({ user, courses, setCourses, loading, error }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch = `${course.title} ${course.description}`.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category ? course.category === category : true;
      const matchesMin = minPrice ? course.price >= Number(minPrice) : true;
      const matchesMax = maxPrice ? course.price <= Number(maxPrice) : true;
      return matchesSearch && matchesCategory && matchesMin && matchesMax;
    });
  }, [courses, search, category, minPrice, maxPrice]);

  async function handleEnroll(courseId) {
    try {
      const response = await api.post(`/courses/${courseId}/enroll`);
      setCourses((current) => current.map((course) => (course.id === courseId ? response.data.course : course)));
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to enroll right now');
    }
  }

  return (
    <section className="page">
      <div className="hero-card">
        <h2>Discover courses built for modern learners</h2>
        <p>Browse the public catalog, filter by category and price, and enroll in trending classes.</p>
      </div>
      <div className="filters">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or description" />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          <option value="Programming">Programming</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>
        <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} type="number" placeholder="Min price" />
        <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} type="number" placeholder="Max price" />
      </div>
      {loading && <p className="status">Loading...</p>}
      {error && <p className="status error">{error}</p>}
      <div className="card-grid">
        {filteredCourses.map((course) => (
          <article className="course-card" key={course.id}>
            <div className="course-meta">
              <span>{course.category}</span>
              <span>${course.price}</span>
            </div>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <small>{course.students?.length || 0} enrolled</small>
            <div className="actions">
              <button type="button" onClick={() => handleEnroll(course.id)} disabled={!user}>
                {user ? (course.isEnrolled ? 'Enrolled' : 'Enroll now') : 'Login to enroll'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function LoginPage({ setUser }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', username: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
      const response = await api.post(endpoint, payload);
      localStorage.setItem('educonnect-token', response.data.token);
      setUser(response.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to complete request');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page auth-page">
      <div className="auth-card">
        <div className="tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
              </select>
            </>
          )}
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button type="submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}</button>
        </form>
        {error && <p className="status error">{error}</p>}
      </div>
    </section>
  );
}

function DashboardPage({ user, courses, setCourses, refreshCourses }) {
  const [form, setForm] = useState({ title: '', description: '', price: '', category: 'Programming', modules: '' });
  const [message, setMessage] = useState('');

  async function createCourse(e) {
    e.preventDefault();
    setMessage('');
    try {
      const response = await api.post('/courses', { ...form, modules: form.modules.split(',').filter(Boolean), price: Number(form.price) });
      setCourses((current) => [response.data.course, ...current]);
      setForm({ title: '', description: '', price: '', category: 'Programming', modules: '' });
      setMessage('Course created successfully');
      await refreshCourses();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to create course');
    }
  }

  const myCourses = courses.filter((course) => course.instructor === user?.id);

  return (
    <section className="page">
      <div className="hero-card">
        <h2>Instructor dashboard</h2>
        <p>Create courses and manage your teaching catalog.</p>
      </div>
      <form className="course-form" onSubmit={createCourse}>
        <input placeholder="Course title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Course description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="Programming">Programming</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>
        <input placeholder="Modules (comma separated)" value={form.modules} onChange={(e) => setForm({ ...form, modules: e.target.value })} />
        <button type="submit">Create course</button>
      </form>
      {message && <p className="status">{message}</p>}
      <div className="card-grid">
        {myCourses.map((course) => (
          <article className="course-card" key={course.id}>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <small>{course.category} • ${course.price}</small>
          </article>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCourses() {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/courses');
      setCourses(response.data.courses);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load courses');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function bootstrap() {
      const token = localStorage.getItem('educonnect-token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
      } catch {
        localStorage.removeItem('educonnect-token');
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
    loadCourses();
  }, []);

  function handleLogout() {
    localStorage.removeItem('educonnect-token');
    setUser(null);
  }

  return (
    <BrowserRouter>
      <AppShell user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<HomePage user={user} courses={courses} setCourses={setCourses} loading={loading} error={error} />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage setUser={setUser} />} />
          <Route path="/dashboard" element={<ProtectedRoute user={user}><DashboardPage user={user} courses={courses} setCourses={setCourses} refreshCourses={loadCourses} /></ProtectedRoute>} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
