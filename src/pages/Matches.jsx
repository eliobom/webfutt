import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Calendar, Search, Plus, X, Loader2 } from 'lucide-react';
import './Matches.css';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    academy_id: '', category_id: '', opponent: '', match_type: 'friendly',
    match_date: '', location: '', home_team_score: '', opponent_score: '', status: 'scheduled', notes: ''
  });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [mRes, aRes, catRes] = await Promise.all([
        supabaseAdmin.from('matches').select('*').order('match_date', { ascending: false }),
        supabaseAdmin.from('academies').select('id, name'),
        supabaseAdmin.from('categories').select('id, name')
      ]);
      setMatches(mRes.data || []);
      setAcademies(aRes.data || []);
      setCategories(catRes.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await supabaseAdmin.from('matches').insert({
        academy_id: formData.academy_id,
        category_id: formData.category_id || null,
        opponent: formData.opponent,
        match_type: formData.match_type,
        match_date: formData.match_date,
        location: formData.location,
        home_team_score: formData.home_team_score ? parseInt(formData.home_team_score) : 0,
        opponent_score: formData.opponent_score ? parseInt(formData.opponent_score) : 0,
        status: formData.status,
        notes: formData.notes
      });
      await fetchData();
      closeModal();
    } catch (error) { alert('Error: ' + error.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (match) => {
    if (!confirm('¿Eliminar Partido?')) return;
    try { await supabaseAdmin.from('matches').delete().eq('id', match.id); await fetchData(); }
    catch (e) { console.error(e); }
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({ academy_id: '', category_id: '', opponent: '', match_type: 'friendly', match_date: '', location: '', home_team_score: '', opponent_score: '', status: 'scheduled', notes: '' });
  };

  const filtered = matches.filter(m => m.opponent?.toLowerCase().includes(searchTerm.toLowerCase()));
  const statusColors = { scheduled: '#6b7280', in_progress: '#f59e0b', completed: '#22c55e', cancelled: '#ef4444' };

  return (
    <div className="matches-page">
      <div className="page-header">
        <div><h1>Partidos</h1><p>Gestiona los partidos</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={20} /> Nuevo Partido</button>
      </div>
      <div className="search-bar"><Search size={20} /><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((match) => {
            const academy = academies.find(a => a.id === match.academy_id);
            const category = categories.find(c => c.id === match.category_id);
            return (
              <div key={match.id} className="item-card">
                <div className="item-icon" style={{ background: '#ef444420', color: '#ef4444' }}><Calendar size={24} /></div>
                <div className="item-info">
                  <h3>vs {match.opponent}</h3>
                  <p>{academy?.name || 'Sin academia'}</p>
                  <span className="item-meta">
                    {category?.name || 'Sin categoría'} | {new Date(match.match_date).toLocaleDateString('es-ES')}
                    <span style={{ color: statusColors[match.status], marginLeft: 8 }}>• {match.status}</span>
                  </span>
                </div>
                <div className="score">{match.home_team_score} - {match.opponent_score}</div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(match)}><X size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2>Nuevo Partido</h2><button className="btn-close" onClick={closeModal}><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})} required><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                <div className="form-group"><label>Categoría</label><select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}><option value="">Seleccionar</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label>Rival</label><input type="text" value={formData.opponent} onChange={(e) => setFormData({...formData, opponent: e.target.value})} required /></div>
                <div className="form-group"><label>Tipo</label><select value={formData.match_type} onChange={(e) => setFormData({...formData, match_type: e.target.value})}><option value="friendly">Amistoso</option><option value="league">Liga</option><option value="cup">Copa</option><option value="tournament">Torneo</option></select></div>
                <div className="form-group"><label>Fecha</label><input type="datetime-local" value={formData.match_date} onChange={(e) => setFormData({...formData, match_date: e.target.value})} required /></div>
                <div className="form-group"><label>Ubicación</label><input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} /></div>
                <div className="form-group"><label>Estado</label><select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}><option value="scheduled">Programado</option><option value="in_progress">En Progreso</option><option value="completed">Completado</option><option value="cancelled">Cancelado</option></select></div>
                <div className="form-group full-width"><label>Notas</label><textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows={3} /></div>
              </div>
              <div className="modal-actions"><button type="button" className="btn-secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="btn-primary" disabled={saving}>{saving ? <><Loader2 size={20} className="animate-spin" />Guardando...</> : 'Guardar'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
