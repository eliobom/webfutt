import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Building2, Users, Trophy, Calendar, CalendarDays, Activity } from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState({
    academies: 0,
    users: 0,
    categories: 0,
    coaches: 0,
    players: 0,
    teams: 0,
    matches: 0,
    trainings: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch all stats using admin client to bypass RLS
      const [
        { count: academiesCount },
        { count: usersCount },
        { count: categoriesCount },
        { count: coachesCount },
        { count: playersCount },
        { count: teamsCount },
        { count: matchesCount },
        { count: trainingsCount }
      ] = await Promise.all([
        supabaseAdmin.from('academies').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('categories').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('coaches').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('players').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('teams').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('matches').select('*', { count: 'exact', head: true }),
        supabaseAdmin.from('trainings').select('*', { count: 'exact', head: true })
      ]);

      setStats({
        academies: academiesCount || 0,
        users: usersCount || 0,
        categories: categoriesCount || 0,
        coaches: coachesCount || 0,
        players: playersCount || 0,
        teams: teamsCount || 0,
        matches: matchesCount || 0,
        trainings: trainingsCount || 0
      });

      // Fetch recent academies
      const { data: recentAcademies } = await supabaseAdmin
        .from('academies')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentActivity(recentAcademies || []);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { icon: Building2, label: 'Academias', value: stats.academies, color: '#22c55e' },
    { icon: Users, label: 'Usuarios', value: stats.users, color: '#3b82f6' },
    { icon: Trophy, label: 'Categorías', value: stats.categories, color: '#f59e0b' },
    { icon: Users, label: 'Entrenadores', value: stats.coaches, color: '#8b5cf6' },
    { icon: Users, label: 'Jugadores', value: stats.players, color: '#06b6d4' },
    { icon: Activity, label: 'Equipos', value: stats.teams, color: '#ec4899' },
    { icon: Calendar, label: 'Partidos', value: stats.matches, color: '#ef4444' },
    { icon: CalendarDays, label: 'Entrenamientos', value: stats.trainings, color: '#14b8a6' }
  ];

  if (loading) {
    return <div className="dashboard-loading">Cargando estadísticas...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Resumen de tu plataforma de fútbol</p>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="recent-section">
        <h2>Academias Recientes</h2>
        {recentActivity.length > 0 ? (
          <div className="recent-list">
            {recentActivity.map((academy) => (
              <div key={academy.id} className="recent-item">
                <div className="recent-icon">
                  <Building2 size={20} />
                </div>
                <div className="recent-info">
                  <span className="recent-title">{academy.name}</span>
                  <span className="recent-meta">
                    {academy.email || 'Sin email'} • {academy.phone || 'Sin teléfono'}
                  </span>
                </div>
                <span className="recent-date">
                  {new Date(academy.created_at).toLocaleDateString('es-ES')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No hay academias registradas aún.</p>
          </div>
        )}
      </div>
    </div>
  );
}
