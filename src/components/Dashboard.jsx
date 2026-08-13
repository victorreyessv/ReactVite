import { useState, useEffect } from 'react'
import './Dashboard.css'

export default function Dashboard({ user, session, onLogout }) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [logs, setLogs] = useState([])
  const [isCheckedIn, setIsCheckedIn] = useState(false)
  const [lastMarkedTime, setLastMarkedTime] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  
  const userId = user.id || 'guest'
  const userName = user.user_metadata?.nombre_completo || user.email.split('@')[0]

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Fetch logs from Supabase
  const fetchLogs = async () => {
    setIsLoading(true)
    setError(null)
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      setError('Error de configuración: Faltan las variables de entorno de Supabase en .env. Por favor, reinicia tu servidor.')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/asistencias?user_id=eq.${userId}&order=created_at.desc`,
        {
          method: 'GET',
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Error al obtener el historial de asistencia desde Supabase')
      }

      const data = await response.json()
      
      // Map data from database format to log format
      const formattedLogs = data.map(item => {
        return {
          id: item.id,
          type: item.tipo, // 'Entrada' or 'Salida'
          time: item.hora,
          date: item.fecha,
          timestamp: new Date(item.created_at).getTime()
        }
      })

      setLogs(formattedLogs)

      // Determine state based on the most recent log
      if (formattedLogs.length > 0) {
        const latest = formattedLogs[0]
        setIsCheckedIn(latest.type === 'Entrada')
        setLastMarkedTime(`${latest.type} a las ${latest.time}`)
      } else {
        setIsCheckedIn(false)
        setLastMarkedTime(null)
      }
    } catch (err) {
      console.error('Fetch error:', err)
      setError(err.message || 'Error al conectar con la base de datos de Supabase.')
    } finally {
      setIsLoading(false)
    }
  }

  // Load persistent attendance data from Supabase
  useEffect(() => {
    if (session && userId !== 'guest') {
      fetchLogs()
    }
  }, [userId, session])

  const formatClockTime = (date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  }

  const formatClockDate = (date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleToggleAttendance = async () => {
    setIsLoading(true)
    setError(null)
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

    const now = new Date()
    const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
    
    // Convert date to YYYY-MM-DD for PostgreSQL date format
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const dateStr = `${year}-${month}-${day}`
    
    const newType = isCheckedIn ? 'Salida' : 'Entrada'

    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/asistencias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey,
          'Authorization': `Bearer ${session.access_token}`,
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          user_id: userId,
          tipo: newType,
          fecha: dateStr,
          hora: timeStr
        })
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.message || 'Error al guardar la marca de asistencia en Supabase')
      }

      const [insertedData] = await response.json()

      const newLogEntry = {
        id: insertedData.id,
        type: insertedData.tipo,
        time: insertedData.hora,
        date: insertedData.fecha,
        timestamp: new Date(insertedData.created_at).getTime()
      }

      setLogs(prev => [newLogEntry, ...prev])
      setIsCheckedIn(!isCheckedIn)
      setLastMarkedTime(`${newType} a las ${timeStr}`)
    } catch (err) {
      console.error('Save error:', err)
      setError(err.message || 'Ocurrió un error al guardar tu asistencia en Supabase.')
    } finally {
      setIsLoading(false)
    }
  }

  // Count checks done today
  const getTodayChecksCount = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const todayStr = `${year}-${month}-${day}`
    
    return logs.filter(log => log.date === todayStr).length
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        
        {/* Welcome Section */}
        <div className="dashboard-welcome">
          <div className="welcome-info">
            <h2>Bienvenido, {userName}</h2>
            <p>{user.email} • ID de Sesión: {userId.substring(0, 8)}...</p>
          </div>
          <button type="button" className="logout-btn" onClick={onLogout} disabled={isLoading}>
            Cerrar Sesión
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="form-error-banner" style={{
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '8px',
            padding: '12px',
            color: '#ef4444',
            fontSize: '13.5px',
            lineHeight: '1.4',
            marginBottom: '20px',
            textAlign: 'left',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            ⚠️ {error}
            <button 
              type="button" 
              onClick={fetchLogs} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: 'var(--accent)', 
                textDecoration: 'underline', 
                marginLeft: '8px', 
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Statistics Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Estado de Turno</span>
            <span className={`stat-badge ${isCheckedIn ? 'active' : 'inactive'}`}>
              {isCheckedIn ? 'Trabajando' : 'Fuera de turno'}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Último Marcado</span>
            <span className="stat-value" style={{ fontSize: '15px' }}>
              {lastMarkedTime || 'Sin registros'}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Marcas de Hoy</span>
            <span className="stat-value">
              {getTodayChecksCount()} registros
            </span>
          </div>
        </div>

        {/* Main Content Dashboard */}
        <div className="dashboard-main">
          
          {/* Action check-in/out Panel */}
          <div className="action-panel">
            <div className="clock-display">
              <div className="clock-time">{formatClockTime(currentTime)}</div>
              <div className="clock-date">{formatClockDate(currentTime)}</div>
            </div>
            
            <button 
              type="button" 
              className={`attendance-button ${isCheckedIn ? 'check-out' : 'check-in'}`}
              onClick={handleToggleAttendance}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Procesando...
                </>
              ) : isCheckedIn ? (
                <>
                  <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Registrar Salida
                </>
              ) : (
                <>
                  <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Registrar Entrada
                </>
              )}
            </button>
          </div>

          {/* History Panel */}
          <div className="history-panel">
            <h3 className="history-title">Historial Reciente</h3>
            <div className="history-list-wrapper">
              {isLoading && logs.length === 0 ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '150px' }}>
                  <span className="spinner" style={{ borderColor: 'rgba(0, 0, 0, 0.1)', borderTopColor: 'var(--accent)', width: '24px', height: '24px' }}></span>
                </div>
              ) : logs.length > 0 ? (
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Acción</th>
                      <th>Hora</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <span className={`badge ${log.type === 'Entrada' ? 'check-in' : 'check-out'}`}>
                            {log.type}
                          </span>
                        </td>
                        <td>{log.time}</td>
                        <td>{log.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-history">
                  <svg className="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p style={{ margin: 0, fontSize: '14px' }}>No hay registros de asistencia en Supabase.</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
