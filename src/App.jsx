import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import RegisterForm from './components/RegisterForm'
import LoginForm from './components/LoginForm'
import Dashboard from './components/Dashboard'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  
  // Initialize states with localStorage values for persistence
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('supabase_session')
    return saved ? JSON.parse(saved) : null
  })
  
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('supabase_user')
    return saved ? JSON.parse(saved) : null
  })

  const [view, setView] = useState(() => {
    const saved = localStorage.getItem('supabase_session')
    return saved ? 'dashboard' : 'home'
  })

  const handleLoginSuccess = (loginData) => {
    const newSession = { access_token: loginData.access_token }
    const newUser = loginData.user
    
    setSession(newSession)
    setUser(newUser)
    
    localStorage.setItem('supabase_session', JSON.stringify(newSession))
    localStorage.setItem('supabase_user', JSON.stringify(newUser))
    
    setView('dashboard')
  }

  const handleLogout = () => {
    setSession(null)
    setUser(null)
    localStorage.removeItem('supabase_session')
    localStorage.removeItem('supabase_user')
    setView('home')
  }

  // Guard routing
  const navigateToView = (newView) => {
    if (newView === 'dashboard' && !session) {
      setView('login')
    } else {
      setView(newView)
    }
  }

  return (
    <>
      <header className="app-header">
        <div className="logo-container" onClick={() => navigateToView(session ? 'dashboard' : 'home')} style={{ cursor: 'pointer' }}>
          <span className="app-logo">AsistenciaApp</span>
        </div>
        <nav className="app-nav">
          {!session ? (
            <>
              <button 
                type="button"
                className={`nav-btn ${view === 'home' ? 'active' : ''}`}
                onClick={() => navigateToView('home')}
              >
                Inicio
              </button>
              <button 
                type="button"
                className={`nav-btn ${view === 'login' ? 'active' : ''}`}
                onClick={() => navigateToView('login')}
              >
                Ingresar
              </button>
              <button 
                type="button"
                className={`nav-btn-accent ${view === 'register' ? 'active' : ''}`}
                onClick={() => navigateToView('register')}
              >
                Registrarse
              </button>
            </>
          ) : (
            <>
              <button 
                type="button"
                className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
                onClick={() => navigateToView('dashboard')}
              >
                Mi Panel
              </button>
              <button 
                type="button"
                className="nav-btn"
                onClick={handleLogout}
                style={{ color: '#ef4444' }}
              >
                Cerrar Sesión
              </button>
            </>
          )}
        </nav>
      </header>

      {/* Main View Router */}
      {view === 'home' && (
        <>
          <section id="center">
            <div className="hero">
              <img src={heroImg} className="base" width="170" height="179" alt="" />
              <img src={reactLogo} className="framework" alt="React logo" />
              <img src={viteLogo} className="vite" alt="Vite logo" />
            </div>
            <div>
              <h1>Sistema de Asistencia</h1>
              <p>
                Gestiona la asistencia de tus usuarios de forma rápida y sencilla.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button
                type="button"
                className="counter"
                onClick={() => navigateToView('login')}
                style={{ marginBottom: 0, fontWeight: '600', cursor: 'pointer' }}
              >
                Ingresar al Sistema
              </button>
              <button
                type="button"
                className="counter"
                onClick={() => setCount((count) => count + 1)}
                style={{ marginBottom: 0, background: 'var(--code-bg)', color: 'var(--text-h)', cursor: 'pointer' }}
              >
                Clics: {count}
              </button>
            </div>
          </section>

          <div className="ticks"></div>

          <section id="next-steps">
            <div id="docs">
              <svg className="icon" role="presentation" aria-hidden="true">
                <use href="/icons.svg#documentation-icon"></use>
              </svg>
              <h2>Documentación</h2>
              <p>Descubre cómo configurar y utilizar el sistema de asistencia</p>
              <ul>
                <li>
                  <a href="https://vite.dev/" target="_blank" rel="noreferrer">
                    <img className="logo" src={viteLogo} alt="" />
                    Vite Docs
                  </a>
                </li>
                <li>
                  <a href="https://react.dev/" target="_blank" rel="noreferrer">
                    <img className="button-icon" src={reactLogo} alt="" />
                    React Docs
                  </a>
                </li>
              </ul>
            </div>
            <div id="social">
              <svg className="icon" role="presentation" aria-hidden="true">
                <use href="/icons.svg#social-icon"></use>
              </svg>
              <h2>Soporte</h2>
              <p>Contáctanos si tienes alguna consulta</p>
              <ul>
                <li>
                  <a href="https://github.com/vitejs/vite" target="_blank" rel="noreferrer">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#github-icon"></use>
                    </svg>
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </section>
        </>
      )}

      {view === 'register' && (
        <section id="center" style={{ padding: '20px 0' }}>
          <RegisterForm onGoBack={() => navigateToView('home')} />
        </section>
      )}

      {view === 'login' && (
        <section id="center" style={{ padding: '20px 0' }}>
          <LoginForm 
            onLoginSuccess={handleLoginSuccess}
            onGoToRegister={() => navigateToView('register')}
            onGoBack={() => navigateToView('home')} 
          />
        </section>
      )}

      {view === 'dashboard' && session && (
        <section id="center" style={{ padding: '20px 0' }}>
          <Dashboard user={user} session={session} onLogout={handleLogout} />
        </section>
      )}

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
