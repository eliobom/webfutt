import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  Users,
  Calendar,
  Trophy,
  ClipboardList,
  BarChart3,
  LogOut,
  Activity
} from 'lucide-react';
import './Sidebar.css';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/academies', icon: Building2, label: 'Academias' },
    { path: '/users', icon: Users, label: 'Usuarios' },
    { path: '/categories', icon: Trophy, label: 'Categorías' },
    { path: '/coaches', icon: Users, label: 'Entrenadores' },
    { path: '/players', icon: Users, label: 'Jugadores' },
    { path: '/teams', icon: Activity, label: 'Equipos' },
    { path: '/matches', icon: Calendar, label: 'Partidos' },
    { path: '/trainings', icon: Calendar, label: 'Entrenamientos' },
    { path: '/posts', icon: ClipboardList, label: 'Publicaciones' },
    { path: '/statistics', icon: BarChart3, label: 'Estadísticas' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Trophy size={28} />
        </div>
        <div className="sidebar-title">
          <h2>Football Admin</h2>
          <span>Panel de Gestión</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user?.first_name?.charAt(0) || 'A'}
          </div>
          <div className="user-details">
            <span className="user-name">{user?.first_name || 'Admin'}</span>
            <span className="user-role">Administrador</span>
          </div>
        </div>
        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={20} />
        </button>
      </div>
    </aside>
  );
}
