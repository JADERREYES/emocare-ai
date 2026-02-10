import React from "react";
import "./Header.css";

const Header = () => {
  return (
    <header className="admin-header">
      <div className="header-left">
        <div className="breadcrumb">
          <span className="breadcrumb-item">/dashboard</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-item active">control-central</span>
        </div>
      </div>
      
      <div className="header-right">
        <div className="header-stats">
          <div className="stat-item">
            <span className="stat-label">USUARIOS</span>
            <span className="stat-value">1,247</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-label">EN LINEA</span>
            <span className="stat-value online">42</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-label">CRISIS</span>
            <span className="stat-value alert">3</span>
          </div>
        </div>
        
        <div className="user-menu">
          <div className="user-avatar">
            <div className="avatar-glow"></div>
            <span>AD</span>
          </div>
          <div className="user-info">
            <span className="user-name">Admin Central</span>
            <span className="user-role">SISTEMA PRINCIPAL</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
