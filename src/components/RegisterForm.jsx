import { useState } from 'react'
import './RegisterForm.css'

export default function RegisterForm({ onGoBack }) {
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    email: '',
    password: ''
  })
  
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const validateField = (name, value) => {
    let errorMsg = ''
    if (name === 'nombreCompleto') {
      if (!value.trim()) {
        errorMsg = 'El nombre completo es requerido'
      } else if (value.trim().length < 3) {
        errorMsg = 'El nombre debe tener al menos 3 caracteres'
      }
    } else if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!value) {
        errorMsg = 'El correo electrónico es requerido'
      } else if (!emailRegex.test(value)) {
        errorMsg = 'Por favor ingresa un correo electrónico válido'
      }
    } else if (name === 'password') {
      if (!value) {
        errorMsg = 'La contraseña es requerida'
      } else if (value.length < 6) {
        errorMsg = 'La contraseña debe tener al menos 6 caracteres'
      }
    }
    return errorMsg
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Clear errors as user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const errorMsg = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: errorMsg }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate all fields on submit
    const newErrors = {}
    Object.keys(formData).forEach(key => {
      const errorMsg = validateField(key, formData[key])
      if (errorMsg) {
        newErrors[key] = errorMsg
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    setErrors({})

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      setErrors({ form: 'Error de configuración: Faltan las variables de entorno de Supabase en .env. Por favor, detén y vuelve a iniciar tu servidor de desarrollo con npm run dev.' })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          data: {
            nombre_completo: formData.nombreCompleto
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.msg || data.message || 'Error al registrar el usuario')
      }

      setIsSuccess(true)
    } catch (error) {
      console.error('Registration error:', error)
      setErrors({ form: error.message || 'Ocurrió un error inesperado al conectar con Supabase.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setFormData({
      nombreCompleto: '',
      email: '',
      password: ''
    })
    setErrors({})
    setIsSuccess(false)
  }

  if (isSuccess) {
    return (
      <div className="register-container">
        <div className="register-card success-container">
          <div className="success-icon-wrapper">
            <div className="success-circle">
              <svg 
                className="success-icon" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor" 
                strokeWidth="3"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <h2 className="register-title">¡Registro Exitoso!</h2>
          <p className="register-subtitle" style={{ marginBottom: '10px' }}>
            El usuario ha sido registrado correctamente en la plataforma.
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text)', background: 'var(--code-bg)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', margin: '10px 0', textAlign: 'left' }}>
            🔔 Si la confirmación por correo está activa en Supabase, el usuario recibirá un email de verificación.
          </p>
          
          <div className="success-details">
            <div className="success-detail-row">
              <span className="detail-label">Nombre completo</span>
              <span className="detail-value">{formData.nombreCompleto}</span>
            </div>
            <div className="success-detail-row">
              <span className="detail-label">Correo electrónico</span>
              <span className="detail-value">{formData.email}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              type="button" 
              className="submit-btn" 
              onClick={handleReset}
              style={{ width: '100%', marginTop: 0 }}
            >
              Registrar otro usuario
            </button>
            <button 
              type="button" 
              className="btn-secondary" 
              onClick={onGoBack}
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <h2 className="register-title">Crear Cuenta</h2>
          <p className="register-subtitle">Ingresa tus datos para registrarte en el sistema de asistencia.</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form" noValidate>
          {errors.form && (
            <div className="form-error-banner" style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '8px',
              padding: '12px',
              color: '#ef4444',
              fontSize: '13.5px',
              lineHeight: '1.4',
              animation: 'slideDown 0.2s ease-out'
            }}>
              ⚠️ {errors.form}
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="nombreCompleto">
              Nombre Completo
            </label>
            <div className="input-wrapper">
              <input
                id="nombreCompleto"
                name="nombreCompleto"
                type="text"
                className={`form-input ${errors.nombreCompleto ? 'has-error' : ''}`}
                placeholder="Juan Pérez"
                value={formData.nombreCompleto}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isLoading}
              />
            </div>
            {errors.nombreCompleto && (
              <p className="error-text">{errors.nombreCompleto}</p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Correo Electrónico
            </label>
            <div className="input-wrapper">
              <input
                id="email"
                name="email"
                type="email"
                className={`form-input ${errors.email ? 'has-error' : ''}`}
                placeholder="juan@ejemplo.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isLoading}
              />
            </div>
            {errors.email && (
              <p className="error-text">{errors.email}</p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Contraseña
            </label>
            <div className="input-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'has-error' : ''}`}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isLoading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                disabled={isLoading}
              >
                {showPassword ? (
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p className="error-text">{errors.password}</p>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Registrando...
              </>
            ) : (
              'Registrarse'
            )}
          </button>
          
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={onGoBack}
            disabled={isLoading}
            style={{ marginTop: '8px' }}
          >
            Volver al inicio
          </button>
        </form>
      </div>
    </div>
  )
}
