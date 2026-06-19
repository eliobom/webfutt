import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { BarChart3, TrendingUp, Award } from 'lucide-react';
import './Statistics.css';

export default function Statistics() {
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalMatches: 0,
    totalGoals: 0,
    totalAssists: 0,
    avgRating: 0,
    topScorers: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const [psRes, mRes] = await Promise.all([
        supabaseAdmin.from('player_statistics').select('*'),
        supabaseAdmin.from('matches').select('*')
      ]);

      const playerStats = psRes.data || [];
      const matches = mRes.data || [];

      const totalGoals = playerStats.reduce((sum, p) => sum + (p.goals || 0), 0);
      const totalAssists = playerStats.reduce((sum, p) => sum + (p.assists || 0), 0);
      const ratings = playerStats.filter(p => p.rating).map(p => p.rating);
      const avgRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 0;

      // Get top scorers
      const { data: players } = await supabaseAdmin.from('players').select('id, user_id, jersey_number');
      const { data: users } = await supabaseAdmin.from('users').select('id, first_name, last_name');

      const playerGoals = playerStats.reduce((acc, p) => {
        acc[p.player_id] = (acc[p.player_id] || 0) + (p.goals || 0);
        return acc;
      }, {});

      const topScorers = Object.entries(playerGoals)
        .map(([playerId, goals]) => {
          const player = players?.find(p => p.id === playerId);
          const user = users?.find(u => u.id === player?.user_id);
          return { playerId, goals, name: user ? `${user.first_name} ${user.last_name}` : 'Unknown', jersey: player?.jersey_number };
        })
        .sort((a, b) => b.goals - a.goals)
        .slice(0, 5);

      setStats({
        totalPlayers: players?.length || 0,
        totalMatches: matches.length,
        totalGoals,
        totalAssists,
        avgRating,
        topScorers
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Cargando estadísticas...</div>;

  return (
    <div className="statistics-page">
      <div className="page-header">
        <h1>Estadísticas</h1>
        <p>Resumen general de la plataforma</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#22c55e20', color: '#22c55e' }}><Award size={24} /></div>
          <div className="stat-info"><span className="stat-value">{stats.totalPlayers}</span><span className="stat-label">Jugadores</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#3b82f620', color: '#3b82f6' }}><BarChart3 size={24} /></div>
          <div className="stat-info"><span className="stat-value">{stats.totalMatches}</span><span className="stat-label">Partidos</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}><TrendingUp size={24} /></div>
          <div className="stat-info"><span className="stat-value">{stats.totalGoals}</span><span className="stat-label">Goles Totales</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#8b5cf620', color: '#8b5cf6' }}><TrendingUp size={24} /></div>
          <div className="stat-info"><span className="stat-value">{stats.totalAssists}</span><span className="stat-label">Asistencias Totales</span></div>
        </div>
      </div>

      <div className="stats-section">
        <h2>Goleadores</h2>
        <div className="top-scorers">
          {stats.topScorers.length > 0 ? stats.topScorers.map((scorer, i) => (
            <div key={scorer.playerId} className="scorer-item">
              <span className="scorer-rank">#{i + 1}</span>
              <span className="scorer-name">{scorer.name}</span>
              <span className="scorer-jersey">#{scorer.jersey || '-'}</span>
              <span className="scorer-goals">{scorer.goals} goles</span>
            </div>
          )) : <p className="empty-message">No hay datos de goleadores aún</p>}
        </div>
      </div>
    </div>
  );
}
