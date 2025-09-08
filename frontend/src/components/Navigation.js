import React from 'react';
import { NavLink } from 'react-router-dom';

const Navigation = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo">
          WicketWise
        </NavLink>
        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}>
            Dashboard
          </NavLink>
          <NavLink to="/matches" className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}>
            Matches
          </NavLink>
          <NavLink to="/players" className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}>
            Players
          </NavLink>
          <NavLink to="/teams" className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}>
            Teams
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}>
            Analytics
          </NavLink>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
