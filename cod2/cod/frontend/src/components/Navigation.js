import React from 'react';

const Navigation = ({ rol, usuario_id, modulo_activo, onModuloChange, onLogout }) => {
  const getTabs = () => {
    if (rol === 'ciudadano') {
      return [{ id: 'ciudadano', label: 'Ciudadano', disponible: true }];
    }
    if (rol === 'gamlp') {
      return [
        { id: 'gamlp', label: 'GAMLP', disponible: true },
        { id: 'rutas', label: 'Rutas', disponible: true }
      ];
    }
    if (rol === 'lapazlimpia') {
      return [{ id: 'lapazlimpia', label: 'Operativo', disponible: true }];
    }
    return [];
  };

  return (
    <nav>
      <div className="nav-content">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/logo.png" alt="Logo" style={{ height: '32px' }} />
          <span>EcoCréditos LP</span>
        </div>
        <div className="tabs">
          {getTabs().map(tab => (
            <button 
              key={tab.id}
              className={`tab ${modulo_activo === tab.id ? 'active' : ''}`}
              onClick={() => onModuloChange(tab.id)}
              disabled={!tab.disponible}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '13px' }}>{usuario_id}</span>
          <button className="logout-btn" onClick={onLogout}>Salir</button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
