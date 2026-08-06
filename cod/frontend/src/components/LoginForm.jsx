import React, { useState } from 'react';
import axios from 'axios';

const LoginForm = ({ onLogin }) => {
  const [usuario_id, setUsuarioId] = useState('');
  const [rol, setRol] = useState('ciudadano');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e, overrideRol = null) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const loginRol = overrideRol || rol;

    try {
      const response = await axios.post('http://localhost:5000/auth/login', {
        usuario_id: usuario_id || `user_${Date.now()}`,
        rol: loginRol
      });
      onLogin(response.data);
    } catch (err) {
      setError('Error al iniciar sesión. Verifica el servidor.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #0ea655 0%, #0d8a47 100%);
        }
        .login-card {
          background: white;
          padding: 40px;
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          width: 100%;
          max-width: 400px;
        }
        .login-card h1 {
          color: #0ea655;
          margin-bottom: 10px;
          font-size: 28px;
        }
        .login-card .subtitle {
          color: #666;
          margin-bottom: 30px;
          font-size: 14px;
        }
        .login-card .form-group {
          margin-bottom: 20px;
        }
        .login-card label {
          display: block;
          margin-bottom: 8px;
          font-weight: 500;
          color: #333;
        }
        .login-card input,
        .login-card select {
          width: 100%;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        }
        .login-card input:focus,
        .login-card select:focus {
          outline: none;
          border-color: #0ea655;
          box-shadow: 0 0 0 3px rgba(14, 166, 85, 0.1);
        }
        .login-card button {
          width: 100%;
          padding: 12px;
          font-size: 16px;
          font-weight: 600;
        }
        .error {
          color: #d32f2f;
          font-size: 14px;
          margin-top: 10px;
          padding: 10px;
          background: #ffebee;
          border-radius: 4px;
        }
        .quick-login {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          font-size: 12px;
          color: #999;
        }
        .quick-login button {
          width: 100%;
          margin-top: 8px;
          padding: 10px;
          font-size: 13px;
          background: #f0f0f0;
          color: #333;
        }
        .quick-login button:hover {
          background: #e0e0e0;
        }
      `}</style>

      <div className="login-card">
        <h1>EcoCréditos LP</h1>
        <p className="subtitle">Gestión integrada de residuos urbanos</p>

        <form onSubmit={(e) => handleSubmit(e)}>
          <div className="form-group">
            <label>Rol de usuario</label>
            <select 
              value={rol}
              onChange={(e) => setRol(e.target.value)}
            >
              <option value="ciudadano">Ciudadano</option>
              <option value="gamlp">GAMLP (Gestión)</option>
              <option value="lapazlimpia">La Paz Limpia (Operativo)</option>
            </select>
          </div>

          <div className="form-group">
            <label>ID de usuario (opcional)</label>
            <input 
              type="text"
              placeholder="Se generará automáticamente"
              value={usuario_id}
              onChange={(e) => setUsuarioId(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Entrar'}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        <div className="quick-login">
          <p>Acceso rápido:</p>
          <button onClick={(e) => {
            setRol('ciudadano');
            setUsuarioId('');
            handleSubmit(e, 'ciudadano');
          }}>
            Como Ciudadano
          </button>
          <button onClick={(e) => {
            setRol('gamlp');
            setUsuarioId('');
            handleSubmit(e, 'gamlp');
          }}>
            Como GAMLP
          </button>
          <button onClick={(e) => {
            setRol('lapazlimpia');
            setUsuarioId('');
            handleSubmit(e, 'lapazlimpia');
          }}>
            Como La Paz Limpia
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
